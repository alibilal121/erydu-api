const router = require('express').Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const { requireCourseAccess } = require('../services/entitlementService');
const { listStories, storyForUser, checkAnswers } = require('../services/unitStoryService');
const storyCourse = async req => {
  const [rows] = await db.query('SELECT course_id FROM stories WHERE id = ?', [req.params.id]);
  return rows[0]?.course_id || null;
};
router.get('/stories', auth, async (req, res, next) => {
  // Older clients retain their existing route. The React library always scopes its request.
  if (!req.query.courseId && !req.query.language) return next();
  if ([req.query.courseId, req.query.language].some(v => v != null && (typeof v !== 'string' || v.length > 80))) return res.status(400).json({ error: 'Invalid story filter' });
  try {
    let courseId = req.query.courseId;
    if (!courseId && req.query.language) {
      const [rows] = await db.query('SELECT id FROM courses WHERE language = ? AND is_published = 1 ORDER BY id LIMIT 1', [req.query.language]);
      courseId = rows[0]?.id;
    }
    if (!courseId) return res.json([]);
    return res.json(await listStories(courseId, req.user.userId, req.user.role));
  } catch (e) { console.error('[unit stories]', e.message); return res.status(500).json({ error: 'Could not load stories' }); }
});
const gate = requireCourseAccess(storyCourse);
router.get('/stories/:id', auth, gate, async (req, res) => {
  try {
    const s = await storyForUser(req.params.id, req.user.userId, req.user.role);
    if (!s) return res.status(404).json({ error: 'Story not found' });
    if (!s.available) return res.status(403).json({ error: 'Finish the earlier units first', code: 'STORY_UNIT_LOCKED', course_id: s.course_id });
    const questions = s.questions.map(({ correct, ...q }) => q);
    return res.json({ ...s, questions });
  } catch (e) { console.error('[story]', e.message); return res.status(500).json({ error: 'Could not load story' }); }
});
router.get('/stories/:id/lines', auth, gate, async (req, res) => {
  try {
    const s = await storyForUser(req.params.id, req.user.userId, req.user.role);
    if (!s) return res.status(404).json({ error: 'Story not found' });
    if (!s.available) return res.status(403).json({ code: 'STORY_UNIT_LOCKED' });
    const lang = req.query.lang === 'ar' ? 'ar' : 'en';
    const [rows] = await db.query(`SELECT l.*, COALESCE(tr.text, l.line_translation, l.translation) AS line_translation
      FROM story_lines l LEFT JOIN story_line_translations tr ON tr.line_id = l.id AND tr.lang = ?
      WHERE l.story_id = ? ORDER BY l.order_number, l.id`, [lang, s.id]);
    return res.json(rows);
  } catch (e) { console.error('[story lines]', e.message); return res.status(500).json({ error: 'Could not load story lines' }); }
});
router.post('/stories/:id/complete', auth, gate, async (req, res) => {
  try {
    const s = await storyForUser(req.params.id, req.user.userId, req.user.role);
    if (!s) return res.status(404).json({ error: 'Story not found' });
    if (!s.available) return res.status(403).json({ code: 'STORY_UNIT_LOCKED' });
    if (s.questions.length && !checkAnswers(s.questions, req.body.answers)) return res.status(422).json({ code: 'STORY_CHECK_AGAIN' });
    const [lines] = await db.query('SELECT COUNT(*) AS n FROM story_lines WHERE story_id = ?', [s.id]);
    if (!lines[0]?.n) return res.status(422).json({ error: 'Story has no content' });
    await db.query('INSERT IGNORE INTO story_progress (user_id, story_id) VALUES (?, ?)', [req.user.userId, s.id]);
    return res.json({ ok: true, story_id: s.id, completed: true, xp_awarded: 0 });
  } catch (e) { console.error('[story complete]', e.message); return res.status(500).json({ error: 'Could not save reading progress' }); }
});
module.exports = router;
