const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { isCorrectAnswer } = require('../services/answerGrader');
const { jsonArrayColumn } = require('../utils/jsonColumn');
const hearts = require('../services/heartsService');
const Economy = require('../services/economy/economyService');
const RewardsConfig = require('../services/economy/rewardsConfig');
const { getMaxHearts, getGameSettings } = require('../utils/gameSettings');
const auth = require('../middleware/auth');
const LeagueService = require('../services/leagueService');
const { resolveCourseId } = require('../services/learningCourse');
const { requireCourseAccess, fromLessonParam, fromExerciseParam, requireDailyLessonSlot, lessonFromParam, lessonFromExerciseParam } = require('../services/entitlementService');
const { localizeRows, localizeRow, localizeLearningRow, localizeLearningRows, getLang, localizeExercise } = require('../helpers/i18nContent');
// Social activity is optional — safe to skip if missing
let socialRecord = null;
try { socialRecord = require('./socialRoutes').recordActivity; } catch (_) {}

// Shared learning media references for the web and mobile clients. Artwork is
// served as immutable public assets, not embedded as bytes in API responses.
const LEARNING_MEDIA_BASE = 'https://erydu.com';
const LEARNING_UNIT_IMAGES = require('../config/learningIllustrations.json');
const LEARNING_VOCABULARY_ALIASES = require('../config/learningVocabularyAliases.json');
const LEARNING_MASCOTS = require('../config/learningMascots.json');
router.get('/media/manifest', (req, res) => {
  res.set('Cache-Control', 'public, max-age=300');
  res.json({
    version: 1,
    unit_image_base_url: `${LEARNING_MEDIA_BASE}/course-unit-illustrations/`,
    vocabulary_image_base_url: `${LEARNING_MEDIA_BASE}/lesson-vocabulary/`,
    vocabulary_aliases: LEARNING_VOCABULARY_ALIASES,
    mascot_images: LEARNING_MASCOTS,
  });
});

// ==================== COURSES ====================

// Learner-facing copy only. Preserve course content, IDs and completion
// status; replace authoring notes that leaked into the public catalog.
// Apply only to the exact legacy English strings so localized DB copy wins.
const courseCatalogCopy = {
  'arabic-foundations': {
    description: 'Learn essential greetings, everyday expressions and practical conversations in Modern Standard Arabic.',
  },
  'french-a1': {
    description: 'Learn French greetings, essential vocabulary and useful phrases for everyday conversations.',
  },
  'german-a1': {
    description: 'Build everyday German skills with greetings, practical expressions and foundational vocabulary.',
  },
  'turkish-journey': {
    description: 'Start speaking Turkish with useful greetings, common expressions and everyday vocabulary.',
  },
  'japanese-n5': {
    name: 'Japanese N5 — Beginner',
    description: 'Explore essential Japanese expressions and foundational vocabulary. Lessons are being refined.',
  },
  'korean-topik1': {
    name: 'Korean TOPIK 1 — Beginner',
    description: 'Build a foundation in Korean greetings, daily expressions and vocabulary. Lessons are being refined.',
  },
};
function publicCourseCopy(row) {
  const copy = courseCatalogCopy[row.id];
  if (!copy) return row;
  const result = { ...row };
  if (copy.name && result.name.includes('Beginner draft')) result.name = copy.name;
  if (copy.description && (
    result.description?.includes('original beginner draft') ||
    result.description?.includes('original beginner authoring draft') ||
    result.description?.includes('Original beginner authoring draft')
  )) result.description = copy.description;
  return result;
}

router.get('/courses', async (req, res) => {
  try {
    // The catalog needs a *real* unit count from the same units table as
    // GET /courses/:courseId/units. The previous SELECT * omitted it, so
    // both clients displayed 0 even for fully populated courses.
    const [rows] = await db.query(
      `SELECT c.*, COALESCE(counts.units_count, 0) AS units_count
       FROM courses c
       LEFT JOIN (
         SELECT course_id, COUNT(*) AS units_count
         FROM units GROUP BY course_id
       ) AS counts ON counts.course_id = c.id
       ORDER BY c.language`
    );
    res.json(localizeLearningRows(rows, ['name', 'description', 'language', 'level'], getLang(req)).map(publicCourseCopy));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.get('/courses/:id', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT c.*, (SELECT COUNT(*) FROM units u WHERE u.course_id = c.id) AS units_count
       FROM courses c WHERE c.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }
    res.json(publicCourseCopy(localizeLearningRow(rows[0], ['name', 'description', 'language', 'level'], getLang(req))));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Download permission is separate from ordinary online lesson access.
// The client must request this before enqueueing a course's offline pack.
router.get('/courses/:id/offline-access', auth, async (req, res) => {
  try {
    const [[course]] = await db.query('SELECT id FROM courses WHERE id = ? LIMIT 1', [req.params.id]);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    const SubscriptionService = require('../services/subscriptionService');
    const PaymentService = require('../services/paymentService');
    const role = req.user.role;
    const staff = role === 'admin' || role === 'developer';
    const [pro, purchased] = staff ? [true, true] : await Promise.all([
      SubscriptionService.isPro(req.user.userId),
      PaymentService.userHasAccess(req.user.userId, req.params.id),
    ]);
    res.set('Cache-Control', 'no-store');
    res.json({ can_download: Boolean(staff || pro || purchased), is_pro: Boolean(pro), purchased: Boolean(purchased) });
  } catch (error) {
    console.error('[offline access]', error);
    res.status(500).json({ error: 'Unable to verify offline download access' });
  }
});

// ==================== UNITS ====================

router.get('/courses/:courseId/units', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM units WHERE course_id = ? ORDER BY order_number',
      [req.params.courseId]
    );
    const localized = localizeLearningRows(rows, ['title', 'description'], getLang(req));
    res.json(localized.map(unit => ({ ...unit, illustration_url: LEARNING_UNIT_IMAGES[unit.id] || null })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.get('/units/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM units WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Unit not found' });
    }
    res.json(localizeLearningRow(rows[0], ['title', 'description'], getLang(req)));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ==================== LESSONS ====================

router.get('/units/:unitId/lessons', async (req, res) => {
  try {
    // Soft auth — attach user_id if a valid token is present
    // Invalid, revoked or pending-2FA token → treat as anonymous.
    const viewer = await require('../services/tokenGuard').optionalUser(req);
    const userId = viewer ? viewer.userId : null;

    const [lessons] = await db.query(
      'SELECT * FROM lessons WHERE unit_id = ? ORDER BY order_number',
      [req.params.unitId]
    );

    // Pull completed lessons for this user (if signed in)
    let completed = [];
    if (userId) {
      const [prog] = await db.query(
        'SELECT completed_lessons FROM learning_progress WHERE user_id = ?',
        [userId]
      );
      if (prog.length > 0) {
        completed = jsonArrayColumn(prog[0].completed_lessons);
      }
    }

    // Attach completed flag to each lesson
    const enriched = lessons.map((l) => ({
      ...l,
      completed: completed.includes(l.id),
    }));

    res.json(localizeLearningRows(enriched, ['title', 'description'], getLang(req)));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.get('/lessons/:id', auth,
  requireCourseAccess(fromLessonParam('id')),
  requireDailyLessonSlot(async (req) => {
    const [[row]] = await db.query('SELECT id FROM lessons WHERE id = ? LIMIT 1', [req.params.id]);
    return row?.id || null;
  }), async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM lessons WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Lesson not found' });
    }
    res.set('Cache-Control', 'private, no-store');
    res.json(localizeLearningRow(rows[0], ['title', 'description'], getLang(req)));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ==================== EXERCISES ====================

// Exercises carry correct_answer (the apps grade on the device), so they are
// only served to signed-in users.
router.get('/lessons/:lessonId/exercises', auth, requireCourseAccess(fromLessonParam()), requireDailyLessonSlot(lessonFromParam()), async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM exercises WHERE lesson_id = ? ORDER BY difficulty',
      [req.params.lessonId]
    );
    res.json(rows.map(row => localizeExercise(row, getLang(req))));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.get('/exercises/:id', auth, requireCourseAccess(fromExerciseParam()), requireDailyLessonSlot(lessonFromExerciseParam()), async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM exercises WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Exercise not found' });
    }
    res.json(localizeExercise(rows[0], getLang(req)));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/exercises/:id/submit', auth, requireCourseAccess(fromExerciseParam()), requireDailyLessonSlot(lessonFromExerciseParam()), async (req, res) => {
  try {
    const { answer } = req.body;
    const [rows] = await db.query('SELECT * FROM exercises WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Exercise not found' });
    }
    const exercise = rows[0];
    const isCorrect = isCorrectAnswer(exercise, answer);
    
    res.json({
      correct: isCorrect,
      correctAnswer: exercise.correct_answer,
      xpReward: isCorrect ? exercise.xp_reward : 0
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ==================== USER PROGRESS ====================

router.get('/progress', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM learning_progress WHERE user_id = ?',
      [req.user.userId]
    );
    // Hearts come from the service so pending regen is applied and the
    // admin-configured maximum is respected (never a hardcoded 5).
    const heartState = await hearts.getHearts(req.user.userId);
    if (rows.length === 0) {
      return res.json({
        user_id: req.user.userId,
        course_id: null,
        completed_lessons: [],
        completed_units: [],
        total_xp: 0,
        streak: 0,
        longest_streak: 0,
        hearts: heartState.hearts,
        hearts_max: heartState.hearts_max
      });
    }
    res.json({ ...rows[0], hearts: heartState.hearts, hearts_max: heartState.hearts_max });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ── Helpers ────────────────────────────────────
function computeLevel(xp) {
  const XP_PER_LEVEL = 100;
  return Math.floor((xp || 0) / XP_PER_LEVEL) + 1;
}

async function checkAchievements(conn, userId) {
  const [progressRows] = await conn.query(
    'SELECT total_xp, streak, longest_streak, completed_lessons, completed_units FROM learning_progress WHERE user_id = ?',
    [userId]
  );
  const progress = progressRows[0] || {};
  const totalXp = Number(progress.total_xp) || 0;
  const streak = Number(progress.streak) || 0;
  const longestStreak = Number(progress.longest_streak) || 0;

  let lessonsCompleted = 0;
  let unitsCompleted = 0;
  try {
    lessonsCompleted = jsonArrayColumn(progress.completed_lessons).length;
  } catch {}
  try {
    unitsCompleted = jsonArrayColumn(progress.completed_units).length;
  } catch {}

  const [achievements] = await conn.query(
    `SELECT a.* FROM achievements a
     WHERE a.id NOT IN (
       SELECT achievement_id FROM user_achievements WHERE user_id = ?
     )`,
    [userId]
  );

  const newlyUnlocked = [];
  for (const a of achievements) {
    let qualifies = false;
    switch (a.criteria_type) {
      case 'lessons_completed': qualifies = lessonsCompleted >= a.criteria_value; break;
      case 'days_streak': qualifies = Math.max(streak, longestStreak) >= a.criteria_value; break;
      case 'xp_earned': qualifies = totalXp >= a.criteria_value; break;
      case 'units_completed': qualifies = unitsCompleted >= a.criteria_value; break;
    }
    if (qualifies) newlyUnlocked.push(a);
  }

  for (const a of newlyUnlocked) {
    await conn.query(
      'INSERT IGNORE INTO user_achievements (user_id, achievement_id) VALUES (?, ?)',
      [userId, a.id]
    );
    if (a.xp_reward > 0) {
      await Economy.awardXP(userId, a.xp_reward, 'learning.achievement.reward', {
        source: 'learning.achievement', ref_id: a.id,
      }, conn);
    }
  }

  return newlyUnlocked.map(a => ({
    id: a.id,
    name: a.name,
    description: a.description,
    icon: a.icon,
    xpReward: a.xp_reward,
  }));
}

// ── Save partial lesson progress (called after each answer) ──
router.post('/progress/attempt/:lessonId', auth, requireCourseAccess(fromLessonParam()), requireDailyLessonSlot(lessonFromParam()), async (req, res) => {
  try {
    const { lessonId } = req.params;
    const {
      current_exercise = 0,
      correct_count = 0,
      xp_earned = 0,
      completed = false,
    } = req.body;
    const userId = req.user.userId;

    await db.query(
      `INSERT INTO lesson_attempts
         (user_id, lesson_id, current_exercise, correct_count, xp_earned, completed)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         current_exercise = VALUES(current_exercise),
         correct_count = VALUES(correct_count),
         xp_earned = VALUES(xp_earned),
         completed = VALUES(completed),
         updated_at = NOW()`,
      [userId, lessonId, current_exercise, correct_count, xp_earned, completed ? 1 : 0]
    );

    res.json({ ok: true });
  } catch (e) {
    console.error('attempt save:', e);
    res.status(500).json({ error: e.message });
  }
});

// ── Get partial attempt (called on lesson load) ──
router.get('/progress/attempt/:lessonId', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM lesson_attempts WHERE user_id = ? AND lesson_id = ?',
      [req.user.userId, req.params.lessonId]
    );
    if (rows.length === 0) {
      return res.json({
        current_exercise: 0,
        correct_count: 0,
        xp_earned: 0,
        exists: false,
      });
    }
    res.json({ ...rows[0], exists: true });
  } catch (e) {
    console.error('attempt load:', e);
    res.status(500).json({ error: e.message });
  }
});

// ── Reset attempt (start over) ──
router.delete('/progress/attempt/:lessonId', auth, async (req, res) => {
  try {
    await db.query(
      'DELETE FROM lesson_attempts WHERE user_id = ? AND lesson_id = ?',
      [req.user.userId, req.params.lessonId]
    );
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Hearts ────────────────────────────────────
// Hearts are server-owned so that the admin's Game settings
// (max / refill interval / refill amount / instant-refill cost)
// actually govern the learner app instead of being decorative.

// GET /progress/hearts — current hearts + live regen countdown
router.get('/progress/hearts', auth, async (req, res) => {
  try {
    res.json(await hearts.getHearts(req.user.userId));
  } catch (e) {
    console.error('hearts get:', e);
    res.status(500).json({ error: e.message });
  }
});

// POST /progress/hearts/lose — spend a heart on a wrong answer
router.post('/progress/hearts/lose', auth, async (req, res) => {
  try {
    res.json(await hearts.loseHeart(req.user.userId, req.body?.amount));
  } catch (e) {
    console.error('hearts lose:', e);
    res.status(500).json({ error: e.message });
  }
});

// POST /progress/hearts/refill — instant refill (disabled when cost is 0)
// Returns 200 with { disabled: true } when instant refill is off,
// so the client can show a countdown instead of logging a 400.
router.post('/progress/hearts/refill', auth, async (req, res) => {
  try {
    res.json(await hearts.refillHearts(req.user.userId));
  } catch (e) {
    console.error('hearts refill:', e);
    res.status(500).json({ error: e.message });
  }
});

// ── POST /progress/lesson/:lessonId (enhanced) ────
router.post('/progress/lesson/:lessonId', auth, requireCourseAccess(fromLessonParam()), requireDailyLessonSlot(lessonFromParam()), async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const { lessonId } = req.params;
    const userId = req.user.userId;

    // Load lesson + course
    const [lessonRows] = await conn.query(
      `SELECT l.*, u.course_id
       FROM lessons l
       JOIN units u ON l.unit_id = u.id
       WHERE l.id = ?`,
      [lessonId]
    );
    if (lessonRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Lesson not found' });
    }
    const lesson = lessonRows[0];

    // Get or create progress
    let [progressRows] = await conn.query(
      'SELECT * FROM learning_progress WHERE user_id = ? FOR UPDATE',
      [userId]
    );
    let progress = progressRows[0];

    if (!progress) {
      await conn.query(
        `INSERT INTO learning_progress
         (user_id, course_id, completed_lessons, completed_units, total_xp, hearts)
         VALUES (?, ?, '[]', '[]', 0, 5)`,
        [userId, lesson.course_id]
      );
      [progressRows] = await conn.query(
        'SELECT * FROM learning_progress WHERE user_id = ?',
        [userId]
      );
      progress = progressRows[0];
    }

    const levelBefore = computeLevel(progress.total_xp);

    // Parse completed lessons safely
    let completedLessons = [];
    completedLessons = jsonArrayColumn(progress.completed_lessons);

    const alreadyDone = completedLessons.includes(lessonId);
    if (!alreadyDone) completedLessons.push(lessonId);

    // XP gain
    // Master wins: use the global config. Fall back to per-lesson value only if config is disabled.
    const __masterLessonXp = await RewardsConfig.get('lesson_complete', lesson.xp_reward || 10);
    let xpGain = alreadyDone ? 0 : __masterLessonXp;

    // Unit completion bonus
    const [unitLessons] = await conn.query(
      'SELECT id FROM lessons WHERE unit_id = ?',
      [lesson.unit_id]
    );
    const allDone = unitLessons.every(l => completedLessons.includes(l.id));

    let completedUnits = [];
    completedUnits = jsonArrayColumn(progress.completed_units);

    let unitCompleted = false;
    if (allDone && !completedUnits.includes(lesson.unit_id)) {
      completedUnits.push(lesson.unit_id);
      xpGain += await RewardsConfig.get('unit_complete', 25);
      unitCompleted = true;
    }

    // Fire unit-complete notification (non-blocking)
    if (unitCompleted) {
      setImmediate(async () => {
        const { notify } = require('../services/notificationService');
        try {
          await notify(userId, {
            type: 'unit_completed',
            category: 'learning',
            templateKey: 'unit_completed',
            data: { unit: lesson.unit_id },
          });
        } catch (e) {
          console.error('notify unit:', e.message);
        }
      });
    }

    // ── Compute new streak ─────────────────────────
    let newStreak = Number(progress.streak) || 0;
    let newLongest = Number(progress.longest_streak) || 0;
    // Use the same admin-defined learner day as the daily lesson limit.
    // Compare shifted UTC date keys: avoids server-local midnight and DST.
    const { daily_reset_utc_offset: dayOffset } = await getGameSettings();
    const shiftedDay = (value) => {
      const date = new Date(new Date(value).getTime() + dayOffset * 3600000);
      return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
    };
    const daysBetween = progress.last_activity
      ? Math.round((shiftedDay(new Date()) - shiftedDay(progress.last_activity)) / 86400000)
      : null;

    if (daysBetween === null || daysBetween > 1) {
      newStreak = 1;
    } else if (daysBetween === 1) {
      newStreak = newStreak + 1;
    } else if (daysBetween === 0) {
      newStreak = newStreak || 1;
    }
    if (newStreak > newLongest) newLongest = newStreak;

    // Save
    await conn.query(
      `UPDATE learning_progress
       SET completed_lessons = ?, completed_units = ?,
           last_activity = NOW(), current_unit_id = ?, current_lesson_id = ?,
           streak = ?, longest_streak = ?
       WHERE user_id = ?`,
      [JSON.stringify(completedLessons), JSON.stringify(completedUnits),
       lesson.unit_id, lessonId, newStreak, newLongest, userId]
    );

    // Award XP via Economy — inside the same transaction (pass conn).
    if (xpGain > 0) {
      await Economy.awardXP(userId, xpGain, 'learning.lesson.complete', {
        source: 'learning', ref_id: lessonId,
      }, conn);
    }

    // Fire streak-milestone notification if we crossed one
    const MILESTONES = [7, 30, 100, 365];
    const hit = MILESTONES.find(m => (Number(progress.streak) || 0) < m && newStreak >= m);
    if (hit) {
      setImmediate(async () => {
        const { notify } = require('../services/notificationService');
        try {
          await notify(userId, {
            type: 'streak_milestone',
            category: 'learning',
            templateKey: 'streak_milestone',
            data: { days: hit },
          });
        } catch (e) {
          console.error('notify streak_milestone:', e.message);
        }
      });
    }

    // Achievements
    const newAchievements = await checkAchievements(conn, userId);

    // Fire achievement notifications (non-blocking, uses pool not transaction)
    if (newAchievements.length > 0) {
      setImmediate(async () => {
        const { notify } = require('../services/notificationService');
        for (const a of newAchievements) {
          try {
            await notify(userId, {
              type: 'achievement_unlocked',
              category: 'learning',
              templateKey: 'achievement_unlocked',
              data: { name: a.name },
            });
          } catch (e) {
            console.error('notify achievement:', e.message);
          }
        }
      });
    }

    // Final state
    const [finalRows] = await conn.query(
      'SELECT total_xp FROM learning_progress WHERE user_id = ?',
      [userId]
    );
    const finalXp = Number(finalRows[0]?.total_xp) || 0;
    const levelAfter = computeLevel(finalXp);

    // ── Auto-settle today's streak wager ──
    setImmediate(async () => {
      try {
        const today = new Date().toISOString().slice(0, 10);
        const [wagers] = await db.query(
          'SELECT * FROM streak_wagers WHERE user_id = ? AND goal_date = ? AND status = ?',
          [userId, today, 'active']
        );
        if (wagers.length === 0) return;
        const w = wagers[0];

        const [evs] = await db.query(
          `SELECT COUNT(*) AS c FROM learning_events
           WHERE user_id = ? AND event_type = 'lesson_complete'
             AND DATE(created_at) = ?`,
          [userId, today]
        );
        const done = evs[0]?.c || 0;

        await db.query(
          'UPDATE streak_wagers SET lessons_done = ? WHERE id = ?',
          [done, w.id]
        );

        if (done >= w.goal_lessons) {
          // WON → payout 2× the bet
          await db.query(
            'UPDATE streak_wagers SET status = ?, settled_at = NOW() WHERE id = ?',
            ['won', w.id]
          );
          await Economy.awardGems(userId, w.bet_gems * 2, 'learning.streak.wager', {
            source: 'learning.wager', ref_id: w.id,
          });
          // Optional: notify
          const { notify } = require('../services/notificationService');
          await notify(userId, {
            type: 'wager_won',
            category: 'learning',
            override: {
              title: 'Streak wager won! 🎉',
              body: `You earned ${w.bet_gems * 2} gems`,
              icon: '💎',
              action_url: '/app',
            },
          }).catch(() => {});
        }
      } catch (e) {
        console.error('wager settle:', e.message);
      }
    });

    // Fire level-up notification (non-blocking)
    if (levelAfter > levelBefore) {
      setImmediate(async () => {
        const { notify } = require('../services/notificationService');
        try {
          await notify(userId, {
            type: 'level_up',
            category: 'learning',
            templateKey: 'level_up',
            data: { level: levelAfter },
          });
        } catch (e) {
          console.error('notify level_up:', e.message);
        }
      });
    }

    // Log
    await conn.query(
      `INSERT INTO learning_events (user_id, event_type, lesson_id, metadata, created_at)
       VALUES (?, 'lesson_complete', ?, ?, NOW())`,
      [userId, lessonId, JSON.stringify({ xpGain, alreadyDone, unitCompleted })]
    );

    // Record social activity (fire and forget)
    if (socialRecord && !alreadyDone) {
      try {
        const [lessonInfo] = await conn.query(
          'SELECT title FROM lessons WHERE id = ?',
          [lessonId]
        );
        const lessonTitle = lessonInfo[0]?.title || 'a lesson';
        await socialRecord(
          userId,
          'lesson_complete',
          `Completed "${lessonTitle}"`,
          `Earned ${xpGain} XP`,
          '🎓',
          { lessonId, xpGain }
        );
      } catch (_) {}
    }

    await conn.commit();

    // Queue this lesson's vocabulary for spaced-repetition review
    // (first completion only; non-blocking).
    if (!alreadyDone) {
      setImmediate(() => {
        require('../services/vocabReviewService')
          .scheduleLessonVocab(userId, lessonId)
          .catch((e) => console.warn('review schedule:', e.message));
      });
    }

    // Add XP to weekly league
    try {
      if (xpGain > 0) {
        await LeagueService.addXp(userId, xpGain);
      }
    } catch (leagueErr) {
      console.warn('league xp:', leagueErr.message);
    }

    res.json({
      success: true,
      xpGain,
      totalXp: finalXp,
      alreadyDone,
      unitCompleted,
      leveledUp: levelAfter > levelBefore,
      levelBefore,
      levelAfter,
      newAchievements,
    });
  } catch (err) {
    await conn.rollback();
    console.error('Error completing lesson:', err);
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// ==================== ACHIEVEMENTS ====================

router.get('/achievements', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM achievements ORDER BY criteria_value');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.get('/achievements/user', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT a.*, ua.unlocked_at 
       FROM achievements a 
       LEFT JOIN user_achievements ua ON a.id = ua.achievement_id AND ua.user_id = ? 
       ORDER BY ua.unlocked_at DESC`,
      [req.user.userId]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});


// ==================== DAILY GOAL ====================

// Get today's daily goal progress
router.get('/daily-goal', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const today = new Date().toISOString().split('T')[0];

    // Sum today's XP from learning_events
    const [xpRows] = await db.query(
      `SELECT COALESCE(SUM(JSON_EXTRACT(metadata, '$.xp')), 0) AS xp_today
       FROM learning_events
       WHERE user_id = ?
         AND event_type = 'xp_awarded'
         AND DATE(created_at) = ?`,
      [userId, today]
    );

    // Count today's completed lessons
    const [lessonRows] = await db.query(
      `SELECT COUNT(DISTINCT lesson_id) AS lessons_today
       FROM learning_events
       WHERE user_id = ?
         AND event_type = 'lesson_complete'
         AND DATE(created_at) = ?`,
      [userId, today]
    );

    const currentXp = Number(xpRows[0]?.xp_today || 0);
    const currentLessons = Number(lessonRows[0]?.lessons_today || 0);

    // Default targets
    const targetXp = 50;
    const targetLessons = 3;

    res.json({
      targetXp,
      targetLessons,
      currentXp,
      currentLessons,
      isComplete: currentXp >= targetXp && currentLessons >= targetLessons,
    });
  } catch (err) {
    console.error('daily-goal error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ==================== LEADERBOARD ====================

// Get leaderboard (top 20 by XP + your rank)
router.get('/leaderboard', auth, async (req, res) => {
  try {
    const userId = req.user.userId;

    // Top 20 users by total XP
    const [top] = await db.query(
      `SELECT
         u.id,
         u.username,
         COALESCE(lp.total_xp, 0) AS total_xp,
         COALESCE(lp.streak, 0) AS streak
       FROM users u
       LEFT JOIN learning_progress lp ON lp.user_id = u.id
       ORDER BY total_xp DESC, u.id ASC
       LIMIT 20`
    );

    // Find current user's rank
    const [myRank] = await db.query(
      `SELECT COUNT(*) + 1 AS rank
       FROM learning_progress
       WHERE total_xp > COALESCE(
         (SELECT total_xp FROM learning_progress WHERE user_id = ?),
         0
       )`,
      [userId]
    );

    // Format entries
    const entries = top.map((u, i) => ({
      rank: i + 1,
      username: u.username,
      totalXp: Number(u.total_xp),
      streak: Number(u.streak),
    }));

    res.json({
      id: 'global',
      title: 'Global Leaderboard',
      entries,
      userRank: Number(myRank[0]?.rank || 0),
    });
  } catch (err) {
    console.error('leaderboard error:', err);
    res.status(500).json({ error: err.message });
  }
});


// ═══════════════════════════════════════════════════════
//  MISSING ENDPOINTS — all return safe defaults
// ═══════════════════════════════════════════════════════

// Helper — wrap a query in try/catch
async function _safe(fn, fallback) {
  try { return await fn(); }
  catch (err) {
    console.warn('[safe] query failed:', err.message);
    return fallback;
  }
}

// ── Profile ──
router.get('/profile/stats', auth, async (req, res) => {
  const userId = req.user.userId;
  const progress = await _safe(async () => {
    const [rows] = await db.query('SELECT * FROM learning_progress WHERE user_id = ? LIMIT 1', [userId]);
    return rows[0] || {};
  }, {});
  const user = await _safe(async () => {
    const [rows] = await db.query('SELECT id, username, email, created_at FROM users WHERE id = ? LIMIT 1', [userId]);
    return rows[0] || {};
  }, {});
  const achievements = await _safe(async () => {
    const [rows] = await db.query('SELECT COUNT(*) AS c FROM user_achievements WHERE user_id = ?', [userId]);
    return Number(rows[0]?.c || 0);
  }, 0);
  const activeDays = await _safe(async () => {
    const [rows] = await db.query('SELECT COUNT(DISTINCT DATE(created_at)) AS c FROM learning_events WHERE user_id = ?', [userId]);
    return Number(rows[0]?.c || 0);
  }, 0);
  const arrLen = (v) => {
    if (Array.isArray(v)) return v.length;
    if (typeof v === 'string') { try { const p = JSON.parse(v); return Array.isArray(p) ? p.length : 0; } catch { return 0; } }
    return 0;
  };
  res.json({
    username: user.username || '',
    email: user.email || '',
    joinedAt: user.created_at || null,
    totalXp: progress.total_xp || progress.totalXp || 0,
    streak: progress.streak || 0,
    longestStreak: progress.longest_streak || 0,
    gems: progress.gems || 0,
    hearts: progress.hearts ?? (await getMaxHearts()),
    lessonsCompleted: arrLen(progress.completed_lessons),
    unitsCompleted: arrLen(progress.completed_units),
    wordsLearned: 0,
    achievementsUnlocked: achievements,
    activeDays,
    league: null,
  });
});

router.get('/profile/streak-calendar', auth, async (req, res) => {
  const userId = req.user.userId;
  const days = Math.min(90, Math.max(1, parseInt(req.query.days) || 30));
  try {
    const [rows] = await db.query(
      `SELECT DATE(created_at) AS date,
              COUNT(*)         AS events,
              COALESCE(SUM(
                CASE WHEN action = 'lesson_complete' THEN 10 ELSE 0 END
              ), 0)            AS xp
       FROM activity_logs
       WHERE user_id = ?
         AND created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
       GROUP BY DATE(created_at)
       ORDER BY date ASC`,
      [userId, days]
    );

    const byDate = new Map(rows.map(r => {
      const key = (r.date instanceof Date
        ? r.date.toISOString().slice(0, 10)
        : String(r.date)).slice(0, 10);
      return [key, { xp: Number(r.xp) || 0, events: Number(r.events) || 0 }];
    }));

    const out = [];
    const today = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const found = byDate.get(key) || { xp: 0, events: 0 };
      out.push({
        date: key,
        xp: found.xp,
        events: found.events,
        active: found.events > 0,
      });
    }
    res.json(out);
  } catch (e) {
    console.error('[streak-calendar]', e.message);
    res.status(500).json({ error: 'Could not load streak calendar' });
  }
});

router.get('/profile/activity', auth, async (req, res) => {
  const userId = req.user.userId;
  const limit = Math.min(parseInt(req.query.limit) || 10, 50);
  const rows = await _safe(async () => {
    const [r] = await db.query(
      `SELECT le.id, le.event_type AS type, le.lesson_id, le.created_at,
              l.title AS lesson_title, l.title_ar AS lesson_title_ar
       FROM learning_events le
       LEFT JOIN lessons l ON l.id = le.lesson_id
       WHERE le.user_id = ?
       ORDER BY le.created_at DESC LIMIT ?`,
      [userId, limit]
    );
    return r;
  }, []);
  // Arabic title when the app asks for it, and camelCase aliases so this route
  // answers the same shape as /profile/activity in profileRoutes.js.
  res.json(localizeRows(rows, ['lesson_title'], getLang(req)).map((r) => ({
    ...r,
    lessonId: r.lesson_id,
    lessonTitle: r.lesson_title,
    createdAt: r.created_at,
  })));
});

// ── Gamification ──
router.get('/gamification/summary', auth, async (req, res) => {
  const userId = req.user.userId;
  // Aggregate across every course the user has touched so level / totalXp
  // are global. Per-course XP stays in learning_progress; this is the roll-up.
  const progress = await _safe(async () => {
    const [rows] = await db.query(
      `SELECT
         COALESCE(SUM(total_xp), 0)        AS total_xp,
         MAX(streak)                        AS streak,
         MAX(longest_streak)                AS longest_streak,
         MAX(last_activity)                 AS last_activity,
         COUNT(DISTINCT course_id)          AS course_count
       FROM learning_progress
       WHERE user_id = ?`,
      [userId]
    );
    const row = rows[0] || {};
    // Gems live on users, not learning_progress. Pull them here so the
    // summary can return a real number instead of hardcoded 0.
    const [u] = await db.query('SELECT gems FROM users WHERE id = ?', [userId]);
    row.gems = u[0]?.gems ?? 0;
    return row;
  }, {});

  // Same source of truth as /learning/progress/hearts and /home-summary —
  // reads live game_settings (admin rules) and applies lazy regen.
  const heartState = await _safe(() => hearts.getHearts(userId), {
    hearts: progress.hearts ?? 5,
    hearts_max: 5,
    hearts_refill_minutes: 30,
    hearts_refill_amount: 1,
    hearts_refill_cost_xp: 0,
    nextRefillAt: null,
    full: false,
  });

  res.json({
    streak: progress.streak || 0,
    longestStreak: progress.longest_streak || 0,
    totalXp: progress.total_xp || 0,
    gems: progress.gems || 0,
    ...heartState,
    maxHearts: heartState.hearts_max,
    level: Math.floor((progress.total_xp || 0) / 100) + 1,
    combo: 0,
  });
});

// Daily quests with today's progress. Reads the real tables (daily_quests +
// quest_progress); it used to query a non-existent user_quests table and
// columns, so the error was swallowed and the list was always empty.
// Returns an array carrying both the web's field names (target, progress,
// reward) and the app's (targetValue, currentValue, xpReward).
router.get('/gamification/quests', auth, async (req, res) => {
  const userId = req.user.userId;
  const today = new Date().toISOString().slice(0, 10);
  try {
    const [rows] = await db.query(
      `SELECT q.id, q.title, q.title_ar, q.description, q.description_ar, q.icon,
              q.quest_type, q.target_value, q.xp_reward,
              COALESCE(p.current_value, 0) AS current_value,
              COALESCE(p.completed, 0) AS completed,
              COALESCE(p.reward_claimed, 0) AS reward_claimed
       FROM daily_quests q
       LEFT JOIN quest_progress p
         ON p.quest_id = q.id AND p.user_id = ? AND p.quest_date = ?
       WHERE q.is_active = 1
       ORDER BY q.order_number
       LIMIT 10`,
      [userId, today]
    );
    // The app asks in its own language (x-lang / ?lang): send that text as title/description.
    // title_ar / description_ar stay in the payload for the web app.
    const ar = getLang(req) === 'ar';
    res.json(rows.map((q) => ({
      id: q.id,
      title: (ar && q.title_ar) || q.title,
      title_ar: q.title_ar,
      description: (ar && q.description_ar) || q.description,
      description_ar: q.description_ar,
      icon: q.icon || '🎯',
      questType: q.quest_type,
      target: q.target_value,
      targetValue: q.target_value,
      progress: Number(q.current_value) || 0,
      currentValue: Number(q.current_value) || 0,
      reward: q.xp_reward,
      xpReward: q.xp_reward,
      completed: !!q.completed,
      rewardClaimed: !!q.reward_claimed,
    })));
  } catch (e) {
    console.error('[quests]', e.message);
    res.status(500).json({ error: 'Could not load quests' });
  }
});

router.get('/league', auth, async (req, res) => {
  const userId = req.user.userId;
  const entries = await _safe(async () => {
    const [rows] = await db.query(
      `SELECT lp.user_id, u.username, lp.total_xp AS xp, lp.streak
       FROM learning_progress lp
       JOIN users u ON u.id = lp.user_id
       ORDER BY lp.total_xp DESC LIMIT 30`
    );
    return rows;
  }, []);
  res.json({
    league: { name: 'Bronze' },
    daysLeft: 5,
    leaderboard: entries,
  });
});

router.get('/league/history', auth, async (req, res) => {
  res.json([]);
});

// ── Practice ──
router.get('/practice/summary', auth, async (req, res) => {
  const userId = req.user.userId;
  const mistakes = await _safe(async () => {
    const courseId = await resolveCourseId(req, { fallback: null });
    if (!courseId) return 0;
    const [rows] = await db.query('SELECT COUNT(*) AS c FROM practice_mistakes WHERE user_id = ? AND course_id = ?', [userId, courseId]);
    return Number(rows[0]?.c || 0);
  }, 0);
  res.json({ mistakesCount: mistakes });
});

router.get('/practice/mistakes', auth, async (req, res) => {
  const userId = req.user.userId;
  const rows = await _safe(async () => {
    const courseId = await resolveCourseId(req, { fallback: null });
    if (!courseId) return [];
    const [r] = await db.query(
      `SELECT pm.id, pm.exercise_id, pm.course_id, pm.lesson_id, pm.wrong_count, pm.user_answer, pm.correct_answer, pm.created_at,
              e.question, e.type AS exercise_type
       FROM practice_mistakes pm
       LEFT JOIN exercises e ON e.id = pm.exercise_id
       WHERE pm.user_id = ? AND pm.course_id = ?
       ORDER BY pm.created_at DESC LIMIT 30`,
      [userId, courseId]
    );
    return r;
  }, []);
  res.json(rows);
});

router.get('/match-madness/pairs', auth, async (req, res) => {
  const pairs = await _safe(async () => {
    const courseId = await resolveCourseId(req);
    const [rows] = await db.query(
      `SELECT id, word AS \`left\`, translation AS \`right\`, translation_ar
       FROM vocabulary WHERE course_id = ? ORDER BY RAND() LIMIT 8`,
      [courseId]
    );
    return localizeRows(rows, ['right'], getLang(req)).map(r => ({ id: r.id, left: r.left, right: r.right === undefined ? r.translation : r.right }));
  }, []);
  res.json(pairs);
});

router.get('/match-madness/leaderboard', auth, async (req, res) => {
  const rows = await _safe(async () => {
    const [r] = await db.query(
      `SELECT u.username, MAX(ms.score) AS score, MIN(ms.time_seconds) AS best_time
       FROM match_madness_scores ms
       JOIN users u ON u.id = ms.user_id
       GROUP BY ms.user_id
       ORDER BY score DESC LIMIT 20`
    );
    return r;
  }, []);
  res.json(rows);
});

router.get('/side-quests', auth, async (req, res) => {
  const rows = await _safe(async () => {
    const courseId = await resolveCourseId(req);
    const [r] = await db.query('SELECT * FROM side_quests WHERE course_id = ? AND is_published = TRUE ORDER BY order_number ASC LIMIT 20', [courseId]);
    return r;
  }, []);
  res.json(rows);
});

// GET /radio/episodes is served by radioRoutes.js (active course, progress, camelCase).

// ── Speaking ──
router.get('/speaking/prompts', auth, async (req, res) => {
  const rows = await _safe(async () => {
    const courseId = await resolveCourseId(req);
    const [r] = await db.query(
      'SELECT * FROM speaking_prompts WHERE course_id = ? AND is_published = 1 ORDER BY order_number ASC LIMIT 50',
      [courseId]);
    return r;
  }, []);
  res.json(rows);
});

router.get('/speaking/submissions', auth, async (req, res) => {
  const userId = req.user.userId;
  const rows = await _safe(async () => {
    const [r] = await db.query(
      `SELECT * FROM speaking_submissions WHERE user_id = ? ORDER BY created_at DESC LIMIT 20`,
      [userId]
    );
    return r;
  }, []);
  res.json(rows);
});

// ── Roleplay ──
router.get('/roleplay/scenarios', auth, async (req, res) => {
  const rows = await _safe(async () => {
    const courseId = await resolveCourseId(req);
    const [r] = await db.query(
      'SELECT * FROM roleplay_scenarios WHERE course_id = ? AND is_published = 1 ORDER BY order_number ASC LIMIT 50',
      [courseId]);
    return r;
  }, []);
  res.json(rows);
});

// ── Vocabulary ──
// scope=learned (default): the words this student has learned, i.e. every word queued for spaced
//   review when a lesson that teaches it was completed (vocab_review_schedules).
// scope=course: every word of one course, each flagged `learned` for this student.
//   course_id defaults to the active enrolled course, else the course the student has learned most from.
// Rows carry audio, example sentence, part of speech and course info so the page needs no second call.
router.get('/vocabulary', auth, async (req, res) => {
  const userId = req.user.userId;
  const lang = getLang(req);
  const scope = req.query.scope === 'course' ? 'course' : 'learned';
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 1000, 1), 1000);
  const cols = `v.id, v.word, v.translation, v.translation_ar, v.pronunciation, v.part_of_speech,
                v.example_sentence, v.example_translation, v.example_translation_ar,
                v.audio_url, v.image_url, v.course_id,
                c.name AS course_name, c.name_ar AS course_name_ar, c.language`;
  try {
    let rows;
    if (scope === 'learned') {
      const params = [userId];
      let where = 's.user_id = ?';
      if (req.query.course_id) { where += ' AND v.course_id = ?'; params.push(String(req.query.course_id)); }
      [rows] = await db.query(
        `SELECT ${cols}, 1 AS learned, s.repetitions, s.lapses, s.due_at, s.last_review_at, s.created_at AS learned_at
         FROM vocab_review_schedules s
         JOIN vocabulary v ON v.id = s.vocab_id
         LEFT JOIN courses c ON c.id = v.course_id
         WHERE ${where}
         ORDER BY s.created_at DESC, v.order_number ASC
         LIMIT ?`,
        [...params, limit]
      );
    } else {
      const courseId = await resolveCourseId(req, { fallback: null });
      if (!courseId) return res.json([]);
      [rows] = await db.query(
        `SELECT ${cols}, (s.vocab_id IS NOT NULL) AS learned, s.repetitions, s.lapses, s.due_at, s.last_review_at, s.created_at AS learned_at
         FROM vocabulary v
         LEFT JOIN courses c ON c.id = v.course_id
         LEFT JOIN vocab_review_schedules s ON s.vocab_id = v.id AND s.user_id = ?
         WHERE v.course_id = ?
         ORDER BY v.order_number ASC, v.id ASC
         LIMIT ?`,
        [userId, courseId, limit]
      );
    }
    const out = localizeRows(rows, ['translation', 'example_translation'], lang).map(r => ({
      ...r,
      learned: r.learned === 1 || r.learned === true,
      course_name: lang === 'ar' ? (r.course_name_ar || r.course_name) : r.course_name,
    }));
    res.json(out);
  } catch (e) {
    console.error('vocabulary list:', e.message);
    res.status(500).json({ error: 'Could not load vocabulary' });
  }
});

// ── Stories ──
// Stories of the language the learner is studying (not every language mixed together).
router.get('/stories', auth, async (req, res) => {
  const rows = await _safe(async () => {
    const courseId = await resolveCourseId(req);
    const [r] = await db.query(
      `SELECT s.id, s.course_id, s.title, s.title_ar, s.description, s.description_ar, s.difficulty, s.xp_reward,
              s.cover_image_url, s.image_url, s.order_number,
              (SELECT COUNT(*) FROM story_lines sl WHERE sl.story_id = s.id) AS line_count
       FROM stories s WHERE s.is_published = 1 AND s.course_id = ?
       ORDER BY s.order_number ASC, s.created_at DESC LIMIT 100`,
      [courseId]
    );
    return r;
  }, []);
  res.json(rows);
});

// ═══════════════════════════════════════════════════════
//  All new endpoints above require auth
// ═══════════════════════════════════════════════════════
module.exports = router;
