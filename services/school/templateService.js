const db = require('../../config/database');

async function list() {
  const [rows] = await db.query(`
    SELECT id, code, name_ar, name_en, genre, renderer_key, version, is_active, created_at,
           JSON_LENGTH(schema_json, '$.i18n_paths') AS i18n_path_count
    FROM school_template_schemas
    ORDER BY genre, code
  `);
  return rows;
}

async function getById(id) {
  const [rows] = await db.query(`SELECT * FROM school_template_schemas WHERE id = ? LIMIT 1`, [id]);
  if (!rows.length) return null;
  const row = rows[0];
  // Parse JSON fields for easier frontend use
  try { row.schema_json = typeof row.schema_json === 'string' ? JSON.parse(row.schema_json) : row.schema_json; } catch {}
  try { row.scoring_json = typeof row.scoring_json === 'string' ? JSON.parse(row.scoring_json) : row.scoring_json; } catch {}
  return row;
}

async function getByCode(code) {
  const [rows] = await db.query(`SELECT * FROM school_template_schemas WHERE code = ? LIMIT 1`, [code]);
  if (!rows.length) return null;
  const row = rows[0];
  try { row.schema_json = typeof row.schema_json === 'string' ? JSON.parse(row.schema_json) : row.schema_json; } catch {}
  try { row.scoring_json = typeof row.scoring_json === 'string' ? JSON.parse(row.scoring_json) : row.scoring_json; } catch {}
  return row;
}

module.exports = { list, getById, getByCode };
