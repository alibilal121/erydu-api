const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const svc = require('../services/onboardingService');
const studentSvc = require('../services/school/studentService');

router.use(auth);
const wrap = (fn) => (req, res) => fn(req, res).catch((e) => {
  console.error('[onboarding]', e.message);
  res.status(e.status || 500).json({ error: e.message });
});
const COURSE_RE = /^[A-Za-z0-9_-]{1,50}$/;
const courseParam = (v) => (typeof v === 'string' && COURSE_RE.test(v) ? v : null);

router.get('/status', wrap(async (req, res) => {
  const s = await svc.status(req.user.userId);
  if (!s) return res.status(404).json({ error: 'User not found' });
  res.json(s);
}));

// School status: a student picks a grade (and branch for grades 11-12); anyone else skips School entirely.
router.post('/school', wrap(async (req, res) => {
  const userId = req.user.userId;
  const { mode, gradeId, branchId } = req.body || {};
  if (mode === 'student') {
    if (!gradeId) return res.status(400).json({ error: 'gradeId required' });
    await studentSvc.enroll(userId, gradeId, branchId || null);
    await db.query("UPDATE users SET school_mode = 'student' WHERE id = ?", [userId]);
  } else if (mode === 'none') {
    await db.query('DELETE FROM school_student_curriculum WHERE user_id = ?', [userId]);
    await db.query("UPDATE users SET school_mode = 'none' WHERE id = ?", [userId]);
  } else return res.status(400).json({ error: "mode must be 'student' or 'none'" });
  res.json({ ok: true, mode });
}));

// A short test built from the course's own questions; answers are graded on the server.
router.get('/placement', wrap(async (req, res) => {
  const courseId = courseParam(req.query.courseId);
  if (!courseId) return res.status(400).json({ error: 'courseId required' });
  res.json({ courseId, questions: await svc.buildTest(courseId) });
}));

router.post('/placement', wrap(async (req, res) => {
  const courseId = courseParam(req.body?.courseId);
  if (!courseId) return res.status(400).json({ error: 'courseId required' });
  const graded = await svc.gradeTest(courseId, req.body.answers);
  if (!graded) return res.status(400).json({ error: 'answers required' });
  const applied = await svc.applyLevel(req.user.userId, courseId, graded.level, Math.round((graded.correct / graded.total) * 100));
  res.json({ ...graded, ...applied });
}));

// Or the learner just says where they are.
router.post('/level', wrap(async (req, res) => {
  const courseId = courseParam(req.body?.courseId);
  if (!courseId) return res.status(400).json({ error: 'courseId required' });
  if (!svc.isLevel(req.body?.level)) return res.status(400).json({ error: 'Invalid level' });
  res.json(await svc.applyLevel(req.user.userId, courseId, req.body.level));
}));

router.post('/weekly-goal', wrap(async (req, res) => {
  const words = Number(req.body?.words);
  if (!svc.isGoal(words)) return res.status(400).json({ error: `words must be one of ${svc.WEEKLY_GOALS.join(', ')}` });
  await db.query('UPDATE users SET weekly_word_goal = ? WHERE id = ?', [words, req.user.userId]);
  res.json({ ok: true, words });
}));

// Last step: the setup is done and never asked again.
router.post('/complete', wrap(async (req, res) => {
  await db.query('UPDATE users SET onboarding_complete = TRUE WHERE id = ?', [req.user.userId]);
  res.json({ ok: true });
}));

module.exports = router;
