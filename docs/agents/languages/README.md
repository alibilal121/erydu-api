# Languages: start here

**Current plan:** this folder. If another document disagrees, the files below win, in this order of authority: `STANDARDS-REGISTER.md` (which standard, checked), `ARCHITECTURE.md` (structure), `QUALITY.md` (rules), `AGENT-PROTOCOL.md` (how agents work together), `WORK-PACKAGES.md` (what to do and in what order), `lang/<CODE>.md` (one language).
Status: **approved by delegation on 2026-10-03.** Decisions are recorded in `DECISIONS.md` (D9 audio budget and D10 named reviewers remain with the owner).

## Reading order for any agent

0. `DECISIONS.md`: what the owner has decided (read first).
1. `STANDARDS-REGISTER.md` and `standards.json`: the nine languages, their frameworks and exams, what was verified and what was corrected.
2. `ARCHITECTURE.md`: levels, units, lessons, titles in English, Arabic and the target language, exercise mix, audio, data format, theme spine.
3. `QUALITY.md`: teaching principles, 25 pass/fail rules, the five review gates.
4. `AGENT-PROTOCOL.md`: how to claim a work package, status comment formats, branches, reviews.
5. `WORK-PACKAGES.md`: the register of work, order, engineering items, owner decisions.
6. Your language: `lang/ES.md`, `ZH.md`, `TR.md`, `EN.md`, `AR.md`, `FR.md`, `DE.md`, `JA.md`, `KO.md`.

## Languages

| Code | Language | Live on the platform (read-only check of the live database, 2026-10-07) | File |
|---|---|---|---|
| ES | Spanish | A1: 12 units / 48 lessons / 504 exercises; 0 stories | `lang/ES.md` |
| ZH | Chinese | HSK1: 11 units / 44 lessons / 713 exercises; 3 stories | `lang/ZH.md` |
| TR | Turkish | Beginner: 12 units / 48 lessons / 504 exercises; 0 stories | `lang/TR.md` |
| EN | English | Beginner: 10 units / 90 lessons / 1,711 exercises; 10 stories | `lang/EN.md` |
| AR | Arabic | Beginner: 12 units / 48 lessons / 504 exercises; 0 stories | `lang/AR.md` |
| FR | French | A1: 12 units / 48 lessons / 504 exercises; 0 stories | `lang/FR.md` |
| DE | German | A1: 12 units / 48 lessons / 504 exercises; 0 stories | `lang/DE.md` |
| JA | Japanese | N5: 12 units / 48 lessons / 504 exercises; 0 stories | `lang/JA.md` |
| KO | Korean | TOPIK 1: 12 units / 48 lessons / 504 exercises; 0 stories | `lang/KO.md` |

> **State corrected 2026-10-07.** Earlier versions of this table (and `WORK-PACKAGES.md` section 8) said Turkish and Arabic were empty and French, German, Japanese and Korean were not created. The live database has a published course for all nine, none above A1. Quality of these courses is **not** established by this table (they still need the gates in `QUALITY.md`). Per-language coverage is now owned by the `lang-lead-<xx>` agents (`AGENT-AUDIT-2026-10-07.md`); decision D11 (new languages deferred) no longer matches reality and the owner should record a replacement.

## Related documents

| Document | Where | Use it for |
|---|---|---|
| Earlier plan (five languages) | `FINAL-LANGUAGE-PLAN.md` (this folder) | background; this folder's other files extend it |
| Master method | branch `agent/alibilal121/language-courses-plan` (merged as PR #123) | lesson recipe, audio options |
| Spanish A1 draft + plan | `docs/agents/reports/alibilal121/` (PR #121) | the A1 content to repair |
| Gap report and studio audit | `docs/agents/reports/school-lesson-author/` (PRs #148, #150) | defect ids, studio inventory, books register, future additions, task drafts |
| Quality gate and audit | `docs/agents/specs/language-course-quality-gate.md`, `scripts/audit-course-draft.js` | pass/fail rules R1-R10 |
| HSK1 pilot | `docs/ws2-hsk1-report.md`, `scripts/data/hsk1.js` | a finished course as a template |

Agents: do not start a level or a language before its work package is claimed (see `AGENT-PROTOCOL.md`). Write reports and drafts under `docs/agents/reports/<your-agent-id>/<wp-id>/`.
