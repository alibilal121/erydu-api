# Feature catalog: every feature, how it works, and who owns it

Built from a full read-only inventory of all four repos (2026-09-28) plus the launch audit.

**Status legend**
- ✅ works
- ⚠️ open issue (🔴/🟠/🟡 = severity)
- 🧩 stub or unfinished

"Open issues" were seen in the inventory; some were read from a tree a few commits behind `main`, so **verify each on `main`** before working on it. Audit IDs (P1-x, P5-x) refer to `audit/PHASE-*.md`; the ones marked *fixed* are merged.

**Codebase map**
- API = erydu-api
- Web = daybook-web (React)
- Admin = daybook-admin (React, `/admin/#/`)
- App = daybook-app (Flutter)

---

## F1: Accounts & Security
**Owner:** F1 feature agent. **Order:** API → Web, Admin, App.

### 1.1 Register, login, sessions
- **How it works:**
  - `POST /api/users/register` (reCAPTCHA + rate limit) → bcrypt → `users` → welcome notification + email.
  - `POST /api/users/login` → JWT (7 days). If 2FA is on: **202** `{requires2FA, tempToken}` → `POST /api/users/login/verify-2fa`.
  - Every request: `middleware/auth.js` + `services/tokenGuard.js`:
    - rejects pending-2FA tokens
    - rejects deleted users
    - rejects tokens issued before `users.tokens_valid_after` (password reset, `POST /users/me/logout-all`)
    - reads the role from the DB (cached 30 s)
- **Tables:** `users`, `user_settings`, `activity_logs`.
- **Web:**
  - Screens: `/login`, `/register`.
  - `AuthContext`: token in `localStorage.token`; a 401 clears it and sends the user to `/login`.
  - `/welcome`: learning-language picker (forced until one is picked).
- **Admin:** `/login`. Allowed roles: admin, developer, teacher. Token in `localStorage.admin_token`.
- **App:**
  - `login_screen`, `register_screen`, `AuthProvider`.
  - Token in SharedPreferences (`token`); `allowBackup=false`.
  - After login: `OnboardingFlow` (intro + daily goal via `POST /user/prefs/daily-goal`).
- **Open issues:**
  - 🟠 Web has no forgot-password route; Settings links to a dead `/forgot-password`. The App has one.
  - 🟠 Admin: a 401 redirects to `/login` instead of `/admin/#/login`.
  - 🟠 Admin: a disallowed role keeps its token after the error.
  - 🟠 App: token not in secure storage (daybook-app #9).
  - 🟡 Web: `/legal/:slug` requires login.

### 1.2 Password reset
- **How it works:** `POST /api/auth/forgot` (SHA-256 token, 1 h, older tokens voided) → email → `POST /api/auth/reset`. The token is claimed atomically, rate-limited, and **revokes all sessions**. `GET /api/auth/verify/:token`.
- **Tables:** `password_resets`.
- **Screens:** App `forgot_password_screen`, `reset_password_screen`; Web: *missing*.

### 1.3 Two-factor (TOTP)
- **User:**
  - `/api/2fa/status|setup|enable|disable`. Disable needs a code (TOTP, or a backup code; the key can be `code` or `token`).
  - Table `user_2fa`. Web `/profile/security`, App `security_2fa_screen`.
- **Admin:**
  - `/api/admin/2fa/status|setup|enable|disable|verify`.
  - `setup` never re-sends an active secret (409). `verify` gives a 12 h `twofa_verified_at` claim. Backup codes are read from a JSON column.
  - Table `admin_2fa`. Admin Settings → Security; the challenge modal opens on a 403 with `requires_2fa`.
- **Open issues:** 🟡 App: `qr_flutter` is declared but unused (shows the otpauth URL).

### 1.4 Google & Apple sign-in
- **How it works:**
  - The client gets an ID token → `POST /api/auth/google|apple` → the server verifies it.
  - It links an existing account **only if the email is verified**, or creates one if auto-create is on.
  - If the account has 2FA: 202 challenge.
  - Config: admin → Integrations (DB), with `.env` as fallback. `GET /api/auth/providers` also exposes the reCAPTCHA site key.
- **Tables:** `users`, `google_oauth_settings`, `apple_oauth_settings`.
- **Web:** `OAuthButtons` (GIS + AppleID JS).
- **App:** `social_buttons`, `social_auth_service`.
- **Open issues:**
  - 🟠 App iOS: no Google URL scheme/`GIDClientID`, no Sign in with Apple entitlement; APNs set to `development`.
  - 🟡 Web calls the admin endpoint `/admin/integrations/apple`.
  - ⚠️ Untested end to end (ENV LIMIT).

### 1.5 Phone (SMS OTP)
- `POST /api/auth/sms/send-otp|verify-otp|unlink`, `GET /api/auth/sms/status`, via Twilio (settings in the DB).
- **Tables:** `sms_otps`, `sms_settings`, `sms_log`.
- **Screens:** Web `/profile/phone`, App `phone_verify_screen`.
- **Open issues:** 🟡 OTP uses `Math.random` and is stored in plaintext (P1-36).

### 1.6 Account deletion
- **How it works:**
  - `POST /api/users/me/delete` (password + "DELETE") → 30-day grace. `me/cancel-delete`, `me/deletion-status`.
  - The daily purge (`notificationScheduler.purgeUser`) deletes the user and rows in 30+ FK-less tables in one transaction. It keeps purchases, earnings and shared content. The audit log holds the id only.
- **Screens:** Web Settings → Danger zone + `DeleteAccountBanner`; App `delete_account_modal`, `delete_account_banner`.

### 1.7 Roles, admin gate, impersonation, content assignments
- **Roles:**
  - `users.role` ∈ user, teacher, developer, admin.
  - `middleware/admin.js`:
    - reads the role from the DB
    - teachers are **denied by default** and allowed only into `TEACHER_AREAS` matching their `users.feature_access`
    - admin/developer get everything, plus the admin 2FA check
  - `adminOnly`: admin and developer only.
- **Role changes:** `PUT /api/admin/users/role` accepts only known roles; you can't change your own role; only an admin grants or removes admin/developer.
- **Impersonation:** `POST /api/admin/impersonate/:id` (not admin or developer targets; logged).
- **Content assignments:** `/api/admin/assignments/*` gives a teacher a subtree (owner/editor/reviewer/viewer, scope `descendants` or `self`). Table `content_assignments`.
- **Admin screens:** Users (list, create worker, change role), UserDetail (assignment panel), My Content (teachers).
- **Open issues:**
  - 🟠 Admin UI can't edit a teacher's `feature_access`: `PUT /api/admin/users/:id/features` exists, but there's no UI.
  - 🟠 Admin nav feature keys don't match the route gates (learners, content-studio, ai, adventure), so teachers see links that bounce.
  - 🟠 Impersonation in the admin UI: redirects outside `/admin/`, the banner state is lost, and stop doesn't restore the admin token.
  - 🟡 Role changes have no confirmation.

---

## F2: Language Learning (course player)
**Owner:** F2. **Order:** API → Web, App.

### 2.1 Courses → units → lessons
- **API:**
  - `GET /api/learning/courses[/:id]`, `/courses/:id/units`, `/units/:id/lessons` (optional auth marks completed lessons), `/lessons/:id`.
  - `requireCourseAccess` enforces paid courses only when the game setting `enforce_paid_courses`=1 (default 0).
- **Tables:** `courses`, `units`, `lessons`, `learning_progress`, `course_access`, `user_courses`.
- **Web:**
  - `/learn` (course list + gamification header; auto-redirects to the cached course).
  - `/learn/:courseId`: winding lesson path; the current lesson is the first uncompleted one; unit locking is on `main`.
  - `/learn/guidebook/:unitId`.
- **App:** `courses_screen` (`/learn`), `course_detail_screen`, `units_screen`, `lesson_path`, `guidebook_screen`; the active course is kept in prefs.
- **Open issues:**
  - 🟠 `enrollRoutes` (enroll/learn-path) is **unmounted**, so nothing inserts `user_courses`, yet match madness, radio, side quests and roleplay read it. Verify.
  - 🟡 Web has unused legacy pages (`CourseView`, `LessonView`, `LearningHome`).

### 2.2 Lesson player & exercise types
- **How it works:**
  - Load `GET /api/learning/lessons/:id/exercises` (**login required**; includes `correct_answer` because **the apps grade on the device**).
  - Per answer: `POST /api/learning/exercises/:id/submit`.
  - Resume: `GET|POST|DELETE /api/learning/progress/attempt/:lessonId`.
  - Finish: `POST /api/learning/progress/lesson/:id`, one transaction that does all of this:
    - streak
    - XP (`xp_rules` → `Economy.awardXP`)
    - a `learning_events` row
    - achievements
    - streak-wager payout
    - level-up
    - league XP
    - notifications
    - social activity
- **Exercise types:**

| Type | Web | App |
|---|---|---|
| `multiple-choice` / `select` / `choose` | ✅ (default) | ✅ `Challenge` |
| `word-order` | ✅ WordBank | ✅ WordBank |
| `matching` (+ alias `match`) | ✅ self-graded | ✅ |
| `speak` (+ alias `speaking`) | ✅ Web SpeechRecognition | ✅ speech_to_text, with a "can't speak now" skip |
| `listening` | — (falls back to MC) | ✅ just_audio |
| `fill-blank`, `true-false` | — (MC fallback) | ✅ |
| `unscramble`, `sentence-builder`, `word-guess`, `word-search`, `crossword`, `spin-wheel` | ✅ self-graded games | — (fallback) |
| `clip` (Hear it) | ✅ ClipExercise | ✅ |

- **Hearts:**
  - `GET /api/learning/progress/hearts`, `POST .../lose|refill` (`heartsService`, regenerates over time; settings from `GET /api/settings/game`).
  - Web: out-of-hearts screen. App: `OutOfHeartsScreen`.
- **Legendary:** `GET|POST /api/legendary/:lessonId[/complete]`. App: `legendary_button`.
- **Mistakes:** a wrong answer → `POST /api/practice/mistakes` (once per wrong answer).
- **Open issues:**
  - 🟠 Answers are visible to signed-in users (client grading). The proposal is a server check endpoint.
  - 🟠 The Studio offers `fill-blank`, `true-false` and `listening`, but **Web** renders them as multiple choice; the App has no word games. Parity needed.
  - 🟡 A heart refill with XP bypasses the ledger (WS1).

### 2.3 Offline language lessons (App)
- `CourseDownloadManager` downloads lesson/unit/course exercises and media → sqflite `learning_*` + files; the UI is `/learn/downloads`.
- `LessonCache` caches exercises.
- **Open issues:**
  - 🟠 `OfflineSync` is dead: nothing queues completions, and it posts to an outdated path (`/learning/lessons/:id/complete`). Offline completions are lost.
  - 🟡 The UI is marked "polish later".

### 2.4 Entitlements / paid courses
- **API:**
  - `entitlementService.requireCourseAccess` and `hasCourseAccess` (paid = `price>0` and not `is_free`).
  - Purchase via `POST /api/payments/checkout` (Stripe) → `course_access`.
  - Admin: `/api/payments/admin/grant-access|revoke-access`.
- **Open issues:** 🟠 There are three separate entitlement models (course_access, marketplace_purchases, bundles), per WS1. The App's checkout is a stub (F9).

---

## F3: Content Studio (authoring)
**Owner:** F3. **Order:** API → Admin.

### 3.1 Language Studio (Admin `/learning/studio`)
- **Structure:**
  - Tree (course → unit → lesson), new node, course editor (export/duplicate/reorder), unit editor (lessons, guidebook).
  - Lesson editor canvas with **14 exercise types**:
    - core: multiple-choice, fill-blank, true-false, match, word-order, listening, speaking, clip
    - games: unscramble, sentence-builder, word-guess, word-search, crossword, spin-wheel
  - Live preview; import modal; media drawer.
- **API:**
  - `/api/admin/learning/courses|units|lessons|exercises` CRUD, `/reorder`, `/lessons/:id/exercises/bulk`, `/courses/:id/export|duplicate`, `/courses/import`, `/stats`
  - `/api/admin/learning/tags*`, `/prerequisites*`
  - `/api/admin/guidebooks*`
- **Auth:** the admin gate. Teachers need the `learning` feature, and `contentAccess` restricts their writes to their assignments.
- **Open issues:**
  - 🟡 `POST /admin/learning/units/:unitId/lessons/reorder` is defined 3×.
  - 🟡 Old pages redirect to the studio (stubs).

### 3.2 Question bank
- `/api/admin/learning/questions*` (`for-lesson`, `:id/attach`), used by Lesson Studio's game-questions panel and by adventure gates.
- **Table:** `question_bank`.

### 3.3 Vocabulary & stories (admin)
- **Vocabulary:** `/api/admin/learning/vocabulary/course/:id`, CRUD, `/bulk/:courseId`. Admin `/learning/courses/:id/vocabulary`, which shows Hear it clip coverage.
- **Stories:** `/api/admin/learning/stories*` + lines. Admin `/learning/courses/:id/stories`, `/learning/stories/:id`.
- **Tables:** `vocabulary`, `stories`, `story_lines`.

### 3.4 AI content generation
- **How it works:** Admin `/ai/*` → `POST /api/admin/ai/generate/vocabulary|exercises|story` → review → `/apply/*` writes to the course tables. Also `/history`, `/settings`, `/test`, and keys `/keys/:provider` (encrypted with `keyVault`).
- **Providers:** OpenAI/Anthropic (generation).
- **Tables:** `ai_settings`, `ai_generations`, `ai_usage_log`.
- **Access:** teachers get generate/apply/history only; admins also get keys and settings.
- **Open issues:**
  - 🟡 `/admin/ai/settings` is duplicated across two routers.
  - 🟡 No timeouts on AI calls (P1-26).
  - 🟡 The admin key-management UI is unused.

### 3.5 Seed & content scripts (direct DB)
- `scripts/seed-hsk1.js` (dry run by default, `--apply`), `seed-chinese-unit-*.js`, `add-i18n-platform-refactor.js`, plus school seeds (F7).
- **Rule:** you run these, after a dump. Agents may only run them in dry-run mode.

---

## F4: Review & SRS
**Owner:** F4. **Order:** API → Web, App.

- **Word review:**
  - `GET /api/learning/review/due|count`, `POST /api/learning/review/:vocabId {correct}`.
  - `vocabReviewService` seeds from `exercises.metadata.vocab_ids`; `srs/scheduler.nextSchedule` sets the next date. Table `vocab_review_schedules`.
- **Mistakes:** `GET /api/practice/mistakes|summary` (+ the `/api/learning/practice/*` aliases), `POST /api/practice/mistakes/:id/correct`. Table `practice_mistakes`.
- **School review:** `/api/school/review/due|count|next-items/:skillId` (F7).
- **Web:** `/review?tab=words|school|mistakes` (ReviewHub).
- **App:** `review_hub_screen` (3 tabs), `vocab_review_screen`, `mistakes_review_screen`.
- **Open issues:** 🟠 Mistakes use two paths: POST `/practice/mistakes` vs GET `/learning/practice/mistakes`. Pick one and keep the other as an alias.

---

## F5: Practice
**Owner:** F5. **Order:** API → Web, App (and Admin for grading and config).

| Feature | How it works | API | Tables | Web | App | Admin | Issues |
|---|---|---|---|---|---|---|---|
| **Speaking** | Record → upload (audio only, server-chosen extension) → submission → an admin grades it | `GET /api/learning/speaking/prompts[/:id]`, `GET/POST /api/learning/speaking/submissions`; grading `GET /api/admin/insights/speaking/pending|all`, `POST .../:id/grade` | `speaking_prompts`, `speaking_submissions` | `/practice/speaking*` (MediaRecorder multipart) | `speaking_*_screen` (`record` → `/media/upload` → submit) | Speaking queue | 🟠 App uses `POST /learning/speaking/prompts/:id/submit` (ExtraApi) while its provider uses `/submissions`: verify which path is live; `speakingRoutes.js` is unmounted |
| **Roleplay (AI)** | Scenario → session → each message goes to the AI (DeepSeek → Gemini → Claude fallback) → complete → XP tier | `/api/practice/roleplay/*` (start, message, complete), aliases `/api/learning/roleplay/*`; admin `/api/admin/roleplay/access-rules|xp-tiers|scenarios|stats` | `roleplay_*`, `user_subscription` (**missing in prod**, read wrapped in try) | `/practice/roleplay*` | `roleplay_*_screen` (text only) | AI roleplay config | 🟡 Two AI call paths (aliases vs `aiConfig`); no timeouts; web has a stub fallback `sessions/new/message` |
| **Radio** | Episodes of lines; play → progress → complete → XP | `/api/radio/episodes*`, `/api/learning/radio/episodes*`; admin `/api/admin/radio/episodes*` | `radio_episodes`, `radio_lines`, `user_radio_progress` | `/practice/radio*` (TTS) | `radio_*` (just_audio, background audio) | DuoRadio | 🟡 Admin radio editor uses a hardcoded course list and a dummy `GET /widgets` |
| **Match madness** | Timed pairs → score → leaderboard | `/api/match-madness/pairs|score|leaderboard` (+ `/learning` aliases) | `match_madness_scores` | `/practice/match` | `match_madness_screen` | — | 🟡 The score comes from the client |
| **Side quests** | Start → submit → XP | `/api/side-quests*` (+ `/learning` aliases) | `side_quests`, `side_quest_progress` | `/practice/quests` (🟠 detail route missing: click → home) | `side_quest_*` | — | 🟠 App calls `/side-quests/*` from ExtraApi but `/learning/side-quests/*` from its provider |
| **Stories reader** | Lines + complete → XP | `/api/learning/stories*` | `stories`, `story_lines` | `/learn/stories*` (TTS) | `stories_screen`, `story_reader_screen` | F3 | — |
| **Vocabulary list** | Course words + audio | `GET /api/learning/vocabulary`; App: `GET /api/learning/courses/:id/vocabulary` | `vocabulary` | `/learn/vocabulary` | `vocabulary_screen` (+ Hear it button) | F3 | — |

---

## F6: Economy & Gamification
**Owner:** F6. **Order:** API → Web, App, Admin.

- **Wallet:**
  - `services/economy/economyService.js` is the only write path for XP (`learning_progress.total_xp`), gems (`users.gems`) and hearts.
  - Every change also writes a typed `points_ledger` row.
  - Reward values come from `xp_rules` (public `GET /api/rewards/config`; clients preview with `useRewards` / `RewardsService`).
- **Summary:** `GET /api/learning/gamification/summary` (and `/api/gamification/summary`). Level = XP/100; this formula is duplicated.
- **Daily quests:**
  - `GET /api/learning/gamification/quests` returns an **array** from `daily_quests` + `quest_progress` (fixed P5-1).
  - 🟠 Nothing writes `quest_progress` (`xpService` is dead code), so progress stays 0. Needs a writer in the lesson finish.
- **Achievements:**
  - `checkAchievements` runs inside the lesson finish. Learner: `GET /api/learning/achievements[/user]`. Admin: `/api/admin/insights/achievements*` (+ `grant`).
  - 🟡 Ignores `is_active` and criteria; a manual grant pays no XP.
- **Leagues and leaderboard:**
  - `LeagueService` rolls weeks lazily. `GET /api/learning/league|league/history|leaderboard`.
  - Admin: `/api/admin/gamification/leaderboard/*`.
  - 🟠 School XP doesn't count (WS1).
- **Streaks:**
  - Updated inside the lesson finish; freeze/repair/wager via `/api/gamification/streak/freeze|repair`, `/wager/today|place`.
  - Web: Today tab cards. App: `streak_*` widgets, `wager_screen`.
  - 🟠 School learners' streaks never grow (WS1).
- **Gem store:**
  - Fixed catalog: Streak Freeze 200, Hearts 350, Double XP 400, Mystery cosmetic 500. `GET /api/learning/gem-store/items`, `POST .../purchase`.
  - Web `/gamification/shop`; App `gem_store_screen`.
- **Daily points (legacy):** `/api/points/sync|/|total` on `points_ledger` rows with `type IS NULL`. Bounded 0–10000, current day only; it never touches economy rows (fixed P5-3).
- **Admin:**
  - Rewards (xp-rules), Gems (per-user adjust), Hearts & life (`/settings/game`), Streak settings, Daily quests CRUD, Leaderboard config/snapshots, Game settings, Overview.
  - Teachers need the `gamification` feature.
- **Open issues:**
  - 🟠 Client-reported rewards: capped (adventure 50 XP / 10 gems); match score is still client-set.
  - 🟠 Admin Gems sets gems via `POST /admin/gamification/streak/adjust {gems}` (miswired) with no confirmation.
  - 🟠 Two summary paths (`/gamification/summary` vs `/learning/gamification/summary`).

---

## F7: School Curriculum
**Owner:** F7. **Order:** API → Admin → Web, App.

- **Tree:**
  - stages → grades → branches → subjects → terms → units → lessons.
  - Admin CRUD `/api/admin/curriculum/<resource>` (only real columns accepted). Learner `GET /api/school/grades…/tree`, `/branches`.
- **Block lessons:**
  - `content_json` (draft) + `content_json_published`; publish, unpublish or schedule (`publish-scheduler.js` cron / `POST .../lessons/publish-due`).
  - **Admin Lesson Studio:**
    - 13 core blocks + 19 school game blocks + HTML snippets + custom layout + JSON import
    - auto-save
    - student preview
    - publish modal
  - **Web** renders them via `lesson-renderer` (21 custom blocks + 9 games + template renderers).
  - **App** renders them via an InAppWebView layout shell + about 40 native renderers.
- **Answers and progress:**
  - `POST /api/school/lessons/:id/blocks/:blockId/answer` → `lesson_block_answers`.
  - `POST /api/school/attempts` → mastery + SRS.
  - `POST /api/school/lessons/:id/finish` → `school_lesson_completions`, `learning_events`, XP/gems on the first finish.
- **Item bank & templates:** `/api/admin/curriculum/items*` (validate, CSV import, templates). Types: mcq, fill_blank, drag_match, sorting, step_solver, timed_mock. Workflow bar on items.
- **Skills graph:** `/api/admin/curriculum/skills*` (prerequisites, tree, CSV import).
- **Mock exams:**
  - Admin assessments + blueprints + preview selection.
  - Learner `GET /api/school/assessments`, `POST .../:id/start`, `GET|POST /api/school/assessment-attempts/:id[/submit]` (**owner-only, once**), `/me/assessment-history`.
- **Mastery & review:** `/api/school/me/mastery`, `/review/*`, `/skills/:id/detail`. The nightly SRS job is `jobs/school/runNightlyMaintenance.js`.
- **Workflow:** author → reviewer → publisher (`users.content_role`). `/api/admin/curriculum/workflow/*`; log in `school_workflow_log`.
- **Schools, classes, teachers:** admin-only `/api/admin/schools/*`; teachers `GET /api/teacher/classes[/:id]` (own classes).
- **Enrolment:** `POST /api/school/me/enroll`, `GET /me/curriculum`. Web Settings study level; App settings + `study_level_sheet`.
- **Offline (App):** `LessonDownloadManager` (lesson/unit/subject, resumable; states none/queued/downloading/done/youtube-only/failed), `downloads_screen`. Web: none.
- **Open issues:**
  - ✅ *Fixed in daybook-web PR #6:* the mock-exam result route was missing its closing tag, so `/school/exam-history` and `/school/skills/:id` were unreachable.
  - 🟠 Web school games (AnswerCatcher, SnakeKnowledge) and Adventure call **relative** `/api/...`, ignoring `VITE_API_URL`.
  - 🟠 A school finish skips streak, league and achievements (WS1).
  - 🟠 Admin: in marketplace lesson content, the base switch checks `pathname` under HashRouter, so it always hits `/admin/curriculum`.
  - 🟡 Many hardcoded English strings (mock exams).

---

## F8: Adventure
**Owner:** F8. **Order:** API → Web, App, Admin.

- **How it works:**
  - The world map's locations map onto school subjects and units ("books"), and gates are school lessons.
  - Finishing a gate → `POST /api/adventure/progress/advance` or `finish-session` (XP/gems capped) → unlocks.
  - Quests are claimed for rewards; avatars and cosmetics are bought with XP or gems through Economy.
- **API (learner):** `/api/adventure/books`, `/books/:id/gates|units|tree`, `/world-tree`, `/locations`, `/avatars/*`, `/progress[/advance]`, `/passport`, `/quests[/:id/claim]`, `/inventory`, `/finish-session`, `/gate/:lessonId`, `/questions`, `/hearts*`.
- **API (admin):** `/api/admin/adventure/locations*` (+ hotspots), `/avatar-bases|avatar-cosmetics*`, `/quests*`, `/analytics/*`.
- **Tables:** `adventure_*`, `avatar_*`, `user_avatars`, `user_adventure_*`.
- **Web:** `/adventure` (canvas "Celestial Archive" world), `/adventure/gate/:id`, `avatar*`, `quests`, `inventory`, `passport`.
- **App:** `adventure_home`, `world/adventure_world_screen` (broomrider mini-game), gates (cannon/catcher/snake), avatar screens, `book_map`. Offline: `adventure_cache` + `pending_writes` → `adventure_sync_runner`.
- **Admin:** Locations, Quests, Avatars & cosmetics / Shop pricing, Analytics.
- **Open issues:**
  - 🟠 Web AdventureWorld and AvatarCustomize use relative `/api` fetches.
  - 🟠 Admin nav shows adventure under `gamification`, but the route gate needs `adventure`.
  - 🟡 Web `/adventure/book/:id` isn't routed.

---

## F9: Marketplace & Payments
**Owner:** F9. **Order:** API → Admin → Web, App.

- **How it works:**
  - A creator (teacher) drafts a book (units/lessons in Studio) → submits → an admin approves → it's public.
  - Buy: `POST /api/marketplace/books/:id/checkout` (Stripe Checkout) → webhook `POST /api/payments/webhook/stripe` (signed) → `marketplace_purchases` + `creator_earnings`.
  - Payouts go through Stripe Connect (`/creator/stripe/*`; webhook `/webhook/connect`).
  - Coupons, bundles, reviews, wishlist, progress.
- **API:**
  - Public/user `/api/marketplace/*` (books, featured, trending, categories, teachers, bundles, reviews, wishlist, my-purchases, `teacher/apply`, `creator/*`).
  - Creator `/api/admin/marketplace/*` (`creator` middleware + ownership on reads).
  - Admin `adminOnly` (pending, approve/reject, feature, creators, earnings, payouts, refunds, orders, reports, settings, applications).
- **Course payments:** `/api/payments/checkout|my-orders|access/:courseId`, plus admin `/api/payments/admin/*` (admin only).
- **Tables:** `marketplace_*` (19), `creator_profiles`, `creator_earnings`, `teacher_applications`, `orders`, `course_access`, `refunds`, `payment_settings` (keys encrypted).
- **Admin:** full Marketplace section (15 pages) + Payments (Revenue, Orders, Access, Settings) + Teacher Stripe Connect card.
- **Web:** only `/school/books/:bookId` (already-purchased books). **No storefront or checkout UI.**
- **App:** book store `/marketplace/books` (home, detail, reader, library, wishlist, categories, teachers, bundles).
- **Open issues:**
  - 🟠 **App "Buy" is a stub** (snackbar); `startCourseCheckout` is unused.
  - 🟠 **Web has no store.**
  - 🟠 Admin "All books" renders the pending list.
  - 🟡 The Connect webhook reuses the main secret (P1-27).
  - 🟡 Drafts are visible publicly (P1-31).
  - ⚠️ Stripe is untested here.

---

## F10: Chat & Social
**Owner:** F10. **Order:** API → Web, App, Admin.

- **Chat REST (`/api/chat`, 35 endpoints):**
  - Direct/group conversations, messages (text, media, voice).
  - Reactions (one per user), pin, star, mute, favourite, archive, unread, clear, search, export.
  - Group add, leave, role, remove.
  - Report; block (`/chat/users/:id/block`).
  - The list uses a fixed 4 queries (P1-20 fixed).
- **Socket.IO** (`/api/chat/socket`; rooms `conv:<id>`, `user:<id>`; auth via tokenGuard):
  - Clients send: `chat:active|join|message|typing|read|reaction|leave`.
  - The server emits: `chat:message|notification|typing|read|reaction|pin|presence|presence:sync|conversation-added|updated|deleted`, `notifications:new`.
- **Tables:** `conversations`, `conversation_participants`, `messages`, `message_reads`, `message_reactions`, `message_stars`, `chat_reports`, `chat_bans`, `user_blocks`, `media`.
- **Web:**
  - `/chat` list, `/chat/new|group|search|starred`.
  - `/chat/:id` thread (1.4k lines: reply, forward, reactions, pins, stars, bulk delete, voice, attachments via `/media/upload`, typing/read/presence), `/chat/:id/info`.
  - 🟠 Sending needs the socket (no REST fallback).
- **App:**
  - `chat_provider` (1.2k lines) + sqflite cache, optimistic queue with retry, drained on reconnect.
  - Voice via `record` → m4a; image/file pickers; push tap → thread.
- **Admin:** Chat overview, conversations (group management), message search/delete/ban, reports, bans, blocks. Admins only.
- **Social:**
  - `/api/social/*`: search, user, requests CRUD/accept/reject, friends, compare, feed, stats.
  - Blocks `/api/users/:id/block`, `/users/blocked`.
  - Web `/social*`, `/u/:id`; App `screens/social/*`.
- **Open issues:**
  - 🟠 Two block systems (`/users/:id/block` vs `/chat/users/:id/block`).
  - 🟠 Web `/chat/:id/info` has no auth guard.
  - 🟡 Chat socket debug file writes (P1-28).

---

## F11: Notifications
**Owner:** F11. **Order:** API → Admin → Web, App.

- **In-app:**
  - `notificationService.notify(userId, {template…})` renders in the user's language → checks preferences → `notifications` row → socket `notifications:new` → optional push.
  - `/api/notifications` list, unread-count, read, mark-all-read, delete.
  - Web bell + drawer (socket + 30 s poll); App `notifications_screen` + bell.
- **Push (FCM):**
  - `/api/learning/push/register|unregister|status` (`push_tokens`, `push_log`, `firebase-admin`).
  - Web `firebase-messaging-sw.js` + `PushPrompt`; App `firebase_service`, `push_provider`.
- **Email:** `mailService` (SMTP), templates and settings in the DB. Admin Third-party → Email (settings, templates, preview, test, log).
- **Admin push:** broadcast, test, campaigns, settings, log, stats (admins only).
- **Scheduler (in the API process):** streak reminders (15 min), re-engagement (10:00), token cleanup (03:00), purge (daily).
- **Open issues:**
  - 🔴 **App Android Firebase is not configured** (confirmed on `main`: `firebase_options.dart` Android `apiKey`/`appId` = `REPLACE_WHEN_ANDROID`, no `google-services.json`), so there's no push on Android. Needs you: add the Android app in the Firebase console → `flutterfire configure`.
  - 🟠 App: no foreground/background message handling; push is never unregistered on logout.
  - 🟠 Web: `PushProvider` is stubbed ("temporarily disabled"), so the Settings toggle does nothing; the service worker has stale `/app/` paths.
  - 🟠 Web: the "see all" link goes to a missing `/notifications` page.
  - 🟡 The API crashes at boot without the Firebase file (P1-29).

---

## F12: i18n, Content Pages & Design
**Owner:** F12. **Order:** API → Admin → Web, App.

- **Languages and translations:**
  - `GET /api/i18n/languages`, `/i18n/translations/:lang`.
  - Admin `/api/admin/i18n/*` (languages, translations, auto-translate via translate.googleapis.com, stats). Admin Translations page.
  - Web `LocaleContext`: UI language `ar` (default) or `en`; RTL only for `ar`; `x-lang` header.
  - App `LocaleProvider`: server languages, RTL from the language's direction, cached.
- **Content (legal) pages:** `GET /api/legal/pages[/:slug]`; admin `/api/admin/legal` CRUD (markdown). Web `/legal/:slug`; App `legal_screen`.
- **Design tokens:** pine palette + semantic colours shared by Web (`index.css` vars), Admin (`tailwind.config.js`) and App (`tokens.dart`). Fonts: Rubik (Arabic/UI), Nunito (Latin, web/app).
- **Open issues:**
  - 🟠 Web `t()` returns the **key** when a string is missing, so `t(k) || 'fallback'` never falls back and users see raw keys.
  - 🟡 Web RTL only for `ar` (not fa/ur/he/ku).
  - 🟡 Many hardcoded strings.
  - 🟡 51 hardcoded chat greens.

---

## F13: Hear it (real-speech clips)
**Owner:** F13 + Pipeline agent. **Order:** Pipeline/API → Admin → Web, App.

- **How it works:**
  - An admin adds a YouTube link or uploads mp4/webm/mov (usage rights declared) → imports `.srt`/`.vtt` → edits line timings → publishes.
  - Search (`services/clips/text.js`): substring match for CJK/Thai/Lao/Khmer/Myanmar; whole-word match (`Intl.Segmenter`) elsewhere; folds accents, harakat and full-width characters.
  - The player plays exactly the line's start → end.
  - Lessons snapshot a clip into a `clip` exercise (graded as multiple choice).
- **API:**
  - Public `GET /api/clips/search` (60/min/IP), `/clips/segments/:id?context`, `/clips/languages`.
  - Admin `/api/admin/clips/videos*`, `/videos/:id/subtitles`, `/videos/:id/segments`, `/search`, `/coverage`.
- **Tables:** `clip_videos`, `clip_segments` (migration `013`; **make sure it's applied**, see PR #25).
- **Admin:** `/learning/clips` library, `/learning/clips/:id` editor, clip picker in the Studio, coverage in Vocabulary.
- **Web:** `/learn/hear-it` (URL state `?q&lang`), `HearItButton` on vocabulary/review/lesson.
- **App:** `features/hear_it/*`, `/learn/hear-it`, buttons on vocabulary and review (`youtube_player_iframe`, `video_player`).
- **Pipeline:** `clip_*.sh` on the server (**not in git**; see PLAN §5).
- **Open issues:**
  - 🟡 `/clips/coverage` can run up to 200 LIKE scans.
  - ⚠️ YouTube playback is untested here.
  - ⚠️ Pipeline write path unknown.

---

## F14: Daybook Life (productivity side)
**Owner:** F14. **Order:** API → Web, App.

- **Body:** Web/App tab stores water, steps, sleep and meds as `user_settings` keys (`GET|POST /api/settings`, 5 calls per save).
- **Ledger:** 🧩 **not a finance ledger**; it shows learning stats (`GET /api/learning/profile/stats`).
- **Work:** wins (`/api/wins` CRUD) + a "tomorrow priority" setting.
- **Widgets:** installed widgets (`/api/widgets/user/installed`, uninstall). The App marketplace installs from `/api/widgets`; admin submissions `/api/submissions*` (admin only).
- **Tasks:** `/api/tasks` CRUD. 🧩 no UI uses it (the App `TaskProvider` is unused).
- **Daily points:** see F6 (the App `PointProvider` is unused).
- **Open issues:** 🟡 Decide keep, redesign or remove: the names Body/Ledger/Work don't match their content; `user_goals` table unused.

---

## F15: Admin Platform & Ops
**Owner:** F15 (+ **you** for infra). **Order:** API → Admin.

- **Dashboard & analytics:** `/api/admin/dashboard/*`, `/api/admin/learning/analytics/*`, `/api/admin/insights/*` (users, progress, accuracy, enrollments, cohorts), adventure/school analytics. Fact table: `learning_events`.
- **Activity:** `/api/admin/activity`, `/admin-activity` (`activity_logs`).
  - 🟡 No audit log for admin writes; recommend a middleware.
- **Integrations:** `/api/admin/integrations/*` (reCAPTCHA, Google, Apple, SMS + test/log), `/api/admin/email/*`. Admins only.
- **Media & uploads:**
  - `/api/media/upload|list|…` (users; SVG admin-only; voice → m4a via ffmpeg).
  - `/api/admin/upload` (strict whitelist; served at `/api/uploads` with nosniff + sandbox CSP).
  - Admin Media Library.
- **Backups:** `GET /api/admin/backup` (JSON, no hashes); restore disabled (410). Real backups are `mysqldump` (you).
- **Health:** `/health` (🟡 doesn't check the DB), `/api/admin/health`.
- **Migrations:** `npm run migrate` (`schema_migrations`); **`--baseline` fix in PR #25**.
- **Docs:** `docs/` (architecture, api-reference = contract, database, deployment, runbook…); Admin `/docs/*` static pages.
- **Open issues:**
  - 🟡 Admin API base URL is hardcoded (`VITE_API_URL` ignored).
  - 🟡 Admin orphan routes (`/content`, `/analytics`, `/teacher`) and leftover `.bak` / `_legacy` files.
  - 🟡 Web: dead Phaser/three dependencies and leftover backup files.
  - 🟡 App: unused packages, orphan screens, hard-coded hosts outside `AppConfig`.

---

## Cross-cutting: highest-value open work (suggested order)
1. ✅ **Web mock-exam route nesting** (F7): fixed in daybook-web PR #6. Merge it.
2. 🔴 **App Android Firebase config** (F11), then device push tests.
3. 🟠 **PR #25** (migrate `--baseline`) → merge before running migrations on production.
4. 🟠 **Contract clean-up** (PLAN §3): summary, mistakes, side-quests and speaking path pairs; one block API.
5. 🟠 **Daily quest progress writer** (F6) + school streak/league parity (WS1).
6. 🟠 **App store blockers:** iOS Google/Apple sign-in config, APNs production, the book checkout stub (F9/F1).
7. 🟠 **Web gaps:** forgot password, notifications page, side-quest detail, PushProvider, relative `/api` fetches.
8. 🟠 **Admin gaps:** a teacher feature-access editor, nav/route gate keys, impersonation flow, "All books" page, the Gems endpoint.
9. 🟠 **Offline completion sync** in the App (F2).
10. 🟠 **Server-side answer checking** (F2), a design change.
