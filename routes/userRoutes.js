const express = require('express');
const router = express.Router();
const MailService = require('../services/mailService');
const { authLimiter, passwordResetLimiter } = require('../middleware/rateLimiter');
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');
const recaptcha = require('../middleware/recaptcha');
const db = require('../config/database');
const SubscriptionService = require('../services/subscriptionService');

// Columns returned to the client for "the signed-in user". Keep this in sync with
// the shape the web app caches in localStorage — anything missing here silently
// disappears from the UI after a reload (avatar / cover_url used to do exactly that).
const PUBLIC_USER_SELECT =
  'SELECT id, username, email, avatar, cover_url, role, phone, phone_verified, created_at ' +
  'FROM users WHERE id = ? LIMIT 1';

router.post('/register', authLimiter, recaptcha({ protect: 'register' }), userController.register);
const accountLoginLimiter=require('express-rate-limit')({
  windowMs:15*60000,max:10,skipSuccessfulRequests:true,standardHeaders:true,legacyHeaders:false,
  keyGenerator:req=>require('node:crypto').createHash('sha256').update(typeof req.body?.email==='string'?req.body.email.trim().toLowerCase():'missing-email').digest('hex'),
  message:{error:'Too many attempts. Try again later.'}
});
const challengeLimiter=require('express-rate-limit')({
  windowMs:10*60000,max:8,standardHeaders:true,legacyHeaders:false,
  keyGenerator:req=>require('node:crypto').createHash('sha256').update(String(req.body?.tempToken||'missing-token')).digest('hex'),
  message:{error:'Too many verification attempts. Sign in again.'}
});
router.post('/login', accountLoginLimiter, authLimiter, recaptcha({ protect: 'login' }), userController.login);
router.post('/login/verify-2fa', challengeLimiter, authLimiter, userController.verify2FA);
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
router.post('/me/change-password', authLimiter, auth, require('../controllers/accountPasswordController'));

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
      const name = String(username).normalize('NFKC').trim();
      if ([...name].length < 3 || [...name].length > 50 || /[\p{Cc}\p{Cf}]/u.test(name)) {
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
        if (!(await SubscriptionService.isPro(req.user.userId))) {
          return res.status(403).json({ code: 'PRO_REQUIRED', error: 'Changing your profile cover requires Pro', upgrade_url: '/pro' });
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
      return res.status(409).json({ error: 'Username already taken', code:'USERNAME_TAKEN' });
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
