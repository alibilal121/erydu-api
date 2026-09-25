require('dotenv').config();
const fs = require('fs');
const path = require('path');
const db = require('./config/database');

(async () => {
  // Find the most recent backup
  const backupDir = './backups';
  const files = fs.readdirSync(backupDir)
    .filter(f => f.startsWith('school-backup-') && f.endsWith('.json'))
    .sort()
    .reverse();

  if (files.length === 0) {
    console.log('  ✗ no backup found in ./backups/');
    process.exit(1);
  }

  const backupPath = path.join(backupDir, files[0]);
  console.log('  Using backup:', backupPath);

  const backup = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
  const lessons = backup.school_lessons || [];
  console.log(`  Lessons in backup: ${lessons.length}`);
  console.log('');

  if (lessons.length === 0) {
    console.log('  ✗ backup has no lessons — aborting');
    process.exit(1);
  }

  // Safety — check how many lessons currently exist
  const [current] = await db.query('SELECT COUNT(*) AS n FROM school_lessons');
  console.log(`  Lessons currently in DB: ${current[0].n}`);
  console.log('');

  // Check which unit_ids in the backup still exist
  const unitIds = [...new Set(lessons.map(l => l.unit_id).filter(Boolean))];
  const [existingUnits] = await db.query(
    'SELECT id FROM school_units WHERE id IN (?)',
    [unitIds]
  );
  const existingSet = new Set(existingUnits.map(u => u.id));
  const matching = lessons.filter(l => existingSet.has(l.unit_id));
  const orphans = lessons.filter(l => !existingSet.has(l.unit_id));

  console.log(`  Lessons whose unit still exists: ${matching.length}`);
  console.log(`  Lessons whose unit is gone:      ${orphans.length}`);
  console.log('');

  if (orphans.length > 0) {
    console.log('  ── Orphaned lessons (unit_id no longer exists) ──');
    orphans.slice(0, 10).forEach(l => console.log('   ', l.id, '| unit:', l.unit_id));
    if (orphans.length > 10) console.log(`    ... and ${orphans.length - 10} more`);
    console.log('');
  }

  if (matching.length === 0) {
    console.log('  ✗ no restorable lessons — aborting');
    process.exit(1);
  }

  // Insert each lesson back
  console.log('  ── Restoring ──');
  let ok = 0, failed = 0;
  for (const l of matching) {
    try {
      // Build INSERT dynamically from the row's columns
      const cols = Object.keys(l);
      const vals = Object.values(l);
      const ph = cols.map(() => '?').join(', ');
      await db.query(
        `INSERT INTO school_lessons (${cols.map(c => '`' + c + '`').join(', ')})
         VALUES (${ph})
         ON DUPLICATE KEY UPDATE updated_at = NOW()`,
        vals
      );
      ok++;
    } catch (e) {
      console.error('   ✗', l.id, '-', e.message);
      failed++;
    }
  }

  console.log('');
  console.log(`  ✓ restored ${ok} lessons, ${failed} failed`);
  console.log('');

  const [final] = await db.query('SELECT COUNT(*) AS n FROM school_lessons');
  console.log(`  Final lesson count: ${final[0].n}`);

  process.exit(0);
})().catch(e => { console.error('FATAL:', e.message); process.exit(1); });
