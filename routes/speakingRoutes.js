const express = require('express');
const RewardsConfig = require('../services/economy/rewardsConfig');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');

router.use(auth);

// ── LIST prompts for active course ─────────────────
router.get('/speaking/prompts', async (req, res) => {
  try {
    const userId = req.user.userId;
    const [active] = await db.query(
      `SELECT course_id FROM user_courses
       WHERE user_id = ? AND is_active = TRUE LIMIT 1`,
      [userId]
    );
    const courseId = active[0]?.course_id || 'chinese-basics';

    const [rows] = await db.query(
      `SELECT sp.*, 
              (SELECT COUNT(*) FROM speaking_submissions ss
               WHERE ss.prompt_id = sp.id AND ss.user_id = ?) AS attempts,
              (SELECT MAX(ss.score) FROM speaking_submissions ss
               WHERE ss.prompt_id = sp.id AND ss.user_id = ? AND ss.score IS NOT NULL) AS best_score
       FROM speaking_prompts sp
       WHERE sp.course_id = ? AND sp.is_published = TRUE
       ORDER BY sp.order_number ASC`,
      [userId, userId, courseId]
    );

    const __defaultXp = await RewardsConfig.get('speaking_grade_base', 15);
    res.json(rows.map(r => ({
      id: r.id,
      targetText: r.target_text,
      translation: r.translation || '',
      pronunciationHint: r.pronunciation_hint,
      exampleAudioUrl: r.example_audio_url,
      imageUrl: r.image_url,
      difficulty: r.difficulty || 1,
      xpReward: __defaultXp,  // master wins
      attempts: Number(r.attempts) || 0,
      bestScore: Number(r.best_score) || 0,
    })));
  } catch (e) {
    console.error('speaking prompts:', e);
    res.status(500).json({ error: e.message });
  }
});

// ── GET one prompt ─────────────────────────────────
router.get('/speaking/prompts/:id', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM speaking_prompts WHERE id = ?',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Not found' });
    const r = rows[0];
    const __defaultXp = await RewardsConfig.get('speaking_grade_base', 15);
    res.json({
      id: r.id,
      targetText: r.target_text,
      translation: r.translation || '',
      pronunciationHint: r.pronunciation_hint,
      exampleAudioUrl: r.example_audio_url,
      imageUrl: r.image_url,
      difficulty: r.difficulty || 1,
      xpReward: __defaultXp,  // master wins
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── SUBMIT recording ───────────────────────────────
// Expects: { audioUrl, durationMs }
router.post('/speaking/prompts/:id/submit', async (req, res) => {
  try {
    const userId = req.user.userId;
    const promptId = req.params.id;
    const { audioUrl, durationMs } = req.body;

    if (!audioUrl) return res.status(400).json({ error: 'audioUrl required' });

    const [rows] = await db.query(
      'SELECT id FROM speaking_prompts WHERE id = ?',
      [promptId]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Prompt not found' });

    const [result] = await db.query(
      `INSERT INTO speaking_submissions
       (user_id, prompt_id, audio_url, duration_ms, status)
       VALUES (?, ?, ?, ?, 'pending')`,
      [userId, promptId, audioUrl, durationMs || 0]
    );

    res.json({
      success: true,
      submissionId: result.insertId,
      status: 'pending',
      message: 'Your recording is queued for review.',
    });
  } catch (e) {
    console.error('speaking submit:', e);
    res.status(500).json({ error: e.message });
  }
});

// ── MY submissions for a prompt ────────────────────
router.get('/speaking/prompts/:id/submissions', async (req, res) => {
  try {
    const userId = req.user.userId;
    const [rows] = await db.query(
      `SELECT id, audio_url, duration_ms, status, score, feedback, submitted_at
       FROM speaking_submissions
       WHERE user_id = ? AND prompt_id = ?
       ORDER BY submitted_at DESC
       LIMIT 10`,
      [userId, req.params.id]
    );
    res.json(rows.map(r => ({
      id: r.id,
      audioUrl: r.audio_url,
      durationMs: r.duration_ms || 0,
      status: r.status,
      score: r.score,
      feedback: r.feedback,
      submittedAt: r.submitted_at,
    })));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── MY all submissions ─────────────────────────────
router.get('/speaking/submissions', async (req, res) => {
  try {
    const userId = req.user.userId;
    const [rows] = await db.query(
      `SELECT ss.*, sp.target_text, sp.translation
       FROM speaking_submissions ss
       JOIN speaking_prompts sp ON sp.id = ss.prompt_id
       WHERE ss.user_id = ?
       ORDER BY ss.submitted_at DESC
       LIMIT 50`,
      [userId]
    );
    res.json(rows.map(r => ({
      id: r.id,
      promptId: r.prompt_id,
      targetText: r.target_text,
      translation: r.translation || '',
      audioUrl: r.audio_url,
      durationMs: r.duration_ms || 0,
      status: r.status,
      score: r.score,
      feedback: r.feedback,
      submittedAt: r.submitted_at,
    })));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
