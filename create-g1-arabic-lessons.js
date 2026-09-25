// create-g1-arabic-lessons.js
// Creates 1 lesson per unit for Grade 1 · Arabic (both terms).
// Idempotent — safe to re-run, skips units that already have a lesson.

require('dotenv').config();
const db = require('./config/database');

// Short codes for readable IDs: unit-g1-arabic-1-1 → lesson-g1-arabic-1-1-1
function shortGrade(gradeId) { return gradeId.replace('grade-', 'g'); }

async function run() {
  console.log('═══ Finding Grade 1 · Arabic units ═══');

  const [units] = await db.query(`
    SELECT u.id AS unit_id, u.code AS unit_code, u.title_en, u.title_ar,
           u.rank_order, t.id AS term_id, t.code AS term_code,
           t.grade_id, t.subject_id
    FROM school_units u
    JOIN school_terms t ON t.id = u.term_id
    WHERE t.grade_id = 'grade-1' AND t.subject_id = 'sub-arabic'
    ORDER BY t.code, u.rank_order
  `);

  if (units.length === 0) {
    console.log('  ✗ no units found — check grade/subject IDs');
    process.exit(1);
  }

  console.log(`  Found ${units.length} units across both terms`);
  console.log('');

  // Which units already have lessons?
  const [existing] = await db.query(`
    SELECT DISTINCT unit_id FROM school_lessons
    WHERE unit_id IN (?)
  `, [units.map(u => u.unit_id)]);
  const existingUnitIds = new Set(existing.map(r => r.unit_id));

  console.log('═══ Creating lessons ═══');
  let created = 0, skipped = 0, failed = 0;

  for (const u of units) {
    if (existingUnitIds.has(u.unit_id)) {
      console.log(`  · skip (already has lesson): ${u.unit_id} — ${u.title_en}`);
      skipped++;
      continue;
    }

    // Build a friendly ID: lesson-g1-arabic-{term}-{unit}-1
    const unitParts = u.unit_id.split('-');           // unit-g1-arabic-1-1
    const lessonId = 'lesson-' + unitParts.slice(1).join('-') + '-1';  // lesson-g1-arabic-1-1-1

    const titleEn = u.title_en ? `Lesson 1 — ${u.title_en}` : 'Lesson 1';
    const titleAr = u.title_ar ? `الدرس الأول — ${u.title_ar}` : 'الدرس الأول';

    try {
      await db.query(`
        INSERT INTO school_lessons
          (id, unit_id, code, title_en, title_ar, estimated_minutes, rank_order, status)
        VALUES (?, ?, 'l1', ?, ?, 15, 1, 'draft')
      `, [lessonId, u.unit_id, titleEn, titleAr]);
      console.log(`  ✓ ${lessonId}  ←  ${u.title_en}`);
      created++;
    } catch (e) {
      console.error(`  ✗ ${lessonId}  — ${e.message}`);
      failed++;
    }
  }

  console.log('');
  console.log('═══ Summary ═══');
  console.log(`  created:  ${created}`);
  console.log(`  skipped:  ${skipped}`);
  console.log(`  failed:   ${failed}`);
  console.log('');

  // Show what we now have
  const [counts] = await db.query(`
    SELECT t.code AS term, COUNT(l.id) AS lessons
    FROM school_terms t
    LEFT JOIN school_units u ON u.term_id = t.id
    LEFT JOIN school_lessons l ON l.unit_id = u.id
    WHERE t.grade_id = 'grade-1' AND t.subject_id = 'sub-arabic'
    GROUP BY t.id, t.code
    ORDER BY t.code
  `);
  console.log('  ── Lessons per term ──');
  counts.forEach(c => console.log(`   ${c.term}: ${c.lessons} lessons`));

  console.log('');
  console.log('  ── Sample URLs ──');
  const [sample] = await db.query(`
    SELECT l.id, l.title_en, l.status, u.title_en AS unit_title
    FROM school_lessons l
    JOIN school_units u ON u.id = l.unit_id
    JOIN school_terms t ON t.id = u.term_id
    WHERE t.grade_id = 'grade-1' AND t.subject_id = 'sub-arabic'
    ORDER BY t.code, u.rank_order
    LIMIT 5
  `);
  sample.forEach(s => {
    console.log(`   ${s.id}`);
    console.log(`      ${s.title_en} (${s.status})`);
    console.log(`      admin:   https://realtime.erydu.com/admin/#/curriculum/lessons/${s.id}/content`);
    console.log(`      student: https://realtime.erydu.com/app/school/lessons/${s.id}`);
  });

  process.exit(0);
}

run().catch(e => { console.error('FATAL:', e.message); console.error(e.stack); process.exit(1); });
