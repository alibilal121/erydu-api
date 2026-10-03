# School ↔ Language Overlap Map

Status: proposal / repository-only
Agent: bridge-school-language
Owner: alibilal121
Repository: erydu-api

## Evidence and boundaries

Verified from repository main:

- Iraqi school seed defines 12 grades and language subjects **Arabic Language** (`sub-arabic`) and **English Language** (`sub-english`) across grades 1–12; French is also a school language subject in grades 10–12.
- The school curriculum is structured as grades → subjects → terms → units → lessons. The current school seed creates 2 terms and 4 units per term; starter lesson content is published by `seed-all-grades.js`.
- The language-course tree is course → units → lessons → exercises. Course records have a `level` field.
- The language-course planning report identifies these published language courses: Arabic Foundations (`arabic-foundations`, Beginner, 0 units), Mandarin Basics (`chinese-basics`, Beginner; 11 units/44 lessons), English Essentials (`english-essentials`, Beginner; 10 units/90 lessons), Spanish Explorer (`spanish-explorer`, A1; 12 units/48 lessons), and Turkish Journey (`turkish-journey`, Beginner, 0 units). The same report marks its live inventory as prior read-only evidence, not a current database query.
- Chinese has a repository HSK1 pilot: `chinese-basics`, HSK 2.0 Level 1, 150 words, 11 units/44 lessons. The pilot unit themes are greetings/courtesy; people/names; school/friends; numbers/age; family/home; time/dates; food/shopping; places/positions; transport/daily life; descriptions/weather; likes/wants/abilities.

Live server/database state is **not verified** in this run.

## Overlap rows

### 1. Arabic Language ↔ Arabic Foundations
- **Topics both teach:** school side: Arabic Language is assigned in grades 1–12; current repository seed gives generic Unit 1–4 shells rather than subject-specific language topics. Language side: course exists at Beginner level but currently has 0 units/lessons in the inventory report. **Proposal:** map only when actual Arabic course and school lesson objectives are populated.
- **Level scale:** school = Iraqi Grade 1–12. Language = Beginner. **Proposal:** `lang-level-mapper` should define grade-band ↔ proficiency mapping; do not infer CEFR from grade number alone.
- **Skill aliases:** school skill labels should map to language `listening`, `speaking`, `reading`, `writing`, `vocabulary`, `grammar` where semantic equivalence is proven. **Proposal.**
- **Vocabulary overlap:** **not verified** from current populated school lessons; no Arabic course vocabulary rows are verified here.
- **Shareable content:** proposal for shared vocabulary/skill references and level mappings only; lesson/exercise bodies stay separate.

### 2. English Language ↔ English Essentials
- **Topics both teach:** school English exists in grades 1–12. The language course is published as Beginner with 10 units/90 lessons in the planning inventory. Exact current unit topics were not re-verified from live data. **Proposal:** compare school lesson objectives with course unit/lesson objectives before mapping.
- **Level scale:** school = Grade 1–12; language = Beginner. **Proposal:** map grade bands to CEFR only after objective-level review.
- **Skill aliases:** listening comprehension ↔ listening; oral communication ↔ speaking; reading comprehension ↔ reading; written expression ↔ writing; word knowledge ↔ vocabulary; grammar use ↔ grammar. **Proposal.**
- **Vocabulary overlap:** **not verified** from populated school lesson content in this run.
- **Shareable content:** vocabulary IDs, skill aliases and level mappings may be shared by reference; do not merge school lessons with course lessons.

### 3. Chinese school subject ↔ Mandarin Basics (`chinese-basics`)
- **Topics both teach:** school-side Chinese subject is **not present in the current repository school subject seed**; therefore no school Chinese subject match is verified. The language course has an HSK1 pilot covering greetings/courtesy, people/names, school/friends, numbers/age, family/home, time/dates, food/shopping, places/positions, transport/daily life, descriptions/weather, and likes/wants/abilities.
- **Level scale:** language = HSK 2.0 Level 1 in the repository pilot; school-side Chinese grade scale = **not verified**. **Proposal:** do not create a grade↔HSK mapping until a Chinese school subject is added/verified by the school curriculum owner.
- **Skill aliases:** proposal only; target listening/reading/writing/speaking/vocabulary/grammar concepts against actual school skills when available.
- **Vocabulary overlap:** language side has 150 HSK1 words; school-side overlap is **not verified**.
- **Shareable content:** proposal for future shared vocabulary/skill/level references, not shared lesson bodies.

### 4. French school subject ↔ matching language course
- **Topics both teach:** French is assigned in grades 10–12 in the school seed. No matching French language course was verified in the repository language-course inventory.
- **Level scale:** school = Grade 10–12; matching course level = **not verified**.
- **Skills/vocabulary/content:** **not verified**. No mapping should be created until a matching course exists.

## Proposed bridge record

For each verified overlap, use a read-only mapping/report concept with:
`school_subject_id`, `school_grade_band`, `school_term/unit/lesson/skill_id`, `language_course_id`, `language_level`, `language_unit/lesson/vocabulary/exercise_id`, `skill_alias`, `level_mapping`, `evidence`, `confidence`, `status`.

`status` must remain **proposal** until the owner approves a cross-system implementation.

## What must stay separate

- School curriculum publication, school lesson content, assessments, attempts and student records.
- Language course sequencing, language exercises, vocabulary and course progress.
- Live database and server state.
- Student names, results and other real user data.

The first safe implementation should be a mapping/reference layer or report, not content duplication or a schema/data merge.