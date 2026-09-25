// seed-g1-all-subjects.js
// Creates 1 lesson per unit for EVERY Grade 1 subject (Arabic included).
// Fills each with the starter template and publishes.
// Idempotent — skips units that already have a lesson.

require('dotenv').config();
const db = require('./config/database');

function starterContent(unitTitleEn, unitTitleAr) {
  return {
    version: 1,
    blocks: [
      { id: 'b_h1', type: 'heading', props: { level: 1 },
        content: [{ type: 'text', text: unitTitleEn || 'Lesson' }] },
      { id: 'b_h2', type: 'heading', props: { level: 2 },
        content: [{ type: 'text', text: unitTitleAr || '' }] },
      { id: 'b_intro', type: 'paragraph',
        content: [{ type: 'text', text: 'في هذا الدرس سنتعلّم ' + (unitTitleAr || 'موضوعاً جديداً') + '. اقرأ المقدمة ثم ابدأ التمارين.' }] },
      { id: 'b_tip', type: 'custom.callout',
        props: { kind: 'tip', text: 'خذ وقتك. الفهم أهم من السرعة.' } },
      { id: 'b_div', type: 'divider' },
      { id: 'b_body', type: 'paragraph',
        content: [{ type: 'text', text: 'هنا يكتب المعلّم شرح الدرس بالتفصيل. يمكنك إضافة صور وفيديو وأصوات وتمارين من محرّر الدروس في لوحة التحكم.' }] },
    ],
  };
}

async function run() {
  console.log('═══ Finding all Grade 1 units ═══');

  const [units] = await db.query(`
    SELECT u.id AS unit_id, u.title_en, u.title_ar,
           t.id AS term_id, t.code AS term_code,
           t.grade_id, t.subject_id, s.code AS subject_code
    FROM school_units u
    JOIN school_terms t ON t.id = u.term_id
    JOIN school_subjects s ON s.id = t.subject_id
    WHERE t.grade_id = 'grade-1'
    ORDER BY s.code, t.code, u.rank_order
  `);

  console.log(`  Found ${units.length} units across ${new Set(units.map(u => u.subject_id)).size} subjects`);
  console.log('');

  // Which units already have lessons?
  const [existing] = await db.query(`
    SELECT DISTINCT unit_id FROM school_lessons
    WHERE unit_id IN (?)
  `, [units.map(u => u.unit_id)]);
  const existingUnitIds = new Set(existing.map(r => r.unit_id));

  console.log('═══ Creating + publishing lessons ═══');
  let created = 0, skipped = 0, failed = 0;
  const bySubject = {};

  for (const u of units) {
    if (existingUnitIds.has(u.unit_id)) {
      skipped++;
      continue;
    }

    // lesson-g1-math-1-1-1 style ID
    const unitParts = u.unit_id.split('-');
    const lessonId = 'lesson-' + unitParts.slice(1).join('-') + '-1';

    const titleEn = u.title_en ? `Lesson 1 — ${u.title_en}` : 'Lesson 1';
    const titleAr = u.title_ar ? `الدرس الأول — ${u.title_ar}` : 'الدرس الأول';
    const content = starterContent(u.title_en, u.title_ar);
    const json = JSON.stringify(content);

    try {
      await db.query(`
        INSERT INTO school_lessons
          (id, unit_id, code, title_en, title_ar,
           estimated_minutes, rank_order, status,
           content_json, content_json_published, published_at)
        VALUES (?, ?, 'l1', ?, ?, 15, 1, 'published', ?, ?, NOW())
      `, [lessonId, u.unit_id, titleEn, titleAr, json, json]);

      created++;
      bySubject[u.subject_code] = (bySubject[u.subject_code] || 0) + 1;

      if (created % 10 === 0) {
        console.log(`  ... ${created} created so far`);
      }
    } catch (e) {
      console.error(`  ✗ ${lessonId}  — ${e.message}`);
      failed++;
    }
  }

  console.log('');
  console.log('═══ Summary ═══');
  console.log(`  created + published:  ${created}`);
  console.log(`  skipped (already had): ${skipped}`);
  console.log(`  failed:               ${failed}`);
  console.log('');

  console.log('  ── Created per subject ──');
  Object.entries(bySubject).sort().forEach(([subj, n]) => {
    console.log(`   ${subj.padEnd(12)} ${n}`);
  });
  console.log('');

  // Final state
  const [state] = await db.query(`
    SELECT s.code AS subject_code, l.status, COUNT(*) AS n
    FROM school_lessons l
    JOIN school_units u ON u.id = l.unit_id
    JOIN school_terms t ON t.id = u.term_id
    JOIN school_subjects s ON s.id = t.subject_id
    WHERE t.grade_id = 'grade-1'
    GROUP BY s.code, l.status
    ORDER BY s.code, l.status
  `);
  console.log('  ── Grade 1 lessons by subject + status ──');
  state.forEach(r => console.log(`   ${r.subject_code.padEnd(12)} ${r.status.padEnd(10)} ${r.n}`));

  process.exit(0);
}

run().catch(e => { console.error('FATAL:', e.message); process.exit(1); });
