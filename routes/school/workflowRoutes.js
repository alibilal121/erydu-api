const express = require('express');
const router = express.Router();
const auth = require('../../middleware/auth');
const contentRole = require('../../middleware/contentRole');
const requireContentRole = contentRole.requireContentRole;
const svc = require('../../services/school/workflowService');

router.use(auth);
const wrap = function(fn){ return function(req, res){ fn(req, res).catch(function(e){ console.error('[workflow]', e.message); res.status(400).json({ error: e.message }); }); }; };

router.get('/dashboard', requireContentRole(['author','reviewer','publisher']), wrap(async function(req, res){ res.json(await svc.dashboard()); }));
router.get('/pending',   requireContentRole(['reviewer','publisher']),         wrap(async function(req, res){ res.json(await svc.pendingReview(req.query.lang || 'en')); }));
router.get('/history/:type/:id', requireContentRole(['author','reviewer','publisher']), wrap(async function(req, res){ res.json(await svc.history(req.params.type, req.params.id)); }));

router.post('/:type/:id/submit',  requireContentRole(['author']),   wrap(async function(req, res){ res.json(await svc.transition(req.params.type, req.params.id, 'in_review', req.user.userId, req.body && req.body.comment)); }));
router.post('/:type/:id/approve', requireContentRole(['reviewer']), wrap(async function(req, res){ res.json(await svc.transition(req.params.type, req.params.id, 'approved', req.user.userId, req.body && req.body.comment)); }));
router.post('/:type/:id/reject',  requireContentRole(['reviewer']), wrap(async function(req, res){ res.json(await svc.transition(req.params.type, req.params.id, 'draft', req.user.userId, req.body && req.body.comment)); }));
router.post('/:type/:id/publish', requireContentRole(['publisher']), wrap(async function(req, res){ res.json(await svc.transition(req.params.type, req.params.id, 'published', req.user.userId, req.body && req.body.comment)); }));
router.post('/:type/:id/archive', requireContentRole(['publisher']), wrap(async function(req, res){ res.json(await svc.transition(req.params.type, req.params.id, 'archived', req.user.userId, req.body && req.body.comment)); }));

module.exports = router;
