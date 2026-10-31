// seed/school/04_correct_units.js
// Corrects the generic "4 units" from seed 03 with the actual
// Iraqi curriculum structure per subject per grade.

require('dotenv').config();
const db = require('../../config/database');

// ─────────────────────────────────────────────────────────────
// REAL UNIT COUNTS + NAMES PER SUBJECT PER GRADE
// ─────────────────────────────────────────────────────────────

// English for Iraq: 8 units (6 core + 2 revision) — every grade.
const ENGLISH_UNITS = [
  { n: 1, ar: 'الوحدة الأولى', en: 'Unit 1' },
  { n: 2, ar: 'الوحدة الثانية', en: 'Unit 2' },
  { n: 3, ar: 'الوحدة الثالثة', en: 'Unit 3' },
  { n: 4, ar: 'الوحدة الرابعة — مراجعة', en: 'Unit 4 — Revision' },
  { n: 5, ar: 'الوحدة الخامسة', en: 'Unit 5' },
  { n: 6, ar: 'الوحدة السادسة', en: 'Unit 6' },
  { n: 7, ar: 'الوحدة السابعة', en: 'Unit 7' },
  { n: 8, ar: 'الوحدة الثامنة — مراجعة', en: 'Unit 8 — Revision' },
];

// Math chapters per grade (from official books).
const MATH_UNITS_BY_GRADE = {
  'grade-1': [
    { ar: 'الأنماط والأعداد حتى ٢٠', en: 'Patterns & Numbers to 20' },
    { ar: 'مقارنة الأعداد وترتيبها', en: 'Comparing & Ordering Numbers' },
    { ar: 'الجمع والطرح حتى ١٠', en: 'Addition & Subtraction to 10' },
    { ar: 'التصنيف والتمثيل بمخططات الصور', en: 'Classification & Picture Graphs' },
    { ar: 'الجمع حتى ٢٠', en: 'Addition to 20' },
    { ar: 'الطرح حتى ٢٠', en: 'Subtraction to 20' },
    { ar: 'الهندسة والقياس', en: 'Geometry & Measurement' },
  ],
  'grade-2': [
    { ar: 'الأعداد حتى ٩٩٩', en: 'Numbers to 999' },
    { ar: 'الجمع', en: 'Addition' },
    { ar: 'الطرح', en: 'Subtraction' },
    { ar: 'الضرب', en: 'Multiplication' },
    { ar: 'القسمة', en: 'Division' },
    { ar: 'الكسور', en: 'Fractions' },
    { ar: 'الهندسة والقياس', en: 'Geometry & Measurement' },
    { ar: 'الإحصاء والاحتمالات', en: 'Statistics & Probability' },
  ],
  'grade-3': [
    { ar: 'الأعداد حتى ٩٩٩٩', en: 'Numbers to 9999' },
    { ar: 'الجمع والطرح', en: 'Addition & Subtraction' },
    { ar: 'الضرب', en: 'Multiplication' },
    { ar: 'القسمة', en: 'Division' },
    { ar: 'الكسور الاعتيادية', en: 'Common Fractions' },
    { ar: 'القياس', en: 'Measurement' },
    { ar: 'الهندسة', en: 'Geometry' },
    { ar: 'الإحصاء والاحتمالات', en: 'Statistics & Probability' },
  ],
  'grade-4': [
    { ar: 'الأعداد حتى ٩٩٩٩٩٩٩', en: 'Numbers to 9,999,999' },
    { ar: 'الجمع', en: 'Addition' },
    { ar: 'الطرح', en: 'Subtraction' },
    { ar: 'الإحصاء والاحتمالات', en: 'Statistics & Probability' },
    { ar: 'الضرب', en: 'Multiplication' },
    { ar: 'القسمة', en: 'Division' },
    { ar: 'الكسور الاعتيادية', en: 'Common Fractions' },
    { ar: 'الكسور العشرية', en: 'Decimal Fractions' },
    { ar: 'الهندسة', en: 'Geometry' },
    { ar: 'القياس', en: 'Measurement' },
  ],
  'grade-5': [
    { ar: 'الأعداد الكبيرة', en: 'Large Numbers' },
    { ar: 'الجمع والطرح', en: 'Addition & Subtraction' },
    { ar: 'الضرب والقسمة', en: 'Multiplication & Division' },
    { ar: 'الكسور', en: 'Fractions' },
    { ar: 'الأعداد العشرية', en: 'Decimals' },
    { ar: 'النسبة المئوية', en: 'Percentages' },
    { ar: 'الهندسة', en: 'Geometry' },
    { ar: 'القياس', en: 'Measurement' },
    { ar: 'الإحصاء والاحتمالات', en: 'Statistics & Probability' },
  ],
  'grade-6': [
    { ar: 'الأعداد الصحيحة', en: 'Integers' },
    { ar: 'العمليات على الأعداد الصحيحة', en: 'Operations on Integers' },
    { ar: 'الكسور والأعداد العشرية', en: 'Fractions & Decimals' },
    { ar: 'النسبة والتناسب', en: 'Ratio & Proportion' },
    { ar: 'النسبة المئوية', en: 'Percentages' },
    { ar: 'الجبر', en: 'Algebra' },
    { ar: 'الهندسة', en: 'Geometry' },
    { ar: 'القياس', en: 'Measurement' },
    { ar: 'الإحصاء والاحتمالات', en: 'Statistics & Probability' },
  ],
  'grade-7': [
    { ar: 'الأعداد الصحيحة', en: 'Integers' },
    { ar: 'الأعداد النسبية', en: 'Rational Numbers' },
    { ar: 'الجبر والمعادلات', en: 'Algebra & Equations' },
    { ar: 'النسبة والتناسب', en: 'Ratio & Proportion' },
    { ar: 'الهندسة', en: 'Geometry' },
    { ar: 'القياس', en: 'Measurement' },
    { ar: 'الإحصاء والاحتمالات', en: 'Statistics & Probability' },
  ],
  'grade-8': [
    { ar: 'الأعداد الحقيقية', en: 'Real Numbers' },
    { ar: 'الجبر والمتباينات', en: 'Algebra & Inequalities' },
    { ar: 'الدوال الخطية', en: 'Linear Functions' },
    { ar: 'الهندسة والتحويلات', en: 'Geometry & Transformations' },
    { ar: 'نظرية فيثاغورس', en: 'Pythagorean Theorem' },
    { ar: 'القياس', en: 'Measurement' },
    { ar: 'الإحصاء والاحتمالات', en: 'Statistics & Probability' },
  ],
  'grade-9': [
    { ar: 'المعادلات والمتباينات', en: 'Equations & Inequalities' },
    { ar: 'أنظمة المعادلات', en: 'Systems of Equations' },
    { ar: 'كثيرات الحدود', en: 'Polynomials' },
    { ar: 'الدوال التربيعية', en: 'Quadratic Functions' },
    { ar: 'الهندسة التحليلية', en: 'Analytic Geometry' },
    { ar: 'حساب المثلثات', en: 'Trigonometry' },
    { ar: 'الإحصاء والاحتمالات', en: 'Statistics & Probability' },
  ],
  // Preparatory math (grades 10-12)
  'grade-10': [
    { ar: 'المجموعات والدوال', en: 'Sets & Functions' },
    { ar: 'الأعداد المركبة', en: 'Complex Numbers' },
    { ar: 'المتتابعات والمتسلسلات', en: 'Sequences & Series' },
    { ar: 'حساب المثلثات', en: 'Trigonometry' },
    { ar: 'الهندسة التحليلية', en: 'Analytic Geometry' },
    { ar: 'النهايات والاشتقاق', en: 'Limits & Derivatives' },
  ],
  'grade-11': [
    { ar: 'الدوال والمتباينات', en: 'Functions & Inequalities' },
    { ar: 'اللوغاريتمات', en: 'Logarithms' },
    { ar: 'المتتابعات والمتسلسلات', en: 'Sequences & Series' },
    { ar: 'الاحتمالات', en: 'Probability' },
    { ar: 'التفاضل والتكامل', en: 'Calculus' },
    { ar: 'المتجهات', en: 'Vectors' },
  ],
  'grade-12': [
    { ar: 'الاشتقاق', en: 'Differentiation' },
    { ar: 'التكامل', en: 'Integration' },
    { ar: 'المعادلات التفاضلية', en: 'Differential Equations' },
    { ar: 'المتجهات والفضاء', en: 'Vectors & Space' },
    { ar: 'الإحصاء المتقدم', en: 'Advanced Statistics' },
    { ar: 'التحليل الرياضي', en: 'Mathematical Analysis' },
  ],
};

// Science units per grade (primary + intermediate).
const SCIENCE_UNITS_BY_GRADE = {
  'grade-1': [
    { ar: 'العلم ومهاراته', en: 'Science & its Skills' },
    { ar: 'الكائنات الحية', en: 'Living Things' },
    { ar: 'أجزاء النباتات والحيوانات', en: 'Parts of Plants & Animals' },
    { ar: 'أجزاء جسم الإنسان وحواسه', en: 'Human Body & Senses' },
    { ar: 'المادة', en: 'Matter' },
    { ar: 'الحركة والقوة', en: 'Movement & Force' },
  ],
  'grade-2': [
    { ar: 'العلم ومهاراته', en: 'Science & its Skills' },
    { ar: 'الكائنات الحية واحتياجاتها', en: 'Living Things & Needs' },
    { ar: 'النباتات', en: 'Plants' },
    { ar: 'الحيوانات', en: 'Animals' },
    { ar: 'الأرض والفضاء', en: 'Earth & Space' },
    { ar: 'الطاقة', en: 'Energy' },
  ],
  'grade-3': [
    { ar: 'العلم ومهاراته', en: 'Science & its Skills' },
    { ar: 'الخلية والكائنات الحية', en: 'Cells & Living Things' },
    { ar: 'التكاثر والنمو', en: 'Reproduction & Growth' },
    { ar: 'البيئة والموارد', en: 'Environment & Resources' },
    { ar: 'المادة وتغيراتها', en: 'Matter & Changes' },
    { ar: 'القوى والحركة', en: 'Forces & Motion' },
  ],
  'grade-4': [
    { ar: 'الخلية والوراثة', en: 'Cells & Heredity' },
    { ar: 'الأجهزة في جسم الإنسان', en: 'Human Body Systems' },
    { ar: 'النباتات والحيوانات', en: 'Plants & Animals' },
    { ar: 'المادة والطاقة', en: 'Matter & Energy' },
    { ar: 'الأرض والفضاء', en: 'Earth & Space' },
    { ar: 'البيئة والموارد الطبيعية', en: 'Environment & Natural Resources' },
  ],
  'grade-5': [
    { ar: 'التصنيف والتنوع', en: 'Classification & Diversity' },
    { ar: 'جسم الإنسان وصحته', en: 'Human Body & Health' },
    { ar: 'المادة', en: 'Matter' },
    { ar: 'القوة والطاقة', en: 'Force & Energy' },
    { ar: 'الأرض ومواردها', en: 'Earth & Resources' },
    { ar: 'الأرض والكون', en: 'Earth & Universe' },
  ],
  'grade-6': [
    { ar: 'التصنيف والتنوع', en: 'Classification & Diversity' },
    { ar: 'جسم الإنسان وصحته', en: 'Human Body & Health' },
    { ar: 'المادة وتغيراتها', en: 'Matter & Changes' },
    { ar: 'القوة والطاقة', en: 'Force & Energy' },
    { ar: 'الأرض ومواردها', en: 'Earth & Resources' },
    { ar: 'الأرض والكون', en: 'Earth & Universe' },
  ],
};

// Arabic units — 10 units per grade for Intermediate+.
const ARABIC_UNITS = [
  { ar: 'من نعم الله', en: 'From Allah\'s Blessings' },
  { ar: 'طلب العلم', en: 'Seeking Knowledge' },
  { ar: 'من عظمائنا', en: 'From Our Great People' },
  { ar: 'نعم للقراءة', en: 'Yes to Reading' },
  { ar: 'وإنك لعلى خلق عظيم', en: 'And You Are of Great Character' },
  { ar: 'المظاهر الخادعة', en: 'Deceptive Appearances' },
  { ar: 'التسامح والتعايش السلمي', en: 'Tolerance & Peaceful Coexistence' },
  { ar: 'وطننا الحبيب', en: 'Our Beloved Homeland' },
  { ar: 'منزلة المرأة', en: 'The Status of Women' },
  { ar: 'لغتنا رمز وجودنا', en: 'Our Language — Symbol of Our Existence' },
];

// Islamic units — grouped topics.
const ISLAMIC_UNITS = [
  { ar: 'العقيدة', en: 'Creed' },
  { ar: 'الفقه', en: 'Jurisprudence' },
  { ar: 'السيرة النبوية', en: 'Prophetic Biography' },
  { ar: 'السلوك والأخلاق', en: 'Behavior & Ethics' },
  { ar: 'القرآن الكريم', en: 'The Holy Quran' },
  { ar: 'الحديث الشريف', en: 'Prophetic Hadith' },
];

// Social studies units.
const SOCIAL_UNITS = [
  { ar: 'التاريخ', en: 'History' },
  { ar: 'الجغرافيا', en: 'Geography' },
  { ar: 'التربية الوطنية', en: 'Civic Education' },
];

// ─────────────────────────────────────────────────────────────
// APPLY
// ─────────────────────────────────────────────────────────────

// Subject code → units generator
const SUBJECT_UNITS = {
  'english':  () => ENGLISH_UNITS,
  'math':     (gradeId) => MATH_UNITS_BY_GRADE[gradeId] || MATH_UNITS_BY_GRADE['grade-1'],
  'science':  (gradeId) => SCIENCE_UNITS_BY_GRADE[gradeId] || SCIENCE_UNITS_BY_GRADE['grade-1'],
  'arabic':   () => ARABIC_UNITS,
  'islamic':  () => ISLAMIC_UNITS,
  'social':   () => SOCIAL_UNITS,
  // fallback for others
  '_default': () => [
    { ar: 'الوحدة الأولى',   en: 'Unit 1' },
    { ar: 'الوحدة الثانية',  en: 'Unit 2' },
    { ar: 'الوحدة الثالثة',  en: 'Unit 3' },
    { ar: 'الوحدة الرابعة',  en: 'Unit 4' },
  ],
};

async function run() {
  console.log('═══ Reading existing terms ═══');
  const [terms] = await db.query(`
    SELECT t.id, t.grade_id, t.subject_id, t.code, s.code AS subject_code
    FROM school_terms t
    JOIN school_subjects s ON s.id = t.subject_id
    WHERE t.id LIKE 'term-g%-%'
    ORDER BY t.grade_id, t.subject_id, t.code
  `);
  console.log(`  Found ${terms.length} terms to reprocess`);

  let deletedUnits = 0;
  let insertedUnits = 0;
  let errors = 0;

  console.log('');
  console.log('═══ Deleting old generic units + inserting correct ones ═══');

  for (const term of terms) {
    const generator = SUBJECT_UNITS[term.subject_code] || SUBJECT_UNITS['_default'];
    const units = generator(term.grade_id);

    // Delete existing units for this term that don't match the new count
    const [delResult] = await db.query('DELETE FROM school_units WHERE term_id = ?', [term.id]);
    deletedUnits += delResult.affectedRows;

    // Insert the correct units
    const shortGrade = term.grade_id.replace('grade-', 'g');
    for (let i = 0; i < units.length; i++) {
      const u = units[i];
      const unitId = `unit-${shortGrade}-${term.subject_code}-${term.code.replace('term', '')}-${i + 1}`;
      try {
        await db.query(`
          INSERT INTO school_units (id, term_id, code, title_ar, title_en, rank_order)
          VALUES (?, ?, ?, ?, ?, ?)
        `, [unitId, term.id, `u${i + 1}`, u.ar, u.en, i + 1]);
        insertedUnits++;
      } catch (e) {
        console.error('  ✗', unitId, '-', e.message);
        errors++;
      }
    }
  }

  console.log(`  ✓ deleted  ${deletedUnits} old units`);
  console.log(`  ✓ inserted ${insertedUnits} correct units`);
  if (errors > 0) console.log(`  ⚠ ${errors} errors`);

  // ── Summary per subject ──
  console.log('');
  console.log('═══ Unit counts per subject (sample) ═══');
  const [summary] = await db.query(`
    SELECT s.code AS subject_code, g.id AS grade_id, COUNT(u.id) AS n
    FROM school_subjects s
    JOIN school_terms t ON t.subject_id = s.id
    JOIN school_grades g ON g.id = t.grade_id
    LEFT JOIN school_units u ON u.term_id = t.id
    GROUP BY s.code, g.id
    ORDER BY g.id, s.code
    LIMIT 30
  `);
  summary.forEach(r => {
    console.log(`   ${r.grade_id.padEnd(10)} | ${r.subject_code.padEnd(12)} → ${r.n} units total (both terms)`);
  });

  console.log('');
  console.log('═══ Final counts ═══');
  const [counts] = await db.query(`
    SELECT
      (SELECT COUNT(*) FROM school_stages)   AS stages,
      (SELECT COUNT(*) FROM school_grades)   AS grades,
      (SELECT COUNT(*) FROM school_subjects) AS subjects,
      (SELECT COUNT(*) FROM school_terms)    AS terms,
      (SELECT COUNT(*) FROM school_units)    AS units,
      (SELECT COUNT(*) FROM school_lessons)  AS lessons
  `);
  console.log(JSON.stringify(counts[0], null, 2));

  process.exit(0);
}

run().catch(e => { console.error('FATAL:', e.message); console.error(e.stack); process.exit(1); });
