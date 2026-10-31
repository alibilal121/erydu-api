// seed/school/04_iraq_biology_g12.js
// Iraq Grade 12 Biology — Arabic only. Follows chemistry pattern.
// Book: علم الأحياء — السادس الإعدادي العلمي (2025) · الطبعة 12
// Re-runnable: uses ON DUPLICATE KEY UPDATE.

require('dotenv').config();
const db = require('../../config/database');

// ── UNITS = book chapters ─────────────────────────────────────
const UNITS = [
  { id: 'unit-g12-bio-1-1', term_id: 'term-grade-12-biology-t1', code: 'ch1', title_ar: 'الخلية',            rank_order: 1 },
  { id: 'unit-g12-bio-1-2', term_id: 'term-grade-12-biology-t1', code: 'ch2', title_ar: 'الأنسجة',           rank_order: 2 },
  { id: 'unit-g12-bio-1-3', term_id: 'term-grade-12-biology-t1', code: 'ch3', title_ar: 'التكاثر',           rank_order: 3 },
  { id: 'unit-g12-bio-2-1', term_id: 'term-grade-12-biology-t2', code: 'ch4', title_ar: 'التكوين الجيني',    rank_order: 1 },
  { id: 'unit-g12-bio-2-2', term_id: 'term-grade-12-biology-t2', code: 'ch5', title_ar: 'الوراثة',           rank_order: 2 },
];

// ── LESSONS ───────────────────────────────────────────────────
// [id, unit_id, code, title_ar, page, rank_order, minutes]
const LESSONS = [
  // ── Chapter 1 — الخلية (ص 5–47) ────────────────────────
  ['lesson-g12-bio-1-1-01','unit-g12-bio-1-1','ch1-01','مقدمة في علم الخلية',                        '5 – 8',   1, 35],
  ['lesson-g12-bio-1-1-02','unit-g12-bio-1-1','ch1-02','مراحل تطور علم الخلية',                      '7 – 8',   2, 30],
  ['lesson-g12-bio-1-1-03','unit-g12-bio-1-1','ch1-03','نظرية الخلية',                               '9',       3, 25],
  ['lesson-g12-bio-1-1-04','unit-g12-bio-1-1','ch1-04','حجم الخلية',                                 '9 – 10',  4, 25],
  ['lesson-g12-bio-1-1-05','unit-g12-bio-1-1','ch1-05','الخلية بدائية النواة',                       '11 – 12', 5, 35],
  ['lesson-g12-bio-1-1-06','unit-g12-bio-1-1','ch1-06','الخلية حقيقية النواة',                       '12 – 13', 6, 30],
  ['lesson-g12-bio-1-1-07','unit-g12-bio-1-1','ch1-07','السايتوبلازم',                                '15',      7, 25],
  ['lesson-g12-bio-1-1-08','unit-g12-bio-1-1','ch1-08','الشبكة البلازمية الداخلية',                  '15 – 16', 8, 35],
  ['lesson-g12-bio-1-1-09','unit-g12-bio-1-1','ch1-09','البلاستيدات',                                '18',      9, 35],
  ['lesson-g12-bio-1-1-10','unit-g12-bio-1-1','ch1-10','الجسيمات الحالة',                            '19',     10, 30],
  ['lesson-g12-bio-1-1-11','unit-g12-bio-1-1','ch1-11','هيكل الخلية',                                '20',     11, 30],
  ['lesson-g12-bio-1-1-12','unit-g12-bio-1-1','ch1-12','الجسيمات المركزية',                          '20',     12, 25],
  ['lesson-g12-bio-1-1-13','unit-g12-bio-1-1','ch1-13','الفجوات الخلوية',                            '22',     13, 25],
  ['lesson-g12-bio-1-1-14','unit-g12-bio-1-1','ch1-14','المحتويات غير الحية في الخلية',              '22',     14, 25],
  ['lesson-g12-bio-1-1-15','unit-g12-bio-1-1','ch1-15','النواة',                                     '22 – 24',15, 35],
  ['lesson-g12-bio-1-1-16','unit-g12-bio-1-1','ch1-16','مقارنة بين الخلية النباتية والحيوانية',      '25',     16, 30],
  ['lesson-g12-bio-1-1-17','unit-g12-bio-1-1','ch1-17','الانتشار',                                   '26',     17, 30],
  ['lesson-g12-bio-1-1-18','unit-g12-bio-1-1','ch1-18','النفاذية والتناضح',                          '27 – 28',18, 40],
  ['lesson-g12-bio-1-1-19','unit-g12-bio-1-1','ch1-19','النقل الفعال والبلعمة والشرب الخلوي',        '29 – 30',19, 40],
  ['lesson-g12-bio-1-1-20','unit-g12-bio-1-1','ch1-20','التنفس الخلوي — اللاهوائي والهوائي',         '30 – 33',20, 45],
  ['lesson-g12-bio-1-1-21','unit-g12-bio-1-1','ch1-21','انقسام الخلية — الخيطي والاختياري',          '37 – 41',21, 45],

  // ── Chapter 2 — الأنسجة (ص 48–85) ──────────────────────
  ['lesson-g12-bio-1-2-01','unit-g12-bio-1-2','ch2-01','مقدمة في الأنسجة',                           '50',      1, 30],
  ['lesson-g12-bio-1-2-02','unit-g12-bio-1-2','ch2-02','الأنسجة المرستيمية',                         '51 – 52', 2, 35],
  ['lesson-g12-bio-1-2-03','unit-g12-bio-1-2','ch2-03','تصنيف الأنسجة النباتية',                     '52',      3, 30],
  ['lesson-g12-bio-1-2-04','unit-g12-bio-1-2','ch2-04','النسيج الأساس',                              '56 – 58', 4, 30],
  ['lesson-g12-bio-1-2-05','unit-g12-bio-1-2','ch2-05','نسيج البشرة',                                '56',      5, 25],
  ['lesson-g12-bio-1-2-06','unit-g12-bio-1-2','ch2-06','النسيج الوعائي — الخشب',                     '56',      6, 30],
  ['lesson-g12-bio-1-2-07','unit-g12-bio-1-2','ch2-07','النسيج الوعائي — اللحاء',                    '58',      7, 30],
  ['lesson-g12-bio-1-2-08','unit-g12-bio-1-2','ch2-08','الأنسجة الحيوانية — مقدمة',                  '59',      8, 25],
  ['lesson-g12-bio-1-2-09','unit-g12-bio-1-2','ch2-09','النسيج الظهاري البسيط',                      '59 – 62', 9, 40],
  ['lesson-g12-bio-1-2-10','unit-g12-bio-1-2','ch2-10','النسيج الظهاري المطبق',                      '62 – 65',10, 40],
  ['lesson-g12-bio-1-2-11','unit-g12-bio-1-2','ch2-11','النسيج الضام — الخلايا والآلياف',            '65 – 68',11, 40],
  ['lesson-g12-bio-1-2-12','unit-g12-bio-1-2','ch2-12','النسيج الضام الرخو (المفكك)',                '68 – 70',12, 35],
  ['lesson-g12-bio-1-2-13','unit-g12-bio-1-2','ch2-13','النسيج الضام الكثيف',                        '71',     13, 30],
  ['lesson-g12-bio-1-2-14','unit-g12-bio-1-2','ch2-14','الدم',                                       '74 – 77',14, 40],
  ['lesson-g12-bio-1-2-15','unit-g12-bio-1-2','ch2-15','النسيج العضلي',                              '77 – 80',15, 40],
  ['lesson-g12-bio-1-2-16','unit-g12-bio-1-2','ch2-16','النسيج العصبي',                              '80 – 82',16, 35],

  // ── Chapter 3 — التكاثر (ص 86–138) ─────────────────────
  ['lesson-g12-bio-1-3-01','unit-g12-bio-1-3','ch3-01','مفهوم التكاثر وأنواعه',                      '88 – 89', 1, 30],
  ['lesson-g12-bio-1-3-02','unit-g12-bio-1-3','ch3-02','التكاثر اللاجنسي في الكائنات',               '89 – 91', 2, 35],
  ['lesson-g12-bio-1-3-03','unit-g12-bio-1-3','ch3-03','التكاثر في الفيروسات',                       '92 – 94', 3, 40],
  ['lesson-g12-bio-1-3-04','unit-g12-bio-1-3','ch3-04','التكاثر في البكتيريا',                       '94',      4, 30],
  ['lesson-g12-bio-1-3-05','unit-g12-bio-1-3','ch3-05','التكاثر في الكلاميدوموناس',                  '97 – 98', 5, 35],
  ['lesson-g12-bio-1-3-06','unit-g12-bio-1-3','ch3-06','التكاثر في البراميسيوم',                     '99 – 100',6, 35],
  ['lesson-g12-bio-1-3-07','unit-g12-bio-1-3','ch3-07','التكاثر في اليوغلينا',                       '100',     7, 25],
  ['lesson-g12-bio-1-3-08','unit-g12-bio-1-3','ch3-08','التكاثر في الفطريات — عفن الخبز الأسود',      '101 – 102',8,35],
  ['lesson-g12-bio-1-3-09','unit-g12-bio-1-3','ch3-09','ظاهرة تعاقب الأجيال',                        '103',     9, 30],
  ['lesson-g12-bio-1-3-10','unit-g12-bio-1-3','ch3-10','التكاثر في الحزازيات',                       '104 – 106',10,35],
  ['lesson-g12-bio-1-3-11','unit-g12-bio-1-3','ch3-11','التكاثر في السرخسيات',                       '106',    11, 30],
  ['lesson-g12-bio-1-3-12','unit-g12-bio-1-3','ch3-12','تركيب الزهرة',                               '107 – 109',12,40],
  ['lesson-g12-bio-1-3-13','unit-g12-bio-1-3','ch3-13','تكوين حبوب اللقاح والبيوضات',                '109 – 112',13,45],
  ['lesson-g12-bio-1-3-14','unit-g12-bio-1-3','ch3-14','التلقيح',                                    '112 – 113',14,35],
  ['lesson-g12-bio-1-3-15','unit-g12-bio-1-3','ch3-15','الإخصاب وتكوين البذرة والثمرة',              '113 – 115',15,40],
  ['lesson-g12-bio-1-3-16','unit-g12-bio-1-3','ch3-16','التكاثر في الحشرات',                         '120',    16, 35],
  ['lesson-g12-bio-1-3-17','unit-g12-bio-1-3','ch3-17','التكاثر في الضفدع',                          '121 – 122',17,40],
  ['lesson-g12-bio-1-3-18','unit-g12-bio-1-3','ch3-18','الجهاز التكاثري الذكري في الإنسان',          '124 – 126',18,40],
  ['lesson-g12-bio-1-3-19','unit-g12-bio-1-3','ch3-19','الجهاز التكاثري الأنثوي في الإنسان',         '127 – 128',19,40],
  ['lesson-g12-bio-1-3-20','unit-g12-bio-1-3','ch3-20','الدورة المبيضية والرحمية',                   '130 – 132',20,45],
  ['lesson-g12-bio-1-3-21','unit-g12-bio-1-3','ch3-21','التكاثر العذري والخنثي',                     '133',    21, 30],

  // ── Chapter 4 — التكوين الجيني (ص 139–162) ─────────────
  ['lesson-g12-bio-2-1-01','unit-g12-bio-2-1','ch4-01','مقدمة — مفهوم التكوين الجيني',               '141',     1, 30],
  ['lesson-g12-bio-2-1-02','unit-g12-bio-2-1','ch4-02','مفهوم النمو وأنواعه',                        '142',     2, 30],
  ['lesson-g12-bio-2-1-03','unit-g12-bio-2-1','ch4-03','التمايز الخلوي',                             '142',     3, 30],
  ['lesson-g12-bio-2-1-04','unit-g12-bio-2-1','ch4-04','مستويات التعضي في الحيوانات',                '143 – 144',4,35],
  ['lesson-g12-bio-2-1-05','unit-g12-bio-2-1','ch4-05','مفهوم علم التكوين الجيني',                   '144',     5, 30],
  ['lesson-g12-bio-2-1-06','unit-g12-bio-2-1','ch4-06','التفلح وتكوين الطبقات الجرثومية',            '148',     6, 40],
  ['lesson-g12-bio-2-1-07','unit-g12-bio-2-1','ch4-07','التشوهات الخلقية في الإنسان',                '149 – 151',7,40],
  ['lesson-g12-bio-2-1-08','unit-g12-bio-2-1','ch4-08','التوائم المتعددة',                           '151 – 153',8,35],
  ['lesson-g12-bio-2-1-09','unit-g12-bio-2-1','ch4-09','الخلايا الجذعية',                            '155 – 156',9,35],
  ['lesson-g12-bio-2-1-10','unit-g12-bio-2-1','ch4-10','الاستنساخ في الحيوان',                       '156 – 157',10,40],
  ['lesson-g12-bio-2-1-11','unit-g12-bio-2-1','ch4-11','تقنيات معالجة العقم',                        '158',    11, 30],

  // ── Chapter 5 — الوراثة (ص 163–228) ────────────────────
  ['lesson-g12-bio-2-2-01','unit-g12-bio-2-2','ch5-01','مقدمة ونبذة تاريخية عن علم الوراثة',         '165 – 167',1,35],
  ['lesson-g12-bio-2-2-02','unit-g12-bio-2-2','ch5-02','الوراثة قبل مندل',                           '167 – 168',2,35],
  ['lesson-g12-bio-2-2-03','unit-g12-bio-2-2','ch5-03','الوراثة المندلية — مندل وتجاربه',            '169 – 171',3,40],
  ['lesson-g12-bio-2-2-04','unit-g12-bio-2-2','ch5-04','المصطلحات والرموز الوراثية',                 '173',     4, 35],
  ['lesson-g12-bio-2-2-05','unit-g12-bio-2-2','ch5-05','قانون مندل الأول والتضريب الأحادي',          '175 – 176',5,45],
  ['lesson-g12-bio-2-2-06','unit-g12-bio-2-2','ch5-06','التهجين العكسي',                             '176',     6, 30],
  ['lesson-g12-bio-2-2-07','unit-g12-bio-2-2','ch5-07','التضريب الاختباري',                          '179',     7, 30],
  ['lesson-g12-bio-2-2-08','unit-g12-bio-2-2','ch5-08','قانون مندل الثاني والتوزيع الحر',            '183 – 185',8,45],
  ['lesson-g12-bio-2-2-09','unit-g12-bio-2-2','ch5-09','الاحتمالات الوراثية',                        '186 – 187',9,40],
  ['lesson-g12-bio-2-2-10','unit-g12-bio-2-2','ch5-10','السيادة غير التامة',                         '187 – 188',10,40],
  ['lesson-g12-bio-2-2-11','unit-g12-bio-2-2','ch5-11','السيادة المشتركة',                           '188 – 189',11,35],
  ['lesson-g12-bio-2-2-12','unit-g12-bio-2-2','ch5-12','الآليلات المتعددة والمميتة',                 '189 – 191',12,45],
  ['lesson-g12-bio-2-2-13','unit-g12-bio-2-2','ch5-13','النفاذية والتعبيرية',                        '191',    13, 35],
  ['lesson-g12-bio-2-2-14','unit-g12-bio-2-2','ch5-14','التداخل الجيني',                             '193',    14, 35],
  ['lesson-g12-bio-2-2-15','unit-g12-bio-2-2','ch5-15','الطفرات الكروموسومية والجينية',              '199 – 200',15,45],
];

async function run() {
  // 0. Verify terms exist (they come from 03_iraq_curriculum.js)
  const [tCheck] = await db.query(
    "SELECT id FROM school_terms WHERE id IN ('term-grade-12-biology-t1','term-grade-12-biology-t2')"
  );
  if (tCheck.length < 2) {
    console.error('✗ Biology terms not found. Run seed/school/03_iraq_curriculum.js first.');
    process.exit(1);
  }
  console.log('✓ Terms verified:', tCheck.map(r => r.id).join(', '));

  // 1. Units
  for (const u of UNITS) {
    await db.query(
      `INSERT INTO school_units (id, term_id, code, title_ar, rank_order)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE term_id=VALUES(term_id), code=VALUES(code),
                               title_ar=VALUES(title_ar), rank_order=VALUES(rank_order)`,
      [u.id, u.term_id, u.code, u.title_ar, u.rank_order]
    );
  }
  console.log(`✓ ${UNITS.length} units upserted`);

  // 2. Lessons
  for (const [id, unit_id, code, title_ar, page, rank_order, mins] of LESSONS) {
    // Derive term_id: unit-g12-bio-1-2 → term-grade-12-biology-t1
    const p = unit_id.split('-'); // unit-g12-bio-1-2 → term-grade-12-biology-t1
    const term_id = `term-${p[1]}-${p[2]}-${p[3]}`;
    const summary_ar = `📖 ص ${page}`;
    await db.query(
      `INSERT INTO school_lessons
         (id, unit_id, term_id, code, title_ar, title_en, title_ku, summary_ar,
          estimated_minutes, rank_order, status, has_custom_layout, exercise_block_count)
       VALUES (?, ?, ?, ?, ?, NULL, NULL, ?, ?, ?, 'draft', 0, 0)
       ON DUPLICATE KEY UPDATE unit_id=VALUES(unit_id), term_id=VALUES(term_id),
                               code=VALUES(code), title_ar=VALUES(title_ar),
                               summary_ar=VALUES(summary_ar),
                               estimated_minutes=VALUES(estimated_minutes),
                               rank_order=VALUES(rank_order)`,
      [id, unit_id, term_id, code, title_ar, summary_ar, mins, rank_order]
    );
  }
  console.log(`✓ ${LESSONS.length} lessons upserted`);

  // 3. Verify
  const [rows] = await db.query(
    `SELECT u.id AS unit_id, u.title_ar AS unit_title, COUNT(l.id) AS n
     FROM school_units u
     LEFT JOIN school_lessons l ON l.unit_id = u.id
     WHERE u.id LIKE 'unit-g12-bio-%'
     GROUP BY u.id, u.title_ar
     ORDER BY u.id`
  );
  console.log('\n── Verification ──');
  for (const r of rows) {
    console.log(`   ${r.unit_id.padEnd(22)} ${r.unit_title.padEnd(20)} → ${String(r.n).padStart(3)} lessons`);
  }

  const [[tot]] = await db.query(
    "SELECT COUNT(*) AS n FROM school_lessons WHERE unit_id LIKE 'unit-g12-bio-%'"
  );
  console.log(`\nDONE. ${UNITS.length} units · ${tot.n} lessons.`);
  process.exit(0);
}

run().catch(err => { console.error('✗ SEED FAILED:', err.message); process.exit(1); });
