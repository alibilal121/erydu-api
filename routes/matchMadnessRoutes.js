const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');

router.use(auth);

// ── Get pair pool for the game (random 8 pairs) ──
router.get('/match-madness/pairs', async (req, res) => {
  try {
    const userId = req.user.userId;
    const [active] = await db.query(
      `SELECT course_id FROM user_courses
       WHERE user_id = ? AND is_active = TRUE LIMIT 1`,
      [userId]
    );
    if (active.length === 0) {
      return res.json({ pairs: [] });
    }
    const courseId = active[0].course_id;

    const [rows] = await db.query(
      `SELECT id, word, translation, pronunciation, image_url, audio_url
       FROM vocabulary
       WHERE course_id = ?
       ORDER BY RAND()
       LIMIT 8`,
      [courseId]
    );

    res.json({ pairs: rows });
  } catch (e) {
    console.error('pairs:', e);
    res.status(500).json({ error: e.message });
  }
});

// ── Submit a game score ──
router.post('/match-madness/score', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { score, pairsMatched, durationMs, courseId } = req.body;
    if (typeof score !== 'number' || score < 0) {
      return res.status(400).json({ error: 'Invalid score' });
    }

    let cid = courseId;
    if (!cid) {
      const [active] = await db.query(
        `SELECT course_id FROM user_courses
         WHERE user_id = ? AND is_active = TRUE LIMIT 1`,
        [userId]
      );
      cid = active[0]?.course_id || 'chinese-basics';
    }

    const [result] = await db.query(
      `INSERT INTO match_madness_scores
       (user_id, course_id, score, pairs_matched, duration_ms)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, cid, score, pairsMatched || 0, durationMs || 0]
    );

    // Get user's best score
    const [best] = await db.query(
      `SELECT MAX(score) AS best FROM match_madness_scores
       WHERE user_id = ? AND course_id = ?`,
      [userId, cid]
    );

    res.json({
      success: true,
      id: result.insertId,
      best: best[0]?.best || score,
    });
  } catch (e) {
    console.error('score:', e);
    res.status(500).json({ error: e.message });
  }
});

// ── Get user's best + top 10 leaderboard ──
router.get('/match-madness/leaderboard', async (req, res) => {
  try {
    const userId = req.user.userId;

    const [active] = await db.query(
      `SELECT course_id FROM user_courses
       WHERE user_id = ? AND is_active = TRUE LIMIT 1`,
      [userId]
    );
    const courseId = active[0]?.course_id || 'chinese-basics';

    const [rows] = await db.query(
      `SELECT u.username, MAX(m.score) AS score
       FROM match_madness_scores m
       JOIN users u ON u.id = m.user_id
       WHERE m.course_id = ?
       GROUP BY u.id
       ORDER BY score DESC
       LIMIT 10`,
      [courseId]
    );

    const [mine] = await db.query(
      `SELECT MAX(score) AS best FROM match_madness_scores
       WHERE user_id = ? AND course_id = ?`,
      [userId, courseId]
    );

    res.json({
      best: mine[0]?.best || 0,
      leaderboard: rows.map((r, i) => ({
        rank: i + 1,
        username: r.username,
        score: r.score || 0,
      })),
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
