require('dotenv').config();
const db = require('./config/database');
(async () => {
  try {
    const [c1] = await db.query("SHOW COLUMNS FROM school_lessons LIKE 'exercise_block_count'");
    if (c1.length === 0) {
      await db.query("ALTER TABLE school_lessons ADD COLUMN exercise_block_count INT NOT NULL DEFAULT 0");
      console.log('  ✓ added exercise_block_count');
    } else { console.log('  · exercise_block_count exists'); }

    const [c2] = await db.query("SHOW COLUMNS FROM school_lessons LIKE 'has_custom_layout'");
    if (c2.length === 0) {
      await db.query("ALTER TABLE school_lessons ADD COLUMN has_custom_layout TINYINT(1) NOT NULL DEFAULT 0");
      console.log('  ✓ added has_custom_layout');
    } else { console.log('  · has_custom_layout exists'); }

    const [c3] = await db.query("SHOW COLUMNS FROM school_lessons LIKE 'cta_label_en'");
    if (c3.length === 0) {
      await db.query("ALTER TABLE school_lessons ADD COLUMN cta_label_en VARCHAR(64) NULL");
      console.log('  ✓ added cta_label_en');
    } else { console.log('  · cta_label_en exists'); }

    // Backfill from published content
    const [rows] = await db.query(`
      SELECT id, content_json_published FROM school_lessons
      WHERE content_json_published IS NOT NULL LIMIT 5000
    `);
    console.log('');
    console.log(`  Backfilling ${rows.length} lessons…`);
    const EX = new Set(['custom.trueFalse','custom.matching','custom.quiz','custom.exercise']);
    let updated = 0;
    for (const r of rows) {
      try {
        const j = typeof r.content_json_published === 'string'
          ? JSON.parse(r.content_json_published)
          : r.content_json_published;
        const blocks = Array.isArray(j?.blocks) ? j.blocks : [];
        const ex = blocks.filter(b => EX.has(b.type)).length;
        const hasLayout = j?.layout?.html ? 1 : 0;
        await db.query(
          'UPDATE school_lessons SET exercise_block_count = ?, has_custom_layout = ? WHERE id = ?',
          [ex, hasLayout, r.id]
        );
        updated++;
      } catch (e) { /* skip bad rows */ }
    }
    console.log(`  ✓ backfilled ${updated} lessons`);
  } catch (e) {
    console.log('  ERR:', e.message);
    process.exit(1);
  }
  process.exit(0);
})();
