const express = require('express');
const router = express.Router();
const auth = require('../../middleware/auth');
const admin = require('../../middleware/admin');
const svc = require('../../services/school/skillService');
const skillBulk = require('../../services/school/skillBulkImportService');

router.use(auth, admin);
const wrap = (fn) => (req, res) => fn(req, res).catch((e) => {
  console.error('[skills]', e.message);
  res.status(400).json({ error: e.message });
});

// ── Bulk skill import ──
router.post('/import/preview', wrap(async (req, res) => {
  const body = req.body || {};
  if (!body.csv) return res.status(400).json({ error: 'csv body required' });
  res.json(await skillBulk.parseAndPreview(body.csv));
}));

router.post('/import/commit', wrap(async (req, res) => {
  const body = req.body || {};
  if (!body.csv) return res.status(400).json({ error: 'csv body required' });
  res.json(await skillBulk.commitImport(body.csv, req.user.userId));
}));

// ── List + CRUD ──
router.get('/', wrap(async (req, res) => {
  res.json(await svc.list({
    gradeId: req.query.grade_id,
    subjectId: req.query.subject_id,
    excludeDeprecated: req.query.exclude_deprecated === '1',
  }, req.query.lang || 'en'));
}));

router.get('/:id', wrap(async (req, res) => {
  const row = await svc.getById(req.params.id);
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

// ── Prerequisites ──
router.get('/:id/prerequisites', wrap(async (req, res) => {
  res.json(await svc.listPrereqs(req.params.id));
}));

router.post('/:id/prerequisites', wrap(async (req, res) => {
  const body = req.body || {};
  if (!body.prerequisite_id) return res.status(400).json({ error: 'prerequisite_id required' });
  const edge = await svc.addPrereq(
    req.params.id,
    body.prerequisite_id,
    body.edge_type || 'requires',
    body.weight == null ? 1.0 : body.weight
  );
  res.status(201).json(edge);
}));

router.delete('/:id/prerequisites/:edgeId', wrap(async (req, res) => {
  const ok = await svc.removePrereq(req.params.edgeId);
  res.status(ok ? 200 : 404).json({ ok });
}));

// ── Prerequisite tree ──
router.get('/:id/prerequisite-tree', wrap(async (req, res) => {
  const depth = Math.min(parseInt(req.query.depth) || 5, 8);
  res.json(await svc.getPrereqTree(req.params.id, depth));
}));

module.exports = router;
