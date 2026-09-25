const express = require('express');
const router = express.Router();
const svc = require('../services/assignmentService');

// ── Guard: admin only ──────────────────────────────────────────────────
function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ error: 'admin only' });
  next();
}

// ── GET /admin/assignments/by-user/:userId ─────────────────────────────
router.get('/by-user/:userId', adminOnly, async (req, res) => {
  try {
    const rows = await svc.listByUser(parseInt(req.params.userId));
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── GET /admin/assignments/effective/:userId ───────────────────────────
router.get('/effective/:userId', adminOnly, async (req, res) => {
  try {
    const rows = await svc.effectiveContent(parseInt(req.params.userId));
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── GET /admin/assignments/by-content?type=&id= ────────────────────────
router.get('/by-content', adminOnly, async (req, res) => {
  try {
    const { type, id, inherited = '1' } = req.query;
    if (!type || !id) return res.status(400).json({ error: 'type and id required' });
    const rows = await svc.listByContent(type, String(id), { includeInherited: inherited === '1' });
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── GET /admin/assignments/workload ────────────────────────────────────
router.get('/workload', adminOnly, async (req, res) => {
  try {
    const rows = await svc.workloadSummary();
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── GET /admin/assignments/check?user=&type=&id= ───────────────────────
router.get('/check', adminOnly, async (req, res) => {
  try {
    const { user, type, id } = req.query;
    if (!user || !type || !id) return res.status(400).json({ error: 'user, type, id required' });
    const hit = await svc.resolveAccess(parseInt(user), type, String(id));
    res.json({ allowed: !!hit, via: hit });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── GET /admin/assignments/tree-hint?type=&id= ─────────────────────────
// Returns the ancestor chain — useful for UI breadcrumbs
router.get('/tree-hint', adminOnly, async (req, res) => {
  try {
    const { type, id } = req.query;
    if (!type || !id) return res.status(400).json({ error: 'type and id required' });
    const chain = await svc.ancestorsOf(type, String(id));
    res.json(chain);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── POST /admin/assignments ────────────────────────────────────────────
router.post('/', adminOnly, async (req, res) => {
  try {
    const { user_id, content_type, content_id, role, scope, note } = req.body || {};
    if (!user_id || !content_type || !content_id) {
      return res.status(400).json({ error: 'user_id, content_type, content_id required' });
    }
    const row = await svc.assign({
      userId: parseInt(user_id),
      contentType: content_type,
      contentId: String(content_id),
      role: role || 'owner',
      scope: scope || 'descendants',
      assignedBy: req.user.userId,
      note,
    });
    res.status(201).json(row);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ── DELETE /admin/assignments/:id ──────────────────────────────────────
router.delete('/:id', adminOnly, async (req, res) => {
  try {
    const ok = await svc.unassign(parseInt(req.params.id));
    if (!ok) return res.status(404).json({ error: 'assignment not found' });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── DELETE /admin/assignments (by key) ─────────────────────────────────
router.delete('/', adminOnly, async (req, res) => {
  try {
    const { user_id, content_type, content_id } = req.body || {};
    if (!user_id || !content_type || !content_id) {
      return res.status(400).json({ error: 'user_id, content_type, content_id required' });
    }
    const ok = await svc.unassignByKey({
      userId: parseInt(user_id),
      contentType: content_type,
      contentId: String(content_id),
    });
    if (!ok) return res.status(404).json({ error: 'assignment not found' });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;

// ── GET /admin/assignments/browse?type=&parent_id= ─────────────────────
// Returns direct children of a node — used by the UI picker to drill down.
// If parent_id missing, returns roots of that tree.
router.get('/browse', adminOnly, async (req, res) => {
  try {
    const { type, parent_id } = req.query;
    if (!type) return res.status(400).json({ error: 'type required' });
    const db = require('../config/database');
    const svc = require('../services/assignmentService');
    const node = svc.TREE[type];
    if (!node) return res.status(400).json({ error: `unknown type: ${type}` });

    // Label column — prefer Arabic, fall back to English
    const labelCol = ({
      school_stage: 'name_ar', school_grade: 'name_ar', school_branch: 'name_ar',
      school_subject: 'name_ar', school_term: 'name_ar',
      school_unit: 'title_ar', school_lesson: 'title_ar',
      course: 'name', course_unit: 'title', course_lesson: 'title',
      marketplace_book: 'title', marketplace_book_unit: 'title', marketplace_book_lesson: 'title',
    })[type] || 'name';

    let sql, params = [];
    if (parent_id) {
      if (!node.fk) return res.json([]);
      sql = `SELECT id, \`${labelCol}\` AS label FROM \`${node.table}\` WHERE \`${node.fk}\` = ? ORDER BY id ASC LIMIT 500`;
      params = [parent_id];
    } else {
      // Root node — return all (limited)
      sql = `SELECT id, \`${labelCol}\` AS label FROM \`${node.table}\` ORDER BY id ASC LIMIT 500`;
    }
    const [rows] = await db.query(sql, params);
    res.json(rows.map(r => ({ id: String(r.id), label: r.label || String(r.id) })));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── GET /admin/assignments/me ──────────────────────────────────────────
// Any logged-in user can call this — returns their own assignments.
// Used by the teacher-facing My Content page.
router.get('/me', async (req, res) => {
  try {
    const rows = await svc.listByUser(req.user.userId);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── GET /admin/assignments/me/effective ────────────────────────────────
// Expands each assignment into its full subtree — every lesson/unit
// this teacher is allowed to edit.
router.get('/me/effective', async (req, res) => {
  try {
    const rows = await svc.effectiveContent(req.user.userId);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});
