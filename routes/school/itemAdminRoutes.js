const express = require('express');
const router = express.Router();
const auth = require('../../middleware/auth');
const admin = require('../../middleware/admin');
const svc = require('../../services/school/itemService');
const tplSvc = require('../../services/school/templateService');
const bulk = require('../../services/school/bulkImportService');

router.use(auth, admin);
const wrap = (fn) => (req, res) => fn(req, res).catch((e) => {
  console.error('[items]', e.message);
  res.status(400).json({ error: e.message });
});

// ── Items CRUD ──
router.get('/', wrap(async (req, res) => {
  res.json(await svc.list({
    lessonId: req.query.lesson_id,
    templateId: req.query.template_id,
    skillId: req.query.skill_id,
    status: req.query.status,
  }, req.query.lang || 'en'));
}));

router.get('/:id', wrap(async (req, res) => {
  const row = await svc.getById(req.params.id, req.query.lang || 'en');
  if (!row) return res.status(404).json({ error: 'not found' });
  res.json(row);
}));

router.post('/', wrap(async (req, res) => {
  res.status(201).json(await svc.create(req.body));
}));

router.put('/:id', wrap(async (req, res) => {
  const row = await svc.update(req.params.id, req.body);
  if (!row) return res.status(404).json({ error: 'not found' });
  res.json(row);
}));

router.delete('/:id', wrap(async (req, res) => {
  const ok = await svc.remove(req.params.id);
  res.status(ok ? 200 : 404).json({ ok });
}));

// ── Validate only ──
router.post('/validate', wrap(async (req, res) => {
  const body = req.body || {};
  if (!body.template_id) return res.status(400).json({ error: 'template_id required' });
  const result = await svc.validateOnly(body.template_id, body.payload_json);
  res.json(result);
}));

// ── Bulk item import ──
router.post('/import/preview', wrap(async (req, res) => {
  const body = req.body || {};
  if (!body.csv) return res.status(400).json({ error: 'csv body required' });
  res.json(await bulk.parseAndPreview(body.csv));
}));

router.post('/import/commit', wrap(async (req, res) => {
  const body = req.body || {};
  if (!body.csv) return res.status(400).json({ error: 'csv body required' });
  res.json(await bulk.commitImport(body.csv, req.user.userId));
}));

// ── Templates (read-only) ──
router.get('/templates/list', wrap(async (req, res) => {
  res.json(await tplSvc.list());
}));

router.get('/templates/:id', wrap(async (req, res) => {
  const t = await tplSvc.getById(req.params.id);
  if (!t) return res.status(404).json({ error: 'not found' });
  res.json(t);
}));

// ── CSV template downloads ──
const TEMPLATES = {
  skills: {
    filename: 'skills-template.csv',
    csv: 'code,title_en,title_ar,title_ku,grade_id,subject_id,difficulty,bloom_level,prereqs\n' +
         'g9.math.linear.onevar,Solve one-variable equations,حل معادلة بمتغير واحد,شیکاری هاوکێشەی یەک گۆڕەک,grade-9,sub-math,3,apply,\n' +
         'g9.math.linear.twovar,Solve two-variable systems,حل نظام بمتغيرين,شیکاری سیستەمی دوو گۆڕەک,grade-9,sub-math,4,apply,g9.math.linear.onevar\n',
  },
  items_mcq: {
    filename: 'items-mcq-template.csv',
    csv: 'lesson_id,template_code,code,difficulty,question_en,question_ar,question_ku,options_json,correct_index,explanation_en,explanation_ar,explanation_ku,skill_ids\n' +
         'lesson-g9-math-1-1-1,mcq,q.sample.001,1.5,"Solve 2x+5=11","حل 2x+5=11","2x+5=11 شیکەرەوە","[\\"x=2\\",\\"x=3\\",\\"x=4\\"]",1,"Subtract 5","اطرح 5","5 کەم بکە",g9.math.linear.onevar\n',
  },
  items_fill_blank: {
    filename: 'items-fill-blank-template.csv',
    csv: 'lesson_id,template_code,code,text_en,text_ar,text_ku,blanks_json,skill_ids\n' +
         'lesson-g9-math-1-1-1,fill_blank,q.sample.fb.001,"x + 3 = 7, so x = ____","x + 3 = 7، إذاً x = ____","x + 3 = 7، کەواتە x = ____","[{\\"accepted_answers\\":[\\"4\\"]}]",g9.math.linear.onevar\n',
  },
  items_sorting: {
    filename: 'items-sorting-template.csv',
    csv: 'lesson_id,template_code,code,categories_json,items_json,skill_ids\n' +
         'lesson-g9-math-1-1-1,sorting,q.sample.srt.001,"[\\"Even\\",\\"Odd\\"]","[{\\"text\\":\\"2\\",\\"category_index\\":0},{\\"text\\":\\"3\\",\\"category_index\\":1}]",g9.math.linear.onevar\n',
  },
  lessons: {
    filename: 'lessons-template.csv',
    csv: 'unit_id,code,title_en,title_ar,title_ku,estimated_minutes,rank_order\n' +
         'unit-g9-math-1-1,lesson-g9-math-1-1-1,"Solving one-variable equations","حل معادلة بمتغير واحد","شیکاری هاوکێشەی یەک گۆڕەک",15,1\n',
  },
  units: {
    filename: 'units-template.csv',
    csv: 'term_id,code,title_en,title_ar,title_ku,rank_order\n' +
         'term-g9-math-1,unit-g9-math-1-1,"Linear Equations","المعادلات الخطية","هاوکێشە هێڵییەکان",1\n',
  },
};

router.get('/templates/csv', wrap(async (req, res) => {
  const entries = Object.entries(TEMPLATES).map(function(pair) {
    return { name: pair[0], filename: pair[1].filename };
  });
  res.json(entries);
}));

router.get('/templates/csv/:name', wrap(async (req, res) => {
  const t = TEMPLATES[req.params.name];
  if (!t) return res.status(404).json({ error: 'template not found' });
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="' + t.filename + '"');
  res.send(t.csv);
}));

module.exports = router;
