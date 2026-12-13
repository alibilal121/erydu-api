# Deployment (A2 Hosting, cPanel/LiteSpeed)

| Part | Server path | URL |
|---|---|---|
| API | `/path/to/local/workspace/realtime.erydu.com/api` (`node server.js`, port 8080) | `https://realtime.erydu.com/api` |
| Web | `/path/to/local/workspace/realtime.erydu.com/app` | `/app` |
| Admin | `/path/to/local/workspace/realtime.erydu.com/admin` | `/admin` |
| Media | `/path/to/local/workspace/realtime.erydu.com/media` | `/media` (served by the web server) |

## Deploy the API
```bash
cd /path/to/local/workspace/realtime.erydu.com/api
mysqldump -u eryducom_daily -p eryducom_daily > ~/backups/pre-deploy-$(date +%F-%H%M).sql   # always first
git fetch && git checkout <release-tag-or-main> && git pull
npm ci --omit=dev          # Node >= 18 required (bcrypt 6)
npm run migrate            # first time ever: npm run migrate -- --baseline (once, see backup-restore)
pkill -f "node server.js"; sleep 2
nohup node server.js > ~/api.log 2>&1 < /dev/null & disown
sleep 3; curl -s localhost:8080/health && tail -5 ~/api.log
```
There is **no process manager** today, so the API won't come back after a reboot or crash. Recommended: pm2 (`pm2 start server.js --name daybook-api && pm2 save && pm2 startup`) or a cPanel "Node.js app". This is on the HUMAN_CHECKLIST.

## Deploy the web / admin
```bash
cd /path/to/local/workspace/daybook-web && git pull && npm ci && npm run build && \
  rm -rf /path/to/local/workspace/realtime.erydu.com/app/assets/* && cp -r dist/* /path/to/local/workspace/realtime.erydu.com/app/
cd /path/to/local/workspace/daybook-admin && git pull && npm ci && npm run build && \
  rm -rf /path/to/local/workspace/realtime.erydu.com/admin/assets/* && cp -r dist/* /path/to/local/workspace/realtime.erydu.com/admin/
```

## Deploy the app
- **Android:** `flutter build appbundle --release`. It needs `android/key.properties` and the upload keystore, which is kept outside git. Upload to the Play Console.
- **iOS:** `flutter build ipa`, then upload with Xcode or Transporter.

## Rollback
1. **API:** `git checkout <previous tag>`, then `npm ci` and restart. If a migration changed data, restore the pre-deploy dump (see [backup-restore](backup-restore.md)). Migrations are forward-only.
2. **Web/admin:** rebuild the previous tag and copy it again. Keep the last `dist/` as `dist.prev/` to swap back instantly.
3. **App:** stores can't roll back. Ship a fix release, and keep API changes backward-compatible with the previous app version.
