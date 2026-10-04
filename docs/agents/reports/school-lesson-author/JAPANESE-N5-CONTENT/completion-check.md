# Beginner draft completion check

## Verdict

The twelve-unit beginner authoring spine is now drafted, not published or independently approved. It can be rebuilt and reviewed from this branch. It must not be described as the full language-learning plan finished: advanced levels and the remaining platform/review work are unfinished.

## What this run finished

- Units 9–12: 16 lessons and 168 exercises, with English/Arabic support and four guidebooks.
- Units 9–11 add 72 vocabulary records including fixed phrases. Unit 12 adds none; its 24 review records retain actual IDs and target forms from nine earlier units.
- Complete beginner assembly: 12 units, 48 lessons, 504 exercises, 257 vocabulary records and 12 guidebooks.
- The assembler replaces repeated generic hints with unit/function hints and adds bilingual meaning-based feedback, unit objectives/descriptions and draft course titles in English, Arabic and the target language.
- No learner IDs, answers, options, old recordings or earlier source-unit snapshots change during assembly.
- Audio handoff: 96 listening and 48 speaking records, exact target text/locale/IDs, empty URLs and reviewed=false. No generation or spending.

## Actual checks

| Check | Result |
|---|---|
| Python per unit 9–12 | Eight tests per unit passed; deterministic builder bytes, reachability, no future references, canonical tiles and review-only scope |
| Local Jest units 9–11 | Four tests per unit passed; actual prior record/answer identity included |
| Local Jest unit 12 | Five tests passed; all 504 references/MC answers, review registry, offline assembly and unchanged answers/options |
| Source identity | Local units 1–11 match pushed Git blob SHA-1 hashes |
| Offline assembler | 12/48/504/257 counts and globally unique IDs pass; review registry matches earlier records |
| Full course audit before enrichment | 96 R5 missing-listening failures and six R10 repeated-hint warnings |
| Full course audit of assembled draft | Current branch CLI: **144 failures, zero warnings**, exit 1. 96 are R5 missing listening audio. The older branch audit also flags 48 Japanese R3 items because it splits answers on spaces and does not read explicit Japanese tile metadata. See branch-audit.log. This is not a passing G1 gate. |
| Server tests units 9–12 | **Not run**. Command returned HTTP 504; later inventory reports all five server devices offline |
| Deployment/import/publication | **Not done** in this run |
| Native language/level/Arabic review | **Not verified / not approved** |
| Authenticated web, mobile/Flutter, RTL layout | **Not verified** |
| Audio quality/licence/cost | **Not verified**; no recordings generated |

The earlier per-exercise check omitted course-level R10. The earlier 96-failure full-audit.log was produced with a newer modular audit fixture, not this branch’s CLI-only script. The branch CLI is now run directly; the mistaken require-based test has been corrected. Japanese canonical tile metadata is independently checked, but the branch audit compatibility gap remains open. Unit 11’s incorrect help/wait dependency IDs were caught and corrected to v0224/v0229 in a separate commit; stronger assertions now compare the answer with the real source record.

## Remaining requirements

| Area | Still missing or decision required |
|---|---|
| G1 | Audio deliberately empty, so 96 listening tasks fail. No claim they are playable. |
| G2 | Independent native naturalness, distractor, spelling, politeness and acceptable-answer review |
| G3 | Full N5/TOPIK scope; staged grammar, kanji/Hangul and sound objectives; checkpoint coverage and transfer tasks |
| G4 | Independent review of Arabic titles, instructions, hints and feedback |
| G5 | Authenticated web and actual Flutter/device walkthrough; recorded audio, ASR equivalence and RTL |
| Vocabulary | 257 records include phrases and repeated written targets, below the plan’s 290–360 internal beginner target. Do not add filler to satisfy a count. Full level mapper must select any required additions. |
| Size recipe | Proposed 10/8/6 new-entry distribution conflicts with 10/4/3 lesson-role caps; architecture also proposes incompatible per-level numbers. Requires a documented resolution. |
| Guidebooks | All 12 compiled guides now have three bilingual rules/common mistakes, two existing-record examples per rule, 8–12 paired key phrases, pronunciation cues and English/Arabic comparison tips. Native/Arabic review, per-word recordings and formal level tags remain pending. |
| Exercise fields | Difficulty, per-exercise XP, can-do links, inline explanation/transfer coverage require contract review; current count alone is not completion. |
| Media | Existing unit-cover art is not a complete set of lesson-specific illustrations. Option-tap voice needs reviewed recordings. |
| Other languages | Arabic, Turkish, French and German beginner drafts still need independent review; existing Spanish/Chinese/English repair and live client checks remain. These were not reverified from the database in this run. |
| Advanced levels | Not authored; a complete beginner spine is not A1–C2 / HSK1–6 / N5–N1 / TOPIK1–6 completion. |
| Live reader fixes | Shared API checkout’s other-agent edits previously blocked reader activation; current server status cannot be rechecked while offline. |

## Handoff

Run `python3 assemble-beginner-draft.py` in the report folder to generate the review package and audio queue. It has no database or network calls. Review the compiled package as well as the untouched source unit drafts. Independent reviewers must post G2–G5 evidence; the author does not approve their own work or mark DONE. Only the owner merges.
