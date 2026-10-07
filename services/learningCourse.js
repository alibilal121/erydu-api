// Which language course is this learner studying right now?
//
// The web and mobile apps remember the learner's chosen course on the device and send it with every
// request as the `x-learning-course` header (or `?course_id=`). The header wins because it is what the
// learner just picked; the saved enrollment (user_courses.is_active) is the fallback for older clients
// and other devices; after that the course the learner has learned the most words from.
// The last-resort default keeps legacy demo accounts working.
const db = require('../config/database');

const ID_RE = /^[A-Za-z0-9_-]{1,50}$/;
const DEFAULT_COURSE = 'chinese-basics';

async function resolveCourseId(req, { fallback = DEFAULT_COURSE } = {}) {
  const userId = req.user?.userId;
  const asked = String(req.headers?.['x-learning-course'] || req.query?.course_id || '').trim();

  if (asked && ID_RE.test(asked)) {
    const [c] = await db.query('SELECT id FROM courses WHERE id = ? LIMIT 1', [asked]);
    if (c.length) return c[0].id;
  }
  if (userId) {
    const [act] = await db.query(
      `SELECT course_id FROM user_courses WHERE user_id = ? ORDER BY is_active DESC, enrolled_at DESC LIMIT 1`,
      [userId]
    );
    if (act.length) return act[0].course_id;
    const [top] = await db.query(
      `SELECT course_id FROM vocab_review_schedules WHERE user_id = ? GROUP BY course_id ORDER BY COUNT(*) DESC LIMIT 1`,
      [userId]
    );
    if (top.length && top[0].course_id) return top[0].course_id;
  }
  return fallback;
}

module.exports = { resolveCourseId, DEFAULT_COURSE };
