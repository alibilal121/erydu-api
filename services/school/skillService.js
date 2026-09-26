const db = require('../../config/database');
const { pickColumns, setClause } = require('../../utils/safeColumns');
const crypto = require('crypto');
const uuid = () => crypto.randomUUID();

// Same i18n pattern as curriculum: keys = school.skill.<code>.<field>
async function upsertTranslations(code, translations) {
  if (!translations || typeof translations !== 'object') return;
  for (const [field, langs] of Object.entries(translations)) {
    if (!langs || typeof langs !== 'object') continue;
    const key = `school.skill.${code}.${field}`;
    for (const [lang, value] of Object.entries(langs)) {
      if (value === undefined || value === null) continue;
      await db.query(
        `INSERT INTO translations (lang_code, trans_key, trans_value, context)
         VALUES (?, ?, ?, 'school.skill')
         ON DUPLICATE KEY UPDATE trans_value = VALUES(trans_value)`,
        [lang, key, String(value)]
      );
    }
  }
}

async function getById(id) {
  const [rows] = await db.query(
    `SELECT s.*,
            COALESCE(tt.trans_value, te.trans_value, s.code) AS title,
            (SELECT trans_value FROM translations
              WHERE trans_key = CONCAT('school.skill.', s.code, '.description')
                AND lang_code = 'en' LIMIT 1) AS description_en
     FROM school_skills s
     LEFT JOIN translations tt ON tt.trans_key = CONCAT('school.skill.', s.code, '.title')
       AND tt.lang_code = ?
     LEFT JOIN translations te ON te.trans_key = CONCAT('school.skill.', s.code, '.title')
       AND te.lang_code = 'en'
     WHERE s.id = ? LIMIT 1`,
    ['en', id]
  );
  return rows[0] || null;
}

// ─────────────────────────────────────────────────────────────
//  Skill list with filters (grade, subject, deprecated)
// ─────────────────────────────────────────────────────────────
async function list(f = {}, lang = 'en') {
  const conds = [], params = [lang];
  if (f.gradeId)   { conds.push('s.grade_id = ?');   params.push(f.gradeId); }
  if (f.subjectId) { conds.push('s.subject_id = ?'); params.push(f.subjectId); }
  if (f.excludeDeprecated) conds.push('s.deprecated_at IS NULL');
  const where = conds.length ? 'WHERE ' + conds.join(' AND ') : '';

  const [rows] = await db.query(`
    SELECT s.*,
           COALESCE(tt.trans_value, te.trans_value, s.code) AS title,
           (SELECT COUNT(*) FROM school_skill_prerequisites p
             WHERE p.skill_id = s.id) AS prereq_count,
           (SELECT COUNT(*) FROM school_item_skills is_
             WHERE is_.skill_id = s.id) AS item_count
    FROM school_skills s
    LEFT JOIN translations tt ON tt.trans_key = CONCAT('school.skill.', s.code, '.title')
      AND tt.lang_code = ?
    LEFT JOIN translations te ON te.trans_key = CONCAT('school.skill.', s.code, '.title')
      AND te.lang_code = 'en'
    ${where}
    ORDER BY s.created_at DESC
  `, params);
  return rows;
}

// ─────────────────────────────────────────────────────────────
//  Prerequisites
// ─────────────────────────────────────────────────────────────
async function listPrereqs(skillId) {
  const [rows] = await db.query(`
    SELECT p.id, p.prerequisite_id, p.edge_type, p.weight,
           COALESCE(tt.trans_value, te.trans_value, s.code) AS prerequisite_title,
           s.code AS prerequisite_code, s.grade_id, s.subject_id
    FROM school_skill_prerequisites p
    JOIN school_skills s ON s.id = p.prerequisite_id
    LEFT JOIN translations tt ON tt.trans_key = CONCAT('school.skill.', s.code, '.title')
      AND tt.lang_code = 'en'
    LEFT JOIN translations te ON te.trans_key = CONCAT('school.skill.', s.code, '.title')
      AND te.lang_code = 'en'
    WHERE p.skill_id = ?
    ORDER BY p.created_at ASC
  `, [skillId]);
  return rows;
}

async function addPrereq(skillId, prerequisiteId, edgeType = 'requires', weight = 1.0) {
  if (skillId === prerequisiteId) {
    throw new Error('A skill cannot require itself');
  }
  const id = uuid();
  await db.query(
    `INSERT INTO school_skill_prerequisites (id, skill_id, prerequisite_id, edge_type, weight)
     VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE weight = VALUES(weight)`,
    [id, skillId, prerequisiteId, edgeType, weight]
  );
  // Return the edge
  const [rows] = await db.query(
    `SELECT * FROM school_skill_prerequisites WHERE skill_id = ? AND prerequisite_id = ? AND edge_type = ?`,
    [skillId, prerequisiteId, edgeType]
  );
  return rows[0];
}

async function removePrereq(edgeId) {
  const [r] = await db.query(`DELETE FROM school_skill_prerequisites WHERE id = ?`, [edgeId]);
  return r.affectedRows > 0;
}

// ─────────────────────────────────────────────────────────────
//  Fetch full prerequisite tree (recursive, capped at 5 levels)
// ─────────────────────────────────────────────────────────────
async function getPrereqTree(skillId, maxDepth = 5) {
  const visited = new Set();
  const nodes = [], edges = [];

  async function walk(id, depth) {
    if (depth > maxDepth || visited.has(id)) return;
    visited.add(id);
    const skill = await getById(id);
    if (skill) nodes.push({ ...skill, depth });

    const prereqs = await listPrereqs(id);
    for (const p of prereqs) {
      edges.push({
        from: p.prerequisite_id,
        to: id,
        edge_type: p.edge_type,
        weight: p.weight,
      });
      await walk(p.prerequisite_id, depth + 1);
    }
  }

  await walk(skillId, 0);
  return { nodes, edges, root: skillId };
}

// ─────────────────────────────────────────────────────────────
//  CRUD
// ─────────────────────────────────────────────────────────────
async function create(d) {
  const id = d.id || uuid();
  await db.query(
    `INSERT INTO school_skills
       (id, code, grade_id, subject_id, difficulty, bloom_level, decay_days)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      id, d.code, d.grade_id || null, d.subject_id || null,
      d.difficulty ?? 2, d.bloom_level || null, d.decay_days ?? 90,
    ]
  );
  await upsertTranslations(d.code, d.translations);
  return getById(id);
}

async function update(id, d) {
  const cols = await pickColumns('school_skills', d, ['translations']);
  if (cols.length) {
    const sets = setClause(cols);
    const vals = cols.map(c => d[c]);
    await db.query(`UPDATE school_skills SET ${sets} WHERE id = ?`, [...vals, id]);
  }
  const row = await getById(id);
  if (row && d.translations) await upsertTranslations(row.code, d.translations);
  return row;
}

async function remove(id) {
  const [r] = await db.query(`DELETE FROM school_skills WHERE id = ?`, [id]);
  return r.affectedRows > 0;
}

module.exports = {
  list, getById, create, update, remove,
  listPrereqs, addPrereq, removePrereq, getPrereqTree,
};
