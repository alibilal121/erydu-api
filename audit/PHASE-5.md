# Phase 5: System tests (all 4 together, production schema)

Setup: the owner's production schema export (erydu-api `docs/database-schema.sql`, 173 tables, no data) loaded into local MariaDB 10.11, plus the API with **every fix branch merged** (all merged cleanly; 98/98 tests). The web app was built against it and driven with Playwright. The Flutter app can't run here (ENV LIMIT); its traffic was exercised through the same API calls.

## Results
| Test | Result |
|---|---|
| Phase 1 attacks re-run on the real schema (auth/2FA, teacher → admin, IDOR, rewards, uploads) | all blocked. The admin 2FA check surfaced one new bug (P5-2, fixed) |
| Admin → learner: admin API creates course/unit/lesson/2 exercises (Chinese + Arabic + emoji names) | 201 ×5; learner API sees the course and exercises; **web lesson renders, the correct answer shows "correct", 0 page errors** |
| Chat A → B with `مرحبا 你好 😀👍🏽` | stored intact; B gets the live `chat:notification` with the exact text; conversation list preview and unread=1 correct |
| Arabic/Chinese/emoji through the DB | round-trip intact (checked with a utf8mb4 client) |
| DB outage (MariaDB stopped) | API stays up; authenticated calls → 503 (tokenGuard) or 500; `/health` still says ok (🟡 P1-28); **recovers by itself** when the DB is back |
| Tables the code uses vs production | `user_quests` (quests endpoint, P5-1) and `user_subscription` (roleplay; wrapped in try, harmless) don't exist |
| `/points/sync` vs the economy ledger | **confirmed overwrite** (P5-3, fixed) |
| Account purge vs the 38 FK-less user tables | extended and verified (P5-4) |
| Migrations | baseline + runner (#9, fixed): a fresh DB equals the production schema |
| Not deeply tested | Flutter against this API on a device, payments/Stripe (external), push notifications (Firebase blocked), Hear it (not merged) |

## Findings (from the production schema)
| ID | where | problem | sev | status |
|---|---|---|---|---|
| P5-1 | routes/learningRoutes.js `/gamification/quests` | Queries a missing table/columns; the error is swallowed, so Daily Quests are always empty (web and app) | 🟠 | PR erydu-api#22 (Closes #21) |
| P5-2 | services/admin2faService.js verify | `backup_codes` is a JSON column, and the driver returns an array, so `JSON.parse` throws. Wrong code → 500; **admin backup codes never work** | 🟠 | added to PR #13 (Part of #5) |
| P5-3 | models/PointsLedger.js | `/points/sync` rewrote every XP/gem ledger row of the day (xp:20, xp:15, gems:-50 → 120, 120, 120) | 🟠 | added to PR #16 (#8) |
| P5-4 | services/notificationScheduler.js | The purge missed 30+ FK-less user tables (notifications, practice mistakes, roleplay, speaking…) | 🟠 | added to PR #17 (#10) |
| P1-5/15/19 | migrations | No reproducible DB | 🔴 | PR erydu-api#20 (Closes #9) |
| P5-5 | server.js `/health` | Reports ok with the DB down | 🟡 | not fixed (P1-28) |
