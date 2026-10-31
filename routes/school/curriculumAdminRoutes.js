const express = require('express');
const router = express.Router();
const auth = require('../../middleware/auth');
const admin = require('../../middleware/admin');
const svc = require('../../services/school/curriculumService');
const db = require('../../config/database');

router.use(auth, admin);
const wrap = (fn) => (req, res) => fn(req, res).catch((e) => {
  console.error('[curriculum]', e.message);
  res.status(e.status || 500).json({ error: e.message });
});


// Counts must not use list endpoints: lesson lists are capped at 500 rows.
router.get('/overview', wrap(async (req, res) => {
  const [[counts]] = await db.query(`
    SELECT
      (SELECT COUNT(*) FROM school_stages) AS stages,
      (SELECT COUNT(*) FROM school_grades) AS grades,
      (SELECT COUNT(*) FROM school_branches) AS branches,
      (SELECT COUNT(*) FROM school_subjects) AS subjects,
      (SELECT COUNT(*) FROM school_terms) AS terms,
      (SELECT COUNT(*) FROM school_units) AS units,
      (SELECT COUNT(*) FROM school_lessons) AS lessons
  `);
  res.json(counts);
}));

router.get('/overview/report', wrap(async (req, res) => {
  res.json(await require('../../services/school/curriculumReportService').report({days:req.query.days}));
}));

function crud(prefix, ops) {
  router.get(prefix, wrap(async (req, res) => res.json(await ops.list(req.query))));
  router.get(`${prefix}/:id`, wrap(async (req, res) => {
    const row = await ops.get(req.params.id);
    if (!row) return res.status(404).json({ error: 'not found' });
    res.json(row);
  }));
  router.post(prefix, wrap(async (req, res) => res.status(201).json(await ops.create(req.body))));
  router.put(`${prefix}/:id`, wrap(async (req, res) => {
    const row = await ops.update(req.params.id, req.body);
    if (!row) return res.status(404).json({ error: 'not found' });
    res.json(row);
  }));
  router.delete(`${prefix}/:id`, wrap(async (req, res) => {
    const ok = await ops.remove(req.params.id);
    res.status(ok ? 200 : 404).json({ ok });
  }));
}

crud('/stages',   { list: (q) => svc.Stages.list(q.lang || 'en'),   get: (id) => svc.Stages.get(id),   create: (d) => svc.Stages.create(d),   update: (id, d) => svc.Stages.update(id, d),   remove: (id) => svc.Stages.remove(id) });
crud('/grades',   { list: (q) => svc.Grades.list(q.stage_id, q.lang || 'en'),   get: (id) => svc.Grades.get(id),   create: (d) => svc.Grades.create(d),   update: (id, d) => svc.Grades.update(id, d),   remove: (id) => svc.Grades.remove(id) });
crud('/branches', { list: (q) => svc.Branches.list(q.grade_id, q.lang || 'en'), get: (id) => svc.Branches.get(id), create: (d) => svc.Branches.create(d), update: (id, d) => svc.Branches.update(id, d), remove: (id) => svc.Branches.remove(id) });
crud('/subjects', { list: (q) => svc.Subjects.list({ lang: q.lang || 'en', grade_id: q.grade_id, stage_id: q.stage_id }), get: (id) => svc.Subjects.get(id), create: (d) => svc.Subjects.create(d), update: (id, d) => svc.Subjects.update(id, d), remove: (id) => svc.Subjects.remove(id) });
crud('/terms',    { list: (q) => svc.Terms.list({ gradeId: q.grade_id, subjectId: q.subject_id }, q.lang || 'en'), get: (id) => svc.Terms.get(id), create: (d) => svc.Terms.create(d), update: (id, d) => svc.Terms.update(id, d), remove: (id) => svc.Terms.remove(id) });
crud('/units',    { list: (q) => svc.Units.list(q.term_id, q.lang || 'en'),     get: (id) => svc.Units.get(id),     create: (d) => svc.Units.create(d),     update: (id, d) => svc.Units.update(id, d),     remove: (id) => svc.Units.remove(id) });
crud('/lessons',  { list: (q) => svc.Lessons.list({ unit_id: q.unit_id, term_id: q.term_id, subject_id: q.subject_id, grade_id: q.grade_id, stage_id: q.stage_id, lang: q.lang || 'en' }),   get: (id) => svc.Lessons.get(id),   create: (d) => svc.Lessons.create(d),   update: (id, d) => svc.Lessons.update(id, d),   remove: (id) => svc.Lessons.remove(id) });

// ── Lesson content studio (blocks) ──
router.get('/lessons/:id/path', wrap(async (req, res) => {
  const data = await svc.Lessons.getPath(req.params.id);
  if (!data) return res.status(404).json({ error: 'Lesson not found' });
  res.json(data);
}));

// ── Draft / schedule ──
router.post('/lessons/:id/schedule', wrap(async (req, res) => {
  const { when } = req.body || {};
  const r = await svc.Lessons.schedulePublish(req.params.id, when || null);
  if (!r) return res.status(404).json({ error: 'Lesson not found' });
  res.json(r);
}));

router.post('/lessons/publish-due', wrap(async (req, res) => {
  const r = await svc.Lessons.autoPublishDue();
  res.json(r);
}));

router.get('/lessons-list/by-status', wrap(async (req, res) => {
  const r = await svc.Lessons.listByStatus({
    status: req.query.status,
    unit_id: req.query.unit_id,
    term_id: req.query.term_id,
    subject_id: req.query.subject_id,
    grade_id: req.query.grade_id,
    stage_id: req.query.stage_id,
    scheduled_only: req.query.scheduled_only === '1',
  });
  res.json(r);
}));

router.put('/lessons/:id', wrap(async (req, res) => {
  const r = await svc.Lessons.updateMeta(req.params.id, req.body);
  if (!r) return res.status(404).json({ error: 'Lesson not found' });
  res.json(r);
}));

router.get('/lessons/:id/content', wrap(async (req, res) => {
  const data = await svc.Lessons.getContent(req.params.id);
  if (!data) return res.status(404).json({ error: 'Lesson not found' });
  res.json(data);
}));

router.put('/lessons/:id/content', wrap(async (req, res) => {
  const result = await svc.Lessons.setContent(req.params.id, req.body);
  if (!result) return res.status(404).json({ error: 'Lesson not found' });
  res.json(result);
}));

router.post('/lessons/:id/publish', wrap(async (req, res) => {
  const ok = await svc.Lessons.publish(req.params.id);
  res.status(ok ? 200 : 404).json({ ok });
}));

router.post('/lessons/:id/unpublish', wrap(async (req, res) => {
  const ok = await svc.Lessons.unpublish(req.params.id);
  res.status(ok ? 200 : 404).json({ ok });
}));

router.get('/grades/:gradeId/subjects/:subjectId/lesson-tree', wrap(async (req, res) => {
  const studentService = require('../../services/school/studentService');
  res.json(await studentService.subjectTree(req.params.gradeId, req.params.subjectId, req.query.lang || 'en', null));
}));

router.get('/grades/:gradeId/tree', wrap(async (req, res) => {
  const tree = await svc.getGradeTree(req.params.gradeId, req.query.lang || 'en');
  if (!tree) return res.status(404).json({ error: 'grade not found' });
  res.json(tree);
}));

const lessonReviews=require('../../services/school/lessonWrittenReviewService');
router.get('/written-reviews',wrap(async(req,res)=>res.json(await lessonReviews.list(req.query.status,req.query.page))));
router.get('/written-review-settings',wrap(async(req,res)=>res.json(await lessonReviews.settings())));
router.put('/written-review-settings',wrap(async(req,res)=>res.json(await lessonReviews.settings(req.body.ai_enabled))));
router.post('/written-reviews/:id/review',wrap(async(req,res)=>res.json(await lessonReviews.human(req.params.id,req.user.userId,req.body))));
router.post('/written-reviews/:id/ai',wrap(async(req,res)=>res.json(await lessonReviews.ai(req.params.id,req.body))));
module.exports = router;
