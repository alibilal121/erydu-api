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
1. **Live activity: Claude Code hooks.**
   - Each repo's `.claude/settings.json` runs `scripts/office-report.sh` on SessionStart, PreToolUse, PostToolUse, Notification, Stop, SubagentStart, SubagentStop and SessionEnd.
   - The hook gets JSON on stdin. The script sends **only metadata** (agent, event, tool name, file name, repo, branch, time) to the API. Never prompts, code, file contents, commands with arguments, or secrets.
   - The agent name comes from the session (`OFFICE_AGENT=f06-economy-gamification`) or from the subagent name in SubagentStart.
2. **Work state: GitHub webhook** (issues, pull_request, labels `area:F1…F15`) from the four repos → the API, signed with a webhook secret.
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
4. **GitHub webhooks** (owner): each repo → Settings → Webhooks → `https://realtime.erydu.com/api/internal/agent-office/github`, content type JSON, secret = `OFFICE_GITHUB_SECRET`, events: Issues + Pull requests.
