const db = require('../../config/database');
const { pickColumns, setClause } = require('../../utils/safeColumns');
const crypto = require('crypto');
const Ajv = require('ajv');
const templateSvc = require('./templateService');

const uuid = () => crypto.randomUUID();
const SL = require('./lang');
const ajv = new Ajv({ allErrors: true, strict: false });

// Common language codes — extend if you add more
const LANGS = ['en', 'ar', 'ku'];

// Detect an i18n value: an object whose keys are all language codes
function isI18nObject(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
  const keys = Object.keys(v);
  return keys.length > 0 && keys.every(k => LANGS.includes(k));
}

// Project a multi-language payload down to a single language
function projectToLang(payload, lang) {
  if (payload === null || typeof payload !== 'object') return payload;
  if (Array.isArray(payload)) return payload.map(x => projectToLang(x, lang));
  if (isI18nObject(payload)) {
    // Requested language, then the other of Arabic/English, then anything that is there.
    for (const l of SL.order(lang)) if (payload[l] != null && payload[l] !== '') return payload[l];
    return null;
  }
  const out = {};
  for (const [k, v] of Object.entries(payload)) out[k] = projectToLang(v, lang);
  return out;
}

// Validate a payload against the template's schema (after projecting to source lang)
function validatePayload(template, payload) {
  const schemaBody = template.schema_json?.schema;
  if (!schemaBody) {
    return { ok: false, errors: [{ message: 'Template has no schema' }] };
  }
  const projected = projectToLang(payload, 'en');
  const validate = ajv.compile(schemaBody);
  const valid = validate(projected);
  return {
    ok: valid,
    errors: valid ? [] : (validate.errors || []),
    projected,
  };
}

// ─────────────────────────────────────────────────────────────
//  CRUD
// ─────────────────────────────────────────────────────────────

async function list(f = {}, lang = 'en') {
  const conds = [], params = [];
  if (f.lessonId)   { conds.push('i.lesson_id = ?');   params.push(f.lessonId); }
  if (f.templateId) { conds.push('i.template_id = ?'); params.push(f.templateId); }
  if (f.status)     { conds.push('i.status = ?');      params.push(f.status); }
  if (f.skillId) {
    conds.push('EXISTS (SELECT 1 FROM school_item_skills is_ WHERE is_.item_id = i.id AND is_.skill_id = ?)');
    params.push(f.skillId);
  }
  const where = conds.length ? 'WHERE ' + conds.join(' AND ') : '';

  const [rows] = await db.query(`
    SELECT i.*,
           t.code AS template_code, t.name_en AS template_name, t.genre,
           (SELECT COUNT(*) FROM school_item_skills is_ WHERE is_.item_id = i.id) AS skill_count
    FROM school_items i
    JOIN school_template_schemas t ON t.id = i.template_id
    ${where}
    ORDER BY i.created_at DESC
    LIMIT 200
  `, params);

  // Project payload to requested language + extract a short preview
  return rows.map(r => {
    let payload = r.payload_json;
    try { payload = typeof payload === 'string' ? JSON.parse(payload) : payload; } catch {}
    const projected = projectToLang(payload, lang);
    let preview = '';
    if (projected?.question) preview = String(projected.question).slice(0, 80);
    else if (projected?.text) preview = String(projected.text).slice(0, 80);
    else if (projected?.prompt) preview = String(projected.prompt).slice(0, 80);
    else if (projected?.title) preview = String(projected.title).slice(0, 80);
    return {
      id: r.id,
      template_id: r.template_id,
      template_code: r.template_code,
      template_name: r.template_name,
      genre: r.genre,
      lesson_id: r.lesson_id,
      code: r.code,
      difficulty: r.difficulty,
      bloom_level: r.bloom_level,
      status: r.status,
      skill_count: r.skill_count,
      payload: r.payload_json,
      preview,
      created_at: r.created_at,
    };
  });
}

async function getById(id, lang = 'en') {
  const [rows] = await db.query(`
    SELECT i.*, t.code AS template_code, t.name_en AS template_name, t.genre, t.schema_json, t.scoring_json
    FROM school_items i
    JOIN school_template_schemas t ON t.id = i.template_id
    WHERE i.id = ? LIMIT 1
  `, [id]);
  if (!rows.length) return null;
  const r = rows[0];
  let payload = r.payload_json;
  try { payload = typeof payload === 'string' ? JSON.parse(payload) : payload; } catch {}
  try { r.schema_json = typeof r.schema_json === 'string' ? JSON.parse(r.schema_json) : r.schema_json; } catch {}
  try { r.scoring_json = typeof r.scoring_json === 'string' ? JSON.parse(r.scoring_json) : r.scoring_json; } catch {}

  // Fetch linked skills
  const [skills] = await db.query(`
    SELECT is_.skill_id, is_.weight, s.code, s.difficulty,
           COALESCE(tt.trans_value, te.trans_value, ${SL.cols('s', 'title', lang)}, s.code) AS title
    FROM school_item_skills is_
    JOIN school_skills s ON s.id = is_.skill_id
    LEFT JOIN translations tt ON tt.trans_key = CONCAT('school.skill.', s.code, '.title') AND tt.lang_code = ?
    LEFT JOIN translations te ON te.trans_key = CONCAT('school.skill.', s.code, '.title') AND te.lang_code = '${SL.fbLang(lang)}'
    WHERE is_.item_id = ?
  `, [lang, id]);

  // Fetch distractors
  const [distractors] = await db.query(`
    SELECT d.*, m.code AS misconception_code, m.description_ar AS misconception_ar, m.description_en AS misconception_en
    FROM school_item_distractors d
    LEFT JOIN school_misconceptions m ON m.id = d.misconception_id
    WHERE d.item_id = ?
    ORDER BY d.option_index
  `, [id]);

  return {
    ...r,
    payload_json: r.payload_json,
    payload_projected: projectToLang(payload, lang),
    skills,
    distractors,
  };
}

async function create(d) {
  const id = d.id || uuid();

  // Load template + validate
  const template = await templateSvc.getById(d.template_id);
  if (!template) throw new Error(`Template not found: ${d.template_id}`);

  const validation = validatePayload(template, d.payload_json);
  if (!validation.ok) {
    const msg = validation.errors.map(e => `${e.instancePath || '/'} ${e.message}`).join('; ');
    throw new Error('Payload invalid: ' + msg);
  }

  await db.query(`
    INSERT INTO school_items
      (id, template_id, lesson_id, code, payload_json, difficulty, bloom_level,
       explanation_ar, hint_ar, status, author_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    id,
    d.template_id,
    d.lesson_id || null,
    d.code || null,
    JSON.stringify(d.payload_json),
    d.difficulty ?? 1.5,
    d.bloom_level || null,
    d.explanation_ar || null,
    d.hint_ar || null,
    d.status || 'draft',
    d.author_id || null,
  ]);

  // Attach skills
  if (Array.isArray(d.skill_ids)) {
    for (const skillId of d.skill_ids) {
      await db.query(
        `INSERT INTO school_item_skills (item_id, skill_id, weight) VALUES (?, ?, 1.0)
         ON DUPLICATE KEY UPDATE weight = weight`,
        [id, skillId]
      );
    }
  }

  return getById(id);
}

async function update(id, d) {
  const existing = await getById(id);
  if (!existing) return null;

  // If payload or template is being changed, re-validate
  const templateId = d.template_id || existing.template_id;
  const payload = d.payload_json || existing.payload_json;
  const template = await templateSvc.getById(templateId);
  if (!template) throw new Error(`Template not found: ${templateId}`);

  const validation = validatePayload(template, payload);
  if (!validation.ok) {
    const msg = validation.errors.map(e => `${e.instancePath || '/'} ${e.message}`).join('; ');
    throw new Error('Payload invalid: ' + msg);
  }

  const cols = await pickColumns('school_items', d, ['skill_ids', 'distractors']);
  if (cols.length) {
    const sets = setClause(cols);
    const vals = cols.map(c => c === 'payload_json' ? JSON.stringify(d[c]) : d[c]);
    await db.query(`UPDATE school_items SET ${sets} WHERE id = ?`, [...vals, id]);
  }

  // Sync skill links if provided
  if (Array.isArray(d.skill_ids)) {
    await db.query(`DELETE FROM school_item_skills WHERE item_id = ?`, [id]);
    for (const skillId of d.skill_ids) {
      await db.query(
        `INSERT INTO school_item_skills (item_id, skill_id, weight) VALUES (?, ?, 1.0)`,
        [id, skillId]
      );
    }
  }

  return getById(id);
}

async function remove(id) {
  const [r] = await db.query(`DELETE FROM school_items WHERE id = ?`, [id]);
  return r.affectedRows > 0;
}

// Validate without saving — for admin "preview" button
async function validateOnly(templateId, payload) {
  const template = await templateSvc.getById(templateId);
  if (!template) throw new Error(`Template not found: ${templateId}`);
  return validatePayload(template, payload);
}

module.exports = {
  list, getById, create, update, remove, validateOnly,
  projectToLang, validatePayload,
};
