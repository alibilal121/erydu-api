# Phase 1C: Security / Ops Audit of erydu-api

- Commit audited: `fd5d59f` (origin/main, "Merge feat/hsk1-pilot"), in a detached worktree. The audit was read-only and no live service was contacted.
- Line numbers are for that commit.
- Severity: 🔴 critical, 🟠 high, 🟡 medium, 🟢 low. Anything marked NOT VERIFIED could not be checked from the code.

---

## 1. Auth flows

| Flow | Exists | Where / how |
|---|---|---|
| Register | yes | `routes/userRoutes.js:17`, using authLimiter and recaptcha. `controllers/userController.js:3-48` requires a password of at least 6 characters (`:10`) and checks only that the email contains `@` (`:13`). It calls `services/userService.js:23-47`, which hashes with bcrypt at cost 10 (`:31`) and issues a JWT immediately. |
| Login | yes | `routes/userRoutes.js:18` → `userController.js:50-90`. It compares the password with bcryptjs (`:61`). When 2FA is enabled it returns a tempToken with a 10-minute lifetime (`:71-75`). Otherwise it calls `UserService.login`, which looks the user up and compares the password a second time with bcrypt (`userService.js:49-77`). |
| Logout | **no** | No logout route and no server-side invalidation. The only "logout" is push-token removal (`routes/pushRoutes.js:28`). |
| Token refresh | **no** | No refresh tokens. The access token lives 7 days by default (`JWT_EXPIRES_IN || '7d'`). |
| Password reset | yes | `routes/passwordResetRoutes.js`, mounted at `/api/auth` (`routes/index.js:84`). See 1.3. |
| Email verification | **no** | No verify-email route and no `email_verified` column in use. The only check is Google's `email_verified` claim (`services/googleOAuthService.js:83`). |
| User 2FA (TOTP) | yes | `routes/user2faRoutes.js` and `services/user2faService.js`, using speakeasy with window 1. Backup codes are bcrypt-hashed and single-use (`:103-121`). There is no replay protection: `last_used` is written but never checked (`:99`). |
| Admin 2FA | yes | `routes/admin2faRoutes.js`. `/verify` issues a 12-hour JWT carrying `twofa_verified_at` (`:49-57`). Enforcement in `middleware/admin.js:36-48` is "soft": admins without 2FA pass (`:38`), and a DB error counts as "no 2FA", so the check fails open (`:20-23`). |
| Google OAuth | yes | `routes/authOAuthRoutes.js:26`. `services/googleOAuthService.js:60-76` verifies the token with google-auth-library and checks the audience. It **auto-links an existing account by email** (`:90-96`), and `email_verified` is rejected only when it is exactly `false` (`:83`). |
| Apple OAuth | yes | `routes/authOAuthRoutes.js:61`. `services/appleOAuthService.js` verifies RS256 with the audience and issuer against Apple's JWKS. It **auto-links by email** (`:113-119` in the file). |
| SMS OTP | yes | `routes/authSmsRoutes.js`. Sending allows 5 per 10 minutes per IP plus a per-phone check (`smsService.js:150`). Each code gets 5 attempts (`smsService.js:179`). The code is generated with `Math.random()` (`smsService.js:155`) and stored in plaintext. `purpose` comes from the client and is not checked. SMS is used only to verify a phone, not to log in. |

### 1.1 Password hashing
- bcrypt/bcryptjs cost 10 everywhere (`userService.js:31`, `passwordResetRoutes.js:68`, `utils/bcrypt.js:4`). Both the `bcrypt` and `bcryptjs` packages are used in different places.
- Minimum password length is 6 on register (`userController.js:10`) and on reset (`passwordResetRoutes.js:56`). There are no complexity or breached-password checks and no maximum length (bcrypt truncates at 72 bytes).

### 1.2 JWT
- Signed in 9 places: `userService.js:34,64`, `userController.js:71,122`, `googleOAuthService.js:122`, `appleOAuthService.js:143`, `adminRoutes.js:120` (impersonation, 1h), `admin2faRoutes.js:49` (12h), and `utils/jwt.js:4` (no default expiry).
- The secret comes from `process.env.JWT_SECRET`. There is no startup check.
  - If the variable is unset, jsonwebtoken throws on sign and verify, so auth fails closed with 500/401.
  - **Exception:** `routes/learningRoutes.js:79-83` falls back to `JWT_SECRET_KEY`, then `JWT_KEY`, then the **hardcoded `'dev-secret'`**. This is soft auth for the lesson listing only.
- Algorithm: the HS256 default. `jwt.verify` is called without an `algorithms` pin (`middleware/auth.js:39`, `sockets/chatSocket.js:54`). The `none` algorithm is rejected by jsonwebtoken 9, so the practical risk is low.
- Payload is `{userId, username, role}`, and **the role is trusted from the token** (`middleware/admin.js:28`). Changing a role or password does not invalidate existing tokens. There is no `token_version`, no denylist and no logout, so a stolen token is valid for 7 days.
- 🔴 **Pending-2FA token is accepted as a full session.** `userController.js:71-75` signs `{userId, pending2FA:true}` with the same secret, and `middleware/auth.js:38-45` never rejects `pending2FA`. With only the password, an attacker can call any `auth`-protected route. That includes `POST /api/2fa/disable` (`user2faRoutes.js:39-44`, which needs no code or password), which permanently removes the victim's 2FA.
- Google/Apple login issues a full token without checking the user's TOTP 2FA (`authOAuthRoutes.js:33,68`).

### 1.3 Password reset (`routes/passwordResetRoutes.js`)
- Token: `crypto.randomBytes(32)` (`:23`), which is good.
- **Stored in plaintext** (`:26-29`). Lookups compare the plaintext token (`:44`, `:61`).
- Expiry is 1 hour (`:24`).
- Marked single-use with `used = TRUE` (`:70`). This is not atomic (select, then update), so two concurrent requests can both use the token. Older outstanding tokens are not invalidated when a new one is issued or on success.
- Enumeration:
  - The response is always `{success:true}` (`:20`).
  - Timing leaks existence, because mail is sent only for real users.
  - A mail failure returns 500 only for existing emails (`:32-36`).
- Rate limit: `passwordResetLimiter` (3 per hour per IP) applies to `/forgot` only (`:10`). **`/reset` and `/verify/:token` have no limit beyond the global 3000 per 15 minutes.** The 256-bit entropy makes brute force infeasible anyway.
- Resetting the password does **not** invalidate existing JWTs (`:69`).
- The token appears in the URL path at `GET /verify/:token`, so morgan `combined` writes it to access logs (`server.js:32`).

### 1.4 Rate limiting (`middleware/rateLimiter.js`)
| Limiter | Where it is applied |
|---|---|
| Global (inline) | `server.js:46-51`: 3000 per 15 minutes on `/api/`. The comment in rateLimiter.js says 300 but the value is 3000. |
| `authLimiter` (10 per 15 min, skips successful requests) | `userRoutes.js:17,18,19`: register, login, verify-2fa |
| `passwordResetLimiter` | `passwordResetRoutes.js:10`: `/forgot` only. It is also imported in `userRoutes.js:4` but not used there. |
| `oauthLimiter` (30 per 15 min) | `authOAuthRoutes.js:19` |
| `sendLimiter` / `verifyLimiter` | `authSmsRoutes.js:15,21` |
| `globalLimiter`, `speedLimiter`, `writeLimiter`, `pushLimiter` | **never used**. They are exported but no file requires them. |

- All limits are per IP and use the in-memory store, so they reset on restart and are not shared across instances.
- There is no per-account lockout, so a distributed brute force against one account is unthrottled.
- `trust proxy 1` (`server.js:16`) is correct only if exactly one proxy hop exists (NOT VERIFIED).
- reCAPTCHA on register/login is configured in the DB and **fails open**: the middleware calls `next()` on any exception (`middleware/recaptcha.js:33-37`), and it skips entirely when no secret is set (`recaptchaService.js:64`).

### 1.5 Account enumeration
- Register returns 409 `Email already registered` (`userService.js:26`). This is explicit enumeration.
- Login uses the generic `Invalid credentials` message, but an unknown email returns without running bcrypt (`userController.js:58`), so timing enumerates accounts.
- Google/Apple return `No account with that email — sign up first` (`googleOAuthService.js:98`).

### 1.6 Cookies / CORS / headers
- No cookies are used anywhere (no `res.cookie` in the code). Tokens travel as Bearer tokens in JSON, and the client stores them in localStorage (per the comments), so they are exposed to any XSS.
- CORS (`server.js:24-31`): allowlist `https://erydu.com` and `https://www.erydu.com`, plus requests with no Origin; `credentials: true`.
  - A disallowed origin gets `callback(new Error)`, which reaches the errorHandler as a **500** "Not allowed by CORS" rather than a 403.
  - Socket.IO uses the same allowlist (`server.js:73-76`).
  - `marketplace.erydu.com` is referenced in mail templates but not in the allowlist. It is not a security issue, but NOT VERIFIED whether that frontend calls this API.
- Helmet 7 defaults (`server.js:18`), with `crossOriginResourcePolicy: false`.

### 1.7 Access control issues found incidentally (auth-adjacent)
- `middleware/admin.js:27` treats **`teacher`** as admin. Every route behind `auth, admin` is therefore open to teachers. Only `routes/admin/marketplaceAdminRoutes.js` and `adminAssignmentRoutes.js` use the strict `adminOnly`.
  - `routes/adminRoutes.js:10` (`router.use(auth, admin)`) exposes to teachers:
    - `PUT /api/admin/users/role` (`:41`, which becomes `adminController.js:13-25` with **no check on the caller's role**, so a teacher can make themselves admin).
    - `POST /impersonate/:userId` (`:112-134`, a token for any user, including admins).
    - `GET /backup` (`:49-67`, which dumps the full `users` table **including password_hash**).
    - `POST /backup/restore` (`:71-110`, which deletes 7 tables and re-inserts them with **column names taken from JSON keys, interpolated into SQL**, which is SQL injection).
  - `routes/paymentRoutes.js:48` (`router.use('/admin', auth, admin)`) lets teachers read and change the Stripe keys (`:51-85`), mark orders paid (`:120`), refund, and grant access.
- `POST /impersonate/stop` (`adminRoutes.js:136`) is unreachable because `/:userId` matches first. It is a no-op anyway.

---

## 2. Input handling
- Body limit: `express.json({limit:'2mb'})` (`server.js:39`). Stripe webhooks use `express.raw` (`server.js:35-36`).
  - There is no `express.urlencoded`.
  - Malformed JSON causes a body-parser error, which errorHandler turns into a 400 with the parser message. That is acceptable.
- Validation: `middleware/validate.js` and `utils/validationSchemas.js` (express-validator) are used by **0 routes** (grep finds no import outside those two files). Validation is ad-hoc inline checks. Ajv is used only in `services/school/itemService.js`.
- Central error handler: `middleware/errorHandler.js`, mounted at `server.js:65`. It logs `err.stack` to winston files and returns `err.message` for every status, including 500, in all environments.
  - Separately, **393 route handlers** return `res.status(500).json({error: e.message})`. This leaks SQL and driver errors (table and column names) in production.
  - `NODE_ENV` is only checked in `utils/logger.js:12`.
- Admin middleware is `async` with no try/catch (`middleware/admin.js:26`). Express 4 does not catch a rejected promise, but `adminHas2FA` swallows its own errors, so the risk is low.

---

## 3. Uploads
| Route | Auth | Type check | Size | Storage | Name |
|---|---|---|---|---|---|
| `POST /api/admin/upload` (`routes/uploadRoutes.js:41`) | auth + admin (includes teacher) | Unanchored regex `/jpeg\|jpg\|png…/` tested against the **client mimetype OR the extension** (`:33-37`) | 200 MB (`:32`) | `public/uploads/{images,videos,audio}`, **served by Express** at `/api/uploads` (`server.js:43`) | Timestamp plus the **original extension, unrestricted** (`:24-26`) |
| `POST /api/media/upload` (`routes/mediaRoutes.js:137-140`) | **`auth` only**. The comment says "admin only", but any logged-in user can upload. | Allowlist mime→ext map; the extension is forced to one permitted for the declared mime (`:97-99`). Mime is client-declared, and there is no magic-byte check. **`image/svg+xml` is allowed** (`:25`). | 50 MB, 20 MB for documents (`:79-80`) | `/path/to/local/workspace/realtime.erydu.com/media/...` (`:14`), inside the web root of the API host and served by Apache, not Express | Sanitized base, timestamp, canonical extension |
| `POST /api/learning/speaking/submissions` (`routes/learning-aliases.js:172-183`) | `auth` only | **None**. There is no fileFilter. | 20 MB | `/path/to/local/workspace/realtime.erydu.com/media/audio/speaking` (`:168`), inside the web root | `sp_<uid>_<ts>` plus the **original extension, unrestricted** (`:176`) |

- 🔴 **learning-aliases**: any user can store `x.php`, `x.phtml`, `x.html`, `x.svg` and similar in an Apache-served web directory. The comment in mediaRoutes.js:18-20 states that "the web server picks handlers by extension", so this is potential **RCE** if PHP is enabled on the vhost (NOT VERIFIED) and at minimum **stored XSS on realtime.erydu.com**.
  - The route also accepts an arbitrary `audio_url` string from the body (`:190`), with no scheme check.
- 🟠 **mediaRoutes**: any user can upload SVG, which is stored XSS on the API origin when served as `image/svg+xml`. The Apache headers (`nosniff`, CSP, `Content-Disposition`) are NOT VERIFIED.
- 🟠 **uploadRoutes**: sending `Content-Type: image/png` with filename `a.html` or `a.js` passes the filter, is saved as `.html`/`.js`, and is served by `express.static` with a matching Content-Type. Helmet's CSP applies (`script-src 'self'`), but an uploaded `.js` on the same origin satisfies `'self'`. The limit is also 200 MB.
- ffmpeg: `execFile(FFMPEG_BIN, [args])` (`mediaRoutes.js:73-76`). There is no shell and the paths are server-generated, so this is **safe**. There is no timeout and no concurrency limit, so a large audio upload blocks a CPU. On failure the original file is kept (`:161-165`).
- Delete routes check for `..` and `/` (`mediaRoutes.js:256,279`).

---

## 4. Integrations (outbound)
| Call | File:line | Timeout | Error handling | Credentials |
|---|---|---|---|---|
| OpenAI / Anthropic (content assist) | `services/aiService.js:205,244,276,309,340,369` | **none** | Throws to the route, which returns 500 | DB `ai_settings` via `aiConfig`/keyVault |
| DeepSeek / Gemini / Anthropic (roleplay) | `routes/roleplayRoutes.js:114,140,155` | **none** | Route try/catch | DB/keyVault. The Gemini key goes in the **URL query** (`:141`). |
| AI chat (learning aliases) | `routes/learning-aliases.js:95` | **none** | Route try/catch | DB/keyVault |
| AI provider test | `routes/aiSettingsRoutes.js:130,149,165` | **none** | caught | admin-provided |
| reCAPTCHA | `services/recaptchaService.js:73` | **none** | Returns ok:false; the middleware fails open on exceptions | DB settings |
| Apple JWKS | `services/appleOAuthService.js:20` | **none** | Cached (`:11`); a throw returns 400 to the client | – |
| Google ID token | `googleOAuthService.js:66-71` (google-auth-library) | library default | Wrapped as 400 | DB or `GOOGLE_CLIENT_ID` env |
| Translate | `services/translateService.js:14-22` (axios) | **10 s** | caught | – |
| SMTP | `services/mailService.js:25-30` (nodemailer) | Library defaults (2 min connect). `/forgot` **awaits** the send (`passwordResetRoutes.js:32`). | Logged to `email_log` | DB `email_settings` |
| Twilio | `services/smsService.js:12-26` | SDK default | Returns `{sent:false}`, then 502 | DB `sms_settings` (auth_token; plaintext vs keyVault NOT VERIFIED) |
| Firebase FCM | `services/pushService.js:17-20` | SDK default | NOT VERIFIED per call | `FIREBASE_SERVICE_ACCOUNT_PATH` env |
| Stripe | `paymentService.js:61,172,281,405`, `connectService.js:28`, `paymentRoutes.js:198,236` | SDK default (80 s), 2 retries by default | Route try/catch | DB `payment_config.stripe_secret_key` (not keyVault) |

- There are no retries or circuit breakers anywhere, apart from the Stripe SDK default.
- When a provider is down, requests hang until Node's fetch or undici gives up. The default headers timeout is about 300 s, which holds the connection and the user's request open.
- The process does not crash, because each call is inside a try/catch.
- Stripe webhooks verify the signature with `constructEvent` on the raw body (`paymentRoutes.js:203,240`). `markOrderPaid` is idempotent on `status='paid'` (`paymentService.js:327`), but the update is not atomic.
  - The **Connect webhook reuses the platform webhook secret** (`:233-240`). A Connect endpoint in Stripe has its own signing secret, so verification probably always fails (functional bug; NOT VERIFIED against the Stripe dashboard).
  - The paid amount is not reconciled against the order amount; the handler trusts `client_reference_id`, which the server sets itself.
- The CLI lease (`routes/aiLeaseRoutes.js:17-23`) uses a static bearer `CLI_API_TOKEN` compared with `!==`, which is not timing-safe (low). NOT VERIFIED whether it is mounted (it is not in `routes/index.js`).

---

## 5. Ops
- Health:
  - `/health` (`server.js:57`) and `/api/health` (`routes/index.js:7`) are static "ok" responses with **no DB check**.
  - `/api/admin/health` (`adminRoutes.js:13-35`) does check the DB, but it requires admin and exposes pid, node version and memory.
- Logging:
  - morgan `combined` goes to stdout (`server.js:32`).
  - 259 `console.*` calls.
  - The winston JSON logger (`utils/logger.js`) is used **only by errorHandler**. It writes `error.log` and `combined.log` to the CWD with no rotation.
  - Logs are mostly unstructured, with no request IDs.
- Sensitive logging:
  - No `console.log` of `req.body`, passwords or tokens was found.
  - The reset token lands in the access log through the URL path (see 1.3).
  - The OTP code is stored in plaintext in `sms_otps`.
  - `sockets/chatSocket.js:38-41` appends presence debug lines (user IDs) to `/tmp/presence_debug_capture.log` on every connect, with no rotation. This is leftover debug code.
- Error tracking: **none** (no Sentry or similar).
- Process handlers: **no** `unhandledRejection`/`uncaughtException` handlers and no SIGTERM/SIGINT graceful shutdown. There is no `server.close` and the DB pool is not drained. Fire-and-forget `setImmediate(async…)` blocks have their own try/catch.
- `/docs` is served publicly by `express.static` (`server.js:40`). It contains internal session notes, API.md and `pilot-agreement-template.md`. No secrets were found, but it discloses internal information.

---

## 6. Dependencies (`npm ci`, then `npm audit --omit=dev`)
- **11 vulnerabilities: 1 critical, 2 high, 8 moderate, 0 low.**

| Severity | Package | Notes |
|---|---|---|
| Critical | `tar` <=7.5.20 | Path traversal and hardlink or symlink file overwrite. Transitive through `bcrypt@5` → `@mapbox/node-pre-gyp`. Used at install or build time only. The fix is `bcrypt@6` (semver-major), or dropping `bcrypt` in favour of `bcryptjs`, which is already used. |
| High | `@mapbox/node-pre-gyp` <=1.0.11 | Transitive through bcrypt; same fix. |
| High | `bcrypt` 5.0.1-5.1.1 | Pulls in the packages above; same fix. |
| Moderate | `qs` (via express 4.22.2) | Array-limit bypass and DoS. |
| Moderate | `uuid`, `gaxios`, `teeny-request`, `retry-request`, `@google-cloud/storage`, `firebase-admin` | Chain through firebase-admin 14.3.0. |

---

## 7. Tests
- `__tests__/`: `entitlementService.test.js` (course-access middleware), `srsScheduler.test.js`, `vocabReviewService.test.js`, `seedHsk1.test.js`. That is 4 suites and 20 tests, all passing in 0.9 s.
- supertest is installed but unused.
- **Areas with zero tests:**
  - register, login, JWT middleware
  - 2FA (user and admin)
  - password reset, OAuth, SMS OTP
  - the role middlewares (`admin`, `adminOnly`, `creator`, `contentRole`)
  - admin routes (role change, impersonation, backup/restore)
  - payments, including the Stripe webhook, `markOrderPaid` and grant-access
  - all uploads, the chat socket, and rate limiting
