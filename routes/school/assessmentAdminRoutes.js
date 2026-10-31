const express = require('express');
const router = express.Router();
const auth = require('../../middleware/auth');
const admin = require('../../middleware/admin');
const svc = require('../../services/school/assessmentService');

router.use(auth, admin);
const wrap = (fn) => (req, res) => fn(req, res).catch(e => {
  console.error('[assessment]', e.message);
  res.status(e.status || 400).json({ error: e.message });
});

router.get('/', wrap(async (req, res) => {
  res.json(await svc.list({
    gradeId: req.query.grade_id, subjectId: req.query.subject_id, status: req.query.status,
  }, req.query.lang || 'en'));
}));

// Uses the same authenticated admin/2FA middleware as the assessment editor.
const written = require('../../services/school/writtenPaperService');
router.get('/:id/written-paper', wrap(async (req, res) => res.json(await written.get(req.params.id))));
router.put('/:id/written-paper', wrap(async (req, res) => res.json(await written.save(req.params.id, req.body))));
router.get('/:id/written-reviews', wrap(async (req, res) => res.json(await written.reviews(req.params.id))));
router.put('/written-reviews/:attemptId', wrap(async (req, res) => res.json(await written.humanReview(req.params.attemptId, req.user.userId, req.body))));
router.post('/written-reviews/:attemptId/ai', wrap(async (req, res) => {
  res.json(await written.runAI(req.params.attemptId));
}));

router.get('/:id', wrap(async (req, res) => {
  const a = await svc.getById(req.params.id, req.query.lang || 'en');
  if (!a) return res.status(404).json({ error: 'not found' });
  res.json(a);
}));

router.post('/', wrap(async (req, res) => res.status(201).json(await svc.create(req.body))));
router.put('/:id', wrap(async (req, res) => res.json(await svc.update(req.params.id, req.body))));
router.delete('/:id', wrap(async (req, res) => {
  const ok = await svc.remove(req.params.id);
  res.status(ok ? 200 : 404).json({ ok });
}));

// Blueprints
router.post('/:id/blueprints', wrap(async (req, res) =>
  res.status(201).json(await svc.addBlueprint(req.params.id, req.body))));
router.put('/blueprints/:bpId', wrap(async (req, res) =>
  res.json(await svc.updateBlueprint(req.params.bpId, req.body))));
router.delete('/blueprints/:bpId', wrap(async (req, res) => {
  const ok = await svc.removeBlueprint(req.params.bpId);
  res.status(ok ? 200 : 404).json({ ok });
}));

// Preview — what would auto-select pick?
router.post('/:id/preview-selection', wrap(async (req, res) => {
  const selection = await svc.autoSelectItems(req.params.id);
  res.json(selection);
}));

module.exports = router;
