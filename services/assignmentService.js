const db = require('../config/database');

// ── Content hierarchy — how each node type links to its parent ────────
// To add a new tree (marketplace books, etc), just add rows here.
const TREE = {
  school_stage:       { table: 'school_stages',   parent: null,             fk: null },
  school_grade:       { table: 'school_grades',   parent: 'school_stage',   fk: 'stage_id' },
  school_branch:      { table: 'school_branches', parent: 'school_stage',   fk: 'stage_id' },
  school_subject:     { table: 'school_subjects', parent: 'school_grade',   fk: 'grade_id' },
  school_term:        { table: 'school_terms',    parent: 'school_subject', fk: 'subject_id' },
  school_unit:        { table: 'school_units',    parent: 'school_term',    fk: 'term_id' },
  school_lesson:      { table: 'school_lessons',  parent: 'school_unit',    fk: 'unit_id' },

  course:             { table: 'courses',         parent: null,             fk: null },
  course_unit:        { table: 'units',           parent: 'course',         fk: 'course_id' },
  course_lesson:      { table: 'lessons',         parent: 'course_unit',    fk: 'unit_id' },

  marketplace_book:        { table: 'marketplace_books',        parent: null,                    fk: null },
  marketplace_book_unit:   { table: 'marketplace_book_units',   parent: 'marketplace_book',      fk: 'book_id' },
  marketplace_book_lesson: { table: 'marketplace_book_lessons', parent: 'marketplace_book_unit', fk: 'unit_id' },
};

// ── Ancestors of a node (includes self) ────────────────────────────────
async function ancestorsOf(contentType, contentId) {
  const chain = [];
  let type = contentType;
  let id = contentId;
  const seen = new Set(); // guard against accidental loops
  while (type && id) {
    const key = `${type}:${id}`;
    if (seen.has(key)) break;
    seen.add(key);
    chain.push({ type, id });
    const node = TREE[type];
    if (!node || !node.parent) break;
    try {
      const [[row]] = await db.query(
        `SELECT \`${node.fk}\` AS parent_id FROM \`${node.table}\` WHERE id = ? LIMIT 1`,
        [id]
      );
      if (!row || !row.parent_id) break;
      id = String(row.parent_id);
      type = node.parent;
    } catch (e) {
      console.warn('[assignments] ancestor lookup failed', type, id, e.message);
      break;
    }
  }
  return chain;
}

// ── Direct descendants of a node (not including self) ──────────────────
async function childrenOf(contentType, contentId) {
  const childTypes = Object.entries(TREE)
    .filter(([, n]) => n.parent === contentType)
    .map(([t]) => t);
  const out = [];
  for (const ct of childTypes) {
    const node = TREE[ct];
    try {
      const [rows] = await db.query(
        `SELECT id FROM \`${node.table}\` WHERE \`${node.fk}\` = ?`,
        [contentId]
      );
      for (const r of rows) out.push({ type: ct, id: String(r.id) });
    } catch (e) {
      console.warn('[assignments] child lookup failed', ct, contentId, e.message);
    }
  }
  return out;
}

// ── Full subtree (self + all descendants) ──────────────────────────────
async function descendantsOf(contentType, contentId) {
  const out = [{ type: contentType, id: contentId }];
  const children = await childrenOf(contentType, contentId);
  for (const c of children) {
    const sub = await descendantsOf(c.type, c.id);
    for (const s of sub) out.push(s);
  }
  return out;
}

// ── Create / upsert an assignment ──────────────────────────────────────
async function assign({ userId, contentType, contentId, role = 'owner', scope = 'descendants', assignedBy, note }) {
  if (!TREE[contentType]) throw new Error(`unknown content_type: ${contentType}`);
  await db.query(
    `INSERT INTO content_assignments
       (user_id, content_type, content_id, role, scope, assigned_by, note)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       role = VALUES(role),
       scope = VALUES(scope),
       assigned_by = VALUES(assigned_by),
       note = VALUES(note)`,
    [userId, contentType, contentId, role, scope, assignedBy || null, note || null]
  );
  const [[row]] = await db.query(
    `SELECT * FROM content_assignments WHERE user_id = ? AND content_type = ? AND content_id = ?`,
    [userId, contentType, contentId]
  );
  return row;
}

async function unassign(id) {
  const [r] = await db.query('DELETE FROM content_assignments WHERE id = ?', [id]);
  return r.affectedRows > 0;
}

async function unassignByKey({ userId, contentType, contentId }) {
  const [r] = await db.query(
    'DELETE FROM content_assignments WHERE user_id = ? AND content_type = ? AND content_id = ?',
    [userId, contentType, contentId]
  );
  return r.affectedRows > 0;
}

// ── List everything a user is assigned to ──────────────────────────────
async function listByUser(userId) {
  const [rows] = await db.query(
    `SELECT * FROM content_assignments
     WHERE user_id = ?
     ORDER BY content_type, assigned_at DESC`,
    [userId]
  );
  if (rows.length === 0) return [];

  // Label lookup per type — defensive, one query per type, column
  // mismatch yields null label instead of failing the whole request.
  const LABELS = {
    school_stage:    { table: 'school_stages',    col: 'name_ar' },
    school_grade:    { table: 'school_grades',    col: 'name_ar' },
    school_branch:   { table: 'school_branches',  col: 'name_ar' },
    school_subject:  { table: 'school_subjects',  col: 'name_ar' },
    school_term:     { table: 'school_terms',     col: 'name_ar' },
    school_unit:     { table: 'school_units',     col: 'title_ar' },
    school_lesson:   { table: 'school_lessons',   col: 'title_ar' },
    course:          { table: 'courses',          col: 'name' },
    course_unit:     { table: 'units',            col: 'title' },
    course_lesson:   { table: 'lessons',          col: 'title' },
    marketplace_book:        { table: 'marketplace_books',        col: 'title', alt: 'name' },
    marketplace_book_unit:   { table: 'marketplace_book_units',   col: 'title', alt: 'name' },
    marketplace_book_lesson: { table: 'marketplace_book_lessons', col: 'title', alt: 'name' },
  };

  const byType = {};
  for (const r of rows) {
    (byType[r.content_type] ||= []).push(r.content_id);
  }

  const labelMap = {};
  for (const [type, ids] of Object.entries(byType)) {
    const meta = LABELS[type];
    if (!meta) continue;
    for (const col of [meta.col, meta.alt].filter(Boolean)) {
      try {
        const [ls] = await db.query(
          `SELECT id, \`${col}\` AS label FROM \`${meta.table}\` WHERE id IN (?)`,
          [ids]
        );
        for (const l of ls) {
          if (l.label && !labelMap[`${type}:${l.id}`]) {
            labelMap[`${type}:${l.id}`] = l.label;
          }
        }
        break; // success on this column — stop trying alts
      } catch (e) {
        // try alt column, else skip
        continue;
      }
    }
  }

  for (const r of rows) {
    r.content_label = labelMap[`${r.content_type}:${r.content_id}`] || null;
  }
  return rows;
}

// ── List all users assigned to a content node (incl. ancestors) ────────
async function listByContent(contentType, contentId, { includeInherited = true } = {}) {
  let types = [contentType];
  let ids = [contentId];
  if (includeInherited) {
    const chain = await ancestorsOf(contentType, contentId);
    types = chain.map(c => c.type);
    ids = chain.map(c => c.id);
  }
  const [rows] = await db.query(
    `SELECT ca.*, u.username, u.email, u.role AS user_role
     FROM content_assignments ca
     JOIN users u ON u.id = ca.user_id
     WHERE ca.content_type IN (?) AND ca.content_id IN (?)
     ORDER BY ca.role, u.username`,
    [types, ids]
  );
  return rows;
}

// ── Does a user have access? Returns the winning assignment or null ────
async function resolveAccess(userId, contentType, contentId) {
  const chain = await ancestorsOf(contentType, contentId);
  if (!chain.length) return null;
  const types = chain.map(c => c.type);
  const ids = chain.map(c => c.id);
  const [rows] = await db.query(
    `SELECT * FROM content_assignments
     WHERE user_id = ? AND content_type IN (?) AND content_id IN (?)
     ORDER BY FIELD(role, 'owner', 'editor', 'reviewer', 'viewer'), assigned_at ASC
     LIMIT 1`,
    [userId, types, ids]
  );
  return rows[0] || null;
}

// ── What can this user edit? Expands each assignment to full subtree ───
async function effectiveContent(userId) {
  const rows = await listByUser(userId);
  const out = [];
  for (const r of rows) {
    if (r.scope === 'self') {
      out.push({ type: r.content_type, id: r.content_id, label: r.content_label, role: r.role, via: r });
    } else {
      const sub = await descendantsOf(r.content_type, r.content_id);
      for (const s of sub) {
        out.push({ type: s.type, id: s.id, role: r.role, via: r });
      }
    }
  }
  return out;
}

// ── Workload summary per user ──────────────────────────────────────────
async function workloadSummary() {
  const [rows] = await db.query(
    `SELECT u.id, u.username, u.email, u.role, u.content_role,
            COUNT(ca.id) AS assignment_count,
            SUM(CASE WHEN ca.scope = 'descendants' THEN 1 ELSE 0 END) AS subtree_count
     FROM users u
     LEFT JOIN content_assignments ca ON ca.user_id = u.id
     WHERE u.role IN ('teacher','developer') OR u.content_role != 'none'
     GROUP BY u.id
     ORDER BY assignment_count DESC, u.username`
  );
  return rows;
}

module.exports = {
  TREE,
  ancestorsOf,
  childrenOf,
  descendantsOf,
  assign,
  unassign,
  unassignByKey,
  listByUser,
  listByContent,
  resolveAccess,
  effectiveContent,
  workloadSummary,
};
