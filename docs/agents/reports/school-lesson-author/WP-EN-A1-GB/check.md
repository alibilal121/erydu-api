# English unit guidebook draft completion

Work package: WP-EN-A1-GB; issue #237.

## What was authored

10 guidebooks matched to the actual existing course unit IDs and titles. 33 original grammar/function notes and common mistakes, 66 paired target-language examples, 8–10 paired key phrases per unit, pronunciation practice cues and English/Arabic contrast tips. Support fields are separated into English and Arabic; target examples remain in the language being learned. English examples omit a redundant English translation instead of showing each sentence twice. No newly generated audio or images.

## Source and checks

Read-only server queries on 2026-10-04 confirmed zero guidebooks for this course and retrieved actual unit/lesson descriptors and sample exercises. source-units.json records only curriculum content, not learner data. Guidebooks preserve existing unit identities and do not alter course size, lessons, exercises, answers, vocabulary, learner progress or recordings.

Local npm test -- --runInBand: **22 suites / 183 tests passed**. Ten new package tests cover both courses: exact source-unit/lesson mapping, bilingual alignment, example counts, phrase bounds/uniqueness, language separation, no internal provenance in presentation and unapproved draft flags. Changed JS syntax check passed. The actual web normalizeGuidebook function was exercised offline for all 21 guides in both support locales; no object dumps or internal IDs appeared. Builder regeneration is byte-deterministic. Checks caught and corrected Arabic tokens leaking into English support fields.

Rebuild with python3 docs/agents/reports/school-lesson-author/EXISTING-COURSE-GUIDEBOOKS/author-guides.py --output-root docs/agents/reports/school-lesson-author. The builder has no database or network calls.

## Review and limitations

NOT_REVIEWED; not imported or deployed. These are original authoring examples matched to unit themes, not certified corpus excerpts or guaranteed already-taught vocabulary. Lexical coverage, naturalness, level sequencing and Arabic translations require independent G2/G3/G4 review. Chinese proper names are fictional; unit 10's 太…了 follows the current unit grammar descriptor even though 了 has its own vocabulary lesson in unit 11. That sequencing should be checked by the level mapper. Native tone/stress accuracy and recorded pronunciation of new example sentences are not verified.

The course's current exercise/vocabulary localization remains separate unfinished work. Source unit titles and descriptions already have Arabic variants. Existing dedicated metadata.ar and translation_ar coverage is incomplete; some English answers/default translations already contain Arabic, so missing separate fields does not mean all Arabic content is absent.

Independent client G5, authenticated web/Flutter rendering and RTL: not verified. No live data writes, API restart, merges, publication or billing. The API's unrelated school edits were preserved.

## Reference checks

Original course descriptors define scope; examples and wording are original authoring. British Council's official present-simple and past-simple reference pages were consulted for limited rule cross-checks (no copied exercises): https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/present-simple and https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/past-simple . Several direct Chinese Grammar Wiki pages returned 403/unavailable; those page contents were not verified and are not treated as proof of approval.


## Server verification — 2026-10-04

Exact authoring commit b8a9bff72ebe24d2841b262ef270161e3e32f3ce staged in /path/to/local/workspace/staging/language-20261004/guidebooks. Node 22 full mocked Jest suite: 22 suites/183 tests passed. Offline builder rebuilt 10 English guides/33 notes/66 examples and 11 Chinese guides/34 notes/68 examples. git diff --stat after regeneration was empty. Live API checkout remained at 615ddc2627001a6c59d57922cc92164c361d1313 with the same other-agent school edits; not reset/restarted/deployed. Database access was read-only curriculum inventory/schema queries, not learner-data reads or writes. Guides remain not imported and NOT_REVIEWED.
