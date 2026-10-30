const db = require('../../config/database');
const crypto = require('crypto');
const uuid = () => crypto.randomUUID();

const TRANSITIONS = {
  draft:       ['in_review'],
  in_review:   ['approved', 'draft'],
  approved:    ['published', 'draft'],
  published:   ['archived'],
  archived:    [],
};

const TABLE_FOR = {
  item:       'school_items',
  lesson:     'school_lessons',
  assessment: 'school_assessments',
};

async function transition(entityType, entityId, newStatus, actorUserId, comment) {
  const table = TABLE_FOR[entityType];
  if (!table) throw new Error('Unknown entity type: ' + entityType);
  const [rows] = await db.query('SELECT * FROM ' + table + ' WHERE id = ? LIMIT 1', [entityId]);
  if (!rows.length) throw new Error('Entity not found');
  const currentStatus = rows[0].status || 'draft';
  const allowed = TRANSITIONS[currentStatus] || [];
  if (!allowed.includes(newStatus)) {
    throw new Error('Cannot transition ' + currentStatus + ' -> ' + newStatus + '. Allowed: ' + (allowed.join(', ') || 'none'));
  }
  await db.query('UPDATE ' + table + ' SET status = ? WHERE id = ?', [newStatus, entityId]);
  await db.query(
    'INSERT INTO school_workflow_log (id, entity_type, entity_id, from_status, to_status, actor_user_id, comment) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [uuid(), entityType, entityId, currentStatus, newStatus, actorUserId, comment || null]
  );
  return { entity_type: entityType, entity_id: entityId, from: currentStatus, to: newStatus };
}

async function pendingReview(lang) {
  lang = lang || 'en';
  const [items] = await db.query(
    'SELECT i.id, i.code, i.status, i.updated_at, i.author_id, i.template_id, t.code AS template_code, ' +
    '(SELECT COUNT(*) FROM school_item_skills is_ WHERE is_.item_id = i.id) AS skill_count, ' +
    "(SELECT trans_value FROM translations WHERE trans_key = CONCAT('school.item.', i.code, '.title') AND lang_code = ? LIMIT 1) AS title " +
    'FROM school_items i JOIN school_template_schemas t ON t.id = i.template_id ' +
    "WHERE i.status = 'in_review' ORDER BY i.updated_at ASC",
    [lang]
  );
  const titleColumn = lang === 'ar' ? 'COALESCE(title_ar,title_en,code)' : 'COALESCE(title_en,title_ar,code)';
  const [lessons] = await db.query("SELECT id,code,status,updated_at," + titleColumn + " AS title FROM school_lessons WHERE status='in_review' ORDER BY updated_at ASC");
  const [assessments] = await db.query("SELECT id,code,status,updated_at," + titleColumn + " AS title FROM school_assessments WHERE status='in_review' ORDER BY updated_at ASC");
  return [...items.map(r=>({...r,entity_type:'item'})),...lessons.map(r=>({...r,entity_type:'lesson'})),...assessments.map(r=>({...r,entity_type:'assessment'}))].sort((a,b)=>new Date(a.updated_at)-new Date(b.updated_at));
}

async function history(entityType, entityId) {
  const [rows] = await db.query(
    'SELECT w.*, u.username AS actor_username FROM school_workflow_log w ' +
    'JOIN users u ON u.id = w.actor_user_id ' +
    'WHERE w.entity_type = ? AND w.entity_id = ? ORDER BY w.created_at ASC',
    [entityType, entityId]
  );
  return rows;
}

async function dashboard() {
  const [items] = await db.query('SELECT status, COUNT(*) AS n FROM school_items GROUP BY status');
  const [lessons] = await db.query('SELECT status, COUNT(*) AS n FROM school_lessons GROUP BY status');
  const [assessments] = await db.query('SELECT status, COUNT(*) AS n FROM school_assessments GROUP BY status');
  const counts = function(rows){ return rows.reduce(function(a, r){ a[r.status] = Number(r.n); return a; }, {}); };
  const ci = counts(items), cl = counts(lessons), ca = counts(assessments);
  return {
    items: ci, lessons: cl, assessments: ca,
    pending_total: (ci.in_review || 0) + (cl.in_review || 0) + (ca.in_review || 0),
  };
}

module.exports = { transition: transition, pendingReview: pendingReview, history: history, dashboard: dashboard, TRANSITIONS: TRANSITIONS };
