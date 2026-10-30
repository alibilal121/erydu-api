require('dotenv').config();
const db = require('../config/database');

const PLACEHOLDER = JSON.stringify({
  version: 1,
  blocks: [{
    id: 'placeholder',
    type: 'custom.callout',
    props: {
      kind: 'info',
      text: '📖 هذا الدرس قيد الإعداد. المحتوى قادم قريباً.'
    }
  }],
  layout: {
    html: '<div class="bio-placeholder"><div data-block="placeholder"></div></div>',
    css: '.lesson-custom-scope .bio-placeholder{padding:1.5rem;max-width:52rem;margin:2rem auto;}'
  },
  i18n: {
    ar: {
      blocks: [{
        id: 'placeholder',
        type: 'custom.callout',
        props: {
          kind: 'info',
          text: '📖 هذا الدرس قيد الإعداد. المحتوى قادم قريباً.'
        }
      }],
      layout: {
        html: '<div class="bio-placeholder"><div data-block="placeholder"></div></div>',
        css: '.lesson-custom-scope .bio-placeholder{padding:1.5rem;max-width:52rem;margin:2rem auto;}'
      }
    }
  }
});

(async () => {
  const [rows] = await db.query(
    "SELECT id FROM school_lessons WHERE unit_id LIKE 'unit-g12-bio-%'"
  );
  console.log(`Found ${rows.length} biology lessons`);

  let n = 0;
  for (const r of rows) {
    await db.query(
      `UPDATE school_lessons
       SET content_json = ?,
           content_json_published = ?,
           status = 'published',
           has_custom_layout = 1,
           exercise_block_count = 0
       WHERE id = ?`,
      [PLACEHOLDER, PLACEHOLDER, r.id]
    );
    n++;
  }
  console.log(`✓ Published ${n} biology lessons as placeholders`);

  const [check] = await db.query(
    `SELECT COUNT(*) AS n FROM school_lessons
     WHERE unit_id LIKE 'unit-g12-bio-%'
       AND content_json_published IS NOT NULL`
  );
  console.log(`✓ Verified: ${check[0].n} lessons now visible`);
  process.exit(0);
})().catch(e => { console.error('✗ FAILED:', e.message); process.exit(1); });
