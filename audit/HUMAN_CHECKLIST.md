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
