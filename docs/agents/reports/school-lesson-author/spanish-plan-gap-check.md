# Spanish plan gap check
Date: 2026-10-02. Author/account: `school-lesson-author`. Read-only repository audit; one report only.
Reviewed: erydu-api PR #131 at `63ad63d3481b063eb827ecf5b368f38eea935aa1`; master-method PR #123 at `eac17536797548b21b02b2757eb2ec535c22559a`; Spanish A1 PR #121 at `06488d364a7cdda44828fcfa6746e9d6300c7035`.
Platform source was read from each repository's main branch. Code support below means source implementation, not a runtime playtest or proof of production deployment.
The owner prohibited live-server/database access; inventory numbers below are documented prior observations, not fresh live checks.

## 1. Verdict
**Split and rewrite.** Keep the shared quality gates, platform constraints and review method as a short reusable checklist. Rewrite the Spanish curriculum itself before treating it as an A1–C2 build plan. The 600 notes mostly repeat general instructions rather than specify what learners will learn. Preserve useful Spanish A1 evidence, replace placeholder exercise references with real draft IDs, correct the duplicate-option total to 26, and fix the conflicting rule numbering. Daybook already has much of the delivery machinery, but that does not supply a Spanish grammar sequence, vocabulary syllabus, licensed audio collection or signed-off lessons. Repair and approve A1 before any later-level data work; no repairs are authorized by this report.

## 2. Findings 1–6

| # | Status | Finding and proof |
|---|---|---|
| 1 | **CONFIRMED** | Parsed exactly 600 unique consecutive headings N001–N600. [P00] lines 5–7 gives the same claim. In [P02], exactly 70/100 notes have the identical problem sentence “A1 requires survival communication and this unit must contribute directly.” Each of [P03], [P05], [P07] has exactly 10 distinct problem statements across 80 notes, each repeated eight times. B1 and C1 have the same 10×8 pattern. All-level notes have 100 literal variants but only 10 after removing “Note 1.” through “Note 10.” |
| 2 | **CONFIRMED** | Exactly 580 note fields are `exercise_id: N/A`. Only N101–N120 use `spa-a1-audit-01` through `spa-a1-audit-20` ([P02] lines 6, 18, etc.). Zero of these 20 occur among the 504 actual exercise IDs in [A1D]. Example real ID: `spa-a1-u01-l01-ex01`. These are audit placeholders, not traceable draft exercise references. |
| 3 | **WRONG** as an absolute claim | There is one PCIC mention: [P00] line 49, “Confirm A1 CEFR/PCIC scope…”. Regional/variety policy is mentioned at line 56. Nevertheless there is no actual Spanish syllabus mapping or dialect selection. Exact search counts are below; almost all requested Spanish topics really are absent. |
| 4 | **CONFIRMED** reviewer correction | The plan says 10 ([P02] N102, line 20); the master also repeats 10. Re-derived the script's exact R2 predicate over all 504 draft exercises: **26 exercises** with normalized duplicate options, not 10. [Audit] lines 25, 47 defines normalization and the check. Example: `spa-a1-u02-l02-ex03` has `["número","número","teléfono","país"]` ([A1D]). This is a draft count, not a current live-course count. |
| 5 | **WRONG** as phrased | Zero R6-tagged notes is true ([P00] line 39 and parsed fields), but the plan redefines R6 as **English/Arabic support** ([P00] line 76). The quality gate/script R6 is **hint leakage** ([Gate] line 18; [Audit] lines 14, 52). The plan calls hint leakage R3 and has 15 R3-tagged notes: ten all-level plus five A1. Example [P02] N105, lines 56–58. The defect is incompatible rule identifiers, not zero mention of hint leakage. |
| 6 | **CONFIRMED** for a usable syllabus | A2–C2 do contain 12 themed unit labels each and L1–L4 placeholders, so “no unit lists whatsoever” would be wrong. They do **not** specify 48 named lesson recipes per level, assigned Spanish grammar points, vocabulary sets/counts or item mixes. [P03] N201–N210 illustrates generic prerequisites/outcome/grammar instructions repeated across units; [P05]/[P07] follow the same pattern. [Master] lines 74–117 specifies the 12×4 architecture, four lesson functions and a concrete exercise recipe; PR #131 does not instantiate it for later Spanish levels. |

### Reproducible counts
Scope: all eight PR #131 Markdown files, including 00-index; case-insensitive text matching, whole-word terms where applicable. Counts are occurrences, not distinct notes. The index is excluded when counting note fields.

| Search | Occurrences |
|---|---:|
| PCIC | 1 (index only; 0 in the 600 notes) |
| Instituto Cervantes | 0 |
| Spain / Latin America | 0 / 0 |
| dialect / regional | 0 / 1 |
| tú / usted / vosotros | 0 / 0 / 0 |
| ser vs estar (also “versus” or slash form) | 0 |
| subjunctive / preterite / imperfect | 0 / 0 / 0 |
| accent or accents / ñ / false friends | 0 / 0 / 0 |
| Spanish (whole word) | 143 |
| R6-tagged notes / R8-tagged notes | 0 / 0 |
| R3-tagged notes under the plan's own mapping | 15 |

The missing Spanish words are not automatically proof that all related concepts are absent under synonyms; the full note text was also inspected. The sole PCIC reference and unresolved regional policy do not supply lesson content.
For each later level A2, B1, B2, C1, C2: 80 notes, 10 distinct problem statements, 12 unit themes, four lesson labels. A1: seven distinct problem statements.
All-level: 100 notes collapse to 10 statements after removing numbered suffixes.

### Duplicate-option re-derivation
Read the existing fenced JSON; flatten `units[].lessons[].exercises[]`. For each options array, normalize every value using [Audit] line 25: lowercase, NFC, replace `¿¡?!.,;:"“”«»()` with spaces, collapse whitespace and trim. Count the exercise once when `new Set(options.map(norm)).size !== options.length`.
Executed that calculation in memory; result: 12 units, 48 lessons, 504 exercises, **26 R2 failures**. No course export, file copy, database call or mutation was performed. The audit CLI itself was **not run**.
Affected real exercise IDs:

```text
spa-a1-u02-l02-ex03
spa-a1-u03-l03-ex03  spa-a1-u03-l04-ex03  spa-a1-u03-l04-ex04  spa-a1-u03-l04-ex09
spa-a1-u04-l02-ex04  spa-a1-u04-l02-ex09
spa-a1-u05-l02-ex03  spa-a1-u05-l02-ex04  spa-a1-u05-l02-ex09
spa-a1-u05-l03-ex04  spa-a1-u05-l03-ex09  spa-a1-u05-l04-ex03
spa-a1-u07-l02-ex04  spa-a1-u07-l02-ex09  spa-a1-u07-l03-ex03
spa-a1-u08-l02-ex08  spa-a1-u08-l03-ex03  spa-a1-u08-l04-ex04  spa-a1-u08-l04-ex09
spa-a1-u11-l01-ex08  spa-a1-u11-l02-ex03  spa-a1-u11-l03-ex03  spa-a1-u11-l04-ex03
spa-a1-u12-l02-ex04  spa-a1-u12-l02-ex09
```

## 3. Gap table

| Area | HAVE (repository/document evidence) | MISSING / not established | DECISION NEEDED |
|---|---|---|---|
| Course/unit/lesson architecture | Existing course and lesson model; A1 draft has 12 units, 48 lessons, 504 exercises. [Master] §2 proposes 12×4 per level, introduce → controlled practice → production → checkpoint. | Concrete Spanish A2–C2 lesson syllabuses. 12×4 is an internal proposal, not CEFR's prescribed size or an enforced universal platform count. | Adopt 12×4 for Spanish? Approve exceptions deliberately. |
| Existing inventory | [Master] lines 14–19 reports Chinese 11/44, English 10/90, Spanish 12/48, Arabic 0/0, Turkish 0/0 units/lessons. | These live sizes are **NOT VERIFIED in this audit**; no live request was made. Published empty Arabic/Turkish shells do not establish courses. No evidence in the reviewed material of completed Spanish A2–C2. | Preserve current non-Spanish sizes until a separately approved migration plan. |
| Spanish scope/sequence | PR #121 [A1P] has 12 named units/48 named lessons, CEFR/PCIC reference (line 10), and A1 grammar targets (line 148). | PCIC-linked functions/grammar/lexicon/pronunciation/culture sequence for every A1–C2 level; prerequisites, measurable outcomes and authentic advanced tasks. PR #131 expands the master's Spanish scope to C2 without supplying those details. | Confirm C1/C2 planning now versus after B2 evidence/reviewer capacity. |
| Vocabulary storage | [Vocab] stores words, translation, pronunciation, gender, examples, audio, tags and order; A1 draft contains 144 words. | Frequency/source criteria, unique vs cumulative targets per level, reusable lexical chunks and reviewed later-level sets. A1 JSON has English translations; no `translation_ar` field was found. | Set targets and bilingual support contract before authoring. |
| Review / SRS | `practice_mistakes` recording and correction exist ([Mistakes] lines 52–138). HSK1 SRS now exists on main: [SRS] consumes `metadata.vocab_ids`; lesson completion schedules words ([Learning] lines 649–655), mistakes make words due now ([Mistakes] lines 115–118), shared [Scheduler] supplies interval maths. | A1 draft has **metadata:null on all 504 exercises**, so no `vocab_ids` links feed this scheduling path. Future Spanish review mapping and coverage evidence missing. Live migration/queue operation **not verified**. | Require every introduced Spanish word to have reviewed scheduling links; distinguish word SRS from full grammar/CEFR mastery. |
| Guidebooks / grammar notes | [Guidebooks] supports unit-bound guidebooks with grammar_notes/key_phrases/tips; [Upgrade] line 8 calls for grammar and graded reading. [A1P] proposes 12 guidebooks. | The reviewed A1 JSON contains no guidebook payload. No A2–C2 Spanish guidebooks, graded reading progression or proof of those live guidebooks was supplied. | Define support languages, lesson placement, review and separate staged authoring. |
| English / Arabic support | [I18n] can select `*_ar` fields with fallback; platform localization infrastructure exists. A1 draft English questions/hints/translations exist. [P00] asks the owner to confirm support requirements. | Arabic question/hint/translation fields were not present in A1 draft; reviewed vocabulary CRUD fields are not a complete bilingual contract. UI translations do not prove translated teaching content. | Specify exact fields and fallback rules; require reviewed Arabic support where approved. |
| Audio/TTS provider, licence and cost | A1 draft has audio references. [A1P] lines 161–167 reports es-ES voice intent, 192 files and Google Translate endpoint generation; rights/service suitability explicitly unresolved. HSK1 [HSKReport] documents StreamElements URLs. [Master] §7 compares ElevenLabs/Google Cloud/Azure. | Owner-selected commercial provider/plan/voice, redistribution/retention rights, provenance manifest, per-level character/audio-minute estimate and approved budget. File existence, sound quality, current pricing/licences and live provider were **not verified**. An audio_url is not licence proof. | Choose recorded/TTS source with documented commercial terms and a costed volume plan; do not treat the master's dated prices as a fresh quote. |
| Speaking grading | Web Speech API ([WebSpeak]) and Flutter speech_to_text ([AppSpeak]) compare recognized text with target; equality or substring counts as a match. Locale comes from metadata; missing locale falls back to **zh-CN** ([Web] line 800; [AppSpeak] lines 64–65). | A1 draft has no metadata locale, including its 60 speaking items. Spanish-specific normalization/variants and pronunciation/accent/prosody scoring are absent from these text-match checks. No mic/device/runtime test was run. | Choose es-ES/es-* locale and policy for acceptable variants; transcription success must not be advertised as pronunciation certification. |
| Hear-it clips by level | [Hear] documents timed subtitles, rights workflow, lesson snapshots, translation and search. Main [ClipService] stores accent/level and validates rights; search filters language/publication (lines 134–174). Core clip exercise dispatch exists on web/app/admin. | Licensed Spanish clip inventory and coverage **not verified**. No A1–C2 clip assignments. `level` is stored, but reviewed search signature has no level parameter; do not assume automatic CEFR-level selection. | Require curated, level-reviewed clip assignments; define fallback items when no suitable clip exists. |
| Review pipeline | [Gate] lines 6–12 requires automated audit, lang-accuracy-reviewer, lang-level-mapper, owner-web, owner-app, human walkthrough and audio sign-off. [Upgrade] names broader specialist roles. | Assigned people, per-lesson evidence, sign-off records and all A1 approvals are **not verified**. Role names alone are not completed reviews. PR #131's rule numbers conflict with the gate/script. | Keep gate identities stable; assign reviewers and owner-approved sign-off mechanism. |
| Assumed mastery / progression machinery | PR #131 asks for concept lineage, competency evidence and canonical game completion; [Master] requires thresholds to be defined. | An implemented cross-level Spanish prerequisite graph, separate skill mastery rubric, threshold policy and full Spanish coverage dashboard were not established by these reads. The vocabulary scheduler does not prove those capabilities. | Treat these as requirements to verify/design, not available facts. |

### Exercise types: source truth
“Web” means a dispatch/rendering implementation was read. “Admin” means palette, editor and preview mapping; **not learner gameplay parity**. “Flutter” means dedicated exercise dispatch. All runtime playtests are **not run**.

| Type (studio spelling) | Web source | Admin studio source | Flutter source |
|---|---|---|---|
| multiple-choice | Common Challenge | Editor + preview | Dedicated choice path |
| listening | Audio + common Challenge | Editor + preview | ListeningExercise |
| fill-blank | Common choice path with options; not a free-text writing assessment | Editor + preview | FillBlankExercise |
| true-false | Common choice path | Editor + preview | TrueFalseExercise |
| word-order | WordBank | Editor + preview | WordBank |
| match | Alias → matching, MatchingExercise | Editor + preview | Alias → matching, MatchingExercise |
| speaking | Alias → speak, SpeakExercise | Editor + presentation preview | Alias → speak, SpeakExercise |
| clip | ClipExercise + common choice answer | Editor + preview | Clip player + common choice answer |
| sentence-builder | SentenceBuilderGame | Editor + preview | **MISSING dedicated game; generic fallback** |
| unscramble | UnscrambleGame | Editor + preview | **MISSING dedicated game; generic fallback** |
| word-guess | WordGuessGame | Editor + preview | **MISSING dedicated game; generic fallback** |
| word-search | WordSearchGame | Editor + preview | **MISSING dedicated game; generic fallback** |
| crossword | CrosswordGame | Editor + preview | **MISSING dedicated game; generic fallback** |
| spin-wheel | SpinWheelGame; activity completion, not mastery evidence | Editor + preview | **MISSING dedicated game; generic fallback** |

Evidence: [Types] lines 6–25; [Editors] lines 11–25; [Preview] lines 377–391; [Web] lines 33–36 and 767–826; [Games] six exported game functions; [App] lines 428–498; [Model] aliases at line 3.
Admin previews include static demonstrations: SpeakingPreview's Record button has no recording handler ([Preview] lines 192–205); sentence-builder/unscramble previews display tiles rather than implement the learner games. Do not call all 14 fully playable in admin.
The A1 draft uses 96 multiple-choice, 96 fill-blank, 48 word-order, 60 listening, 60 speaking, 48 true-false, 48 match and **48 sentence-builder**. Those 48 advanced items block present Flutter compatibility under the quality gate. It has zero clips and zero other advanced game types. The master's proposed mix therefore cannot be met on current Flutter without a separately approved support/conversion decision.

## 4. Generic vs Spanish-specific
**The full plan is predominantly GENERIC.** Performed the requested replacement in memory for every note: “Spanish” → “French”, then “Spanish” → “Turkish”. The pedagogical instructions still fit either language; no note specifies a Spanish grammatical contrast or actual Spanish example. Twenty notes retain `spa-a1-audit-*` identifiers, which are Spanish-labelled placeholders, not curriculum detail. This is a textual/semantic portability judgment, not approval of a French/Turkish course.
Reusable parts: six-level staging, 12×4 proposal, can-do outcomes, vocabulary recycling, licensing records, hint/distractor QA, renderer gates, reviewer sign-offs and prerequisite/evidence requests.
Truly Spanish context in PR #131: its title/pathway labels, A1 defect references, one PCIC reference, unresolved regional policy, and Spanish-labelled unit titles such as “My Spanish Life.” The A1 defect counts need correction. These anchors do not make the 600 repeated instructions a Spanish syllabus.
Truly Spanish material exists **outside PR #131** in PR #121: Spanish phrases/accents, tú/usted lesson, named Spanish units, grammar targets ser/tener/hay/estar/gustar etc., PCIC reference and proposed es-ES voice. Reuse that evidence after validation, rather than pretending it is contained in the full-level notes.

## 5. What a good Spanish plan must contain
- CEFR can-do outcomes linked to specific PCIC inventories for each A1–C2 level, with reference/version and original Daybook wording.
- Owner-selected Spain or Latin-American teaching variety, plus accepted regional variants.
- Explicit tú/usted/vosotros/voseo policy and register progression.
- A level-by-level grammar sequence, including ser/estar, agreement, clitics, past-tense contrasts and staged subjunctive use, reviewed for placement.
- Pronunciation/orthography scope: vowels, stress, written accents, ñ, punctuation and locale-aware grading.
- Twelve named units and four named lessons per unit (or approved exception), with prerequisites and measurable lesson outcomes.
- Concrete themes/chunks and unique/cumulative vocabulary counts per level, with source/frequency criteria and false-friend treatment.
- Per-lesson exercise counts/mix, checkpoint evidence and declared web/Flutter support.
- Actual A1 exercise IDs for all defects; a reproducible R1–R10 result using the existing gate definitions.
- Metadata linking Spanish exercises to vocabulary SRS and the selected speaking locale.
- Grammar guidebook content, graded reading/listening, writing/interaction and advanced discourse tasks; tiles alone cannot evidence full C-level competence.
- Exact English/Arabic support fields, reviewed translations and hint-leakage checks.
- Audio provider, plan, voice/model, commercial redistribution rights, asset provenance and volume-based cost/budget.
- Licensed Hear-it clips mapped to level/unit/outcome with transcript review and an explicit no-clip fallback.
- Named language/level/platform reviewers, per-lesson sign-off records and human walkthrough evidence; A1 approval before later-level data.

## 6. Owner decisions needed
1. **A/B:** split the reusable method from a rewritten Spanish syllabus / retain the current 600-note format?
2. **Yes/no:** adopt 12×4 as the Spanish per-level standard, with explicit exceptions requiring approval?
3. **A/B:** Spain baseline / Latin-American baseline (both document acceptable variants)?
4. **A/B:** plan A1–C2 now / detail A1–B2 first and gate C1/C2 planning on reviewer capacity?
5. **A/B:** require web + Flutter parity at release / permit explicitly labelled web-only scope under a separately approved exception to the current gate?
6. **A/B:** implement advanced Flutter games before their release / convert or omit those items only after a separately approved content plan?
7. **Yes/no:** require reviewed English and Arabic support in the agreed fields before any level approval?
8. **Yes/no:** require named reviewer assignments and a licensed, costed audio-provider proposal before new Spanish data work? (Provider, voice and budget selection remain a later concrete approval.)

## 7. Verified / Not verified
**Verified:** authenticated GitHub account; repository access to all four repos; complete requested eight-part plan, master method, main quality/script/upgrade/HSK/Hear-it docs, A1 plan/JSON, and five required renderer files. In-memory heading/field/text counts, R2 re-derivation, A1 type/vocabulary/metadata counts and replacement test executed. Supplemental main code confirms SRS, guidebook/vocabulary storage, localization, clip metadata/search and speech matching.
**File maps:** requested maps returned 404 on main. Located open PR #147 and read all four maps at `e75e3f7a7698a0d3b33cb689865089ebe5f045c8` (branch `docs/file-maps`); used these paths for supplemental reads. They are discovery snapshots, not proof of current deployments. Private code searches returned no results; direct path reads succeeded.
**NOT VERIFIED:** fresh live course sizes/counts; live exercises/audio/provider; existing learner SRS queues or migrations; live Spanish guidebooks/clips; formal CEFR/PCIC alignment; completed reviewer assignments/sign-offs; commercial licences, current provider pricing or approved budget; mobile/browser runtime behavior.
**Not run:** audit CLI (R2 was re-derived instead), full R1–R10 audit, npm test/build, Flutter analyze/test, mic/audio/clip playback, learner walkthroughs, external vendor/curriculum research, any live-server/API/database access.
**Writes:** only this report on the requested branch and one draft PR. No course data, audio generation, deployment, merge, secrets reads, AGENTS.md or scopes changes.

### Evidence links
All line numbers above use the fetched files. Plan/draft/master links are pinned to reviewed PR heads; supplemental links identify main-branch source read during this audit.

[P00]: https://github.com/alibilal121/erydu-api/blob/63ad63d3481b063eb827ecf5b368f38eea935aa1/docs/agents/reports/alibilal121/spanish-course-plan/00-index.md
[P01]: https://github.com/alibilal121/erydu-api/blob/63ad63d3481b063eb827ecf5b368f38eea935aa1/docs/agents/reports/alibilal121/spanish-course-plan/01-all-levels.md
[P02]: https://github.com/alibilal121/erydu-api/blob/63ad63d3481b063eb827ecf5b368f38eea935aa1/docs/agents/reports/alibilal121/spanish-course-plan/02-a1.md
[P03]: https://github.com/alibilal121/erydu-api/blob/63ad63d3481b063eb827ecf5b368f38eea935aa1/docs/agents/reports/alibilal121/spanish-course-plan/03-a2.md
[P04]: https://github.com/alibilal121/erydu-api/blob/63ad63d3481b063eb827ecf5b368f38eea935aa1/docs/agents/reports/alibilal121/spanish-course-plan/04-b1.md
[P05]: https://github.com/alibilal121/erydu-api/blob/63ad63d3481b063eb827ecf5b368f38eea935aa1/docs/agents/reports/alibilal121/spanish-course-plan/05-b2.md
[P06]: https://github.com/alibilal121/erydu-api/blob/63ad63d3481b063eb827ecf5b368f38eea935aa1/docs/agents/reports/alibilal121/spanish-course-plan/06-c1.md
[P07]: https://github.com/alibilal121/erydu-api/blob/63ad63d3481b063eb827ecf5b368f38eea935aa1/docs/agents/reports/alibilal121/spanish-course-plan/07-c2.md
[Master]: https://github.com/alibilal121/erydu-api/blob/eac17536797548b21b02b2757eb2ec535c22559a/docs/agents/reports/alibilal121/language-courses-master-plan.md
[A1D]: https://github.com/alibilal121/erydu-api/blob/06488d364a7cdda44828fcfa6746e9d6300c7035/docs/agents/reports/alibilal121/spanish-1-course-draft.md
[A1P]: https://github.com/alibilal121/erydu-api/blob/06488d364a7cdda44828fcfa6746e9d6300c7035/docs/agents/reports/alibilal121/spanish-1-plan.md
[Audit]: https://github.com/alibilal121/erydu-api/blob/main/scripts/audit-course-draft.js
[Gate]: https://github.com/alibilal121/erydu-api/blob/main/docs/agents/specs/language-course-quality-gate.md
[Upgrade]: https://github.com/alibilal121/erydu-api/blob/main/docs/agents/LANGUAGE-UPGRADE.md
[HSKPlan]: https://github.com/alibilal121/erydu-api/blob/main/docs/ws2-hsk1-pilot-plan.md
[HSKReport]: https://github.com/alibilal121/erydu-api/blob/main/docs/ws2-hsk1-report.md
[Hear]: https://github.com/alibilal121/erydu-api/blob/main/docs/hear-it.md
[Vocab]: https://github.com/alibilal121/erydu-api/blob/main/routes/vocabularyRoutes.js
[SRS]: https://github.com/alibilal121/erydu-api/blob/main/services/vocabReviewService.js
[Scheduler]: https://github.com/alibilal121/erydu-api/blob/main/services/srs/scheduler.js
[Learning]: https://github.com/alibilal121/erydu-api/blob/main/routes/learningRoutes.js
[Mistakes]: https://github.com/alibilal121/erydu-api/blob/main/routes/practiceRoutes.js
[Guidebooks]: https://github.com/alibilal121/erydu-api/blob/main/routes/adminGuidebookRoutes.js
[I18n]: https://github.com/alibilal121/erydu-api/blob/main/helpers/i18nContent.js
[ClipService]: https://github.com/alibilal121/erydu-api/blob/main/services/clips/clipService.js
[Web]: https://github.com/alibilal121/daybook-web/blob/main/src/pages/learning/Lesson.jsx
[Games]: https://github.com/alibilal121/daybook-web/blob/main/src/components/lesson-renderer/languageGames.jsx
[WebSpeak]: https://github.com/alibilal121/daybook-web/blob/main/src/components/lesson/SpeakExercise.jsx
[App]: https://github.com/alibilal121/daybook-app/blob/main/lib/screens/learning/exercise_screen.dart
[Model]: https://github.com/alibilal121/daybook-app/blob/main/lib/models/exercise.dart
[AppSpeak]: https://github.com/alibilal121/daybook-app/blob/main/lib/screens/learning/exercises/speak.dart
[Types]: https://github.com/alibilal121/daybook-admin/blob/main/src/components/studio/canvas/exerciseTypes.js
[Editors]: https://github.com/alibilal121/daybook-admin/blob/main/src/components/studio/canvas/editors/index.jsx
[Preview]: https://github.com/alibilal121/daybook-admin/blob/main/src/components/studio/canvas/preview/ExercisePreview.jsx
