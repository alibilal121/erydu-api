# DAYBOOK LAUNCH PLAN — production readiness
(Saved from the owner's message on 2026-09-26. The owner's message is the source of truth.)

## Where files live
- Working audit files: `/home/user/audit/` (outside the repos, so switching branches never touches them).
- At the end: copy the final reports into branch `audit/launch-readiness` in erydu-api and open ONE PR for it.

## HARD RULES
- Never touch the live server or live DB. Use local MySQL/MariaDB only, with the real schema (no mocks for backend claims).
- Never push to main, never merge, never force-push. The owner merges.
- Stop after each phase and wait for the owner's "OK".
- Don't claim anything you didn't verify. Say "NOT VERIFIED" or "I don't know" when that's the truth.
- If something fails only because the environment blocks Google CDN / Firebase / YouTube, mark it "ENV LIMIT — verify manually", not a bug.
- If Arabic shows as ?????? in the terminal, recheck with a utf8mb4 client before reporting.
- Tasks that can't be done here (physical devices, store listings, real users, staging/prod deploy, load tests at scale) go into audit/HUMAN_CHECKLIST.md with exact steps.

## TOKEN RULES
- Subagents for exploring code and running long commands; they return short summaries.
- grep/search rather than reading whole files. Never paste full logs; give counts plus failing lines.
- Screenshots only to prove a bug or a fix.
- End of each phase: audit/PHASE-N.md (short, table form). Later phases read these instead of re-auditing.
- Keep audit/STATUS.md updated: one line per phase.

## FINDINGS FORMAT
Table: ID | repo | file:line | problem | severity (🔴/🟠/🟡/🟢) | fix | effort.
Only 🔴 and 🟠 get a GitHub issue (ask before creating more than 15).

## FIX RULES (only after the owner approves a phase's findings)
- One branch per batch of related fixes, `fix/<area>-<short-name>`, one PR each, linking its issues ("Closes #N").
- Small commits, meaningful messages. Re-run build + lint + tests after each batch.
- Fix 🔴 first, then 🟠. Fix 🟡/🟢 only if asked.

## PHASES
0. Inventory: branches, PRs, stray/secret files, versions, build/lint/test counts.
1. Backend (erydu-api): auth, access control/IDOR, endpoint table, bad input, data/migrations/utf8mb4/UTC, uploads, integrations when down, performance, ops, tests.
2. Flutter (daybook-app): analyze and test at zero, first-run path, screen states/RTL/dark/text scale/sizes, Hear it, offline, release config, cleanup.
3. Web (daybook-web): routes, console errors, responsive, RTL/dark, learning flows, performance/Lighthouse, SEO/meta.
4. Admin (daybook-admin): CRUD for every feature, server-side role checks, session timeout, audit log, confirmations.
5. System tests (all 4 together locally): cross-client flows, outages, security attempts, Arabic/Chinese/emoji input.
6. Design system: inventory, propose one token set (wait for approval), apply, verify.
7. Documentation: developer, admin and learner docs (learner guide + FAQ also in Arabic).
8. Go / No-Go: LAUNCH_CHECKLIST, merge order, deploy and rollback, final HUMAN_CHECKLIST, recommendation.

## BUDGET RULES (owner, 2026-09-26; apply to all remaining phases)
- Budget is limited. Skip low-value steps: don't chase 100% Lighthouse/analyze scores, no screenshots of passing screens, no re-running suites for flakiness unless something looks flaky, no polishing 🟢.
- Fix only 🔴/🟠. Note 🟡/🟢 in the report; fix them only if asked.
- Device, store or anything unverifiable here → log it in HUMAN_CHECKLIST.md immediately and move on; no workarounds.
- If a task takes much longer or many more tool calls than expected, stop, state the cost tradeoff, and let the owner decide.
- Prefer static analysis and targeted checks on main flows and known-risk areas (Hear it, auth, offline). Mark the rest "not deeply tested".
