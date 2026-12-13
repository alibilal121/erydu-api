# Current beginner courses: author automatic recheck

WP: WP-ALL-BEGINNER-AUTHOR-REVIEW; issue #248.
Author: school-lesson-author; snapshot 2026-10-04 12:05 UTC.
This is an author-run automatic and field-coverage review. It is not an independent/native language or level approval.

## Verdict
All nine beginner courses now contain lessons, exercises, Arabic support and guidebooks. The plan is not finished. Fix the 70 Chinese tile-audit failures and missing English/Chinese target-title fields next. Missing recordings are deliberately deferred by the owner; higher levels, substantive language/level reviews, some localized answer labels and complete device checks still remain.

## Actual installed audit results
The current server scripts/audit-course-draft.js was run as a separate process on each fresh, read-only course snapshot. Exit 1 is a failed audit, including deliberately empty audio; no failure was silently suppressed.

| Course | Units / lessons / exercises | FAIL | WARN | Non-audio FAIL | Arabic question/hint/feedback coverage |
| --- | --- | --- | --- | --- | --- |
| Arabic | 12 / 48 / 504 | 96 | 0 | 0 | 504/504 |
| Chinese | 11 / 44 / 713 | 70 | 40 | 70 | 713/713 |
| English | 10 / 90 / 1,711 | 0 | 94 | 0 | 1,711/1,711 |
| French | 12 / 48 / 504 | 96 | 0 | 0 | 504/504 |
| German | 12 / 48 / 504 | 96 | 0 | 0 | 504/504 |
| Japanese | 12 / 48 / 504 | 96 | 0 | 0 | 504/504 |
| Korean | 12 / 48 / 504 | 96 | 0 | 0 | 504/504 |
| Spanish | 12 / 48 / 504 | 0 | 0 | 0 | 504/504 |
| Turkish | 12 / 48 / 504 | 96 | 0 | 0 | 504/504 |

The six newer courses each fail R5 on 96 intentionally empty listening recordings.
Chinese fails R3 on 70 original unspaced word-order answers without explicit word_order_tokens. Example: hsk1-u01-cp-e14 has options ["吗","你","好"] and answer "你好吗"; the legacy whitespace-based audit cannot infer the intended word boundaries. No wrong answer has been established by that audit failure alone.
English has 90 R7 lesson-size warnings and four R10 repeated-hint groups. Chinese has 39 R7 lesson-size warnings and one R10 repeated-hint group.
R10 examples: English "Starts with: I" occurs 64 times; Chinese "Starts with: 我" occurs 28 times. These still need editorial review, not filler text to make a counter disappear.
The CLI checks true/false balance across a course, not per unit; no per-unit balance approval is claimed.

## Coverage verified from current rows
- Every course/unit/lesson has English and Arabic titles. English and Chinese alone lack stored target-language title columns: two course names, 21 unit titles and 134 lesson titles. Other seven courses have all three.
- All 5,952 exercises have nonempty metadata.ar question, hint and feedback.
- Actual localizeExercise(row, 'ar') was audited too: zero R6 substring warnings. This is the script's >=4-character substring check, not a full semantic answer-leak review.
- All 2,160 vocabulary entries have dedicated Arabic meanings.
- Chinese's 150 vocabulary entries have no example sentences or Arabic example translations. The other courses' 2,010 entries have both.
- All 105 unit guidebooks serialize with nonempty title, grammar notes, phrases and tips in English and Arabic. Completeness does not certify the content's language accuracy or level.
- English remains 10 units / 90 lessons and Chinese 11 / 44. These legacy sizes are preserved; no IDs or completed lessons were renumbered or deleted.

## Mobile word-order finding clarified
Current Flutter exercise_screen.dart line 170 joins tiles without spaces. The installed server answerGrader intentionally ignores spaces/punctuation for word-order. Its real isCorrectAnswer function accepted compact correct examples in English, Turkish, French, Chinese, Japanese and Korean. Therefore a new mobile grading failure was not established; device gameplay and visible spacing still need checking.

## Audio checklist is separate evidence
PR #246 installs a READ ONLY recording manifest. It found 3,054 distinct resolved target text/locale pairs with missing slots, plus uncertain/support-language references.
Stored URL presence in this older course audit does not prove a static recording exists, plays, has good pronunciation or has cleared rights. No URL was fetched, no new voice was generated and no billing occurred.

## Next repair order
1. Add validated Chinese word_order_tokens to the 70 existing word-order records, preserving options, answers, IDs, other metadata and learner progress.
2. Fill only missing target-title columns for English and Chinese; preserve Arabic/English display fields.
3. Review repeated English/Chinese hint groups and documented legacy lesson-size exceptions.
4. Add Chinese vocabulary examples with bilingual support after content review.
5. Continue grading-safe support-language answer labels, full client/device checks, stories/culture and higher-level content.
6. Attach owner-supplied recordings through a guarded field-specific batch; images remain paused.

## Exact evidence and limits
- Private server output: /path/to/local/workspace/beginner-review-20261004T120500Z/
- Files: summary.json, findings.json, nine curriculum snapshots and nine actual CLI stdout reports. These curriculum-only snapshots are not committed.
- Database access: one consistent READ ONLY transaction; only courses, units, lessons, exercises, vocabulary and guidebooks. No learner/account/submission tables, DB writes, restart or deployment.
- Script used: recheck-beginners-20261004.js archived alongside this report.
- Native/independent language, CEFR/HSK/JLPT/TOPIK fit, rights, auditory quality, per-unit learner walkthrough and all physical-device tests: NOT VERIFIED / NOT RUN.
- No course or full-plan percentage of completion is invented. Beginner structural coverage is not full A1-C2/exam-level completion.
