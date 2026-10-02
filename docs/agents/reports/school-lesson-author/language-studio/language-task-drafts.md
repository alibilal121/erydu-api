# Five language task drafts — do not open issues or start content
Date: 2026-10-02. Owner-requested drafts only. No task dispatch, issue creation, course data, audio, import or publication.

VERIFIED basis: [erydu-api/docs/agents/languages/FINAL-LANGUAGE-PLAN.md:1](https://github.com/alibilal121/erydu-api/blob/d991b3bce5da8aa45327588cc18a85988cbf8c8e/docs/agents/languages/FINAL-LANGUAGE-PLAN.md#L1) names existing roles and proposed sequence; [erydu-api/docs/agents/specs/language-course-quality-gate.md:5](https://github.com/alibilal121/erydu-api/blob/main/docs/agents/specs/language-course-quality-gate.md#L5) requires Spanish A1 first and accuracy/level/web/app/human/audio approval. [Studio rules](language-studio-rules.md) contain 50 numbered proposed rules based on existing tools; [book IDs](language-books-register.md) identify verified and blocked references; [future additions](language-future-additions.md) identify prerequisites.
NOT VERIFIED: named human/agent assignments, owner D1-D10 answers, variety/audio licences, live state and staging environment. Owners below are **proposed existing roles**, not newly created agents or assigned GitHub issues. language-upgrade-lead coordinates and owner assigns the actual reviewer people.
VERIFIED current authorization covers these five reports only. All course-writing/repair/testing/loading described below is a **future task**, requiring the relevant owner go; this file gives no new authorization.

## Shared first deliverable and exit test
Proposed deliverable contract (VERIFIED existing requirement in current plan): one Markdown syllabus file with 12 named units ×4 named lessons for the next new level. For every lesson include objective, target grammar/function, 6–10 sourced words/chunks, newly introduced versus reviewed IDs/counts, exercise mix constrained by rules 5–7, two retrieval items, original short explanation placement, unit guidebook needs, English/Arabic support, audio/clip needs and gaps. Record total unique vocabulary count after deduplication; never infer a CEFR quota from a textbook's stage count.
VERIFIED exception policy: existing Chinese HSK1/English A1 structures are mapped before any owner-approved migration. Missing TOCs/level decisions must be labelled NOT VERIFIED, not filled with generic unit names.
Proposed exit test (VERIFIED gate): lang-level-mapper approves the syllabus scope/order; lang-accuracy-reviewer approves language-specific progression; f03-content-studio/review-qa can check existing load/schema rules from master PR #123; owner-web + owner-app approve every intended type.
NOT RUN at syllabus-only stage: `node scripts/audit-course-draft.js <draft>` needs actual exercise JSON, not a Markdown outline. Its zero-lessons/zero-failures result is not a valid syllabus exit test. Mark **NOT RUN** until separately authorized content exists. Then require **0 failures**, reviewed warnings, intended nonempty counts, vocabulary/locale/bilingual/audio/clip checks, reviewer sign-off, and human web/app lesson-per-unit walkthrough before owner publication.
VERIFIED boundaries for every task: no textbook copying; no unapproved course data, next-level content, audio generation, AI Apply, import/export from live, DB/API/server access, publication, merge, secret access, scopes/AGENTS/.github changes or issue creation. No automatic “fix” of missing tools: cite future-row ID.

## Task 1 — Spanish: A1 repair first, then A2 syllabus
**Proposed owner:** school-lesson-author (PM/repair role in PR #149); lang-grammar-notes and lang-vocab-curator support; lang-accuracy-reviewer + lang-level-mapper required. Assignment is NOT VERIFIED.
**Goal (VERIFIED plan requirement):** address exact A1 defects as a repair plan using existing IDs/tools; only after the repaired data passes the existing gate may Spanish A2 proceed. No live defects are claimed verified.
**Inputs:** book rows S1/S2 anchor, S3/S4 comparison when TOCs available, S5/S6 edition-specific scope; PR #121 pinned A1 draft; [PR #148](https://github.com/alibilal121/erydu-api/pull/148); PR #149; rules 1–25, 26–37, 38–50; future F01–F12/F16/F18–F19/F26.
**First deliverable (future proposal):** `docs/agents/reports/school-lesson-author/spanish-a1-repair-syllabus.md`: unit-by-unit A1 repair syllabus with each defect ID, intended repair, objective/grammar/word prerequisites, app-safe exercise substitution, vocab_ids/metadata.lang plan, guidebook/support/audio rights needs and load blockers. This is a report before data repair, not an importable new course. Next file after gate: `spanish-a2-syllabus.md`, a real 12×4 PCIC/selected-TOC map; no A2 course data now.
**Exit:** written A1 repair coverage for every ID below and all 48 lessons; subsequent separately authorized repaired A1 JSON audit =0 failures + every warning resolved, language/level reviewers and web/app/human/audio sign-offs. Only then A2 syllabus; syllabus stage audit remains NOT RUN.
**May NOT:** invent audit IDs, change live exercise IDs/progress, assume PR #121 audio is licensed, load A1 through incompatible Studio/legacy import, or claim advanced mobile games play.

### Exact A1 duplicate-option set
VERIFIED: 26 IDs listed in PR #148 [report duplicate-option appendix](https://github.com/alibilal121/erydu-api/blob/1d91e230a2987d09ba3916de87df483df186db4d/docs/agents/reports/school-lesson-author/spanish-plan-gap-check.md), also re-derived in memory from [PR #121 draft](https://github.com/alibilal121/erydu-api/blob/06488d364a7cdda44828fcfa6746e9d6300c7035/docs/agents/reports/alibilal121/spanish-1-course-draft.md) using audit R2 normalization. NOT RUN: CLI audit or repairs.

| Unit | Exact R2 defect IDs (VERIFIED) |
|---|---|
| u01 | None in this set |
| u02 | `spa-a1-u02-l02-ex03` |
| u03 | `spa-a1-u03-l03-ex03`, `spa-a1-u03-l04-ex03`, `spa-a1-u03-l04-ex04`, `spa-a1-u03-l04-ex09` |
| u04 | `spa-a1-u04-l02-ex04`, `spa-a1-u04-l02-ex09` |
| u05 | `spa-a1-u05-l02-ex03`, `spa-a1-u05-l02-ex04`, `spa-a1-u05-l02-ex09`, `spa-a1-u05-l03-ex04`, `spa-a1-u05-l03-ex09`, `spa-a1-u05-l04-ex03` |
| u06 | None in this set |
| u07 | `spa-a1-u07-l02-ex04`, `spa-a1-u07-l02-ex09`, `spa-a1-u07-l03-ex03` |
| u08 | `spa-a1-u08-l02-ex08`, `spa-a1-u08-l03-ex03`, `spa-a1-u08-l04-ex04`, `spa-a1-u08-l04-ex09` |
| u09 | None in this set |
| u10 | None in this set |
| u11 | `spa-a1-u11-l01-ex08`, `spa-a1-u11-l02-ex03`, `spa-a1-u11-l03-ex03`, `spa-a1-u11-l04-ex03` |
| u12 | `spa-a1-u12-l02-ex04`, `spa-a1-u12-l02-ex09` |

### Exact A1 fill-blank answer-not-in-bank set
VERIFIED correction: PR #149 says both ID sets are “in PR #148”; PR #148 enumerates the **26 duplicate-option IDs**, but not the 44 fill-blank IDs. The following **44 IDs were re-derived in this audit**, not attributed to a missing appendix.
VERIFIED method: parse PR #121's fenced JSON; flatten units→lessons→exercises; select fill-blank when normalized correct_answer is absent from normalized options. Normalization is exactly [erydu-api/scripts/audit-course-draft.js:22](https://github.com/alibilal121/erydu-api/blob/main/scripts/audit-course-draft.js#L22) line 25 (lowercase, NFC, listed punctuation→space, whitespace collapse/trim). NOT RUN: full CLI audit. “Missing answer” here means absent from the bank, not empty correct_answer.

| Unit | Exact R1 fill-blank defect IDs (VERIFIED in-memory derivation) |
|---|---|
| u01 | `spa-a1-u01-l01-ex10`, `spa-a1-u01-l02-ex10`, `spa-a1-u01-l03-ex10`, `spa-a1-u01-l04-ex10` |
| u02 | `spa-a1-u02-l01-ex10`, `spa-a1-u02-l03-ex10`, `spa-a1-u02-l04-ex10` |
| u03 | `spa-a1-u03-l01-ex10`, `spa-a1-u03-l03-ex10`, `spa-a1-u03-l04-ex10` |
| u04 | `spa-a1-u04-l01-ex10`, `spa-a1-u04-l02-ex10`, `spa-a1-u04-l03-ex10`, `spa-a1-u04-l04-ex10` |
| u05 | `spa-a1-u05-l01-ex10`, `spa-a1-u05-l02-ex10`, `spa-a1-u05-l03-ex10`, `spa-a1-u05-l04-ex10` |
| u06 | `spa-a1-u06-l02-ex10`, `spa-a1-u06-l03-ex10`, `spa-a1-u06-l04-ex10` |
| u07 | `spa-a1-u07-l01-ex10`, `spa-a1-u07-l02-ex10`, `spa-a1-u07-l03-ex10`, `spa-a1-u07-l04-ex10` |
| u08 | `spa-a1-u08-l01-ex10`, `spa-a1-u08-l02-ex10`, `spa-a1-u08-l04-ex10` |
| u09 | `spa-a1-u09-l01-ex10`, `spa-a1-u09-l02-ex10`, `spa-a1-u09-l03-ex10`, `spa-a1-u09-l04-ex10` |
| u10 | `spa-a1-u10-l01-ex10`, `spa-a1-u10-l02-ex10`, `spa-a1-u10-l03-ex10`, `spa-a1-u10-l04-ex10` |
| u11 | `spa-a1-u11-l01-ex10`, `spa-a1-u11-l02-ex10`, `spa-a1-u11-l03-ex10`, `spa-a1-u11-l04-ex10` |
| u12 | `spa-a1-u12-l01-ex10`, `spa-a1-u12-l02-ex10`, `spa-a1-u12-l03-ex10`, `spa-a1-u12-l04-ex10` |

VERIFIED additional source defects: all 504 exercise metadata values in PR #121 are null; 12 units/48 lessons/504 exercises/144 vocabulary entries exist in that draft. No per-exercise vocab_ids or speech lang can be assumed. The unchanged draft is evidence, not an approved release. Full list of other audit failures/warnings is NOT VERIFIED in this session because the CLI was NOT RUN.

## Task 2 — Arabic: reference decision, then A1 syllabus
**Proposed owner:** lang-grammar-notes; support lang-vocab-curator/lang-level-mapper; lang-accuracy-reviewer must have an Arabic reviewer assigned. Assignment NOT VERIFIED.
**Goal:** produce an original Arabic A1 syllabus for arabic-foundations, after owner chooses MSA versus dialect and reference book/rubric (D5). VERIFIED requirement/NOT VERIFIED decision.
**Inputs:** book A1 Bayna publisher internal-stage counts, A2 Al-Kitaab varieties, A3 Madinah edition distinction, A4 ACTFL crosswalk limitation, E1 CEFR; rules 1–6/10–19/25–37/46–50; future F06–F07/F10–F17/F18–F19/F29–F32.
**First deliverable (future proposal):** `docs/agents/reports/lang-grammar-notes/arabic-a1-syllabus.md`: 12×4 units/lessons mapped to the selected book's verified TOC and explicitly reviewed CEFR can-do scope; alphabet/letter forms→word/sentence progression, displayed diacritics by lesson, root-pattern prerequisites, phrase/word counts and English/Arabic instructions; per-unit guidebooks, audio/RTL/clip gaps. Book stage 1 ≠ automatic CEFR A1.
**Exit:** mapper validates Arabic scope/sequence and reviewer approves script/grammar/variety; existing-player RTL plan is checked by owner-web/owner-app. Audit NOT RUN on syllabus; eventual authorized draft requires 0 failures + all shared exit gates.
**May NOT:** assign unverified A1-B2 equivalence to Bayna/Madinah/Al-Kitaab, mix dialect tracks silently, copy Arabic worksheets/audio, build new RTL/scoring tools or create empty published levels.
**Dependencies:** Spanish A1 gate and owner order; D5/D7/D10; blocked full Arabic TOCs; F07/F10/F16 release blockers. None is assumed completed.

## Task 3 — Turkish: A1 syllabus using a verified edition
**Proposed owner:** lang-grammar-notes; lang-level-mapper/lang-vocab-curator support; Turkish lang-accuracy-reviewer required. Assignment NOT VERIFIED.
**Goal:** original Turkish A1 syllabus for turkish-journey; select/pin the owner's reference edition. VERIFIED plan scope; decision NOT VERIFIED.
**Inputs:** T1 Yedi İklim A1-C2 existence; T2 İstanbul exact edition and T3 Gazi comparisons only to verified levels; E1 descriptors; rules 1–25/26–37/46–50; future F11–F12/F16/F18–F19/F27.
**First deliverable (future proposal):** `docs/agents/reports/lang-grammar-notes/turkish-a1-syllabus.md`: 12×4 named lessons with ordered vowel harmony, case/person/suffix and SOV prerequisites drawn from a retrieved official TOC; vocab/chunk counts, Turkish letters/casing, formality, review schedule, tr-TR speech needs and guidebooks.
**Exit:** full source TOC verified before order approved; mapper + Turkish reviewer sign; owner-web/owner-app approve token/letter/locale interactions. Syllabus audit NOT RUN; eventual authorized data 0 failures + shared gates.
**May NOT:** presume Gazi/İstanbul C2 volumes, fabricate an official Turkish vocabulary quota, turn word/letter games into a new morphological parser, import textbook exercises or call a TÖMER label one universal exam/list.
**Dependencies:** owner sequencing after Arabic; source retrieval F27, Turkish reviewer, locale/script/metadata readiness. Missing suffix-token support remains a future item/manual review, not a new authoring method.

## Task 4 — Chinese: HSK1 mapping, then HSK2 syllabus
**Proposed owner:** lang-grammar-notes; lang-level-mapper/lang-vocab-curator support; Chinese lang-accuracy-reviewer and lang-audio-pronunciation review. Assignment NOT VERIFIED.
**Goal:** preserve chinese-basics HSK1 learners/11-unit exception while preparing HSK2 scope only after owner decides old HSK versus new standards/current exam version. VERIFIED plan requirement; source-version/migration decisions NOT VERIFIED.
**Inputs:** Z1/Z2/Z3, scripts/data/hsk1.js and seed-hsk1.js, HSK1 pilot report, rules 1–19/21/25–37/38–50; future F08–F09/F12–F13/F16/F24–F25.
**First deliverable (future proposal):** `docs/agents/reports/lang-grammar-notes/chinese-hsk2-syllabus.md`: 12×4 named HSK2 lessons from selected primary word/grammar list and verified HSK Standard Course edition TOC; every word/chunk source/version, new vs HSK1 retrieval counts, hanzi/pinyin/tone and measure-word objectives, character-tile audit exceptions, guidebooks and rights-reviewed audio plan. Appendix maps existing HSK1 11 units and identifies gaps without migration/data changes.
**Exit:** exact primary list/version established, scope/grammar/prerequisites signed by mapper and Chinese reviewer; owner approves retaining or separately migrating structure. Audit/seed NOT RUN on syllabus; eventual authorized draft 0 failures + documented character-tile exceptions and shared gates.
**May NOT:** relabel the 150-word pilot HSK3.0, adopt 300/500/11,092 unverified totals, treat ASR matching as tone grading, regenerate StreamElements audio, run seed default dry-run (DB) or --apply, or delete/rename learner-progress IDs.
**Dependencies:** prior-language gate sequence; HSK version D2, F25 primary source/TOC/rights, owner D8/D9, Chinese reviewer.

## Task 5 — English: map existing A1, then A2 syllabus
**Proposed owner:** lang-grammar-notes; lang-level-mapper/lang-vocab-curator support; English lang-accuracy-reviewer required. Assignment NOT VERIFIED.
**Goal:** map existing english-essentials 10-unit/90-lesson historical structure; prepare original A2 syllabus without automatic normalization. VERIFIED plan requirement; current live lesson topics and owner migration decision NOT VERIFIED.
**Inputs:** E1 CEFR, E2 EVP senses/phrases, E3 Cambridge A2/B1 exam references, E4/E5 selected publisher edition; rules 1–25/26–37/38–50; future F10–F12/F16/F18–F19/F24/F28.
**First deliverable (future proposal):** `docs/agents/reports/lang-grammar-notes/english-a2-syllabus.md`: 12×4 original units/lessons, selected edition TOC links, CEFR can-do/EVP meaning-level checks, grammar/word/chunk counts, spelling/accent policy, listening/speaking/retrieval and unit guidebook needs. Appendix records existing A1 topic coverage as NOT VERIFIED until separately authorized read-only inventory; do not invent 90 lesson titles.
**Exit:** verified existing baseline mapping where relied upon; source TOC/variety decision + mapper/English reviewer approval; actual web/app checks for planned types. Audit NOT RUN on syllabus; eventual authorized data 0 failures + shared gates.
**May NOT:** bundle EVP database, claim one headword count certifies CEFR, copy Cambridge/OUP text/audio/exams, use French/English canned AI fallback as multilingual output, rewrite progress or expand to C2 without a scope decision.
**Dependencies:** owner sequence after HSK2; accent/edition, D8/D10, F28 missing mapping/TOC, F11 speech default.

## Verification record
VERIFIED: five task drafts only; book/input/rule/future dependencies recorded; 26/44 exact Spanish defect sets source-derived. These are planning files, not course data or issues.
NOT VERIFIED: owner go for future execution, reviewer assignment/sign-off, provider/licence/budget, live course defects/state, complete source TOCs/level equivalences, actual learner/mobile outcomes.
NOT RUN: audit CLI, seed/test/build, AI/TTS/audio generation, live read/write, import/load/publish, task dispatch, issue creation, deploy or merge.
