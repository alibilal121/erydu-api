// Pro memberships: learner endpoints and the admin controller.
//   GET  /api/subscriptions/plans            public list of active plans
//   GET  /api/subscriptions/me               my Pro status + today's free-lesson counter
//   POST /api/subscriptions/checkout         { plan_code } → Stripe Checkout url
//   POST /api/subscriptions/portal           → Stripe billing portal url
//   POST /api/subscriptions/apple/transaction  iPhone app sends the signed Apple purchase
//   POST /api/subscriptions/apple/notifications  Apple server notifications (no login; signature checked)
//   GET  /api/subscriptions/members          Pro members who chose to be shown (opt-in)
//   GET|PUT /api/subscriptions/me/public     my "show me in Pro members" choice
//   GET|POST /api/subscriptions/refund       my latest refund request / ask for a refund
//   /api/subscriptions/admin/*               plans, subscribers, manual grant / revoke
const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const Subs = require('../services/subscriptionService');
const Apple = require('../services/appleIapService');
const { dailyStatus } = require('../services/entitlementService');
const { getGameSettings } = require('../utils/gameSettings');

router.get('/plans', async (req, res) => {
  try {
    const [plans, s, prods, apple] = await Promise.all([Subs.listPlans(), getGameSettings(), Apple.listProducts(), Apple.getSettings()]);
    const withApple = plans.map((p) => {
      const ap = prods.find((x) => x.plan_code === p.code);
      return { ...p, apple_product_id: apple && apple.is_enabled && ap ? ap.product_id : null };
    });
    res.json({ plans: withApple, free_daily_lessons: s.free_daily_lessons });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/me', auth, async (req, res) => {
  try {
    const [pro, daily] = await Promise.all([Subs.describe(req.user.userId), dailyStatus(req.user)]);
    res.json({ ...pro, daily });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/checkout', auth, async (req, res) => {
  try {
    const code = String((req.body && req.body.plan_code) || '').trim();
    if (!code) return res.status(400).json({ error: 'plan_code required' });
    res.json(await Subs.createCheckout(req.user.userId, code));
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.post('/portal', auth, async (req, res) => {
  try { res.json(await Subs.createPortal(req.user.userId)); }
  catch (e) { res.status(400).json({ error: e.message }); }
});

// ── Apple in-app purchase ───────────────────────────────────
router.post('/apple/transaction', auth, async (req, res) => {
  try {
    const jws = String((req.body && req.body.signed_transaction) || '');
    if (!jws) return res.status(400).json({ error: 'signed_transaction required' });
    res.json(await Apple.claimTransaction(req.user.userId, jws));
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.post('/apple/notifications', async (req, res) => {
  try {
    await Apple.handleNotification(req.body && req.body.signedPayload);
    res.json({ ok: true });
  } catch (e) {
    console.warn('[apple] notification rejected:', e.message);
    res.status(400).json({ error: 'rejected' });
  }
});

// ── Pro members strip (opt-in) ──────────────────────────────
router.get('/members', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT u.id, u.username AS name, u.avatar
         FROM user_subscriptions s
         JOIN pro_member_prefs p ON p.user_id = s.user_id AND p.show_public = 1
         JOIN users u ON u.id = s.user_id
        WHERE s.status IN ('active','trialing') AND (s.current_period_end IS NULL OR s.current_period_end > NOW())
        ORDER BY s.updated_at DESC LIMIT 20`
    );
    res.json({ members: rows });
  } catch (e) {
    if (e && (e.code === 'ER_NO_SUCH_TABLE' || e.errno === 1146)) return res.json({ members: [] });
    res.status(500).json({ error: e.message });
  }
});

router.get('/me/public', auth, async (req, res) => {
  try {
    const [[r]] = await db.query('SELECT show_public FROM pro_member_prefs WHERE user_id = ?', [req.user.userId]);
    res.json({ show_public: !!(r && r.show_public) });
  } catch (e) {
    if (e && (e.code === 'ER_NO_SUCH_TABLE' || e.errno === 1146)) return res.json({ show_public: false });
    res.status(500).json({ error: e.message });
  }
});

router.put('/me/public', auth, async (req, res) => {
  try {
    if (!(await Subs.isPro(req.user.userId))) return res.status(403).json({ error: 'Pro members only' });
    const show = req.body && req.body.show_public ? 1 : 0;
    await db.query(
      'INSERT INTO pro_member_prefs (user_id, show_public) VALUES (?, ?) ON DUPLICATE KEY UPDATE show_public = VALUES(show_public)',
      [req.user.userId, show]
    );
    res.json({ show_public: !!show });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Refund requests ─────────────────────────────────────────
router.get('/refund', auth, async (req, res) => {
  try {
    const [[r]] = await db.query(
      'SELECT id, status, reason, admin_note, created_at, decided_at FROM pro_refund_requests WHERE user_id = ? ORDER BY id DESC LIMIT 1',
      [req.user.userId]
    );
    res.json({ request: r || null });
  } catch (e) {
    if (e && (e.code === 'ER_NO_SUCH_TABLE' || e.errno === 1146)) return res.json({ request: null });
    res.status(500).json({ error: e.message });
  }
});

router.post('/refund', auth, async (req, res) => {
  try {
    const reason = String((req.body && req.body.reason) || '').trim().slice(0, 500);
    if (!reason) return res.status(400).json({ error: 'reason required' });
    const row = await Subs.getRow(req.user.userId);
    if (!row) return res.status(400).json({ error: 'No membership to refund' });
    const [[open]] = await db.query("SELECT id FROM pro_refund_requests WHERE user_id = ? AND status = 'pending' LIMIT 1", [req.user.userId]);
    if (open) return res.status(409).json({ error: 'You already have a pending request', code: 'PENDING' });
    const [r] = await db.query(
      'INSERT INTO pro_refund_requests (user_id, plan_code, reason) VALUES (?, ?, ?)',
      [req.user.userId, row.plan_code || null, reason]
    );
    res.json({ ok: true, id: r.insertId });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Admin controller ────────────────────────────────────────
router.use('/admin', auth, adminOnly);

router.get('/admin/plans', async (req, res) => {
  try { res.json(await Subs.listPlans({ onlyActive: false })); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

const CODE = /^[a-z0-9][a-z0-9_-]{1,39}$/;
router.put('/admin/plans/:code', async (req, res) => {
  try {
    const code = req.params.code;
    if (!CODE.test(code)) return res.status(400).json({ error: 'code must be 2-40 lowercase letters, digits, - or _' });
    const b = req.body || {};
    const interval = b.billing_interval === 'year' ? 'year' : 'month';
    const price = Number(b.price);
    if (!b.name_en || !Number.isFinite(price) || price < 0) return res.status(400).json({ error: 'name_en and a valid price are required' });
    const currency = String(b.currency || 'USD').toUpperCase().slice(0, 3);
    const features = JSON.stringify(Array.isArray(b.features) ? b.features.map(String).slice(0, 30) : []);
    await db.query(
      `INSERT INTO subscription_plans
         (code, name_en, name_ar, description_en, description_ar, billing_interval, price, currency, stripe_price_id, features, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name_en = VALUES(name_en), name_ar = VALUES(name_ar),
         description_en = VALUES(description_en), description_ar = VALUES(description_ar),
         billing_interval = VALUES(billing_interval), price = VALUES(price), currency = VALUES(currency),
         stripe_price_id = VALUES(stripe_price_id), features = VALUES(features),
         sort_order = VALUES(sort_order), is_active = VALUES(is_active)`,
      [code, String(b.name_en).slice(0, 120), b.name_ar || null, b.description_en || null, b.description_ar || null,
       interval, price, currency, b.stripe_price_id || null, features, Number(b.sort_order) || 0, b.is_active ? 1 : 0]
    );
    res.json({ ok: true, plan: await Subs.getPlan(code) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/admin/subscribers', async (req, res) => {
  try {
    const status = String(req.query.status || 'all');
    const search = String(req.query.search || '').trim();
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 100, 1), 500);
    let q = `SELECT s.*, u.username, u.email FROM user_subscriptions s JOIN users u ON u.id = s.user_id WHERE 1=1`;
    const params = [];
    if (status !== 'all') { q += ' AND s.status = ?'; params.push(status); }
    if (search) { q += ' AND (u.username LIKE ? OR u.email LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
    q += ' ORDER BY s.updated_at DESC LIMIT ?';
    params.push(limit);
    const [rows] = await db.query(q, params);
    const [[sum]] = await db.query(
      `SELECT SUM(s.status IN ('active','trialing')) AS active,
              SUM(s.status = 'past_due') AS past_due,
              SUM(s.status IN ('canceled','expired','unpaid')) AS ended,
              COALESCE(SUM(CASE WHEN s.status IN ('active','trialing') AND p.billing_interval = 'month' THEN p.price
                                WHEN s.status IN ('active','trialing') AND p.billing_interval = 'year' THEN p.price / 12 END), 0) AS mrr
       FROM user_subscriptions s LEFT JOIN subscription_plans p ON p.code = s.plan_code`
    );
    res.json({ subscribers: rows, summary: { active: Number(sum.active || 0), past_due: Number(sum.past_due || 0), ended: Number(sum.ended || 0), mrr: Number(sum.mrr || 0) } });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/admin/grant', async (req, res) => {
  try {
    const userId = Number(req.body && req.body.user_id);
    if (!userId) return res.status(400).json({ error: 'user_id required' });
    const days = Math.min(Math.max(Number(req.body.days) || 30, 1), 3650);
    res.json(await Subs.grantManual(userId, { planCode: req.body.plan_code || null, days, adminId: req.user.userId }));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/admin/revoke', async (req, res) => {
  try {
    const userId = Number(req.body && req.body.user_id);
    if (!userId) return res.status(400).json({ error: 'user_id required' });
    res.json(await Subs.revokeManual(userId));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/admin/apple', async (req, res) => {
  try {
    const [settings, products] = await Promise.all([Apple.getSettings(), Apple.listProducts()]);
    res.json({ settings: settings || { is_enabled: 0, bundle_id: '', app_apple_id: null }, products });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put('/admin/apple', async (req, res) => {
  try {
    const b = req.body || {};
    const bundle = String(b.bundle_id || '').trim();
    if (b.is_enabled && !/^[A-Za-z0-9.-]{3,150}$/.test(bundle)) return res.status(400).json({ error: 'Enter the app bundle id, for example com.erydu.app' });
    const appId = b.app_apple_id ? Number(b.app_apple_id) : null;
    if (b.app_apple_id && !Number.isInteger(appId)) return res.status(400).json({ error: 'App Apple ID must be a number' });
    await db.query(
      `INSERT INTO apple_iap_settings (id, is_enabled, bundle_id, app_apple_id) VALUES (1, ?, ?, ?)
       ON DUPLICATE KEY UPDATE is_enabled = VALUES(is_enabled), bundle_id = VALUES(bundle_id), app_apple_id = VALUES(app_apple_id)`,
      [b.is_enabled ? 1 : 0, bundle || null, appId]
    );
    if (Array.isArray(b.products)) {
      await db.query('DELETE FROM apple_products');
      for (const p of b.products.slice(0, 20)) {
        const pid = String(p.product_id || '').trim();
        const plan = String(p.plan_code || '').trim();
        if (pid && plan) await db.query('INSERT INTO apple_products (product_id, plan_code) VALUES (?, ?)', [pid, plan]);
      }
    }
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/admin/refunds', async (req, res) => {
  try {
    const status = String(req.query.status || 'pending');
    const params = [];
    let q = `SELECT r.*, u.username, u.email, s.source, s.status AS sub_status
               FROM pro_refund_requests r JOIN users u ON u.id = r.user_id
               LEFT JOIN user_subscriptions s ON s.user_id = r.user_id WHERE 1=1`;
    if (status !== 'all') { q += ' AND r.status = ?'; params.push(status); }
    q += ' ORDER BY r.id DESC LIMIT 200';
    const [rows] = await db.query(q, params);
    res.json({ requests: rows });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Records the decision. The money itself is returned in the Stripe dashboard (or by hand for
// manual payments); approving also ends a manual membership so access matches the refund.
router.post('/admin/refunds/:id/decide', async (req, res) => {
  try {
    const status = req.body && req.body.status;
    if (!['approved', 'rejected'].includes(status)) return res.status(400).json({ error: 'status must be approved or rejected' });
    const note = String((req.body && req.body.note) || '').slice(0, 500) || null;
    const [r] = await db.query(
      "UPDATE pro_refund_requests SET status = ?, admin_note = ?, decided_by = ?, decided_at = NOW() WHERE id = ? AND status = 'pending'",
      [status, note, req.user.userId, req.params.id]
    );
    if (!r.affectedRows) return res.status(404).json({ error: 'Request not found or already decided' });
    if (status === 'approved') {
      const [[row]] = await db.query('SELECT user_id FROM pro_refund_requests WHERE id = ?', [req.params.id]);
      if (row) await Subs.revokeManual(row.user_id);
    }
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
