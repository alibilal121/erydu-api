# New-language onboarding checklist

Purpose: add one new learner language without enabling it for learners. This report is planning-only and must be completed through the matching owner agents and the `lang-accuracy-reviewer` approval gate.

## 1. Script, writing direction, and typography
- Confirm Unicode script, normalization, locale tag, and direction (LTR or RTL).
- API: inspect the language record/table and language routes used to expose locale metadata; add a hidden/draft entry only when implementation work is approved. Owner: `lang-onboarding` with `owner-api` for schema/route questions.
- Web: inspect the app shell and language settings/lesson rendering for `dir`, locale, and font selection. Owner: `owner-web` and `f12-i18n-design`.
- Admin: inspect admin locale/layout settings and preview screens. Owner: `owner-admin` and `f12-i18n-design`.
- App: inspect Flutter locale, text direction, keyboard/input, and font selection code under `lib/`. Owner: `owner-app`.
- Done when: the language renders with the correct direction and a tested fallback font, with no learner visibility enabled.

## 2. Level scale and progression
- Choose the real level scale for the language (for example CEFR, HSK, JLPT, TOPIK, or another documented standard).
- API/content model: map levels to the existing course/unit/lesson representation and document required metadata in the relevant `courses`, `units`, and `lessons` tables or seed scripts. Owner: `lang-level-mapper`.
- Done when: progression is explicit, there are no level jumps, and a gap report exists for the first two units.

## 3. Text-to-speech and pronunciation
- Identify the locale/voice identifier used by the existing TTS integration and verify whether a speech voice actually exists for the language.
- Inspect the current TTS configuration/service and audio reference fields before proposing a voice. Owner: `lang-audio-pronunciation`; `owner-api` only if a contract change is required.
- Define fallback behavior when no native voice exists: human audio, approved alternate voice, or block release.
- Done when: every first-unit target word/sentence has an audio plan, rights are clear, and no unsupported voice is assumed.

## 4. Keyboard and typing support
- Web: verify browser input method expectations, keyboard hints, and typing exercise behavior in the learner UI. Owner: `owner-web`, `f12-i18n-design`.
- App: verify Flutter text input, IME behavior, autocorrect/composition, and any custom keyboard/help UI under `lib/`. Owner: `owner-app`.
- Done when: typing exercises work with the target script on supported platforms, or the blocked capability is recorded explicitly.

## 5. Fonts and rendering
- Choose a font stack that covers the script, numerals, punctuation, combining marks/diacritics, and fallback glyphs.
- Web/admin: record the CSS/font asset or existing theme token to use. Owners: `owner-web`, `owner-admin`.
- App: record the Flutter font family/assets and verify packaging. Owner: `owner-app`.
- Done when: sample words, mixed-script text, long strings, and learner feedback render without tofu, clipping, or broken shaping.

## 6. Translation keys and Arabic/English interface text
- Keep interface keys identical across web, admin, and app; add Arabic and English strings for language name, level labels, unit titles, exercise labels, audio/typing hints, and empty/error states.
- Inspect each platform's existing i18n files and the API language metadata fields before opening work. Owners: `lang-translation-i18n`, `f12-i18n-design`, `owner-web`, `owner-admin`, `owner-app`.
- Done when: key parity is checked across all three clients and no source wording is changed silently.

## 7. Languages table, flags, and visibility
- Add the language code, English/Arabic display names, script, direction, flag/icon reference, and hidden/draft status in the existing language table or equivalent API representation.
- Owner: `lang-onboarding` plans the change; `lang-vocab-curator` owns language/vocabulary metadata; `owner-api` handles schema or route work.
- Never enable the language for learners before first-unit QA approval and the owner's explicit go.
- Done when: the metadata is internally consistent, the flag/icon path is verified, and learner-facing exposure remains disabled.

## 8. First two units
- Unit 1 theme: survival basics (greetings, identity, classroom/navigation phrases).
- Unit 2 theme: daily routine and simple transactions.
- Target a small, reviewable first slice: 20-30 core words per unit, with example sentences and translations.
- Include existing exercise types only: recognition, multiple choice/match, typing, listening, speaking/recording, and clip/hear-it where supported.
- Owners: `lang-vocab-curator` for word list; `lang-grammar-notes` for explanations; `lang-exercise-generator` for exercises; `lang-audio-pronunciation` for audio; `f13-hear-it` for clips.
- Done when: each unit has objectives, approved vocabulary, answer keys, difficulty, feedback, and a complete exercise mix appropriate to the platform.

## 9. Review and approval gate
- Assign `lang-accuracy-reviewer` to review meanings, translations, script/diacritics/tones, naturalness, answer keys, and audio references.
- Review output must be one of APPROVED, CHANGES REQUESTED, or REJECTED with exact corrections.
- Done when: first two units are APPROVED; until then, the language remains hidden.

## 10. Audio plan
- Define source/licence for human recordings or TTS, file naming/reference conventions, speed variants, and coverage targets.
- Owners: `lang-audio-pronunciation`, `f13-hear-it`, and `owner-pipeline` if media import is needed.
- Done when: the plan identifies every required clip and a rights-safe production path.

## 11. SRS and speaking support
- Confirm how new vocabulary/sentences enter spaced review and which fields are required by the existing SRS flow. Owner: `f04-review-srs`.
- Define speaking prompts, rubrics, and supported recording/feedback behavior. Owner: `lang-speaking-coach` and `f05-practice`.
- Done when: every first-unit item has a review path and a speaking path or an explicit documented limitation.

## 12. Test plan
- API: run the existing Jest suite and targeted language/route/content checks. Owner: `owner-api`.
- Web/admin: build and test locale switching, RTL/LTR, flags, font fallback, long strings, audio, typing, and hidden-state behavior. Owners: `owner-web`, `owner-admin`.
- App: run `flutter analyze` and `flutter test`; verify IME, direction, fonts, audio, and offline/error states. Owner: `owner-app`.
- QA: learner-view walkthrough plus accuracy review; no production or live-data verification is assumed. Owner: `lang-accuracy-reviewer`.
- Done when: CI is green, QA is APPROVED, and the owner has explicitly approved enabling.

## Evidence and non-goals
- This checklist is based on the repository guidance and the agent ownership map. Exact implementation file paths for language tables, TTS, i18n, keyboard, font, seed, and route handling must be confirmed in the relevant repo before implementation.
- Live server, live database, production configuration, and learner visibility are not verified here.
