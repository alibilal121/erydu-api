# F15 Admin API Guard Review — 2026-10-01

Source reviewed on `main`: `routes/index.js`, `routes/adminRoutes.js`, `routes/adminIntegrationRoutes.js`, `routes/dashboardRoutes.js`, and `routes/agentOfficeRoutes.js`.

## Findings

| Mount / route family | Guard | Result |
|---|---|---|
| `/admin/*` from `routes/adminRoutes.js` | `auth, admin` at router level | OK |
| `/admin/integrations/*` | `auth, admin` at router level | OK |
| `/admin/dashboard/*` | `auth, admin` at router level | OK |
| `/admin/agent-office/*` | `auth, adminOnly` at router level | OK |
| `/internal/agent-office/events` | `x-office-token` via `requireToken` | OK; internal token gate |
| `/internal/agent-office/health` | `x-office-token` via `requireToken` | OK; internal token gate |
| `/internal/agent-office/github` | HMAC `x-hub-signature-256` | OK; webhook signature gate |

## Generic admin routes

`routes/adminRoutes.js` applies `router.use(auth, admin)` before its handlers, covering health, users, widgets, submissions, activity, backup read, disabled restore, impersonation, admin activity, analytics, content prompts, and dashboard helper routes.

## Integration routes

`routes/adminIntegrationRoutes.js` applies `router.use(auth, admin)`. GET/PUT integration settings, SMS test/log, and integration status are therefore guarded.

## Dashboard routes

`routes/dashboardRoutes.js` applies `router.use(auth, admin)`. The handlers for `/stats`, `/signups-trend`, `/recent-activity`, `/school-overview`, and `/economy` are covered.

## Agent Office routes

`routes/agentOfficeRoutes.js` separates internal machine endpoints from admin endpoints. The admin router applies `auth, adminOnly`; internal event/health ingestion uses the configured office token, and the GitHub webhook validates its HMAC signature.

## Scope of this report

No live-server or database checks were performed. This is a source-level guard review of the listed route modules and their mounts on `main`.

## Result

No missing authentication/role guard was found in the reviewed admin route families. No code change is proposed by this report.
