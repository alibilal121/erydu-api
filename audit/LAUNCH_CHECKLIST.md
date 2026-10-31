# Daybook launch checklist

## 1. Merge order (all PRs merge cleanly together; verified 2026-09-26: API 99/99 tests, web + admin build, app 38 pass / 0 fail)
Merge in this order. Within a step, order doesn't matter.

| Step | Repo | PRs | Why this order |
|---|---|---|---|
| 1 | erydu-api | #4 secrets · #20 DB baseline + migration runner | the runner must exist before the migration in #13 |
| 2 | erydu-api | #13 2FA/tokens · #14 roles · #15 uploads · #16 data/rewards/ledger · #17 account deletion · #19 chat perf · #22 daily quests · #18 deps (bcrypt 6, Node ≥ 18) | the security fixes |
| 3 | daybook-web | #1 2FA · #3 mobile header · #4 studio types · #5 tokens | #1 must ship with API #13 |
| 3 | daybook-admin | #1 2FA · #3 tokens | #1 must ship with API #13 |
| 4 | daybook-app | #4 signing · #5 tests · #6 double mistake · #7 2FA · #10 speaking · #11 release config · #12 tests · #13 studio types | next store release |
| 5 | erydu-api | #23 docs · audit PR (reports) | no runtime effect |
| later | all | `feat/hear-it` ×4 (feature, not audited as launch-critical) | merges clean with main; audit its routes before enabling |

## 2. Deploy (in this order, on the server; details in docs/deployment.md)
1. [ ] DB dump: `mysqldump … > ~/backups/pre-launch-$(date +%F).sql` (and copy it off the server).
2. [ ] Check Node: `node -v` ≥ 18.
3. [ ] API: `git pull && npm ci --omit=dev`.
4. [ ] **Once:** `npm run migrate -- --baseline`, then `npm run migrate` (applies `2026-09-26-users-tokens-valid-after.sql`).
5. [ ] Restart the API (ideally under pm2), then check `curl /health` and `curl /api/i18n/languages`.
6. [ ] Build and copy web + admin.
7. [ ] **Smoke test:**
   - log in (web, admin)
   - admin 2FA verify
   - open a lesson, answer, check XP
   - send a chat message
   - upload an avatar
   - Daily Quests show
8. [ ] App: build a signed release (upload keystore), run the device smoke test (HUMAN_CHECKLIST Phase 2), submit to the stores.

## 3. Rollback
- **API:** checkout the previous tag, `npm ci`, restart. The new column `users.tokens_valid_after` is harmless to old code, so there's no need to roll the DB back unless data was damaged. If it was, restore the pre-launch dump.
- **Web/admin:** copy the previous `dist/` back.
- **App:** can't roll back; the API stays backward-compatible with the current store app.

## 4. Must be done by a human before launch (from HUMAN_CHECKLIST.md)
- [ ] 🔴 **Rotate the production DB password** (it was in git), plus the two test accounts' passwords.
- [ ] 🔴 **Review privileged accounts and past impersonations** (teachers had admin power until #14).
- [ ] 🔴 **Scan `/media` for uploaded `.php`/`.html`/`.svg`** and add the no-execute `.htaccess`.
- [ ] 🟠 Confirm which domain serves web/admin (CORS allows only erydu.com / www.erydu.com).
- [ ] 🟠 Android upload keystore + `key.properties`; verify the signature (jarsigner).
- [ ] 🟠 Restrict the Firebase API keys (Google Cloud console).
- [ ] 🟠 Process manager + daily off-server DB backup + a DB-backed uptime monitor.
- [ ] Send the server timezone output (unblocks P1-18).
