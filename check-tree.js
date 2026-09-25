require('dotenv').config();
const db = require('./config/database');
const svc = require('./services/school/studentService');

(async () => {
  const grade = 'grade-1';
  const subject = 'sub-arabic';

  console.log('═══ 1. Direct DB count ═══');
  const [direct] = await db.query(`
    SELECT COUNT(*) AS n
    FROM school_lessons l
    JOIN school_units u ON u.id = l.unit_id
    JOIN school_terms t ON t.id = u.term_id
    WHERE t.grade_id = ? AND t.subject_id = ? AND l.status = 'published'
  `, [grade, subject]);
  console.log(`  Lessons in DB for ${grade}/${subject}:`, direct[0].n);
  console.log('');

  console.log('═══ 2. Sample of those lessons ═══');
  const [sample] = await db.query(`
    SELECT l.id, l.title_en, l.status, l.unit_id,
           l.exercise_block_count, l.has_custom_layout
    FROM school_lessons l
    JOIN school_units u ON u.id = l.unit_id
    JOIN school_terms t ON t.id = u.term_id
    WHERE t.grade_id = ? AND t.subject_id = ? AND l.status = 'published'
    LIMIT 5
  `, [grade, subject]);
  sample.forEach(r => console.log('   ', r.id, '|', r.status, '| unit:', r.unit_id));
  console.log('');

  console.log('═══ 3. What subjectTree returns (userId = null) ═══');
  try {
    const tree = await svc.subjectTree(grade, subject, 'en', null);
    const termCount = tree.length;
    const unitCount = tree.reduce((n, t) => n + t.units.length, 0);
    const lessonCount = tree.reduce((n, t) => n + t.units.reduce((m, u) => m + u.lessons.length, 0), 0);
    console.log(`  terms: ${termCount}, units: ${unitCount}, lessons: ${lessonCount}`);
    console.log('');
    if (lessonCount === 0 && direct[0].n > 0) {
      console.log('  ⚠ MISMATCH — the DB has lessons but subjectTree returns 0');
      console.log('  → the JOIN is dropping them. Investigating first term/unit:');
      tree.slice(0, 1).forEach(t => {
        console.log('   term:', t.id, '| name:', t.name);
        console.log('     units:', t.units.length);
      });
    }
  } catch (e) {
    console.log('  ✗ subjectTree threw:', e.message);
    console.log(e.stack);
  }
  console.log('');

  console.log('═══ 4. Does lesson_block_answers table exist? ═══');
  try {
    const [r] = await db.query("SHOW TABLES LIKE 'lesson_block_answers'");
    console.log('  ', r.length > 0 ? '✓ exists' : '✗ MISSING — this breaks subjectTree for logged-in users');
  } catch (e) {
    console.log('  ERR:', e.message);
  }
  console.log('');

  console.log('═══ 5. Test WITH a userId (simulating logged-in student) ═══');
  try {
    const [u] = await db.query('SELECT id FROM users LIMIT 1');
    if (u.length === 0) {
      console.log('  no users to test with');
    } else {
      const testUserId = u[0].id;
      console.log('  Testing with userId:', testUserId);
      const tree2 = await svc.subjectTree(grade, subject, 'en', testUserId);
      const l2 = tree2.reduce((n, t) => n + t.units.reduce((m, u) => m + u.lessons.length, 0), 0);
      console.log('  lessons returned:', l2);
    }
  } catch (e) {
    console.log('  ✗ threw:', e.message);
    console.log(e.stack);
  }

  process.exit(0);
})().catch(e => { console.error('FATAL:', e.message); console.error(e.stack); process.exit(1); });
