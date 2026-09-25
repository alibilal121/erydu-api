// Fills all draft Grade 1 Arabic lessons with a starter template
// and publishes them. Idempotent — safe to re-run.

require('dotenv').config();
const db = require('./config/database');

// Starter block content — same shape the editor uses.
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
  console.log('═══ Finding draft Grade 1 · Arabic lessons ═══');

  const [lessons] = await db.query(`
    SELECT l.id, l.title_en, l.title_ar, u.title_en AS unit_en, u.title_ar AS unit_ar
    FROM school_lessons l
    JOIN school_units u ON u.id = l.unit_id
    JOIN school_terms t ON t.id = u.term_id
    WHERE t.grade_id = 'grade-1' AND t.subject_id = 'sub-arabic'
      AND l.status = 'draft'
    ORDER BY t.code, u.rank_order
  `);

  console.log(`  Found ${lessons.length} draft lessons`);
  console.log('');

  let filled = 0, published = 0, failed = 0;

  for (const l of lessons) {
    try {
      const content = starterContent(l.unit_en || l.title_en, l.unit_ar || l.title_ar);
      const json = JSON.stringify(content);

      // Save draft + publish in one UPDATE (matches our CMS model)
      await db.query(`
        UPDATE school_lessons
        SET content_json = ?,
            content_json_published = ?,
            status = 'published',
            published_at = NOW(),
            updated_at = NOW()
        WHERE id = ?
      `, [json, json, l.id]);

      console.log(`  ✓ ${l.id}  →  published with 6 blocks`);
      filled++;
      published++;
    } catch (e) {
      console.error(`  ✗ ${l.id}  — ${e.message}`);
      failed++;
    }
  }

  console.log('');
  console.log('═══ Summary ═══');
  console.log(`  filled + published:  ${filled}`);
  console.log(`  failed:              ${failed}`);
  console.log('');

  // Final state
  const [state] = await db.query(`
    SELECT l.status, COUNT(*) AS n
    FROM school_lessons l
    JOIN school_units u ON u.id = l.unit_id
    JOIN school_terms t ON t.id = u.term_id
    WHERE t.grade_id = 'grade-1' AND t.subject_id = 'sub-arabic'
    GROUP BY l.status
  `);
  console.log('  ── Grade 1 Arabic lessons ──');
  state.forEach(s => console.log(`   ${s.status}: ${s.n}`));

  process.exit(0);
}

run().catch(e => { console.error('FATAL:', e.message); process.exit(1); });
