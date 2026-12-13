# Phase 1: Backend (erydu-api, origin/main fd5d59f)

Method: code review in 3 parts, then attack tests against a local copy of the API from `main`, backed by a fresh local MariaDB (`launchtest`). The live server and live DB were never touched.
Detail files: `phase1-security.md`, `phase1-endpoints.md` (full table of 752 routes), `phase1-data.md`, `phase1-reconstructed-schema.sql`.

## 1. Headline numbers
| Item | Value |
|---|---|
| Live routes | 752 (43 public, 2 optional-auth, 237 auth-only, 470 role-checked) |
| Dead route files (never mounted) | 9 files / 29 routes |
| Routes that send `err.message` back on a 500 | 722 / 751 |
| Input-validation middleware in use | 0 routes |
| Tables the code uses but no migration creates | 113 (111 exist only in production) |
| Migrations that fail on a fresh DB | 5 (004, 009, 010, 011, 012) + 001_fixed has `USE eryducom_daily` |
| Tests for auth / roles / uploads / payments | 0 |
| npm audit | 1 critical (tar), 2 high (bcrypt 5, node-pre-gyp), 8 moderate |
| utf8mb4 (Arabic + Chinese + emoji) | Saves and reads back byte-for-byte, both in the DB and through `/users/me` ✅ |

## 2. Attack tests (run locally)
| Test | Result |
|---|---|
| 2FA-on user: the temp token from login used on `/users/me` | **200: the temp token works as a full login** 🔴 |
| Same temp token → `POST /2fa/disable` with no code | **200: 2FA row deleted** 🔴 |
| Admin 2FA on: `/admin/users` without the 2FA step | 403 (correct) |
| …then `POST /admin/2fa/disable` with no code | **200: 2FA removed; 60 s later `/admin/users` → 200** 🔴 |
| Teacher: `GET /admin/backup` | **200, includes `password_hash` for every user** 🔴 |
| Teacher: `POST /admin/impersonate/1` | **200, signed token with role=admin** 🔴 |
| Teacher: `PUT /admin/users/role` on self → admin | **200, role is now admin** 🔴 |
| Learner: `GET /admin/users` (control) | 403 (correct) |
| Learner: speaking upload named `evil.html` | **`sp_6_….html` written into the web-served /media folder, even though the request then failed** 🔴 |
| Learner: `/media/upload` SVG with `onload=` script | **200, saved as .svg** 🔴 |
| Teacher: `/admin/upload` `x.html` sent as `image/png` | **200; `GET /api/uploads/images/….html` → `text/html` (stored XSS on the API origin)** 🔴 |
| Learner A submits learner B's school assessment attempt | **200, B's attempt overwritten** (GET of the same attempt correctly returns 403) 🟠 |
| Malformed JSON / wrong types / empty body / 3 MB body / SQLi in email | 400 / 401 / 400 / 413 / 401: no crash, no stack trace ✅ |
| Duplicate username on register | **500 `Duplicate entry 'bob…' for key 'username'`** (raw DB error returned) 🟡 |
| Server log after all tests | 0 passwords logged ✅ |
| Answers shown without login; paywall | NOT VERIFIED dynamically (the exercises/courses tables exist only in production). Confirmed by reading the code. |
| XP/points from the client (`/points/sync`) | NOT VERIFIED dynamically (500 on the rebuilt schema). Confirmed by reading the code. |
| API boots without `FIREBASE_SERVICE_ACCOUNT_PATH` | **Crashes at startup** (pushService.js:17) 🟡 |

## 3. Findings (🔴 / 🟠 get GitHub issues)
| ID | file:line | problem | sev | fix | effort |
|---|---|---|---|---|---|
| P1-1 | middleware/auth.js:38-45, controllers/userController.js:71-75, routes/user2faRoutes.js:39, routes/admin2faRoutes.js:32, middleware/admin.js:34 | 2FA bypass: the pending-2FA temp token works as a full login, and both user and admin 2FA can be disabled without a code. **Verified.** | 🔴 | Reject `pending2FA` tokens in auth; require a valid TOTP code to disable | S |
| P1-2 | middleware/admin.js:27 + every `router.use(auth, admin)`; adminRoutes.js:41,49,112; paymentRoutes.js:48 | Teachers pass the admin check: they can impersonate an admin, make themselves admin, dump password hashes, restore backups, change Stripe keys, mark orders paid, read DMs, change integration and AI keys. **Verified** (impersonate, self-promote, backup). | 🔴 | `adminOnly` everywhere except content-authoring routes; role whitelist; no impersonating admins | M |
| P1-3 | routes/adminRoutes.js:49-102 | Backup export includes `password_hash`. Restore takes column names from the request body (SQL injection), isn't atomic (runs on the shared pool), and `DELETE FROM users` cascades into 14 tables. | 🔴 | Remove restore (or single connection + column whitelist + admin only); drop the hash from the export | S |
| P1-4 | learning-aliases.js:168-183, mediaRoutes.js:137, uploadRoutes.js:34-36 | Uploads: any extension is saved into web-served /media; SVG is allowed for any logged-in user; `/admin/upload` accepts MIME **or** extension and serves `.html` as HTML. 200 MB limit. **Verified.** | 🔴 | Anchored whitelist on MIME **and** extension; set the extension on the server; no SVG/HTML; `Content-Disposition`/`nosniff` on /media and /uploads | S |
| P1-5 | migrations/* | The DB can't be rebuilt from the repo: 111 tables exist only in production, 5 migrations fail. There is no disaster-recovery path and no real test environment. | 🔴 | Baseline migration from a production schema dump (`mysqldump --no-data`), plus a migrations table and one runner | M |
| P1-6 | school/curriculumPublicRoutes.js:666, services/school/assessmentService.js:324 | IDOR: anyone can submit or overwrite another user's assessment attempt. **Verified.** | 🟠 | `WHERE id=? AND user_id=? AND submitted_at IS NULL` | S |
| P1-7 | learningRoutes.js:126,141,154,167; settings `enforce_paid_courses`=0 | `correct_answer` is returned without login, and paid lessons are readable (paywall off by default) | 🟠 | Drop `correct_answer` from reads; require auth; decide the paywall default | S |
| P1-8 | services/school/curriculumService.js:256-261 | Curriculum `PUT` turns request-body keys into column names (SQL injection / mass assignment); teachers can reach it | 🟠 | Column whitelist per table | S |
| P1-9 | adventureService.js:548, pointRoutes.js:6 | XP, gems and points are whatever the client sends | 🟠 | Compute rewards on the server or cap them | M |
| P1-10 | admin/marketplaceLessonRoutes.js:103-217 | A teacher can read any creator's paid marketplace lessons | 🟠 | Apply the existing `ownsLesson`/`assertOwnsBook` checks to reads | S |
| P1-11 | authOAuthRoutes / userController | OAuth links accounts by unverified email (`email_verified !== false`), and OAuth login skips 2FA | 🟠 | Require `email_verified === true`; run 2FA after OAuth | S |
| P1-12 | userController, passwordResetRoutes.js:53 | 7-day JWT with no revocation or logout; tokens survive a password reset; reset tokens stored in plaintext | 🟠 | `token_version` on users + shorter access token; hash reset tokens | M |
| P1-13 | package.json | npm audit: 1 critical (tar), 2 high (bcrypt 5 → 6, node-pre-gyp) | 🟠 | `npm audit fix`, bcrypt 6, retest | S |
| P1-14 | __tests__/ | Zero tests for auth, roles, uploads, payments | 🟠 | Add supertest suites for P1-1..P1-4 and P1-6 as the fixes land | M |
| P1-15 | 001_initial_schema_fixed.sql:10 | `users.role` ENUM lacks 'teacher', which the code assigns (ERROR 1265 on a fresh DB) | 🟠 | Migration adding 'teacher' | XS |
| P1-16 | routes/userRoutes.js:131 | "Delete my account" returns 500 even though deletion is scheduled | 🟠 | Drop the `[[row]]` destructuring | XS |
| P1-17 | services/notificationScheduler.js:181-194 | Account purge leaves rows behind (3+ tables have no FK) and writes the deleted user's email to activity_logs | 🟠 | Explicit deletes or FK cascades; log the id only | S |
| P1-18 | config/database.js; profileRoutes.js:144, learningRoutes.js:908, socialRoutes.js:147 | No UTC setting: dates are off by one day when the server is east of UTC (reproduced); "today" is computed differently in JS and in SQL | 🟠 | `timezone:'Z'`, `dateStrings:['DATE']`, UTC everywhere | S |
| P1-19 | package.json:10, migrations/, db/migrations/ | `npm run migrate` runs the wrong 001 against `daybook_db`; two migration folders; no record of which migrations ran | 🟠 | One runner + a `schema_migrations` table (together with P1-5) | S |
| P1-20 | services/chatService.js:122 | `GET /chat/conversations` runs 2 extra queries per conversation | 🟠 | One batched query | S |

### 🟡 / 🟢 (no issues; fix only if you ask)
| ID | where | problem | sev |
|---|---|---|---|
| P1-21 | errorHandler.js:6 + 722 routes | 500s return `err.message` (verified: the duplicate-entry message leaks) | 🟡 |
| P1-22 | middleware/validate.js | Validation middleware used by 0 routes | 🟡 |
| P1-23 | userController / passwordReset | Min password 6, bcrypt cost 10, email enumeration, no limiter on `/auth/reset` | 🟡 |
| P1-24 | server.js, recaptcha | Per-route limiters unused (global 3000/15 min); reCAPTCHA fails open; admin 2FA optional; 2FA cache fails open on DB error | 🟡 |
| P1-25 | learningRoutes.js:79-83 | `'dev-secret'` JWT fallback | 🟡 |
| P1-26 | services (axios/fetch) | No timeouts on outbound calls (AI, email, Stripe helpers) | 🟡 |
| P1-27 | paymentRoutes | Stripe Connect webhook reuses the main webhook secret | 🟡 |
| P1-28 | server.js, chatSocket.js:38-41 | No `unhandledRejection` handler, graceful shutdown or error tracking; `/health` doesn't check the DB; debug file writes | 🟡 |
| P1-29 | services/pushService.js:17 | API crashes at boot if `FIREBASE_SERVICE_ACCOUNT_PATH` is unset (verified) | 🟡 |
| P1-30 | mediaRoutes.js:14, staticRoutes.js:9, learning-aliases.js:168 | Production paths hardcoded (`/path/to/local/workspace/...`), created at startup | 🟡 |
| P1-31 | marketplaceService.js:115, :941 | Draft/rejected books visible publicly; a creator may set bundle `status` directly (NOT VERIFIED) | 🟡 |
| P1-32 | several list routes, clipService.js:218 | Extra query per item on list pages; `/clips/coverage` (hear-it branch) up to 200 LIKE scans | 🟡 |
| P1-33 | config/database.js:12 | `queueLimit: 0` (waiting requests pile up without limit) | 🟡 |
| P1-34 | migrations | Mixed collations (ERROR 1267 on join); `rank`/`groups` aliases are reserved in MySQL 8; missing indexes (activity_logs, users.created_at, school_enrollments.status) | 🟡 |
| P1-35 | userService.js:24 | Duplicate username → 500 instead of 409 (verified) | 🟡 |
| P1-36 | server.js:40; CORS; authSmsRoutes; seed | `/docs` served publicly; a disallowed CORS origin → 500; SMS OTP uses Math.random/plaintext; seeded admin hash doesn't match; 29 dead routes | 🟢 |

## 4. Fine as-is
helmet, CORS limited to erydu.com, Bearer tokens (no cookies → no CSRF), 2 MB JSON limit, ffmpeg via execFile, Stripe webhook signature check, chat/tasks/social/notifications scoped to their owner, pool connections always released, utf8mb4 everywhere, `users.email`/`username` unique ignoring case.

## 5. NOT VERIFIED / I don't know
Whether Apache on the server executes PHP or `.html` from /media; `trust proxy` behind LiteSpeed; whether DB-stored secrets are encrypted; the production schema itself (the 111 tables); performance at real data volume (no data here).

## 6. Proposed fix batches (after your OK)
| Branch | Covers |
|---|---|
| fix/auth-2fa-bypass | P1-1, P1-11, P1-12 |
| fix/roles-admin-only | P1-2, P1-3, P1-8, P1-10 |
| fix/uploads-whitelist | P1-4 |
| fix/data-idor-rewards | P1-6, P1-7, P1-9 |
| fix/db-baseline-migrations | P1-5, P1-15, P1-19 (**needs a production `mysqldump --no-data` from you**; see HUMAN_CHECKLIST) |
| fix/account-delete-utc | P1-16, P1-17, P1-18 |
| fix/deps-audit | P1-13 |
| fix/perf-chat-n1 | P1-20 |
| (inside each batch) | P1-14 tests for each fix |

## 7. Fixes (after the OK on 2026-09-26)
Issues are grouped one per fix branch (erydu-api #5 to #12). Each PR re-ran the Phase 1 attacks on a local MariaDB. All 8 branches merge together cleanly: **98/98 tests** pass, and every attack is blocked on the combined code.

| Issue | Branch / PRs | Covers | Status |
|---|---|---|---|
| #5 🔴 | fix/auth-2fa-bypass: erydu-api#13, daybook-web#1, daybook-admin#1, daybook-app#7 | P1-1, P1-11, P1-12, plus the admin 2FA secret leak found while fixing | PR open. Needs migration `2026-09-26-users-tokens-valid-after.sql`; deploy the clients with it |
| #6 🔴 | fix/roles-admin-only: erydu-api#14 | P1-2, P1-3, P1-8 (plus the same bug in 7 more update helpers), P1-10 | PR open. Teacher behavior changes are listed in the PR |
| #7 🔴 | fix/uploads-whitelist: erydu-api#15 | P1-4 | PR open. `/media` .htaccess on the HUMAN_CHECKLIST |
| #9 🔴 | fix/db-baseline-migrations | P1-5, P1-15, P1-19 | **Waiting for the owner's schema export** |
| #8 🟠 | fix/data-idor-rewards: erydu-api#16 | P1-6, P1-7 (auth only; server-side grading proposed), P1-9 | PR open. The points_ledger overwrite needs the schema (#9) |
| #10 🟠 | fix/account-delete-utc: erydu-api#17 | P1-16, P1-17 | PR open, "Part of #10". **P1-18 timezone waits for the server timezone output** |
| #11 🟠 | fix/deps-audit: erydu-api#18 | P1-13 | PR open (npm audit 0). Needs Node ≥ 18 on the server |
| #12 🟠 | fix/perf-chat-n1: erydu-api#19 | P1-20 | PR open (output identical, 59 → 4 queries) |
| — | tests (P1-14) | 78 new tests across the PRs (20 → 98) | done inside each PR |

New findings while fixing (not fixed): the Flutter app's speaking submit sends no `prompt_id`, so it always gets a 400 (for Phase 2). Lesson answers remain visible to signed-in users because the apps grade on the device (server-side grading is proposed).
