// services/supportService.js
// ───────────────────────────────────────────────────────────
// Learner <-> support chat built on the normal chat. A shared "Erydu Support" account (chosen in the admin
// panel) is the other side of every support conversation, so web and Flutter reuse their existing chat
// screens and live updates. Staff answer from the admin Support inbox, which sends as that account.
// ───────────────────────────────────────────────────────────
const db = require('../config/database');
const ChatService = require('./chatService');

const NOTIFY_EVERY_MS = 30 * 60 * 1000;
const isNoTable = (e) => e && (e.code === 'ER_NO_SUCH_TABLE' || e.errno === 1146);

function waDigits(raw) {
  let d = String(raw || '').replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('0') && d.length === 11) d = '964' + d.slice(1);
  return d.length >= 8 && d.length <= 15 ? d : null;
}

async function getSettings() {
  try {
    const [[s]] = await db.query('SELECT * FROM support_settings WHERE id = 1');
    return s || null;
  } catch (e) {
    if (isNoTable(e)) return null;
    throw e;
  }
}

const SCREEN_DEFAULTS = { app_name: 'Erydu', bot_enabled: 0, bot_name: 'Erydu Assistant', bot_daily_limit: 20 };

/** The extra Support-screen settings (logo, links, FAQ, AI helper). Missing table or row = defaults. */
async function getScreen() {
  try {
    const [[r]] = await db.query('SELECT * FROM support_screen WHERE id = 1');
    return { ...SCREEN_DEFAULTS, ...(r || {}) };
  } catch (e) {
    return { ...SCREEN_DEFAULTS };
  }
}

function parseFaq(raw) {
  try {
    const a = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return Array.isArray(a) ? a.filter((x) => x && (x.q_en || x.q_ar)).slice(0, 30) : [];
  } catch (e) { return []; }
}

const cleanUrl = (u) => {
  const v = String(u || '').trim();
  if (!v) return null;
  return /^https?:\/\//i.test(v) ? v.slice(0, 300) : null;
};

/** What the apps need to draw the support icon and contact card. Never includes internal ids. */
async function publicInfo() {
  const s = await getSettings();
  if (!s) return { enabled: false, chat_enabled: false };
  const x = await getScreen();
  return {
    app_name: x.app_name || 'Erydu',
    tagline_en: x.tagline_en || null,
    tagline_ar: x.tagline_ar || null,
    logo_url: x.logo_url || null,
    website_url: x.website_url || null,
    telegram_url: x.telegram_url || null,
    instagram_url: x.instagram_url || null,
    facebook_url: x.facebook_url || null,
    address_en: x.address_en || null,
    address_ar: x.address_ar || null,
    faq: parseFaq(x.faq_json),
    bot_enabled: !!x.bot_enabled,
    bot_name: x.bot_name || 'Erydu Assistant',
    enabled: !!s.is_enabled,
    chat_enabled: !!s.is_enabled && !!s.support_user_id,
    email: s.email || null,
    phone: s.phone || null,
    whatsapp_number: waDigits(s.whatsapp_number),
    hours_en: s.hours_en || null,
    hours_ar: s.hours_ar || null,
  };
}

/** Find or create the learner's support conversation. */
async function openThread(userId, lang = 'en') {
  const s = await getSettings();
  if (!s || !s.is_enabled || !s.support_user_id) throw new Error('Support chat is not available right now');
  const supportId = Number(s.support_user_id);
  if (supportId === userId) throw new Error('You are the support account');

  const [[existing]] = await db.query('SELECT conversation_id FROM support_threads WHERE user_id = ?', [userId]);
  let convId = existing ? existing.conversation_id : null;

  if (convId) {
    // The learner may have hidden / left it: bring it back.
    await db.query(
      'UPDATE conversation_participants SET left_at = NULL, deleted_at = NULL WHERE conversation_id = ? AND user_id = ?',
      [convId, userId]
    );
  } else {
    // Created directly (not through the privacy rules for ordinary users: support always accepts).
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      const [res] = await conn.query(
        "INSERT INTO conversations (type, title, created_by) VALUES ('direct', NULL, ?)",
        [supportId]
      );
      convId = res.insertId;
      await conn.query("INSERT INTO conversation_participants (conversation_id, user_id, role) VALUES (?, ?, 'owner')", [convId, supportId]);
      await conn.query("INSERT INTO conversation_participants (conversation_id, user_id, role) VALUES (?, ?, 'member')", [convId, userId]);
      await conn.query(
        "INSERT INTO support_threads (user_id, conversation_id, status) VALUES (?, ?, 'open')",
        [userId, convId]
      );
      await conn.commit();
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
    const welcome = lang === 'ar' ? s.welcome_ar || s.welcome_en : s.welcome_en || s.welcome_ar;
    if (welcome) {
      try { await ChatService.sendMessage(convId, supportId, { body: welcome }); }
      catch (e) { console.error('[support] welcome message failed:', e.message); }
    }
  }
  return { conversation_id: convId };
}

/** Called after every chat message. Keeps the inbox state and mails the team, at most every 30 minutes per learner. */
async function onMessage(convId, senderId, msg) {
  let t;
  try {
    [[t]] = await db.query('SELECT * FROM support_threads WHERE conversation_id = ?', [convId]);
  } catch (e) { if (isNoTable(e)) return; throw e; }
  if (!t) return;
  if (Number(senderId) === Number(t.user_id)) {
    await db.query("UPDATE support_threads SET status = 'open', last_user_message_at = NOW() WHERE user_id = ?", [t.user_id]);
    const s = await getSettings();
    const recent = t.last_notified_at && Date.now() - new Date(t.last_notified_at).getTime() < NOTIFY_EVERY_MS;
    if (s && s.notify_email && s.email && !recent) {
      await db.query('UPDATE support_threads SET last_notified_at = NOW() WHERE user_id = ?', [t.user_id]);
      try {
        const [[u]] = await db.query('SELECT username, email FROM users WHERE id = ?', [t.user_id]);
        const text = String((msg && msg.body) || '').slice(0, 500).replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
        await require('./mailService').send(
          s.email,
          `Support: new message from ${u ? u.username : 'a learner'}`,
          `<p><b>${u ? u.username : 'A learner'}</b> (${u ? u.email : ''}) wrote in the support chat:</p><blockquote>${text}</blockquote>` +
          `<p>Reply in the admin panel: Support → Inbox.</p>`
        );
      } catch (e) { console.error('[support] notify email failed:', e.message); }
    }
  } else {
    await db.query("UPDATE support_threads SET last_staff_reply_at = NOW() WHERE user_id = ?", [t.user_id]);
  }
}

// ── Admin inbox ─────────────────────────────────────────────

async function listThreads(status = 'open', search = '') {
  const { getGameSettings } = require('../utils/gameSettings');
  const settings = await getGameSettings();
  const graceDays = Math.max(0, Math.min(30, Number(settings.pro_grace_days) || 0));
  const params = [];
  let q = `SELECT t.user_id, t.conversation_id, t.status, t.last_user_message_at, t.last_staff_reply_at,
                  u.username, u.email, c.last_message_preview, c.last_message_at,
                  (t.last_user_message_at IS NOT NULL AND (t.last_staff_reply_at IS NULL OR t.last_staff_reply_at < t.last_user_message_at)) AS awaiting_reply,
                  CASE
                    WHEN sub.status IN ('active','trialing')
                         AND (sub.current_period_end IS NULL OR sub.current_period_end > NOW()) THEN 1
                    WHEN sub.status = 'past_due'
                         AND sub.current_period_end IS NOT NULL
                         AND DATE_ADD(sub.current_period_end, INTERVAL ${graceDays} DAY) > NOW() THEN 1
                    WHEN EXISTS (SELECT 1 FROM support_contribution_rewards cr WHERE cr.user_id=u.id AND cr.starts_at<=NOW() AND cr.expires_at>NOW()) THEN 1
                    ELSE 0 END AS is_priority
           FROM support_threads t
           JOIN users u ON u.id = t.user_id
           JOIN conversations c ON c.id = t.conversation_id
           LEFT JOIN user_subscriptions sub ON sub.user_id = t.user_id
           WHERE 1=1`;
  if (status && status !== 'all') { q += ' AND t.status = ?'; params.push(status); }
  if (search) { q += ' AND (u.username LIKE ? OR u.email LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
  q += ' ORDER BY awaiting_reply DESC, is_priority DESC, COALESCE(t.last_user_message_at, t.created_at) DESC LIMIT 200';
  const [rows] = await db.query(q, params);
  return rows;
}

async function threadMessages(convId, limit = 200) {
  const [[t]] = await db.query('SELECT user_id FROM support_threads WHERE conversation_id = ?', [convId]);
  if (!t) throw new Error('Not a support conversation');
  const [rows] = await db.query(
    `SELECT m.id, m.sender_id, m.body, m.attachment_url, m.attachment_type, m.created_at
     FROM messages m WHERE m.conversation_id = ? AND m.deleted_at IS NULL ORDER BY m.id DESC LIMIT ?`,
    [convId, Math.min(Math.max(Number(limit) || 200, 1), 500)]
  );
  return { learner_id: t.user_id, messages: rows.reverse() };
}

async function replyAs(convId, body) {
  const s = await getSettings();
  if (!s || !s.support_user_id) throw new Error('Choose the support account in Support settings first');
  const [[t]] = await db.query('SELECT user_id FROM support_threads WHERE conversation_id = ?', [convId]);
  if (!t) throw new Error('Not a support conversation');
  const msg = await ChatService.sendMessage(convId, Number(s.support_user_id), { body });
  return { msg, learnerId: t.user_id };
}

async function setStatus(convId, status) {
  if (!['open', 'resolved'].includes(status)) throw new Error('Bad status');
  const [res] = await db.query('UPDATE support_threads SET status = ? WHERE conversation_id = ?', [status, convId]);
  if (!res.affectedRows) throw new Error('Not found');
  return { ok: true };
}

const BOT_HANDOFF = {
  en: 'I am not sure about that. Please press "Chat with our team" and a person will help you.',
  ar: 'لست متأكدًا من ذلك. اضغط على "الدردشة مع الفريق" وسيساعدك أحد أفراد الفريق.',
};

function faqMatch(faq, text, lang) {
  const words = String(text).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 2);
  let best = null; let score = 0;
  for (const f of faq) {
    const q = String(lang === 'ar' ? f.q_ar || f.q_en : f.q_en || f.q_ar).toLowerCase();
    const n = words.filter((w) => q.includes(w)).length;
    if (n > score) { score = n; best = f; }
  }
  if (!best || score < 2) return null;
  return lang === 'ar' ? best.a_ar || best.a_en : best.a_en || best.a_ar;
}

function botSystemPrompt(x, s, lang, faq) {
  const lines = [
    `You are ${x.bot_name || 'Erydu Assistant'}, the friendly help assistant of the ${x.app_name || 'Erydu'} app (language learning and school).`,
    `Reply in ${lang === 'ar' ? 'Arabic' : 'the language the person writes in (English if unsure)'}. Keep answers under 80 words. Never invent prices, features or policies.`,
    x.bot_instructions || '',
    s && s.email ? `Support email: ${s.email}.` : '',
    s && s.whatsapp_number ? `WhatsApp: ${waDigits(s.whatsapp_number)}.` : '',
    s && (lang === 'ar' ? s.hours_ar || s.hours_en : s.hours_en || s.hours_ar) ? `Support hours: ${lang === 'ar' ? s.hours_ar || s.hours_en : s.hours_en || s.hours_ar}.` : '',
    faq.length ? 'Known answers:\n' + faq.map((f) => `Q: ${f.q_en || f.q_ar}\nA: ${f.a_en || f.a_ar}`).join('\n') : '',
    'If you cannot answer, or the person wants a human, tell them to press "Chat with our team".',
  ];
  return lines.filter(Boolean).join('\n');
}

/** AI helper reply. Falls back to the FAQ, then to "talk to the team", so it never fails the person. */
async function ask(userId, message, history = [], lang = 'en') {
  const text = String(message || '').trim().slice(0, 500);
  if (!text) throw new Error('Write a question first');
  lang = lang === 'ar' ? 'ar' : 'en';
  const x = await getScreen();
  if (!x.bot_enabled) throw new Error('The assistant is not available right now');
  const limit = Number(x.bot_daily_limit) || 20;
  try {
    const [[c]] = await db.query('SELECT COUNT(*) AS n FROM support_bot_log WHERE user_id = ? AND created_at > (NOW() - INTERVAL 1 DAY)', [userId]);
    if (c && Number(c.n) >= limit) {
      return { answer: lang === 'ar' ? 'وصلت إلى حد الأسئلة لهذا اليوم. تحدث مع فريقنا مباشرة.' : 'You reached today\'s question limit. Please chat with our team.', limited: true };
    }
  } catch (e) { if (!isNoTable(e)) throw e; }
  const s = await getSettings();
  const faq = parseFaq(x.faq_json);
  const past = (Array.isArray(history) ? history : []).slice(-6)
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map((m) => ({ role: m.role, content: m.content.slice(0, 500) }));
  let answer = null; let source = 'ai';
  try {
    answer = await require('./aiChat').chat([{ role: 'system', content: botSystemPrompt(x, s, lang, faq) }, ...past, { role: 'user', content: text }], { maxTokens: 300 });
  } catch (e) { console.error('[support] bot AI failed:', e.message); }
  if (!answer) {
    answer = faqMatch(faq, text, lang); source = 'faq';
    if (!answer) { answer = BOT_HANDOFF[lang]; source = 'none'; }
  }
  try { await db.query('INSERT INTO support_bot_log (user_id, question, answer, source) VALUES (?, ?, ?, ?)', [userId, text, answer, source]); }
  catch (e) { if (!isNoTable(e)) console.error('[support] bot log failed:', e.message); }
  return { answer, source };
}

async function botLog(limit = 100) {
  const [rows] = await db.query(
    `SELECT l.id, l.question, l.answer, l.source, l.created_at, u.username
     FROM support_bot_log l LEFT JOIN users u ON u.id = l.user_id ORDER BY l.id DESC LIMIT ?`,
    [Math.min(Math.max(Number(limit) || 100, 1), 300)]);
  return rows;
}

module.exports = { getScreen, parseFaq, cleanUrl, ask, botLog, botSystemPrompt, faqMatch, waDigits, getSettings, publicInfo, openThread, onMessage, listThreads, threadMessages, replyAs, setStatus };
