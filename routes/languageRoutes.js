const express = require('express');
const router = express.Router();
const db = require('../config/database');

// ── LIST active languages (public) ──────────────────
router.get('/languages', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT code, name, native_name, flag, direction, is_default
       FROM languages WHERE is_active = TRUE
       ORDER BY order_number ASC`
    );
    res.json(rows.map(l => ({
      code: l.code,
      name: l.name,
      nativeName: l.native_name,
      flag: l.flag,
      direction: l.direction,
      isDefault: l.is_default === 1 || l.is_default === true,
    })));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── FETCH all translations for a language ──────────
// Used by Flutter to load strings on startup or language change.
router.get('/translations/:lang', async (req, res) => {
  try {
    const lang = req.params.lang;
    const [rows] = await db.query(
      `SELECT trans_key, trans_value, context FROM translations
       WHERE lang_code = ?`,
      [lang]
    );

    // Fall back to English for missing keys
    const [fallback] = await db.query(
      `SELECT trans_key, trans_value FROM translations
       WHERE lang_code = 'en'`
    );

    const dict = {};
    for (const f of fallback) dict[f.trans_key] = f.trans_value;
    for (const r of rows) dict[r.trans_key] = r.trans_value;

    res.json(dict);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
