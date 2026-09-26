# Architecture

```
 Flutter app (daybook-app) ─┐
 Web app (daybook-web, /app)├──HTTPS──▶ API (erydu-api, Node/Express, /api) ──▶ MariaDB (utf8mb4)
 Admin (daybook-admin, /admin)┘              │   ├─ Socket.IO /api/chat/socket (chat, presence)
                                             │   ├─ /media (files on disk, served by the web server)
                                             │   └─ scheduler (streak reminders, 30-day account purge)
                                             └──▶ Stripe · Firebase (push) · Google/Apple sign-in · SMTP · Twilio SMS · AI providers · reCAPTCHA
```

| Part | Stack | Notes |
|---|---|---|
| API | Node 22, Express 4, mysql2 pool (20 connections), Socket.IO, jest | Entry `server.js`; all routers are mounted in `routes/index.js` (~750 routes) |
| Web | React 18 + Vite + Tailwind, React Router (BrowserRouter) | Served from `/app`; API base `VITE_API_URL` (default `https://realtime.erydu.com/api`) |
| Admin | React + Vite + Tailwind, HashRouter | Served from `/admin`; the token is kept in `localStorage.admin_token` |
| App | Flutter (Provider), Android + iOS | `AppConfig.apiBaseUrl`; token in SharedPreferences |
| DB | MariaDB 10.11 (production schema: 173 tables) | See [database](database.md) |

## Auth model
- **Login:** `POST /api/users/login` returns a JWT (7 days). If 2FA is on, it returns 202 with a short-lived `tempToken` instead, and the client finishes with `POST /api/users/login/verify-2fa`. Google and Apple sign-in behave the same way.
- **Every request** is checked by `middleware/auth.js` + `services/tokenGuard.js`:
  - pending-2FA tokens are rejected
  - the user must still exist
  - tokens issued before `users.tokens_valid_after` are revoked
  - the role is read from the DB (cached 30 s)
  - *(tokenGuard: PR fix/auth-2fa-bypass)*
- **Roles:** `user`, `teacher`, `developer`, `admin`.
  - `middleware/admin.js` lets admin and developer into all admin APIs.
  - Teachers only get the admin areas their `feature_access` grants (the `TEACHER_AREAS` list). *(PR fix/roles-admin-only)*
  - Content workflow roles (`content_role`: author, reviewer, publisher) gate school curriculum publishing.

## Learning tracks
- **Language courses:** courses → units → lessons → exercises. The apps grade on the device and POST the result.
- **School curriculum:** stages → grades → subjects → terms → units → lessons, plus an item bank, assessments and SRS.
- **Adventure map:** location unlocks and quests.
- **Marketplace:** creators publish books; buyers pay through Stripe.
- **Economy:** XP, gems and hearts; one write path in `services/economy/economyService.js`, plus the `points_ledger` history.
