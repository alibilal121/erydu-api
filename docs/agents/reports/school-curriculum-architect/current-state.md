# School curriculum current-state report — 2026-10-04

## Scope and evidence

Repository-only inventory of the school curriculum structure defined by the seed/migration sources on `main`. This is a **source-defined inventory**, not a live database dump. The inspected sources are:

- `seed/school/01_core_curriculum.sql`
- `seed/school/02_i18n_seed.sql`
- `seed/school/03_iraq_curriculum.js`
- `seed/school/04_correct_units.js`
- `seed-all-grades.js`
- `seed-g1-all-subjects.js`
- `migrations/legacy/005_school_curriculum.sql`
- `docs/database-schema.sql`
- `services/school/curriculumService.js` and school curriculum routes

The seed scripts are idempotent writers; their contents describe what they create if run. **Live DB state is not verified.** No SQL, tests, or CI were run.

## Bands / stages

Two seed sources disagree on stage naming:

1. `01_core_curriculum.sql`: **Primary / Middle / Secondary** (`primary`, `middle`, `secondary`).
2. `03_iraq_curriculum.js`: **Primary / Intermediate / Preparatory** (`primary`, `intermediate`, `preparatory`).

Both assign ranks 1–3 and both use the same Arabic labels for the three broad bands. This is a source-level inconsistency and should be resolved before treating band codes as canonical.

The schema contains `school_grade_band_configs`, but no seed file for grade-band configuration was found in the repository tree. Therefore **grade-band UI configuration is not verified as seeded**.

## Grade tree

The curriculum seed defines 12 grades, consistently ranked 1–12:

- **Grade 1 — الأول الابتدائي** — Primary — subjects: Islamic Education, Arabic Language, English Language, Mathematics, Science, Art Education, Physical Education.
- **Grade 2 — الثاني الابتدائي** — Primary — same 7 subjects.
- **Grade 3 — الثالث الابتدائي** — Primary — Islamic Education, Arabic Language, English Language, Mathematics, Science, Art Education, Physical Education, Computer Science.
- **Grade 4 — الرابع الابتدائي** — Primary — Islamic Education, Arabic Language, English Language, Mathematics, Science, Social Studies, Art Education, Physical Education, Computer Science.
- **Grade 5 — الخامس الابتدائي** — Primary — same 9 subjects as Grade 4.
- **Grade 6 — السادس الابتدائي** — Primary — same 9 subjects as Grade 4.
- **Grade 7 — الأول المتوسط** — Intermediate/Middle — Islamic Education, Arabic Language, English Language, Mathematics, Science, History, Geography, Civics, Computer Science, Art Education, Physical Education.
- **Grade 8 — الثاني المتوسط** — Intermediate/Middle — Islamic Education, Arabic Language, English Language, Mathematics, Chemistry, Physics, Biology, History, Geography, Civics, Computer Science, Art Education, Physical Education.
- **Grade 9 — الثالث المتوسط** — Intermediate/Middle — same 13 subjects as Grade 8.
- **Grade 10 — الرابع الإعدادي** — Preparatory/Secondary — Islamic Education, Arabic Language, English Language, Mathematics, Physics, Chemistry, Biology, Computer Science, French.
- **Grade 11 — الخامس الإعدادي** — Preparatory/Secondary — same 9 subjects as Grade 10.
- **Grade 12 — السادس الإعدادي** — Preparatory/Secondary — same 9 subjects as Grade 10.

Exam-year flags in the seed: Grades 6, 9 and 12.

Branches are seeded only for Grades 11–12: Scientific / **الفرع العلمي** and Literary / **الفرع الأدبي**. The subject assignment seed nevertheless applies the same scientific-oriented 9-subject list to both grades without branch-specific subject filtering.

## Subject catalog

The source-defined subject catalog contains these bilingual titles:

| Code | Arabic | English |
|---|---|---|
| arabic | اللغة العربية | Arabic Language |
| english | اللغة الإنكليزية | English Language |
| islamic | التربية الإسلامية | Islamic Education |
| math | الرياضيات | Mathematics |
| science | العلوم | Science |
| social | الاجتماعيات | Social Studies |
| cs | علوم الحاسوب | Computer Science |
| biology | الأحياء | Biology |
| chemistry | الكيمياء | Chemistry |
| physics | الفيزياء | Physics |
| history | التاريخ | History |
| geography | الجغرافيا | Geography |
| civics | التربية الوطنية | Civics |
| economics | الاقتصاد | Economics |
| sociology | علم الاجتماع | Sociology |
| philosophy | الفلسفة | Philosophy |
| french | اللغة الفرنسية | French |
| art | التربية الفنية | Art Education |
| pe | التربية الرياضية | Physical Education |

The first core SQL seed initially inserts only 10 subjects; the Iraq curriculum JS expands the catalog to 19. The assignment map uses 19 catalog entries but only a subset per grade.

## Terms and units

`03_iraq_curriculum.js` creates **two terms per assigned grade/subject**: `term1` / **الفصل الأول** and `term2` / **الفصل الثاني**. It initially creates four generic units per term. `04_correct_units.js` then replaces those generic units with subject/grade-specific unit sets where defined and leaves four generic units for subjects without a specialized list.

For each row below, **T1 and T2 both exist and use the listed unit sequence**. Unit numbering is 1-based and the unit IDs follow `unit-g<grade>-<subject>-<term>-<n>`.

### Reusable unit sets

- **English / اللغة الإنكليزية (all grades):** U1 Unit 1 / الوحدة الأولى; U2 Unit 2 / الوحدة الثانية; U3 Unit 3 / الوحدة الثالثة; U4 Unit 4 — Revision / الوحدة الرابعة — مراجعة; U5 Unit 5 / الوحدة الخامسة; U6 Unit 6 / الوحدة السادسة; U7 Unit 7 / الوحدة السابعة; U8 Unit 8 — Revision / الوحدة الثامنة — مراجعة.
- **Arabic / اللغة العربية (all assigned grades):** U1 From Allah's Blessings / من نعم الله; U2 Seeking Knowledge / طلب العلم; U3 From Our Great People / من عظمائنا; U4 Yes to Reading / نعم للقراءة; U5 And You Are of Great Character / وإنك لعلى خلق عظيم; U6 Deceptive Appearances / المظاهر الخادعة; U7 Tolerance & Peaceful Coexistence / التسامح والتعايش السلمي; U8 Our Beloved Homeland / وطننا الحبيب; U9 The Status of Women / منزلة المرأة; U10 Our Language — Symbol of Our Existence / لغتنا رمز وجودنا.
- **Islamic Education / التربية الإسلامية (all assigned grades):** U1 Creed / العقيدة; U2 Jurisprudence / الفقه; U3 Prophetic Biography / السيرة النبوية; U4 Behavior & Ethics / السلوك والأخلاق; U5 The Holy Quran / القرآن الكريم; U6 Prophetic Hadith / الحديث الشريف.
- **Social Studies / الاجتماعيات:** U1 History / التاريخ; U2 Geography / الجغرافيا; U3 Civic Education / التربية الوطنية.
- **Generic fallback for CS, Biology, Chemistry, Physics, History, Geography, Civics, French, Art, PE and Grade-7 Science:** U1 Unit One / الوحدة الأولى; U2 Unit Two / الوحدة الثانية; U3 Unit Three / الوحدة الثالثة; U4 Unit Four / الوحدة الرابعة.

### Mathematics / الرياضيات

- **G1:** U1 Patterns & Numbers to 20 / الأنماط والأعداد حتى ٢٠; U2 Comparing & Ordering Numbers / مقارنة الأعداد وترتيبها; U3 Addition & Subtraction to 10 / الجمع والطرح حتى ١٠; U4 Classification & Picture Graphs / التصنيف والتمثيل بمخططات الصور; U5 Addition to 20 / الجمع حتى ٢٠; U6 Subtraction to 20 / الطرح حتى ٢٠; U7 Geometry & Measurement / الهندسة والقياس.
- **G2:** U1 Numbers to 999 / الأعداد حتى ٩٩٩; U2 Addition / الجمع; U3 Subtraction / الطرح; U4 Multiplication / الضرب; U5 Division / القسمة; U6 Fractions / الكسور; U7 Geometry & Measurement / الهندسة والقياس; U8 Statistics & Probability / الإحصاء والاحتمالات.
- **G3:** U1 Numbers to 9999 / الأعداد حتى ٩٩٩٩; U2 Addition & Subtraction / الجمع والطرح; U3 Multiplication / الضرب; U4 Division / القسمة; U5 Common Fractions / الكسور الاعتيادية; U6 Measurement / القياس; U7 Geometry / الهندسة; U8 Statistics & Probability / الإحصاء والاحتمالات.
- **G4:** U1 Numbers to 9,999,999 / الأعداد حتى ٩٩٩٩٩٩٩; U2 Addition / الجمع; U3 Subtraction / الطرح; U4 Statistics & Probability / الإحصاء والاحتمالات; U5 Multiplication / الضرب; U6 Division / القسمة; U7 Common Fractions / الكسور الاعتيادية; U8 Decimal Fractions / الكسور العشرية; U9 Geometry / الهندسة; U10 Measurement / القياس.
- **G5:** U1 Large Numbers / الأعداد الكبيرة; U2 Addition & Subtraction / الجمع والطرح; U3 Multiplication & Division / الضرب والقسمة; U4 Fractions / الكسور; U5 Decimals / الأعداد العشرية; U6 Percentages / النسبة المئوية; U7 Geometry / الهندسة; U8 Measurement / القياس; U9 Statistics & Probability / الإحصاء والاحتمالات.
- **G6:** U1 Integers / الأعداد الصحيحة; U2 Operations on Integers / العمليات على الأعداد الصحيحة; U3 Fractions & Decimals / الكسور والأعداد العشرية; U4 Ratio & Proportion / النسبة والتناسب; U5 Percentages / النسبة المئوية; U6 Algebra / الجبر; U7 Geometry / الهندسة; U8 Measurement / القياس; U9 Statistics & Probability / الإحصاء والاحتمالات.
- **G7:** U1 Integers / الأعداد الصحيحة; U2 Rational Numbers / الأعداد النسبية; U3 Algebra & Equations / الجبر والمعادلات; U4 Ratio & Proportion / النسبة والتناسب; U5 Geometry / الهندسة; U6 Measurement / القياس; U7 Statistics & Probability / الإحصاء والاحتمالات.
- **G8:** U1 Real Numbers / الأعداد الحقيقية; U2 Algebra & Inequalities / الجبر والمتباينات; U3 Linear Functions / الدوال الخطية; U4 Geometry & Transformations / الهندسة والتحويلات; U5 Pythagorean Theorem / نظرية فيثاغورس; U6 Measurement / القياس; U7 Statistics & Probability / الإحصاء والاحتمالات.
- **G9:** U1 Equations & Inequalities / المعادلات والمتباينات; U2 Systems of Equations / أنظمة المعادلات; U3 Polynomials / كثيرات الحدود; U4 Quadratic Functions / الدوال التربيعية; U5 Analytic Geometry / الهندسة التحليلية; U6 Trigonometry / حساب المثلثات; U7 Statistics & Probability / الإحصاء والاحتمالات.
- **G10:** U1 Sets & Functions / المجموعات والدوال; U2 Complex Numbers / الأعداد المركبة; U3 Sequences & Series / المتتابعات والمتسلسلات; U4 Trigonometry / حساب المثلثات; U5 Analytic Geometry / الهندسة التحليلية; U6 Limits & Derivatives / النهايات والاشتقاق.
- **G11:** U1 Functions & Inequalities / الدوال والمتباينات; U2 Logarithms / اللوغاريتمات; U3 Sequences & Series / المتتابعات والمتسلسلات; U4 Probability / الاحتمالات; U5 Calculus / التفاضل والتكامل; U6 Vectors / المتجهات.
- **G12:** U1 Differentiation / الاشتقاق; U2 Integration / التكامل; U3 Differential Equations / المعادلات التفاضلية; U4 Vectors & Space / المتجهات والفضاء; U5 Advanced Statistics / الإحصاء المتقدم; U6 Mathematical Analysis / التحليل الرياضي.

### Science / العلوم

Specialized units are defined for Grades 1–6 only:

- **G1:** Science & its Skills / العلم ومهاراته; Living Things / الكائنات الحية; Parts of Plants & Animals / أجزاء النباتات والحيوانات; Human Body & Senses / أجزاء جسم الإنسان وحواسه; Matter / المادة; Movement & Force / الحركة والقوة.
- **G2:** Science & its Skills / العلم ومهاراته; Living Things & Needs / الكائنات الحية واحتياجاتها; Plants / النباتات; Animals / الحيوانات; Earth & Space / الأرض والفضاء; Energy / الطاقة.
- **G3:** Science & its Skills / العلم ومهاراته; Cells & Living Things / الخلية والكائنات الحية; Reproduction & Growth / التكاثر والنمو; Environment & Resources / البيئة والموارد; Matter & Changes / المادة وتغيراتها; Forces & Motion / القوى والحركة.
- **G4:** Cells & Heredity / الخلية والوراثة; Human Body Systems / الأجهزة في جسم الإنسان; Plants & Animals / النباتات والحيوانات; Matter & Energy / المادة والطاقة; Earth & Space / الأرض والفضاء; Environment & Natural Resources / البيئة والموارد الطبيعية.
- **G5:** Classification & Diversity / التصنيف والتنوع; Human Body & Health / جسم الإنسان وصحته; Matter / المادة; Force & Energy / القوة والطاقة; Earth & Resources / الأرض ومواردها; Earth & Universe / الأرض والكون.
- **G6:** Classification & Diversity / التصنيف والتنوع; Human Body & Health / جسم الإنسان وصحته; Matter & Changes / المادة وتغيراتها; Force & Energy / القوة والطاقة; Earth & Resources / الأرض ومواردها; Earth & Universe / الأرض والكون.
- **G7:** no specialized science list; falls back to the four generic units above.

## Lessons

`seed-all-grades.js` defines one lesson per unit for every grade/subject combination, with code `l1`, rank 1, bilingual title derived from the unit, and status `published`. `seed-g1-all-subjects.js` provides a Grade-1-specific variant of the same operation. These are **seed scripts, not live-state evidence**.

The i18n seed additionally contains translation keys for one Grade-9 Mathematics path: Term 1, unit “Linear Equations / المعادلات الخطية”, lesson “Solving a one-variable equation / حل معادلة بمتغير واحد”. The inspected i18n file does not itself create those curriculum rows.

## Gaps, orphans, duplicates and numbering/title issues

### Ranked findings

1. **High — stage/band naming conflict.** `01_core_curriculum.sql` says Middle/Secondary; `03_iraq_curriculum.js` says Intermediate/Preparatory. These are different canonical codes.
2. **High — branch model is incomplete/inconsistent.** Grades 11–12 have Scientific and Literary branches, but the grade subject assignment is a single scientific-oriented list and does not branch subjects.
3. **High — live tree cannot be inferred.** Seed definitions are not a substitute for querying the database; live missing/orphan/duplicate rows are therefore **not verified**.
4. **High — lesson parent integrity gap.** The schema permits `school_lessons.unit_id` NULL while `term_id` is required, matching the earlier tree-rules report; the normal tree traversal can omit such lessons.
5. **Medium — unit-code uniqueness is not enforced by schema.** `(term_id, code)` has no unique constraint.
6. **Medium — lesson-code uniqueness is not enforced by schema.**
7. **Medium — rank contiguity is not enforced.** The seed uses 1-based ranks, but the service/schema allow gaps or duplicates.
8. **Medium — Grade 7 Science uses generic units despite the subject being explicitly assigned.
9. **Medium — first core seed has 10 subjects while the later Iraq seed defines 19; source precedence should be explicit.
10. **Medium — Arabic/English titles are generally present in the source-defined curriculum, but the source-defined band configuration table has no identified seed.
11. **Low — the generic fallback unit names are not subject-specific and may be placeholders rather than a final curriculum.
12. **Low — the i18n seed has a specific Grade-9 Mathematics term/unit/lesson translation while the main structural seeds use generic or different titles, indicating title-source drift.

### Orphans / duplicates

- **Source-defined orphan grades/terms/units:** none are intentionally emitted by the seed algorithms; foreign keys protect the normal grade→term→unit chain.
- **Source-defined duplicate codes:** the seeds use stable IDs and term/unit rank sequences, but schema constraints do not fully prevent duplicate unit or lesson codes.
- **Live orphan/duplicate status:** **not verified** because no database query was run.

## Arabic / English coverage

The core and Iraq curriculum seeds supply Arabic and English names for all 19 subject-catalog entries and all 12 grades. The specialized unit lists in `04_correct_units.js` also supply both Arabic and English titles. The generic fallback supplies both languages. The translation seed supplies Arabic and English for the explicitly listed stages, grades, subjects, one term, one unit, and one lesson.

No missing Arabic/English title is visible in the inspected source-defined curriculum rows. **Live coverage is not verified.**

## Ranked fix list

1. Choose one canonical stage/band naming scheme and update the conflicting seed/source.
2. Define branch-specific subject assignments for Grades 11–12, or explicitly document that both branches currently share the same subject set.
3. Add a source-of-truth current-state export/query for the live tree before authoring further curriculum.
4. Resolve the lesson-parent model: require unit ownership or explicitly support direct-term lessons.
5. Define uniqueness scope for unit and lesson codes.
6. Define and enforce the numbering convention (1-based contiguous ranks) if that is intended.
7. Replace generic fallback units with approved subject-specific structures before treating those subjects as curriculum-complete.
8. Reconcile the Grade-9 Mathematics i18n title/path with the actual structural seed if the i18n row is intended to represent canonical curriculum.

## Verification limits

- Verified repository source files on `main`.
- Not verified: live database, live API, production server, actual current row counts, actual orphan/duplicate rows, CI, tests, or published learner data.
- No schema, seed, route, service, or live data was changed.
- This report is a draft/current-state inventory for owner review only.

Agent: school-curriculum-architect
