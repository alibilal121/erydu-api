#!/usr/bin/env node
/**
 * Add the English A1 course content to `english-essentials`.
 *
 *   node scripts/seed-english-a1.js --print     offline: validate the data and print the plan (no database)
 *   node scripts/seed-english-a1.js             DRY RUN (default): read the database, print what would change
 *   node scripts/seed-english-a1.js --apply     do it, in one transaction
 *
 * Content: scripts/data/english-a1/ (10 units, 90 lessons = 80 teaching + 10 checkpoints, 600+ words),
 * all hand-written; the engine validates it (every word new once, sentences use only taught words).
 *
 * SAFE BY DESIGN
 *  - It only ever inserts or updates rows whose id starts with "eng-a1-" and removes stale "eng-a1-" rows
 *    (from an earlier run of this same script). It never touches any other course, unit, lesson, exercise,
 *    vocabulary row, progress, XP or user.
 *  - Running it twice gives the same result.
 *  - The course row itself is not changed; it must already exist.
 *
 * DO NOT run with --apply against production without the owner's "go" and a fresh database backup.
 */
const E = require('./data/english-a1/engine');
const UNIT_MODULES = require('./data/english-a1');

const args = new Set(process.argv.slice(2));
const MODE = args.has('--print') ? 'print' : args.has('--apply') ? 'apply' : 'dry-run';
const PREFIX = 'eng-a1-';

function content() {
  const units = E.load(UNIT_MODULES);
  const errors = E.validate(units);
  if (errors.length) throw new Error('English A1 data is invalid:\n  ' + errors.join('\n  '));
  return E.build(units);
}

async function run() {
  const db = require('../config/database');
  const c = content();
  const conn = await db.getConnection();
  const log = (...a) => console.log(...a);
  try {
    const [[course]] = await conn.query('SELECT id, name FROM courses WHERE id = ?', [E.COURSE_ID]);
    if (!course) throw new Error(`Course ${E.COURSE_ID} not found`);

    const [[{ nu }]] = await conn.query('SELECT COUNT(*) AS nu FROM units WHERE course_id = ?', [E.COURSE_ID]);
    const [oldUnits] = await conn.query('SELECT id FROM units WHERE id LIKE ?', [`${PREFIX}%`]);
    const [oldLessons] = await conn.query('SELECT id FROM lessons WHERE id LIKE ?', [`${PREFIX}%`]);
    const [[{ ne }]] = await conn.query('SELECT COUNT(*) AS ne FROM exercises WHERE id LIKE ?', [`${PREFIX}%`]);
    const [oldVocab] = await conn.query('SELECT id FROM vocabulary WHERE id LIKE ?', [`${PREFIX}%`]);

    const newUnitIds = new Set(c.units.map((u) => u.id));
    const newLessonIds = new Set(c.lessons.map((l) => l.id));
    const newVocabIds = new Set(c.vocabulary.map((v) => v.id));
    const staleUnits = oldUnits.map((r) => r.id).filter((id) => !newUnitIds.has(id));
    const staleLessons = oldLessons.map((r) => r.id).filter((id) => !newLessonIds.has(id));
    const staleVocab = oldVocab.map((r) => r.id).filter((id) => !newVocabIds.has(id));

    log(`\n=== English A1 into ${E.COURSE_ID} (${course.name}) — ${MODE.toUpperCase()} ===\n`);
    log(`Course currently has ${nu} unit(s) in total (rows outside "${PREFIX}*" are never touched).`);
    log('INSERT / UPDATE (ids start with "eng-a1-")');
    log(`  vocabulary  ${c.vocabulary.length}   (existing eng-a1 rows: ${oldVocab.length})`);
    log(`  units       ${c.units.length}   (existing: ${oldUnits.length})`);
    log(`  lessons     ${c.lessons.length}   (existing: ${oldLessons.length})`);
    log(`  exercises   ${c.exercises.length}   (existing eng-a1 exercises: ${ne}; replaced wholesale)`);
    log('REMOVE (stale rows from an earlier run of this script only)');
    log(`  units ${staleUnits.length}, lessons ${staleLessons.length}, vocabulary ${staleVocab.length}`);
    log('\nNOT TOUCHED: every other course/unit/lesson/exercise/vocabulary row, learner progress, XP, streaks, users.\n');

    if (MODE !== 'apply') {
      log('Dry run only — nothing was written. Re-run with --apply after the owner says go and a backup exists.');
      return;
    }

    await conn.beginTransaction();
    for (const v of c.vocabulary) {
      await conn.query(
        `INSERT INTO vocabulary (id, course_id, word, translation, pronunciation, part_of_speech,
           example_sentence, example_translation, audio_url, tags, order_number)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE word = VALUES(word), translation = VALUES(translation),
           pronunciation = VALUES(pronunciation), part_of_speech = VALUES(part_of_speech),
           example_sentence = VALUES(example_sentence), example_translation = VALUES(example_translation),
           audio_url = VALUES(audio_url), tags = VALUES(tags), order_number = VALUES(order_number)`,
        [v.id, v.course_id, v.word, v.translation, v.pronunciation, v.part_of_speech, v.example_sentence,
         v.example_translation, v.audio_url, v.tags, v.order_number]);
    }
    for (const u of c.units) {
      await conn.query(
        `INSERT INTO units (id, course_id, title, title_ar, description, description_ar, order_number, vocab_count)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE title = VALUES(title), title_ar = VALUES(title_ar), description = VALUES(description),
           description_ar = VALUES(description_ar), order_number = VALUES(order_number), vocab_count = VALUES(vocab_count)`,
        [u.id, u.course_id, u.title, u.title_ar, u.description, u.description_ar, u.order_number, u.vocab_count]);
    }
    for (const l of c.lessons) {
      await conn.query(
        `INSERT INTO lessons (id, unit_id, title, title_ar, description, description_ar, order_number, type, xp_reward, estimated_time)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE title = VALUES(title), title_ar = VALUES(title_ar), description = VALUES(description),
           description_ar = VALUES(description_ar), order_number = VALUES(order_number), type = VALUES(type),
           xp_reward = VALUES(xp_reward), estimated_time = VALUES(estimated_time)`,
        [l.id, l.unit_id, l.title, l.title_ar, l.description, l.description_ar, l.order_number, l.type, l.xp_reward, l.estimated_time]);
    }
    await conn.query('DELETE FROM exercises WHERE id LIKE ?', [`${PREFIX}%`]);
    for (const e of c.exercises) {
      await conn.query(
        `INSERT INTO exercises (id, lesson_id, type, question, options, correct_answer, audio_url, hint,
           difficulty, xp_reward, order_number, metadata)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [e.id, e.lesson_id, e.type, e.question, e.options ? JSON.stringify(e.options) : null, e.correct_answer,
         e.audio_url, e.hint || null, e.difficulty, e.xp_reward, e.order_number, JSON.stringify(e.metadata)]);
    }
    if (staleLessons.length) await conn.query('DELETE FROM lessons WHERE id IN (?)', [staleLessons]);
    if (staleUnits.length) await conn.query('DELETE FROM units WHERE id IN (?)', [staleUnits]);
    if (staleVocab.length) await conn.query('DELETE FROM vocabulary WHERE id IN (?)', [staleVocab]);
    await conn.commit();
    log('✅ Applied.');
  } catch (e) {
    if (MODE === 'apply') await conn.rollback().catch(() => {});
    throw e;
  } finally {
    conn.release();
  }
}

if (require.main === module) {
  if (MODE === 'print') {
    let c;
    try { c = content(); } catch (e) { console.error('❌ ' + e.message); process.exit(1); }
    const byType = {};
    for (const x of c.exercises) byType[x.type] = (byType[x.type] || 0) + 1;
    console.log(`✅ Data valid: ${c.vocabulary.length} words, ${c.units.length} units, ${c.lessons.length} lessons, ${c.exercises.length} exercises`);
    console.log('   exercise types:', JSON.stringify(byType));
    for (const u of c.units) {
      console.log(`\n${u.id}  ${u.title} / ${u.title_ar}  (${u.vocab_count} words)`);
      for (const l of c.lessons.filter((x) => x.unit_id === u.id)) {
        console.log(`   ${l.id.padEnd(16)} ${l.type.padEnd(10)} ${l.title}  — ${c.byLesson[l.id].length} ex`);
      }
    }
    process.exit(0);
  }
  run().then(() => process.exit(0)).catch((e) => { console.error('❌', e.message); process.exit(1); });
}

module.exports = { content };
