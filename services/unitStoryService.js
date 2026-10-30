const db = require('../config/database');
const { jsonArrayColumn } = require('../utils/jsonColumn');
function accessibleUnits(units, lessons, completed) {
  const done = new Set(completed);
  const allowed = new Set();
  let previousComplete = true;
  for (const unit of units) {
    if (previousComplete) allowed.add(unit.id);
    const rows = lessons.filter(l => l.unit_id === unit.id);
    previousComplete = previousComplete && rows.length > 0 && rows.every(l => done.has(l.id));
  }
  return allowed;
}
function parseQuestions(value) {
  try { const rows = typeof value === 'string' ? JSON.parse(value) : value; return Array.isArray(rows) ? rows : []; }
  catch { return []; }
}
function checkAnswers(questions, answers) {
  return Array.isArray(answers) && answers.length === questions.length &&
    questions.every((q, i) => Number.isInteger(answers[i]) && answers[i] === q.correct);
}
async function accessForCourse(courseId, userId, role = null) {
  const [[units], [lessons], [progress]] = await Promise.all([
    db.query('SELECT id, order_number FROM units WHERE course_id = ? ORDER BY order_number, id', [courseId]),
    db.query('SELECT l.id, l.unit_id FROM lessons l JOIN units u ON u.id = l.unit_id WHERE u.course_id = ?', [courseId]),
    db.query('SELECT completed_lessons FROM learning_progress WHERE user_id = ?', [userId]),
  ]);
  const allowed = accessibleUnits(units, lessons, jsonArrayColumn(progress[0]?.completed_lessons));
  if (['admin', 'developer'].includes(role)) {
    const previewUnits = new Set(require('../config/developmentLearning.json').units);
    for (const unit of units) if (previewUnits.has(unit.id)) allowed.add(unit.id);
  }
  return allowed;
}
async function listStories(courseId, userId, role = null) {
  const [[rows], allowed] = await Promise.all([
    db.query(`SELECT s.*, c.language, c.level AS course_level, u.order_number AS unit_order,
      u.title AS unit_title, u.title_ar AS unit_title_ar, u.title_target AS unit_title_target,
      m.level_label, m.scene, m.image_index, p.completed_at,
      (SELECT COUNT(*) FROM story_lines l WHERE l.story_id = s.id) AS line_count
      FROM stories s JOIN courses c ON c.id = s.course_id
      LEFT JOIN units u ON u.id = s.unit_id LEFT JOIN story_learning_meta m ON m.story_id = s.id
      LEFT JOIN story_progress p ON p.story_id = s.id AND p.user_id = ?
      WHERE s.course_id = ? AND s.is_published = 1 AND c.is_published = 1
      ORDER BY COALESCE(u.order_number, 9999), s.order_number, s.id`, [userId, courseId]),
    accessForCourse(courseId, userId, role),
  ]);
  return rows.map(s => ({ ...s, available: !s.unit_id || allowed.has(s.unit_id), completed: !!s.completed_at }));
}
async function storyForUser(id, userId, role = null) {
  const [rows] = await db.query(`SELECT s.*, c.language, c.level AS course_level,
    u.order_number AS unit_order, u.title AS unit_title, u.title_ar AS unit_title_ar,
    m.level_label, m.scene, m.image_index, m.questions, p.completed_at
    FROM stories s JOIN courses c ON c.id = s.course_id
    LEFT JOIN units u ON u.id = s.unit_id LEFT JOIN story_learning_meta m ON m.story_id = s.id
    LEFT JOIN story_progress p ON p.story_id = s.id AND p.user_id = ?
    WHERE s.id = ? AND s.is_published = 1 AND c.is_published = 1 LIMIT 1`, [userId, id]);
  const story = rows[0];
  if (!story) return null;
  const allowed = story.unit_id ? await accessForCourse(story.course_id, userId, role) : null;
  return { ...story, questions: parseQuestions(story.questions), available: !allowed || allowed.has(story.unit_id), completed: !!story.completed_at };
}
module.exports = { accessibleUnits, parseQuestions, checkAnswers, accessForCourse, listStories, storyForUser };
