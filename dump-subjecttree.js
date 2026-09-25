require('dotenv').config();
const fs = require('fs');
const db = require('./config/database');

(async () => {
  console.log('═══ 1. Extract subjectTree from the file ═══');
  const src = fs.readFileSync('./services/school/studentService.js', 'utf8');
  const idx = src.indexOf('async function subjectTree');
  if (idx === -1) {
    console.log('  ✗ subjectTree not found');
    process.exit(1);
  }
  // Find the closing brace by counting
  let depth = 0;
  let started = false;
  let end = idx;
  for (let i = idx; i < src.length; i++) {
    if (src[i] === '{') { depth++; started = true; }
    else if (src[i] === '}') {
      depth--;
      if (started && depth === 0) { end = i + 1; break; }
    }
  }
  const fn = src.slice(idx, end);
  console.log(fn);
  console.log('');
  console.log(`  Function length: ${fn.length} chars`);

  // Extract the lessons query specifically
  console.log('');
  console.log('═══ 2. The lessons SELECT query as written ═══');
  const lq = fn.match(/const \[lessons\] = await db\.query\(`([\s\S]*?)`, (\[[^\]]+\])/);
  if (!lq) {
    console.log('  ✗ could not extract lessons query with params');
  } else {
    console.log('  SQL:');
    console.log('  ' + lq[1].split('\n').join('\n  '));
    console.log('  Params: ' + lq[2]);
  }
  console.log('');

  console.log('═══ 3. Try the query manually with hardcoded values ═══');
  try {
    const [rows] = await db.query(`
      SELECT l.id, l.title_en, l.status, l.unit_id, l.rank_order, l.estimated_minutes,
             l.exercise_block_count, l.has_custom_layout
      FROM school_lessons l
      JOIN school_units u ON u.id = l.unit_id
      JOIN school_terms t ON t.id = u.term_id
      WHERE t.grade_id = 'grade-1'
        AND t.subject_id = 'sub-arabic'
        AND l.status = 'published'
      LIMIT 3
    `);
    console.log('  simple query returned:', rows.length, 'rows');
    rows.forEach(r => console.log('   ', r.id));
  } catch (e) {
    console.log('  ✗ SIMPLE QUERY FAILED:', e.message);
  }
  console.log('');

  console.log('═══ 4. Try with the LEFT JOIN translations + JSON_LENGTH ═══');
  try {
    const [rows] = await db.query(`
      SELECT l.id, l.code, l.estimated_minutes, l.rank_order, l.status,
             l.exercise_block_count, l.has_custom_layout,
             COALESCE(tt.trans_value, te.trans_value, l.code) AS title,
             (SELECT COUNT(*) FROM school_items i
                WHERE i.lesson_id = l.id AND i.status = 'published') AS item_count,
             CASE WHEN l.content_json_published IS NULL THEN 0
                  ELSE JSON_LENGTH(l.content_json_published, '$.blocks')
             END AS block_count
      FROM school_lessons l
      JOIN school_units u ON u.id = l.unit_id
      JOIN school_terms t ON t.id = u.term_id
      LEFT JOIN translations tt
        ON tt.trans_key = CONCAT('school.lesson.', l.id, '.title') AND tt.lang_code = ?
      LEFT JOIN translations te
        ON te.trans_key = CONCAT('school.lesson.', l.id, '.title') AND te.lang_code = 'en'
      WHERE t.grade_id = ? AND t.subject_id = ? AND l.status = 'published'
      LIMIT 3
    `, ['en', 'grade-1', 'sub-arabic']);
    console.log('  full query returned:', rows.length, 'rows');
    rows.forEach(r => console.log('   ', r.id, '| blocks:', r.block_count));
  } catch (e) {
    console.log('  ✗ FULL QUERY FAILED:', e.message);
    console.log('  Stack:', e.stack?.split('\n').slice(0, 3).join('\n        '));
  }
  console.log('');

  console.log('═══ 5. Does translations table have lang_code="en" rows for lessons? ═══');
  try {
    const [r] = await db.query(`
      SELECT COUNT(*) AS n FROM translations
      WHERE trans_key LIKE 'school.lesson.%' AND lang_code = 'en'
    `);
    console.log('  lesson translation rows (en):', r[0].n);
  } catch (e) {
    console.log('  ERR:', e.message);
  }

  process.exit(0);
})().catch(e => { console.error('FATAL:', e.message); console.error(e.stack); process.exit(1); });
