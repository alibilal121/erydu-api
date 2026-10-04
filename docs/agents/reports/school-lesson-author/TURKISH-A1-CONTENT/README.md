# Turkish A1 content production — authored draft

Owner request: create the remaining planned courses and replace their recordings with the approved preview voice; no further billing. This branch advances real Turkish content. It does not claim all languages or levels are finished.

## Files and actual counts
- `turkish-a1-content.json`: 12 units, 48 lessons, 504 exercises, 187 new vocabulary/chunk items, 12 guidebooks and 12 guided dialogue activities.
- `turkish-banks.txt` and `turkish-examples.json`: original Turkish material with English/Arabic meanings and examples. No textbook exercises, dialogues or recordings copied.
- `syllabus.json`: previously drafted Turkish syllabus used as the ordering input.
- `build_turkish.py`: deterministic, offline draft assembly. No database/network access or invented audio URLs.
- `check_turkish.py`: validates IDs, vocabulary links, titles/support fields, lesson sizes, lesson-role introduction caps, retrieval and checkpoint outcome coverage.
- `summary.json`: machine-readable counts.

All 187 vocabulary items have English/Arabic translations and examples. Every exercise has English/Arabic instructions, hints and feedback. Each speaking exercise declares `tr-TR`. Listening tasks carry an exact transcript.
The final review unit introduces zero new vocabulary. The 11 teaching units introduce 10+4+3 items each; 260 exercises are marked as retrieval.
The draft carries English, Arabic and Turkish course/unit/lesson titles and declared can-do outcomes.
No script can publish or load these files. `is_published=0` and the release status is explicitly blocked.

## Verification actually run
Local and server content-integrity checks: passed.
Local and server Python source compilation: passed.
Official repo course audit:
`node scripts/audit-course-draft.js docs/agents/reports/school-lesson-author/TURKISH-A1-CONTENT/turkish-a1-content.json`
Result: **96 failures, 0 warnings**. Every failure is R5, a listening item without audio. Audit is NOT passing. It was not masked with fake URLs or unrelated sample recordings.
The initial draft also had seven duplicate-option failures and an answer-leaking hint. These were corrected and the audit re-run.
48 speaking tasks, 187 vocabulary items, guidebook phrases, dialogue lines and vocabulary examples also require real audio; the R5 audit only detects the 96 missing listening URLs.
No fluent review or platform walkthrough was performed. No native, CEFR, quality-gate or publish sign-off is claimed.

## Standards and unresolved plan requirements
Approved Turkish theme/grammar spine: `docs/agents/languages/lang/TR.md`.
[Official YEE A1 publication page](https://yee.org.tr/tr/yayinlar/yedi-iklim-turkce-a1-ders-kitabi) verified that its teaching set is organized with CEFR levels and life domains. No teaching text copied. Exact grammar/word alignment of our draft with the official A1 specifications remains NOT VERIFIED.
The authoring material needs per-unit naturalness, distractor plausibility, transfer vocabulary, grammar sequencing and Arabic review.
The plan contains conflicting vocabulary requirements: lesson roles allow at most 17 new items per teaching unit, but the level table asks for 290–360 core items. This draft follows the lower lesson caps (187 over 11 teaching units) and therefore does NOT meet the 290–360 core target. This is an unresolved G3 curriculum decision; 187 is not relabelled as 330.
Arabic match-option labels are supplied in metadata, but the current reader does not localize those answer options. The draft explicitly flags that platform gap; learner Arabic behavior is not certified.
Guidebook and dialogue shapes are draft authoring structures, not a tested database-import contract.
No licensed Hear-it clips are included. Extra checkpoint recognition items are used instead.

## Audio constraint verified in this continuation
Owner allowed a free quote only for the existing missing-speaking targets; no generation or credit spending.
The approved preview engine is the Higgsfield ElevenLabs adapter and the previously used Ainsley preset. Underlying ElevenLabs version and native accent accuracy remain unverified.
Two cost preflights for combined, unique existing speaking targets returned:
- English, 3,765 characters: **11.4 credits**.
- Spanish, 1,424 characters: **4.35 credits**.
- Total **15.75 credits**, compared with **6.55 existing credits**.

This is a quote for two combined normal-speed batches of the existing missing targets, not the full catalogue, not slower versions and not this new Turkish content. Splitting and verifying exercise-sized recordings may change the practical total. No jobs were submitted.
The first combined 5,190-character request exceeded the provider's 5,000-character limit and returned a validation error; it generated nothing. Splitting by language produced the quotes above.
No new billing, subscription, trial, purchase or audio generation was performed. Existing recordings were preserved.
The initial approval-review rejection of the non-public quote payload was resolved when the owner explicitly allowed the free quote. No bypass was used.

## What is still unfinished
- Audio production and pronunciation review.
- Fluent Turkish/Arabic review, framework/level review and web/app walkthrough.
- Core vocabulary-count reconciliation, matching-option localization and tested import.
- Publication of Turkish A1.
- Actual content for Arabic, French, German, Japanese and Korean; their existing files remain syllabi.
- Additional levels of all planned languages.
- Replacement of the existing full audio catalogue.

No live course/database/runtime files changed. No merge performed. This is substantive draft progress, not a completed live course.

API regression verification: Node 22 Jest completed successfully: 21 suites, 173 tests passed. This does not certify Turkish language accuracy or release readiness.
