const express = require('express');
const router = express.Router();
const auth = require('../../middleware/auth');
const svc = require('../../services/school/schoolService');

router.use(auth);

// Middleware — allow teacher, admin, developer
async function teacherOnly(req, res, next) {
  const db = require('../../config/database');
  const [rows] = await db.query('SELECT role FROM users WHERE id = ? LIMIT 1', [req.user.userId]);
  const role = rows[0]?.role;
  if (!['teacher','admin','developer'].includes(role)) {
    return res.status(403).json({ error: 'teacher access required' });
  }
  req.role = role;
  next();
}

const wrap = (fn) => (req, res) => fn(req, res).catch(e => {
  console.error('[teacher]', e.message);
  res.status(400).json({ error: e.message });
});

router.use(teacherOnly);

router.get('/classes', wrap(async (req, res) => {
  res.json(await svc.myClasses(req.user.userId));
}));

router.get('/classes/:id', wrap(async (req, res) => {
  const c = await svc.getClass(req.params.id);
  if (!c) return res.status(404).json({ error: 'not found' });
  if (c.teacher_id !== req.user.userId && !['admin','developer'].includes(req.role)) {
    return res.status(403).json({ error: 'not your class' });
  }
  const progress = await svc.classProgress(req.params.id);
  res.json({ ...c, progress });
}));

module.exports = router;
