# Spanish A1 repaired draft — WP-ES-A1-REP-01

This is a review copy, not live course data. Spain Spanish (D3 / es-ES) is the intended variety. No new exercise IDs, course IDs, lessons or vocabulary records were created. Native accuracy and distractor ambiguity still require lang-accuracy-reviewer; this mechanical audit does not certify CEFR coverage or pronunciation.

## Checks actually run

The unchanged main scripts/audit-course-draft.js was run locally on the original fenced JSON and this repaired JSON. Before: **72 failures, 61 warnings**, 2/48 lessons without a failure. After: **0 failures, 0 warnings**, 48/48 lessons without a failure. The 70 reported IDs are exactly 26 R2 duplicates and 44 R1 fill-bank defects. Two additional R3 defects affect the email lesson's ex04/ex09. All 504 IDs and their order are preserved. Structure stays 12 units / 48 lessons / 504 exercises / 144 vocabulary entries.

True/false is now 24 true / 24 false, with 2 true and 2 false in every unit. The 48 sentence-builder exercises become word-order. Repeated function words use phrase tiles rather than deleting essential words. The email address retains its dot. Completed fill prompts receive an actual blank. All 504 hints now include a relevant lesson context and task strategy; the script's R6 and R10 warnings are zero. Distractors retain existing same-unit wording where possible and need human ambiguity review.

Audio URLs are preserved. Audio assets, availability, licence, TTS quality, speaking grading, app playback, browser layout, live exercises and a native Spanish review are **NOT VERIFIED**. No database, merge or deploy was performed. Unit / lesson title localization is handled by the separate title work packages.

## Live SQL constraint

Owner L4 permits only question/options/correct_answer/hint/metadata UPDATEs. It prohibits changing type. Therefore a later L4-only SQL file cannot reproduce these 48 sentence-builder-to-word-order conversions. **OWNER NEEDED** for live type changes; do not claim the deployed course passes the app-type check without addressing this. Draft repair is allowed under item 6.

## Reported defect membership

### 26 duplicate-option IDs

- spa-a1-u02-l02-ex03
- spa-a1-u03-l03-ex03
- spa-a1-u03-l04-ex03
- spa-a1-u03-l04-ex04
- spa-a1-u03-l04-ex09
- spa-a1-u04-l02-ex04
- spa-a1-u04-l02-ex09
- spa-a1-u05-l02-ex03
- spa-a1-u05-l02-ex04
- spa-a1-u05-l02-ex09
- spa-a1-u05-l03-ex04
- spa-a1-u05-l03-ex09
- spa-a1-u05-l04-ex03
- spa-a1-u07-l02-ex04
- spa-a1-u07-l02-ex09
- spa-a1-u07-l03-ex03
- spa-a1-u08-l02-ex08
- spa-a1-u08-l03-ex03
- spa-a1-u08-l04-ex04
- spa-a1-u08-l04-ex09
- spa-a1-u11-l01-ex08
- spa-a1-u11-l02-ex03
- spa-a1-u11-l03-ex03
- spa-a1-u11-l04-ex03
- spa-a1-u12-l02-ex04
- spa-a1-u12-l02-ex09

### 44 missing-answer IDs

- spa-a1-u01-l01-ex10
- spa-a1-u01-l02-ex10
- spa-a1-u01-l03-ex10
- spa-a1-u01-l04-ex10
- spa-a1-u02-l01-ex10
- spa-a1-u02-l03-ex10
- spa-a1-u02-l04-ex10
- spa-a1-u03-l01-ex10
- spa-a1-u03-l03-ex10
- spa-a1-u03-l04-ex10
- spa-a1-u04-l01-ex10
- spa-a1-u04-l02-ex10
- spa-a1-u04-l03-ex10
- spa-a1-u04-l04-ex10
- spa-a1-u05-l01-ex10
- spa-a1-u05-l02-ex10
- spa-a1-u05-l03-ex10
- spa-a1-u05-l04-ex10
- spa-a1-u06-l02-ex10
- spa-a1-u06-l03-ex10
- spa-a1-u06-l04-ex10
- spa-a1-u07-l01-ex10
- spa-a1-u07-l02-ex10
- spa-a1-u07-l03-ex10
- spa-a1-u07-l04-ex10
- spa-a1-u08-l01-ex10
- spa-a1-u08-l02-ex10
- spa-a1-u08-l04-ex10
- spa-a1-u09-l01-ex10
- spa-a1-u09-l02-ex10
- spa-a1-u09-l03-ex10
- spa-a1-u09-l04-ex10
- spa-a1-u10-l01-ex10
- spa-a1-u10-l02-ex10
- spa-a1-u10-l03-ex10
- spa-a1-u10-l04-ex10
- spa-a1-u11-l01-ex10
- spa-a1-u11-l02-ex10
- spa-a1-u11-l03-ex10
- spa-a1-u11-l04-ex10
- spa-a1-u12-l01-ex10
- spa-a1-u12-l02-ex10
- spa-a1-u12-l03-ex10
- spa-a1-u12-l04-ex10

## Changed exercises (all 504, including contextual hint changes)

| ID | Problem / change | Fields changed |
|---|---|---|
| spa-a1-u01-l01-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u01-l01-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u01-l01-ex03 | Remove literal escape slashes around quotes; Show an actual blank instead of the completed sentence; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u01-l01-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u01-l01-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u01-l01-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u01-l01-ex07 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u01-l01-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u01-l01-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u01-l01-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u01-l02-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u01-l02-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u01-l02-ex03 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u01-l02-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u01-l02-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u01-l02-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u01-l02-ex07 | Remove literal escape slashes around quotes; R9 replace proposed meaning with an incorrect same-unit meaning; answer false; R10 replace filler with contextual task strategy | question, correct_answer, hint |
| spa-a1-u01-l02-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u01-l02-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u01-l02-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u01-l03-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u01-l03-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u01-l03-ex03 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u01-l03-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u01-l03-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u01-l03-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u01-l03-ex07 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u01-l03-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u01-l03-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u01-l03-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u01-l04-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u01-l04-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u01-l04-ex03 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u01-l04-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u01-l04-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u01-l04-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u01-l04-ex07 | Remove literal escape slashes around quotes; R9 replace proposed meaning with an incorrect same-unit meaning; answer false; R10 replace filler with contextual task strategy | question, correct_answer, hint |
| spa-a1-u01-l04-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u01-l04-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u01-l04-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u01-l04-ex11 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u01-l04-ex12 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u02-l01-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u02-l01-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u02-l01-ex03 | Remove literal escape slashes around quotes; Show an actual blank instead of the completed sentence; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u02-l01-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u02-l01-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u02-l01-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u02-l01-ex07 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u02-l01-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u02-l01-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u02-l01-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u02-l02-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u02-l02-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u02-l02-ex03 | R2 duplicate options; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u02-l02-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u02-l02-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u02-l02-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u02-l02-ex07 | Remove literal escape slashes around quotes; R9 replace proposed meaning with an incorrect same-unit meaning; answer false; R10 replace filler with contextual task strategy | question, correct_answer, hint |
| spa-a1-u02-l02-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u02-l02-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u02-l02-ex10 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u02-l03-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u02-l03-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u02-l03-ex03 | Remove literal escape slashes around quotes; Show an actual blank instead of the completed sentence; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u02-l03-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u02-l03-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u02-l03-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u02-l03-ex07 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u02-l03-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u02-l03-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u02-l03-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u02-l04-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u02-l04-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u02-l04-ex03 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u02-l04-ex04 | Remove literal escape slashes around quotes; Rebuild exact target tiles; group repeated words with adjacent words; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u02-l04-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u02-l04-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u02-l04-ex07 | Remove literal escape slashes around quotes; R9 replace proposed meaning with an incorrect same-unit meaning; answer false; R10 replace filler with contextual task strategy | question, correct_answer, hint |
| spa-a1-u02-l04-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u02-l04-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; Rebuild exact target tiles; group repeated words with adjacent words; R10 replace filler with contextual task strategy | type, question, options, hint |
| spa-a1-u02-l04-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Preserve the dot in the email answer; Show an actual blank instead of the completed sentence; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, correct_answer, hint |
| spa-a1-u02-l04-ex11 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u02-l04-ex12 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u03-l01-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u03-l01-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u03-l01-ex03 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u03-l01-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u03-l01-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u03-l01-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u03-l01-ex07 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u03-l01-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u03-l01-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u03-l01-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u03-l02-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u03-l02-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u03-l02-ex03 | Remove literal escape slashes around quotes; Show an actual blank instead of the completed sentence; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u03-l02-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u03-l02-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u03-l02-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u03-l02-ex07 | Remove literal escape slashes around quotes; R9 replace proposed meaning with an incorrect same-unit meaning; answer false; R10 replace filler with contextual task strategy | question, correct_answer, hint |
| spa-a1-u03-l02-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u03-l02-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u03-l02-ex10 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u03-l03-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u03-l03-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u03-l03-ex03 | R2 duplicate options; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u03-l03-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u03-l03-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u03-l03-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u03-l03-ex07 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u03-l03-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u03-l03-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u03-l03-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u03-l04-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u03-l04-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u03-l04-ex03 | R2 duplicate options; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u03-l04-ex04 | R2 duplicate options; Remove literal escape slashes around quotes; Rebuild exact target tiles; group repeated words with adjacent words; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u03-l04-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u03-l04-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u03-l04-ex07 | Remove literal escape slashes around quotes; R9 replace proposed meaning with an incorrect same-unit meaning; answer false; R10 replace filler with contextual task strategy | question, correct_answer, hint |
| spa-a1-u03-l04-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u03-l04-ex09 | R2 duplicate options; Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; Rebuild exact target tiles; group repeated words with adjacent words; R10 replace filler with contextual task strategy | type, question, options, hint |
| spa-a1-u03-l04-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u03-l04-ex11 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u03-l04-ex12 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u04-l01-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u04-l01-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u04-l01-ex03 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u04-l01-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u04-l01-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u04-l01-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u04-l01-ex07 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u04-l01-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u04-l01-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u04-l01-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u04-l02-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u04-l02-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u04-l02-ex03 | Remove literal escape slashes around quotes; Show an actual blank instead of the completed sentence; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u04-l02-ex04 | R2 duplicate options; Remove literal escape slashes around quotes; Rebuild exact target tiles; group repeated words with adjacent words; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u04-l02-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u04-l02-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u04-l02-ex07 | Remove literal escape slashes around quotes; R9 replace proposed meaning with an incorrect same-unit meaning; answer false; R10 replace filler with contextual task strategy | question, correct_answer, hint |
| spa-a1-u04-l02-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u04-l02-ex09 | R2 duplicate options; Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; Rebuild exact target tiles; group repeated words with adjacent words; R10 replace filler with contextual task strategy | type, question, options, hint |
| spa-a1-u04-l02-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u04-l03-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u04-l03-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u04-l03-ex03 | Remove literal escape slashes around quotes; Show an actual blank instead of the completed sentence; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u04-l03-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u04-l03-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u04-l03-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u04-l03-ex07 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u04-l03-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u04-l03-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u04-l03-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u04-l04-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u04-l04-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u04-l04-ex03 | Remove literal escape slashes around quotes; Show an actual blank instead of the completed sentence; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u04-l04-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u04-l04-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u04-l04-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u04-l04-ex07 | Remove literal escape slashes around quotes; R9 replace proposed meaning with an incorrect same-unit meaning; answer false; R10 replace filler with contextual task strategy | question, correct_answer, hint |
| spa-a1-u04-l04-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u04-l04-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u04-l04-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u04-l04-ex11 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u04-l04-ex12 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u05-l01-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u05-l01-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u05-l01-ex03 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u05-l01-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u05-l01-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u05-l01-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u05-l01-ex07 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u05-l01-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u05-l01-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u05-l01-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u05-l02-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u05-l02-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u05-l02-ex03 | R2 duplicate options; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u05-l02-ex04 | R2 duplicate options; Remove literal escape slashes around quotes; Rebuild exact target tiles; group repeated words with adjacent words; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u05-l02-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u05-l02-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u05-l02-ex07 | Remove literal escape slashes around quotes; R9 replace proposed meaning with an incorrect same-unit meaning; answer false; R10 replace filler with contextual task strategy | question, correct_answer, hint |
| spa-a1-u05-l02-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u05-l02-ex09 | R2 duplicate options; Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; Rebuild exact target tiles; group repeated words with adjacent words; R10 replace filler with contextual task strategy | type, question, options, hint |
| spa-a1-u05-l02-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u05-l03-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u05-l03-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u05-l03-ex03 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u05-l03-ex04 | R2 duplicate options; Remove literal escape slashes around quotes; Rebuild exact target tiles; group repeated words with adjacent words; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u05-l03-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u05-l03-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u05-l03-ex07 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u05-l03-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u05-l03-ex09 | R2 duplicate options; Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; Rebuild exact target tiles; group repeated words with adjacent words; R10 replace filler with contextual task strategy | type, question, options, hint |
| spa-a1-u05-l03-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u05-l04-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u05-l04-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u05-l04-ex03 | R2 duplicate options; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u05-l04-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u05-l04-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u05-l04-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u05-l04-ex07 | Remove literal escape slashes around quotes; R9 replace proposed meaning with an incorrect same-unit meaning; answer false; R10 replace filler with contextual task strategy | question, correct_answer, hint |
| spa-a1-u05-l04-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u05-l04-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u05-l04-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u05-l04-ex11 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u05-l04-ex12 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u06-l01-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u06-l01-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u06-l01-ex03 | Remove literal escape slashes around quotes; Show an actual blank instead of the completed sentence; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u06-l01-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u06-l01-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u06-l01-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u06-l01-ex07 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u06-l01-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u06-l01-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u06-l01-ex10 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u06-l02-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u06-l02-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u06-l02-ex03 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u06-l02-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u06-l02-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u06-l02-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u06-l02-ex07 | Remove literal escape slashes around quotes; R9 replace proposed meaning with an incorrect same-unit meaning; answer false; R10 replace filler with contextual task strategy | question, correct_answer, hint |
| spa-a1-u06-l02-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u06-l02-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u06-l02-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u06-l03-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u06-l03-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u06-l03-ex03 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u06-l03-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u06-l03-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u06-l03-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u06-l03-ex07 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u06-l03-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u06-l03-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u06-l03-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u06-l04-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u06-l04-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u06-l04-ex03 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u06-l04-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u06-l04-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u06-l04-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u06-l04-ex07 | Remove literal escape slashes around quotes; R9 replace proposed meaning with an incorrect same-unit meaning; answer false; R10 replace filler with contextual task strategy | question, correct_answer, hint |
| spa-a1-u06-l04-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u06-l04-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u06-l04-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u06-l04-ex11 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u06-l04-ex12 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u07-l01-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u07-l01-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u07-l01-ex03 | Remove literal escape slashes around quotes; Show an actual blank instead of the completed sentence; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u07-l01-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u07-l01-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u07-l01-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u07-l01-ex07 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u07-l01-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u07-l01-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u07-l01-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u07-l02-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u07-l02-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u07-l02-ex03 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u07-l02-ex04 | R2 duplicate options; Remove literal escape slashes around quotes; Rebuild exact target tiles; group repeated words with adjacent words; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u07-l02-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u07-l02-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u07-l02-ex07 | Remove literal escape slashes around quotes; R9 replace proposed meaning with an incorrect same-unit meaning; answer false; R10 replace filler with contextual task strategy | question, correct_answer, hint |
| spa-a1-u07-l02-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u07-l02-ex09 | R2 duplicate options; Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; Rebuild exact target tiles; group repeated words with adjacent words; R10 replace filler with contextual task strategy | type, question, options, hint |
| spa-a1-u07-l02-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u07-l03-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u07-l03-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u07-l03-ex03 | R2 duplicate options; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u07-l03-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u07-l03-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u07-l03-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u07-l03-ex07 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u07-l03-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u07-l03-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u07-l03-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u07-l04-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u07-l04-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u07-l04-ex03 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u07-l04-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u07-l04-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u07-l04-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u07-l04-ex07 | Remove literal escape slashes around quotes; R9 replace proposed meaning with an incorrect same-unit meaning; answer false; R10 replace filler with contextual task strategy | question, correct_answer, hint |
| spa-a1-u07-l04-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u07-l04-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u07-l04-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u07-l04-ex11 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u07-l04-ex12 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u08-l01-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u08-l01-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u08-l01-ex03 | Remove literal escape slashes around quotes; Show an actual blank instead of the completed sentence; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u08-l01-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u08-l01-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u08-l01-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u08-l01-ex07 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u08-l01-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u08-l01-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u08-l01-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u08-l02-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u08-l02-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u08-l02-ex03 | Remove literal escape slashes around quotes; Show an actual blank instead of the completed sentence; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u08-l02-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u08-l02-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u08-l02-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u08-l02-ex07 | Remove literal escape slashes around quotes; R9 replace proposed meaning with an incorrect same-unit meaning; answer false; R10 replace filler with contextual task strategy | question, correct_answer, hint |
| spa-a1-u08-l02-ex08 | R2 duplicate options; Replace duplicate pair with another unique pair from the same unit; R10 replace filler with contextual task strategy | options, hint |
| spa-a1-u08-l02-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u08-l02-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u08-l03-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u08-l03-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u08-l03-ex03 | R2 duplicate options; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u08-l03-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u08-l03-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u08-l03-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u08-l03-ex07 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u08-l03-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u08-l03-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u08-l03-ex10 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u08-l04-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u08-l04-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u08-l04-ex03 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u08-l04-ex04 | R2 duplicate options; Remove literal escape slashes around quotes; Rebuild exact target tiles; group repeated words with adjacent words; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u08-l04-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u08-l04-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u08-l04-ex07 | Remove literal escape slashes around quotes; R9 replace proposed meaning with an incorrect same-unit meaning; answer false; R10 replace filler with contextual task strategy | question, correct_answer, hint |
| spa-a1-u08-l04-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u08-l04-ex09 | R2 duplicate options; Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; Rebuild exact target tiles; group repeated words with adjacent words; R10 replace filler with contextual task strategy | type, question, options, hint |
| spa-a1-u08-l04-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u08-l04-ex11 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u08-l04-ex12 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u09-l01-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u09-l01-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u09-l01-ex03 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u09-l01-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u09-l01-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u09-l01-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u09-l01-ex07 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u09-l01-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u09-l01-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u09-l01-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u09-l02-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u09-l02-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u09-l02-ex03 | Remove literal escape slashes around quotes; Show an actual blank instead of the completed sentence; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u09-l02-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u09-l02-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u09-l02-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u09-l02-ex07 | Remove literal escape slashes around quotes; R9 replace proposed meaning with an incorrect same-unit meaning; answer false; R10 replace filler with contextual task strategy | question, correct_answer, hint |
| spa-a1-u09-l02-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u09-l02-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u09-l02-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u09-l03-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u09-l03-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u09-l03-ex03 | Remove literal escape slashes around quotes; Show an actual blank instead of the completed sentence; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u09-l03-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u09-l03-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u09-l03-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u09-l03-ex07 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u09-l03-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u09-l03-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u09-l03-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u09-l04-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u09-l04-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u09-l04-ex03 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u09-l04-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u09-l04-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u09-l04-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u09-l04-ex07 | Remove literal escape slashes around quotes; R9 replace proposed meaning with an incorrect same-unit meaning; answer false; R10 replace filler with contextual task strategy | question, correct_answer, hint |
| spa-a1-u09-l04-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u09-l04-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u09-l04-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u09-l04-ex11 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u09-l04-ex12 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u10-l01-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u10-l01-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u10-l01-ex03 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u10-l01-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u10-l01-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u10-l01-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u10-l01-ex07 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u10-l01-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u10-l01-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u10-l01-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u10-l02-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u10-l02-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u10-l02-ex03 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u10-l02-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u10-l02-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u10-l02-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u10-l02-ex07 | Remove literal escape slashes around quotes; R9 replace proposed meaning with an incorrect same-unit meaning; answer false; R10 replace filler with contextual task strategy | question, correct_answer, hint |
| spa-a1-u10-l02-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u10-l02-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u10-l02-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u10-l03-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u10-l03-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u10-l03-ex03 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u10-l03-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u10-l03-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u10-l03-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u10-l03-ex07 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u10-l03-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u10-l03-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u10-l03-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u10-l04-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u10-l04-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u10-l04-ex03 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u10-l04-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u10-l04-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u10-l04-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u10-l04-ex07 | Remove literal escape slashes around quotes; R9 replace proposed meaning with an incorrect same-unit meaning; answer false; R10 replace filler with contextual task strategy | question, correct_answer, hint |
| spa-a1-u10-l04-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u10-l04-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u10-l04-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u10-l04-ex11 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u10-l04-ex12 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u11-l01-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u11-l01-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u11-l01-ex03 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u11-l01-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u11-l01-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u11-l01-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u11-l01-ex07 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u11-l01-ex08 | R2 duplicate options; Replace duplicate pair with another unique pair from the same unit; R10 replace filler with contextual task strategy | options, hint |
| spa-a1-u11-l01-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u11-l01-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u11-l02-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u11-l02-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u11-l02-ex03 | R2 duplicate options; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u11-l02-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u11-l02-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u11-l02-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u11-l02-ex07 | Remove literal escape slashes around quotes; R9 replace proposed meaning with an incorrect same-unit meaning; answer false; R10 replace filler with contextual task strategy | question, correct_answer, hint |
| spa-a1-u11-l02-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u11-l02-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u11-l02-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u11-l03-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u11-l03-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u11-l03-ex03 | R2 duplicate options; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u11-l03-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u11-l03-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u11-l03-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u11-l03-ex07 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u11-l03-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u11-l03-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u11-l03-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u11-l04-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u11-l04-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u11-l04-ex03 | R2 duplicate options; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u11-l04-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u11-l04-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u11-l04-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u11-l04-ex07 | Remove literal escape slashes around quotes; R9 replace proposed meaning with an incorrect same-unit meaning; answer false; R10 replace filler with contextual task strategy | question, correct_answer, hint |
| spa-a1-u11-l04-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u11-l04-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u11-l04-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u11-l04-ex11 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u11-l04-ex12 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u12-l01-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u12-l01-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u12-l01-ex03 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u12-l01-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u12-l01-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u12-l01-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u12-l01-ex07 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u12-l01-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u12-l01-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u12-l01-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u12-l02-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u12-l02-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u12-l02-ex03 | Remove literal escape slashes around quotes; Show an actual blank instead of the completed sentence; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u12-l02-ex04 | R2 duplicate options; Remove literal escape slashes around quotes; Rebuild exact target tiles; group repeated words with adjacent words; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u12-l02-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u12-l02-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u12-l02-ex07 | Remove literal escape slashes around quotes; R9 replace proposed meaning with an incorrect same-unit meaning; answer false; R10 replace filler with contextual task strategy | question, correct_answer, hint |
| spa-a1-u12-l02-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u12-l02-ex09 | R2 duplicate options; Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; Rebuild exact target tiles; group repeated words with adjacent words; R10 replace filler with contextual task strategy | type, question, options, hint |
| spa-a1-u12-l02-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u12-l03-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u12-l03-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u12-l03-ex03 | Remove literal escape slashes around quotes; Show an actual blank instead of the completed sentence; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u12-l03-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u12-l03-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u12-l03-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u12-l03-ex07 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u12-l03-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u12-l03-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u12-l03-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u12-l04-ex01 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u12-l04-ex02 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u12-l04-ex03 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u12-l04-ex04 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u12-l04-ex05 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u12-l04-ex06 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
| spa-a1-u12-l04-ex07 | Remove literal escape slashes around quotes; R9 replace proposed meaning with an incorrect same-unit meaning; answer false; R10 replace filler with contextual task strategy | question, correct_answer, hint |
| spa-a1-u12-l04-ex08 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u12-l04-ex09 | Remove literal escape slashes around quotes; R8 use Flutter-supported word-order; R10 replace filler with contextual task strategy | type, question, hint |
| spa-a1-u12-l04-ex10 | R1 answer missing from bank; Remove literal escape slashes around quotes; Keep one exact answer and three distinct distractors; R10 replace filler with contextual task strategy | question, options, hint |
| spa-a1-u12-l04-ex11 | R10 replace filler with contextual task strategy | hint |
| spa-a1-u12-l04-ex12 | Remove literal escape slashes around quotes; R10 replace filler with contextual task strategy | question, hint |
