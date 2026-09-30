# English A1: hand-over (read this first)

This branch contains the finished English A1 content and everything needed to load it. It replaces the agent's curriculum drafts (`agent/english-content-lead/curriculum-a1`), which were template-generated and had vocabulary on the wrong lessons.

## What is here

| What | Where |
|---|---|
| Hand-written lessons, 10 units, 90 lessons, 604 words | `scripts/data/english-a1/unit01.js` ... `unit10.js` |
| Engine + validator (builds the exercises, refuses bad data) | `scripts/data/english-a1/engine.js` |
| Exercise mix per lesson | `scripts/data/english-a1/profiles.js` |
| Loader (dry-run by default, `--apply` needs the owner's go + a backup) | `scripts/seed-english-a1.js` |
| Curriculum document, generated from the data | `docs/english/CURRICULUM-A1.md` (`node scripts/build-english-curriculum-doc.js`) |
| Tests | `__tests__/englishA1.test.js` (and `__tests__/answerGrader.test.js` for the grader) |

## How to change the content

1. Edit the unit file (each word is `en|ar|part of speech|example|example in Arabic`).
2. `node scripts/seed-english-a1.js --print` - the validator says exactly what is wrong (a word used before it is taught, a word new twice, an objective that is not "I can ...", a fill-blank with a duplicate option).
3. `npm test`.
4. `node scripts/build-english-curriculum-doc.js` to refresh the document.

## Loading it (owner only)

```
node scripts/seed-english-a1.js            # dry run: reads the database, prints what would change
node scripts/seed-english-a1.js --apply    # after the owner says "go" and a fresh mysqldump exists
```

It only inserts or updates rows whose id starts with `eng-a1-`. It changes no other course, no progress, no XP. It needs the course `english-essentials` to exist. Running it twice gives the same result.

## What the English agent should do next (docs only, no code)

- Do NOT rewrite the curriculum. Review the content instead: a fluent English speaker checks the sentences and an Arabic speaker checks the Arabic (see `docs/english/OWNER-FEEDBACK.md`, "reviewer" is still TBD).
- Propose story and role-play content for the plan in `CURRICULUM-A1.md`, using only words taught by that unit.
- Propose A2 units the same way (units and lessons first, no code).

## Known limits (not hidden)

- Audio uses the old text-to-speech link (the web app speaks it with the browser voice; the Flutter app has no fallback yet). Recorded audio is a separate step.
- Meanings are Arabic only. A different learner language needs new translation columns.
- Stories and role-plays are planned, not built.
- The Flutter app is unchanged except one line for word order (`fix/word-order-spaces`). `flutter analyze` and `flutter test` are not run in the cloud.
- The word-order fix and the grader (`fix/answer-grading`) must be merged and deployed BEFORE English goes live, or every English word-order question is marked wrong.
