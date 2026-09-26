# Local development

## API
```bash
git clone … erydu-api && cd erydu-api && npm ci
# MariaDB 10.11 (or MySQL 8): create an empty DB + user
mysql -uroot -e "CREATE DATABASE daybook CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
  CREATE USER 'daybook'@'localhost' IDENTIFIED BY 'daybook'; GRANT ALL ON daybook.* TO 'daybook'@'localhost';"
cp .env.example .env    # or create it: DB_*, JWT_SECRET, KEY_ENCRYPTION_SECRET, PORT=8099 (see environment-variables.md)
npm run migrate         # builds the full production schema (173 tables)
node scripts/create-admin.js   # asks for email, username and password (hidden); added in PR fix/secrets-remove-credentials
node server.js
npm test                # jest; no DB needed (the DB is mocked)
```
- The API needs a Firebase service-account file at start-up (`FIREBASE_SERVICE_ACCOUNT_PATH`). For local work, any JSON with `project_id`, `client_email` and an RSA `private_key` will do; pushes will just fail.
- CORS only allows `https://erydu.com` and `https://www.erydu.com`. For a local web app, add your dev origin to `ALLOWED_ORIGINS` in `server.js` locally (don't commit it).

## Web / Admin
```bash
cd daybook-web   && npm ci && VITE_API_URL=http://localhost:8099/api npm run dev
cd daybook-admin && npm ci && VITE_API_URL=http://localhost:8099/api npm run dev   # open /admin/#/
```

## App
```bash
cd daybook-app && flutter pub get && flutter analyze && flutter test
flutter run --dart-define=…   # the API URL is in lib/core/config/app_config.dart
```
Flutter 3.44.x is known to work with the current lockfile (newer SDKs fail on `intl`).
