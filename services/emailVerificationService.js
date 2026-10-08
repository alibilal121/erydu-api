// Email verification for new accounts. Gentle by design: learners are NOT locked out while
// unverified; clients show a "verify your email" banner with a resend button.
const crypto = require('crypto');
const db = require('../config/database');

const HOURS_48 = 48 * 3600 * 1000;
const RESEND_GAP_MS = 2 * 60 * 1000;

const hash = (t) => crypto.createHash('sha256').update(t).digest('hex');
const isNoTable = (e) => e && (e.code === 'ER_NO_SUCH_TABLE' || e.errno === 1146);

function linkFor(token) {
  const base = process.env.API_PUBLIC_URL || 'https://realtime.erydu.com/api';
  return `${base}/users/verify-email?token=${token}`;
}

function mailHtml(username, link) {
  return `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;line-height:1.6">
  <h2>Confirm your email</h2>
  <p>Hi ${String(username).replace(/[<>&]/g, '')}, tap the button to confirm your email for Erydu.</p>
  <p><a href="${link}" style="background:#059669;color:#fff;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:bold">Confirm email</a></p>
  <p style="color:#666;font-size:13px">The link works for 48 hours. If you did not create an account, ignore this email.</p>
  <hr><div dir="rtl" style="text-align:right"><h3>أكّد بريدك الإلكتروني</h3><p>اضغط على الزر لتأكيد بريدك في إيريدو. الرابط صالح 48 ساعة.</p></div></div>`;
}

/** Creates (or refreshes) the token and mails it. Never throws. */
async function sendFor(userId, email, username, { force = false } = {}) {
  try {
    const [[cur]] = await db.query('SELECT sent_at, verified_at FROM email_verifications WHERE user_id = ?', [userId]);
    if (cur && cur.verified_at) return { already: true };
    if (cur && !force && Date.now() - new Date(cur.sent_at).getTime() < RESEND_GAP_MS) return { tooSoon: true };
    const token = crypto.randomBytes(32).toString('hex');
    await db.query(
      `INSERT INTO email_verifications (user_id, token_hash, expires_at, sent_at) VALUES (?, ?, ?, NOW())
       ON DUPLICATE KEY UPDATE token_hash = VALUES(token_hash), expires_at = VALUES(expires_at), sent_at = NOW(), verified_at = NULL`,
      [userId, hash(token), new Date(Date.now() + HOURS_48)]
    );
    const MailService = require('./mailService');
    const r = await MailService.send(email, 'Confirm your email / أكّد بريدك الإلكتروني', mailHtml(username, linkFor(token)), { type: 'verify_email', userId });
    return { sent: !!r.sent };
  } catch (e) {
    if (!isNoTable(e)) console.warn('[emailVerification] send failed:', e.message);
    return { error: true };
  }
}

async function verify(token) {
  if (!/^[a-f0-9]{64}$/.test(String(token || ''))) return false;
  const [r] = await db.query(
    'UPDATE email_verifications SET verified_at = NOW() WHERE token_hash = ? AND verified_at IS NULL AND expires_at > NOW()',
    [hash(token)]
  );
  return r.affectedRows > 0;
}

/** Existing accounts (no row) count as verified. */
async function isVerified(userId) {
  try {
    const [[row]] = await db.query('SELECT verified_at FROM email_verifications WHERE user_id = ?', [userId]);
    return !row || !!row.verified_at;
  } catch (e) { if (isNoTable(e)) return true; throw e; }
}

module.exports = { sendFor, verify, isVerified, linkFor };
