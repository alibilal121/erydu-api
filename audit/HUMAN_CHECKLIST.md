# Human checklist — things only you can do

Tick each item when done. Anything I could not verify from here is listed here with exact steps.

## Phase 0 — confirm on the production server (`realtime.erydu.com`)

- [ ] **Rotate the MySQL password now.** The current password for `eryducom_daily` is in git history (`docs/SESSION-2026-09-12.md`, `scripts/test-chat-features.js`), and the repo is on GitHub, so treat it as leaked.
  1. In cPanel, go to MySQL® Databases → user `eryducom_daily` → Change Password (generate a strong one).
  2. Update `DB_PASSWORD` in the API's `.env` on the server, then restart the API.
  3. Check `https://realtime.erydu.com/api/...` still responds.
  4. Tell me when it's done. I'll remove the password from the files in a fix PR. History rewrite is your call, because it needs a force-push; rotation is what actually protects you.
- [ ] **Change the passwords of the accounts used by `scripts/test-chat*.js`** (an admin and a test user; the emails are in those files). They're in git, so treat them as leaked.
- [ ] **Answer: is `realtime.erydu.com` production?** You said nothing is in production yet, but that server runs the API and a database, and the test scripts write to it. Does it hold real users' data?
- [ ] **Did anyone run `seeders/seed_admin_user.sql` on the server?** It creates an admin whose default password is written in the file. If it was run, change that admin's password or delete the account.
- [ ] **Production versions:** run and send me the output:
  ```bash
  node -v; npm -v
  mysql --version            # MySQL or MariaDB, and which version
  mysql -e "SHOW VARIABLES LIKE 'character_set_server'; SHOW VARIABLES LIKE 'collation_server'; SELECT @@time_zone, @@system_time_zone;"
  cat /etc/os-release | head -2
  ```
  Local test versions: Node 22.22, MariaDB 10.11, Flutter 3.44.9 / Dart 3.12. The pubspec.lock needs Flutter ≥ 3.44 and Dart ≥ 3.12. No `engines` field in any package.json, so nothing pins Node.
- [ ] **Firebase:** in Google Cloud Console → APIs & Services → Credentials, restrict the Firebase API keys. Android key → package `com.erydu.daybook` + SHA-1; iOS key → bundle ID; web key → HTTP referrer `realtime.erydu.com`. These keys are public by design, but unrestricted keys can be abused.
- [ ] **Android release signing:** create an upload keystore (`keytool -genkey -v -keystore ~/upload-keystore.jks -keyalg RSA -keysize 2048 -validity 10000 -alias upload`) and keep it **outside** the repo. The release build currently uses the debug key, which Google Play rejects. I'll wire `key.properties` loading in Phase 2; you provide the file.

## Verify fix PR daybook-app "Sign Android release builds" (I could not build Android here: ENV LIMIT, the Android SDK download host is blocked)
- [ ] With `android/key.properties` in place: `flutter build appbundle --release`, then `jarsigner -verify -verbose -certs build/app/outputs/bundle/release/app-release.aab | grep -m1 "CN="`. The CN must be your upload key, **not** "Android Debug".
- [ ] Without `key.properties`: the build prints "release build is DEBUG-signed" and still succeeds.

## Phase 1 (backend)
- [ ] **Production schema dump (needed for fix P1-5, the baseline migration).** On the server: `mysqldump --no-data --routines --triggers -u eryducom_daily -p eryducom_daily > schema.sql` (prompts for the password). Check it contains no data rows (`grep -c "INSERT INTO" schema.sql` should print 0), then send me the file or commit it to a branch. 111 tables exist only in production today.
- [ ] **Check whether the web server runs files uploaded to /media.** On the server: `echo '<?php echo 1+1;' > /path/to/local/workspace/realtime.erydu.com/media/t.php`, then open `https://realtime.erydu.com/media/t.php`. If it shows `2`, PHP runs there (critical). Delete the file afterwards. Then list suspicious uploads: `find /path/to/local/workspace/realtime.erydu.com/media /path/to/local/workspace/realtime.erydu.com/api/public/uploads -type f \( -name '*.php*' -o -name '*.html' -o -name '*.htm' -o -name '*.svg' -o -name '*.js' \) | head -50` and send me the output.
- [ ] **Check who has teacher/developer/admin roles now**, since teachers currently have full admin power: `mysql -u eryducom_daily -p eryducom_daily -e "SELECT id,username,email,role,created_at FROM users WHERE role IN ('admin','developer','teacher') ORDER BY role"`. Confirm every account is expected. Also check impersonation history: `SELECT * FROM activity_logs WHERE action LIKE '%imperson%' ORDER BY created_at DESC LIMIT 50;`
- [ ] **Server timezone:** run `date` and `mysql -e "SELECT @@global.time_zone, @@system_time_zone, NOW(), UTC_TIMESTAMP()"` on the server and send me the output (for P1-18).

## Phase 1 fixes: deploy notes and manual checks
- [ ] **Before deploying the API PR "Close 2FA bypasses" (erydu-api fix/auth-2fa-bypass):** run `migrations/2026-09-26-users-tokens-valid-after.sql` on the production DB (it adds one column with a default). Deploy the web, admin and app PRs of the same name together with it: old clients' "turn off 2FA" buttons don't send the now-required code.
- [ ] **Google/Apple sign-in with 2FA** (ENV LIMIT, can't test here): on the web and on a phone, sign in with Google on an account that has 2FA on. You should get the code prompt, and after entering the code you're signed in. Repeat on an account without 2FA: it should sign in directly.
- [ ] **Teacher accounts after the "Teachers no longer have admin power" PR:** log into the admin panel as a teacher. Learning, Curriculum, AI content and Translations should work. Users, Payments, Chat, Integrations, Push notifications and Schools should show errors (by design). Tell me if a teacher needs one of those back.
- [ ] **Stop /media from running uploaded files.** Create `/path/to/local/workspace/realtime.erydu.com/media/.htaccess` containing:
  ```
  Options -ExecCGI -Indexes
  RemoveHandler .php .phtml .php3 .php4 .php5 .php7 .phps .cgi .pl .py .sh
  <FilesMatch "\.(php|phtml|php\d|phps|cgi|pl|py|sh|html?|js)$">
    Require all denied
  </FilesMatch>
  <FilesMatch "\.svg$">
    Header set Content-Security-Policy "script-src 'none'"
  </FilesMatch>
  Header set X-Content-Type-Options "nosniff"
  ```
  Then open any existing image under `https://realtime.erydu.com/media/images/…` to check it still loads. Also run the `find` command from the Phase 1 section above and delete any `.html`/`.svg`/`.php` files that nobody on your team uploaded on purpose.

## Phase 2 (Flutter): device checks (can't run here)
- [ ] **Release build smoke test** (Android and iOS, release mode): first launch → register → pick a language → finish one lesson → review → Hear it (a clip plays) → log out and back in. Note anything broken.
- [ ] **Speaking** (after PR "Speaking submissions" and the API upload PR): record one speaking answer. It should show "submitted", and the admin speaking queue should list it.
- [ ] **Offline:** download a school lesson, switch on airplane mode, open it, answer, then go back online. Progress should sync. Also: the chat shows an offline state, not an endless spinner.
- [ ] **RTL and accessibility:** switch the app to Arabic, and set the phone's text size to the largest. Check the login, dashboard and lesson screens for clipped or overlapping text.
- [ ] **Play Console:** READ_MEDIA_IMAGES/VIDEO/AUDIO need the "photo and video permissions" declaration, or should be removed if the system photo picker is enough.
- [ ] **Secure token storage** (issue daybook-app #9): decide whether to move the token to flutter_secure_storage (about half a day, plus device testing).

## Phase 3 (web)
- [ ] **Which domain serves the web and admin apps?** The API only allows the browser origins `https://erydu.com` and `https://www.erydu.com`. If the web app runs at `https://realtime.erydu.com/app` (as in docs/SESSION-2026-09-12.md), browser POSTs would be refused with a 500. Tell me the real URL(s) and I'll check the list (or confirm that login works there today).
- [ ] **Dark mode and the lesson flow on the real site:** open a lesson on a phone in dark mode; check contrast and that nothing is cut off. I couldn't run lessons here without the production content tables.

## Phase 5: migrations (after merging erydu-api PR "Database baseline")
- [ ] **Once, on the production server:** `cd /path/to/local/workspace/realtime.erydu.com/api && npm run migrate -- --baseline` (creates `schema_migrations` and marks the baseline as applied; changes nothing else). Then run `npm run migrate` on every deploy. The first one applies the token-revocation column from the 2FA PR.
- [ ] Before any migration on production: take a dump (`mysqldump -u eryducom_daily -p eryducom_daily > backup-$(date +%F).sql`).

## Phase 7 (ops recommendations from the docs)
- [ ] **Process manager:** run the API under pm2 or a cPanel Node.js app, so it survives crashes and reboots (docs/deployment.md).
- [ ] **Daily DB backup cron plus an off-server copy;** test-restore once a month (docs/backup-restore.md).
- [ ] **Uptime monitor** on a DB-backed URL, e.g. `/api/i18n/languages` (`/health` says ok even with the DB down).
- [ ] **Read the Arabic learner guide and FAQ** (docs/*.ar.md) for tone before publishing them to learners.
