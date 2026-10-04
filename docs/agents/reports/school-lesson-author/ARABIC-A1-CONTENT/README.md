# Modern Standard Arabic A1 authored draft

This is an original, unpublished content draft, not a certified complete A1 course.

- 12 units, 48 lessons, 504 exercises, 187 vocabulary entries, 12 guidebooks.
- English interface titles and Arabic interface titles; Arabic target text remains Arabic.
- Arabic support includes paraphrased meanings, grammar notes, examples and dialogues.
- Vowel-marked MSA target sentences; alphabet joining-form references and short-vowel examples in the first two guidebooks.
- Listening and speaking recordings are deliberately empty under the owner's instruction. No paid generation was used.
- Answer choices are deterministically varied; IDs and correct answers remain stable.

## Verification

Python builder and structural check passed. Import/row/preflight Jest suite: 24 suites, 182 tests passed. Database preflight passed with zero collisions, zero existing units and zero missing required columns.

The official course audit still fails the 96 listening items because audio is empty. This is disclosed, not counted as a passing audio check.

## Required before publication

Independent fluent Arabic and support-text reviews are not verified. Full CEFR coverage, pronunciation assessment, handwriting assessment, numbers 0–100 and the complete vocabulary target remain incomplete or unverified. Alphabet reference charts are not a handwriting assessment. Browser/mobile course playthrough and microphone grading are not verified.

Import is transactional and draft-only: it preserves the existing arabic-foundations course ID, writes a backup before inserts and sets is_published=0. It never changes learner progress or publishes the course. Existing populated courses or colliding IDs are rejected.

## Rebuild

Run build_arabic.py then check_arabic.py from this folder. scripts/prepare-arabic-a1-rows.js serializes the draft into existing platform row contracts; guidebook phrases use phrase/translation fields and audio_url=null.
