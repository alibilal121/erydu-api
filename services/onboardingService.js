// New-user setup: school status, language level (self-chosen or from a short test) and the weekly word goal.
const db = require('../config/database');
const { jsonArrayColumn } = require('../utils/jsonColumn');

const LEVELS = ['beginner', 'elementary', 'intermediate', 'advanced'];
// Share of a course's units a learner starts past, per level.
const SKIP_SHARE = { beginner: 0, elementary: 0.25, intermediate: 0.5, advanced: 0.75 };
const WEEKLY_GOALS = [25, 50, 100, 200, 300];
const TEST_QUESTIONS = 10;

const one = async (sql, params) => { const [rows] = await db.query(sql, params); return rows[0] || null; };
const isLevel = (v) => LEVELS.includes(v);
const isGoal = (v) => Number.isInteger(v) && WEEKLY_GOALS.includes(v);

function unitsToSkip(level, unitCount) {
  if (!isLevel(level) || unitCount < 2) return 0;
  // Never skip the whole course: the learner always has something left to do.
  return Math.min(unitCount - 1, Math.floor(unitCount * SKIP_SHARE[level]));
}

function levelFromScore(correct, total) {
  if (!total) return 'beginner';
  const r = correct / total;
  if (r >= 0.85) return 'advanced';
  if (r >= 0.6) return 'intermediate';
  if (r >= 0.35) return 'elementary';
  return 'beginner';
}

const optText = (o) => (o && typeof o === 'object' ? String(o.text ?? o.label ?? o.value ?? '') : String(o ?? ''));

// Picks multiple-choice questions spread evenly over the course, easy first, so the score reflects how far the learner gets.
async function buildTest(courseId, count = TEST_QUESTIONS) {
  const [rows] = await db.query(
    `SELECT e.id, e.question, e.options, e.correct_answer, e.audio_url, e.image_url, u.order_number AS unit_order
       FROM exercises e JOIN lessons l ON l.id = e.lesson_id JOIN units u ON u.id = l.unit_id
      WHERE u.course_id = ? AND e.type = 'multiple-choice'
      ORDER BY u.order_number, l.order_number, e.order_number`,
    [courseId]
  );
  const usable = [];
  for (const r of rows) {
    let opts = r.options;
    if (typeof opts === 'string') { try { opts = JSON.parse(opts); } catch { opts = []; } }
    const options = (Array.isArray(opts) ? opts : []).map(optText).filter(Boolean);
    if (options.length >= 3 && options.includes(String(r.correct_answer))) usable.push({ ...r, options });
  }
  if (!usable.length) return [];
  const n = Math.min(count, usable.length);
  const picked = [];
  for (let i = 0; i < n; i++) picked.push(usable[Math.floor((i * usable.length) / n)]);
  return picked.map((r) => ({ id: r.id, question: r.question, options: r.options, audioUrl: r.audio_url || null, imageUrl: r.image_url || null }));
}

async function gradeTest(courseId, answers) {
  if (!Array.isArray(answers) || answers.length === 0 || answers.length > 30) return null;
  const ids = answers.map((a) => String(a?.exerciseId || ''));
  const [rows] = await db.query(
    `SELECT e.id, e.correct_answer FROM exercises e JOIN lessons l ON l.id = e.lesson_id JOIN units u ON u.id = l.unit_id
      WHERE u.course_id = ? AND e.id IN (?)`,
    [courseId, ids]
  );
  const right = new Map(rows.map((r) => [r.id, String(r.correct_answer)]));
  let correct = 0;
  for (const a of answers) if (right.get(String(a.exerciseId)) === String(a.answer ?? '')) correct++;
  return { correct, total: answers.length, level: levelFromScore(correct, answers.length) };
}

// Marks the first N units' lessons as done (no XP) so the path opens where the learner belongs. Never un-completes anything.
async function applyLevel(userId, courseId, level, score = null) {
  if (!isLevel(level)) throw Object.assign(new Error('Invalid level'), { status: 400 });
  const [units] = await db.query('SELECT id FROM units WHERE course_id = ? ORDER BY order_number, id', [courseId]);
  const skip = unitsToSkip(level, units.length);
  await db.query(
    `INSERT INTO user_courses (user_id, course_id, is_active, start_level, placement_score) VALUES (?, ?, FALSE, ?, ?)
     ON DUPLICATE KEY UPDATE start_level = VALUES(start_level), placement_score = VALUES(placement_score)`,
    [userId, courseId, level, score]
  );
  if (skip > 0) {
    const skipIds = units.slice(0, skip).map((u) => u.id);
    const [lessons] = await db.query('SELECT id FROM lessons WHERE unit_id IN (?)', [skipIds]);
    const p = await one('SELECT completed_lessons, completed_units FROM learning_progress WHERE user_id = ?', [userId]);
    const doneL = new Set(jsonArrayColumn(p?.completed_lessons));
    const doneU = new Set(jsonArrayColumn(p?.completed_units));
    lessons.forEach((l) => doneL.add(l.id));
    skipIds.forEach((id) => doneU.add(id));
    if (p) {
      await db.query('UPDATE learning_progress SET completed_lessons = ?, completed_units = ? WHERE user_id = ?',
        [JSON.stringify([...doneL]), JSON.stringify([...doneU]), userId]);
    } else {
      await db.query('INSERT INTO learning_progress (user_id, completed_lessons, completed_units) VALUES (?, ?, ?)',
        [userId, JSON.stringify([...doneL]), JSON.stringify([...doneU])]);
    }
  }
  return { level, skippedUnits: skip, totalUnits: units.length };
}

function weekStart(now = new Date()) {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); // Monday
  return d;
}

async function wordsThisWeek(userId, now = new Date()) {
  const [r] = await db.query('SELECT COUNT(*) AS n FROM vocab_review_schedules WHERE user_id = ? AND created_at >= ?', [userId, weekStart(now)]);
  return Number(r[0]?.n) || 0;
}

async function status(userId) {
  const u = await one('SELECT school_mode, weekly_word_goal, daily_goal_minutes, onboarding_complete FROM users WHERE id = ?', [userId]);
  if (!u) return null;
  const [cur] = await db.query('SELECT grade_id, branch_id FROM school_student_curriculum WHERE user_id = ? LIMIT 1', [userId]);
  const gradeAvailable = !cur[0]?.grade_id || await require('./school/gradeAvailability').isActive(cur[0].grade_id);
  const [courses] = await db.query('SELECT course_id, is_active, start_level FROM user_courses WHERE user_id = ?', [userId]);
  const hasProgress = !!(await one("SELECT 1 AS x FROM learning_progress WHERE user_id = ? AND completed_lessons IS NOT NULL AND completed_lessons NOT IN ('', '[]') LIMIT 1", [userId]));
  return {
    // Learners who finished the older setup are not asked again; school_mode null = unchanged behaviour.
    setupComplete: !!u.onboarding_complete || courses.length > 0 || cur.length > 0 || hasProgress,
    schoolMode: gradeAvailable ? (u.school_mode || null) : 'none',
    gradeDisabled: !gradeAvailable,
    gradeId: gradeAvailable ? (cur[0]?.grade_id || null) : null,
    branchId: gradeAvailable ? (cur[0]?.branch_id || null) : null,
    weeklyWordGoal: u.weekly_word_goal || null,
    wordsThisWeek: await wordsThisWeek(userId),
    dailyGoalMinutes: u.daily_goal_minutes || 10,
    courses: courses.map((c) => ({ courseId: c.course_id, active: !!c.is_active, level: c.start_level || null })),
    weeklyGoalOptions: WEEKLY_GOALS,
    levels: LEVELS,
  };
}

module.exports = { LEVELS, WEEKLY_GOALS, TEST_QUESTIONS, isLevel, isGoal, unitsToSkip, levelFromScore, buildTest, gradeTest, applyLevel, weekStart, wordsThisWeek, status };
