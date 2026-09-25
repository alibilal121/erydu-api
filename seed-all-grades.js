// seed-all-grades.js
// Creates 1 lesson per unit for EVERY grade (1-12), every subject.
// Fills with starter content, publishes. Idempotent.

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
  console.log('═══ Finding all units across all grades ═══');

  const [units] = await db.query(`
    SELECT u.id AS unit_id, u.title_en, u.title_ar,
           t.id AS term_id, t.code AS term_code,
           t.grade_id, t.subject_id, g.code AS grade_code, s.code AS subject_code
    FROM school_units u
    JOIN school_terms t ON t.id = u.term_id
    JOIN school_grades g ON g.id = t.grade_id
    JOIN school_subjects s ON s.id = t.subject_id
    ORDER BY g.rank_order, s.code, t.code, u.rank_order
  `);

  console.log(`  Found ${units.length} units across ${new Set(units.map(u => u.grade_id)).size} grades, ${new Set(units.map(u => u.subject_id)).size} subjects`);
  console.log('');

  const [existing] = await db.query(`
    SELECT DISTINCT unit_id FROM school_lessons WHERE unit_id IN (?)
  `, [units.map(u => u.unit_id)]);
  const existingUnitIds = new Set(existing.map(r => r.unit_id));

  console.log('═══ Creating + publishing ═══');
  let created = 0, skipped = 0, failed = 0;

  for (const u of units) {
    if (existingUnitIds.has(u.unit_id)) { skipped++; continue; }

    const unitParts = u.unit_id.split('-');
    const lessonId = 'lesson-' + unitParts.slice(1).join('-') + '-1';

    const titleEn = u.title_en ? `Lesson 1 — ${u.title_en}` : 'Lesson 1';
    const titleAr = u.title_ar ? `الدرس الأول — ${u.title_ar}` : 'الدرس الأول';
    const json = JSON.stringify(starterContent(u.title_en, u.title_ar));

    try {
      await db.query(`
        INSERT INTO school_lessons
          (id, unit_id, code, title_en, title_ar,
           estimated_minutes, rank_order, status,
           content_json, content_json_published, published_at)
        VALUES (?, ?, 'l1', ?, ?, 15, 1, 'published', ?, ?, NOW())
      `, [lessonId, u.unit_id, titleEn, titleAr, json, json]);
      created++;
      if (created % 100 === 0) console.log(`  ... ${created} created`);
    } catch (e) {
      console.error(`  ✗ ${lessonId}  — ${e.message}`);
      failed++;
    }
  }

  console.log('');
  console.log('═══ Summary ═══');
  console.log(`  created + published: ${created}`);
  console.log(`  skipped:             ${skipped}`);
  console.log(`  failed:              ${failed}`);

  const [counts] = await db.query(`
    SELECT g.code AS grade, COUNT(l.id) AS n
    FROM school_grades g
    LEFT JOIN school_terms t ON t.grade_id = g.id
    LEFT JOIN school_units u ON u.term_id = t.id
    LEFT JOIN school_lessons l ON l.unit_id = u.id AND l.status = 'published'
    GROUP BY g.id, g.code
    ORDER BY g.rank_order
  `);
  console.log('');
  console.log('  ── Published lessons per grade ──');
  counts.forEach(c => console.log(`   ${c.grade.padEnd(6)} ${c.n}`));

  process.exit(0);
}

run().catch(e => { console.error('FATAL:', e.message); process.exit(1); });
