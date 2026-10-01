# School ↔ Language Overlap Map

Status: proposal  
Owner: bridge-school-language  
Repository: erydu-api  
Source ref: current `main` branch at run time  
Live server/database: not verified

## How this map was built

Verified in the repository:

- School curriculum routes expose the hierarchy `stages → grades → branches → subjects → terms → units → lessons`.
- School lesson content uses published lesson blocks and school items; school skills are separate records with grade/subject scoping and prerequisite edges.
- Language course routes expose `courses → units → lessons → exercises`.
- The Chinese language seed defines course `chinese-basics`, HSK 1 content, 11 units, 150 canonical vocabulary items, sentence/word-order practice, listening, matching, true/false and speaking exercises.
- The language course row carries a level field, and the HSK1 seed explicitly treats the course as HSK 1.

Not verified in this run:

- The complete current list of school subjects and their populated lesson/skill rows.
- The complete current list of language courses beyond the verified Chinese HSK1 seed.
- Any live database values, learner data, or production content.

Because the repository inspection did not expose a complete school subject catalog in this run, rows below are limited to verified or clearly scoped proposals and are marked as proposals rather than facts.

## Proposed overlap rows

| Row | School subject | Matching language course | Shared topics | School level scale | Language level scale | Skill-name alignment | Shared vocabulary/content candidates | Status |
|---|---|---|---|---|---|---|---|---|
| 1 | Chinese language subject (school-side subject identity not verified) | `chinese-basics` | greetings, courtesy, people/names, school/friends, numbers/age, family/home, time/dates, food/shopping, places/positions, transport/daily life, descriptions/weather, likes/wants/abilities | Proposal: school grade bands via `grades` and subject/term/unit/lesson progression; exact grade rows not verified | HSK 1 (verified from seed); course row also has a level field | Proposal: school “reading”, “writing”, “listening”, “speaking”, “vocabulary”, “grammar” ↔ language exercise families and lesson objectives; exact school skill labels not verified | Reusable candidate vocabulary from HSK1 seed: greetings, pronouns, family, school, numbers, time, food, places, transport, weather, preferences. Reuse should be by shared IDs/references, not content merge | proposal |
| 2 | English language subject (school-side subject identity not verified) | Matching English course: not verified | Proposal: school English topics ↔ course units/lessons once an English course and current school rows are identified | Proposal: school grade bands ↔ course level scale; exact scales not verified | Not verified | Proposal: school literacy/oral skills ↔ course listening/speaking/reading/writing/vocabulary/grammar tags | Candidate shared items to be identified after repository data scan; do not copy student data | proposal |
| 3 | Arabic language subject (school-side subject identity not verified) | Matching Arabic course: not verified | Proposal: school Arabic topics ↔ course units/lessons once an Arabic course and current school rows are identified | Proposal: school grade bands ↔ course level scale; exact scales not verified | Not verified | Proposal: school reading/writing/grammar/oral skills ↔ course skill tags | Candidate shared terms/content to be identified after repository data scan; keep school and language content separate until owner approval | proposal |
| 4 | Any additional school language subject found in current data | Matching language course: not verified | Proposal: match by topic, level and skill only after both sides are enumerated | Proposal: school grade band ↔ course level scale | Not verified | Proposal: normalize synonymous skill labels through a mapping table/report | Candidate shared vocabulary and lesson references only after duplicate search | proposal |

## Proposed school-grade ↔ language-level mapping method

1. Treat school grade/subject placement as the source context, not as a replacement for a language proficiency scale.
2. Map each school grade band to a language-level range only as a proposal, based on observed lesson objectives and skills.
3. For Chinese, use HSK 1 as the first anchor because the repository explicitly seeds HSK1 content.
4. Do not infer a CEFR or HSK equivalence from grade number alone.
5. Record confidence and evidence per row once the actual school subject, lesson and skill rows are enumerated.

## Skill normalization proposal

Use a bridge report with one canonical concept and aliases, for example:

- listening comprehension ↔ listening
- oral production ↔ speaking
- reading comprehension ↔ reading
- written production ↔ writing
- word knowledge ↔ vocabulary
- grammar use ↔ grammar
- pronunciation/orthography ↔ pronunciation / writing-system handling

These are proposals only. Exact canonical IDs must come from the active school and language records.

## Reuse and separation rules

- Reuse shared vocabulary, skill mappings and level mappings by reference where possible.
- Do not merge school lesson content into language lessons, or language exercises into school lessons, without owner approval.
- Do not modify course data, school data, migrations or live records in this report.
- Never include student names, results or other real user data.
