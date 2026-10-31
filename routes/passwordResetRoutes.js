const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const db = require('../config/database');
const Mail = require('../services/mailService');
const { passwordResetLimiter } = require('../middleware/rateLimiter');
const tokenGuard = require('../services/tokenGuard');
const rateLimit = require('express-rate-limit');

// Guessing reset tokens: its own budget, separate from /forgot's 3 per hour.
const resetSubmitLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: { error: 'Too many password reset attempts. Try again later.' },
});

// Only a SHA-256 of each reset token is stored, so a leaked DB or backup
// can't be used to reset passwords. (Tokens issued before this change stop
// working; they expire within an hour anyway.)
const hashToken = (t) => crypto.createHash('sha256').update(String(t)).digest('hex');

// Request reset
router.post('/forgot', passwordResetLimiter, async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'email required' });

    const [users] = await db.query(
      'SELECT id, username FROM users WHERE email = ?',
      [email]
    );
    // Always respond OK (don't leak whether email exists)
    if (users.length === 0) return res.json({ success: true });

    const u = users[0];
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    // One live token per user: older unused ones stop working.
    await db.query('UPDATE password_resets SET used = TRUE WHERE user_id = ? AND used = FALSE', [u.id]);
    await db.query(
      `INSERT INTO password_resets (user_id, token, expires_at)
       VALUES (?, ?, ?)`,
      [u.id, hashToken(token), expiresAt]
    );

    setImmediate(() => Mail.sendPasswordReset(email, u.username, token, u.id).catch(() => {}));
    res.json({ success: true });
  } catch (e) {
    console.error('forgot:', e);
    res.status(e.status || 500).json({ error: e.message });
  }
});

// Verify token validity
router.get('/verify/:token', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT id FROM password_resets
       WHERE token = ? AND expires_at > NOW() AND used = FALSE`,
      [hashToken(req.params.token)]
    );
    res.json({ valid: rows.length > 0 });
  } catch (e) { res.status(e.status || 500).json({ error: e.message }); }
});

// Reset password
router.post('/reset', resetSubmitLimiter, async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || typeof password !== 'string') {
      return res.status(400).json({ error: 'token and password required' });
    }

    require('../services/passwordPolicy').validateNewPassword(password);
    const [rows] = await db.query(
      `SELECT id, user_id FROM password_resets
       WHERE token = ? AND expires_at > NOW() AND used = FALSE`,
      [hashToken(token)]
    );
    if (rows.length === 0) return res.status(400).json({ error: 'Invalid or expired token' });

    const r = rows[0];
    // Claim the token first so two parallel requests can't both use it.
    const [claim] = await db.query(
      'UPDATE password_resets SET used = TRUE WHERE id = ? AND used = FALSE', [r.id]
    );
    if (!claim.affectedRows) return res.status(400).json({ error: 'Invalid or expired token' });

    const hash = await bcrypt.hash(password, 10);
    await db.query('UPDATE users SET password_hash = ? WHERE id = ?', [hash, r.user_id]);
    // Sign out every existing session (whoever had the old password).
    await tokenGuard.revokeAll(r.user_id);

    // Send password-changed notification email
    try {
      const [urows] = await db.query('SELECT email, username FROM users WHERE id = ?', [r.user_id]);
      if (urows.length) {
        await Mail.sendPasswordChanged(urows[0].email, urows[0].username, r.user_id);
      }
    } catch (e) {
      console.error('password-changed email:', e.message);
    }

    res.json({ success: true });
  } catch (e) { res.status(e.status || 500).json({ error: e.message }); }
});

module.exports = router;
