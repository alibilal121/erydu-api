# README: Read-only review report for Chinese HSK1 Unit 9; no learner-facing or production data was changed.

## Review scope
- Language: Chinese
- Unit: hsk1-u09 — Getting Around & Daily Life
- Level: HSK1
- Source reviewed: repository HSK1 content builder in `scripts/seed-hsk1.js` and vocabulary/sentence data in `scripts/data/hsk1.js`.
- Review checks: missing correct answer; more than one correct answer; correct answer absent from options; hint giving away the answer; English text in an Arabic field; audio text/key mismatch.

## Findings

### 1. No confirmed single-answer option errors
The Unit 9 `multiple-choice` and `listening` builders construct one `correct_answer` from the target word/meaning and place that value in the shuffled options array. The distractors are selected from words other than the target, so the builder does not intentionally create duplicate target options.

### 2. No confirmed audio/key mismatch in listening items
The `listening` builder uses the target Chinese word as the audio source through `finish()`, while `correct_answer` is the corresponding English meaning from `W[zh]`. This matches the exercise contract: the learner hears the Chinese word and selects its meaning.

### 3. Matching items use a special sentinel
Unit 9 contains `matching` exercises whose `correct_answer` is `all-pairs`, while `options` contains flattened character/meaning or character/pinyin pairs. This is not a conventional single-option answer and should not be judged by the multiple-choice rule. The seed builder explicitly creates this format. I did not find a dedicated matching grader/validator in the repository search available to this run, so the exact runtime grading behavior is **not verified**.

### 4. Word-order hints are instructional, not answer-complete
Unit 9 word-order exercises use hints such as `Starts with: <first token>`. The hint narrows the first position but does not disclose the complete ordered answer. No confirmed answer-giveaway was found.

### 5. Arabic-field check not applicable to the seed rows
The HSK1 seed builder does not populate Arabic feedback fields for these existing exercises. Therefore there is no Arabic field in this source data in which English text could be incorrectly stored. This specific check is **not verified against live/database rows**.

## Conclusion
No confirmed blocking content error was found in the Unit 9 seed-generated exercise definitions from the repository sources inspected. The only item needing follow-up is verification of the `matching` type's runtime grader/validator because its intentional `all-pairs` answer is not one of the flattened option values.

## Verification limits
- Live server/database data: not verified.
- Runtime matching grader/validator: not verified.
- Frontend rendering and audio playback: not verified.
- `npm test`: not run in this connector environment.
