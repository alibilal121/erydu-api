const express = require('express');
const router = express.Router();
const auth = require('../../middleware/auth');
const admin = require('../../middleware/admin');
const svc = require('../../services/school/schoolService');

router.use(auth, admin);
const wrap = (fn) => (req, res) => fn(req, res).catch(e => {
  console.error('[school-admin]', e.message);
  res.status(400).json({ error: e.message });
});

// Schools
router.get('/schools', wrap(async (req, res) => res.json(await svc.listSchools())));
router.get('/schools/:id', wrap(async (req, res) => {
  const s = await svc.getSchool(req.params.id);
  if (!s) return res.status(404).json({ error: 'not found' });
  res.json(s);
}));
router.post('/schools', wrap(async (req, res) => res.status(201).json(await svc.createSchool(req.body))));
router.put('/schools/:id', wrap(async (req, res) => res.json(await svc.updateSchool(req.params.id, req.body))));
router.delete('/schools/:id', wrap(async (req, res) => {
  const ok = await svc.deleteSchool(req.params.id);
  res.status(ok ? 200 : 404).json({ ok });
}));
router.get('/schools/:id/analytics', wrap(async (req, res) => res.json(await svc.schoolAnalytics(req.params.id))));

// Classes
router.get('/classes', wrap(async (req, res) => res.json(await svc.listClasses(req.query.school_id))));
router.get('/classes/:id', wrap(async (req, res) => {
  const c = await svc.getClass(req.params.id);
  if (!c) return res.status(404).json({ error: 'not found' });
  res.json(c);
}));
router.post('/classes', wrap(async (req, res) => res.status(201).json(await svc.createClass(req.body))));
router.put('/classes/:id', wrap(async (req, res) => res.json(await svc.updateClass(req.params.id, req.body))));
router.delete('/classes/:id', wrap(async (req, res) => {
  const ok = await svc.deleteClass(req.params.id);
  res.status(ok ? 200 : 404).json({ ok });
}));
router.get('/classes/:id/progress', wrap(async (req, res) => res.json(await svc.classProgress(req.params.id))));

// Enrollments
router.post('/classes/:id/enroll', wrap(async (req, res) => {
  const { user } = req.body;
  if (!user) return res.status(400).json({ error: 'user required (id, email, or username)' });
  res.json(await svc.enrollUser(req.params.id, user));
}));
router.delete('/enrollments/:id', wrap(async (req, res) => {
  const ok = await svc.unenrollUser(req.params.id);
  res.status(ok ? 200 : 404).json({ ok });
}));

module.exports = router;
