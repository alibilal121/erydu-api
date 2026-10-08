// Pay by transfer / WhatsApp. Learner endpoints and the admin controller.
//   GET  /api/payment-methods                 active methods (account numbers shown to signed-in learners)
//   GET  /api/payment-methods/contact         WhatsApp number for "talk to us"
//   POST /api/payment-methods/start           { method_code, course_id | book_id | bundle_id | plan_code, coupon_code? }
//   POST /api/payment-methods/:id/reference   { reference, note? }
//   GET  /api/payment-methods/mine
//   /api/payment-methods/admin/*              methods CRUD, review queue, approve / reject
const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const Manual = require('../services/manualPaymentService');

const strip = (m, withAccount) => {
  const out = { ...m };
  if (!withAccount) { delete out.account_number; delete out.account_name; delete out.whatsapp_number; }
  return out;
};

router.get('/contact', async (req, res) => {
  try { res.json((await Manual.contactWhatsApp()) || null); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/', auth, async (req, res) => {
  try { res.json((await Manual.listMethods()).map((m) => strip(m, true))); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/start', auth, async (req, res) => {
  try {
    const b = req.body || {};
    if (!b.method_code) return res.status(400).json({ error: 'method_code required' });
    const item = {};
    if (b.course_id) item.course_id = String(b.course_id);
    else if (b.book_id) item.book_id = String(b.book_id);
    else if (b.bundle_id) item.bundle_id = String(b.bundle_id);
    else if (b.plan_code) item.plan_code = String(b.plan_code);
    if (b.coupon_code) item.coupon_code = String(b.coupon_code);
    res.json(await Manual.start(req.user.userId, item, String(b.method_code)));
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.post('/:id/reference', auth, async (req, res) => {
  try { res.json(await Manual.submitReference(req.user.userId, req.params.id, req.body)); }
  catch (e) { res.status(400).json({ error: e.message }); }
});

router.get('/mine', auth, async (req, res) => {
  try { res.json(await Manual.listMine(req.user.userId)); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Admin controller ────────────────────────────────────────
router.use('/admin', auth, adminOnly);

router.get('/admin/methods', async (req, res) => {
  try { res.json(await Manual.listMethods({ onlyActive: false })); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

const CODE = /^[a-z0-9][a-z0-9_-]{1,39}$/;
const KINDS = ['wallet', 'bank', 'whatsapp', 'cash', 'other'];
router.put('/admin/methods/:code', async (req, res) => {
  try {
    const code = req.params.code;
    if (!CODE.test(code)) return res.status(400).json({ error: 'code must be 2-40 lowercase letters, digits, - or _' });
    const b = req.body || {};
    if (!b.name_en) return res.status(400).json({ error: 'name_en required' });
    const kind = KINDS.includes(b.kind) ? b.kind : 'wallet';
    let wa = null;
    if (b.whatsapp_number) {
      wa = Manual.whatsappDigits(b.whatsapp_number);
      if (!wa) return res.status(400).json({ error: 'WhatsApp number looks wrong. Use the full number, for example 9647701234567 or 07701234567' });
    }
    if (kind === 'whatsapp' && !wa) return res.status(400).json({ error: 'A WhatsApp method needs a WhatsApp number' });
    await db.query(
      `INSERT INTO payment_methods (code, kind, name_en, name_ar, account_number, account_name, whatsapp_number, instructions_en, instructions_ar, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE kind = VALUES(kind), name_en = VALUES(name_en), name_ar = VALUES(name_ar),
         account_number = VALUES(account_number), account_name = VALUES(account_name), whatsapp_number = VALUES(whatsapp_number),
         instructions_en = VALUES(instructions_en), instructions_ar = VALUES(instructions_ar),
         sort_order = VALUES(sort_order), is_active = VALUES(is_active)`,
      [code, kind, String(b.name_en).slice(0, 120), b.name_ar || null, b.account_number || null, b.account_name || null, wa,
       b.instructions_en || null, b.instructions_ar || null, Number(b.sort_order) || 0, b.is_active ? 1 : 0]
    );
    res.json({ ok: true, method: await Manual.getMethod(code) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/admin/methods/:code', async (req, res) => {
  try {
    await db.query('DELETE FROM payment_methods WHERE code = ?', [req.params.code]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/admin/manual', async (req, res) => {
  try { res.json(await Manual.listAdmin(String(req.query.status || 'pending'), req.query.limit)); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/admin/manual/:id/approve', async (req, res) => {
  try { res.json(await Manual.approve(req.params.id, req.user.userId)); }
  catch (e) { res.status(400).json({ error: e.message }); }
});

router.post('/admin/manual/:id/reject', async (req, res) => {
  try { res.json(await Manual.reject(req.params.id, req.user.userId, req.body && req.body.note)); }
  catch (e) { res.status(400).json({ error: e.message }); }
});

module.exports = router;
