# Spanish construction exercises on mobile

The last live exercise audit flagged 48 Spanish sentence-builder items because
Flutter cannot render that type. This dated migration converts only the known
ex09 item in each of the 48 Spanish lessons to word-order, which web and Flutter
support. It preserves IDs, lesson links, questions, answers, metadata, progress,
XP and all existing media. Tiles are derived from the unchanged answer with
punctuation attached so joining the ordered tiles reproduces the answer exactly.
Duplicate grammatical words are retained. Tiles are shuffled deterministically.

## Guards and backup

The course must contain exactly 504 unique exercise IDs and all 48 expected
construction IDs. Unexpected types, changed content, malformed tiles, missing
words or inconsistent segmentation stop the transaction. The previous email
repair must already be applied. Each backup stores only the changed course
fields, never credentials or learner records. An existing backup cannot be
replaced. Restore requires the deployed type/options/answer still to match,
so it cannot overwrite later edits. Replay after conversion changes zero rows.

## Use on the server

Use the existing application DB module; do not open or print .env. Run a
read-only check first. Check freezes and back up before applying. Use a new
backup directory beneath ~/backups. Keep the live API checkout untouched;
this migration can run from an isolated checkout without restarting the API.

```sh
node migrations/2026-10-04-spanish-word-order.js DB_MODULE --check
node migrations/2026-10-04-spanish-word-order.js DB_MODULE --apply BACKUP_DIRECTORY
node migrations/2026-10-04-spanish-word-order.js DB_MODULE --check
# If verification fails:
node migrations/2026-10-04-spanish-word-order.js DB_MODULE --restore BACKUP_DIRECTORY
```

Use the server's working Node 22 runtime with UV_THREADPOOL_SIZE=1 and
--v8-pool-size=1 when needed. Record exact row count, backup path, before/after
audit and replay result in #193. Run server source tests before application.

## Verification so far

- 13 focused Jest tests passed: punctuation, duplicates, semantic guards,
  inventory guards, no-op replay, backup-first apply, exact restore and
  concurrent-edit refusal.
- Re-derived on the 504-row authored Spanish fixture with the prior email
  repair: 48 conversions; unchanged answers; replay zero.
- Node syntax check passed.
- Local full API suite attempted but stopped on sandbox EPERM while binding a
  test HTTP server. Server suite, live apply and Flutter interaction are pending.
- Does not certify native accuracy, CEFR coverage, audio or mobile layout.
