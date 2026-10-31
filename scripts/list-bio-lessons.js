require('dotenv').config();
const db = require('../config/database');

(async () => {
  const [rows] = await db.query(`
    SELECT
      l.id,
      l.unit_id,
      u.title_ar AS unit_title,
      l.code,
      l.title_ar,
      l.summary_ar,
      l.rank_order,
      l.status,
      l.estimated_minutes AS mins,
      l.has_custom_layout AS custom,
      l.exercise_block_count AS ex,
      LENGTH(l.content_json_published) AS bytes,
      JSON_LENGTH(JSON_EXTRACT(l.content_json_published, '$.blocks')) AS blocks,
      CASE
        WHEN l.content_json_published IS NULL THEN 'empty'
        WHEN LENGTH(l.content_json_published) < 2000 THEN 'placeholder'
        WHEN l.has_custom_layout = 1 AND JSON_LENGTH(JSON_EXTRACT(l.content_json_published, '$.blocks')) >= 10 THEN 'FULL'
        ELSE 'basic'
      END AS state
    FROM school_lessons l
    LEFT JOIN school_units u ON u.id = l.unit_id
    WHERE l.unit_id LIKE 'unit-g12-bio-%'
    ORDER BY l.unit_id, l.rank_order
  `);

  const units = {};
  for (const r of rows) {
    if (!units[r.unit_id]) {
      units[r.unit_id] = { title: r.unit_title, total: 0, full: 0, basic: 0, ph: 0, empty: 0 };
    }
    units[r.unit_id].total++;
    if (r.state === 'FULL') units[r.unit_id].full++;
    else if (r.state === 'basic') units[r.unit_id].basic++;
    else if (r.state === 'placeholder') units[r.unit_id].ph++;
    else if (r.state === 'empty') units[r.unit_id].empty++;
  }

  console.log('===========================================================');
  console.log('  BIOLOGY LESSONS - FULL INVENTORY');
  console.log('===========================================================');
  console.log('');
  console.log('STATE KEY:');
  console.log('  [FULL]        has custom HTML+CSS, 10+ blocks  (like 1-1-01 .. 1-1-05)');
  console.log('  [basic]       has content but simple (fewer blocks, no custom layout)');
  console.log('  [placeholder] only the "gayd al-i3dad" callout');
  console.log('  [empty]       no content at all');
  console.log('');
  console.log('-- Summary by unit ----------------------------------------');
  console.log('');
  console.log('  ' + 'Unit'.padEnd(20) + 'Chapter'.padEnd(22) + 'Total'.padStart(6) + 'Full'.padStart(7) + 'Basic'.padStart(7) + 'Placeh'.padStart(8) + 'Empty'.padStart(7));
  console.log('  ' + '-'.repeat(77));
  let totalFull = 0, totalBasic = 0, totalPh = 0, totalEmpty = 0, totalAll = 0;
  for (const [uid, u] of Object.entries(units)) {
    totalFull += u.full;
    totalBasic += u.basic;
    totalPh += u.ph;
    totalEmpty += u.empty;
    totalAll += u.total;
    console.log(
      '  ' + uid.padEnd(20) +
      (u.title || '').padEnd(22) +
      String(u.total).padStart(6) +
      String(u.full).padStart(7) +
      String(u.basic).padStart(7) +
      String(u.ph).padStart(8) +
      String(u.empty).padStart(7)
    );
  }
  console.log('  ' + '-'.repeat(77));
  console.log(
    '  ' + 'TOTAL'.padEnd(42) +
    String(totalAll).padStart(6) +
    String(totalFull).padStart(7) +
    String(totalBasic).padStart(7) +
    String(totalPh).padStart(8) +
    String(totalEmpty).padStart(7)
  );
  console.log('');

  console.log('-- Full lesson list ---------------------------------------');
  console.log('');
  console.log('  #    ' + 'ID'.padEnd(28) + 'Title'.padEnd(42) + 'Pages'.padEnd(12) + 'Min'.padStart(4) + '  Ex  Blk' + '      KB  State');
  console.log('  ' + '-'.repeat(120));

  let lastUnit = null;
  let counter = 0;
  for (const r of rows) {
    if (r.unit_id !== lastUnit) {
      console.log('');
      console.log('  >> ' + r.unit_id + ' - ' + (r.unit_title || '(no title)'));
      console.log('  ' + '-'.repeat(110));
      lastUnit = r.unit_id;
      counter = 0;
    }
    counter++;
    const pages = (r.summary_ar || '').replace('📖', '').trim() || '-';
    const title = (r.title_ar || '').slice(0, 40);
    console.log(
      '  ' + String(counter).padStart(3) + '  ' +
      r.id.padEnd(28) +
      title.padEnd(42) +
      pages.padEnd(12) +
      String(r.mins || 0).padStart(4) + '  ' +
      String(r.ex || 0).padStart(2) + '  ' +
      String(r.blocks || 0).padStart(3) + '  ' +
      String(((r.bytes || 0) / 1024).toFixed(1)).padStart(6) + '  ' +
      '[' + r.state + ']'
    );
  }

  console.log('');
  console.log('===========================================================');
  console.log('  Total: ' + rows.length + ' biology lessons');
  console.log('  [FULL]        ' + totalFull);
  console.log('  [basic]       ' + totalBasic);
  console.log('  [placeholder] ' + totalPh);
  console.log('  [empty]       ' + totalEmpty);
  console.log('===========================================================');
  process.exit(0);
})().catch(e => { console.error('ERR:', e.message); process.exit(1); });
