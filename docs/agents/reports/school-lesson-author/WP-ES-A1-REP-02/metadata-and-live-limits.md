# Spanish A1 metadata and allowed repair SQL — WP-ES-A1-REP-02

Depends on draft repair PR #172. Branch starts from main and includes the repaired copy explicitly because that dependency is not merged. This new commit adds metadata to that same file, without altering its repaired answers or IDs. No live action or merge.

## Evidence

504/504 exercises have metadata.lang `es-ES`, a vocab_ids array, a task skill, and a can_do statement taken from their lesson's intended communication. **480 with nonempty vocab_ids; 24 without**. Links use exact normalized Spanish expressions evidenced in the question, target answer or option bank, constrained to the same unit's existing vocabulary. Distractors can also be reviewed vocabulary. These are lexical references, not claims of spaced-repetition scheduling or certified CEFR can-do alignment. Empty lists, if any, mean no same-unit lexical entry was evidenced; no fabricated IDs are substituted.

All referenced vocabulary IDs exist in the 144-entry source draft. Intended variety is Spain Spanish (D3), independent of a sentence's place names. Native dialect, accuracy, CEFR mapping and semantic completeness of links need reviewers.

The unchanged main audit script was actually run on this JSON: 0 failures / 0 warnings. The generated forward and rollback UPDATEs were executed in an in-memory SQLite model, adapting only MySQL utf8mb4 hex literals and null-safe equality syntax: **504 / 0 / 504 / 0** changed rows for apply, reapply, rollback, rerollback. Exact source allowed fields and unchanged types were restored. This is a data simulation, **not a MySQL/live run**.

## Deployment limits

Both SQL files update only question/options/correct_answer/hint/metadata by id. There are exactly 504 UPDATEs in each, all listed in defects-fixed.md. Every UPDATE requires all five source values still to match. There are no inserts, deletes, type updates or updates to other courses/user tables. Strings use hex utf8mb4 literals to preserve quotes, backslashes and accents without relying on sql_mode.

The rollback restores the original draft's five allowed fields only while all five migrated values still match. It will not overwrite later edits. Require a read-only comparison of the live 504 IDs and all source values before applying; if any differ or are absent, **STOP: OWNER NEEDED**, rather than claiming 504 rows changed. The migration runner must record summed affected rows; a transaction alone does not enforce the expected count. Backups and owner authorization remain mandatory.

**OWNER NEEDED:** overnight live authorization has expired. L4 excludes type changes, so the 48 live sentence-builder types would remain unchanged by this SQL. The draft's R8-zero result therefore cannot be claimed for live after applying this file. Do not apply until the owner decides how to handle type conversion. ENG-02 must be deployed for later Arabic support.

MySQL execution, live source equality, API exercise fetch comparison, Node error logs, audio, speaking grading, native Spanish review, Flutter/browser playback and actual SRS scheduling: **NOT VERIFIED / NOT RUN**. No credentials, live data writes, builds, deploys or merges in this item.

## Per-unit nonempty link coverage

| Unit | Nonempty vocab_ids | Exercises |
|---|---:|---:|
| spa-a1-u01 | 32 | 42 |
| spa-a1-u02 | 39 | 42 |
| spa-a1-u03 | 42 | 42 |
| spa-a1-u04 | 39 | 42 |
| spa-a1-u05 | 42 | 42 |
| spa-a1-u06 | 38 | 42 |
| spa-a1-u07 | 42 | 42 |
| spa-a1-u08 | 41 | 42 |
| spa-a1-u09 | 42 | 42 |
| spa-a1-u10 | 42 | 42 |
| spa-a1-u11 | 42 | 42 |
| spa-a1-u12 | 39 | 42 |
