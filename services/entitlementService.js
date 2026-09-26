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

const BYPASS_ROLES = new Set(['admin', 'developer']);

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
function optionalUser(req) {
  if (req.user) return req.user;
  const token = (req.headers.authorization || '').split(' ')[1];
  if (!token) return null;
  try {
    const jwt = require('jsonwebtoken');
    const { normaliseIdentity } = require('../middleware/auth');
    return normaliseIdentity(jwt.verify(token, process.env.JWT_SECRET));
  } catch {
    return null;
  }
}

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
      const user = optionalUser(req);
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

module.exports = {
  isEnforced,
  isCourseFree,
  hasCourseAccess,
  courseIdForLesson,
  courseIdForExercise,
  requireCourseAccess,
  fromLessonParam,
  fromExerciseParam,
};
