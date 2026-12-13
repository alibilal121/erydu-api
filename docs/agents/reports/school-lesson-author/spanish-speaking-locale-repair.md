# Spanish speaking locale repair — 2026-10-03

Read-only check found all 60 Spanish speaking exercises lacked metadata.lang. Existing English (187), Chinese (88), Turkish (48), French (48) and German (48) speaking rows had locale values.

Backed up the 60 Spanish metadata values to /path/to/local/workspace/backups/spanish-speech-locale-20261003/before.json.

Applied migrations/2026-10-03-spanish-speaking-locale.sql in a transaction.
First application updated 60 rows; second application updated zero. Read-back verified all 60 have es-ES.
Only missing locale fields were filled. Existing locales, exercise IDs, answer fields, audio URLs and learner progress were not modified by this migration.

An initial attempt stopped on a SQL comment-splitting parse error and rolled back without applying the update. Removed the comment separator and used a runner that strips full-line comments; the successful transaction and second application are the verified results.

This removes the legacy web player's zh-CN fallback for Spanish speaking rows. Actual browser speech grading and Flutter behavior: not verified.
No audio generated or billed. No API overwrite or restart: the live API checkout has unrelated school-service edits.

Rollback: use the private before.json manifest to restore only those exercise IDs' metadata with parameterized SQL, after checking the current metadata still equals the expected locale-only update. Do not overwrite later edits or restore user progress tables.
