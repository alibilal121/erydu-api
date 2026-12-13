# Backup and restore

## What to back up
| What | Where | How often |
|---|---|---|
| Database | MariaDB `eryducom_daily` | Daily, plus before every deploy |
| Uploaded media | `/path/to/local/workspace/realtime.erydu.com/media` and `api/public/uploads` | Daily (rsync) |
| Secrets | API `.env`, Firebase service-account JSON, Android upload keystore + `key.properties`, Apple keys | On change, offline (password manager) |

## Database backup
```bash
mysqldump -u eryducom_daily -p --single-transaction --routines --triggers eryducom_daily \
  | gzip > ~/backups/db-$(date +%F).sql.gz
```
- **Cron (daily at 03:00):** use a `~/.my.cnf` with the password (chmod 600) instead of `-p` in the command.
- **Keep:** 14 daily and 8 weekly backups.
- **Store off-server** (cPanel backup, or copy to other storage). A backup on the same disk isn't a backup.

## Restore
```bash
gunzip < db-YYYY-MM-DD.sql.gz | mysql -u eryducom_daily -p eryducom_daily
```
- Restore into a **new** database first, check it, then switch `DB_NAME`.
- The admin panel's "restore backup" button is **disabled** on purpose (PR fix/roles-admin-only). Its JSON export has no password hashes and isn't a full backup.

## Migration tracking after a restore
- A dump includes the `schema_migrations` table, so `npm run migrate` knows what already ran.
- **One-time step on the production DB** (after the baseline PR is merged): `npm run migrate -- --baseline`.

## Test it
Restore last night's dump into a scratch DB once a month, run `npm run migrate -- --status`, and log in to a test account.
