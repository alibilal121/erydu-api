# System map (one page; every agent may read)

## What runs where
| Thing | Where | How it runs | Owner |
|---|---|---|---|
| API (erydu-api) | A2 Hosting, `/path/to/local/workspace/realtime.erydu.com/api` | `node server.js`, port 8080. **Check `pm2 list`: keep exactly one runner** | you |
| Web app (daybook-web) | `/path/to/local/workspace/realtime.erydu.com/app` (static `dist/`) → `/app` | static files (LiteSpeed) | you deploy |
| Admin (daybook-admin) | `/path/to/local/workspace/realtime.erydu.com/admin` → `/admin` (HashRouter `/admin/#/…`) | static files | you deploy |
| Mobile app (daybook-app) | App Store / Play Store; bundle `com.erydu.daybook` | Flutter release builds | you publish |
| Database | MariaDB 10.11, DB `eryducom_daily` (173 tables + `clip_*`, `schema_migrations`) | cPanel MySQL | you |
| Media | `/path/to/local/workspace/realtime.erydu.com/media` → `/media`; admin uploads `api/public/uploads` → `/api/uploads` | web server | you |
| Clip pipeline | server scripts `clip_*.sh` + `scripts/` (**to move into git**) | cron (**record the lines here**) | Pipeline agent / you |
| ffmpeg | `/path/to/local/workspace/bin/ffmpeg` | called by the API (voice notes) | you |

## Domains
| Domain | Serves |
|---|---|
| `realtime.erydu.com` | `/api` (API + Socket.IO `/api/chat/socket`), `/app` (web), `/admin`, `/media` |
| `erydu.com`, `www.erydu.com` | in the API CORS allowlist (confirm what they serve) |
| Cloudflare | DNS/proxy in front (**confirm which records are proxied; WebSockets must be allowed for chat**) |

## Scheduled work
| Job | Where | Schedule |
|---|---|---|
| Streak reminders | API process (`notificationScheduler`) | every 15 min |
| Re-engagement push | API process | daily 10:00 server time |
| Push token cleanup | API process | daily 03:00 |
| Account purge (30-day deletion) | API process | at boot + every 24 h |
| Scheduled lesson publish | `publish-scheduler.js` (cron) | every 5 min (**confirm the cron line**) |
| SRS nightly maintenance | `jobs/school/runNightlyMaintenance.js` (cron) | nightly (**confirm**) |
| Clip pipeline | `clip_*.sh` (cron) | **fill in** |
| DB backup | cron (**to add**) | daily 03:00 + off-server copy |

## External services
Stripe (+ Connect) · Firebase FCM · Google Sign-In · Apple Sign-In · SMTP · Twilio SMS · reCAPTCHA · AI (OpenAI, Anthropic, Gemini, DeepSeek) · translate.googleapis.com · YouTube (clips) · Google Fonts.
Secrets: `.env` on the server (see docs/environment-variables.md), plus provider keys stored encrypted in the DB (`KEY_ENCRYPTION_SECRET`).

## Migrations
`migrations/000_baseline_schema.sql` (production schema, 2026-09-26) + dated files; `npm run migrate` (tracked in `schema_migrations`); **you run it**, after a dump.
