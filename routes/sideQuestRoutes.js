const express = require('express');
const Economy = require('../services/economy/economyService');
const RewardsConfig = require('../services/economy/rewardsConfig');
const router = express.Router();
const { resolveCourseId } = require('../services/learningCourse');
const db = require('../config/database');
const auth = require('../middleware/auth');
const LeagueService = require('../services/leagueService');

router.use(auth);

// ── List side quests for active course ────────────────
router.get('/side-quests', async (req, res) => {
  try {
    const userId = req.user.userId;
    const courseId = await resolveCourseId(req);

    const [rows] = await db.query(
      `SELECT sq.*, 
              COALESCE(sqp.completed, FALSE) AS completed,
              COALESCE(sqp.best_score, 0) AS best_score,
              COALESCE(sqp.attempts, 0) AS attempts
       FROM side_quests sq
       LEFT JOIN side_quest_progress sqp
         ON sqp.quest_id = sq.id AND sqp.user_id = ?
       WHERE sq.course_id = ? AND sq.is_published = TRUE
       ORDER BY sq.order_number ASC`,
      [userId, courseId]
    );

    const __defaultXp = await RewardsConfig.get('side_quest_base', 40);
    res.json(rows.map(r => ({
      id: r.id,
      title: r.title,
      title_ar: r.title_ar || null,
      description: r.description || '',
      description_ar: r.description_ar || null,
      icon: r.icon || '⚡',
      timeLimitSeconds: r.time_limit_seconds || 90,
      exerciseCount: r.exercise_count || 5,
      xpReward: __defaultXp,  // master wins
      completed: r.completed === 1 || r.completed === true,
      bestScore: r.best_score || 0,
      attempts: r.attempts || 0,
    })));
  } catch (e) {
    console.error('side quests list:', e);
    res.status(500).json({ error: e.message });
  }
});

// ── Start a side quest — returns exercises ─────────────
router.post('/side-quests/:id/start', async (req, res) => {
  try {
    const userId = req.user.userId;
    const questId = req.params.id;
    const courseId = await resolveCourseId(req);

    const [quests] = await db.query(
      'SELECT * FROM side_quests WHERE id = ? AND course_id = ? AND is_published = TRUE',
      [questId, courseId]
    );
    if (quests.length === 0) {
      return res.status(404).json({ error: 'Quest not found' });
    }
    const quest = quests[0];

    // Pick random exercises from lessons of the same course/unit
    const [exercises] = await db.query(
      `SELECT e.* FROM exercises e
       JOIN lessons l ON l.id = e.lesson_id
       JOIN units u ON u.id = l.unit_id
       WHERE u.course_id = ?
         AND e.type <> 'speaking'
         AND e.options IS NOT NULL AND e.options <> '[]' AND e.options <> ''
       ORDER BY RAND()
       LIMIT ?`,
      [quest.course_id, quest.exercise_count]
    );

    if (exercises.length === 0) {
      return res.status(400).json({ error: 'No exercises available for this course' });
    }

    const __defaultXp = await RewardsConfig.get('side_quest_base', 40);
    res.json({
      quest: {
        id: quest.id,
        title: quest.title,
        description: quest.description || '',
        icon: quest.icon || '⚡',
        timeLimitSeconds: quest.time_limit_seconds,
        exerciseCount: quest.exercise_count,
        xpReward: __defaultXp,  // master wins
      },
      exercises: exercises.map(ex => {
        let opts = ex.options;
        if (typeof opts === 'string') {
          try { opts = JSON.parse(opts); } catch { opts = []; }
        }
        return {
          id: ex.id,
          type: ex.type,
          question: ex.question,
          options: opts || [],
          correctAnswer: ex.correct_answer,
          imageUrl: ex.image_url || null,
          audioUrl: ex.audio_url || null,
          hint: ex.hint || null,
        };
      }),
    });
  } catch (e) {
    console.error('side quest start:', e);
    res.status(500).json({ error: e.message });
  }
});

// ── Submit a side quest attempt ────────────────────────
router.post('/side-quests/:id/submit', async (req, res) => {
  try {
    const userId = req.user.userId;
    const questId = req.params.id;
    const courseId = await resolveCourseId(req);
    const { correctCount, totalCount, timeLeftMs } = req.body;

    if (typeof correctCount !== 'number' || typeof totalCount !== 'number') {
      return res.status(400).json({ error: 'correctCount and totalCount required' });
    }

    const [quests] = await db.query(
      'SELECT xp_reward FROM side_quests WHERE id = ? AND course_id = ? AND is_published = TRUE',
      [questId, courseId]
    );
    if (quests.length === 0) {
      return res.status(404).json({ error: 'Quest not found' });
    }
    const baseXp = await RewardsConfig.get('side_quest_base', quests[0].xp_reward || 40);  // master wins

    // Score: correctCount * 10 + timeLeftMs / 100
    const rawScore = Math.round(correctCount * 10 + (timeLeftMs || 0) / 100);
    const completed = correctCount === totalCount;
    // XP: proportional to correct answers, plus bonus if perfect
    let xpEarned = Math.round((correctCount / totalCount) * baseXp);
    if (completed) xpEarned += await RewardsConfig.get('side_quest_perfect_bonus', 20);

    // Save progress
    await db.query(
      `INSERT INTO side_quest_progress
       (user_id, quest_id, best_score, best_time_ms, completed, attempts, last_attempt_at, completed_at)
       VALUES (?, ?, ?, ?, ?, 1, NOW(), ?)
       ON DUPLICATE KEY UPDATE
         best_score = GREATEST(best_score, VALUES(best_score)),
         best_time_ms = GREATEST(best_time_ms, VALUES(best_time_ms)),
         completed = (completed OR VALUES(completed)),
         attempts = attempts + 1,
         last_attempt_at = NOW(),
         completed_at = IF(VALUES(completed), NOW(), completed_at)`,
      [
        userId,
        questId,
        rawScore,
        timeLeftMs || 0,
        completed ? 1 : 0,
        completed ? new Date() : null,
      ]
    );

    // Award XP
    if (xpEarned > 0) {
      await Economy.awardXP(userId, xpEarned, 'side_quest.complete', {
        source: 'side_quest', ref_id: questId,
      });
      try {
        await LeagueService.addXp(userId, xpEarned);
      } catch (err) {
        console.warn('league xp for side quest:', err.message);
      }
    }

    res.json({
      success: true,
      score: rawScore,
      xpEarned,
      completed,
    });
  } catch (e) {
    console.error('side quest submit:', e);
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
