# Agent Office: watch the agents work

The admin section **Agents → Office** (`/admin/#/agents/office`), in the style of Pixel Agents and Agent Virtual Office. Every agent is a small animated pixel character in a pixel office. You open it and see, at a glance, who is working, on what, who is stuck, and what shipped.

## 1. What you see
**The office floor:** one canvas, pixel art. Rooms come from `feature-agents/roster.json`:

| Room | Agents |
|---|---|
| Engine Room | API, Web, Admin, App owners |
| Security Office | F1 |
| Learning Floor | F2, F4 |
| Studio | F3 |
| Practice Room | F5 |
| Game Room | F6, F8 |
| School Wing | F7 |
| Shop | F9 |
| Comms Hub | F10, F11 |
| Design Corner | F12 |
| Media Lab | F13 + Pipeline owner |
| Life Corner | F14 |
| Control Room | F15 |

**Character animations (live state):**

| State | Animation | Comes from |
|---|---|---|
| Offline | empty chair | no session |
| Idle | walks, coffee machine | session open, no activity for 2 min |
| Reading | at desk, book icon | Read / Grep / Glob tool |
| Typing | typing fast, code sparks | Edit / Write tool |
| Running | terminal glow | Bash tool |
| Waiting for you | amber `!` bubble + sound | Notification hook / permission request |
| Blocked | red bubble | a PreToolUse hook denied an action |
| Helper spawned | small character next to it | SubagentStart / SubagentStop |
| In review | walks to the Review Table | PR opened (GitHub) |
| Shipped | confetti, walks to the board | PR merged (GitHub) |

**Desk details (feature health):** a lamp on each feature desk shows its open issues from FEATURES.md: 🔴 red lamp, 🟠 orange, 🟡 yellow, ✅ green plant.

**Side panel** (click a character): the current Issue and branch, the PR link and status, the last 30 events (timeline), and counters (events today, PRs this week).

**Top bar:** a "Today" feed (all events), a room filter, sound on/off, and a **Replay** slider to watch the day again. **End-of-day card:** what shipped, and what is waiting for you.

## 2. Where the data comes from
> **The 63 ChatGPT agents do not run Claude Code, so they send no hook events.** Their whole life in the Office comes from the GitHub webhook (item 2 below): commits, branches, PRs, issues, labels, reviews and their `WORKLOG: <agent>` comments. Hooks only matter for Claude Code sessions (the owner's own).

1. **Live activity: Claude Code hooks** (Claude Code sessions only).
   - Each repo's `.claude/settings.json` runs `scripts/office-report.sh` on SessionStart, PreToolUse, PostToolUse, Notification, Stop, SubagentStart, SubagentStop and SessionEnd.
   - The hook gets JSON on stdin. The script sends **only metadata** (agent, event, tool name, file name, repo, branch, time) to the API. Never prompts, code, file contents, commands with arguments, or secrets.
   - The agent name comes from the session (`OFFICE_AGENT=f06-economy-gamification`) or from the subagent name in SubagentStart.
2. **Work state: GitHub webhook** (events: Issues, Pull requests, Issue comments, Pull request reviews, Pushes, Branch or tag creation; labels `area:F1…F15`) from the four repos → the API, signed with a webhook secret.
3. **Health:** FEATURES.md status counts, synced by `scripts/office-sync-health.js` when FEATURES.md changes.

## 3. API (built)
- **Migration** `migrations/2026-09-28-agent-office.sql`:
  - `agent_office_agents` (seeded from roster.json)
  - `agent_office_events` (deleted after 30 days by the scheduler)
  - `agent_office_health`
- **Endpoints** (in `docs/api-reference.md`):
  - `POST /api/internal/agent-office/events`: header `x-office-token` = `OFFICE_INGEST_TOKEN`, rate limited, write-only
  - `POST /api/internal/agent-office/github`: header `x-hub-signature-256` with `OFFICE_GITHUB_SECRET`
  - `GET /api/admin/agent-office/state`: all agents + current state + health, `adminOnly`
  - `GET /api/admin/agent-office/events?agent=&since=`: timeline / replay, `adminOnly`
- **Live:** Socket.IO room `admin:agent-office`, event `agent-office:event`, on the existing chat socket server. Admins join the room automatically.

## 4. Admin page (built)
- Route `/agents/office` (HashRouter), nav item "Agents", admin role only.
- A 2D canvas with pixel characters drawn in code (no third-party art, so no licence issue), `requestAnimationFrame`, the pine palette around the canvas, Rubik, RTL-aware panels.
- **Demo mode:** if the API endpoints aren't live yet, it plays a simulated day so the page can be checked. Otherwise it polls `/state` every 10 s and uses the socket when connected.

## 5. Safety
- The ingest token is write-only and can't read anything.
- No content leaves the machine: only event names, tool names and file names.
- The page is admin-only; events expire after 30 days.

## 6. Build order
1. **API PR:** migration, endpoints, contract. The owner reviews, dumps, migrates and deploys.
2. **Admin PR:** the office page (demo data first, live once the API is up).
3. **Hooks PR** in each repo: `scripts/office-report.sh` + `.claude/settings.json`.
4. **GitHub webhooks** (owner): each repo → Settings → Webhooks → `https://realtime.erydu.com/api/internal/agent-office/github`, content type JSON, secret = `OFFICE_GITHUB_SECRET`, events: Issues, Pull requests, Issue comments, Pull request reviews, Pushes, Branch or tag creation. Do this on all four repos.

## 7. Agent Hub (owner guide)
**Agents → Office** is now a hub of 6 tabs over the 63 agents. It is a control panel and record book. It does not run agents and cannot start or stop them. The hub shows "Saved in this browser" when the API is not deployed yet, or deployed but not migrated; edits then live only in that browser.

### The 6 tabs
| Tab | What it is for |
|---|---|
| Office | The pixel office (sections 1-4): who is working now. |
| Roster | All agents in one table: state, class, tasks today, GitHub account (type it in), setup progress, Pause/Resume, notes, mission, and links to prompt and new task. |
| Setup | A checklist grid of the 7 setup steps for each agent, with the next step written out. |
| Tasks | Write a task for an agent and turn it into a GitHub issue; a board of saved tasks. |
| Prompts | Copy-ready text per agent: prompt, daily routine, setup message, 15-minute schedule test, identity test. |
| Control | Freeze reminder, totals, pause a whole group, reload from server, export JSON. |

### The 7 setup steps
You tick each box yourself; the server does not check them. Tick only when the proof exists.
| Step | What proves it |
|---|---|
| GitHub account | The account exists, with two-factor and its own email. |
| Invited | It is a collaborator on its repos and accepted; repos added to the connector. |
| Connected | Its ChatGPT login is connected to GitHub as this account. |
| Identity proven | A test comment or review on GitHub shows this account as the author (Prompts tab, identity test). |
| Prompt pasted | Its prompt is in the agent's instructions. |
| Daily task | Its recurring scheduled task exists (Prompts tab, setup message). |
| First real run | A run happened by itself and left the expected mark on GitHub. |

### Task budget
- At most **5 tasks a day** per agent, and a **points** limit by class: **A = 6, B = 8, C = 10**. A class is set per agent in the registry.
- Task sizes are **1, 2, 3, 5, 8** (Trivial, Small, Medium, Hard, Critical). A day's points are the sizes added up.
- The Tasks tab warns "Over budget" when a new task passes either limit. It is a warning only; it does not block saving.
- "Tasks today" counts what GitHub reports today for that agent: PR opened, review posted, issue opened, issue labelled.
- Agents follow the same limits in their daily routine text, and end each run with "Tasks today: N, points: P".

### From task to GitHub issue
1. Choose agent, repo, title (5+ characters), details, size. Press **Save and open the GitHub issue**.
2. The task is saved as a **draft** (the API checks agent, repo, title and size). Then GitHub opens in a new tab with the issue already filled in and labels `agent:<agent>` and `size:<n>`.
3. **Nothing exists on GitHub until you press "Submit new issue" there.** The server never creates issues. Labels that do not exist in a repo may need creating.
4. Paste the new issue link into the task and press **Link it** (status `issue_created`; the link must be a github.com/alibilal121 issue or PR). Then **Mark done** or **Cancel**.

### Pause and Freeze
Both only **mark**; neither stops anything.
- **Pause** sets a flag: the agent is dimmed and shows "Paused" here. To really stop an agent, **delete its scheduled task** in ChatGPT.
- **Freeze** stores a reminder and shows a red "Frozen" badge. The real stop is **an open GitHub issue labelled `freeze`** (Control tab -> "Open freeze issue" prefills one in `erydu-api`). Each agent's daily routine says to reply "Frozen" and stop when one is open. Close the issue to resume.

### How GitHub events map to agents
The webhook (section 6) is turned into an event like this:
1. **Registered bot login first.** If the sender's GitHub login matches an agent's account in the Roster, the event is that agent's.
2. **Otherwise the branch name.** Agents work on `agent/<id>/<topic>`, so a PR, push or new branch there is that agent's, even if a connector wrote it under another account.
3. **Otherwise the `area:F#` label** (e.g. `area:F6`) on the PR or issue picks that feature agent.
4. If none matches, the event is ignored.
- PR opened / reopened / ready for review = PR opened; PR closed = merged or closed. Issue opened, labelled or closed are recorded. A label added by a non-registered sender counts as "issue opened".
- Pushes to a branch (not `main`) with commits are recorded as "commit pushed"; a new branch as "branch created". Neither counts against the daily task budget.
- A comment on a `WORKLOG: <agent>` issue by the agent's account is its run heartbeat.
- Reviews and comments are recorded **only** when written by a registered account.
- Logins are re-read once a minute, and immediately after you change one.

### API endpoints
All under `https://realtime.erydu.com/api`. "Admin" = signed-in admin (`auth` + `adminOnly`).
| Method | Path | Who can call |
|---|---|---|
| POST | `/internal/agent-office/events` | Hook scripts with `x-office-token` |
| POST | `/internal/agent-office/health` | Same token |
| POST | `/internal/agent-office/github` | GitHub, signed with `OFFICE_GITHUB_SECRET` |
| GET | `/admin/agent-office/state` | Admin |
| GET | `/admin/agent-office/events` | Admin |
| GET | `/admin/agent-office/registry` | Admin |
| PATCH | `/admin/agent-office/registry/:agent` | Admin (account, setup, paused, notes) |
| GET / POST | `/admin/agent-office/tasks` | Admin |
| PATCH | `/admin/agent-office/tasks/:id` | Admin (status, issue link) |
| GET | `/admin/agent-office/settings` | Admin |
| PUT | `/admin/agent-office/settings/freeze` | Admin |

### Linking the real accounts
`migrations/2026-10-01-agent-office-logins.sql` fills in the real GitHub login for the agents that already have an account (41 on 2026-10-01) and fixes the three stale seed logins. It only touches rows whose login is still empty or stale, so it never overwrites an owner edit and is safe to run twice. Apply it after `2026-09-30-agent-office-registry.sql`. Agents created later: set the login in the admin hub.

### Applying the migration (nothing is applied automatically)
`migrations/2026-09-30-agent-office-registry.sql` adds three tables (`agent_office_registry` with the 63 agents, `agent_office_tasks`, `agent_office_settings`). Merging the PR or deploying code does **not** run it; you run it yourself. It is safe to run twice: a re-run refreshes names, rooms and colours but keeps your accounts, ticks, pauses and notes. Until it is applied, the hub shows its built-in agent list and the "Saved in this browser" badge; edits and tasks are kept in that browser only (nothing is sent to the server, and nothing is lost).
1. **Back up the database first** (`mysqldump`) and note where the file is.
2. Apply **only this new file**, not older ones. (`2026-09-28-agent-office.sql` must already be applied for the live Office.)
3. **Restart the Node app** in cPanel -> Setup Node.js App.
4. **Then deploy the admin build** (`daybook-admin`, steps in AGENTS.md section 6) so the new tabs use the server.

### Rules the server enforces on edits
- `github_login` must be a valid GitHub username, is stored lower-case, and cannot belong to two agents (the second attempt is refused with 409).
- `paused` and setup ticks must be true/false; text where a number is expected (and the reverse) is refused.
- Two people ticking different setup steps at the same moment both keep their tick (the row is locked while merging).
- Notes and task details keep line breaks; titles are one line. Task ids and issue links are checked before the database is touched.
- GitHub webhooks: a closed or merged PR/issue is credited to its author when that account is a registered agent; a repeated delivery (same `X-GitHub-Delivery`) is ignored; the same label applied twice to the same issue counts once a day.
