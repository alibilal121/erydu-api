# Server Runbook — server-ops

Status: PROPOSAL ONLY (from docs)
Live server state: not verified (not verified)

## Server map

| Area | Documented location / role |
|---|---|
| API source | `~/apps/erydu-api`; git checkout on `main`; cPanel Node.js/LiteSpeed/Passenger |
| API live path | `/home/eryducom/realtime.erydu.com/api`; documented port 8080 |
| Admin | `~/daybook-admin`; built output is copied to `~/realtime.erydu.com/admin/` |
| Web | `~/daybook-web`; built output is copied to `~/public_html/` |
| Media | `~/realtime.erydu.com/media` and `api/public/uploads` |
| Database | MariaDB database `eryducom_daily` |

All rows above are from docs; live locations and current processes are not verified.

## Golden rules

- Never push to `main`. (from docs)
- Work on a branch and use a pull request; only the owner merges. (from docs)
- Never change the live server, database, domains, DNS, or `.htaccess` without the owner's explicit go. (from docs)
- Back up before live changes. (from docs)
- Never commit secrets, credentials, dumps, keys, or `.env`. (from docs)
- This agent has no server access; live server state is not verified. (not verified)

## Documented deployment flow

### API

1. Back up MariaDB before deployment. (from docs)
2. Fetch/check out the intended release. (from docs)
3. Install production dependencies. (from docs)
4. Apply only the migrations introduced by the release. (from docs)
5. Restart the API through the documented cPanel Node.js mechanism or the documented process model. (from docs)
6. Check the API health endpoint and a DB-backed endpoint. (from docs)
7. No deployment is proposed or performed by this run. (not verified)

### Web/admin

1. Pull the intended release. (from docs)
2. Install dependencies and build. (from docs)
3. Back up the existing live files before replacement. (from docs)
4. Copy the build output without deleting live assets unless an owner-approved plan explicitly permits it. (from docs)
5. Verify the resulting site. (not verified)

### Agent Office deployment script

`scripts/deploy-agent-office.sh` documents a backup-first flow, a fast-forward pull, migrations, secret creation, syntax checks, and a restart. It is an operational script and must not be run by this agent without the owner's written go. (from docs)

## Backups and restore

- MariaDB is documented for daily backup and for a backup before every deploy. (from docs)
- Daily DB backups are documented at 03:00; retention is 14 daily and 8 weekly backups. (from docs)
- Backups should be stored off-server; same-disk copies are not sufficient. (from docs)
- Uploaded media is documented for daily rsync backup. (from docs)
- Secrets are documented for offline backup on change. (from docs)
- Restore should first target a new database, verify it, then switch the database configuration. (from docs)
- Monthly scratch restore testing is documented. (from docs)
- Current backup age, completeness, off-server availability, and restore status are not verified. (not verified)

## Incident checks

The documented first checks are:
- API health: `curl -s https://realtime.erydu.com/health`. (from docs)
- DB-backed API: `curl -s -o /dev/null -w '%{http_code}' https://realtime.erydu.com/api/i18n/languages`. (from docs)
- Node process: `pgrep -f "node server.js"`. (from docs)
- DB reachability: `mysqladmin -u eryducom_daily -p ping`. (from docs)
- Disk: `df -h ~`. (from docs)

These commands have not been run by this agent. (not verified)

## Known risks and proposed fixes

| Rank | Risk | Proposed fix |
|---|---|---|
| 1 | API has no documented process manager and may not recover after crash/reboot. (from docs) | Owner should verify the live process model and choose an approved process manager/cPanel Node.js configuration. OWNER GO REQUIRED. |
| 2 | Backup age and off-server availability are unknown. (not verified) | Owner should inspect backup timestamps, retention, and off-server copies using read-only checks. |
| 3 | Full disk can break uploads and database operations. (from docs) | Owner should verify disk usage before any remediation. |
| 4 | `/health` can report OK while DB is down. (from docs) | Health checks should include a DB-backed endpoint. |
| 5 | Some deployment examples remove live assets. (from docs) | Any future plan involving replacement/deletion must back up first, define a verified undo, and say in CAPITAL LETTERS that it needs the owner's go. |
| 6 | The documented 03:00 backup cron is not verified live. (not verified) | Owner should inspect the live crontab. |
| 7 | Production restore has not been verified. (not verified) | Owner should schedule a scratch restore test before relying on recovery. |

## Read-only owner checks

These commands are documented as read-only checks and are not run by this agent. (from docs; not verified)

```bash
df -h ~
pgrep -f "node server.js"
curl -s https://realtime.erydu.com/health
curl -s -o /dev/null -w '%{http_code}' https://realtime.erydu.com/api/i18n/languages
mysqladmin -u eryducom_daily -p ping
crontab -l
find ~/backups -maxdepth 1 -type f -printf '%TY-%Tm-%Td %TH:%TM %p\n' | sort
du -sh ~/backups
```

Do not treat the output of any command above as verified until the owner reports it. (from docs)

## Not verified

- Current server processes.
- Current disk usage.
- Current cron entries.
- Current backup inventory or off-server copies.
- Current database status.
- Current deployed release.
- Current cPanel Node.js configuration.
- Current live file contents.
- Any command or test execution by this agent.
