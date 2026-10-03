# Server Runbook — server-ops

Status: PROPOSAL ONLY. [from docs]
Live server state: not verified. [not verified]
Owner approval: required before any production action. [from docs]

## Server map

| Area | Documented state | Verification |
|---|---|---|
| API source checkout | `~/apps/erydu-api`, branch `main`. [from docs] | Live checkout not verified. [not verified] |
| API live path | `/home/eryducom/realtime.erydu.com/api`, documented as Node API on port 8080. [from docs] | Live path/process not verified. [not verified] |
| API runtime | `server.js`; AGENTS.md describes cPanel Node.js/LiteSpeed/Passenger, while deployment.md documents `node server.js`/nohup. [from docs] | Actual live process model not verified. [not verified] |
| Admin | `~/daybook-admin`; built output under `~/realtime.erydu.com/admin/`. [from docs] | Live files not verified. [not verified] |
| Web | `~/daybook-web`; built output under `~/public_html/`. [from docs] | Live files not verified. [not verified] |
| Media | `~/realtime.erydu.com/media`; uploads also documented under API public uploads. [from docs] | Live contents not verified. [not verified] |
| Database | MariaDB database `eryducom_daily`. [from docs] | Live availability/data not verified. [not verified] |

## Golden rules

1. Never push to `main`; work on a branch and use a pull request. Only the owner merges. [from docs]
2. Never commit `.env`, keys, certificates, keystores, service-account JSON, cookies, or database dumps. [from docs]
3. Never change the live server, database, domains, DNS, or `.htaccess` unless the owner names the exact thing and gives go. Back up first. [from docs]
4. Say only what was verified; otherwise say `not verified`. [from docs]
5. No scheduled production writes are allowed. [from docs]
6. This runbook is documentation/proposal only; no live action is authorized by it. [from docs]

## Deployment procedure documented by the repository

### API

1. Back up the database first with `mysqldump`. [from docs]
2. Update the API checkout using the documented release/tag or main flow. [from docs]
3. Install production dependencies with `npm ci --omit=dev`; the repository also documents `npm ci --ignore-scripts` for the host's Firebase install-script quirk. [from docs]
4. Apply only the migrations introduced by the release. [from docs]
5. Restart the API using the documented runtime mechanism. deployment.md currently documents stopping `node server.js` and starting it with `nohup`; AGENTS.md also describes cPanel Node.js App restart. [from docs]
6. Check the health endpoint and a DB-backed endpoint. [from docs]
7. No live deployment was performed in this run. [not verified]

### Web/admin

1. Pull the intended source revision. [from docs]
2. Install dependencies and build. [from docs]
3. Back up the live destination before replacement. [from docs]
4. Copy the built output to the documented destination. [from docs]
5. Do not delete old live assets without a written plan containing a backup and verified undo and explicit OWNER GO. [from docs]
6. No live web/admin deployment was performed in this run. [not verified]

## Backup and restore

### Database backup

- Database: MariaDB `eryducom_daily`. [from docs]
- Frequency: daily and before every deploy. [from docs]
- Documented command uses `mysqldump --single-transaction --routines --triggers`. [from docs]
- Daily cron is documented as 03:00; exact live cron is not verified. [from docs / not verified]
- Retention: 14 daily and 8 weekly backups. [from docs]
- Backups must be stored off-server; a same-disk copy is not considered sufficient. [from docs]

### Media backup

- Daily rsync is documented for `/home/eryducom/realtime.erydu.com/media` and `api/public/uploads`. [from docs]
- Current rsync job and backup age are not verified. [not verified]

### Restore

- Restore documentation says to restore into a new database first, inspect it, then switch the database configuration. [from docs]
- Migration tracking is preserved by the `schema_migrations` table in a dump. [from docs]
- Monthly scratch restore testing is documented. [from docs]
- No restore was performed or verified in this run. [not verified]

## Known documented problems and operational risks

| Rank | Risk | Evidence | Proposed fix |
|---|---|---|---|
| 1 | API has no documented process manager in deployment.md, so reboot/crash recovery is not automatic under that procedure. [from docs] | deployment.md explicitly says there is no process manager and recommends pm2 or cPanel Node.js App. | Owner should verify the actual live process model and choose one supported process manager. OWNER GO required for any live change. |
| 2 | `/health` can report OK while the database is down. [from docs] | incident-runbook.md records this audit finding. | Operational health checks should include the documented DB-backed endpoint as well as `/health`. No live check was run here. |
| 3 | Backup recency, completeness, and off-server availability are unknown to this agent. [not verified] | Backup policy exists in docs but live state is unavailable. | Owner should perform read-only backup inventory and off-server availability checks before relying on backups. |
| 4 | Live disk usage is unknown; the incident runbook says a full disk breaks uploads and database operations. [from docs / not verified] | incident-runbook.md. | Owner should run a read-only disk check and address capacity only under a separately approved plan. |
| 5 | Some deployment examples remove live `assets/*`. [from docs] | deployment.md contains `rm -rf` examples. | Never execute such a command from this agent. Any future proposal must have a backup first, verified undo, and capitalized OWNER GO requirement. |
| 6 | Live cron entries are unknown, including the documented 03:00 database backup. [not verified] | backup-restore.md documents the expected cron; live crontab is unavailable. | Owner should inspect the live crontab read-only. |
| 7 | The repository contains conflicting descriptions of the API runtime mechanism (cPanel Node.js app vs nohup/node). [from docs] | AGENTS.md vs deployment.md. | Owner should verify the actual cPanel/runtime configuration before a future deployment plan. |

## Owner-only read-only checks

The following commands only print information and are not instructions to change the server. [from docs / proposal]

### Disk
`df -h ~`

### API process
`pgrep -af "node server.js"`

### API basic health
`curl -s https://realtime.erydu.com/health`

### DB-backed API health
`curl -s -o /dev/null -w '%{http_code}' https://realtime.erydu.com/api/i18n/languages`

### Database reachability
`mysqladmin -u eryducom_daily -p ping`

### Cron
`crontab -l`

### Backup inventory
`find ~/backups -maxdepth 1 -type f -printf '%TY-%Tm-%Td %TH:%TM %p\n' | sort`

### Backup size
`du -sh ~/backups`

## Not verified

- Current server disk usage. [not verified]
- Current running Node process and process manager. [not verified]
- Current cPanel Node.js application configuration. [not verified]
- Current cron entries. [not verified]
- Current backup age, completeness, retention, and off-server copy. [not verified]
- Current database availability or contents. [not verified]
- Current live API release/version. [not verified]
- Current live web/admin/media files. [not verified]
- Any production change or deployment. [not verified]
