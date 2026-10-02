# Language Courses Master Plan

Status: **proposal / planning only**
Owner decision required before any new course data is created, changed, exported, loaded, or published.

## 1. Current state

### 1.1 Live language-course inventory

The live read-only request `GET https://realtime.erydu.com/api/learning/courses` returned five language courses plus one separate school course.

| Language | Course ID | Course name | Live level field | Units | Lessons | Exercises | Published / draft | Fact status |
|---|---|---|---|---:|---:|---:|---|---|
| Arabic | `arabic-foundations` | Arabic Foundations | Beginner | 0 | 0 | 0 | Published | **verified** |
| Chinese | `chinese-basics` | Mandarin Basics | Beginner | 11 | 44 | Not verified in this run | Published | **verified** for course/units/lessons; **not verified** for exercises |
| English | `english-essentials` | English Essentials | Beginner | 10 | 90 | Not verified in this run | Published | **verified** for course/units/lessons; **not verified** for exercises |
| Spanish | `spanish-explorer` | Spanish A1 — Acceso | A1 | 12 | 48 | Not verified in this run | Published | **verified** for course/units/lessons; **not verified** for current exercise count |
| Turkish | `turkish-journey` | Turkish Journey | Beginner | 0 | 0 | 0 | Published | **verified** |
| Multi / school | `school` | School Curriculum | All | 0 | 0 | 0 | Draft / unpublished | **verified**; not a language course |

**Important read-only limitation:** the live lesson-exercise endpoint returned HTTP 401 `Authorization header missing` when queried without a learner token. I did not bypass that restriction or query another privileged route. Therefore current live exercise counts for Chinese, English, and Spanish are **not verified in this run**.

**Prior read-only observation:** the Spanish A1 course was previously audited after construction as 48 lessons and 504 exercises. That is a prior-run fact, not a fresh current-run exercise-count verification.

**Repository seed evidence:** `scripts/seed-hsk1.js` describes `chinese-basics` as an HSK1 pilot with 150 words, 11 units, teaching lessons plus one checkpoint per unit, and the existing exercise schema. This confirms the intended Chinese HSK1 scaffold, but it does not replace the blocked live exercise-count check.

**Source files inspected for current-state context:** `routes/learningRoutes.js`, `scripts/seed-hsk1.js`, `scripts/seed-chinese-unit-1.js`, `scripts/seed-unit-2.js`, `scripts/seed-unit-3.js`, `scripts/seed-unit-4.js`.

### 1.2 Platform exercise contract

The requested table below covers the 14 language-course exercise types present in the lesson player / studio contract. The separate `GAME_BLOCKS` classroom-block system in `gameBlockSchema.js` contains additional classroom games; those are a separate block mechanism and are not counted as language-course exercise types here.

| Type | Canonical data shape | Grading behavior | Web learner | Admin studio | Flutter app |
|---|---|---|---|---|---|
| **multiple-choice** | `question`; `options: string[]`; `correct_answer: string` | Server-submitted; not self-graded | **verified** | **verified** | **verified** |
| **fill-blank** | `question` containing `___`; `correct_answer`; `options: string[]` word bank under the master standard | Server-submitted; not self-graded | **verified** | **verified** | **verified** |
| **true-false** | `question`; `options: ["true","false"]`; `correct_answer: "true"|"false"` | Server-submitted; not self-graded | **verified** | **verified** | **verified** |
| **listening** | `audio_url`; `question`; `options: string[]`; `correct_answer` | Server-submitted choice; not self-graded | **verified** | **verified** | **verified** |
| **speaking** | `correct_answer` target phrase; optional `image_url`; metadata may carry `lang` / pronunciation support | Self-graded by speech recognition | **verified** | **verified** | **verified** |
| **word-order** | `correct_answer` canonical sentence; `options: string[]` word/character tiles | Server-submitted; not self-graded | **verified** | **verified** | **verified** |
| **match** | flat `options: [left1,right1,left2,right2,...]` | Learner-side pair matching; auto-completes when all pairs match | **verified** | **verified** | **verified** via `match -> matching` alias |
| **sentence-builder** | `correct_answer` full sentence; optional `question` / `hint`; web game tokenizes the sentence into word tiles | Self-graded by exact normalized sentence match | **verified** | **verified** | **not verified / currently unsupported as a dedicated game** |
| **unscramble** | `correct_answer` string; optional `question` / `hint`; web game uses character tiles | Self-graded by normalized character order | **verified** | **verified** | **not verified / currently unsupported as a dedicated game** |
| **word-guess** | `correct_answer`; optional `question` / `hint`; metadata `{lives}` | Self-graded by letter guessing | **verified** | **verified** | **not verified / currently unsupported as a dedicated game** |
| **word-search** | `options: string[]`; metadata `{size, allowReverse}` | Self-graded when all generated words are found | **verified** | **verified** | **not verified / currently unsupported as a dedicated game** |
| **crossword** | `options: [{answer, clue}, ...]` | Self-graded; web checks all generated cells | **verified** | **verified** | **not verified / currently unsupported as a dedicated game** |
| **spin-wheel** | `options: string[]` segments; metadata `{removeAfterSpin}` | Self-completing / ungraded prompt activity; it calls completion after a random selection rather than testing factual correctness | **verified** | **verified** | **not verified / currently unsupported as a dedicated game** |
| **Hear-it clip (clip)** | `metadata.clip` snapshot with video/segment/text/translation/language plus ordinary `question`, `options[]`, `correct_answer` | Clip is presentation; answer is ordinary server-graded multiple choice | **verified** | **verified** | **verified** |

### 1.3 Exercise-support evidence

**Web:** `src/pages/learning/Lesson.jsx` explicitly dispatches `unscramble`, `sentence-builder`, `word-guess`, `word-search`, `crossword`, `spin-wheel`, `matching`, `clip`, `speak`, and `word-order`; other choice-based types use the common challenge renderer. `match` aliases to `matching`, and `speaking` aliases to `speak`.

**Web games:** `src/components/lesson-renderer/languageGames.jsx` contains the six dedicated language games and their self-grading logic. `MatchingExercise.jsx`, `SpeakExercise.jsx`, `ClipExercise.jsx`, `Challenge.jsx`, and `WordBank.jsx` provide the core learner widgets.

**Admin:** `src/components/studio/canvas/exerciseTypes.js` declares all 14 requested exercise types. `src/components/studio/canvas/editors/index.jsx` maps every requested type to an editor. `CoreEditors.jsx`, `GameEditors.jsx`, and `ClipEditor.jsx` define the authoring shapes.

**Flutter:** `lib/models/exercise.dart` supports the generic exercise contract and aliases `match -> matching` and `speaking -> speak`. `lib/screens/learning/exercise_screen.dart` explicitly renders multiple-choice, listening, fill-blank, true-false, matching, speak, clip, and word-order. The repository currently has dedicated exercise widgets only for those core types. The six advanced web game files are absent from the current Flutter learning exercise directory; unsupported types therefore fall through to the generic challenge path rather than their intended game implementation.

**Fact status:** all source-level statements in this section are **verified** against the inspected source files. "Unsupported" means there is no dedicated Flutter implementation for that requested game type in the current inspected app code.

## 2. Method standard for every Daybook language course

### 2.1 Level framework

**Proposal:** use a recognized level framework for the learning outcomes, but keep Daybook's lesson/unit structure as an internal content architecture.

- **CEFR languages:** use A1, A2, B1, B2, C1/C2 only when the language's level mapping has been explicitly reviewed. CEFR defines six Common Reference Levels (A1-C2) and is intended to be adapted to language and context rather than copied as a ready-made syllabus.
- **Chinese:** use HSK levels for the Chinese pathway. The current repository already identifies `chinese-basics` with an HSK1 pilot, but the exact HSK version and formal mapping for later levels must be re-confirmed by `lang-level-mapper` before later content is authored.
- **Important:** CEFR/HSK alignment is a curriculum mapping claim, not an endorsement or certification claim.

### 2.2 Daybook internal size standard

**Proposal for every level:** **12 units × 4 lessons per unit = 48 lessons per level**.

This is a Daybook production standard, not an official CEFR or HSK unit count.

Unit recipe:
1. Lesson 1 — introduce and recognize new language.
2. Lesson 2 — controlled form/meaning practice.
3. Lesson 3 — guided production and communication.
4. Lesson 4 — mixed review + checkpoint for the unit.

A checkpoint may be a dedicated checkpoint lesson or the fourth lesson marked as a checkpoint, but the rule must be consistent within a level.

### 2.3 Lesson recipe

Every lesson must document:

1. **Objective:** one or two measurable "can-do" outcomes.
2. **New items:** normally 6-10 lexical/chunk items plus one focused grammar/form target; fewer for difficult scripts or pronunciation-heavy lessons.
3. **Practice mix:** recognition -> discrimination -> controlled production -> communicative retrieval.
4. **Review:** at least two retrieval items from previous lessons, not only today's new items.
5. **Checkpoint:** on the final lesson of each unit, mixed review across the unit, including at least one listening and one production task.

### 2.4 Target exercise mix per regular lesson

**Proposal:** target **10 graded items + 1 optional ungraded retrieval/game prompt**.

Recommended 10-item mix:
1. 1 multiple-choice
2. 1 listening
3. 1 fill-blank with a required word bank
4. 1 true-false
5. 1 match
6. 1 word-order
7. 1 speaking
8. 1 sentence-builder **or** unscramble
9. 1 word-guess **or** word-search **or** crossword
10. 1 Hear-it clip question **or** a second meaning/form item when a suitable clip does not exist

Optional ungraded retrieval prompt:
- 1 spin-wheel activity for speaking/retrieval prompts, not used as mastery evidence.

**Game variety rule:** every lesson must contain at least two interactive game-like tasks. Across a unit, rotate sentence-builder, unscramble, word-guess, word-search, crossword, and spin-wheel rather than repeating the same game in every lesson.

**Mobile compatibility gate:** because the current Flutter app does not have dedicated implementations for the six advanced games, any course containing those six types cannot be marked APPROVED for the current mobile app until the mobile renderer supports them. Web support alone is not enough for a cross-platform language-course release.

### 2.5 Checkpoint recipe

**Proposal:** 12 graded items:
- 2 recognition/meaning items
- 2 listening items
- 2 controlled production items
- 1 speaking item
- 1 word-order item
- 1 matching item
- 1 advanced game item
- 1 Hear-it clip item
- 1 mixed retrieval item

Pass/fail thresholds should be defined by `review-qa` and the learning-progress contract before implementation; do not invent a threshold inside content files.

## 3. Quality rules learned from Spanish A1

These are mandatory gates for every future course.

1. **Answer-in-options:** for multiple-choice, fill-blank, and listening, the correct answer must be present in `options[]`. The master standard makes the fill-blank word bank required even though the current admin editor allows it to be optional.
2. **No duplicate options:** after normalization for case, spacing, punctuation and applicable script rules, no two answer options may be equivalent.
3. **No answer leakage in hints:** a hint must help the learner without exposing the answer directly, including accidental first-letter, translation, pinyin, or wording leakage that makes one option obvious.
4. **Exactly one defensible answer:** every graded item must have one intended, linguistically defensible correct answer. Distractors must be wrong in the stated context.
5. **Audio licence verified:** no course audio is approved until the source/provider, voice/model, commercial-use rights, and permitted distribution in a paid/free educational app are documented.
6. **English + Arabic support:** each item must provide English and Arabic support wherever the platform contract, learner UI, or reviewer workflow requires it. Target-language content remains the primary learning content; English/Arabic are support layers, not substitutes for the target language.
7. **Stable IDs:** every course/unit/lesson/exercise/vocabulary item has a unique deterministic ID and no collision across levels.
8. **Script-aware grading:** spacing, punctuation, character segmentation, diacritics, normalization, and transliteration rules must be explicit per language before exercises are authored.
9. **No unsupported renderer content:** an exercise type cannot be approved for a platform that lacks its intended renderer.
10. **Self-graded game QA:** every self-graded game must have a deterministic success condition and a reviewable canonical answer/state.
11. **Audio integrity:** every listening/clip audio reference must resolve to the intended asset, match the text/segment, and use a stable URL before approval.
12. **Human review remains mandatory:** automated checks can reject obvious defects but cannot replace language-accuracy review or level review.

### Spanish A1 defects to fix later — list only

- **44 fill-blank items** whose correct answer is not present in the options.
- **10 items** with duplicate options.
- **Game-type variety:** the course needs the broader game mix defined by the new master method rather than relying mostly on basic exercise types.
- **Audio source:** replace or re-verify the current Spanish A1 audio source so commercial licensing is explicitly documented.

No fixes were made as part of this planning task.

## 4. Language-by-language master plan

### 4.1 Spanish

**Target levels — proposal:** CEFR A1, A2, B1, B2 first; extend to C1 only after level mapping and reviewer capacity are established.

**Course size — proposal:** 12 units × 4 lessons = 48 lessons per level.

**Order of work — proposal:**
1. Repair/QA existing Spanish A1 defects first; do not create a new level before the method gates are proven.
2. Spanish A2.
3. Spanish B1.
4. Spanish B2.

**Why first:** Spanish A1 is the existing end-to-end language-course pilot and exposed concrete data-integrity, game-variety, and audio-licensing weaknesses. It is the best place to validate the corrected production method before scaling.

**Must exist before starting the next Spanish level:**
- A1 defect report closed.
- Approved CEFR/PCIC scope for the target level.
- Level-approved vocabulary/function/grammar list.
- Spanish dialect decision (proposal: standard Spanish appropriate to the intended audience; Spain vs Latin America must be owner-selected).
- Licensed voice/audio source.
- Spanish language-accuracy reviewer.
- English + Arabic support policy confirmed.
- Mobile support decision for advanced games.

**Risks:** existing A1 cleanup may alter sequencing; dialect/usage differences can create legitimate variants; CEFR level mapping needs reviewer judgment; current advanced games are not mobile-ready.

### 4.2 English

**Target levels — proposal:** CEFR A1, A2, B1, B2, C1.

**Course size — proposal:** 12 units × 4 lessons = 48 lessons per level.

**Current state:** live course `english-essentials` is published, has level field "Beginner", 10 units and 90 lessons. Its current exercise count is **not verified in this run** because the exercise endpoint returned 401.

**Order of work — proposal:**
1. Normalize/repair English A1 to the master method.
2. English A2.
3. English B1.
4. English B2.
5. English C1.

**Why first among new builds:** the existing course already contains a substantial A1-tagged scaffold (`eng-a1-...` lesson IDs) and therefore can serve as a high-value test of normalization, answer-key QA, game variety, and bilingual support without inventing a second English course shell.

**Must exist:** CEFR A1 scope, approved word/phrase list, grammar sequence, English variety decision (US/UK/international), licensed voice, English-accuracy reviewer, Arabic support, mobile game-support decision.

**Risks:** English has many valid variants; pronunciation varies across accents; phrasal verbs and collocations can create multiple defensible answers; the current 10-unit/90-lesson structure does not match the proposed 12×4 standard and must be reconciled deliberately rather than silently overwritten.

### 4.3 Chinese

**Target levels — proposal:** HSK1-HSK6, with each later level gated by `lang-level-mapper` review.

**Course size — proposal:** 12 units × 4 lessons = 48 lessons per level. The current HSK1 pilot has 11 units / 44 lessons, so future normalization must be an explicit content decision, not an automatic migration.

**Order of work — proposal:**
1. Validate/normalize HSK1.
2. HSK2.
3. HSK3.
4. HSK4.
5. HSK5.
6. HSK6.

**Why early:** the repository already has an HSK1 pilot and Chinese-specific seed architecture, making it the second strong validation case after Spanish. Chinese also tests character segmentation, pinyin, speech recognition, and no-space sentence handling.

**Must exist:** approved HSK version; canonical 150-word HSK1 list already present in repository seed evidence; pinyin policy; simplified/traditional decision; licensed Mandarin voice; Chinese language reviewer; script-aware grading rules; mobile support for advanced games.

**Risks:** official HSK versions and vocabulary/competency mappings can differ; Chinese does not use ordinary whitespace between words; speech recognition can be unreliable for particles and short items; romanization can accidentally leak answers.

### 4.4 Arabic

**Target levels — proposal:** CEFR-aligned A1, A2, B1, B2, with an Arabic-specific level map approved before content production.

**Course size — proposal:** 12 units × 4 lessons = 48 lessons per level.

**Order of work — proposal:**
1. Arabic A1.
2. Arabic A2.
3. Arabic B1.
4. Arabic B2.

**Why after the first three pilot cases:** Arabic is the strongest RTL/orthography stress test. The production method should already be stable for answer-key QA and bilingual support before introducing a right-to-left target language.

**Must exist:** owner decision on Modern Standard Arabic vs a dialect pathway; Arabic accuracy reviewer; spelling/diacritic policy; RTL rendering checks; target-level map; licensed Arabic voice; English support and Arabic learner-support presentation rules.

**Risks:** MSA vs dialect choice; diacritics can change perceived answers; RTL/LTR mixed content can render badly; English/Arabic support can accidentally expose the target answer.

### 4.5 Turkish

**Target levels — proposal:** CEFR-aligned A1, A2, B1, B2.

**Course size — proposal:** 12 units × 4 lessons = 48 lessons per level.

**Order of work — proposal:**
1. Turkish A1.
2. Turkish A2.
3. Turkish B1.
4. Turkish B2.

**Why later in the first wave:** Turkish is a useful morphology and diacritics test after the pipeline has passed Latin-script Spanish/English and non-space Chinese.

**Must exist:** Turkish level map; standard Turkish decision; vocabulary and inflection policy; language-accuracy reviewer; pronunciation/audio source with commercial rights; support translations; script-aware normalization.

**Risks:** agglutination can make naive word lists too granular; suffix selection creates context-sensitive answers; Turkish dotted/dotless I normalization needs explicit rules; distractors can become accidentally grammatical.

## 5. Cross-language production order

**Proposal: no new course data starts until the method gate is accepted.**

1. Existing Spanish A1 defect review/repair.
2. English A1 normalization.
3. Chinese HSK1 normalization.
4. Spanish A2.
5. Arabic A1.
6. Turkish A1.
7. Then continue by language level: English A2/B1/B2/C1; Chinese HSK2-HSK6; Spanish B1/B2; Arabic A2-B2; Turkish A2-B2.

This order deliberately alternates relatively familiar Latin-script content, Chinese script/HSK constraints, and RTL content so the pipeline is tested against materially different language behaviors rather than scaling one failure mode across every course.

## 6. Review pipeline

No course data is loaded until all required gates below are complete.

| Gate | Owner role | Required checks |
|---|---|---|
| Language accuracy | `lang-accuracy-reviewer` | target-language grammar, spelling, naturalness, answer correctness, distractors, no ambiguous answers, audio/text match |
| Level mapping | `lang-level-mapper` | CEFR or HSK fit, progression, vocabulary/grammar scope, prerequites, level appropriateness |
| Data QA | `review-qa` | IDs, counts, schema, option rules, duplicate options, hint leakage, answer uniqueness, audio references, metadata, bilingual support |
| Content authoring/schema | `f03-content-studio` | studio-compatible shape, type selection, required fields, import/load readiness |
| Internationalization/design | `f12-i18n-design` | English/Arabic support, RTL/LTR behavior, labels, punctuation, transliteration display, layout implications |
| Web rendering | `owner-web` | actual learner rendering, interaction, audio playback, self-graded game behavior, responsive layout |

### APPROVED means all of the following are true

- All required reviewer gates above are explicitly signed off.
- No critical defect remains.
- Every graded MC/fill/listening answer is present in `options[]`.
- No normalized duplicate options remain.
- No hint gives away the answer.
- No item has two defensible answers.
- All audio assets have documented commercial rights and stable delivery URLs.
- Required English/Arabic support is present.
- Every exercise type used by the course has an intended renderer on every release platform.
- Automated schema/QA checks pass.
- Human language and level reviews pass.
- Web rendering is verified.
- Flutter rendering is verified for the mobile release scope; unsupported advanced games block approval for a cross-platform release.
- The course remains in a non-live proposal/staging state until approval; approval is a gate, not permission to publish.

## 7. Audio plan — planning only, no generation

No text-to-speech service was called for this task, and no audio was generated.

### Option A — ElevenLabs

Current public pricing checked on 2026-10-02:
- Starter: $6/month and includes a commercial license.
- Creator: $22/month (first month currently shown as $11).
- Pro: $99/month and the public comparison lists 44.1 kHz PCM / up to 192 kbps output.
- ElevenLabs API pricing currently lists TTS v3 at about $0.10 per 1,000 characters and Flash/Turbo at about $0.05 per 1,000 characters.

Commercial-use notes: ElevenLabs states paid plans include commercial usage rights for generated audio, subject to its Terms of Use and policies. Owner must still record the exact plan, voice, model, and terms that apply to Daybook distribution.

Official references:
- https://elevenlabs.io/pricing
- https://elevenlabs.io/pricing/api
- https://elevenlabs.io/api

### Option B — Google Cloud Text-to-Speech

Current public pricing checked on 2026-10-02:
- WaveNet: about $4 per 1 million characters in the listed tier.
- Neural2: about $16 per 1 million characters in the listed tier.
- Google currently advertises 380+ voices across 75+ languages and variants.

Owner must verify the exact commercial-use terms, selected voice restrictions, region/account terms, and permitted redistribution of generated audio before production.

Official references:
- https://cloud.google.com/text-to-speech
- https://cloud.google.com/text-to-speech/pricing

### Option C — Azure AI Speech

Current public pricing checked on 2026-10-02:
- Azure's public page shows a free F0 tier with 0.5 million Neural text-to-speech characters per month.
- Paid Text-to-Speech pricing is usage-based and region/program dependent, so the owner should confirm the exact price in the intended Azure region/account.

Owner must verify commercial rights, voice/model restrictions, region terms, storage/redistribution rights, and whether any custom/voice-cloning features carry additional conditions.

Official reference:
- https://azure.microsoft.com/en-us/pricing/details/speech/

### Audio owner questions

Before selecting a provider, the owner must answer:
1. What is the monthly audio budget per language and per level?
2. Is premium naturalness required for every sentence, or only core vocabulary/dialogue?
3. Which exact voices/models are approved for commercial app distribution?
4. Can Daybook retain generated audio permanently on its own CDN/storage?
5. Are there geographic, attribution, resale, or voice-specific restrictions?
6. What output standard should be stored (for example, uncompressed master plus delivery MP3/AAC)?
7. How will voice/version changes be tracked so regenerated audio does not silently change pronunciation?

## 8. Owner questions before any data work starts

1. **Level frameworks:** approve CEFR targets and the Chinese HSK version to use.
2. **Course size:** approve the internal 12-unit × 4-lesson standard for each level.
3. **Platform scope:** must every language course support web + Flutter at release, or is web-only content temporarily acceptable?
4. **Advanced games:** approve whether sentence-builder, unscramble, word-guess, word-search, crossword, and spin-wheel are mandatory before any cross-platform course approval.
5. **Language variants:** choose English accent/variety, Spanish regional standard, Chinese script/variant, and Arabic MSA vs dialect.
6. **Audio:** select a provider/plan and budget after licensing review.
7. **Reviewers:** confirm the named reviewer roles have actual assigned people and an explicit sign-off mechanism.
8. **Bilingual support:** confirm where English and Arabic are mandatory in the content schema and learner UI.
9. **Existing courses:** decide whether English and Chinese current structures should be normalized in place or replaced only after an explicit migration plan.
10. **Approval policy:** confirm that no course data is loaded or published until the full APPROVED gate is satisfied.

## 9. Source and licensing notes

### Framework / curriculum references

- Council of Europe CEFR framework and Companion Volume: https://www.coe.int/en/web/common-european-framework-reference-languages
- CEFR Common Reference Levels: https://www.coe.int/en/web/common-european-framework-reference-languages/level-descriptions
- Spanish Instituto Cervantes Plan Curricular / Niveles de Referencia: https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/
- Spanish Instituto Cervantes CEFR/PCIC reference was used in the Spanish A1 research as a framework, not copied course text.
- The Council of Europe and Instituto Cervantes materials are references; copyrighted source material must not be copied into Daybook course data without permission.
- Commercial textbooks such as Aula Internacional Plus are references only unless the owner obtains appropriate licensing; textbook lessons, exercises, and proprietary wording are not to be reproduced.

### Internal implementation references

- `erydu-api/scripts/seed-hsk1.js`
- `erydu-api/routes/learningRoutes.js`
- `daybook-web/src/pages/learning/Lesson.jsx`
- `daybook-web/src/components/lesson-renderer/languageGames.jsx`
- `daybook-admin/src/components/studio/canvas/exerciseTypes.js`
- `daybook-admin/src/components/studio/canvas/editors/CoreEditors.jsx`
- `daybook-admin/src/components/studio/canvas/editors/GameEditors.jsx`
- `daybook-admin/src/components/studio/canvas/editors/ClipEditor.jsx`
- `daybook-app/lib/models/exercise.dart`
- `daybook-app/lib/screens/learning/exercise_screen.dart`

## 10. What was and was not done in this job

**Verified / done:**
- Read-only inspection of live course list and unit/lesson lists.
- Read-only inspection of web lesson-player/game source.
- Read-only inspection of admin studio exercise-type/editor source.
- Read-only inspection of Flutter exercise model/player source.
- Current vendor pricing/licensing information checked from official provider pages for planning.

**Not verified:**
- Current live exercise counts for Chinese, English, and Spanish because the exercise endpoint returned 401 without authorization.
- Full learner-authenticated rendering of every existing live course.
- Human language-reviewer approval for any future course.
- Formal CEFR/HSK certification alignment or endorsement.
- Final owner-selected audio provider, plan, voice, budget, or license.
- Flutter support for the six advanced games; source inspection indicates no dedicated implementations, but no runtime mobile playtest was run.

**Not run / not done:**
- No course data was created, changed, exported, loaded, or published.
- No audio was generated.
- No text-to-speech service was called.
- No live platform write operation was performed.
- No Spanish A1 defects were fixed.
- No new course was created.
- No main branch was changed.

---
**Document status:** proposal only. This file is intended to stop further course-data production until the method, renderer support, reviewer gates, language variants, and audio licensing questions are resolved.
