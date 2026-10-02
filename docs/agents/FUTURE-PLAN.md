# Future plan: agents that build and improve the platform

Status: **PLAN ONLY, nothing here is built yet.** Written 2026-10-01 so we can come back to it.
Owner decisions are marked **[OWNER]**. Everything an agent produces still goes through a PR that only the owner merges (AGENTS.md section 3).

## 0. Goal
The platform should improve itself over time: agents research ideas, plan them, build them in the Flutter app, the React web app and the admin panel, retire weak features, keep the documentation current, and write high-quality books for the marketplace. The owner approves; the agents do the work.

## 1. What exists today (verified 2026-10-01)
- 41 agents with their own GitHub accounts and access to the four repos; 22 more planned (see `AGENT-PROMPTS.md`).
- Agent Office in the admin panel (Agents) fed by a GitHub webhook; per-agent task issues labelled `agent:<id>`.
- File scopes in `scopes.json`; the frontend owners (`owner-web`, `owner-admin`, `owner-app`) currently have **empty** scopes, so they can only write reports.
- Not in place yet: CI on pull requests, branch protection on `main`, design/product/research agents.

## 2. Prerequisites (do first, in this order)
1. Branch protection on `main` for all four repos. **[OWNER]**
2. CI on every PR: erydu-api `npm test`; web and admin `npm ci && npm run build`; app `flutter analyze && flutter test` (the app needs a Flutter runner; until then the owner runs it locally).
3. Scopes for the frontend agents (`src/pages/**`, `src/components/**`, `lib/screens/**`), still excluding secrets, keystores, `google-services.json`, `.github/**` and migrations.
4. A written style guide (colours, spacing, typography, tone, RTL/Arabic rules) that design work must follow. **[OWNER]** approves it.
5. Labels: `idea`, `approved`, `plan`, `owner-decision`, `retire-candidate`, `freeze`.

## 3. Agent groups to add

### 3.1 Research and planning
| Agent | Does | Output |
|---|---|---|
| market-researcher | Studies competitor language apps and school platforms: what learners praise or dislike. | Report with source links and dates, ranked ideas as `idea` issues |
| learning-science-researcher | Evidence on spaced repetition, retrieval practice, listening exposure, motivation. | Same, with named studies; unverified claims marked "unverified" |
| tech-practice-researcher | Security, accessibility, performance, i18n/RTL best practice for our stack. | Same |
| product-planner | Turns an **approved** idea into one `plan` issue: steps, acceptance checks, step owners. | Plan issue with a checklist |

Rules: sources required; describe competitors, never copy their text, content or design; at most 2 active plans at a time.
Open question: whether scheduled ChatGPT tasks can browse the web on these accounts. Test with one researcher first.

### 3.2 Design and frontend development
| Agent | Does |
|---|---|
| ux-designer | Writes a short spec per approved idea (screens, states, empty/error cases, RTL), following the style guide. Specs first; direct style changes only after the owner trusts the output. **[OWNER]** |
| owner-web / owner-admin / owner-app | Implement approved specs as small PRs (one screen or component each). Web and app stay identical for the same feature (AGENTS.md). |
| accessibility-qa | Checks contrast, labels, keyboard use, screen-reader names, RTL layout on each UI PR. |
| i18n-design (f12) | Every new learner-facing string goes through i18n keys in all supported languages. |

### 3.3 Feature lifecycle (create, improve, retire)
1. Idea (`idea`) -> owner adds `approved` -> plan (`plan`) -> implementation PRs -> review-qa + security-auditor -> owner merges -> release-manager checklist -> docs updated in the same PR.
2. **Retiring a feature** is never done by an agent alone. A `retire-candidate` issue must show usage evidence, who is affected, and a removal plan (hide first, then remove after a set period, with a data-migration note). **[OWNER]** decides.
3. Documentation as we go: every feature PR must update its `docs/agents/feature-agents/<id>.md`, `docs/api-reference.md` or the admin docs pages. A docs agent checks the PR template item and opens a follow-up if missing.

### 3.4 Marketplace books
Goal: agents write marketplace books that are accurate, well structured and ready to sell.
- **Pipeline** (builds on `BOOK-INGESTION.md`): outline -> chapter drafts -> fact/language review -> editor pass -> rights and safety check -> packaged in the platform's lesson-block JSON (HTML/CSS snippets) -> owner reviews -> published through the normal marketplace review.
- **Agents:** book-planner, book-writer (chapters), book-fact-checker, book-editor, rights-safety (originality, no copied text, no unsafe content), book-qa (format and block validation).
- **Quality gates:** every claim sourced or marked unverified; reading level matches the target CEFR/HSK/grade; exercises have correct answers present in options; a native-speaker or teacher spot-check before first sale. **[OWNER]**
- **Open policy questions [OWNER]:** whether AI-written books are labelled as such on the marketplace; who is the listed author/seller; pricing and revenue rules; legal review of originality and licensing.
- Build `daybook-books` (private repo), a lesson template and a validator in GitHub Actions first, so quality is checked automatically.

## 4. Roll-out phases
1. **Foundation** (section 2). Nothing else starts before this.
2. **Pilot research:** one researcher + the planner for one week; judge quality.
3. **Pilot build:** one small approved plan implemented end to end (idea -> spec -> PR -> merge -> docs) to test the loop.
4. **Frontend scale-up:** open scopes for owner-web/admin/app, add ux-designer and accessibility-qa.
5. **Books:** daybook-books repo, validator, then 1 book end to end before more.
6. **Retirement process:** first `retire-candidate` review with real usage data.

## 5. Guardrails (apply to everything above)
- Agents never merge, never touch the live server/database/domains/DNS/`.htaccess`, never handle secrets or keystores.
- `freeze` label stops all agents. Agents never change their own schedule (3 runs/day each).
- Auth, payments and migrations always get an explicit owner decision.
- OpenAI safety checks can block GitHub writes randomly; agents fall back to comments/reports.
- Say only what was verified: agents label unverified claims, and reports state what was and was not run.

## 6. Decisions needed from the owner
1. Approve the roll-out order in section 4.
2. Style guide owner and approval process.
3. Whether the ux-designer may change styles directly (and when).
4. Marketplace policy for AI-written books (section 3.4).
5. Which ChatGPT apps/connectors beyond GitHub to use, if any, and for which agents (least privilege; dedicated accounts only).
6. Budget: more agents means more ChatGPT accounts and more review time for the owner.
