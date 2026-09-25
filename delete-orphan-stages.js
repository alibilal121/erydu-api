require('dotenv').config();
const db = require('./config/database');

const ORPHAN_IDS = ['stage-middle', 'stage-secondary'];

(async () => {
  // ── 1. Safety check — abort if any grade references them ──
  const [deps] = await db.query(
    'SELECT COUNT(*) AS n FROM school_grades WHERE stage_id IN (?, ?)',
    ORPHAN_IDS
  );
  if (deps[0].n > 0) {
    console.log('  ✗ ABORT — ' + deps[0].n + ' grades still reference these stages');
    process.exit(1);
  }
  console.log('  ✓ no grades reference the orphan stages — safe to delete');
  console.log('');

  // ── 2. Show what will be deleted ──
  const [before] = await db.query(
    'SELECT id, name_en, rank_order FROM school_stages WHERE id IN (?, ?)',
    ORPHAN_IDS
  );
  console.log('  Will delete:');
  before.forEach(r => console.log('   ', r.id.padEnd(22), '|', r.name_en));
  console.log('');

  // ── 3. Delete ──
  const [r] = await db.query(
    'DELETE FROM school_stages WHERE id IN (?, ?)',
    ORPHAN_IDS
  );
  console.log('  ✓ deleted', r.affectedRows, 'orphan stages');
  console.log('');

  // ── 4. Final verification ──
  const [after] = await db.query('SELECT id, name_en, rank_order FROM school_stages ORDER BY rank_order');
  console.log('  ── Final stages (' + after.length + ') ──');
  after.forEach(r => console.log('   ', r.id.padEnd(22), '|', r.name_en));

  const [counts] = await db.query(`
    SELECT
      (SELECT COUNT(*) FROM school_stages)    AS stages,
      (SELECT COUNT(*) FROM school_grades)    AS grades,
      (SELECT COUNT(*) FROM school_subjects)  AS subjects,
      (SELECT COUNT(*) FROM school_terms)     AS terms,
      (SELECT COUNT(*) FROM school_units)     AS units,
      (SELECT COUNT(*) FROM school_lessons)   AS lessons
  `);
  console.log('');
  console.log('  ── Final counts ──');
  console.log('   ', JSON.stringify(counts[0], null, 2).replace(/\n/g, '\n    '));

  process.exit(0);
})().catch(e => { console.error('FATAL:', e.message); process.exit(1); });
