#!/usr/bin/env node
'use strict';
// Read-only preflight. Deliberately has no apply mode or SQL writes.
const fs = require('fs');
const path = require('path');
const {prepare} = require('./prepare-french-a1-rows');
async function preflight(db, prepared) {
  const missingColumns = [], collisions = [], counts = {};
  const [course] = await db.query('SELECT id FROM courses WHERE id=?', [prepared.course_id]);
  if (course.length > 1 || prepared.course_id !== 'french-a1') throw new Error('Unexpected French course state');
  for (const [table, rows] of Object.entries(prepared.rows)) {
    const [columns] = await db.query('SHOW COLUMNS FROM ' + table);
    const available = new Set(columns.map(c => c.Field));
    for (const field of Object.keys(rows[0])) {
      if (!available.has(field)) missingColumns.push(table + '.' + field);
    }
    const ids = rows.map(row => row.id);
    const [existing] = await db.query('SELECT id FROM ' + table + ' WHERE id IN (?)', [ids]);
    collisions.push(...existing.map(row => table + ':' + row.id));
    counts[table] = rows.length;
  }
  const [units] = await db.query('SELECT id FROM units WHERE course_id=?', [prepared.course_id]);
  const [words] = await db.query('SELECT id FROM vocabulary WHERE course_id=?', [prepared.course_id]);
  return {mode:'read-only', course_id:prepared.course_id, counts, missing_columns:missingColumns,
    collisions, existing_units:units.length, existing_vocabulary:words.length,
    import_ready:missingColumns.length === 0 && collisions.length === 0 && units.length === 0 && words.length === 0,
    existing_course:course.length, publication_ready:false, remaining:['native/CEFR/Arabic review','transactional importer and backup',
      'missing-audio learner handling','French scope reconciliation']};
}
if (require.main === module) {
  const [input, modulePath] = process.argv.slice(2);
  if (!input || !modulePath) throw new Error('Usage: node check-french-a1-import.js INPUT.json DB_MODULE');
  const prepared = prepare(JSON.parse(fs.readFileSync(input, 'utf8')));
  const db = require(path.resolve(modulePath));
  preflight(db, prepared).then(report => {
    console.log(JSON.stringify(report)); process.exitCode = report.import_ready ? 0 : 2;
  }).catch(error => {
    console.error('Preflight failed:', error.code || 'validation error'); process.exitCode = 1;
  }).finally(() => db.end());
}
module.exports = {preflight};
