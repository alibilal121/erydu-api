# Spanish answer-choice repair

The existing live Spanish A1 course had 44 choice items whose authored answer was absent from the options, 10 choice items with duplicate options, and two sentence-construction tiles that removed the dot from ana@example.com. The other 16 duplicate flags from the original audit were legitimate repeated construction words, not broken multiple-choice options.

## Applied change

- Insert the existing correct answer where missing, retaining three original distractors when there were four choices.
- Remove duplicate choice labels. Refuse unsupported option formats or fewer than two distinct choices.
- Repair only the two guarded email tiles to ana@example.com., matching the unchanged authored sentence.
- Deterministically vary the repaired choices. No new question, answer, learner progress, course ID or exercise ID is written.

Applied transactionally to 56 Spanish exercise rows. Backup: `/path/to/local/workspace/backups/spanish-options-20261003T211226Z/spanish-options-before.json`.

A second read-only repair check returned zero changes. The course remains published; this operation does not change publication status, recordings or guidebooks.

## Validation and limits

22 Jest suites / 179 tests passed, including duplicate removal, missing-answer insertion, replay, guarded email repair and transaction rollback on an unexpected course size. Preflight confirmed 504 existing Spanish exercises. The newer audit in PR #194 fixes null-metadata handling, accepts legitimate repeated construction tiles and validates complete unspaced Chinese tile arrangements.

A complete native Spanish/Arabic or CEFR review is not verified. Authenticated learner playthrough and mobile playthrough are not verified. The 48 sentence-builder tasks remain unsupported by Flutter's dedicated exercise renderer and are not made mobile-compatible by this option repair. No API restart or merge was performed.
