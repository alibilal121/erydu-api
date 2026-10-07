# Agent audit, 2026-10-07: what exists, what is missing, who starts next

**Status:** report for the owner. Docs only: nothing here changes data, the live server or any agent's account.
**How it was made:** the platform numbers come from a **read-only query of the live database on 2026-10-07**; agent activity comes from the GitHub branches and issues of the four repos. Anything not read this way is marked *not verified*.

## 1. In five lines

1. The system is already large: **64 agents** are registered in `scopes.json` (63 in the prompt book, plus `english-content-lead`/`alibilal121` branches that are not registered). **39 have pushed work to GitHub; 25 never have.**
2. **School:** 17 grade rows (KG1-2, Grade 1-12, Vocational 1-3) hold **126 "books"** (one subject in one grade, two terms each). **Only 3 have content** (Grade 12 Physics 137 lessons, Biology 85, Chemistry 75). The other 123 are empty. No PDF has ever entered the book pipeline (there is no `~/book-inbox`), so the 8 `book-*` agents have nothing to work on.
3. **Languages:** all **9 languages now have a live A1/beginner course** (the plan documents still say four of them do not exist). Nothing above A1 exists anywhere. **Stories exist only for English (10) and Chinese (3). There are no mock exams for any language.** Hear-it clips: Arabic 4, English 12, Spanish 2, Chinese 1 (unpublished), none for the other five.
4. **Nobody owns one language end to end, and nobody owns one book.** The agents are organised by *function* (vocabulary, exercises, audio...). The owner's model (one agent per book, one agent per language) is not in the roster.
5. **Agents cannot start themselves.** They are ChatGPT agents with their own GitHub accounts; each needs 7 setup steps done by the owner (Agent Hub, Setup tab). Claude cannot create GitHub accounts or ChatGPT agents.

## 2. What the platform really has (live database, 2026-10-07)

### School
| Grade | Books (subjects) | Units | Lessons | Published |
|---|---|---|---|---|
| KG1, KG2 | 6 each | 0 | 0 | 0 |
| Grade 1, 2, 3 | 5 each | 0 | 0 | 0 |
| Grade 4, 5, 6 | 7 each | 0 | 0 | 0 |
| Grade 7, 8, 9 | 10 each | 0 | 0 | 0 |
| Grade 10 | 9 | 0 | 0 | 0 |
| Grade 11 | 12 | 0 | 0 | 0 |
| **Grade 12** | 9 | **24** | **297** | 297 |
| Vocational 1, 2, 3 | 6 each | 0 | 0 | 0 |
| **Total** | **126** | 24 | 297 | 297 |

Grade 12: Physics 11 units / 137 lessons, Biology 5 / 85, Chemistry 8 / 75; **Arabic, Mathematics, Economics, Geography, History and Islamic Education: 0**.
Other school figures: 55 items (all published), 4 assessments, 12 blueprints, 10 skills, 0 misconceptions, 1 class, 4 teachers, 18 users.

### Languages (one course each, all published)
| Language | Level | Units / lessons | Exercises (with audio URL) | Vocabulary | Stories | Guidebooks | Hear-it clips |
|---|---|---|---|---|---|---|---|
| Arabic | Beginner | 12 / 48 | 504 (144) | 187 | **0** | 12 | 4 |
| Chinese | Beginner (HSK1) | 11 / 44 | 713 (571) | 150 | 3 | 11 | 1 (not published) |
| English | Beginner | 10 / 90 | 1,711 (730) | 604 | 10 | 10 | 12 |
| French | A1 | 12 / 48 | 504 (144) | 187 | **0** | 12 | **0** |
| German | A1 | 12 / 48 | 504 (144) | 187 | **0** | 12 | **0** |
| Japanese | N5 | 12 / 48 | 504 (144) | 257 | **0** | 12 | **0** |
| Korean | TOPIK 1 | 12 / 48 | 504 (144) | 257 | **0** | 12 | **0** |
| Spanish | A1 | 12 / 48 | 504 (216) | 144 | **0** | 12 | 2 |
| Turkish | Beginner | 12 / 48 | 504 (144) | 187 | **0** | 12 | **0** |

"With audio URL" counts rows that have a non-empty URL. It does **not** prove the file exists or plays (issue #199 says blanks are kept until verified). Vocabulary audio URLs are present for every word.

## 3. Where the plan documents disagree with reality

| Document says | Live data says | Effect |
|---|---|---|
| `languages/README.md` and `WORK-PACKAGES.md` section 8: Turkish and Arabic courses "empty", French, German, Japanese, Korean "not created" | all four exist with 12 units / 48 lessons | agents that read the "start state" will plan work that is already done |
| `DECISIONS.md` D11: new languages "deferred" until Spanish A1 is published | the four new languages were built anyway (issues #211-#234, #195, #193) | the decision log no longer describes what happened; the owner should record a new decision |
| `AGENT-PROMPTS.md` roster: 63 agents | `scopes.json`: 64 entries; branches `english-content-lead` and `alibilal121` are not registered | the scope check fails any PR from an unregistered agent |
| `SCHEDULE.md`: one agent per repo area at once (`lock:<area>`) | many book stewards would all be `area:school` | one lock per book folder is needed (section 7) |

`languages/README.md` was corrected in this change (live-state table). The other items need an owner decision.

## 4. Who is really working (GitHub, 2026-10-07)

**39 agents have branches** (days since their last push): same-day or yesterday: `f12-i18n-design`, `owner-pipeline`, `school-curriculum-architect`, `school-mastery-analytics`, `lang-exercise-generator`, `lang-audio-pronunciation`, `lang-speaking-coach`; two to five days: the rest, including `school-lesson-author` (46 branches, 37 merged PRs, by far the busiest), `f13-hear-it`, `f15-admin-ops`, `server-ops`, `bridge-school-language` (8 branches), `books-erydu` (1 branch, Grade 12 Physics pilot).

**25 agents have no branch at all:**
- *Read-only or review roles* (their work would show as comments, not branches, so "no branch" does not prove they are idle; **not verified**): `supervisor`, `review-qa`, `security-auditor`, `daily-reporter`, `comms-dispatcher`, `book-ingestion-lead`.
- *Builders that should have produced something*: `f01-accounts-security` (only issues), `f02-language-learning`, `f03-content-studio`, `f04-review-srs`, `db-migrations`, `ci-builder`, `test-automation`, `owner-app`.
- *Language roles on the critical path*: `lang-vocab-curator` (never set up), `lang-accuracy-reviewer` (the G2 gate), `language-upgrade-lead`.
- *Book pipeline* (8, waiting for PDFs): `book-intake`, `book-pdf-extractor`, `book-structure-analyzer`, `book-grade-aligner`, `book-content-transformer`, `book-figure-handler`, `book-rights-safety`, `book-ingest-qa`.

**Open work:** 12 open pull requests in `erydu-api` (several agent plans and Grade 12 biology lessons waiting for the owner, two drafts: #253 English unit stories with character dialogue audio, #255 radio audio record) and **165 open issues**, including 13 "School isolation GAP" issues (#179-#191, eleven marked `owner-decision`) open since 2026-10-03.

## 5. Gaps, in order of importance

| # | Gap | Why it matters | Fix |
|---|---|---|---|
| 1 | **No agent owns one book.** One super-agent (`school-lesson-author`) carries 123 empty books; `books-erydu` covers only Physics Grade 12 | one agent cannot keep 126 books moving, and nobody can say "Grade 9 Chemistry is 40% done" | `book-<grade>-<subject>` stewards, in waves (`books/registry.json`), led by 5 `stage-lead-*` agents |
| 2 | **No agent owns one language end to end** | nine languages, each with its own exam standard, script and audio problems; function agents hand work around with no one accountable | 9 × `lang-lead-<xx>` |
| 3 | **Stories: 7 of 9 languages have none** | stories were part of the language promise | `lang-story-author` (one per language group); English PR #253 is the model |
| 4 | **No language mock exams, no exam-prep agent** | HSK, DELE, DELF, Goethe, JLPT, TOPIK, Turkish and Arabic exams are the point of following the standards | `lang-exam-designer`; the platform needs a language mock-exam engine first (feature request to `f05-practice` and `owner-api`) |
| 5 | **School mock exams barely exist** (4 assessments, 12 blueprints) | the national-exam grades need many | `school-mock-exam-author` for the exam grades first |
| 6 | **No level above A1 in any language** | learners finish in weeks | `lang-lead-*` plans A2 per language; the existing WP chain applies; the "two languages in production at once" limit must be raised by the owner |
| 7 | **PDF pipeline has no input** | the 8 `book-*` agents are idle; every grade 1-11 book needs the owner's PDF and rights statement | owner puts PDFs in `~/book-inbox` with a rights statement per book, exam grades first |
| 8 | **Audio: owner decisions D9 (provider and budget) and D10 (named reviewers) are still open** | 71% of exercise audio URLs are empty; stories and clips need voices | owner decision; until then agents write scripts and keep blanks |
| 9 | **Free-book library has no agent** (built this week: importers, audiobooks, admin tool) | quality, titles, covers and unpublishing need a standing owner | `library-curator` |
| 10 | **Nobody can run Flutter or the audit** (`ENG-16`, `ENG-06`) | agents cannot play the app; `ci-builder` has produced nothing | `ci-builder` task: GitHub Actions for the audit script and for `flutter analyze` and `flutter test` |
| 11 | **Hear-it clips: none for five languages** | rights-cleared clips are slow to collect | `f13-hear-it` plus each `lang-lead-*` list needs per level |
| 12 | **Isolation gaps #179-#191 unresolved** | needed before more than one school uses classes | owner decisions on the eleven labelled issues |

> **Revised (same day): most of these roles can reuse existing agents. Only 9 new accounts are needed now, not 26. See section 11 and `AGENT-ACCOUNTS-2026-10.md`.**

## 6. New roles (26 scope entries added, prompts in `AGENT-PROMPTS.md` Tier 7)

| Role | Count | Scope (see `scopes.json`) | Class |
|---|---|---|---|
| `stage-lead-kg / primary / middle / secondary / vocational` | 5 | reports only | C |
| `book-g12-arabic / biology / chemistry / economics / geography / history / islamic / math` (wave 1; Physics stays with `books-erydu`) | 8 | `docs/agents/books/g12-<subject>/**` | B |
| `lang-lead-zh / es / tr / en / ar / fr / de / ja / ko` | 9 | `docs/agents/languages/work/<xx>/**` | C |
| `lang-story-author` | 1 (start with 3 instances: es-fr-de, tr-ar, zh-ja-ko) | `docs/agents/languages/stories/**` | B |
| `lang-exam-designer` | 1 | `docs/agents/languages/exams/**` | B |
| `school-mock-exam-author` | 1 | `docs/agents/books/exams/**` | A |
| `library-curator` | 1 | `docs/agents/library/**` | B |

Stewards for waves 2-9 are added to `scopes.json` wave by wave (the registry lists all 126 ids), so the file does not grow by 118 entries before they are needed.

## 7. Rules that must change for this to scale (owner decision)

1. **Lock per book, not per area:** `lock:book-<id>` instead of `lock:school` (SCHEDULE.md), so stewards of different books work at once.
2. **Languages in production at once:** raise from two. Nine leads can plan in parallel; content production can stay at "one level per language, reviewers permitting".
3. **One tracking issue per book** (`[BOOK-g12-math] ...`, label `agent:book-g12-math`, `area:school`) and one per language level, instead of many loose issues.
4. **Budget reality:** a steward is Class B (8 points a day, about two to three lessons a day). Grade 12 Physics (137 lessons) shows the order of magnitude: weeks per book per agent, not days. Review capacity (`school-qa`, `lang-accuracy-reviewer`, native reviewers) will limit speed before authoring does.

## 8. Launch plan

Creating an agent means: GitHub account, invitation, connector, identity test, prompt, daily task, first run (Agent Hub, Setup). That is the owner's work and the practical limit; **about 10-12 new agents a week is a realistic pace.**

| Wave | Who | Start condition |
|---|---|---|
| **A: unblock what exists** (no new accounts) | finish setup of `lang-vocab-curator`, `lang-accuracy-reviewer`, `language-upgrade-lead`, `ci-builder`, `review-qa`, `supervisor`; give `ci-builder` the two CI tasks; answer D9, D10; record a new decision replacing D11; resolve isolation-gap owner decisions | now |
| **B: languages** | 9 `lang-lead-*`, then `lang-story-author` ×3 and `lang-exam-designer` | Wave A done; each lead's first task is a coverage report and the A2 plan, not content |
| **C: Grade 12** | `stage-lead-secondary`, 8 `book-g12-*`, `school-mock-exam-author`; `books-erydu` continues Physics | owner supplies the Grade 12 PDFs and rights statements for the six empty books |
| **D onward** | grade 9, grade 6 (the other national-exam grades, *assumed*, owner to confirm), then 11 and 10, 8 and 7, 5 and 4, 3-1, KG, vocational | previous wave has its first books through review |

`library-curator` can start with Wave B (it needs no PDFs).

## 9. Not verified

- Whether the 25 silent agents are really idle or only work through comments (only branches were read).
- Whether the vocabulary and exercise audio files exist and play (only URL presence was counted).
- Which exam grades are the national-exam grades (assumed from the grade names); which ministry textbooks the owner holds.
- The quality of any lesson or story (nothing was read for content).
- Throughput numbers in section 7 are an order-of-magnitude reading of the Grade 12 history, not a measurement.

## 10. First task for each new role (paste into Agent Hub, Tasks tab; size is the Supervisor's to confirm)

| Agent | Issue title | Output | Size |
|---|---|---|---|
| each `lang-lead-<xx>` | `[WP-<XX>-COVERAGE] Coverage report from the live platform and drift list` | `docs/agents/languages/work/<xx>/coverage.md`; list of every place `lang/<XX>.md` disagrees with the live course | 2 |
| each `lang-lead-<xx>` (second task) | `[WP-<XX>-A2-SYL] Plan the next level` (open the work packages, do not write content) | `plan.md` + up to 15 WP issues | 3 |
| `lang-story-author` | `[WP-<XX>-A1-CUL] Unit 1 story, glossary, questions and dialogue script` (one language per issue; start with Arabic, Spanish, Turkish) | `docs/agents/languages/stories/<lang>/a1/u01.md` | 3 |
| `lang-exam-designer` | `[WP-ZH-H1-EXAM] HSK 1 mock-exam blueprint from the official structure` | blueprint file with the source URL and read date | 3 |
| `lang-exam-designer` (second) | `[ENG] Language mock-exam mode: what the platform needs` | one issue to `f05-practice` and `owner-api` | 2 |
| `stage-lead-secondary` | `[STAGE-SECONDARY] Status table for Grades 10-12 and missing PDFs list` | `docs/agents/reports/stage-lead-secondary/status.md` | 2 |
| each `book-g12-<subject>` | `[BOOK-G12-<SUBJECT>] Book record and plan` (blocked until the owner supplies the PDF and rights statement) | `README.md`, `plan.md`, `status.md` in the book folder | 3 |
| `school-mock-exam-author` | `[EXAM-G12-PHYSICS] Mock exam 1 from the published lessons` | `docs/agents/books/exams/g12-physics/exam-01.md` | 5 |
| `library-curator` | `[LIBRARY] Weekly review: Arabic titles, stages, covers, weak books` | `docs/agents/library/review.md` | 2 |
| `ci-builder` (existing) | `[ENG-16] GitHub Action: run the course audit on every draft file` and `[ENG-CI] flutter analyze and flutter test on daybook-app pull requests` | `.github/workflows/*` | 5 each |

## 11. Revised path: reuse first (supersedes the counts in sections 6 and 8)

Language work is function-shaped and weekly, so three group leads can hold nine languages; the big per-book workload is what needs new agents.

| Instead of | Do this | Scope change in `scopes.json` |
|---|---|---|
| 9 × `lang-lead-<xx>` | 3 × `lang-lead-es-fr-de`, `lang-lead-tr-ar-en`, `lang-lead-zh-ja-ko`; `language-upgrade-lead` coordinates them | 3 new entries; the nine single-language entries stay for a later split |
| 5 × `stage-lead-*` | `school-curriculum-architect` writes `docs/agents/reports/stage-lead-<stage>/status.md` | one extra path |
| `lang-story-author` | `lang-culture-stories` (+ 2 clones when story production starts) | `docs/agents/languages/stories/**` |
| `lang-exam-designer` | `lang-level-mapper` (blueprints) and `lang-exercise-generator` (items) | `docs/agents/languages/exams/**` |
| `school-mock-exam-author` | `school-assessment-designer` | `docs/agents/books/exams/**` |
| `library-curator` | Claude, on request (scripts must be run on the server) | none |
| `book-g12-biology`, `book-g12-chemistry` | `school-lesson-author` stays steward (it wrote them) | none |

**New accounts now: 6 Grade 12 book stewards + 3 language leads = 9.** Wave 2 onwards adds stewards (`books/accounts.csv`, 118 rows, status `later`).
The prompts in `AGENT-PROMPTS.md` Tier 7 apply to whichever agent takes the role: give the reused agent the matching section as an extra task brief.
