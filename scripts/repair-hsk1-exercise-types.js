#!/usr/bin/env node
/**
 * One-off repair for HSK1 exercises stored with an empty `type`.
 *
 * The first HSK1 seed wrote the types 'matching' and 'speak', but the exercises.type column only
 * accepts 'match' and 'speaking'. MySQL (non-strict) stored '' instead, so the apps showed those
 * questions as a plain multiple-choice list. This script gives the rows their correct type:
 *   - empty type + correct_answer 'all-pairs'                  -> 'match'
 *   - empty type + question starting with  Say "  ... Chinese  -> 'speaking'
 *
 *   node scripts/repair-hsk1-exercise-types.js            dry run: prints counts, changes nothing
 *   node scripts/repair-hsk1-exercise-types.js --apply    does it, in one transaction
 *
 * Back up the database before --apply. Safe to run twice (the second run finds nothing to change).
 * Only rows of lessons whose id starts with 'hsk1-' are considered.
 */
const APPLY = process.argv.includes('--apply');

const RULES = [
  { to: 'match', where: "type = '' AND correct_answer = 'all-pairs'" },
  { to: 'speaking', where: "type = '' AND question LIKE 'Say %'" },
];

async function main() {
  const db = require('../config/database');
  const conn = await db.getConnection();
  try {
    const [before] = await conn.query("SELECT type, COUNT(*) AS n FROM exercises WHERE lesson_id LIKE 'hsk1-%' GROUP BY type ORDER BY n DESC");
    console.log('HSK1 exercises by type (before):');
    before.forEach((r) => console.log(`  ${JSON.stringify(r.type).padEnd(18)} ${r.n}`));
    let total = 0;
    let matchSum = 0;
    await conn.beginTransaction();
    for (const r of RULES) {
      const [rows] = await conn.query(`SELECT COUNT(*) AS n FROM exercises WHERE lesson_id LIKE 'hsk1-%' AND ${r.where}`);
      console.log(`${APPLY ? 'setting' : 'would set'} '${r.to}': ${rows[0].n} row(s)`);
      matchSum += rows[0].n;
      if (APPLY) {
        const [res] = await conn.query(`UPDATE exercises SET type = ? WHERE lesson_id LIKE 'hsk1-%' AND ${r.where}`, [r.to]);
        total += res.affectedRows;
      }
    }
    const [empty] = await conn.query("SELECT COUNT(*) AS n FROM exercises WHERE lesson_id LIKE 'hsk1-%' AND type = ''");
    const left = [{ n: APPLY ? empty[0].n : empty[0].n - matchSum }]; // rows no rule covers
    if (APPLY) {
      await conn.commit();
      console.log(`Done: ${total} row(s) updated. HSK1 exercises still with an empty type: ${left[0].n}`);
    } else {
      await conn.rollback();
      console.log(`Dry run only: nothing changed. Rows with an empty type that no rule covers: ${left[0].n} (0 expected; anything above 0 needs a look before applying). Re-run with --apply after a backup.`);
    }
  } catch (e) {
    await conn.rollback().catch(() => {});
    console.error('Failed, nothing was changed:', e.message);
    process.exitCode = 1;
  } finally {
    conn.release();
    if (typeof db.end === 'function') await db.end().catch(() => {});
  }
}
main();
