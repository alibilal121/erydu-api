# Missing-language beginner production — draft syllabi and release gaps

Owner request: create missing languages, update existing courses and deploy. Checked 2026-10-03; GitHub school-lesson-author; server eryducom via Desktop Commander. Release log: erydu-api#193.

## What these files contain
Six syllabus-only drafts: Arabic A1, Turkish A1, French A1, German A1, Japanese N5 and Korean TOPIK1. Each names 12 units and 48 lesson outlines in English, Arabic and the target language, with grammar/function and sound/script focus, planned exercise mix, retrieval links and stable proposed IDs. Unit grammar/script order comes from the approved language-specific plan; lesson headings are original drafts. No coursebook text copied.

These are NOT completed courses: zero authored exercises, zero authored vocabulary lists, zero authored guidebooks and zero generated audio. No rows loaded; no new course published. Every JSON states syllabus-only and is_published=0. Titles and grammar grouping need G3 and fluent review. Japanese headings are teacher-facing; actual learner text must follow kana-first staging and provide reading aids. Arabic target vocabulary still needs A1 vowel marks.

## Actual existing-course inventory (read-only database query)
| Language | Units | Lessons | Exercises | Vocabulary | Guidebooks | Arabic vocabulary translations |
|---|---:|---:|---:|---:|---:|---:|
| Spanish | 12 | 48 | 504 | 144 | 12 | 0 |
| English | 10 | 90 | 1711 | 604 | 0 | 0 |
| Chinese | 11 | 44 | 713 | 150 | 0 | 0 |
| Arabic | 0 | 0 | 0 | 0 | 0 | 0 |
| Turkish | 0 | 0 | 0 | 0 | 0 | 0 |
| French/German/Japanese/Korean | no course | | | | | |

All 12 Spanish guidebooks have English grammar text, none have Arabic grammar text. Counts refer to the live database on this run, not source seed estimates.

## What was actually deployed
- API integration of ENG-01 and ENG-02: target-title fields, Arabic exercise support, vocabulary/guidebook Arabic storage and reading, English fallback. API PR #194; 192 tests/23 suites passed on server Node22.
- Web integration of ENG-01/02/12 based on the exact existing live commit: localized course title/lesson labels, target subtitles, guidebook reader, language-switch reload and RTL counters. daybook-web#22; reduced-thread direct Vite build passed. Existing live audio/lesson fixes preserved.
- Nullable schema migrations and Spanish English-base/target-title conversion applied twice. Public API confirms 12 unit and 48 lesson Arabic/target titles. Old assets retained and .htaccess unchanged.
- Backup: /path/to/local/workspace/backups/language-release-20261003T130948. No merge performed.

## Remaining plan work
| Work | Actual state |
|---|---|
| Six missing beginner courses | Syllabus outlines prepared here; content production not completed |
| Spanish exercise repair | Draft #172 / metadata SQL #173, not applied this run |
| Spanish Arabic exercises/vocabulary/guidebooks | Draft #174; requires fluent G2/G4 review before course release |
| English normalization | Mapping draft #177; Arabic vocabulary/exercises and guidebooks missing |
| Chinese HSK1 normalization | Mapping draft #178; Arabic support and guidebooks missing |
| Audio | Research draft #176; provider/budget, voices, licence manifest and audio files outstanding |
| HSK2+ | Research #175; owner must pin syllabus version/licence before production |
| Review/release | Named fluent reviewers, G2/G3/G4/G5 and learner walkthroughs not completed |
| New-language platform readiness | ENG-13 not completed; Japanese furigana/kana input, Korean Hangul/speech support must be checked |
| Further levels | Not authored; beginner completion is not full A1-B2/N5-N2/TOPIK1-4 coverage |
| Other engineering | ENG-03/04/05/06/07/08/09/11/13/14/16 not established as complete by this run |

## Curriculum arithmetic that needs G3 resolution
ARCHITECTURE section6 caps new items at L1=10, L2=4, L3=3, L4=0: at most17 per unit, or204 over12 units (187 if final unit is all review). Section8 instead targets290–360 core beginner items. These cannot both hold without changing new-item allocation or adding separately identified vocabulary-pack teaching. The syllabi preserve lesson-role caps and explicitly do not invent a330-word list. A level mapper must reconcile this before vocabulary/exercise production; no filler added to hit counts.

## Verification
RUN: server whoami, clean git checks, database table/column/count queries; API192 tests; syntax checks; web build; duplicate application of schema/title SQL; public course/unit/lesson requests; deployed HTML/new asset requests; six syllabus JSON/ID/title/mix/count validations.
NOT RUN: Flutter analyze/test/build; learner exercise walkthrough; native language/Arabic review; audio generation or listening; new-course load/publish; full course quality audit on these outlines (no exercise data).
Browser walkthrough NOT VERIFIED: in-app browser redirects to login; no credentials used. Mobile layout and authenticated guidebook/vocabulary behavior NOT VERIFIED.
