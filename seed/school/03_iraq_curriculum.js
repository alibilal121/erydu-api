// seed/school/03_iraq_curriculum.js
// Full Iraqi school curriculum — stages, grades, subjects, terms, units.
// Matches Ministry of Education structure (verified from UNESCO + MoE).
// Safe to re-run: uses ON DUPLICATE KEY UPDATE.

require('dotenv').config();
const db = require('../../config/database');

// ═══════════════════════════════════════════════════════════
// DATA
// ═══════════════════════════════════════════════════════════

const STAGES = [
  { id: 'stage-primary',      code: 'primary',      name_en: 'Primary',        name_ar: 'الابتدائية',   rank_order: 1 },
  { id: 'stage-intermediate', code: 'intermediate', name_en: 'Intermediate',   name_ar: 'المتوسطة',     rank_order: 2 },
  { id: 'stage-preparatory',  code: 'preparatory',  name_en: 'Preparatory',    name_ar: 'الإعدادية',    rank_order: 3 },
];

// Grades 1–12 (each tied to a stage)
const GRADES = [
  { id: 'grade-1',  stage_id: 'stage-primary',      code: 'g1',  name_en: 'Grade 1',  name_ar: 'الأول الابتدائي',    rank_order: 1,  is_exam_year: 0 },
  { id: 'grade-2',  stage_id: 'stage-primary',      code: 'g2',  name_en: 'Grade 2',  name_ar: 'الثاني الابتدائي',   rank_order: 2,  is_exam_year: 0 },
  { id: 'grade-3',  stage_id: 'stage-primary',      code: 'g3',  name_en: 'Grade 3',  name_ar: 'الثالث الابتدائي',   rank_order: 3,  is_exam_year: 0 },
  { id: 'grade-4',  stage_id: 'stage-primary',      code: 'g4',  name_en: 'Grade 4',  name_ar: 'الرابع الابتدائي',   rank_order: 4,  is_exam_year: 0 },
  { id: 'grade-5',  stage_id: 'stage-primary',      code: 'g5',  name_en: 'Grade 5',  name_ar: 'الخامس الابتدائي',   rank_order: 5,  is_exam_year: 0 },
  { id: 'grade-6',  stage_id: 'stage-primary',      code: 'g6',  name_en: 'Grade 6',  name_ar: 'السادس الابتدائي',   rank_order: 6,  is_exam_year: 1 },
  { id: 'grade-7',  stage_id: 'stage-intermediate', code: 'g7',  name_en: 'Grade 7',  name_ar: 'الأول المتوسط',      rank_order: 7,  is_exam_year: 0 },
  { id: 'grade-8',  stage_id: 'stage-intermediate', code: 'g8',  name_en: 'Grade 8',  name_ar: 'الثاني المتوسط',     rank_order: 8,  is_exam_year: 0 },
  { id: 'grade-9',  stage_id: 'stage-intermediate', code: 'g9',  name_en: 'Grade 9',  name_ar: 'الثالث المتوسط',     rank_order: 9,  is_exam_year: 1 },
  { id: 'grade-10', stage_id: 'stage-preparatory',  code: 'g10', name_en: 'Grade 10', name_ar: 'الرابع الإعدادي',    rank_order: 10, is_exam_year: 0 },
  { id: 'grade-11', stage_id: 'stage-preparatory',  code: 'g11', name_en: 'Grade 11', name_ar: 'الخامس الإعدادي',    rank_order: 11, is_exam_year: 0 },
  { id: 'grade-12', stage_id: 'stage-preparatory',  code: 'g12', name_en: 'Grade 12', name_ar: 'السادس الإعدادي',    rank_order: 12, is_exam_year: 1 },
];

// All subjects (existing + new). Color matches the adventure card accents.
const SUBJECTS = [
  { id: 'sub-arabic',    code: 'arabic',    name_en: 'Arabic Language',    name_ar: 'اللغة العربية',     color: '#10B981' },
  { id: 'sub-english',   code: 'english',   name_en: 'English Language',   name_ar: 'اللغة الإنكليزية',   color: '#8B5CF6' },
  { id: 'sub-islamic',   code: 'islamic',   name_en: 'Islamic Education',  name_ar: 'التربية الإسلامية',  color: '#059669' },
  { id: 'sub-math',      code: 'math',      name_en: 'Mathematics',        name_ar: 'الرياضيات',          color: '#3B82F6' },
  { id: 'sub-science',   code: 'science',   name_en: 'Science',            name_ar: 'العلوم',             color: '#F59E0B' },
  { id: 'sub-social',    code: 'social',    name_en: 'Social Studies',     name_ar: 'الاجتماعيات',        color: '#EF4444' },
  { id: 'sub-cs',        code: 'cs',        name_en: 'Computer Science',   name_ar: 'علوم الحاسوب',       color: '#6366F1' },
  { id: 'sub-biology',   code: 'biology',   name_en: 'Biology',            name_ar: 'الأحياء',            color: '#22C55E' },
  { id: 'sub-chemistry', code: 'chemistry', name_en: 'Chemistry',          name_ar: 'الكيمياء',           color: '#06B6D4' },
  { id: 'sub-physics',   code: 'physics',   name_en: 'Physics',            name_ar: 'الفيزياء',           color: '#0EA5E9' },
  { id: 'sub-history',   code: 'history',   name_en: 'History',            name_ar: 'التاريخ',            color: '#B45309' },
  { id: 'sub-geography', code: 'geography', name_en: 'Geography',          name_ar: 'الجغرافيا',          color: '#0D9488' },
  { id: 'sub-civics',    code: 'civics',    name_en: 'Civics',             name_ar: 'التربية الوطنية',    color: '#7C3AED' },
  { id: 'sub-economics', code: 'economics', name_en: 'Economics',          name_ar: 'الاقتصاد',           color: '#C2410C' },
  { id: 'sub-sociology', code: 'sociology', name_en: 'Sociology',          name_ar: 'علم الاجتماع',       color: '#BE185D' },
  { id: 'sub-philosophy',code: 'philosophy',name_en: 'Philosophy',         name_ar: 'الفلسفة',            color: '#7E22CE' },
  { id: 'sub-french',    code: 'french',    name_en: 'French',             name_ar: 'اللغة الفرنسية',     color: '#0369A1' },
  { id: 'sub-art',       code: 'art',       name_en: 'Art Education',      name_ar: 'التربية الفنية',     color: '#DB2777' },
  { id: 'sub-pe',        code: 'pe',        name_en: 'Physical Education', name_ar: 'التربية الرياضية',   color: '#059669' },
];

// Subject assignments per grade. English name → id map.
const SUBJECT_ID = Object.fromEntries(SUBJECTS.map(s => [s.name_en, s.id]));

const SUBJECTS_BY_GRADE = {
  // PRIMARY (grades 1–6)
  'grade-1':  ['Islamic Education','Arabic Language','English Language','Mathematics','Science','Art Education','Physical Education'],
  'grade-2':  ['Islamic Education','Arabic Language','English Language','Mathematics','Science','Art Education','Physical Education'],
  'grade-3':  ['Islamic Education','Arabic Language','English Language','Mathematics','Science','Art Education','Physical Education','Computer Science'],
  'grade-4':  ['Islamic Education','Arabic Language','English Language','Mathematics','Science','Social Studies','Art Education','Physical Education','Computer Science'],
  'grade-5':  ['Islamic Education','Arabic Language','English Language','Mathematics','Science','Social Studies','Art Education','Physical Education','Computer Science'],
  'grade-6':  ['Islamic Education','Arabic Language','English Language','Mathematics','Science','Social Studies','Art Education','Physical Education','Computer Science'],
  // INTERMEDIATE (grades 7–9)
  'grade-7':  ['Islamic Education','Arabic Language','English Language','Mathematics','Science','History','Geography','Civics','Computer Science','Art Education','Physical Education'],
  'grade-8':  ['Islamic Education','Arabic Language','English Language','Mathematics','Chemistry','Physics','Biology','History','Geography','Civics','Computer Science','Art Education','Physical Education'],
  'grade-9':  ['Islamic Education','Arabic Language','English Language','Mathematics','Chemistry','Physics','Biology','History','Geography','Civics','Computer Science','Art Education','Physical Education'],
  // PREPARATORY (grades 10–12) — scientific track
  'grade-10': ['Islamic Education','Arabic Language','English Language','Mathematics','Physics','Chemistry','Biology','Computer Science','French'],
  'grade-11': ['Islamic Education','Arabic Language','English Language','Mathematics','Physics','Chemistry','Biology','Computer Science','French'],
  'grade-12': ['Islamic Education','Arabic Language','English Language','Mathematics','Physics','Chemistry','Biology','Computer Science','French'],
};

// Units per subject per term — 4 units, Arabic + English names.
const UNITS_PER_TERM = 4;

function unitTitle(subjectCode, n, lang) {
  const ordinals_ar = ['الأولى','الثانية','الثالثة','الرابعة','الخامسة','السادسة','السابعة','الثامنة'];
  const ordinals_en = ['One','Two','Three','Four','Five','Six','Seven','Eight'];
  const ar = `الوحدة ${ordinals_ar[n-1] || (n)}`;
  const en = `Unit ${ordinals_en[n-1] || n}`;
  return lang === 'ar' ? ar : en;
}

// ═══════════════════════════════════════════════════════════
// INSERT
// ═══════════════════════════════════════════════════════════

async function run() {
  let counts = { stages: 0, grades: 0, subjects: 0, terms: 0, units: 0 };

  console.log('═══ Stages ═══');
  for (const s of STAGES) {
    await db.query(
      `INSERT INTO school_stages (id, code, name_ar, name_en, rank_order)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE code=VALUES(code), name_ar=VALUES(name_ar), name_en=VALUES(name_en), rank_order=VALUES(rank_order)`,
      [s.id, s.code, s.name_ar, s.name_en, s.rank_order]
    );
    counts.stages++;
  }
  console.log(`  ✓ ${counts.stages} stages`);

  console.log('═══ Grades ═══');
  for (const g of GRADES) {
    await db.query(
      `INSERT INTO school_grades (id, stage_id, code, name_ar, name_en, rank_order, is_exam_year)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE stage_id=VALUES(stage_id), code=VALUES(code), name_ar=VALUES(name_ar), name_en=VALUES(name_en), rank_order=VALUES(rank_order), is_exam_year=VALUES(is_exam_year)`,
      [g.id, g.stage_id, g.code, g.name_ar, g.name_en, g.rank_order, g.is_exam_year]
    );
    counts.grades++;
  }
  console.log(`  ✓ ${counts.grades} grades`);

  console.log('═══ Subjects ═══');
  for (const s of SUBJECTS) {
    await db.query(
      `INSERT INTO school_subjects (id, code, name_ar, name_en, color)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE code=VALUES(code), name_ar=VALUES(name_ar), name_en=VALUES(name_en), color=VALUES(color)`,
      [s.id, s.code, s.name_ar, s.name_en, s.color]
    );
    counts.subjects++;
  }
  console.log(`  ✓ ${counts.subjects} subjects`);

  console.log('═══ Terms + Units ═══');
  for (const [gradeId, subjectNames] of Object.entries(SUBJECTS_BY_GRADE)) {
    const gradeShort = gradeId.replace('grade-', 'g');
    for (const subjectName of subjectNames) {
      const subjectId = SUBJECT_ID[subjectName];
      if (!subjectId) {
        console.warn(`  ⚠ unknown subject "${subjectName}" for ${gradeId}`);
        continue;
      }
      // Two terms per year: First + Second
      for (const termNum of [1, 2]) {
        const termId = `term-${gradeShort}-${subjectId.replace('sub-', '')}-${termNum}`;
        const termNameEn = `Term ${termNum}`;
        const termNameAr = termNum === 1 ? 'الفصل الأول' : 'الفصل الثاني';

        // Insert term
        await db.query(
          `INSERT INTO school_terms (id, grade_id, subject_id, code, name_ar, name_en)
           VALUES (?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE grade_id=VALUES(grade_id), subject_id=VALUES(subject_id), code=VALUES(code), name_ar=VALUES(name_ar), name_en=VALUES(name_en)`,
          [termId, gradeId, subjectId, `term${termNum}`, termNameAr, termNameEn]
        );
        counts.terms++;

        // Insert 4 units for this term
        const subjectCode = subjectId.replace('sub-', '');
        for (let u = 1; u <= UNITS_PER_TERM; u++) {
          const unitId = `unit-${gradeShort}-${subjectCode}-${termNum}-${u}`;
          await db.query(
            `INSERT INTO school_units (id, term_id, code, title_ar, title_en, rank_order)
             VALUES (?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE term_id=VALUES(term_id), code=VALUES(code), title_ar=VALUES(title_ar), title_en=VALUES(title_en), rank_order=VALUES(rank_order)`,
            [unitId, termId, `u${u}`, unitTitle(subjectCode, u, 'ar'), unitTitle(subjectCode, u, 'en'), u]
          );
          counts.units++;
        }
      }
    }
  }
  console.log(`  ✓ ${counts.terms} terms`);
  console.log(`  ✓ ${counts.units} units`);

  // ── Summary ──
  console.log('');
  console.log('═══ Final DB counts ═══');
  const [rows] = await db.query(`
    SELECT
      (SELECT COUNT(*) FROM school_stages)    AS stages,
      (SELECT COUNT(*) FROM school_grades)    AS grades,
      (SELECT COUNT(*) FROM school_subjects)  AS subjects,
      (SELECT COUNT(*) FROM school_terms)     AS terms,
      (SELECT COUNT(*) FROM school_units)     AS units
  `);
  console.log(JSON.stringify(rows[0], null, 2));

  process.exit(0);
}

run().catch(e => { console.error('FATAL:', e.message); console.error(e.stack); process.exit(1); });
