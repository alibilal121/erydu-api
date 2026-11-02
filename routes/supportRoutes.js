// Support: talk to the Erydu team.
//   GET  /api/support/info                 public: email, WhatsApp, hours, whether chat is on
//   POST /api/support/open                 signed in: find or create my support conversation → { conversation_id }
//   /api/support/admin/*                   settings, inbox, reply, resolve (admin / developer)
const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const Support = require('../services/supportService');

router.use('/contributions', require('./contributionRoutes'));
// Lesson feedback now extends /contributions/lesson; keep one student support inbox.

router.get('/info', async (req, res) => {
  try { res.json(await Support.publicInfo()); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/ask', auth, async (req, res) => {
  try {
    const b = req.body || {};
    res.json(await Support.ask(req.user.userId, b.message, b.history, b.lang));
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.post('/open', auth, async (req, res) => {
  try {
    const lang = (req.body && req.body.lang) === 'ar' ? 'ar' : 'en';
    res.json(await Support.openThread(req.user.userId, lang));
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ── Admin controller ────────────────────────────────────────
router.use('/admin', auth, adminOnly);

router.get('/admin/settings', async (req, res) => {
  try {
    const s = await Support.getSettings();
    let supportUser = null;
    if (s && s.support_user_id) {
      const [[u]] = await db.query('SELECT id, username, email, role FROM users WHERE id = ?', [s.support_user_id]);
      supportUser = u || null;
    }
    res.json({ settings: s, support_user: supportUser, screen: await Support.getScreen() });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put('/admin/settings', async (req, res) => {
  try {
    const b = req.body || {};
    const email = String(b.email || '').trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ error: 'Enter a valid support email' });
    let wa = null;
    if (b.whatsapp_number) {
      wa = Support.waDigits(b.whatsapp_number);
      if (!wa) return res.status(400).json({ error: 'WhatsApp number looks wrong. Use for example 07701234567 or +964 770 123 4567' });
    }
    // The account that answers learners: found by its email so the owner does not need to know ids.
    let supportUserId = null;
    if (b.support_user_email) {
      const [[u]] = await db.query('SELECT id, role FROM users WHERE email = ? LIMIT 1', [String(b.support_user_email).trim()]);
      if (!u) return res.status(400).json({ error: 'No account with that email. Register it first, then enter it here.' });
      supportUserId = u.id;
    } else {
      const cur = await Support.getSettings();
      supportUserId = cur ? cur.support_user_id : null;
    }
    await db.query(
      `INSERT INTO support_settings (id, is_enabled, support_user_id, email, phone, whatsapp_number, hours_en, hours_ar, welcome_en, welcome_ar, notify_email)
       VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE is_enabled = VALUES(is_enabled), support_user_id = VALUES(support_user_id), email = VALUES(email),
         phone = VALUES(phone), whatsapp_number = VALUES(whatsapp_number), hours_en = VALUES(hours_en), hours_ar = VALUES(hours_ar),
         welcome_en = VALUES(welcome_en), welcome_ar = VALUES(welcome_ar), notify_email = VALUES(notify_email)`,
      [b.is_enabled ? 1 : 0, supportUserId, email, b.phone || null, wa, b.hours_en || null, b.hours_ar || null,
       b.welcome_en || null, b.welcome_ar || null, b.notify_email === false ? 0 : 1]
    );
    if (b.screen && typeof b.screen === 'object') {
      const x = b.screen;
      const faq = Support.parseFaq(x.faq).map((f) => ({
        q_en: String(f.q_en || '').slice(0, 200), a_en: String(f.a_en || '').slice(0, 1000),
        q_ar: String(f.q_ar || '').slice(0, 200), a_ar: String(f.a_ar || '').slice(0, 1000),
      }));
      const lim = Math.min(Math.max(parseInt(x.bot_daily_limit, 10) || 20, 1), 200);
      await db.query(
        `INSERT INTO support_screen (id, app_name, tagline_en, tagline_ar, logo_url, website_url, telegram_url, instagram_url, facebook_url,
           address_en, address_ar, faq_json, bot_enabled, bot_name, bot_instructions, bot_daily_limit)
         VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE app_name = VALUES(app_name), tagline_en = VALUES(tagline_en), tagline_ar = VALUES(tagline_ar),
           logo_url = VALUES(logo_url), website_url = VALUES(website_url), telegram_url = VALUES(telegram_url),
           instagram_url = VALUES(instagram_url), facebook_url = VALUES(facebook_url), address_en = VALUES(address_en),
           address_ar = VALUES(address_ar), faq_json = VALUES(faq_json), bot_enabled = VALUES(bot_enabled),
           bot_name = VALUES(bot_name), bot_instructions = VALUES(bot_instructions), bot_daily_limit = VALUES(bot_daily_limit)`,
        [String(x.app_name || 'Erydu').slice(0, 80), x.tagline_en || null, x.tagline_ar || null,
         String(x.logo_url || '').trim().slice(0, 500) || null, Support.cleanUrl(x.website_url), Support.cleanUrl(x.telegram_url),
         Support.cleanUrl(x.instagram_url), Support.cleanUrl(x.facebook_url), x.address_en || null, x.address_ar || null,
         JSON.stringify(faq), x.bot_enabled ? 1 : 0, String(x.bot_name || 'Erydu Assistant').slice(0, 60),
         x.bot_instructions || null, lim]
      );
    }
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/admin/bot-log', async (req, res) => {
  try { res.json(await Support.botLog(req.query.limit)); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/admin/threads', async (req, res) => {
  try { res.json(await Support.listThreads(String(req.query.status || 'open'), String(req.query.search || ''))); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/admin/threads/:conversationId/messages', async (req, res) => {
  try { res.json(await Support.threadMessages(Number(req.params.conversationId))); }
  catch (e) { res.status(400).json({ error: e.message }); }
});

router.post('/admin/threads/:conversationId/reply', async (req, res) => {
  try {
    const body = String((req.body && req.body.body) || '').trim();
    if (!body) return res.status(400).json({ error: 'Write a message first' });
    const convId = Number(req.params.conversationId);
    const { msg, learnerId } = await Support.replyAs(convId, body);
    // Live delivery to the learner, same as a message sent from the app.
    const io = req.app.get('io');
    if (io) {
      io.to(`conv:${convId}`).emit('chat:message', msg);
      io.to(`user:${learnerId}`).emit('chat:notification', { conversationId: convId, message: msg });
    }
    res.status(201).json(msg);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.post('/admin/threads/:conversationId/status', async (req, res) => {
  try { res.json(await Support.setStatus(Number(req.params.conversationId), String((req.body && req.body.status) || ''))); }
  catch (e) { res.status(400).json({ error: e.message }); }
});

module.exports = router;
