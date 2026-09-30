# Learning content in the learner's own language: problem, target, tasks

For the **language agent**. Written 2026-09-30 from what the owner saw on the phone and from read-only checks of the live database. Owner rules apply (AGENTS.md): docs and dry-run scripts only; nothing goes to the live database without the owner's exact "go" and a fresh backup; say "not run" for anything you did not run.

## 1. The problem (owner's words, cleaned up)

A learner has two languages:

- **Interface language** (what the app and its lesson text are written in): today `en` or `ar`.
- **Learning language** (what they study): English, Chinese, Spanish, Turkish, Arabic ...

Everything the learner reads that is *explanation* (unit and lesson titles, descriptions, the meaning of a word, question wording, hints, feedback) must be in the **interface language**. Only the *target text* (the English word, the Chinese character) stays in the learning language. Today that is only true for course names, and, since 2026-09-30, for the English A1 and Chinese HSK1 unit and lesson titles.

Owner reports: an Arabic-interface learner opening Chinese saw English unit titles, English word meanings ("you", "to listen") and English question wording. The owner wants this fixed **for every language we have or will add**, and the text to be **editable from the admin panel** so it does not depend on developers or seed scripts.

## 2. What is true today (checked, not assumed)

Read-only queries on the live database, 2026-09-30:

| Course | Units | Lessons | Arabic unit/lesson titles | Content |
|---|---|---|---|---|
| english-essentials | 10 | 90 | all present | 604 words, 1711 exercises, meanings in Arabic |
| chinese-basics | 11 | 44 | all present (added 2026-09-30) | 150 words, 571 exercises, **meanings and questions in English only** |
| arabic-foundations, spanish-explorer, turkish-journey | 0 | 0 | - | no content yet |
| school | 0 | 0 | - | separate school system |

Where translations can live now:

- `courses`: `name_ar`, `description_ar`, `language_ar`, `level_ar`. `units` and `lessons`: `title_ar`, `description_ar`.
- **Nothing else has a translation column.** `vocabulary` has one `translation` column and one `example_translation` column (a single language per row). `exercises` has one `question`, `options`, `correct_answer`, `hint` (a single language per row).
- The API chooses the Arabic column when the request has `x-lang: ar` or `?lang=ar` (`helpers/i18nContent.js`: `localizeRow(s)`, `getLang`). Only `ar` is supported. Any other value falls back to English.
- Endpoints that returned English titles even with `x-lang: ar` (fixed on branch `fix/localize-lesson-titles`): home "continue learning" card and `/practice/mistakes`. Others may exist. Audit every endpoint that returns `lessons`, `units`, `courses` or `vocabulary` (see task A).
- The app sends `x-lang` from the saved interface language. The admin panel sends it too (`src/api/client.js`).
- Chinese UI does not exist in the app or admin. "If I am Chinese" therefore means: the design must allow a third interface language without code changes per language.

Why exercises are the hard part: a question like `What does "你" mean?` with options `you / to listen / ...` and `correct_answer = "you"` is graded by comparing text (`services/answerGrader.js`). The meaning is baked into the question, the options and the answer. Translating it means changing the answer string too, and progress already saved refers to those exercise ids.

## 3. Target behaviour (acceptance table)

| Learner's interface | Learning | Unit / lesson titles and descriptions | Word meaning | Question wording, hints, feedback | Target text |
|---|---|---|---|---|---|
| Arabic | English | Arabic | Arabic | Arabic | English |
| Arabic | Chinese | Arabic | Arabic | Arabic | Chinese + pinyin |
| English | Chinese | English | English | English | Chinese + pinyin |
| English | English (A1) | English | English (simple definition or picture) | English | English |
| Chinese (future) | English | Chinese | Chinese | Chinese | English |
| any | any new language | same rule | same rule | same rule | target language |

Rule for missing text: fall back to English, never to an empty string, and **report the gap** (task E) instead of hiding it.

## 4. Recommended design (agent to confirm or improve, docs first)

1. **Stop adding `_ar`, `_zh`, `_tr` columns.** Add one table for all translated content, for example `content_translations(entity_type, entity_id, field, lang, value, updated_by, updated_at)` with a unique key on the first four. Keep the existing `_ar` columns as-is and read them as a fallback so nothing breaks. Migration is additive and safe to run twice (AGENTS.md section 7).
2. **API:** extend `getLang` to accept any code from a list in settings, and make `localizeRow(s)` read the new table with the order: requested language, then `_ar` column (if `ar`), then English.
3. **Vocabulary:** meaning per language comes from that table (`vocabulary.translation` stays the English source).
4. **Exercises** (decide with the owner, tasks B and C):
   - *Option 1, one exercise set per interface language.* Simple and gradeable as today. Cost: duplicated rows, more seeding, progress does not carry across interface languages.
   - *Option 2, build at request time.* Meaning questions reference `metadata.vocab_ids`; the API builds question, options and expected answer from vocabulary translations in the requested language, and grades by vocabulary id or option index. Cost: bigger API change; app and web must submit ids for these types.
   - Our recommendation is Option 2 for word-meaning types (multiple-choice, match, listening, true-false built from a word) and translated text fields for the rest (fill-blank, sentences, hints).
5. **Admin panel:** one "Translations" panel in the lesson studio and course editor: pick a language, see every title, description, word meaning, question and hint next to its English source, edit inline, filter **missing**, export and import CSV for translators. Show a per-course coverage bar for each language.

## 5. Tasks for the agent (in this order)

- **A. Audit (docs only).** List every API route and every app and web screen that shows a title, description, word meaning, question or hint, and mark whether it honours `x-lang`. Output `docs/language/AUDIT-LOCALIZATION.md` with route, file, line and status. Start from `routes/learningRoutes.js`, `homeSummaryRoutes.js`, `practiceRoutes.js`, `dashboardRoutes.js`, `profileRoutes.js`, `learnerInsightsRoutes.js`, `vocabReviewService.js`, `sideQuestRoutes.js`, and the Flutter and web equivalents.
- **B. Content inventory (docs only).** For each course: how many words, sentences, questions and hints exist, and in which language each is written today. Chinese HSK1: 150 words and 571 exercises are English-only. English A1 has Arabic meanings but no English definitions, so an English-interface learner sees Arabic.
- **C. Write the translations as reviewable data files** (not SQL): Arabic meanings for the 150 HSK1 words and their example sentences; English definitions or example-based glosses for English A1 (owner to decide whether English-interface learners should see Arabic at all). Use the existing data-file style in `scripts/data/english-a1/`. A native speaker must review; the reviewer is still undecided (`OWNER-FEEDBACK.md`).
- **D. Propose the schema and API change** from section 4 as `docs/language/DESIGN-LOCALIZATION.md`, including the migration file text, the grading change for Option 2, and how existing saved progress and `lesson_attempts` are kept valid. Do not write the migration into `migrations/` until the owner approves the design.
- **E. Coverage report script (dry run, read only):** `node scripts/report-translation-coverage.js` prints, per course and per language, how many titles, descriptions, meanings, questions and hints are missing. This is the file the admin panel coverage bar will later use.
- **F. New languages checklist.** Arabic, Spanish and Turkish courses have no units. Each new course must ship with titles, descriptions, meanings and hints in every supported interface language, or be marked "Arabic/English only" so it is not offered to others.

## 6. What is already done (so you do not redo it)

- Arabic titles for the 11 Chinese units and 44 lessons: `scripts/add-i18n-hsk1-titles.js` (branch `feat/hsk1-arabic-titles`), applied on the live database 2026-09-30 after a backup. It only fills empty fields. Descriptions for the 33 teaching lessons are the Chinese words taught (for example "你 · 好 · 再见 · 请"), which is language-neutral.
- Arabic names for lessons, units and courses on the home card and in mistakes: branch `fix/localize-lesson-titles`, applied on the live server 2026-09-30.
- English A1 unit and lesson titles, descriptions and Arabic meanings: `scripts/data/english-a1/`.
- HSK1 spoken audio (179 clips) replaced dead text-to-speech links. See `docs/english/HANDOVER.md` for the English audio pattern.

## 7. Rules for this work

- Do not rewrite finished English A1 content. Add to it.
- One purpose per branch. Docs first, then data files, then scripts, then the migration after approval.
- Every script defaults to a dry run and fills **only empty** fields; `--apply` needs the owner's go and a backup.
- Grading must stay correct: any change to `question`, `options` or `correct_answer` must keep `services/answerGrader.js` and `__tests__/answerGrader.test.js` passing.
- Keep learner text out of code: app and web strings go through i18n keys, content through the database.

## 8. Open decisions for the owner

1. Option 1 or Option 2 for exercises (section 4).
2. Should an English-interface learner of English A1 see Arabic meanings? (Recommended: no; English definitions or pictures.)
3. Which third interface language comes first (Chinese, Spanish, Turkish)?
4. Who is the native reviewer per language?
5. Is machine translation acceptable as a first draft that a reviewer then corrects? (Recommended: yes, marked "draft" and hidden from learners until reviewed.)
