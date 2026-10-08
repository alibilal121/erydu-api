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

/** What the apps need to draw the support icon and contact card. Never includes internal ids. */
async function publicInfo() {
  const s = await getSettings();
  if (!s) return { enabled: false, chat_enabled: false };
  return {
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
  const params = [];
  let q = `SELECT t.user_id, t.conversation_id, t.status, t.last_user_message_at, t.last_staff_reply_at,
                  u.username, u.email, c.last_message_preview, c.last_message_at,
                  (t.last_user_message_at IS NOT NULL AND (t.last_staff_reply_at IS NULL OR t.last_staff_reply_at < t.last_user_message_at)) AS awaiting_reply
           FROM support_threads t
           JOIN users u ON u.id = t.user_id
           JOIN conversations c ON c.id = t.conversation_id WHERE 1=1`;
  if (status && status !== 'all') { q += ' AND t.status = ?'; params.push(status); }
  if (search) { q += ' AND (u.username LIKE ? OR u.email LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
  q += ' ORDER BY awaiting_reply DESC, COALESCE(t.last_user_message_at, t.created_at) DESC LIMIT 200';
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

module.exports = { waDigits, getSettings, publicInfo, openThread, onMessage, listThreads, threadMessages, replyAs, setStatus };
