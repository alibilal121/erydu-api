/**
 * adminEmailRoutes.js
 * -------------------
 * Admin panel endpoints for email configuration + logs.
 * Mounted at /api/admin/email
 */

const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const EmailSettings = require('../services/emailSettingsService');
const MailService = require('../services/mailService');

router.use(auth, admin);

// ── GET /settings ──────────────────────────────────
router.get('/settings', async (req, res) => {
  try {
    const s = await EmailSettings.getSafe();
    res.json(s);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── PUT /settings ──────────────────────────────────
router.put('/settings', async (req, res) => {
  try {
    const allowed = [
      'enabled', 'smtpHost', 'smtpPort', 'smtpSecure', 'smtpUser', 'smtpPass', 'smtpFrom',
      'welcomeEnabled', 'passwordResetEnabled', 'streakReminderEnabled', 'passwordChangedEnabled',
    ];
    const patch = {};
    for (const k of allowed) if (req.body[k] !== undefined) patch[k] = req.body[k];

    await EmailSettings.update(patch, req.user.userId);
    const s = await EmailSettings.getSafe();
    res.json({ success: true, settings: s });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── POST /test — send test email to calling admin ──
router.post('/test', async (req, res) => {
  try {
    const to = req.body?.to;
    if (!to) {
      // Look up current admin's email
      const [rows] = await db.query('SELECT email FROM users WHERE id = ?', [req.user.userId]);
      if (!rows.length) return res.status(400).json({ error: 'No email on file' });
      const r = await MailService.test(rows[0].email);
      return res.json({ ...r, to: rows[0].email });
    }
    const r = await MailService.test(to);
    res.json({ ...r, to });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── GET /log — recent sends ────────────────────────
router.get('/log', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 50, 200);
    const [rows] = await db.query(
      `SELECT el.*, u.username
       FROM email_log el
       LEFT JOIN users u ON u.id = el.user_id
       ORDER BY el.sent_at DESC
       LIMIT ?`,
      [limit]
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── GET /stats ─────────────────────────────────────
router.get('/stats', async (req, res) => {
  try {
    const [[{ total }]] = await db.query('SELECT COUNT(*) AS total FROM email_log');
    const [[{ sent }]] = await db.query("SELECT COUNT(*) AS sent FROM email_log WHERE status = 'sent'");
    const [[{ failed }]] = await db.query("SELECT COUNT(*) AS failed FROM email_log WHERE status = 'failed'");
    const [[{ last24 }]] = await db.query(
      "SELECT COUNT(*) AS last24 FROM email_log WHERE sent_at > DATE_SUB(NOW(), INTERVAL 24 HOUR)"
    );
    res.json({ total, sent, failed, last24 });
  } catch (e) { res.status(500).json({ error: e.message }); }
});


// ── EMAIL TEMPLATES ─────────────────────────────────
const EmailTemplateService = require('../services/emailTemplateService');

// List all templates
router.get('/templates', async (req, res) => {
  try {
    const list = await EmailTemplateService.list();
    res.json(list);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Get one
router.get('/templates/:type', async (req, res) => {
  try {
    const t = await EmailTemplateService.get(req.params.type);
    if (!t) return res.status(404).json({ error: 'Template not found' });
    res.json(t);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Update one
router.put('/templates/:type', async (req, res) => {
  try {
    const { subject, htmlBody, enabled } = req.body || {};
    const patch = {};
    if (subject !== undefined)  patch.subject = subject;
    if (htmlBody !== undefined) patch.htmlBody = htmlBody;
    if (enabled !== undefined)  patch.enabled = !!enabled;
    await EmailTemplateService.update(req.params.type, patch, req.user.userId);
    const t = await EmailTemplateService.get(req.params.type);
    res.json({ success: true, template: t });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Reset to default
router.post('/templates/:type/reset', async (req, res) => {
  try {
    await EmailTemplateService.reset(req.params.type, req.user.userId);
    const t = await EmailTemplateService.get(req.params.type);
    res.json({ success: true, template: t });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Preview with sample vars
router.post('/templates/:type/preview', async (req, res) => {
  try {
    const { subject, htmlBody, sampleVars = {} } = req.body || {};
    const t = await EmailTemplateService.get(req.params.type);
    if (!t) return res.status(404).json({ error: 'Template not found' });

    // If the editor is sending unsaved content, use it for preview
    const sub = subject !== undefined ? subject : t.subject;
    const html = htmlBody !== undefined ? htmlBody : t.htmlBody;

    const merged = { year: new Date().getFullYear(), ...sampleVars };
    // Fill missing vars with placeholders from available vars
    for (const v of (t.availableVars || [])) {
      if (merged[v.name] === undefined) merged[v.name] = `[${v.name}]`;
    }

    res.json({
      subject: EmailTemplateService.render(sub, merged),
      html: EmailTemplateService.render(html, merged),
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});


module.exports = router;
