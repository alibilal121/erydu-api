'use strict';
const {preflight} = require('../scripts/check-arabic-a1-import');
const prepared = {course_id:'arabic-foundations', rows:{
  units:[{id:'ara-a1-u01',title:'Greetings'}],
  vocabulary:[{id:'ara-a1-v0001',example_translation_ar:'مرحبًا'}]}};
function database({missing=false, collision=false, occupied=false}={}) {
  const sql = [];
  return {sql, query:async (query, params) => {
    sql.push(query);
    if (query.startsWith('SHOW COLUMNS')) return [[{Field:'id'}, {Field:query.endsWith('units') ? 'title' : missing ? 'word' : 'example_translation_ar'}]];
    if (query.startsWith('SELECT id FROM courses')) return [[{id:'arabic-foundations'}]];
    if (query.includes('IN (?)')) return [collision ? [{id:params[0][0]}] : []];
    return [occupied ? [{id:'existing'}] : []];
  }};
}
test('preflight rejects missing schema and conflicting IDs using read-only SQL', async () => {
  const db = database({missing:true,collision:true});
  const report = await preflight(db,prepared);
  expect(report.import_ready).toBe(false);
  expect(report.missing_columns).toEqual(['vocabulary.example_translation_ar']);
  expect(report.collisions).toHaveLength(2);
  expect(db.sql.every(sql => /^(SELECT|SHOW) /.test(sql))).toBe(true);
});
test('an already populated course is rejected even if proposed IDs are unused', async () => {
  expect((await preflight(database({occupied:true}),prepared)).import_ready).toBe(false);
});
test('successful structural preflight never implies publication approval', async () => {
  const result = await preflight(database(),prepared);
  expect(result.import_ready).toBe(true);
  expect(result.publication_ready).toBe(false);
});
