require('dotenv').config();
const db = require('./config/database');

(async () => {
  try {
    // 1. Add content_json_published
    const [c1] = await db.query("SHOW COLUMNS FROM school_lessons LIKE 'content_json_published'");
    if (c1.length === 0) {
      await db.query(`
        ALTER TABLE school_lessons
        ADD COLUMN content_json_published LONGTEXT NULL DEFAULT NULL AFTER content_json
      `);
      console.log('  ✓ added content_json_published');
    } else {
      console.log('  · content_json_published exists');
    }

    // 2. Add published_at
    const [c2] = await db.query("SHOW COLUMNS FROM school_lessons LIKE 'published_at'");
    if (c2.length === 0) {
      await db.query(`
        ALTER TABLE school_lessons
        ADD COLUMN published_at DATETIME NULL DEFAULT NULL AFTER content_json_published
      `);
      console.log('  ✓ added published_at');
    } else {
      console.log('  · published_at exists');
    }

    // 3. One-time backfill — published lessons get their current content copied to the live slot
    const [r] = await db.query(`
      UPDATE school_lessons
         SET content_json_published = content_json,
             published_at = COALESCE(updated_at, NOW())
       WHERE status = 'published'
         AND content_json_published IS NULL
    `);
    console.log(`  ✓ backfilled ${r.affectedRows} published lessons`);

    // 4. Report
    console.log('');
    const [counts] = await db.query(`
      SELECT
        SUM(status = 'draft')     AS draft,
        SUM(status = 'published') AS published,
        SUM(content_json_published IS NOT NULL) AS with_snapshot
      FROM school_lessons
    `);
    console.log('  ── Current state ──');
    console.log('   draft:              ', counts[0].draft);
    console.log('   published:          ', counts[0].published);
    console.log('   with live snapshot: ', counts[0].with_snapshot);

  } catch (e) {
    console.log('  ERR:', e.message);
    process.exit(1);
  }
  process.exit(0);
})();
