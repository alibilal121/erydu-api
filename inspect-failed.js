require('dotenv').config();
const fs = require('fs');
const path = require('path');
const db = require('./config/database');

(async () => {
  // ── 1. Show the CHECK constraint on the table ──
  console.log('═══ Constraint on school_lessons.content_json ═══');
  const [constraints] = await db.query(`
    SELECT CONSTRAINT_NAME, CHECK_CLAUSE
    FROM information_schema.CHECK_CONSTRAINTS
    WHERE CONSTRAINT_SCHEMA = DATABASE()
      AND TABLE_NAME = 'school_lessons'
  `);
  if (constraints.length === 0) console.log('  (no explicit constraint found)');
  constraints.forEach(c => {
    console.log('  ' + c.CONSTRAINT_NAME + ':');
    console.log('    ' + c.CHECK_CLAUSE);
  });
  console.log('');

  // ── 2. Look at the two failed lessons in the backup ──
  const backupDir = './backups';
  const files = fs.readdirSync(backupDir)
    .filter(f => f.startsWith('school-backup-') && f.endsWith('.json'))
    .sort().reverse();
  const backup = JSON.parse(fs.readFileSync(path.join(backupDir, files[0]), 'utf8'));

  const failedIds = ['dqdc', 'lesson-g1-math-1-1-1'];
  console.log('═══ The two failed lessons in backup ═══');
  for (const id of failedIds) {
    const l = (backup.school_lessons || []).find(x => x.id === id);
    if (!l) { console.log(`  ${id}: not found in backup`); continue; }
    console.log('');
    console.log('  ── ' + id + ' ──');
    console.log('    unit_id:      ' + l.unit_id);
    console.log('    title_en:     ' + (l.title_en || '(null)'));
    console.log('    status:       ' + l.status);
    console.log('    content_json (raw):');
    console.log('      ' + (l.content_json || '(null)'));
    // Try to parse
    try {
      const parsed = typeof l.content_json === 'string'
        ? JSON.parse(l.content_json)
        : l.content_json;
      console.log('    parsed:       valid JSON, ' + (parsed.blocks?.length || 0) + ' blocks');
    } catch (e) {
      console.log('    parsed:       ✗ ' + e.message);
    }
  }
  console.log('');

  // ── 3. What does the DB currently accept? ──
  console.log('═══ Current DB state for these 2 lessons ═══');
  const [rows] = await db.query(
    'SELECT id, unit_id, status, LEFT(content_json, 100) AS preview FROM school_lessons WHERE id IN (?, ?)',
    failedIds
  );
  if (rows.length === 0) console.log('  neither exists in DB (as expected)');
  else rows.forEach(r => console.log('  ', r.id, '|', r.status, '| content:', r.preview));

  process.exit(0);
})().catch(e => { console.error('FATAL:', e.message); process.exit(1); });
