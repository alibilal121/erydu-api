const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const db = require('../config/database');
const Mail = require('../services/mailService');
const { passwordResetLimiter } = require('../middleware/rateLimiter');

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

    await db.query(
      `INSERT INTO password_resets (user_id, token, expires_at)
       VALUES (?, ?, ?)`,
      [u.id, token, expiresAt]
    );

    await Mail.sendPasswordReset(email, u.username, token, u.id);
    res.json({ success: true });
  } catch (e) {
    console.error('forgot:', e);
    res.status(500).json({ error: e.message });
  }
});

// Verify token validity
router.get('/verify/:token', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT id FROM password_resets
       WHERE token = ? AND expires_at > NOW() AND used = FALSE`,
      [req.params.token]
    );
    res.json({ valid: rows.length > 0 });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Reset password
router.post('/reset', async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password || password.length < 6) {
      return res.status(400).json({ error: 'token + password (min 6) required' });
    }

    const [rows] = await db.query(
      `SELECT id, user_id FROM password_resets
       WHERE token = ? AND expires_at > NOW() AND used = FALSE`,
      [token]
    );
    if (rows.length === 0) return res.status(400).json({ error: 'Invalid or expired token' });

    const r = rows[0];
    const hash = await bcrypt.hash(password, 10);
    await db.query('UPDATE users SET password_hash = ? WHERE id = ?', [hash, r.user_id]);
    await db.query('UPDATE password_resets SET used = TRUE WHERE id = ?', [r.id]);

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
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
