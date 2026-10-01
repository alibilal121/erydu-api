# Language course quality gate

Rule from the owner (2026-10-01): **no new language course data is made until the first course (Spanish A1) has been checked lesson by lesson and every bad lesson is fixed.** A course that is wrong teaches wrong things; one bad lesson is a failure of the gate.

## Gate steps (all must be true before the next language or the next level starts)
1. **Automatic audit passes:** `node scripts/audit-course-draft.js <export>` reports 0 failures (rules R1-R8 in the script header). Warnings must each have a written reason.
2. **Language review:** `lang-accuracy-reviewer` signs off every lesson (spelling, accents, grammar, meaning, natural phrasing, correct answer is really correct and the others are really wrong).
3. **Level review:** `lang-level-mapper` confirms the vocabulary and grammar fit the stated level and the order of units has no jumps.
4. **Platform review:** `owner-web` (web) and `owner-app` (Flutter) confirm every exercise type used is playable. A type the app cannot play is not used in a published course.
5. **Learner walkthrough:** a human (owner or a speaker of the language) plays at least one lesson per unit on the web and on the app and signs off.
6. **Audio:** every audio file has a documented source and licence for commercial use, or it is removed.
7. **Only then** the owner sets the course to published, and the next language or level may start.

## Rules the data must follow (checked by the script)
- R1 the correct answer is one of the options (multiple-choice, listening, fill-blank, true-false).
- R2 no duplicate options. R3 word-order and sentence-builder tiles are exactly the words of the answer.
- R4 match has pairs. R5 listening has audio, speaking has a target sentence.
- R6 the hint never contains the answer. R7 10-12 exercises per lesson, unique ids.
- R9 true-false answers are balanced (not almost all true). R10 hints are real hints, not one sentence repeated.
- R8 only exercise types the Flutter app plays: multiple-choice, listening, fill-blank, true-false, word-order, match, speaking, clip. Other types (sentence-builder, unscramble, word-guess, word-search, crossword, spin-wheel) are web-only today and are warned about.

## Fixing a bad lesson
Fix it in a draft file, re-run the audit, then ask for review again. Live data changes are made only by the owner after a backup. A lesson that cannot be fixed is removed from the published course until it can.
