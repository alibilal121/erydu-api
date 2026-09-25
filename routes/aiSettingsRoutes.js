const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const vault = require('../services/keyVault');
const AIConfig = require('../services/aiConfig');

router.use(auth, admin);

// ============ GET settings ============
router.get('/settings', async (req, res) => {
  try {
    const safe = await AIConfig.getSafeSettings();
    res.json(safe);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ============ SET a provider key ============
router.post('/keys/:provider', async (req, res) => {
  try {
    const { provider } = req.params;
    const { key } = req.body;
    if (!['deepseek','gemini','claude'].includes(provider)) {
      return res.status(400).json({ error: 'Unknown provider' });
    }
    if (!key || typeof key !== 'string' || key.length < 10) {
      return res.status(400).json({ error: 'Invalid key' });
    }
    const encrypted = vault.encrypt(key.trim());
    await db.query(
      `UPDATE ai_settings SET ${provider}_key_encrypted = ?, updated_by = ? WHERE id = 1`,
      [encrypted, req.user.userId]
    );
    res.json({ success: true, provider, masked: vault.mask(key.trim()) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ============ DELETE a provider key ============
router.delete('/keys/:provider', async (req, res) => {
  try {
    const { provider } = req.params;
    if (!['deepseek','gemini','claude'].includes(provider)) {
      return res.status(400).json({ error: 'Unknown provider' });
    }
    await db.query(
      `UPDATE ai_settings SET ${provider}_key_encrypted = NULL, updated_by = ? WHERE id = 1`,
      [req.user.userId]
    );
    res.json({ success: true, provider });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ============ TEST a key (makes a real tiny call) ============
router.post('/keys/:provider/test', async (req, res) => {
  try {
    const { provider } = req.params;
    const cfg = await AIConfig.getProvider(provider);
    if (!cfg) return res.status(400).json({ error: 'No key configured for ' + provider });

    // Make a tiny "hi" call to verify
    const result = await testProvider(provider, cfg.key, cfg.model);
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ============ UPDATE settings ============
router.put('/settings', async (req, res) => {
  try {
    const {
      default_provider,
      fallback_order,
      deepseek_model,
      gemini_model,
      claude_model,
      enabled_for_courses,
      enabled_for_stories,
      enabled_for_exercises,
    } = req.body;

    const updates = [];
    const params = [];

    if (default_provider) {
      updates.push('default_provider = ?');
      params.push(default_provider);
    }
    if (fallback_order) {
      updates.push('fallback_order = ?');
      params.push(JSON.stringify(fallback_order));
    }
    if (deepseek_model) { updates.push('deepseek_model = ?'); params.push(deepseek_model); }
    if (gemini_model)   { updates.push('gemini_model = ?');   params.push(gemini_model); }
    if (claude_model)   { updates.push('claude_model = ?');   params.push(claude_model); }
    if (typeof enabled_for_courses === 'boolean') {
      updates.push('enabled_for_courses = ?'); params.push(enabled_for_courses);
    }
    if (typeof enabled_for_stories === 'boolean') {
      updates.push('enabled_for_stories = ?'); params.push(enabled_for_stories);
    }
    if (typeof enabled_for_exercises === 'boolean') {
      updates.push('enabled_for_exercises = ?'); params.push(enabled_for_exercises);
    }

    if (updates.length === 0) return res.json({ success: true, noop: true });

    params.push(req.user.userId);
    await db.query(
      `UPDATE ai_settings SET ${updates.join(', ')}, updated_by = ? WHERE id = 1`,
      params
    );
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ============ Helpers ============
async function testProvider(provider, apiKey, model) {
  try {
    if (provider === 'deepseek') {
      const res = await fetch('https://api.deepseek.com/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: model || 'deepseek-chat',
          messages: [{ role: 'user', content: 'Say "ok" only.' }],
          max_tokens: 5,
        }),
      });
      const data = await res.json();
      if (!res.ok) return { success: false, error: data.error?.message || 'HTTP ' + res.status };
      return { success: true, sample: data.choices?.[0]?.message?.content || '' };
    }

    if (provider === 'gemini') {
      const m = model || 'gemini-1.5-flash';
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: 'Say "ok" only.' }] }],
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) return { success: false, error: data.error?.message || 'HTTP ' + res.status };
      return { success: true, sample: data.candidates?.[0]?.content?.parts?.[0]?.text || '' };
    }

    if (provider === 'claude') {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: model || 'claude-sonnet-4-5',
          max_tokens: 10,
          messages: [{ role: 'user', content: 'Say "ok" only.' }],
        }),
      });
      const data = await res.json();
      if (!res.ok) return { success: false, error: data.error?.message || 'HTTP ' + res.status };
      return { success: true, sample: data.content?.[0]?.text || '' };
    }

    return { success: false, error: 'Unknown provider' };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

module.exports = router;
