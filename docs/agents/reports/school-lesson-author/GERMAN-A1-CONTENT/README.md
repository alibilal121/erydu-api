# German A1 authored draft

Original Daybook content based on the approved German syllabus in PR #196.
12 units, 48 lessons, 504 exercises, 187 vocabulary entries with bilingual examples, 12 guidebooks and 12 transfer dialogues.
German target text, English support and Arabic support are separate. Speech locale: de-DE. Audio intentionally empty.

## Checks
```sh
python3 docs/agents/reports/school-lesson-author/GERMAN-A1-CONTENT/build_german.py
python3 docs/agents/reports/school-lesson-author/GERMAN-A1-CONTENT/check_german.py
node scripts/audit-course-draft.js docs/agents/reports/school-lesson-author/GERMAN-A1-CONTENT/german-a1-content.json
```
Integrity checks pass; official audit has 96 R5 missing-listening-audio failures and zero warnings. This is an owner-accepted audio exception, not a passing audio audit. 260 retrieval items and balanced true/false answers. All vocabulary examples and guidebooks have Arabic support.

## German-specific content
Sein for age; heißen and du/Sie; noun capitals, grammatical gender and plurals; mein/meine; present tense and separable aufstehen; verb-second order; es gibt with accusative; möchten; kein/nicht; respectful imperative; mit plus dative; predicate colours; modal verbs with final infinitives; tut weh; dürfen/müssen/sollen; taught haben/sein Perfekt examples.
Learn noun genders from the German noun, not its Arabic translation. Preserve umlauts and ß.

## Release limits
Authored draft, not a certified complete German A1 course.
Independent native German, CEFR and Arabic review: not verified.
Full syllabus coverage, all numbers 0–100, nationalities and calendar coverage, phonology, case ambiguity and dialogue transfer vocabulary: require reconciliation/review.
187 entries follow the 10+4+3 introduction caps; complete vocabulary scope remains unresolved.
Audio quality, Flutter and authenticated learner completion: not verified.
Keep publication off pending review. Only the owner merges.
Row preparation and preflight are offline/read-only; the transactional importer refuses existing courses and always creates an unpublished course with a rollback manifest before inserts.
Audio handoff #199 must be expanded for German after review; the existing 918-recording queue does not include this draft.

## Import verification
Imported as `german-a1` with publication off. Read-back verified 12 units, 48 lessons, 504 exercises, 187 vocabulary entries and 12 guidebooks. All 187 vocabulary entries have Arabic example translations and all 12 guides have Arabic grammar/phrases. Exercise and vocabulary recording counts are zero. Backup: /path/to/local/workspace/backups/german-draft-20261003T203000Z/german-draft-before.json. No existing course IDs or learner progress were changed.
