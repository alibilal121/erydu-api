#!/bin/sh
# Deploy the Agent Office API on the server. Run by the owner (or an agent the owner told to go)
# AFTER the "Agent Office" PR is merged. Stops at the first problem. Prints no secret values.
#   sh scripts/deploy-agent-office.sh
set -eu
APP="$HOME/apps/erydu-api"
STAMP=$(date +%F-%H%M)
BK="$HOME/backups/agent-office-$STAMP"
cd "$APP"
mkdir -p "$BK"; chmod 700 "$BK"

echo "== 1. Save uncommitted server edits (never overwritten)"
if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
  git diff > "$BK/server-hand-edits.patch"
  git stash push -m "server hand edits $STAMP" >/dev/null
  echo "   saved to $BK/server-hand-edits.patch and git stash (restore: git stash pop)"
else echo "   none"; fi

echo "== 2. Backup database to $BK/db.sql"
set -a; . ./.env; set +a
MYSQL_PWD="$DB_PASSWORD" mysqldump -h "${DB_HOST:-localhost}" -u "$DB_USER" --single-transaction "$DB_NAME" > "$BK/db.sql"
chmod 600 "$BK/db.sql"; test -s "$BK/db.sql"; echo "   $(wc -c < "$BK/db.sql") bytes"
git rev-parse HEAD > "$BK/previous-commit.txt"

echo "== 3. Pull main (fast-forward only)"
git checkout main >/dev/null 2>&1
git pull --ff-only origin main
test -f migrations/2026-10-01-agent-office-logins.sql || { echo "Agent Office PR is not merged yet. Stop."; exit 1; }
npm ci --ignore-scripts >/dev/null 2>&1 || npm ci --ignore-scripts

echo "== 4. Migrations (all safe to run twice)"
for f in 2026-09-28-agent-office 2026-09-30-agent-office-registry 2026-10-01-agent-office-logins; do
  MYSQL_PWD="$DB_PASSWORD" mysql -h "${DB_HOST:-localhost}" -u "$DB_USER" --default-character-set=utf8mb4 "$DB_NAME" < "migrations/$f.sql"
  echo "   applied $f"
done

echo "== 5. Tokens in .env (only added if missing)"
SECRET_FILE="$HOME/office-webhook-secret.txt"
for k in OFFICE_INGEST_TOKEN OFFICE_GITHUB_SECRET; do
  if ! grep -q "^$k=" .env; then printf '\n%s=%s\n' "$k" "$(openssl rand -hex 32)" >> .env; echo "   added $k"; else echo "   $k already set"; fi
done
umask 077; grep "^OFFICE_GITHUB_SECRET=" .env | cut -d= -f2- > "$SECRET_FILE"
echo "   webhook secret saved to $SECRET_FILE (paste it into the GitHub webhooks, then delete the file)"

echo "== 6. Syntax check"
node --check server.js && node --check services/agentOfficeService.js && node --check routes/agentOfficeRoutes.js

echo "== 7. Restart: cPanel -> Setup Node.js App -> Restart (or: touch tmp/restart.txt)"
mkdir -p tmp && touch tmp/restart.txt
echo "Backup folder: $BK"
echo "Roll back: git checkout \$(cat $BK/previous-commit.txt) ; restore db.sql only if needed."
