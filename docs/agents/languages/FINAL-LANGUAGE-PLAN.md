# Final language plan (Daybook / Erydu)

> **Superseded in part (2026-10-02):** the nine-language structure, quality rules, agent protocol and work packages are now in the other files of this folder (start at `README.md`). This file stays as the five-language background and its owner decisions D1-D10 are carried into `WORK-PACKAGES.md` (D1-D12).

**Status:** proposal for owner approval. Nothing here changes data, the live server or the database.
**Date:** 2026-10-02. **Replaces as "current plan":** PR #131 (600-note Spanish plan, template text). **Builds on:** master method (PR #123), Spanish A1 draft and plan (PR #121), gap report (PR #148), quality gate (`docs/agents/specs/language-course-quality-gate.md`), audit script (`scripts/audit-course-draft.js`), HSK1 pilot (`docs/ws2-hsk1-report.md`).

## 1. Principles (owner rules, in order)

1. **Official frameworks and well-known syllabi decide WHAT is taught** (levels, topics, grammar order, word lists). Our own content decides HOW it is taught.
2. **All teaching content is written by us, in Daybook's form**: short explanation + interactive exercises (same style as the live Chemistry lessons). We never copy text, dialogues, exercises or illustrations from a textbook. Word lists and syllabus outlines are facts/specifications and may guide us; their licence is recorded per source (section 3).
3. **One language at a time, one level at a time.** The next level or language starts only after the previous one passes the quality gate (audit script = 0 failures, language review, level review, web + app playable, human walkthrough, audio licence).
4. **Only the owner publishes.** Agents write drafts as data files and reports; the owner loads and publishes after a backup.
5. **Say only what was verified.** Every source below is marked verified / not verified.

## 2. The five languages and their official skeletons

| Language | Level scale | Official skeleton we follow (what we take) | Exam anchor | Daybook state (from the master plan, not re-checked live) |
|---|---|---|---|---|
| **Chinese** | HSK | Official HSK word list + grammar points per level. Pilot uses **HSK 2.0 Level 1 (150 words)**. | HSK | HSK1 pilot live: 11 units / 44 lessons |
| **Spanish** | CEFR A1-C2 | **PCIC** (Instituto Cervantes, *Plan curricular. Niveles de referencia para el español*): functions, grammar, vocabulary, pronunciation, culture inventories per level | DELE | A1 draft: 12 units / 48 lessons / 504 exercises, has defects; published course exists |
| **Turkish** | CEFR A1-C2 | **Yedi İklim** set of the Yunus Emre Institute (built on CEFR levels and life domains, A1-C2) plus university TÖMER course sequences for topic and grammar order | TÖMER / Yunus Emre Turkish proficiency exams | Published but **empty** (0 units) |
| **English** | CEFR A1-C1 | **English Vocabulary Profile** (Cambridge, level of words/phrases) and Cambridge exam vocabulary lists per level, CEFR descriptors | Cambridge exams | Published: 10 units / 90 lessons (not 12x4) |
| **Arabic** | CEFR-style A1-B2 first, mapped to ACTFL | No single official body. Candidates: *Al-Arabiyya Bayna Yadayk* (reported CEFR-aligned up to B1/B2), *Al-Kitaab fii Ta'allum al-Arabiyya* (ACTFL-aligned). **Owner picks the reference (decision D5).** | none single | Published but **empty** (0 units) |

### Sources checked in this session (web search; open the page to confirm before relying on a number)
- HSK 3.0 (nine levels, 11,092 words in total): [thatsmandarin](https://thatsmandarin.com/blog/new-hsk-2021-all-you-need-to-know), [hsklord](https://hsklord.com/blog/new-hsk-3-0-complete-guide). **Sources disagree on the Level 1 size (300 vs about 500 words; our pilot doc says about 500) and on dates.** HSK 2.0 Level 1 = 150 words is what the pilot uses.
- PCIC: [Instituto Cervantes PCIC description](https://libreria.educacion.gob.es/ebook/177215/free_download). It describes a prestigious centre-north Spanish (Castilian) variety, so the **Spain vs Latin-America choice (D3) must be made explicitly**; PCIC does not make it for us.
- Yedi İklim / TÖMER: [Yedi İklim set study](https://acikerisim.nevsehir.edu.tr/handle/20.500.11787/497?show=full), [TÖMER coursebooks](https://tomer.sdu.edu.tr/en/turkish-course/coursebooks-12318s.html). Exact exam names and lists **not verified**.
- English Vocabulary Profile: [Cambridge](https://www.cambridge.org/core/product/418955FC7ED2455E98A499BC40C2C816) (about 7,000 headwords, CEFR-levelled). **Oxford 3000/5000 was not confirmed in this search.**
- Arabic: [HBKU Arabic CEFR/ACTFL descriptions](https://www.hbku.edu.qa/en/chss/arabic-course-descriptions-adults), research on textbook alignment. Textbook-to-level claims are **from secondary sources, not verified**.

## 3. Rights and licences (record before any list is stored)

- Store **only what we need**: the word, its level, our own translation and example. Do not store textbook sentences.
- HSK lists are published by the official test body (Chinese Testing International). **Correction (found in the studio audit):** `scripts/data/hsk1.js` points to a third-party GitHub copy of the old HSK list, not the official page, with no pinned version; its equality with the official list and its licence are **not verified**. Before HSK2 or any re-seed: pin the official source and version, and record the licence.
- EVP is a Cambridge resource: use it to **assign levels**, do not copy the database. Ask Cambridge for permission if we want to bundle it. **Not verified.**
- PCIC is free to read online; we map our units to its inventories and write our own content.
- Yedi İklim and Arabic textbooks are copyrighted books: **use their table of contents (topic and grammar order) as a guide only.**
- Audio: licensed commercial TTS or recorded voices only; every file gets a provenance record (see section 6).

## 4. The shared Daybook language form (same for every language)

- **Size:** 12 units x 4 lessons per level (48 lessons). Existing exceptions (Chinese 11/44, English 10/90) are kept until the owner approves a migration (D8).
- **Unit recipe:** L1 introduce, L2 controlled practice, L3 guided production, L4 mixed review + checkpoint.
- **Lesson shape:** one objective in plain words; a **short explanation** (3-6 lines, in English with Arabic where required); 10-12 exercises; at least 2 retrieval items from earlier lessons.
- **Exercise mix (10 items):** multiple-choice, listening, fill-blank with word bank, true-false (balanced), match, word-order, speaking, then 3 of: sentence-builder, unscramble, word-guess, word-search, crossword, Hear-it clip.
- **Mobile rule (gate R8):** the Flutter app plays only multiple-choice, listening, fill-blank, true-false, word-order, match, speaking, clip. Until the app gets the six web-only games, a course for release uses only those types (owner decision D6).
- **Data links:** every exercise carries `metadata.vocab_ids` (feeds spaced review) and the speaking exercises carry the correct speech locale (es-ES / es-MX, tr-TR, ar, zh-CN, en-GB/en-US). Missing locale currently falls back to zh-CN: this is a bug risk for every non-Chinese course.
- **Support language:** English always; Arabic fields where the owner requires them (D7). Hints must never contain the answer.
- **Guidebooks:** one grammar guidebook per unit, written by us (grammar_notes, key_phrases, tips).
- **Audit:** `node scripts/audit-course-draft.js <export>` must report 0 failures (rules R1-R10) before human review.

## 5. What is different per language (shape the content, not the template)

- **Chinese:** characters + pinyin + tones; measure words; character-order exercises use character tiles; HSK levels not CEFR; every sentence only uses words already taught. Decide 2.0 vs 3.0 lists for HSK2+ (D2).
- **Spanish:** variety policy (Spain/Latin America, tú/usted/vosotros/voseo); ser/estar, agreement, clitics, past-tense contrasts, staged subjunctive; accents, ñ, punctuation; false friends; locale-aware speaking.
- **Turkish:** vowel harmony, agglutinative suffix chains (build with word-order/unscramble on morphemes), SOV order, special letters (ç ğ ı ö ş ü), formal/informal address; tr-TR speech.
- **English:** accent/variety choice, spelling variants, phrasal verbs from B1, pronunciation of irregular spelling; levels from EVP; existing 90-lesson course needs a mapping, not a rewrite.
- **Arabic:** right-to-left layout in every player, Modern Standard vs dialect (D5), script (letters in 4 forms, diacritics shown/hidden by level), root-pattern system; check RTL in word-order tiles and match.

## 6. Phases with exit criteria

| Phase | Work | Done when | Owner of the work |
|---|---|---|---|
| 0 | Owner answers decisions D1-D10; one folder of truth (this folder) | decisions recorded | owner + Claude |
| 1 | **Spanish A1 repair**: fix the 26 duplicate-option exercises and 44 missing-answer fill-blanks (26 duplicate-option IDs are listed in PR #148; the 44 fill-blank IDs are listed in `docs/agents/reports/school-lesson-author/language-studio/language-task-drafts.md`), add `vocab_ids`, speech locale, Arabic/English support, guidebooks; re-run audit | audit = 0 failures; reviewer sign-off | school-lesson-author + lang-accuracy-reviewer |
| 2 | Live check (read-only) of what is published for each language; decide unpublish of empty/failed courses | owner list of what is live | Claude + owner "go" |
| 3 | Audio source chosen, cost estimate per level, provenance manifest | owner approves provider | owner |
| 4 | Normalize English A1 and Chinese HSK1 to the shared form | audit passes, no user progress lost | language agents, owner migrates |
| 5 | **Per-language syllabus (real, unit-by-unit)**: one language at a time in this order: Spanish A2, Arabic A1, Turkish A1, then Chinese HSK2, English A2 | syllabus file reviewed; 12 units x 4 lessons named; grammar + vocabulary counts + exercise mix per lesson | one syllabus agent per language |
| 6 | Content in batches of one unit, each through the gate | published by owner | lesson agents, reviewers |

A syllabus file per language must contain, for every lesson: objective, grammar point, 6-10 target words/chunks (with level source), exercise mix, review items, and the audio/clip need. No template text; every note unique.

## 7. Roles (existing agents)

`language-upgrade-lead` coordinates; `lang-level-mapper` checks level fit; `lang-vocab-curator`, `lang-grammar-notes`, `lang-exercise-generator`, `lang-audio-pronunciation` produce drafts; `lang-accuracy-reviewer` signs each lesson; `owner-web` / `owner-app` check playability; `school-lesson-author` is the project manager during October 2026. The owner approves and publishes.

## 8. Owner decisions needed

| # | Decision | Recommendation |
|---|---|---|
| D1 | Approve this plan as the single current plan, close PR #131 as superseded | yes |
| D2 | Chinese: HSK 2.0 or 3.0 lists for HSK2 and above | keep 2.0 for HSK1-2, decide for 3+ after checking the official syllabus |
| D3 | Spanish variety | owner chooses by learner market; Latin America is more common for learners, PCIC is Castilian-based |
| D4 | Start Spanish A1 repair now | yes |
| D5 | Arabic: Modern Standard first, which reference book | MSA first; pick one reference |
| D6 | Mobile: build the six web games in Flutter, or restrict courses to app-playable types | restrict for now |
| D7 | Arabic support text required in every language course | yes for A1-A2 |
| D8 | English (90 lessons) and Chinese (44 lessons): normalize to 12x4 or keep | keep until a migration plan exists |
| D9 | Audio provider and budget | owner decides after a cost comparison |
| D10 | Reviewers: who are the named people for each language | owner assigns |

## 9. Verified / not verified

**Studio audit (merged, PR #150) adds:** `docs/agents/reports/school-lesson-author/language-studio/` (studio inventory, rules, books register, future additions, task drafts). Studio bugs it found are fixed in PR #151.
**Verified (read in this session):** the repo documents named in the header; the PR #148 report; the audit script header; the HSK1 pilot report stating HSK 2.0 Level 1, 150 words.
**Not verified:** live course contents and counts (API not reachable here); official page text behind every web source above; licence terms of every word list; Arabic textbook-to-level claims; Turkish exam names; whether Spanish A1 is currently published with the defects.
**Not run:** audit script, tests, any playtest.
