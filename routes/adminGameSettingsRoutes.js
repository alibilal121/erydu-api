const express = require('express');
const router = express.Router();

const db = require('../config/database');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const {
  getGameSettings,
  normalize,
  FIELDS,
  KEYS,
} = require('../utils/gameSettings');

router.use(auth, admin);

// ── GET current rules ──
router.get('/', async (req, res) => {
  try {
    const current = await getGameSettings();
    res.json({
      settings: current,
      bounds: FIELDS,   // so the UI can render min/max
      keys: KEYS,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── PUT update rules ──
router.put('/', async (req, res) => {
  try {
    const incoming = req.body || {};
    // Only accept keys we recognise
    const clean = {};
    for (const k of KEYS) {
      if (incoming[k] !== undefined && incoming[k] !== null && incoming[k] !== '') {
        clean[k] = incoming[k];
      }
    }
    if (Object.keys(clean).length === 0) {
      return res.json({ success: true, noop: true });
    }

    // Normalise + clamp
    const validated = normalize(clean);

    // Upsert each field into game_settings (key/value shape)
    for (const k of Object.keys(validated)) {
      await db.query(
        `INSERT INTO game_settings (setting_key, setting_value)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value),
                                 updated_at = NOW()`,
        [k, String(validated[k])]
      );
    }

    const fresh = await getGameSettings();
    res.json({ success: true, settings: fresh });
  } catch (e) {
    console.error('admin/game-settings PUT:', e);
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
