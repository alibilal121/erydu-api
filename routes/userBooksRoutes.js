const express = require('express');
const os = require('os');
const multer = require('multer');
const auth = require('../middleware/auth');
const svc = require('../services/userBooksService');
const { FILE_TYPES } = require('../utils/bookFiles');

const router = express.Router();
router.use(auth);
const wrap = (fn) => (req, res) => fn(req, res).catch((e) => {
  if (!e.status) console.error('[user books]', e.message);
  res.status(e.status || 500).json({ error: e.status ? e.message : 'Something went wrong', code: e.code });
});

const upload = multer({
  dest: os.tmpdir(),
  limits: { fileSize: svc.MAX_FILE, files: 1 },
  fileFilter: (req, file, cb) => (/\.(pdf|epub|txt)$/i.test(file.originalname || '') ? cb(null, true) : cb(Object.assign(new Error('Only PDF, EPUB and TXT files can be added'), { status: 400, code: 'BAD_FILE' }))),
});

router.get('/mine', wrap(async (req, res) => { res.json(await svc.list(req.user.userId)); }));

router.post('/mine', (req, res, next) => upload.single('file')(req, res, (err) => {
  if (!err) return next();
  const tooBig = err.code === 'LIMIT_FILE_SIZE';
  res.status(tooBig ? 413 : (err.status || 400)).json({ error: tooBig ? 'File is larger than 60 MB' : err.message, code: tooBig ? 'FILE_TOO_LARGE' : err.code });
}), wrap(async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Choose a file', code: 'NO_FILE' });
  res.status(201).json(await svc.add(req.user.userId, { title: req.body?.title, tmpPath: req.file.path, originalName: req.file.originalname }));
}));

router.get('/mine/:id', wrap(async (req, res) => {
  const b = await svc.get(req.user.userId, req.params.id);
  if (!b) return res.status(404).json({ error: 'Book not found' });
  res.json(b);
}));

router.get('/mine/:id/file', wrap(async (req, res) => {
  const f = await svc.filePath(req.user.userId, req.params.id);
  if (!f) return res.status(404).json({ error: 'Book not found' });
  res.setHeader('Content-Type', FILE_TYPES[f.kind]);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'private, max-age=3600');
  res.setHeader('Content-Disposition', 'inline');
  res.sendFile(f.path, { dotfiles: 'deny' }, (err) => { if (err && !res.headersSent) res.status(404).json({ error: 'File not available' }); });
}));

router.post('/mine/:id/progress', wrap(async (req, res) => {
  const { progress_pct, position } = req.body || {};
  const r = await svc.saveProgress(req.user.userId, req.params.id, Number(progress_pct) || 0, position);
  if (!r.ok) return res.status(404).json({ error: 'Book not found' });
  res.json(r);
}));

router.patch('/mine/:id', wrap(async (req, res) => { res.json(await svc.rename(req.user.userId, req.params.id, req.body?.title)); }));

router.delete('/mine/:id', wrap(async (req, res) => {
  const r = await svc.remove(req.user.userId, req.params.id);
  if (!r.ok) return res.status(404).json({ error: 'Book not found' });
  res.json(r);
}));

module.exports = router;
