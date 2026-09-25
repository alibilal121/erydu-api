const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const TranslateService = require('../services/translateService');

router.use(auth, admin);

// ── List all languages ──────────────────────────────
router.get('/languages', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT l.*,
        (SELECT COUNT(*) FROM translations WHERE lang_code = l.code) AS key_count
       FROM languages l
       ORDER BY l.order_number ASC`
    );
    res.json(rows.map(l => ({
      code: l.code,
      name: l.name,
      nativeName: l.native_name,
      flag: l.flag,
      direction: l.direction,
      isActive: l.is_active === 1 || l.is_active === true,
      isDefault: l.is_default === 1 || l.is_default === true,
      orderNumber: l.order_number,
      keyCount: l.key_count || 0,
    })));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Create a new language ───────────────────────────
router.post('/languages', async (req, res) => {
  try {
    const { code, name, nativeName, flag, direction, orderNumber } = req.body;
    if (!code || !name || !nativeName) {
      return res.status(400).json({ error: 'code, name, nativeName required' });
    }
    await db.query(
      `INSERT INTO languages (code, name, native_name, flag, direction, is_active, order_number)
       VALUES (?, ?, ?, ?, ?, TRUE, ?)`,
      [code, name, nativeName, flag || null, direction || 'ltr', orderNumber || 99]
    );
    res.status(201).json({ success: true, code });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Language already exists' });
    }
    res.status(500).json({ error: e.message });
  }
});

// ── Update a language ───────────────────────────────
router.put('/languages/:code', async (req, res) => {
  try {
    const b = req.body;
    await db.query(
      `UPDATE languages SET
        name = COALESCE(?, name),
        native_name = COALESCE(?, native_name),
        flag = COALESCE(?, flag),
        direction = COALESCE(?, direction),
        is_active = COALESCE(?, is_active),
        is_default = COALESCE(?, is_default),
        order_number = COALESCE(?, order_number)
       WHERE code = ?`,
      [
        b.name, b.nativeName, b.flag, b.direction,
        typeof b.isActive === 'boolean' ? (b.isActive ? 1 : 0) : null,
        typeof b.isDefault === 'boolean' ? (b.isDefault ? 1 : 0) : null,
        b.orderNumber, req.params.code,
      ]
    );
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Delete a language (and its translations) ────────
router.delete('/languages/:code', async (req, res) => {
  try {
    if (req.params.code === 'en') {
      return res.status(400).json({ error: 'Cannot delete the base language' });
    }
    await db.query('DELETE FROM translations WHERE lang_code = ?', [req.params.code]);
    await db.query('DELETE FROM languages WHERE code = ?', [req.params.code]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Get all translations for a language ─────────────
router.get('/languages/:code/translations', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT trans_key, trans_value, context, updated_at
       FROM translations
       WHERE lang_code = ?
       ORDER BY context ASC, trans_key ASC`,
      [req.params.code]
    );

    // Also fetch English to show as reference
    const [en] = await db.query(
      `SELECT trans_key, trans_value FROM translations WHERE lang_code = 'en'`
    );
    const enDict = {};
    for (const e of en) enDict[e.trans_key] = e.trans_value;

    // All English keys (in case this language is missing some)
    const allKeys = Object.keys(enDict);

    const result = allKeys.map(k => {
      const match = rows.find(r => r.trans_key === k);
      return {
        key: k,
        en: enDict[k],
        value: match?.trans_value || '',
        context: match?.context || null,
        isMissing: !match,
      };
    });

    res.json(result);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Bulk save translations for a language ───────────
// Body: { translations: [{ key, value }] }
router.put('/languages/:code/translations', async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const code = req.params.code;
    const list = req.body.translations || [];

    let saved = 0;
    for (const t of list) {
      if (!t.key || t.value === undefined) continue;

      const [existing] = await conn.query(
        `SELECT id FROM translations WHERE lang_code = ? AND trans_key = ?`,
        [code, t.key]
      );

      if (existing.length > 0) {
        await conn.query(
          'UPDATE translations SET trans_value = ? WHERE id = ?',
          [t.value, existing[0].id]
        );
      } else {
        await conn.query(
          `INSERT INTO translations (lang_code, trans_key, trans_value, context)
           VALUES (?, ?, ?, ?)`,
          [code, t.key, t.value, t.context || null]
        );
      }
      saved++;
    }

    await conn.commit();
    res.json({ success: true, saved });
  } catch (e) {
    await conn.rollback();
    res.status(500).json({ error: e.message });
  } finally {
    conn.release();
  }
});

// ── Stats ───────────────────────────────────────────
router.get('/stats', async (req, res) => {
  try {
    const [langs] = await db.query(
      `SELECT l.code, l.name, l.native_name, l.flag, l.direction,
        (SELECT COUNT(*) FROM translations WHERE lang_code = l.code) AS key_count
       FROM languages l WHERE l.is_active = TRUE
       ORDER BY l.order_number ASC`
    );
    const [[{ total_keys }]] = await db.query(
      `SELECT COUNT(DISTINCT trans_key) AS total_keys FROM translations`
    );
    res.json({
      languages: langs.map(l => ({
        code: l.code,
        name: l.name,
        nativeName: l.native_name,
        flag: l.flag,
        direction: l.direction,
        keyCount: l.key_count,
        completeness: total_keys > 0
          ? Math.round((l.key_count / total_keys) * 100)
          : 0,
      })),
      totalKeys: total_keys,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


// ═══════════════════════════════════════════════════════
//  AUTO-TRANSLATE — fetch English keys, translate, save
// ═══════════════════════════════════════════════════════
router.post('/languages/:code/auto-translate', async (req, res) => {
  try {
    const code = req.params.code;
    if (code === 'en') {
      return res.status(400).json({ error: 'Cannot translate to English (it is the source)' });
    }

    const { overwrite = false } = req.body;

    // Get all English keys (with context for new inserts)
    const [enRows] = await db.query(
      "SELECT trans_key, trans_value, context FROM translations WHERE lang_code = 'en'"
    );

    // Get existing translations for target
    const [existing] = await db.query(
      'SELECT trans_key, trans_value FROM translations WHERE lang_code = ?',
      [code]
    );
    const existingMap = Object.fromEntries(existing.map(r => [r.trans_key, r.trans_value]));

    let translated = 0;
    let skipped = 0;
    let failed = 0;

    for (const row of enRows) {
      const key = row.trans_key;
      const enValue = row.trans_value || '';
      const currentValue = existingMap[key];

      // Skip if already has a non-empty translation and not overwriting
      if (!overwrite && currentValue && currentValue.trim()) {
        skipped++;
        continue;
      }
      if (!enValue.trim()) {
        skipped++;
        continue;
      }

      const t = await TranslateService.translate(enValue, 'en', code);
      if (!t) {
        failed++;
        continue;
      }

      if (existingMap[key] !== undefined) {
        await db.query(
          'UPDATE translations SET trans_value = ? WHERE lang_code = ? AND trans_key = ?',
          [t, code, key]
        );
      } else {
        await db.query(
          'INSERT INTO translations (lang_code, trans_key, trans_value, context) VALUES (?, ?, ?, ?)',
          [code, key, t, row.context || null]
        );
      }
      translated++;

      // Rate-limit protection
      await new Promise(r => setTimeout(r, 80));
    }

    res.json({
      success: true,
      translated,
      skipped,
      failed,
      total: enRows.length,
    });
  } catch (err) {
    console.error('auto-translate:', err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════
//  TRANSLATE ONE KEY — for live single-key translation
// ═══════════════════════════════════════════════════════
router.post('/translate-one', async (req, res) => {
  try {
    const { text, from = 'en', to } = req.body;
    if (!text || !to) return res.status(400).json({ error: 'text and to required' });
    const translated = await TranslateService.translate(text, from, to);
    if (!translated) return res.status(500).json({ error: 'Translation failed' });
    res.json({ translated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Translation settings (Google API key + enable flag) ──
router.get('/translation-settings', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT setting_key, setting_value FROM game_settings
       WHERE setting_key IN ('google_translate_api_key','translation_auto_enabled','translation_monthly_char_limit')`
    );
    const out = {};
    for (const r of rows) out[r.setting_key] = r.setting_value;

    res.json({
      google_translate_api_key_set: Boolean(out.google_translate_api_key),
      google_translate_api_key_preview: out.google_translate_api_key
        ? out.google_translate_api_key.slice(0, 8) + '…' + out.google_translate_api_key.slice(-4)
        : null,
      translation_auto_enabled: out.translation_auto_enabled === '1',
      translation_monthly_char_limit: Number(out.translation_monthly_char_limit) || 400000,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.put('/translation-settings', async (req, res) => {
  try {
    const { google_translate_api_key, translation_auto_enabled, translation_monthly_char_limit } = req.body;
    const updates = [];

    if (typeof google_translate_api_key === 'string' && google_translate_api_key.trim() !== '') {
      updates.push(['google_translate_api_key', google_translate_api_key.trim()]);
    }
    if (typeof translation_auto_enabled === 'boolean') {
      updates.push(['translation_auto_enabled', translation_auto_enabled ? '1' : '0']);
    }
    if (Number.isFinite(Number(translation_monthly_char_limit))) {
      updates.push(['translation_monthly_char_limit', String(translation_monthly_char_limit)]);
    }

    for (const [k, v] of updates) {
      await db.query(
        `INSERT INTO game_settings (setting_key, setting_value)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
        [k, v]
      );
    }

    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
