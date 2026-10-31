# Work packages: order, roles, dependencies

**Status:** proposal for owner approval. Docs only.
This file is the **register** of work packages (WPs). It is edited only by the owner or the super-agent. Agents never edit it; they report on the WP issue (see `AGENT-PROTOCOL.md`). Live status is on the issues, not here.

## 1. Rules of order

1. **One level at a time per language. At most two languages in active content production at once.** Quality over speed.
2. A level starts only when the previous level of the same language has passed all gates and the owner has published it (or the owner waives this in writing).
3. Engineering fixes that content depends on come first (section 4).
4. Create at most 15 WP issues at a time. Create the next batch when the first batch is claimed or done.
5. The reviewer of a WP is never its author.

## 2. The chain for one language level

| Order | WP | Output | Lead agent | Reviewer | Depends on |
|---|---|---|---|---|---|
| 1 | `WP-<L>-<LV>-SYL` | syllabus file: 12 units x 4 lessons, titles (English, Arabic, target), objectives, can-do outcomes, grammar and function per lesson, vocabulary counts, exercise mix | `language-upgrade-lead` with `lang-grammar-notes` | `lang-level-mapper` (G3) | the language file `lang/<L>.md`; owner decisions for that language |
| 2 | `WP-<L>-<LV>-VOC` | vocabulary list with level source, translations (English, Arabic), pronunciation, examples | `lang-vocab-curator` | `lang-accuracy-reviewer` | SYL |
| 3 | `WP-<L>-<LV>-GB` | 12 unit guidebooks (grammar notes, key phrases, tips, contrast box; English and Arabic) | `lang-grammar-notes` | `lang-accuracy-reviewer` | SYL |
| 4 | `WP-<L>-<LV>-U01` ... `-U12` | one unit's JSON draft: 4 lessons, 10-12 exercises each, Arabic support text, `vocab_ids`, speech locale | `lang-exercise-generator` | `lang-accuracy-reviewer` (G2), then G3 | SYL, VOC, GB |
| 5 | `WP-<L>-<LV>-SPK` | speaking prompts and pronunciation notes for the level | `lang-speaking-coach` | `lang-accuracy-reviewer` | SYL |
| 6 | `WP-<L>-<LV>-CUL` | cultural and register notes, graded reading or stories | `lang-culture-stories` | `lang-accuracy-reviewer` | SYL |
| 7 | `WP-<L>-<LV>-AUD` | audio plan, files, provenance manifest | `lang-audio-pronunciation` | owner (licence) | U01-U12 texts final |
| 8 | `WP-<L>-<LV>-AR` | Arabic support text review (titles, instructions, hints, feedback, guidebooks) | `school-arabic-localizer` with `lang-translation-i18n` | a native Arabic reviewer (G4) | U, GB |
| 9 | `WP-<L>-<LV>-REV` | G2 language and G3 level reports for all units | `lang-accuracy-reviewer`, `lang-level-mapper` | owner | U, AR |
| 10 | `WP-<L>-<LV>-QA` | G5 platform walkthrough on web and app | `owner-web`, `owner-app` (or the owner) | owner | REV, AUD |
| 11 | `WP-<L>-<LV>-LOAD` | owner loads the draft after a database backup (never an agent) | owner (super-agent may prepare the SQL/import file) | owner | QA |
| 12 | `WP-<L>-<LV>-PUB` | owner publishes | owner | owner | LOAD |

`REP` (repair) replaces steps 1-4 when fixing an existing course. The repair chain for Spanish A1 is in section 5.

## 3. Order of work across languages

| Phase | What | Why this order |
|---|---|---|
| 0 | Owner decisions D1-D12 (section 6) | everything depends on them |
| 1 | Engineering foundations ENG-01, ENG-02, ENG-03, ENG-07, ENG-12 | titles in three languages, Arabic support, locale bug, RTL fixes, audit checks |
| 2 | **Spanish A1 repair** (`WP-ES-A1-REP`) and the Arabic titles data pack | the live course with known defects; proves the pipeline |
| 3 | Normalize existing: English A1 and Chinese HSK1 (map to the contract; add Arabic and titles) | already live, cheaper than new courses |
| 4 | Empty shells: Arabic A1 and Turkish A1 | published but empty |
| 5 | Next levels of live languages, one at a time: ES A2, ZH HSK2, EN A2, AR A2, TR A2, then B1 | follows the master plan |
| 6 | New languages, one at a time, after ENG-13: FR A1, DE A1, JA N5, KO TOPIK 1 | each needs platform readiness (fonts, speech locale, TTS) and an owner decision to start |
| 7 | Upper levels (B2, then C1, C2) | only with learner data and reviewers |

## 4. Engineering work packages (from the studio audit, PRs #148 and #150)

| ID | What | Touches | Size | Depends on |
|---|---|---|---|---|
| ENG-01 | Add `title_target` / `name_target` for course, unit, lesson; API returns the original next to the localized text; web and app show it as a subtitle | erydu-api migration + `helpers/i18nContent` + learning routes; daybook-web; daybook-app | M | D12 |
| ENG-02 | Arabic support storage and reading: `metadata.ar` for exercises, `translation_ar` for vocabulary, `*_ar` for guidebooks; API selects by `x-lang` with English fallback; apps read it | erydu-api; web; app | M | D12 |
| ENG-03 | Audit script and Studio import: check three titles, `metadata.ar`, `vocab_ids`, speech locale, audio manifest | `scripts/audit-course-draft.js`; Studio import | M | ENG-02 |
| ENG-04 | Publishing gate: a course cannot be published without a recorded audit pass and sign-off (warning first) | erydu-api; admin | M | ENG-03 |
| ENG-05 | Chemistry-style short explanation blocks inside language lessons | admin studio; web; app | L | |
| ENG-06 | Flutter players for the six web-only games, or the owner's written exception | daybook-app | L | |
| ENG-07 | Speaking: default locale from the course language (remove the zh-CN fallback); per-language text normalization; later pronunciation scoring | web; app; erydu-api | M | |
| ENG-08 | Typed-answer grading normalization per language (accents, diacritics, case, width) | erydu-api | M | |
| ENG-09 | Exercise analytics: error rate, hint use, time; flag outliers | erydu-api; admin | M | |
| ENG-10 | Action that syncs labels from STATUS comments | `.github` (owner only) | S | |
| ENG-11 | Studio import/export round trip including vocabulary, guidebooks and metadata; duplicate keeps everything | erydu-api; admin | M | |
| ENG-12 | RTL/bidi fixes on course screens: punctuation, unit counter order, XP label (the Arabic-interface prompt) | web; app | S | |
| ENG-13 | Platform readiness for new languages: language rows, fonts (CJK, Hangul), speech locales, TTS voices, keyboards | all four repos | L | D11 |
| ENG-14 | Audio manifest validator | `scripts/` | S | |
| ENG-16 | **Run the audit automatically.** The agents' GitHub connector cannot run scripts, so gate G1 needs a GitHub Action that runs `scripts/audit-course-draft.js` (and the ENG-03 checks) on every draft file in a pull request and posts the result. Until it exists, Claude or the owner runs the script and pastes the output into the PR. | `.github` (owner or `ci-builder` only); `scripts/` | S | |
| ENG-15 | Already done: canvas bulk-save bug, duplicate/import metadata loss (PR #151) | erydu-api | done | |

## 5. Starting work packages, ready to create

**Phase 2: Spanish A1 repair.** Source: the A1 draft on `main` under `docs/agents/reports/alibilal121/`, defect IDs in `docs/agents/reports/school-lesson-author/spanish-plan-gap-check.md` (26 duplicate-option exercises) and `.../language-studio/language-task-drafts.md` (44 fill-blank answers missing).

| WP | Output | Lead |
|---|---|---|
| `WP-ES-A1-REP-01` | repaired exercises for the 70 defect ids; audit R1-R10 = 0 failures | `lang-exercise-generator` |
| `WP-ES-A1-REP-02` | `metadata.vocab_ids`, `metadata.lang` (es-ES or the chosen variety) on all 504 exercises | `lang-exercise-generator` |
| `WP-ES-A1-REP-03` | Arabic titles and descriptions for 12 units and 48 lessons + SQL (safe to run twice); `title_target` values | `school-lesson-author` |
| `WP-ES-A1-REP-04` | Arabic support text for all exercises, vocabulary and 12 guidebooks | `school-arabic-localizer` |
| `WP-ES-A1-REP-05` | audio provenance check: every audio file named, source, licence | `lang-audio-pronunciation` |
| `WP-ES-A1-REP-06` | G2, G3, G4, G5 reviews | reviewers as in section 2 |
| `WP-ES-A1-LOAD` / `-PUB` | owner loads (database backup first) and publishes | owner |

**Phase 2 support packages:** `WP-ZH-ALL-STD-00` (fetch the official HSK syllabus from chinesetest.cn; record version, URL, licence; lead `lang-level-mapper`, reviewer `language-upgrade-lead`) and `WP-ALL-AUD-00` (audio provider comparison with 10 sample sentences per language and the licence text of each provider; lead `lang-audio-pronunciation`, decision by the owner).

**Phase 3:** `WP-EN-A1-MAP` (map the 10 units / 90 lessons to the contract: titles, Arabic, vocab links) and `WP-ZH-H1-MAP` (HSK1: confirm the official list source, add Arabic and titles, keep 11 units).

**Phase 4:** `WP-AR-A1-SYL`, `WP-TR-A1-SYL` and the chain in section 2.

## 6. Owner decisions

**Recorded on 2026-10-03 in `DECISIONS.md`** (best-practice choices for D1-D8, D11, D12; D9 and D10 stay with the owner). The table below is the original proposal, kept for reference; `DECISIONS.md` wins.


| ID | Decision | Recommendation | Needed by |
|---|---|---|---|
| D1 | Approve this folder as the single current language plan | yes | phase 0 |
| D2 | Chinese: which HSK version to pin, and simplified or traditional | simplified; pin from chinesetest.cn before HSK2 | before ZH HSK2 |
| D3 | Variety per language: Spanish (Spain or Latin America), English (British or American), French (France or Canada), Arabic (Modern Standard first) and the same choice for any new language | owner's market; one variety per course | before ES A1 repair finishes |
| D4 | Plan all levels now or A1-B2 first | A1-B2 first | phase 0 |
| D5 | Arabic: Modern Standard first; which reference (CEFR-based RLD, Al-Arabiyya Bayna Yadayk, Al-Kitaab) | MSA first; pick one reference | before AR A1 |
| D6 | Mobile: build the six web games in Flutter, or avoid them | avoid them for now (ENG-06 later) | phase 1 |
| D7 | Arabic support text required in every course | yes for all levels | phase 0 |
| D8 | English (10/90) and Chinese (11/44): keep size or normalize | keep until a migration plan exists | phase 3 |
| D9 | Audio provider, voices and budget | after a cost and licence comparison | before any audio WP |
| D10 | Named reviewers per language (people, not only agent names) | owner assigns | before G2 |
| D11 | Which new languages to start (French, German, Japanese, Korean) and in what order | FR, DE first; JA, KO after ENG-13 | before phase 6 |
| D12 | Approve the title contract (English base, Arabic, target-language title) and ENG-01, ENG-02 | yes | before ENG-01 |

## 7. Issue template for a WP (the super-agent creates issues from this)

```
Title: [WP-ES-A1-SYL] Spanish A1 syllabus
Labels: lang:es, level:a1, kind:syl, status:ready
Goal: (one sentence)
Inputs: (file paths, PRs)
Output: (exact file names and where they go)
Depends on: (WP ids that must be done)
Lead role: (agent id)  Reviewer: (agent id, not the lead)
Exit test: (gates from QUALITY.md; commands)
Do not: (the Never list in AGENT-PROTOCOL.md section 10)
```

## 8. Start state of each language

| Language | Level now | First WP | Blocked by |
|---|---|---|---|
| Spanish | A1 exists (defects) | `WP-ES-A1-REP-01..06` | D3, D9, ENG-01/02 for titles and Arabic fields |
| Chinese | HSK1 live | `WP-ZH-H1-MAP` | D2 |
| English | 90 lessons live | `WP-EN-A1-MAP` | D8 |
| Arabic | empty course | `WP-AR-A1-SYL` | D5, D9 |
| Turkish | empty course | `WP-TR-A1-SYL` | D9 |
| French | no course | `WP-FR-A1-SYL` | D11, ENG-13 |
| German | no course | `WP-DE-A1-SYL` | D11, ENG-13 |
| Japanese | no course | `WP-JA-N5-SYL` | D11, ENG-13 |
| Korean | no course | `WP-KO-T1-SYL` | D11, ENG-13 |

## 9. Staffing: who does the work (checked against branches on GitHub, 2026-10-02)

**Roles in the chain and the existing agent for each.** No new agent is required to start.

| Role | Agent | Activity seen on GitHub |
|---|---|---|
| Project manager (October 2026) | `school-lesson-author` | active |
| Coordination after October | `language-upgrade-lead` | set up on 2026-10-03; three daily tasks; diary on issue #66 |
| Syllabus, level review (G3) | `lang-level-mapper` | active |
| Vocabulary | `lang-vocab-curator` | **no branch seen: not set up yet** |
| Guidebooks, grammar | `lang-grammar-notes` | active |
| Unit exercises | `lang-exercise-generator` | active |
| Speaking prompts | `lang-speaking-coach` | active |
| Culture notes, stories | `lang-culture-stories` | active |
| Audio | `lang-audio-pronunciation` | active (permission check only) |
| Translation, Arabic support | `lang-translation-i18n`, `school-arabic-localizer` | active |
| Language review (G2) | `lang-accuracy-reviewer` | works through issue comments, not branches; ran once on 2026-10-01 (issue #39); **check that its scheduled tasks keep running** |
| New-language onboarding | `lang-onboarding` | active |
| Platform check (G5) | `owner-web`, `owner-app` | **no branch seen; agents cannot play the apps, so G5 is a human walkthrough** |
| Engineering | `owner-api` (API), `owner-admin`, `f02-language-learning`, `f05-practice`, `f04-review-srs`, `f13-hear-it`, `db-migrations`, `ci-builder`, or Claude/the super-agent | `owner-api` active |

**What agents cannot do:** run scripts, play the app, listen to audio, or judge pronunciation. Those need CI (ENG-16), the owner, or people.

**People needed (not agents):** one native or fluent reviewer for each language that goes live: Spanish, Arabic and Turkish first, then Chinese; French, German, Japanese, Korean only when started (decision D10).

**Throughput limit:** each agent runs three times a day and may hold two work packages. One unit-content package is about one run, so one `lang-exercise-generator` drafts a 12-unit level in roughly four days, and reviewers need similar time. That is why at most two languages are in production at once. If a level is too slow, add a second drafting agent (`lang-exercise-generator-2`) rather than relaxing a quality rule.

**Added agents, only if needed:** a second exercise generator; later one lead per new language (French, German, Japanese, Korean) once the owner approves D11. Create them with the usual one-prompt setup and register them in `scopes.json` (owner-only change).
