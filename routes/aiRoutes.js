const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const AIService = require('../services/aiService');

router.use(auth, admin);

// ============================================================================
// CONFIG
// ============================================================================

router.get('/settings', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, default_provider AS provider, deepseek_model AS model, 0 AS max_tokens, enabled_for_courses AS is_enabled, updated_at, LENGTH(deepseek_key_encrypted) AS key_length FROM ai_settings WHERE id = 1'
    );
    res.json(rows[0] || {});
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put('/settings', async (req, res) => {
  try {
    const { provider, api_key, model, max_tokens, is_enabled } = req.body;
    // Only update api_key if provided (non-empty)
    if (api_key && api_key.length > 0) {
      await db.query(
        'UPDATE ai_settings SET api_key = ? WHERE id = 1',
        [api_key]
      );
    }
    await db.query(
      `UPDATE ai_settings SET
        provider = COALESCE(?, provider),
        model = COALESCE(?, model),
        max_tokens = COALESCE(?, max_tokens),
        is_enabled = COALESCE(?, is_enabled)
       WHERE id = 1`,
      [provider, model, max_tokens, is_enabled]
    );
    const [rows] = await db.query('SELECT * FROM ai_settings WHERE id = 1');
    res.json({ ...rows[0], api_key: rows[0].api_key ? '***' : null });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Test the current AI provider
router.post('/test', async (req, res) => {
  try {
    const result = await AIService.generateVocabulary('greetings', 'Spanish', 3);
    res.json({ success: true, provider: result.provider, sample: result.words });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ============================================================================
// GENERATE
// ============================================================================

// Generate vocabulary
router.post('/generate/vocabulary', async (req, res) => {
  try {
    const { topic, language, count = 10, course_id } = req.body;
    if (!topic || !language) {
      return res.status(400).json({ error: 'topic and language required' });
    }
    const result = await AIService.generateVocabulary(topic, language, count);

    // Save to history
    await db.query(
      `INSERT INTO ai_generations (generation_type, course_id, prompt, result, provider, tokens_used, created_by)
       VALUES ('vocabulary', ?, ?, ?, ?, ?, ?)`,
      [course_id || null, `${topic} / ${language}`, JSON.stringify(result), result.provider, result.tokens_used || 0, req.user.userId]
    );

    res.json(result);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Generate exercises from vocab
router.post('/generate/exercises', async (req, res) => {
  try {
    const { vocab, language, count = 10, lesson_id } = req.body;
    if (!Array.isArray(vocab) || !language) {
      return res.status(400).json({ error: 'vocab array and language required' });
    }
    const result = await AIService.generateExercises(vocab, language, count);

    await db.query(
      `INSERT INTO ai_generations (generation_type, lesson_id, prompt, result, provider, tokens_used, created_by)
       VALUES ('exercises', ?, ?, ?, ?, ?, ?)`,
      [lesson_id || null, `Generate ${count} exercises for ${language}`, JSON.stringify(result), result.provider, result.tokens_used || 0, req.user.userId]
    );

    res.json(result);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Generate story
router.post('/generate/story', async (req, res) => {
  try {
    const { topic, language, lines = 6, course_id } = req.body;
    if (!topic || !language) {
      return res.status(400).json({ error: 'topic and language required' });
    }
    const result = await AIService.generateStory(topic, language, lines);

    await db.query(
      `INSERT INTO ai_generations (generation_type, course_id, prompt, result, provider, tokens_used, created_by)
       VALUES ('story', ?, ?, ?, ?, ?, ?)`,
      [course_id || null, `${topic} / ${language}`, JSON.stringify(result), result.provider, result.tokens_used || 0, req.user.userId]
    );

    res.json(result);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================================
// APPLY (save generated content to actual tables)
// ============================================================================

// Save generated vocabulary to a course
router.post('/apply/vocabulary', async (req, res) => {
  try {
    const { course_id, words } = req.body;
    if (!course_id || !Array.isArray(words)) {
      return res.status(400).json({ error: 'course_id and words required' });
    }
    let inserted = 0;
    for (const w of words) {
      if (!w.word || !w.translation) continue;
      const id = `voc_${Date.now()}_${Math.round(Math.random() * 1e5)}`;
      try {
        await db.query(
          `INSERT INTO vocabulary 
           (id, course_id, word, translation, pronunciation, example_sentence, order_number)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [id, course_id, w.word, w.translation, w.pronunciation || null, w.example_sentence || null, w.order_number || 0]
        );
        inserted++;
      } catch { /* skip duplicate */ }
    }
    res.json({ inserted, total: words.length });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Save generated exercises to a lesson
router.post('/apply/exercises', async (req, res) => {
  try {
    const { lesson_id, exercises } = req.body;
    if (!lesson_id || !Array.isArray(exercises)) {
      return res.status(400).json({ error: 'lesson_id and exercises required' });
    }
    let inserted = 0;
    for (const ex of exercises) {
      const id = `ex_${Date.now()}_${Math.round(Math.random() * 1e6)}`;
      try {
        await db.query(
          `INSERT INTO exercises 
           (id, lesson_id, type, question, options, correct_answer, hint, difficulty, xp_reward, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
          [id, lesson_id, ex.type, ex.question,
           ex.options ? JSON.stringify(ex.options) : null,
           ex.correct_answer, ex.hint || null, ex.difficulty || 1, ex.xp_reward || 5]
        );
        inserted++;
      } catch { /* skip */ }
    }
    res.json({ inserted, total: exercises.length });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Save generated story
router.post('/apply/story', async (req, res) => {
  try {
    const { course_id, unit_id, title, lines } = req.body;
    if (!course_id || !title || !Array.isArray(lines)) {
      return res.status(400).json({ error: 'course_id, title, lines required' });
    }
    const storyId = `story_${Date.now()}`;
    await db.query(
      `INSERT INTO stories (id, course_id, unit_id, title, description, difficulty, xp_reward, is_published, created_at)
       VALUES (?, ?, ?, ?, 'AI-generated dialogue', 2, 30, 0, NOW())`,
      [storyId, course_id, unit_id || null, title]
    );
    let inserted = 0;
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i];
      const lineId = `line_${Date.now()}_${Math.round(Math.random() * 1e5)}`;
      await db.query(
        `INSERT INTO story_lines (id, story_id, speaker, line_text, line_translation, order_number)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [lineId, storyId, l.speaker || null, l.line_text, l.line_translation || null, i + 1]
      );
      inserted++;
    }
    res.json({ story_id: storyId, inserted, total: lines.length });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================================
// HISTORY
// ============================================================================

router.get('/history', async (req, res) => {
  try {
    const { limit = 50 } = req.query;
    const [rows] = await db.query(
      `SELECT ag.*, u.username
       FROM ai_generations ag
       LEFT JOIN users u ON ag.created_by = u.id
       ORDER BY ag.created_at DESC
       LIMIT ?`,
      [parseInt(limit)]
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
