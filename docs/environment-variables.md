# Environment variables (API `.env`)

Never commit `.env`. Rotate a value if it has ever been in git.

| Variable | Required | Purpose |
|---|---|---|
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | yes | MariaDB connection (also used by `npm run migrate`) |
| `JWT_SECRET` | yes | Signs access tokens. Long and random; changing it logs everyone out |
| `JWT_EXPIRES_IN` | no (7d) | Access token lifetime |
| `KEY_ENCRYPTION_SECRET` | yes | Encrypts provider keys stored in the DB (`services/keyVault.js`). Losing it makes the stored keys unreadable |
| `PORT` | no (8080) | API port |
| `NODE_ENV` | yes in prod | `production` |
| `APP_URL`, `MARKETPLACE_URL` | yes | Links in emails and redirects |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | for email | Password reset, welcome and notification mail (email settings can also be edited in the admin panel) |
| `FIREBASE_SERVICE_ACCOUNT_PATH`, `FIREBASE_PROJECT_ID` | yes (API won't start without the file) | Push notifications |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | for Google sign-in | Can also be set in admin → Integrations |
| `APPLE_TEAM_ID`, `APPLE_SERVICE_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY`, `APPLE_REDIRECT_URI` | for Apple sign-in | Can also be set in admin → Integrations |
| `MEDIA_ROOT` | no | Speaking uploads folder root (default `/path/to/local/workspace/realtime.erydu.com/media`) |
| `CLI_API_TOKEN` | no | Token for internal CLI scripts |
| `JWT_SECRET_KEY`, `JWT_KEY` | legacy | Old fallbacks; not needed |

Keys for Stripe, AI providers (OpenAI, Anthropic, Gemini), Twilio and reCAPTCHA are set in the **admin panel**. They're stored encrypted in the DB, not in `.env`.

**Web/admin builds:** `VITE_API_URL` (API base URL).
**App:** `lib/core/config/app_config.dart` (`apiBaseUrl`); Android signing via `android/key.properties` (see `key.properties.example`).
