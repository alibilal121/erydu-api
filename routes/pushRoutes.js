const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const PushService = require('../services/pushService');

router.use(auth);

// Register a device token
router.post('/push/register', async (req, res) => {
  try {
    const { token, platform, deviceInfo } = req.body;
    if (!token) return res.status(400).json({ error: 'token required' });

    await PushService.registerToken(
      req.user.userId,
      token,
      platform || 'web',
      deviceInfo || null
    );

    res.json({ success: true });
  } catch (e) {
    console.error('push register:', e);
    res.status(500).json({ error: e.message });
  }
});

// Unregister a token (logout)
router.post('/push/unregister', async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) return res.status(400).json({ error: 'token required' });
    await PushService.removeToken(req.user.userId, token);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Get user's push status
router.get('/push/status', async (req, res) => {
  try {
    const db = require('../config/database');
    const [rows] = await db.query(
      `SELECT platform, device_info, is_active, last_seen
       FROM push_tokens
       WHERE user_id = ?
       ORDER BY last_seen DESC`,
      [req.user.userId]
    );
    res.json({
      tokens: rows,
      hasActiveToken: rows.some(r => r.is_active),
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
