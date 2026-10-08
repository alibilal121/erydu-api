// services/entitlementService.js
// ─────────────────────────────────────────────────────────────
// Server-side purchase gate for language courses.
//
// A course is free when `is_free` is set or its price is <= 0 —
// the same rule PaymentService.createCheckout uses. A paid course
// needs a live `course_access` row (PaymentService.userHasAccess).
// Admins and developers always pass.
//
// Enforcement is behind the `enforce_paid_courses` game setting
// (default 0) so it can be switched on only after the affected
// users have been reviewed — see docs/ws1-economy-audit.md §6.
// ─────────────────────────────────────────────────────────────
const db = require('../config/database');
const PaymentService = require('./paymentService');
const { getGameSettings } = require('../utils/gameSettings');
const SubscriptionService = require('./subscriptionService');

const BYPASS_ROLES = new Set(['admin', 'developer']);
// Staff are never limited by the free daily lesson cap (teachers preview lessons).
const DAILY_EXEMPT_ROLES = new Set(['admin', 'developer', 'teacher']);

async function isEnforced() {
  const s = await getGameSettings();
  return Number(s.enforce_paid_courses) === 1;
}

async function isCourseFree(courseId) {
  const [[c]] = await db.query(
    'SELECT is_free, price FROM courses WHERE id = ? LIMIT 1',
    [courseId]
  );
  if (!c) return true; // unknown course — let the route 404 on its own
  return Boolean(c.is_free) || !(Number(c.price) > 0);
}

async function courseIdForLesson(lessonId) {
  const [[row]] = await db.query(
    `SELECT u.course_id FROM lessons l
     JOIN units u ON u.id = l.unit_id
     WHERE l.id = ? LIMIT 1`,
    [lessonId]
  );
  return row?.course_id || null;
}

async function courseIdForExercise(exerciseId) {
  const [[row]] = await db.query(
    `SELECT u.course_id FROM exercises e
     JOIN lessons l ON l.id = e.lesson_id
     JOIN units u ON u.id = l.unit_id
     WHERE e.id = ? LIMIT 1`,
    [exerciseId]
  );
  return row?.course_id || null;
}

async function hasCourseAccess(user, courseId) {
  if (!courseId) return true;
  if (user && BYPASS_ROLES.has(user.role)) return true;
  if (await isCourseFree(courseId)) return true;
  if (!user?.userId) return false;
  return PaymentService.userHasAccess(user.userId, courseId);
}

// Pull the user from a Bearer token without rejecting anonymous
// requests — several content routes are public for free courses.
const { optionalUser } = require('./tokenGuard');

/**
 * Express middleware. `resolveCourseId(req)` returns the course the
 * request touches (or null when it isn't course-scoped).
 */
function requireCourseAccess(resolveCourseId) {
  return async (req, res, next) => {
    try {
      if (!(await isEnforced())) return next();
      const courseId = await resolveCourseId(req);
      if (!courseId) return next();
      const user = await optionalUser(req);
      if (await hasCourseAccess(user, courseId)) return next();
      return res.status(403).json({
        error: 'You need to purchase this course first',
        code: 'COURSE_NOT_PURCHASED',
        course_id: courseId,
      });
    } catch (e) {
      console.error('[entitlement]', e.message);
      return res.status(500).json({ error: 'Could not verify course access' });
    }
  };
}

const fromLessonParam = (name = 'lessonId') => (req) => courseIdForLesson(req.params[name]);
const fromExerciseParam = (name = 'id') => (req) => courseIdForExercise(req.params[name]);


// ── Free-tier daily lesson limit ─────────────────────────────
// A free learner may open `free_daily_lessons` NEW lessons per learner-day
// (0 = unlimited, the default). A lesson opened today stays open all day.
// Pro members, staff and lessons of purchased courses are exempt.

function learnerDay(offsetHours, now = Date.now()) {
  return new Date(now + offsetHours * 3600 * 1000).toISOString().slice(0, 10);
}

function nextResetIso(offsetHours, now = Date.now()) {
  const shifted = new Date(now + offsetHours * 3600 * 1000);
  const nextMidnight = Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate() + 1);
  return new Date(nextMidnight - offsetHours * 3600 * 1000).toISOString();
}

async function lessonIdForExercise(exerciseId) {
  const [[row]] = await db.query('SELECT lesson_id FROM exercises WHERE id = ? LIMIT 1', [exerciseId]);
  return row?.lesson_id || null;
}

/** Counter shown to clients: { limit, used, remaining, unlimited, resets_at }. */
async function dailyStatus(user) {
  const s = await getGameSettings();
  const limit = Number(s.free_daily_lessons) || 0;
  const resets_at = nextResetIso(s.daily_reset_utc_offset);
  const exempt = !limit || !user?.userId || DAILY_EXEMPT_ROLES.has(user.role) ||
    await SubscriptionService.isPro(user.userId);
  if (exempt) return { limit, used: 0, remaining: null, unlimited: true, resets_at };
  let used = 0;
  try {
    const [[r]] = await db.query(
      'SELECT COUNT(*) AS n FROM lesson_daily_unlocks WHERE user_id = ? AND day = ?',
      [user.userId, learnerDay(s.daily_reset_utc_offset)]
    );
    used = Number(r?.n || 0);
  } catch (e) {
    if (e.code !== 'ER_NO_SUCH_TABLE') throw e;
  }
  return { limit, used, remaining: Math.max(0, limit - used), unlimited: false, resets_at };
}

/**
 * Express middleware (after `auth`). `resolveLessonId(req)` returns the lesson
 * being opened. Course resolution reuses the same lesson → course lookup.
 */
/** True when the learner already completed this lesson (replays are never "new lessons"). */
async function hasCompletedLesson(userId, lessonId) {
  try {
    const [[row]] = await db.query('SELECT completed_lessons FROM learning_progress WHERE user_id = ?', [userId]);
    if (!row || row.completed_lessons == null) return false;
    let list = row.completed_lessons;
    if (typeof list === 'string') { try { list = JSON.parse(list); } catch { return false; } }
    return Array.isArray(list) && list.map(String).includes(String(lessonId));
  } catch (e) {
    if (e.code === 'ER_NO_SUCH_TABLE') return false;
    throw e;
  }
}

function requireDailyLessonSlot(resolveLessonId) {
  return async (req, res, next) => {
    try {
      const s = await getGameSettings();
      const limit = Number(s.free_daily_lessons) || 0;
      if (!limit) return next();
      const user = req.user;
      if (!user?.userId || DAILY_EXEMPT_ROLES.has(user.role)) return next();
      const lessonId = await resolveLessonId(req);
      if (!lessonId) return next();
      if (await SubscriptionService.isPro(user.userId)) return next();
      // The allowance is for NEW lessons: replaying a finished lesson (or one the level setup opened past) is free.
      if (await hasCompletedLesson(user.userId, lessonId)) return next();
      // Lessons of a course the learner bought are not part of the free allowance.
      const courseId = await courseIdForLesson(lessonId);
      if (courseId && !(await isCourseFree(courseId)) && (await PaymentService.userHasAccess(user.userId, courseId))) return next();

      const day = learnerDay(s.daily_reset_utc_offset);
      let allowed;
      try {
        const [ins] = await db.query(
          `INSERT IGNORE INTO lesson_daily_unlocks (user_id, day, lesson_id)
           SELECT ?, ?, ? FROM DUAL
           WHERE (SELECT COUNT(*) FROM lesson_daily_unlocks WHERE user_id = ? AND day = ?) < ?`,
          [user.userId, day, lessonId, user.userId, day, limit]
        );
        allowed = !!(ins && ins.affectedRows > 0);
        if (!allowed) {
          const [[again]] = await db.query(
            'SELECT 1 AS x FROM lesson_daily_unlocks WHERE user_id = ? AND day = ? AND lesson_id = ?',
            [user.userId, day, lessonId]
          );
          allowed = !!again;
        }
      } catch (e) {
        if (e.code === 'ER_NO_SUCH_TABLE') return next(); // migration not applied yet: do not block learners
        throw e;
      }
      if (allowed) return next();
      return res.status(403).json({
        error: 'You have used your free lesson for today. Come back tomorrow or go Pro.',
        code: 'DAILY_LESSON_LIMIT',
        limit,
        used: limit,
        resets_at: nextResetIso(s.daily_reset_utc_offset),
        upgrade: true,
      });
    } catch (e) {
      console.error('[daily-limit]', e.message);
      return res.status(500).json({ error: 'Could not verify lesson access' });
    }
  };
}

const lessonFromParam = (name = 'lessonId') => (req) => req.params[name];
const lessonFromExerciseParam = (name = 'id') => (req) => lessonIdForExercise(req.params[name]);

module.exports = {
  hasCompletedLesson,
  isEnforced,
  isCourseFree,
  hasCourseAccess,
  courseIdForLesson,
  courseIdForExercise,
  requireCourseAccess,
  fromLessonParam,
  fromExerciseParam,
  requireDailyLessonSlot,
  dailyStatus,
  lessonFromParam,
  lessonFromExerciseParam,
  learnerDay,
  nextResetIso,
};
