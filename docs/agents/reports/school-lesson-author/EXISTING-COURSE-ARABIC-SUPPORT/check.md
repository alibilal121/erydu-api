# Existing English and Chinese Arabic support

Work packages: WP-EN-A1-AR-01 (#242), WP-ZH-H1-AR-01 (#241).

## Authored coverage

Curriculum-only live snapshots read 2026-10-04: English10units/90lessons/1711exercises/604vocabulary; Chinese11units/44lessons/713exercises/150vocabulary. No learner data, credentials or recordings exported. Each patch carries exact source identity/metadata and a snapshot fingerprint.

English:604dedicated Arabic vocabulary meanings and604Arabic example translations copied exactly from existing Arabic defaults.1711Arabic question/hint/feedback objects;53explicit original phrase translations fill gaps in stored sentence explanations.

Chinese:150original Arabic vocabulary meanings,35phrase translations,713Arabic question/hint/feedback objects. Existing filled Arabic fields, including the one existing composite pinyin/meaning option array, are preserved. Composite matching feedback separates Chinese characters/pinyin from Arabic meanings. No vocabulary examples invented where the original record has none.

Explicit source task patterns select authored instructions; no external translation endpoint. Target text is isolated with FSI/PDI; English fill-blank sentences are isolated separately from Arabic meaning. Arabic support hints do not copy inherited answer leaks, disclose full graded answers (for the audit's four-character threshold), or repeat one filler hint10+times. Two English listening hints that contained the answer in a lesson title were replaced with a neutral strategy and remain called out for review.

## Validation actually run

- python3 build_support.py:2424exercise support records,754vocabulary records; deterministic rebuild verified.
- python3 validate_support.py:all IDs, options, answers and existing metadata/Arabic support retained; Arabic text and balanced direction runs, Western digits, complete coverage, repeated-hint and full-answer leakage checks passed.
- python3 test_validation.py:11tests passed, including adversarial missing/duplicate IDs, answer/option changes, hint leakage, direction imbalance, locale changes and snapshot tampering.
- npm test -- --runInBand against main runtime plus this branch:22suites/183tests passed. New patch-planning tests cover both complete courses, idempotency, changed live grading, other-agent metadata and newer Arabic vocabulary edits. Initial checks caught array-reference comparisons in the preservation guard; corrected to deep equality.
- node --check passed on the planner, dated migration and Jest test.

The dated migration defaults to a READ ONLY preflight. --apply requires owner deployment authorization; it takes a restricted curriculum-fields backup before updates, locks source rows, verifies the complete plan before writing, changes only exercise metadata and dedicated Arabic vocabulary fields, checks readback and rolls back on error. Existing progress, question/answer/options, recordings, lesson counts and speech locales remain untouched. A second invocation safely plans no changes.

## What is not complete

These are authoring drafts, not native Arabic/Mandarin/English or level review. Independent G2/G3/G4 and authenticated web/Flutter/RTL G5 remain pending. Stored true-false answers are preserved, not independently certified by this patch. Hint checks do not prove absence of every semantic clue, and short-answer leakage below the existing audit threshold needs review.

English legacy base vocabulary meanings and many answer options are already Arabic. This patch fills dedicated Arabic fields; it does not invent604English definitions or change the existing grading bank. Chinese meaning-option banks remain English. Safe localized display labels with canonical graded values are a separate client/contract task. Existing defects in base hints, exercise mix and level mapping remain separate repairs.

No new audio or images, billing, higher-level content, source-language variety changes, exam/list certification, merges, school-agent changes or API restart. The HSK1 word identities and version are retained. Higher HSK version decisions remain separate.

Limited dictionary research: direct Cambridge publisher pages for 了, 很 and 小姐 returned403/unavailable; page contents NOT VERIFIED and not used as approval. The Arabic wording is original authoring based on the existing course meanings; nuanced particle/register entries require native review. No copied dictionary/example text or licensed audio.

## Files and execution

Shared reproducible authoring inputs/scripts/patches are in docs/agents/reports/school-lesson-author/EXISTING-COURSE-ARABIC-SUPPORT/. The planner is services/learning/arabicSupportPatch.js; the operator command is node migrations/2026-10-04-existing-course-arabic-support.js --check or --apply. Use normal application configuration; never print credentials or commit backups. Authored patch files keep live_applied:false as draft artifact provenance; any actual deployment is recorded separately.
