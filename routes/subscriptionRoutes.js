// Pro memberships: learner endpoints and the admin controller.
//   GET  /api/subscriptions/plans            public list of active plans
//   GET  /api/subscriptions/me               my Pro status + today's free-lesson counter
//   POST /api/subscriptions/checkout         { plan_code } → Stripe Checkout url
//   POST /api/subscriptions/portal           → Stripe billing portal url
//   /api/subscriptions/admin/*               plans, subscribers, manual grant / revoke
const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const Subs = require('../services/subscriptionService');
const { dailyStatus } = require('../services/entitlementService');
const { getGameSettings } = require('../utils/gameSettings');

router.get('/plans', async (req, res) => {
  try {
    const [plans, s] = await Promise.all([Subs.listPlans(), getGameSettings()]);
    res.json({ plans, free_daily_lessons: s.free_daily_lessons });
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

module.exports = router;
