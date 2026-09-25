require('dotenv').config();
const fs = require('fs');
const db = require('./config/database');

const TABLES = [
  'school_stages', 'school_grades', 'school_subjects',
  'school_terms', 'school_units', 'school_lessons',
  'school_items', 'school_skills', 'school_assessments',
  'lesson_attempts',
];

(async () => {
  const out = {};
  for (const t of TABLES) {
    try {
      const [rows] = await db.query(`SELECT * FROM ${t}`);
      out[t] = rows;
      console.log(`  ${t.padEnd(22)} ${rows.length} rows`);
    } catch (e) {
      console.log(`  ${t.padEnd(22)} ERR: ${e.message}`);
    }
  }
  const path = `./backups/school-backup-${Date.now()}.json`;
  fs.writeFileSync(path, JSON.stringify(out, null, 2));
  const stat = fs.statSync(path);
  console.log('');
  console.log(`  ✓ backup: ${path}  (${(stat.size / 1024).toFixed(1)} KB)`);
  process.exit(0);
})();
