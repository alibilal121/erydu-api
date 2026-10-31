const { parse } = require('csv-parse/sync');
const db = require('../../config/database');
const crypto = require('crypto');
const uuid = () => crypto.randomUUID();

// Expected CSV columns:
//   code, title_en, title_ar, title_ku, grade_id, subject_id,
//   difficulty, bloom_level, prereqs
//
// prereqs = comma-separated list of skill codes (they must already exist
//            OR appear earlier in the same CSV)

function parseBool(v) { return v === 'true' || v === '1' || v === true; }
function normalizeDifficulty(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 2;
  return Math.max(1, Math.min(5, Math.round(n)));
}

async function parseAndPreview(csvText) {
  let rows;
  try {
    rows = parse(csvText, {
      columns: true, skip_empty_lines: true, trim: true, relax_column_count: true,
    });
  } catch (e) {
    throw new Error('CSV parse failed: ' + e.message);
  }

  const results = [];
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowNum = i + 2;
    const r = { row: rowNum, code: row.code, ok: false, errors: [] };

    if (!row.code)          r.errors.push('code required');
    else if (!row.title_en && !row.title_ar) r.errors.push('title_en or title_ar required');

    // Warn if prereqs reference future rows (may not resolve)
    if (row.prereqs) {
      const codes = row.prereqs.split(',').map(s => s.trim()).filter(Boolean);
      if (codes.length > 0) r.prereq_codes = codes;
    }

    r.ok = r.errors.length === 0;
    results.push(r);
  }

  // Look up existing skill codes for resolution check
  const [existing] = await db.query('SELECT id, code FROM school_skills');
  const existingCodes = new Set(existing.map(e => e.code));
  const csvCodes = new Set(rows.map(r => r.code).filter(Boolean));

  // Flag prereqs that can't be resolved at all
  for (const r of results) {
    if (!r.prereq_codes) continue;
    for (const pc of r.prereq_codes) {
      if (!existingCodes.has(pc) && !csvCodes.has(pc)) {
        r.errors.push('unknown prerequisite: ' + pc);
        r.ok = false;
      }
    }
  }

  return {
    total: results.length,
    valid: results.filter(r => r.ok).length,
    invalid: results.filter(r => !r.ok).length,
    rows: results,
  };
}

async function commitImport(csvText, authorId) {
  let rows;
  try {
    rows = parse(csvText, { columns: true, skip_empty_lines: true, trim: true, relax_column_count: true });
  } catch (e) {
    throw new Error('CSV parse failed: ' + e.message);
  }

  // Two passes: create skills, then wire prerequisites
  const created = {};   // code → skill_id
  let created_count = 0, skipped = 0, failed = 0;
  const results = [];

  // Pass 1: create skills
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowNum = i + 2;
    try {
      if (!row.code) throw new Error('code required');

      const [existing] = await db.query('SELECT id FROM school_skills WHERE code = ?', [row.code]);
      if (existing.length) {
        created[row.code] = existing[0].id;
        skipped++;
        results.push({ row: rowNum, code: row.code, ok: true, skipped: true });
        continue;
      }

      const id = uuid();
      await db.query(
        'INSERT INTO school_skills (id, code, grade_id, subject_id, difficulty, bloom_level, decay_days) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [id, row.code, row.grade_id || null, row.subject_id || null,
         normalizeDifficulty(row.difficulty), row.bloom_level || null, 90]
      );
      created[row.code] = id;
      created_count++;

      // Write translations
      const title_en = row.title_en || row.title_ar || row.code;
      const title_ar = row.title_ar || row.title_en || row.code;
      const title_ku = row.title_ku || row.title_en || row.code;
      for (const [lang, val] of [['en', title_en], ['ar', title_ar], ['ku', title_ku]]) {
        await db.query(
          "INSERT INTO translations (lang_code, trans_key, trans_value, context) VALUES (?, ?, ?, 'school.skill') " +
          "ON DUPLICATE KEY UPDATE trans_value = VALUES(trans_value)",
          [lang, 'school.skill.' + row.code + '.title', val]
        );
      }

      results.push({ row: rowNum, code: row.code, ok: true, id });
    } catch (e) {
      failed++;
      results.push({ row: rowNum, code: row.code, ok: false, error: e.message });
    }
  }

  // Pass 2: prerequisites
  let edges_created = 0;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (!row.prereqs || !created[row.code]) continue;
    const codes = row.prereqs.split(',').map(s => s.trim()).filter(Boolean);
    for (const pc of codes) {
      const prereqId = created[pc];
      if (!prereqId) continue;
      try {
        await db.query(
          'INSERT INTO school_skill_prerequisites (id, skill_id, prerequisite_id, edge_type, weight) ' +
          'VALUES (?, ?, ?, "requires", 1.0) ' +
          'ON DUPLICATE KEY UPDATE weight = weight',
          [uuid(), created[row.code], prereqId]
        );
        edges_created++;
      } catch (e) { /* ignore dup */ }
    }
  }

  return { total: rows.length, created: created_count, skipped, failed, edges_created, results };
}

module.exports = { parseAndPreview, commitImport };
