const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const { getGameSettings, FIELDS, KEYS } = require('../utils/gameSettings');

// GET all user settings
router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT setting_key, setting_value FROM user_settings WHERE user_id = ?',
      [req.user.userId]
    );
    const settings = {};
    rows.forEach(row => {
      try {
        settings[row.setting_key] = JSON.parse(row.setting_value);
      } catch {
        settings[row.setting_key] = row.setting_value;
      }
    });
    res.json(settings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// POST set a user setting (upsert)
router.post('/', auth, async (req, res) => {
  try {
    const { key, value } = req.body;
    if (!key) return res.status(400).json({ error: 'Key is required' });
    const valueStr = typeof value === 'string' ? JSON.stringify(value) : JSON.stringify(value);
    const [existing] = await db.query(
      'SELECT id FROM user_settings WHERE user_id = ? AND setting_key = ?',
      [req.user.userId, key]
    );
    if (existing.length > 0) {
      await db.query(
        'UPDATE user_settings SET setting_value = ? WHERE user_id = ? AND setting_key = ?',
        [valueStr, req.user.userId, key]
      );
    } else {
      await db.query(
        'INSERT INTO user_settings (user_id, setting_key, setting_value) VALUES (?, ?, ?)',
        [req.user.userId, key, valueStr]
      );
    }
    res.json({ message: 'Setting saved' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// DELETE a user setting
router.delete('/:key', auth, async (req, res) => {
  try {
    const { key } = req.params;
    await db.query(
      'DELETE FROM user_settings WHERE user_id = ? AND setting_key = ?',
      [req.user.userId, key]
    );
    res.json({ message: 'Setting deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════
//  Game settings (hearts, refill) — global, admin-managed
// ═══════════════════════════════════════════════════════
//  Read/written through utils/gameSettings so the value the
//  admin saves is byte-for-byte the value the React app reads.

// GET /settings/game — public (the learner app reads this)
router.get('/game', async (req, res) => {
  res.json(await getGameSettings());
});

// PUT /settings/game — admin only
router.put('/game', auth, admin, async (req, res) => {
  try {
    // Validate first: reject the whole request rather than persisting
    // half of it, so the admin form never shows a partial save.
    const incoming = {};
    for (const key of KEYS) {
      if (req.body[key] === undefined) continue;
      const n = Number(req.body[key]);
      if (!Number.isFinite(n)) {
        return res.status(400).json({ error: `${key} must be a number` });
      }
      const { min, max } = FIELDS[key];
      if (n < min || n > max) {
        return res
          .status(400)
          .json({ error: `${key} must be between ${min} and ${max}` });
      }
      incoming[key] = String(Math.round(n));
    }

    for (const [key, value] of Object.entries(incoming)) {
      await db.query(
        `INSERT INTO game_settings (setting_key, setting_value)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
        [key, value]
      );
    }

    // Echo back what is now actually stored.
    res.json(await getGameSettings());
  } catch (e) {
    console.error('settings put:', e);
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
