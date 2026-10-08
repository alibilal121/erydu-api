const express = require('express');
const router = express.Router();
const MailService = require('../services/mailService');
const { authLimiter, passwordResetLimiter } = require('../middleware/rateLimiter');
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');
const recaptcha = require('../middleware/recaptcha');
const db = require('../config/database');

// Columns returned to the client for "the signed-in user". Keep this in sync with
// the shape the web app caches in localStorage — anything missing here silently
// disappears from the UI after a reload (avatar / cover_url used to do exactly that).
const PUBLIC_USER_SELECT =
  'SELECT id, username, email, avatar, cover_url, role, phone, phone_verified, created_at ' +
  'FROM users WHERE id = ? LIMIT 1';

router.post('/register', authLimiter, recaptcha({ protect: 'register' }), userController.register);
router.post('/login', authLimiter, recaptcha({ protect: 'login' }), userController.login);
router.post('/login/verify-2fa', authLimiter, userController.verify2FA);
router.get('/profile', auth, userController.getProfile);

// ── Email verification (new accounts only; never blocks the learner) ──
router.get('/verify-email', async (req, res) => {
  const ok = await require('../services/emailVerificationService').verify(String(req.query.token || ''));
  res.status(ok ? 200 : 400).type('html').send(
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
     <body style="font-family:Arial,sans-serif;text-align:center;padding:48px 20px">
     <h2>${ok ? 'Email confirmed ✅' : 'This link is not valid or has expired'}</h2>
     <p dir="rtl">${ok ? 'تم تأكيد بريدك الإلكتروني ✅' : 'الرابط غير صالح أو انتهت صلاحيته'}</p>
     <p><a href="https://erydu.com">erydu.com</a></p></body>`
  );
});

router.get('/me/email-status', auth, async (req, res) => {
  try { res.json({ verified: await require('../services/emailVerificationService').isVerified(req.user.userId) }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/resend-verification', authLimiter, auth, async (req, res) => {
  try {
    const V = require('../services/emailVerificationService');
    if (await V.isVerified(req.user.userId)) return res.json({ verified: true });
    const [[u]] = await db.query('SELECT email, username FROM users WHERE id = ?', [req.user.userId]);
    const r = await V.sendFor(req.user.userId, u.email, u.username);
    res.json({ sent: !!r.sent, too_soon: !!r.tooSoon });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── POST /users/me/change-password ──
// The signed-in learner changes their own password: the current one is required.
// Every other session is signed out; this device gets a fresh token and stays in.
router.post('/me/change-password', authLimiter, auth, async (req, res) => {
  try {
    const { current_password, new_password } = req.body || {};
    if (!current_password || !new_password) {
      return res.status(400).json({ error: 'Current and new password are required' });
    }
    if (String(new_password).length < 6) {
      return res.status(400).json({ error: 'The new password must be at least 6 characters', code: 'WEAK_PASSWORD' });
    }
    if (current_password === new_password) {
      return res.status(400).json({ error: 'The new password must be different', code: 'SAME_PASSWORD' });
    }
    const [[u]] = await db.query('SELECT id, username, email, role, password_hash FROM users WHERE id = ?', [req.user.userId]);
    if (!u || !u.password_hash) return res.status(400).json({ error: 'This account has no password (social sign-in). Use "Forgot password" to set one.', code: 'NO_PASSWORD' });
    const bcrypt = require('bcryptjs');
    if (!(await bcrypt.compare(String(current_password), u.password_hash))) {
      return res.status(401).json({ error: 'The current password is wrong', code: 'WRONG_PASSWORD' });
    }
    await db.query('UPDATE users SET password_hash = ? WHERE id = ?', [await bcrypt.hash(String(new_password), 10), u.id]);
    await require('../services/tokenGuard').revokeAll(u.id);
    const jwt = require('jsonwebtoken');
    const token = jwt.sign({ userId: u.id, username: u.username, role: u.role }, process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
    require('../services/mailService').sendPasswordChanged(u.email, u.username, u.id).catch(() => {});
    res.json({ success: true, token });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── GET /users/me ──
router.get('/me', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      PUBLIC_USER_SELECT,
      [req.user.userId]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── PUT /users/me ──
router.put('/me', auth, async (req, res) => {
  try {
    const { username, avatar, cover_url } = req.body || {};
    const fields = [];
    const params = [];

    if (username !== undefined) {
      const name = String(username).trim();
      if (name.length < 3 || name.length > 50) {
        return res.status(400).json({ error: 'Username must be 3–50 characters' });
      }
      fields.push('username = ?');
      params.push(name);
    }

    if (avatar !== undefined) {
      if (avatar === null || avatar === '') {
        fields.push('avatar = NULL');
      } else {
        if (typeof avatar !== 'string' || avatar.length > 500) {
          return res.status(400).json({ error: 'Invalid avatar URL' });
        }
        fields.push('avatar = ?');
        params.push(avatar);
      }
    }

    if (cover_url !== undefined) {
      if (cover_url === null || cover_url === '') {
        fields.push('cover_url = NULL');
      } else {
        if (typeof cover_url !== 'string' || cover_url.length > 500) {
          return res.status(400).json({ error: 'Invalid cover URL' });
        }
        fields.push('cover_url = ?');
        params.push(cover_url);
      }
    }

    if (fields.length === 0) {
      return res.status(400).json({ error: 'Nothing to update' });
    }

    params.push(req.user.userId);
    await db.query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, params);

    const [rows] = await db.query(
      PUBLIC_USER_SELECT,
      [req.user.userId]
    );
    res.json(rows[0]);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Username already taken' });
    }
    res.status(500).json({ error: err.message });
  }
});



// ═══════════════════════════════════════════════════════════════════════
//  SELF-DELETE ACCOUNT — Facebook-style 30-day grace
// ═══════════════════════════════════════════════════════════════════════
const bcrypt = require('bcryptjs');

// ── POST /users/me/delete — schedule deletion in 30 days ──────────────
// "Log out everywhere": every token issued so far stops working.
router.post('/me/logout-all', auth, async (req, res) => {
  try {
    await require('../services/tokenGuard').revokeAll(req.user.userId);
    res.json({ success: true });
  } catch (e) {
    console.error('logout-all:', e.message);
    res.status(500).json({ error: 'Could not log out other sessions' });
  }
});

router.post('/me/delete', auth, async (req, res) => {
  try {
    const { password, confirm } = req.body || {};
    if (confirm !== 'DELETE') {
      return res.status(400).json({ error: 'Type DELETE to confirm' });
    }
    if (!password) {
      return res.status(400).json({ error: 'Password is required' });
    }

    const [[user]] = await db.query(
      'SELECT id, password_hash, deletion_scheduled_at FROM users WHERE id = ?',
      [req.user.userId]
    );
    if (!user) return res.status(404).json({ error: 'User not found' });

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'Wrong password' });

    // Already scheduled — idempotent
    if (user.deletion_scheduled_at) {
      return res.json({
        already_scheduled: true,
        scheduled_at: user.deletion_scheduled_at,
      });
    }

    await db.query(
      `UPDATE users
       SET deletion_requested_at = NOW(),
           deletion_scheduled_at = DATE_ADD(NOW(), INTERVAL 30 DAY)
       WHERE id = ?`,
      [req.user.userId]
    );

    const [[updated]] = await db.query(
      'SELECT deletion_scheduled_at FROM users WHERE id = ?',
      [req.user.userId]
    );

    res.json({
      ok: true,
      scheduled_at: updated.deletion_scheduled_at,
      message: 'Account will be permanently deleted in 30 days.',
    });
  } catch (e) {
    console.error('[me/delete]', e);
    res.status(500).json({ error: 'Could not schedule account deletion' });
  }
});

// ── POST /users/me/cancel-delete — cancel pending deletion ────────────
router.post('/me/cancel-delete', auth, async (req, res) => {
  try {
    await db.query(
      `UPDATE users
       SET deletion_requested_at = NULL,
           deletion_scheduled_at = NULL
       WHERE id = ?`,
      [req.user.userId]
    );
    res.json({ ok: true, message: 'Account deletion cancelled.' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── GET /users/me/deletion-status — check if a deletion is pending ────
router.get('/me/deletion-status', auth, async (req, res) => {
  try {
    const [[row]] = await db.query(
      'SELECT deletion_requested_at, deletion_scheduled_at FROM users WHERE id = ?',
      [req.user.userId]
    );
    res.json({
      pending: !!row?.deletion_scheduled_at,
      requested_at: row?.deletion_requested_at || null,
      scheduled_at: row?.deletion_scheduled_at || null,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
