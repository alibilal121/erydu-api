/**
 * authSmsRoutes.js
 * ----------------
 * User-facing SMS OTP endpoints.
 * Mounted at /api/auth/sms
 */

const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const auth = require('../middleware/auth');
const Sms = require('../services/smsService');
const db = require('../config/database');

const sendLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  message: { error: 'Too many SMS requests. Try again later.' },
});

const verifyLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 20,
  message: { error: 'Too many verification attempts.' },
});

// ── POST /api/auth/sms/send-otp ─────────────────
// Public: send an OTP to a phone for verification.
router.post('/send-otp', sendLimiter, async (req, res) => {
  try {
    const { phone, purpose = 'verify' } = req.body || {};
    if (!phone) return res.status(400).json({ error: 'phone required' });

    const normalized = Sms.normalize(phone);
    // Basic sanity check
    if (!/^\+?\d{8,15}$/.test(normalized)) {
      return res.status(400).json({ error: 'Invalid phone number' });
    }

    const r = await Sms.sendOtp(normalized, purpose);
    if (r.skipped) {
      return res.status(200).json({ sent: false, reason: r.reason, phone: normalized });
    }
    if (!r.sent) {
      return res.status(502).json({ error: r.error || 'Failed to send SMS' });
    }
    res.json({ sent: true, phone: normalized, expiresAt: r.expiresAt });
  } catch (e) {
    console.error('sms send-otp:', e.message);
    res.status(500).json({ error: e.message });
  }
});

// ── POST /api/auth/sms/verify-otp ───────────────
// Public: verify OTP and return whether it matches.
// If authenticated, also links the phone to the user.
router.post('/verify-otp', verifyLimiter, async (req, res) => {
  try {
    const { phone, code, purpose = 'verify' } = req.body || {};
    if (!phone || !code) return res.status(400).json({ error: 'phone and code required' });

    const r = await Sms.verifyOtp(phone, code, purpose);
    if (!r.ok) return res.status(400).json({ error: r.error });

    // If there's an auth header, link the phone to the current user
    let linked = false;
    const hdr = req.headers.authorization;
    if (hdr) {
      try {
        const jwt = require('jsonwebtoken');
        const token = hdr.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        await db.query(
          'UPDATE users SET phone = ?, phone_verified = 1 WHERE id = ?',
          [r.phone, decoded.userId]
        );
        linked = true;
      } catch { /* anonymous verify — just return ok */ }
    }

    res.json({ ok: true, phone: r.phone, linked });
  } catch (e) {
    console.error('sms verify-otp:', e.message);
    res.status(500).json({ error: e.message });
  }
});

// ── POST /api/auth/sms/unlink ───────────────────
// Authenticated: remove the phone from the account.
router.post('/unlink', auth, async (req, res) => {
  try {
    await db.query('UPDATE users SET phone = NULL, phone_verified = 0 WHERE id = ?', [req.user.userId]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
