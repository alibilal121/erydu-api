/**
 * adminIntegrationRoutes.js
 * -------------------------
 * Admin panel config for third-party integrations.
 * Mounted at /api/admin/integrations
 */

const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

const Recaptcha = require('../services/recaptchaService');
const Google = require('../services/googleOAuthService');
const Apple = require('../services/appleOAuthService');
const Sms = require('../services/smsService');

router.use(auth, admin);

// ── reCAPTCHA ─────────────────────────────────────
router.get('/recaptcha', async (req, res) => {
  try { res.json(await Recaptcha.getSafe()); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

router.put('/recaptcha', async (req, res) => {
  try {
    await Recaptcha.update(req.body || {}, req.user.userId);
    res.json({ success: true, settings: await Recaptcha.getSafe() });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Google OAuth ──────────────────────────────────
router.get('/google', async (req, res) => {
  try { res.json(await Google.getSafe()); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

router.put('/google', async (req, res) => {
  try {
    await Google.update(req.body || {}, req.user.userId);
    res.json({ success: true, settings: await Google.getSafe() });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Apple OAuth ───────────────────────────────────
router.get('/apple', async (req, res) => {
  try { res.json(await Apple.getSafe()); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

router.put('/apple', async (req, res) => {
  try {
    await Apple.update(req.body || {}, req.user.userId);
    res.json({ success: true, settings: await Apple.getSafe() });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── SMS ───────────────────────────────────────────
router.get('/sms', async (req, res) => {
  try { res.json(await Sms.getSafe()); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

router.put('/sms', async (req, res) => {
  try {
    await Sms.update(req.body || {}, req.user.userId);
    res.json({ success: true, settings: await Sms.getSafe() });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/sms/test', async (req, res) => {
  try {
    const { phone } = req.body || {};
    if (!phone) return res.status(400).json({ error: 'phone required' });
    const r = await Sms.test(phone);
    res.json(r);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/sms/log', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 50, 200);
    const [rows] = await require('../config/database').query(
      'SELECT * FROM sms_log ORDER BY sent_at DESC LIMIT ?', [limit]
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Status — check which integrations are live ──
router.get('/status', async (req, res) => {
  try {
    const [r, g, a, s] = await Promise.all([
      Recaptcha.get(), Google.get(), Apple.get(), Sms.get(),
    ]);
    res.json({
      recaptcha: { enabled: r.enabled, configured: !!r.siteKey && !!r.secretKey },
      google:    { enabled: g.enabled, configured: !!g.clientId && !!g.clientSecret },
      apple:     { enabled: a.enabled, configured: !!a.serviceId && !!a.privateKey },
      sms:       { enabled: s.enabled, configured: !!s.accountSid && !!s.authToken },
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
