const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const { localizeRows, getLang } = require('../helpers/i18nContent');
const { requireCourseAccess, fromLessonParam } = require('../services/entitlementService');

router.use(auth);

// ═══════════════════════════════════════════════════════
// PRACTICE HUB — summary
// ═══════════════════════════════════════════════════════
router.get('/practice/summary', async (req, res) => {
  try {
    const userId = req.user.userId;

    const [[{ mistakes }]] = await db.query(
      `SELECT COUNT(*) AS mistakes FROM practice_mistakes
       WHERE user_id = ? AND resolved = FALSE`,
      [userId]
    );

    const [[{ legendary }]] = await db.query(
      `SELECT COUNT(*) AS legendary FROM legendary_progress
       WHERE user_id = ? AND completed = TRUE`,
      [userId]
    );

    const [[{ words }]] = await db.query(
      `SELECT COUNT(DISTINCT v.id) AS words
       FROM vocabulary v
       WHERE v.course_id IN (
         SELECT course_id FROM user_courses WHERE user_id = ? AND is_active = TRUE
       )`,
      [userId]
    );

    res.json({
      mistakesToReview: mistakes,
      legendaryCompleted: legendary,
      wordsAvailable: words,
    });
  } catch (e) {
    console.error('practice summary:', e);
    res.status(500).json({ error: e.message });
  }
});

// ═══════════════════════════════════════════════════════
// MISTAKES — list
// ═══════════════════════════════════════════════════════
router.get('/practice/mistakes', async (req, res) => {
  try {
    const userId = req.user.userId;
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);

    const [rows] = await db.query(
      `SELECT pm.id, pm.exercise_id, pm.lesson_id, pm.course_id,
              pm.user_answer, pm.correct_answer, pm.wrong_count,
              pm.correct_streak, pm.last_seen_at,
              e.type AS exercise_type, e.question,
              e.options, e.hint, e.image_url, e.audio_url,
              e.correct_answer AS exercise_correct_answer,
              l.title AS lesson_title, l.title_ar AS lesson_title_ar,
              u.title AS unit_title, u.title_ar AS unit_title_ar
       FROM practice_mistakes pm
       JOIN exercises e ON e.id = pm.exercise_id
       JOIN lessons l ON l.id = pm.lesson_id
       JOIN units u ON u.id = l.unit_id
       WHERE pm.user_id = ? AND pm.resolved = FALSE
       ORDER BY pm.wrong_count DESC, pm.last_seen_at DESC
       LIMIT ?`,
      [userId, limit]
    );

    // Parse options JSON
    for (const r of rows) {
      if (typeof r.options === 'string') {
        try { r.options = JSON.parse(r.options); } catch { r.options = []; }
      }
    }

    res.json(localizeRows(rows, ['lesson_title', 'unit_title'], getLang(req)));
  } catch (e) {
    console.error('mistakes:', e);
    res.status(500).json({ error: e.message });
  }
});

// ═══════════════════════════════════════════════════════
// MISTAKES — record a wrong answer
// ═══════════════════════════════════════════════════════
router.post('/practice/mistakes', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { exerciseId, lessonId, courseId, userAnswer, correctAnswer } = req.body;

    if (!exerciseId || !lessonId) {
      return res.status(400).json({ error: 'exerciseId and lessonId required' });
    }

    await db.query(
      `INSERT INTO practice_mistakes
       (user_id, exercise_id, lesson_id, course_id, user_answer, correct_answer, wrong_count)
       VALUES (?, ?, ?, ?, ?, ?, 1)
       ON DUPLICATE KEY UPDATE
         wrong_count = wrong_count + 1,
         user_answer = VALUES(user_answer),
         last_seen_at = NOW(),
         resolved = FALSE,
         correct_streak = 0`,
      [userId, exerciseId, lessonId, courseId || '', userAnswer || '', correctAnswer || '']
    );

    // Pull the exercise's words forward in the review queue (non-blocking).
    require('../services/vocabReviewService')
      .markExerciseVocabDue(userId, exerciseId)
      .catch((e) => console.warn('review mark due:', e.message));

    res.json({ success: true });
  } catch (e) {
    console.error('record mistake:', e);
    res.status(500).json({ error: e.message });
  }
});

// ═══════════════════════════════════════════════════════
// MISTAKES — mark correct (increment streak, resolve if 3 in a row)
// ═══════════════════════════════════════════════════════
router.post('/practice/mistakes/:id/correct', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;

    await db.query(
      `UPDATE practice_mistakes
       SET correct_streak = correct_streak + 1,
           resolved = (correct_streak + 1 >= 3),
           last_seen_at = NOW()
       WHERE id = ? AND user_id = ?`,
      [id, userId]
    );

    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ═══════════════════════════════════════════════════════
// GUIDEBOOK — get by unit
// ═══════════════════════════════════════════════════════
router.get('/guidebook/:unitId', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM guidebooks WHERE unit_id = ? LIMIT 1',
      [req.params.unitId]
    );
    if (rows.length === 0) {
      return res.json({
        id: null,
        unitId: req.params.unitId,
        title: 'No guidebook yet',
        grammarNotes: '',
        keyPhrases: '',
        tips: '',
      });
    }
    const g = rows[0];
    res.json({
      id: g.id,
      unitId: g.unit_id,
      title: g.title,
      grammarNotes: g.grammar_notes || '',
      keyPhrases: g.key_phrases || '',
      tips: g.tips || '',
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ═══════════════════════════════════════════════════════
// LEGENDARY — status for a lesson
// ═══════════════════════════════════════════════════════
router.get('/legendary/:lessonId', requireCourseAccess(fromLessonParam()), async (req, res) => {
  try {
    const userId = req.user.userId;
    const [rows] = await db.query(
      'SELECT * FROM legendary_progress WHERE user_id = ? AND lesson_id = ?',
      [userId, req.params.lessonId]
    );
    if (rows.length === 0) {
      return res.json({
        completed: false,
        bestScore: 0,
        attempts: 0,
      });
    }
    res.json({
      completed: !!rows[0].completed,
      bestScore: rows[0].best_score || 0,
      attempts: rows[0].attempts || 0,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ═══════════════════════════════════════════════════════
// LEGENDARY — record attempt
// ═══════════════════════════════════════════════════════
router.post('/legendary/:lessonId/complete', requireCourseAccess(fromLessonParam()), async (req, res) => {
  try {
    const userId = req.user.userId;
    const { lessonId } = req.params;
    const { score } = req.body;

    if (typeof score !== 'number' || score < 0 || score > 100) {
      return res.status(400).json({ error: 'score 0-100 required' });
    }

    const completed = score === 100;

    await db.query(
      `INSERT INTO legendary_progress
       (user_id, lesson_id, completed, best_score, attempts, completed_at)
       VALUES (?, ?, ?, ?, 1, ?)
       ON DUPLICATE KEY UPDATE
         attempts = attempts + 1,
         best_score = GREATEST(best_score, VALUES(best_score)),
         completed = (completed OR VALUES(completed)),
         completed_at = IF(VALUES(completed), NOW(), completed_at)`,
      [userId, lessonId, completed, score, completed ? new Date() : null]
    );

    res.json({ success: true, completed, score });
  } catch (e) {
    console.error('legendary complete:', e);
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
