# Japanese unit 2 — authoring review

WP-JA-N5-U02, issue #211. Original draft only; not imported or published.

Four lessons: names/countries, age/numbers, contact details, mixed checkpoint.
42 exercises, 24 vocabulary entries (including fixed expressions), one bilingual
grammar guide. Sara, Iraq, age 23 and sara@example.com are a fictional profile.
Unit 1 remains unchanged; its greeting and thanks IDs are explicit dependencies.
New IDs continue the architecture vocabulary sequence at v0018 through v0041.

Every teaching lesson includes two retrieval questions. Exercises use seven
existing playable formats. Japanese word-order items store canonical phrase
segments and preserve the email as one tile. Arabic matching support uses the
existing metadata contract; target-language multiple-choice answers remain
Japanese so answer comparison does not change with interface language.

## Verification

- Offline builder ran; reproducible bytes and stable IDs checked.
- Six Python tests passed: cross-lesson dependencies, retrieval, choices,
  matching, word-order/email segments, bilingual fields, audio policy and rebuild.
- Current audit-course-draft.js auditExercise run: 8 FAIL R5 missing listening
  recordings; 0 WARN. These failures remain release blockers, not waived passes.
- Native Japanese/Arabic review, level mapping, authenticated web and Flutter
  playthrough: not verified. No database importer, audio generation or deploy run.
- Existing whole API Jest suite: not rerun for these offline authoring files.

## Required before publication

1. Independent Japanese naturalness and Arabic support review, followed by level
   mapping and owner-web/owner-app acceptance.
2. Resolve contradictory plan limits: ARCHITECTURE requests 24–40 unit items but
   caps lesson contributions at 10+4+3=17. QUALITY allows 6–10 per teaching lesson.
   This draft proposes 10/8/6, explicitly pending that decision.
3. Supply and review eight listening recordings. Speaking/reference audio stays
   empty under owner instruction. No paid generation or browser voice fallback.
4. Verify Japanese ASR equivalents (kana, kanji, numeric spellings) before grading
   speaking. This draft records the concern; it does not claim implemented support.
5. Review script/reading aids and guidebook rendering on both clients.

Japan Foundation Irodori is used as a personal-information scope reference.
Its FAQ says it is daily-life teaching rather than JLPT preparation. This draft
does not establish full N5 coverage. No Irodori exercise, image or audio was copied.
Source links are listed in the authoring/content JSON. Units 3–12 remain unbuilt.
