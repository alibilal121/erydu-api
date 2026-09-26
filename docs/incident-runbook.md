# Incident runbook

## First 5 minutes
1. **Is the API up?** `curl -s https://realtime.erydu.com/health`. Note: it answers "ok" even if the DB is down (audit finding P1-28), so also run `curl -s -o /dev/null -w '%{http_code}' https://realtime.erydu.com/api/i18n/languages`.
2. **Process running?** `pgrep -f "node server.js"`. If not, start it (see [deployment](deployment.md)) and check `tail -100 ~/api.log`.
3. **DB running?** `mysqladmin -u eryducom_daily -p ping`. With the DB down, the API returns 503/500 but keeps running, and recovers by itself once the DB is back.
4. **Disk:** `df -h ~`. Full disk means uploads and the DB fail.

## Common problems
| Symptom | Likely cause | Action |
|---|---|---|
| Everyone logged out / 401 everywhere | `JWT_SECRET` changed, or the clock is wrong | Restore the old secret; check `date` |
| One user "session expired" repeatedly | Their tokens were revoked (password reset / logout-all) | Normal; they log in again |
| Admin gets 403 "2FA verification required" | Admin 2FA is on and the 12-hour verification expired | Verify with the app, or use a backup code |
| Admin lost their 2FA phone | — | Another admin: `DELETE FROM admin_2fa WHERE user_id = ?`; the admin re-enrolls |
| Payments failing | Stripe keys/webhook secret, or Stripe outage | Admin → Payments; check the Stripe dashboard |
| No push notifications | Firebase credentials | Check the service-account file path |
| Login via Google/Apple fails, password works | OAuth settings / provider outage | Admin → Integrations |
| API slow | Too many DB connections queued (pool 20, unbounded queue) | Check `SHOW PROCESSLIST`; restart the API; look for a slow query |

## Security incident (leaked key or password, suspicious admin activity)
1. **Rotate the leaked secret.**
   - DB password: in cPanel, then update `.env` and restart the API.
   - `JWT_SECRET`: logs everyone out.
   - Provider keys: in the admin panel.
2. **Revoke sessions.** For one user: `UPDATE users SET tokens_valid_after = UNIX_TIMESTAMP() WHERE id = ?`. For everyone: change `JWT_SECRET`.
3. **Review access.**
   - Check `activity_logs` (logins, impersonations), and the admin/teacher list: `SELECT id, email, role FROM users WHERE role <> 'user'`.
   - Look in `/media` for unexpected `.php`/`.html`/`.svg` files.
4. **Write a short note:** what happened, when, what was done.

## After any incident
Take a DB dump before fixing data by hand. Keep the dump and the log excerpt with the incident note.
