# Phase 0 — Inventory (read-only)

Date: 2026-09-26. `main` tips: api `fd5d59f`, web `89d3ca5`, admin `1c20d50`, app `bc3f2f0`.

## 1. Branches

| Repo | Branch | vs main | State | Contents |
|---|---|---|---|---|
| erydu-api | feat/hear-it | +3 / −6 | **pending**, merges clean | Hear-it clip library API, migration 013, i18n keys, docs/hear-it.md |
| erydu-api | plan/language-learning-upgrade | +1 | pending (docs only) | Old audit plan doc |
| erydu-api | plan/platform-refactor-hsk1-nav | +1 | pending (docs only) | Old handoff plan doc |
| erydu-api | feat/hsk1-pilot, fix/paid-course-entitlement, docs/platform-refactor-audits, claude/modest-sagan-loi480 | +0 | merged | — safe to delete |
| daybook-web | feat/hear-it | +1 / −4 | **pending**, merges clean | Hear-it page, player, clip exercise, type aliases |
| daybook-web | feat/hsk1-pilot, feat/nav-cleanup, fix/wire-mistake-tracking, claude/… | +0 | merged | — |
| daybook-admin | feat/hear-it | +1 / −1 | **pending**, merges clean | Clip library, line editor, Studio "Video clip" exercise |
| daybook-app | feat/hear-it | +1 / −4 | **pending**, merges clean | Hear-it screen/player, clip exercise, aliases |
| daybook-app | feat/hsk1-pilot, feat/nav-cleanup, fix/wire-mistake-tracking, claude/… | +0 | merged | — |

**Suggested merge order:** erydu-api `feat/hear-it`, then run migration 013 + the i18n script, then admin, web and app `feat/hear-it` (any order). The plan-doc branches are optional: merge or delete.
**Open PRs:** none in any repo. **Uncommitted changes in these working copies:** none.

## 2. Findings

| ID | Repo | File:line | Problem | Sev | Fix | Effort |
|---|---|---|---|---|---|---|
| P0-1 | erydu-api | scripts/test-chat-features.js:20-24 (main) | Production DB host/user/**password**/db name hardcoded; same password as P0-2 | 🔴 | Rotate password (HUMAN_CHECKLIST), move to env vars, delete from file | S |
| P0-2 | erydu-api | docs/SESSION-2026-09-12.md:670 (main, since 7002eea) | `mysqldump -p'<password>'` with the real DB password | 🔴 | Same rotation; replace with `-p` prompt | S |
| P0-3 | daybook-app | android/app/build.gradle.kts:32 | Release build signed with the **debug** key; Play Store will reject it | 🔴 | Load `key.properties` (keystore kept outside the repo) | S |
| P0-4 | erydu-api | scripts/test-chat.js:19-20, test-chat-features.js:104-105 | Real admin/test account emails + passwords, used against `https://realtime.erydu.com` | 🟠 | Change those passwords; read creds from env | S |
| P0-5 | daybook-app | test/auth_test.dart (3 "Register (Live API)" tests) | Unit tests **register real accounts on the production API** on every `flutter test` | 🟠 | Tag as integration + skip by default, or point to a local API | S |
| P0-6 | daybook-app | lib/screens/learning/exercise_screen.dart:170 + :195 (main) | Every wrong answer is recorded **twice** (HSK1 `_recordMistake` + `fix/wire-mistake-tracking` `PracticeProvider.recordMistake`), so `wrong_count` doubles | 🟠 | Keep one call | S |
| P0-7 | erydu-api | seeders/seed_admin_user.sql:1 | Admin seed with the default password written in a comment | 🟠 | Ask whether it was run on the server (HUMAN_CHECKLIST); remove the plaintext | S |
| P0-8 | daybook-app | test/lesson_header_test.dart, test/out_of_hearts_test.dart | 4 failing tests: icon finder (1), missing `LocaleProvider` in the test harness (3) — test bugs, not app bugs (NOT VERIFIED beyond the error text) | 🟡 | Fix the tests | S |
| P0-9 | daybook-admin | 11 files (`*.bak-*`, `src/pages/docs/.bak-docs-*/`) | Stray backup files on main | 🟡 | Delete | S |
| P0-10 | erydu-api | 43 one-off scripts in repo root (`fix-*.js`, `restore-*.js`, `test-*.js`…) | Ad-hoc DB scripts mixed with the app | 🟡 | Move to `scripts/maintenance/` or delete after review | M |
| P0-11 | all | package.json / pubspec | No `engines` / Flutter version pin; prod versions unknown | 🟡 | Add `engines`; confirm prod versions (HUMAN_CHECKLIST) | S |
| P0-12 | web, admin | — | No lint config and no tests at all | 🟡 | Add eslint + a smoke test (Phase 3/4) | M |
| P0-13 | daybook-app, daybook-web | firebase_options.dart, GoogleService-Info.plist, firebase-messaging-sw.js | Firebase API keys in the repo — **public by design**, OK if restricted | 🟢 | Restrict keys in Google Cloud (HUMAN_CHECKLIST) | S |

History scan (all commits, 4 repos): no `.env` ever committed; no private keys, AWS, Stripe, OpenAI-style or Slack tokens. The only `BEGIN PRIVATE KEY` hit is an admin input placeholder (daybook-admin ApplePage.jsx:75), not a key.

## 3. Build / lint / test counts

| Repo | Ref | Build | Lint | Tests |
|---|---|---|---|---|
| erydu-api | main | `node --check` 150/150 ok | no linter | jest 20/20 pass |
| erydu-api | feat/hear-it | 154/154 ok | no linter | jest 41/41 pass |
| daybook-web | main / hear-it | ok / ok (index 140 kB gzip) | no linter | no tests |
| daybook-admin | main / hear-it | ok / ok (BarChart 108 kB gzip, index 102 kB gzip) | no linter | no tests |
| daybook-app | main | — | analyze: 0 err / 4 warn / 2 info | 32 pass / 8 skip / **7 fail** |
| daybook-app | feat/hear-it | — | 0 / 7 / 2 (+3 asset-dir warnings go away when merged: main removed those folders) | 37 / 8 / **7 fail** (same 7) |

The 7 failing Flutter tests: 3 are live-API register tests. They fail here because the egress proxy blocks `realtime.erydu.com` (ENV LIMIT), but they are also P0-5. The other 4 are test-harness bugs (P0-8).

## 4. Versions

| | Local (used here) | Required by files | Production |
|---|---|---|---|
| Node | 22.22.2 / npm 10.9.7 | not pinned | **unknown → HUMAN_CHECKLIST** |
| DB | MariaDB 10.11.14 | — | **unknown (MySQL or MariaDB?)** |
| Flutter / Dart | 3.44.9 / 3.12.2 | pubspec.lock: Flutter ≥ 3.44, Dart ≥ 3.12 | n/a (you build releases) |
| Android | targetSdk = Flutter default 36, applicationId com.erydu.daybook | | |

## 5. Fixes (after owner OK)

| Finding | PR | Status |
|---|---|---|
| P0-1/2, P0-4, P0-7 | erydu-api [#4](https://github.com/alibilal121/erydu-api/pull/4) `fix/secrets-remove-credentials` | open; the DB and account password rotation is still HUMAN (issue #1 stays open) |
| P0-3 | daybook-app [#4](https://github.com/alibilal121/daybook-app/pull/4) `fix/android-release-signing` | open; Android build NOT VERIFIED (ENV LIMIT: Android SDK host blocked) → HUMAN_CHECKLIST |
| P0-5 | daybook-app [#5](https://github.com/alibilal121/daybook-app/pull/5) `fix/tests-no-live-api` | open; the suite goes from 7 to 4 failures |
| P0-6 | daybook-app [#6](https://github.com/alibilal121/daybook-app/pull/6) `fix/lesson-double-mistake` | open; regression test added |
