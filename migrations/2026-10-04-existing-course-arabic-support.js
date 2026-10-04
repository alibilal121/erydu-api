#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');
const { planArabicSupport } = require('../services/learning/arabicSupportPatch');

async function main() {
  const args = process.argv.slice(2);
  if (args.some(a => !['--check', '--apply'].includes(a)) || args.includes('--check') && args.includes('--apply')) {
    throw new Error('Use --check (read-only) or --apply (owner-authorized deployment)');
  }
  const root = path.resolve(__dirname, '../docs/agents/reports/school-lesson-author/EXISTING-COURSE-ARABIC-SUPPORT');
  const patches = ['english-essentials', 'chinese-basics'].map(c => JSON.parse(fs.readFileSync(path.join(root, c + '-arabic-patch.json'), 'utf8')));
  const db = require('../config/database'); // Normal application authentication; never outputs credentials.
  const conn = await db.getConnection();
  const apply = args.includes('--apply');
  const changes = [];
  let backup = null;
  async function read(course) {
    const lock = apply ? ' FOR UPDATE' : '';
    const [exercises] = await conn.query('SELECT e.id,e.type,e.question,e.correct_answer,e.options,e.metadata FROM exercises e JOIN lessons l ON l.id=e.lesson_id JOIN units u ON u.id=l.unit_id WHERE u.course_id=?' + lock, [course]);
    const [vocabulary] = await conn.query('SELECT id,word,translation,translation_ar,example_translation,example_translation_ar FROM vocabulary WHERE course_id=?' + lock, [course]);
    return [exercises, vocabulary];
  }
  try {
    if (!apply) await conn.query('SET TRANSACTION READ ONLY');
    await conn.beginTransaction();
    for (const patch of patches) {
      const [exercises, vocabulary] = await read(patch.course_id);
      changes.push({ course: patch.course_id, source_sha256: patch.source_sha256,
        ...planArabicSupport(patch, exercises, vocabulary) });
    }
    const summary = changes.map(c => ({ course: c.course, exercise_updates: c.exercises.length, vocabulary_updates: c.vocabulary.length }));
    if (!apply) {
      await conn.rollback();
      console.log(JSON.stringify({ status: 'READ_ONLY_PREFLIGHT', changes: summary }));
      return;
    }
    if (changes.some(c => c.exercises.length || c.vocabulary.length)) {
      backup = path.join(process.env.HOME, 'backups', 'english-chinese-arabic-' + new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z'));
      fs.mkdirSync(backup, { recursive: true, mode: 0o700 });
      fs.writeFileSync(path.join(backup, 'arabic-fields-before.json'), JSON.stringify(changes, null, 2), { mode: 0o600 });
      for (const c of changes) {
        for (const e of c.exercises) await conn.query('UPDATE exercises SET metadata=? WHERE id=?', [JSON.stringify(e.after), e.id]);
        for (const v of c.vocabulary) {
          const fields = Object.keys(v.after);
          await conn.query('UPDATE vocabulary SET ' + fields.map(f => f + '=?').join(',') + ' WHERE id=?', [...Object.values(v.after), v.id]);
        }
      }
    }
    for (const patch of patches) {
      const [exercises, vocabulary] = await read(patch.course_id);
      const remaining = planArabicSupport(patch, exercises, vocabulary);
      if (remaining.exercises.length || remaining.vocabulary.length) throw new Error('Readback mismatch: ' + patch.course_id);
    }
    await conn.commit();
    console.log(JSON.stringify({ status: 'COMMITTED', changes: summary, backup, readback: 'passed', independent_review: 'pending' }));
  } catch (e) {
    await conn.rollback();
    console.error(JSON.stringify({ status: 'ROLLED_BACK', error: e.message, backup }));
    process.exitCode = 1;
  } finally {
    conn.release();
    await db.end();
  }
}
if (require.main === module) main().catch(e => { console.error(e.message); process.exitCode = 1; });
