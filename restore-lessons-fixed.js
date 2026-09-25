require('dotenv').config();
const fs = require('fs');
const path = require('path');
const db = require('./config/database');

(async () => {
  const backupDir = './backups';
  const files = fs.readdirSync(backupDir)
    .filter(f => f.startsWith('school-backup-') && f.endsWith('.json'))
    .sort().reverse();
  const backup = JSON.parse(fs.readFileSync(path.join(backupDir, files[0]), 'utf8'));

  const lessons = backup.school_lessons || [];
  console.log('  Using backup:', files[0]);
  console.log('  Lessons in backup:', lessons.length);
  console.log('');

  // Which lessons are already restored?
  const [existing] = await db.query('SELECT id FROM school_lessons');
  const existingIds = new Set(existing.map(r => r.id));
  const missing = lessons.filter(l => !existingIds.has(l.id));

  console.log('  Already in DB:  ' + existingIds.size);
  console.log('  Still missing:  ' + missing.length);
  console.log('');

  if (missing.length === 0) {
    console.log('  ✓ nothing to restore — all lessons present');
    process.exit(0);
  }

  // Show what we'll restore
  console.log('  ── Missing lessons ──');
  missing.forEach(l => console.log('   ', l.id, '|', l.title_en, '| unit:', l.unit_id));
  console.log('');

  let ok = 0, failed = 0;
  for (const l of missing) {
    try {
      // Deep clone + fix content_json
      const row = { ...l };
      if (row.content_json != null && typeof row.content_json === 'object') {
        row.content_json = JSON.stringify(row.content_json);
      }
      // Same for any other JSON columns
      ['requirement_json', 'payload_json', 'summary_json', 'metadata_json'].forEach(k => {
        if (row[k] != null && typeof row[k] === 'object') row[k] = JSON.stringify(row[k]);
      });

      const cols = Object.keys(row);
      const vals = Object.values(row);
      const ph = cols.map(() => '?').join(', ');

      await db.query(
        `INSERT INTO school_lessons (${cols.map(c => '`' + c + '`').join(', ')})
         VALUES (${ph})`,
        vals
      );
      console.log('   ✓', l.id);
      ok++;
    } catch (e) {
      console.error('   ✗', l.id, '-', e.message);
      failed++;
    }
  }

  console.log('');
  console.log(`  ✓ restored ${ok}, failed ${failed}`);

  const [final] = await db.query('SELECT COUNT(*) AS n FROM school_lessons');
  console.log(`  Total lessons in DB: ${final[0].n}`);

  // Verify content preserved
  console.log('');
  console.log('  ── Verify content_json is real JSON ──');
  const [check] = await db.query(`
    SELECT id, title_en, status, JSON_LENGTH(content_json, '$.blocks') AS num_blocks
    FROM school_lessons
    WHERE content_json IS NOT NULL
    LIMIT 10
  `);
  check.forEach(r => console.log('   ', r.id.padEnd(28), '|', (r.title_en || '').padEnd(22), '|', r.status.padEnd(10), '| blocks:', r.num_blocks));

  process.exit(0);
})().catch(e => { console.error('FATAL:', e.message); process.exit(1); });
