# Daybook: multi-agent development plan (v2)

**Core idea:**
- One **owner agent per codebase**.
- The **API is the border** between codebases.
- **You are the manager** (no "manager agent").
- On top of that, a **feature agent** brief per product area. It works through the codebases in order, API first, and uses each codebase owner's rules.

Companion docs:
- [SYSTEM-MAP.md](SYSTEM-MAP.md): what runs where
- [FEATURES.md](FEATURES.md): every feature, how it works, and its owner
- [templates/](templates/): CLAUDE.md, STATUS.md and brief templates

---

## 1. Protect the live server with real locks (not just rules)
An instruction in CLAUDE.md is context, not an enforced setting. Anything dangerous gets a lock:

| Risk | Lock | Who holds it |
|---|---|---|
| An agent drops or alters tables | Agents get a MySQL user with **SELECT/INSERT/UPDATE/DELETE only** (no DROP/ALTER/CREATE). `GRANT SELECT, INSERT, UPDATE, DELETE ON eryducom_daily.* TO 'agent'@'…'` | You |
| An agent runs a migration | Migrations are **files in a PR** (`migrations/YYYY-MM-DD-*.sql`). **You** review them and run `npm run migrate` | You |
| Data loss | `mysqldump … > ~/backups/pre-<task>-$(date +%F-%H%M).sql` **before every migration**, bulk script or deploy | You |
| An agent edits the live app folder | Agents only work in **their own clone** (local or cloud), never in `/path/to/local/workspace/realtime.erydu.com/*`. A deploy is `git pull` + restart, done by you | You |
| Deploy, restart, rsync, bulk run | **Nothing ships without your OK.** In Claude Code, add a **PreToolUse hook** that blocks `ssh`, `rsync`, `pm2`, `mysql` (write), `npm run migrate` and `scripts/*--apply` unless you approve | You |
| Secrets leak into git | `.env`, the DB password, the YouTube cookies file, Firebase JSON, keystores: **gitignored**, plus a pre-commit secret scan (`gitleaks` or the scan script from the audit) | You |

**Hooks to add** (`.claude/settings.json` in each repo): deny `Bash(ssh:*)`, `Bash(rsync:*)`, `Bash(pm2:*)`, `Bash(npm run migrate*)`, `Bash(*--apply*)`, `Bash(mysql*DROP*)`, `Bash(git push*main*)`. Agents then *cannot* do these; you run them yourself.

## 2. The real risk: breaking the API for installed apps
Old app versions stay on phones for months. Merge conflicts are rare because each repo has one owner. A **broken contract** hurts real users.

**Contract rules (the API owner follows them in every PR):**
1. **Only add** fields and endpoints. **Never rename or remove** a field, change its type, or change an endpoint's meaning.
2. A truly breaking change becomes a **new version**: `/api/v2/...`, with the old one kept until the app's minimum version moves past it.
3. **Order:** API change first (merged and deployed), **then** the client change that uses it. Never the other way round.
4. Accept old inputs too. Example from the audit: `/2fa/disable` accepts `code` *and* the app's `token`.

## 3. Write the contract down
- **`erydu-api/docs/api-reference.md`** is the contract. It currently lists about 750 routes with auth. The API owner adds an **example request and response per endpoint**, feature by feature, starting with the endpoints the app uses.
- **The API owner updates the contract in the same PR** as any route change. A reviewer rejects route changes without it.
- **Other agents can read, can't write.** Web, Admin and App agents *read* the contract (and the route code) to get exact field names; they never edit erydu-api.
- Known contract drift to clean up (from the inventory, see FEATURES.md):
  - `/gamification/summary` vs `/learning/gamification/summary`
  - `POST /practice/mistakes` vs `GET /learning/practice/mistakes`
  - `/side-quests/*` vs `/learning/side-quests/*`
  - two block APIs (`/users/:id/block` vs `/chat/users/:id/block`)
  - Flutter speaking `POST /learning/speaking/prompts/:id/submit` vs web `POST /learning/speaking/submissions`

  Pick one path, keep the other as an alias (rule 1).

## 4. Agents don't remember, so memory lives in files
| File | Where | Purpose | Updated |
|---|---|---|---|
| `CLAUDE.md` (+ `AGENTS.md` symlink for Codex/Cursor) | each repo root | The brief: role, rules, locks, how to test, the done check. **Under 200 lines** | By you, rarely |
| `STATUS.md` | each repo root | What changed, what's broken, what's next | **By the agent at the end of every session** |
| `docs/agents/FEATURES.md` | erydu-api | Feature catalog + owners | When a feature changes |
| `docs/agents/SYSTEM-MAP.md` | erydu-api | What runs where | By you |
| GitHub Issues (erydu-api) | — | **Requests between agents** (e.g. App agent → "API: add field X"), labelled `from:app`, `from:web`, `from:admin`, `from:pipeline` | By agents; you triage |

**Sessions are short: one task each.** Start a session by reading CLAUDE.md, STATUS.md and the relevant FEATURES.md section. End it by updating STATUS.md and opening a PR.

## 5. Put the pipeline in git (required)
The clip pipeline (`clip_*.sh` + `scripts/`) is the only code with no history, and it writes to the live DB.
1. Move `clip_*.sh` and the pipeline `scripts/` into one folder, `git init`, and push to a **private** repo (`daybook-pipeline`).
2. Update the cron entries to the new paths. Record them in SYSTEM-MAP.md.
3. **Decide how it writes.** Preferred: the API writes, the pipeline calls **`POST /api/internal/clips`** with a secret token header. Then only the API touches `clip_videos` and `clip_segments`.
   - If it keeps writing MySQL directly, those tables become **part of the contract**: the API agent can't change them without an Issue to the Pipeline agent.
   - *Verify what it does today.* In the repos, only admin CRUD (`/api/admin/clips/*`) writes clips; the server scripts aren't visible to me.
4. Keep the YouTube cookies file **out of git** (gitignore + a path from `.env`).
5. Done check: a one-item dry run (one video) before any bulk run.

## 6. Shared infrastructure has one owner: you
MySQL, cron, Cloudflare, the cookies file, the Node process manager, cPanel, DNS, Stripe/Firebase/Google/Apple consoles.

- **Agents suggest; you apply.** Agents write the exact commands into an Issue or into STATUS.md; you run them.
- **One way the API runs.** Run `pm2 list`. If PM2 has anything, either move the API fully to PM2 (`pm2 start server.js --name daybook-api && pm2 save && pm2 startup`) or remove it. Never both PM2 *and* `nohup node server.js`, or you'll get two copies (one will fail with port-in-use, or worse, both run schedulers).
- The in-process scheduler (`services/notificationScheduler.js`: reminders, purge) must run in **exactly one** process.

## 7. Don't run all agents at once
Most features touch **the API + one client, in order**. Start briefs when a task needs them.
- **Parallel only when independent** (e.g. Web UI polish while the Pipeline is fixed).
- Every agent's output is a PR you review. Four agents at once means four reviews.

## 8. Workflow per task
1. You open or pick an Issue. Choose the feature agent brief (FEATURES.md → owner) and the codebase (API first if the contract changes).
2. **Branch per task:** `feat/<area>-<short>` or `fix/<area>-<short>` (not per agent).
3. The agent reads CLAUDE.md, STATUS.md, the FEATURES.md section and the contract → works in its own clone → runs the **done check** → updates STATUS.md → opens a PR (with "Closes #N").
4. **Risky PRs** (migrations, auth/login, payments, deploy scripts, the pipeline): open a **fresh session** and ask it to review the diff against the brief and the contract. A clean session catches what a long one missed; no permanent reviewer agent needed.
5. You merge. **You** deploy: dump → pull → `npm ci` → migrate → restart → smoke test.
6. Client PRs that use a new API field merge only after the API is live.

## 9. Done checks (per codebase)
| Codebase | Done check |
|---|---|
| erydu-api | `npm test` green + `node scripts/smoke.js` (to add: calls one endpoint per feature against a local DB built with `npm run migrate`) + contract updated |
| daybook-web | `npm run build` + a Playwright smoke over the main routes at 360px and 1280px (0 page errors, 0 horizontal overflow) |
| daybook-admin | `npm run build` + open the changed page once |
| daybook-app | `flutter analyze` (no new issues) + `flutter test` green; device check listed in STATUS.md for you |
| pipeline | a one-item dry run; no bulk run without your OK |

## 10. Builds
- **Admin/Web:** build on your computer or in **GitHub Actions** and rsync only `dist/`. That avoids the shared-hosting build limits (the `GOMAXPROCS=1 UV_THREADPOOL_SIZE=1` workaround).
- **App:** `flutter build appbundle` / `ipa` on your machine, with the keystore outside git.

## 11. Agent roster
**Codebase owners** (one CLAUDE.md each, templates in `templates/`):

| Agent | Repo | Can write | Can read |
|---|---|---|---|
| **API** | erydu-api | routes, services, migrations (as files), tests, docs/api-reference.md | — |
| **Web** | daybook-web | src/ | erydu-api (read-only) |
| **Admin** | daybook-admin | src/ | erydu-api (read-only) |
| **App** | daybook-app | lib/, android/, ios/ (except signing) | erydu-api (read-only) |
| **Pipeline** | daybook-pipeline (to create) | pipeline scripts | erydu-api clip contract |

**Feature agents** (a brief that goes through the codebases above, API first). Full detail in FEATURES.md:

| # | Feature agent | Covers | Repos (order) |
|---|---|---|---|
| F1 | Accounts & Security | register/login, JWT + tokenGuard, 2FA (user + admin), Google/Apple, SMS OTP, password reset, account deletion/purge, roles & admin gate, impersonation, content assignments | API → Web/Admin/App |
| F2 | Language Learning | courses/units/lessons/exercises, lesson player + exercise types, hearts, legendary, guidebook, entitlements/paywall, offline course downloads | API → Web/App |
| F3 | Content Studio | admin Language Studio (14 exercise types), question bank, vocabulary/stories admin, guidebooks, import/export, AI content generation, HSK1-style seed scripts | API → Admin |
| F4 | Review & SRS | word review (vocab SRS), mistakes queue, school review/mastery link | API → Web/App |
| F5 | Practice | speaking (upload + grading queue), roleplay (AI), radio, match madness, side quests, stories reader, vocabulary list | API → Web/App/Admin |
| F6 | Economy & Gamification | XP/gems/hearts ledger, rewards config, daily quests, achievements, leagues/leaderboard, streaks (freeze/repair/wager), gem store, daily points | API → Web/App/Admin |
| F7 | School Curriculum | tree (stages…lessons), block lessons + renderers (40+ block types), item bank, skills, mock exams, mastery, workflow, schools/classes/teachers, offline school downloads | API → Admin → Web/App |
| F8 | Adventure | world/map, gates, avatars/cosmetics, quests, inventory, passport, offline sync | API → Web/App/Admin |
| F9 | Marketplace & Payments | books/creators/reviews/wishlist/coupons/bundles, checkout, Stripe + Connect, refunds, course access | API → Admin → Web/App |
| F10 | Chat & Social | chat REST + Socket.IO, offline chat cache (app), attachments/voice, moderation, reports/bans/blocks, friends/feed/compare | API → Web/App/Admin |
| F11 | Notifications | in-app inbox, FCM push, email (SMTP + templates), campaigns/broadcast, scheduler jobs | API → Admin → Web/App |
| F12 | i18n, Content Pages & Design | languages/translations + auto-translate, legal pages, design tokens, RTL | API → Admin → Web/App |
| F13 | Hear it | clip library + subtitle editor, search, player, clip exercise, **pipeline** | Pipeline/API → Admin → Web/App |
| F14 | Daybook Life | Body/Ledger/Work/Widgets tabs, wins, tasks, widgets marketplace, user settings k/v, daily points | API → Web/App |
| F15 | Admin Platform & Ops | dashboard/analytics/insights, activity logs, integrations settings, media/uploads, backups, health, migrations runner | API → Admin (+ you for infra) |
