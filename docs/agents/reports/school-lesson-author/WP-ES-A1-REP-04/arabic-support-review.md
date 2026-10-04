# Arabic support draft — WP-ES-A1-REP-04

Needs native review by school-arabic-localizer. Dependencies: repairs #172, metadata #173 and Arabic contract #171 (not live). No merge or live application. The branch begins from main and explicitly carries the unmerged repaired data dependency.

## Coverage and checks

12 units, 504 metadata.ar question/hint/feedback objects, 144 vocabulary.translation_ar strings, and 12 original guidebook drafts. One unit per commit; each unit adds 42 exercise objects, 12 translations and one guidebook. Arabic is authored Modern Standard Arabic; Western digits are retained, Spanish spelling/accents and grading options/answers remain intact, and Spanish runs within Arabic questions use FSI/PDI isolation. Exercise hints include lesson context and a task strategy. Feedback is intended after grading and may state the expected answer.

Each new guidebook has two short grammar rules, four target examples with English/Arabic meanings, common-mistake advice, 12 key phrases, pronunciation/register guidance and an Arabic/Spanish contrast. These are original drafts, not copied coursebook material. Audio references come from the original unverified draft; no audio was generated, downloaded or licensed. Some example pairs illustrate the unit more broadly than their associated rule: native/teaching review must improve them before release. Current content remains below the architecture's 24–40 vocabulary-items-per-unit target; this work does not fabricate additional lexical content.

The unchanged audit script was actually run on the complete Arabic draft: 0 failures / 0 warnings. Coverage assertions check 504 Arabic support objects, 144 Arabic vocabulary entries, 12 guidebooks, no Eastern Arabic digits and unchanged exercise IDs/types/answers/options relative to #173.

## Limits and owner actions

English remains in existing multiple-choice meaning options and match pairs because grading answer/options were preserved. ENG-02 reads metadata.ar support and vocabulary/guidebook Arabic fields; it does not localize arbitrary exercise answer option banks. Full Arabic answer-bank display therefore needs a separately designed grading-safe option localization contract. This PR must not be described as fully Arabic exercise playback.

These guidebooks are new draft objects, not verified replacements for existing live guidebook rows. Their IDs follow the architecture convention but live existence/import compatibility was not checked. No SQL is supplied or applied for Arabic content: ENG-02 has not been deployed/verified, the night window expired, and per-unit exact live-row mapping and backup/rollback require owner approval before any later apply.

NOT VERIFIED: native Arabic/Spanish accuracy, guidebook pedagogy, live guidebook IDs/import, audio availability/licence, speaking grading, browser/app direction rendering, Arabic option localization, live API results. Native review and ENG-02 deployment are required; author does not self-review.
