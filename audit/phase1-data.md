# Phase 1B: database layer audit (erydu-api)

- **Tree audited:** `origin/main` @ `fd5d59f` ("Merge feat/hsk1-pilot"), as a detached worktree at `/tmp/claude-0/wt/p1b`. The worktree was removed afterwards. Nothing in the repo was modified.
- **Pending branch:** `origin/feat/hear-it` (3 commits ahead) adds `migrations/013_hear_it_clips.sql`. It was tested as a separate run.
- **Engine:** local MariaDB 10.11.14 only. `@@time_zone=SYSTEM`, `@@system_time_zone=UTC`, sql_mode `STRICT_TRANS_TABLES,...`. No live DB and no realtime.erydu.com were contacted.
- **Note:** the MariaDB service was **not running** at start (stale pid/socket). It was started with `service mariadb start`.
- **Legend:** "verified" means reproduced on the local DB or with node + mysql2 3.24.4 (the repo's own node_modules). "read" means established by reading the code only.

## 1. Fresh-DB migration test

`CREATE DATABASE launchtest CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`. Each file was applied with `mysql --default-character-set=utf8mb4 launchtest < file`, the way a deployer would. The client stops at the first error in a file.

### Which 001 is meant
- `001_initial_schema.sql` starts with `CREATE DATABASE IF NOT EXISTS daybook_db; USE daybook_db;`. It always writes to a DB called `daybook_db` (the app's old name, "daybook") whatever DB you point it at. `package.json:10` (`npm run migrate`) runs **this** file, and only this file.
- `001_initial_schema_fixed.sql` is otherwise byte-identical, but says `USE eryducom_daily;`. That is the production cPanel DB name pattern (`eryducom_*`), so **`_fixed` is the one meant for production**.
- Run as-is against any other DB name, it fails. Verified: `ERROR 1049 (42000) at line 2: Unknown database 'eryducom_daily'`.
- For the test, `_fixed` was applied with the `USE` line stripped.

### Order chosen
1. `001_fixed` (USE stripped), then `002` … `012` in numeric order.
2. The dated files in date order: `migrations/2026-09-14-feature-access.sql`, `migrations/2026-09-14-school-lesson-completions.sql`, `db/migrations/2026-09-21-content-assignments.sql`. The dated files only need `users`, so running them after the numbered files is safe. `db/migrations/` is a second, separate migrations folder.
3. `seeders/seed_admin_user.sql`.
4. The `seed/**.sql` files (data only).

### Results

| # | File | Result (first error line) |
|---|------|------|
| 1 | 001_initial_schema_fixed.sql (as-is) | ERROR 1049 (42000) at line 2: Unknown database 'eryducom_daily' |
| 1b | 001_initial_schema_fixed.sql (USE removed) | ok. 7 tables: users, widgets, widget_submissions, points_ledger, user_widget_installs, user_settings, activity_logs |
| 2 | 002_add_user_settings.sql | ok (comments only) |
| 3 | 003_add_activity_log.sql | ok (comment only) |
| 4 | 004_hearts_regen.sql | **ERROR 1146 (42S02) at line 8: Table 'launchtest.learning_progress' doesn't exist** |
| 5 | 005_school_curriculum.sql | ok (27 school_* tables) |
| 6 | 006_adventure_game.sql | ok |
| 7 | 007_adventure_books.sql | ok |
| 8 | 008_adventure_gate_game_type.sql | ok |
| 9 | 009_school_track_course.sql | **ERROR 1146 (42S02) at line 8: Table 'launchtest.courses' doesn't exist** |
| 10 | 010_chat_extras.sql | **ERROR 1146 (42S02) at line 11: Table 'launchtest.conversation_participants' doesn't exist**. The file aborts before it creates chat_reports / message_stars. |
| 11 | 011_one_reaction_per_user.sql | **ERROR 1146 (42S02) at line 9: Table 'launchtest.message_reactions' doesn't exist** |
| 12 | 012_vocab_review_schedules.sql | **ERROR 1146 (42S02) at line 24: Table 'launchtest.xp_rules' doesn't exist**. Partial apply: vocab_review_schedules is created, then the xp_rules INSERT fails. |
| d1 | 2026-09-14-feature-access.sql | ok |
| d2 | 2026-09-14-school-lesson-completions.sql | ok |
| d3 | db/migrations/2026-09-21-content-assignments.sql | ok |
| s1 | seeders/seed_admin_user.sql | ok. But its bcrypt hash does **not** match the `admin123` the comment claims. Verified with bcryptjs.compareSync → false. |
| s2 | seed/school/01_core_curriculum.sql | ok |
| s3 | seed/school/02_i18n_seed.sql | ERROR 1146 at line 5: Table 'launchtest.translations' doesn't exist |
| s4 | seed/adventure/01_adventure_i18n.sql | ERROR 1146 at line 2: translations doesn't exist |
| s5 | seed/adventure/02_adventure_more_i18n.sql | ERROR 1146 at line 3: translations doesn't exist |
| s6 | seed/chat/01_chat_social_i18n.sql | ERROR 1146 at line 5: translations doesn't exist |
| **013** (hear-it, separate run) | 013_hear_it_clips.sql in DB `launchtest_hearit` (001f + 005–008 + 013) | ok: clip_videos, clip_segments. No dependency on missing tables. |

- **Result:** `launchtest` holds 51 tables after the run. `db/` contains only `db/migrations/` (one file, applied above).
- **User created:** `'launch'@'localhost'` / `launch` with `ALL ON launchtest.*`. Checked that it can connect.
- **Reconstruction applied:** `/home/user/audit/phase1-reconstructed-schema.sql` was **then applied to launchtest** (section 2). launchtest now has 54 tables plus the widened users table, ready for the auth tests.
- **Leftovers:** test rows were cleaned up. Only the seeded `admin` user (id 1) remains.
- **Extra DB left behind:** `launchtest_hearit` still exists (a scratch DB for 013). Dropping it was blocked by the permission classifier, so drop it manually if you don't want it.
- **MariaDB-only syntax:** 010 and 011 use `ADD COLUMN IF NOT EXISTS` / `DROP INDEX IF EXISTS` / `ADD UNIQUE KEY IF NOT EXISTS`. That syntax is not valid on MySQL (not tested on MySQL locally).
- **Root scripts that change schema at runtime:** `migrate-draft.js`, `migrate-published-version.js` and `migrate-progress.js` ALTER `school_lessons`, adding scheduled_publish_at, content_json_published, published_at, exercise_block_count, has_custom_layout, cta_label_en and an index. Those columns exist only if someone ran these scripts by hand. There is no migration ledger (no schema_migrations table), so nobody can tell which files ran where.

## 2. Schema coverage

- **Method:** scanned every string literal that contains SQL in routes/ services/ models/ controllers/ sockets/ jobs/ middleware/ utils/ helpers/. Captured identifiers after FROM / JOIN / INTO / UPDATE / DELETE FROM / TABLE, excluding the `ON DUPLICATE KEY UPDATE col` false positives.
- **Dynamic names:** the table names built with `${table}` (adminRoutes backup, curriculumService) resolve to tables that already exist.
- **Counts:** the code uses **160 tables**. Migrations (migrations/ + db/migrations/) create **53**, of which 51 exist after the run: chat_reports and message_stars are lost because 010 aborts.
- **6 migration tables are never referenced by code:** school_bundle_items, school_content_versions, school_grade_band_configs, school_item_stats, school_publish_bundles, school_skill_aliases.

### 113 tables used by code but created by no migration
Only **2** of them are created anywhere in the repo, by root one-off scripts:
- `content_pages`: create-content-pages.js:283
- `lesson_block_answers`: create-block-answers.js:6

The other **111** tables exist only in production. That includes core tables: courses, units, lessons, exercises, learning_progress, messages, conversations, orders, translations, xp_rules, and more.

| table | #refs | first ref |
|---|---|---|
| achievements | 11 | routes/learnerInsightsRoutes.js:111 |
| admin_2fa | 11 | middleware/admin.js:14 |
| admin_notifications | 4 | routes/adminNotificationRoutes.js:136 |
| ai_generations | 4 | routes/aiRoutes.js:110 |
| ai_settings | 9 | routes/aiRoutes.js:17 |
| ai_usage_log | 1 | routes/aiLeaseRoutes.js:84 |
| apple_oauth_settings | 2 | services/appleOAuthService.js:29 |
| chat_bans | 6 | services/chatService.js:1044 |
| content_pages | 13 | routes/adminLegalRoutes.js:101 |
| content_tags | 3 | routes/learningMetaRoutes.js:47 |
| conversation_participants | 57 | routes/chatRoutes.js:150 |
| conversations | 23 | routes/adminChatRoutes.js:106 |
| course_access | 8 | routes/paymentRoutes.js:142 |
| course_enrollments | 4 | routes/learnerInsightsRoutes.js:258 |
| courses | 40 | routes/adminGuidebookRoutes.js:118 |
| creator_earnings | 13 | routes/admin/marketplaceAdminRoutes.js:167 |
| creator_profiles | 12 | routes/admin/marketplaceAdminRoutes.js:149 |
| daily_quests | 10 | routes/gamificationRoutes.js:108 |
| email_log | 6 | routes/adminEmailRoutes.js:64 |
| email_settings | 2 | services/emailSettingsService.js:12 |
| email_templates | 6 | services/emailTemplateService.js:195 |
| exercises | 39 | routes/adminLearningRoutes.js:327 |
| friend_requests | 15 | routes/homeSummaryRoutes.js:146 |
| friendships | 13 | routes/chatRoutes.js:62 |
| game_settings | 6 | routes/adminGameSettingsRoutes.js:51 |
| gamification_settings | 2 | routes/adminGamificationConfigRoutes.js:12 |
| google_oauth_settings | 2 | services/googleOAuthService.js:12 |
| guidebooks | 8 | routes/adminGuidebookRoutes.js:105 |
| languages | 6 | routes/adminLanguageRoutes.js:16 |
| leaderboard_config | 5 | routes/gamificationRoutes.js:137 |
| leaderboard_snapshots | 2 | routes/gamificationRoutes.js:211 |
| league_history | 2 | services/leagueService.js:134 |
| learning_events | 42 | routes/adminRoutes.js:315 |
| learning_progress | 64 | routes/adminNotificationRoutes.js:110 |
| legendary_progress | 4 | routes/practiceRoutes.js:189 |
| lesson_attempts | 4 | routes/learningRoutes.js:298 |
| lesson_block_answers | 9 | routes/school/curriculumPublicRoutes.js:175 |
| lessons | 43 | routes/adminLearningRoutes.js:130 |
| marketplace_book_lessons | 30 | routes/admin/marketplaceAdminRoutes.js:26 |
| marketplace_book_progress | 6 | services/marketplaceService.js:436 |
| marketplace_book_units | 11 | routes/admin/marketplaceLessonRoutes.js:104 |
| marketplace_book_views | 10 | services/marketplaceService.js:103 |
| marketplace_books | 67 | routes/admin/marketplaceAdminRoutes.js:103 |
| marketplace_bundle_items | 7 | services/marketplaceService.js:1005 |
| marketplace_bundle_purchases | 3 | services/marketplaceService.js:1047 |
| marketplace_bundles | 11 | services/marketplaceService.js:1026 |
| marketplace_coupon_redemptions | 2 | services/marketplaceService.js:864 |
| marketplace_coupons | 8 | services/marketplaceService.js:802 |
| marketplace_purchases | 12 | routes/admin/marketplaceAdminRoutes.js:257 |
| marketplace_refunds | 2 | routes/admin/marketplaceAdminRoutes.js:229 |
| marketplace_review_votes | 4 | services/marketplaceService.js:319 |
| marketplace_reviews | 9 | services/marketplaceService.js:286 |
| marketplace_settings | 11 | routes/admin/marketplaceAdminRoutes.js:173 |
| marketplace_wishlist | 6 | services/marketplaceService.js:347 |
| match_madness_scores | 6 | routes/learning-aliases.js:277 |
| media | 2 | routes/adminLearningRoutes.js:541 |
| message_reactions | 4 | services/chatService.js:1118 |
| message_reads | 4 | services/chatService.js:157 |
| messages | 32 | routes/chatRoutes.js:434 |
| notification_preferences | 1 | services/notificationService.js:55 |
| notification_settings | 4 | routes/adminNotificationRoutes.js:13 |
| notification_templates | 1 | services/notificationService.js:102 |
| notifications | 6 | routes/userNotificationRoutes.js:23 |
| orders | 26 | routes/admin/marketplaceAdminRoutes.js:242 |
| password_resets | 4 | routes/passwordResetRoutes.js:27 |
| payment_settings | 5 | routes/paymentRoutes.js:58 |
| practice_mistakes | 6 | routes/learningRoutes.js:1044 |
| prerequisites | 3 | routes/learningMetaRoutes.js:100 |
| prompts | 3 | routes/adminRoutes.js:214 |
| push_campaigns | 8 | routes/adminNotificationRoutes.js:198 |
| push_log | 5 | routes/adminNotificationRoutes.js:360 |
| push_tokens | 17 | routes/adminNotificationRoutes.js:351 |
| quest_progress | 9 | routes/gamificationRoutes.js:333 |
| question_bank | 12 | routes/questionBankRoutes.js:126 |
| radio_episodes | 9 | routes/adminRadioRoutes.js:15 |
| radio_lines | 7 | routes/adminRadioRoutes.js:114 |
| recaptcha_settings | 2 | services/recaptchaService.js:11 |
| refunds | 2 | services/paymentService.js:418 |
| roleplay_access_rules | 3 | routes/adminRoleplayRoutes.js:12 |
| roleplay_messages | 5 | routes/roleplayRoutes.js:313 |
| roleplay_scenarios | 9 | routes/adminRoleplayRoutes.js:127 |
| roleplay_sessions | 24 | routes/adminRoleplayRoutes.js:125 |
| roleplay_xp_tiers | 7 | routes/adminRoleplayRoutes.js:113 |
| school_workflow_log | 2 | services/school/workflowService.js:31 |
| side_quest_progress | 4 | routes/learning-aliases.js:290 |
| side_quests | 4 | routes/learningRoutes.js:1095 |
| sms_log | 2 | routes/adminIntegrationRoutes.js:85 |
| sms_otps | 6 | services/smsService.js:150 |
| sms_settings | 2 | services/smsService.js:29 |
| social_activity | 3 | routes/homeSummaryRoutes.js:119 |
| speaking_prompts | 11 | routes/adminSpeakingRoutes.js:20 |
| speaking_submissions | 17 | routes/adminSpeakingRoutes.js:18 |
| stories | 12 | routes/aiRoutes.js:183 |
| story_lines | 11 | routes/aiRoutes.js:192 |
| streak_settings | 4 | routes/gamificationRoutes.js:240 |
| streak_wagers | 6 | routes/learningRoutes.js:574 |
| tags | 4 | routes/learningMetaRoutes.js:15 |
| tasks | 4 | routes/taskRoutes.js:10 |
| teacher_applications | 10 | routes/admin/marketplaceAdminRoutes.js:410 |
| translations | 80 | routes/adminLanguageRoutes.js:102 |
| units | 36 | routes/adminGuidebookRoutes.js:117 |
| user_2fa | 10 | services/user2faService.js:105 |
| user_achievements | 12 | routes/learnerInsightsRoutes.js:110 |
| user_blocks | 17 | routes/adminChatRoutes.js:66 |
| user_courses | 20 | routes/enrollRoutes.js:117 |
| user_daily_goals | 1 | routes/homeSummaryRoutes.js:48 |
| user_leagues | 12 | routes/profileRoutes.js:87 |
| user_quests | 2 | routes/learningRoutes.js:1006 |
| user_radio_progress | 7 | routes/learning-aliases.js:323 |
| user_subscription | 1 | routes/roleplayRoutes.js:55 |
| vocabulary | 17 | routes/aiRoutes.js:136 |
| wins | 4 | routes/winRoutes.js:10 |
| xp_rules | 8 | routes/gamificationRoutes.js:17 |

(the `users` table itself IS created by 001, but ~12 columns the code uses are not — see reconstruction.)

### Auth reconstruction (`/home/user/audit/phase1-reconstructed-schema.sql`)

The file is labelled **RECONSTRUCTED FROM CODE, NOT PRODUCTION**, is idempotent, and was applied twice to launchtest without errors. It touches only what register / login / 2FA / profile need:

- **`users`:** adds avatar, cover_url, phone, phone_verified, content_role, deletion_requested_at, deletion_scheduled_at, last_seen, suspended_at, suspended_reason, google_id and apple_id. Widens the `role` enum with 'teacher'.
- **`recaptcha_settings`:** row id=1, enabled=0. The middleware fails open anyway.
- **`user_2fa`:** required. `controllers/userController.js` login calls `User2FA.status()`, which has no try/catch, so without this table **every login returns 500** (read).
- **`admin_2fa`:** optional; `middleware/admin.js` catches the error.
- **Left out on purpose:** the welcome notification and email tables (notifications, notification_preferences, notification_templates, email_*). They run in a non-blocking `setImmediate` with try/catch.

## 3. Integrity

### FKs to users and their ON DELETE rule (launchtest)
- **CASCADE:** school_attempts, user_adventure_inventory, user_widget_installs, points_ledger, adventure_progress, user_settings, school_review_schedules, school_assessment_attempts, school_student_curriculum, user_adventure_quests, user_avatars, adventure_unlocks, school_mastery_states, school_enrollments.
- **SET NULL:** widget_submissions.submitted_by, activity_logs.user_id.

### `*_id` columns with NO FK
- **User-related:** school_lesson_completions.user_id, vocab_review_schedules.user_id, content_assignments.user_id, content_assignments.assigned_by. By reading 010: chat_reports.reporter_id / reported_user_id / conversation_id, message_stars.user_id / message_id.
- **Content-related:**
  - school_lesson_completions.lesson_id: VARCHAR(50), while school_lessons.id is VARCHAR(36).
  - vocab_review_schedules.course_id / vocab_id
  - content_assignments.content_id (polymorphic)
  - school_classes.teacher_id, school_classes.branch_id
  - school_items.author_id / reviewer_id
  - school_content_versions.author_id
  - school_publish_bundles.grade_id / subject_id / version_id
  - school_attempts.distractor_id / session_id
  - school_skills.merged_into_id
  - school_student_curriculum.branch_id
  - user_avatars.equipped_*_id (5 columns)
  - adventure_locations.reward_item_id, adventure_quests.reward_item_id
  - widget_submissions.widget_id
- **hear-it:** clip_videos.created_by has no FK.

### Delete behaviour
- **Deleting a user** (verified on launchtest): I inserted a user with rows in school_lesson_completions, vocab_review_schedules, content_assignments, user_settings and activity_logs, then ran `DELETE FROM users`. Result:
  - school_lesson_completions, vocab_review_schedules and content_assignments were **orphaned (1 row each remained)**.
  - user_settings rows were cascaded.
  - activity_logs rows had user_id set to NULL.
- **Account purge job:** `services/notificationScheduler.js:194` hard-deletes users with the comment "FKs cascade or set null". It therefore leaves orphans in these tables and, possibly, in any of the 111 production-only tables (unknown).
- **PII kept after purge:** the same job writes the purged user's **email and username** into activity_logs (lines 181–190), so PII survives the deletion.
- **Deleting a school lesson:** school_items.lesson_id is SET NULL. school_lesson_completions keeps orphan rows (no FK).
- **Deleting a course / lesson in the language track:** can't be evaluated. courses, units, lessons and exercises have no DDL in the repo.
- **Deleting a clip video (013):** verified. clip_segments rows cascade (0 left). By its own comment, `saveSegments` keeps lesson exercises on a snapshot of the line, so a deleted video leaves exercises pointing at a youtube_id / media_url that the library no longer lists (read).

### Unique constraints on users
- `users.email` UNIQUE and `users.username` UNIQUE both exist. With utf8mb4_unicode_ci they are case-insensitive. Verified: 'Admin' collides with 'admin', and 'ADMIN@yourdomain.com' collides with the seeded email.
- `UserService.register` checks only email first (services/userService.js:24). A duplicate username, or a race on email, surfaces as a 500 carrying the raw `Duplicate entry 'x' for key 'username'` message (controller returns `err.message`).

### Missing leading index on frequently filtered columns (existing tables)
- **activity_logs.created_at** (and `action`): `adminRoutes.js:144,147` does `ORDER BY created_at DESC LIMIT 100` and `WHERE action=?`. The table is written on every login/register, so these are full scans plus filesort. The user queries (`socialRoutes.js:142`, per user + date) would benefit from (user_id, created_at).
- **users.created_at:** `models/User.js:27` getAll `ORDER BY created_at DESC` (11 filter/order uses on users).
- **school_enrollments.status** (8 uses), **school_schools.status** (5 uses), **widgets.status**, **widget_submissions.status**, **user_adventure_quests.status**.
- **Other unindexed created_at columns:** most school_* and adventure_* tables. They are rarely filtered.
- email, user_id, lesson_id and course_id are indexed wherever they exist in migrated tables, except `vocab_review_schedules.course_id`, which is only the second column of `idx_vrs_user_course_due`. That is fine for its per-user queries.

## 4. Charset / time

### Charset and collation
- **Tables not utf8mb4_unicode_ci:** only `content_assignments`, which is **utf8mb4_general_ci**. Its file says `DEFAULT CHARSET=utf8mb4` with no COLLATE, and the server default is general_ci.
  - Verified: `content_assignments.content_id = school_lessons.id` gives `ERROR 1267 Illegal mix of collations (utf8mb4_unicode_ci,IMPLICIT) and (utf8mb4_general_ci,IMPLICIT)`.
  - Current code compares content_id only with literals (`assignmentService.js:193`), so this is latent.
- **Columns:** the only non-unicode_ci columns are JSON (utf8mb4_bin, expected) and content_assignments. **No latin1 or utf8mb3** anywhere in launchtest.
- **Inherited charset:** 001 (7 tables) and 010 (2 tables) declare **no CHARSET**, so they inherit the database default. On a production DB created as latin1, the users table would be latin1. That can't be checked from here.
- **Round trip (verified):** 'مرحبا 你好 😀' went into widgets.description (TEXT), users.username and activity_logs.details (JSON) through a utf8mb4 client. Selected back byte-identical (HEX `D985D8B1D8ADD8A8D8A720E4BDA0E5A5BD20F09F9880`, 10 chars / 22 bytes). The app pool sets `charset: 'utf8mb4_unicode_ci'`, which is correct.
- **011 comment is right:** the general_ci emoji-equality problem affects message_reactions.emoji, and 011 fixes it with utf8mb4_bin. 013 uses utf8mb4_bin for clip_segments.

### Dates
- **Types in launchtest:** 68 TIMESTAMP, 3 DATETIME (vocab_review_schedules), 1 DATE (points_ledger.date). 013 adds DATETIME for clip_*. So TIMESTAMP and DATETIME are mixed. TIMESTAMP is session-TZ-converted; DATETIME is not.
- **Server-side time in code:** `NOW()` 207×, `CURDATE()` 18×, `UTC_TIMESTAMP` / `CONVERT_TZ` 0×. The code assumes the DB session TZ is the business TZ.
- **Pool settings:** `config/database.js` sets **no `timezone`** (mysql2 default 'local', meaning the Node process TZ) and **no `dateStrings`**.
- **Verified with the repo's mysql2 3.24.4:**
  - `SELECT DATE('2026-09-26 12:00')` gives JS Date `.toISOString().split('T')[0]` = **2026-09-26 with TZ=UTC**, but **2026-09-25 with TZ=Asia/Baghdad**, one day early.
  - A DATETIME 12:00 becomes 09:00Z under Baghdad TZ.
- **Affected code:**
  - **Calendars/heatmaps:** `routes/profileRoutes.js:144`, `routes/learningRoutes.js:908`, `routes/socialRoutes.js:147` do `r.date.toISOString()` on DATE() results.
  - **"Today" in JS UTC:** `learningRoutes.js:572,739`, `userGamificationRoutes.js:68,203`, `gamificationRoutes.js:199`, `winRoutes.js:26`. It is compared with rows written using CURDATE() / NOW() in the DB session TZ.
  - **Result:** correct only when Node TZ = DB TZ = UTC.

## 5. Reserved words

Every candidate word was tested with `SELECT 1 AS <w>` on MariaDB 10.11.

- **Reserved on MariaDB:** lines, order, key, rows, range, desc, asc, keys, index, usage, match, interval, change, check, default, values, offset, limit, over, row_number, recursive and others.
- **Not reserved on MariaDB:** rank, groups, window, lateral, of, system, function, member, empty, cube.

Scan of SQL string literals:

| file:line | usage | MariaDB 10.11 | MySQL 8.0 |
|---|---|---|---|
| routes/learningRoutes.js:803 | `SELECT COUNT(*) + 1 AS rank` | ok (verified) | RANK reserved since 8.0.2 → syntax error (from the MySQL reserved-word list; not run locally) |
| services/chatService.js:977 | `SELECT COUNT(*) AS groups FROM conversations` | ok (verified) | GROUPS reserved since 8.0.2 → syntax error (same caveat) |

- No other unquoted reserved identifier or alias was found.
- `routes/adminRoutes.js:96` (backup restore) builds column lists from `Object.keys()` of the uploaded JSON, unquoted. That is also an injection vector, covered in P1B-2.

## 6. Connection pool (`config/database.js`)

```
charset: 'utf8mb4_unicode_ci', waitForConnections: true, connectionLimit: 20, queueLimit: 0
```

- **queueLimit 0:** the queue is unbounded. Under DB slowness, requests pile up in memory with no back-pressure and no fast failure.
- **connectionLimit 20:** probably fine for one process. On shared cPanel hosting it must stay under `max_user_connections` (value unknown), and the root one-off scripts open their own connections on top.
- **No `connectTimeout`:** mysql2 default is 10 s. **No `timezone`, no `dateStrings`:** see section 4.
- **No `multipleStatements`:** good (default false).
- **Discipline:** all 12 files that call `getConnection()` release the connection in `finally` (checked).
- **Real problem (P1B-2):** `routes/adminRoutes.js:83-102` runs `START TRANSACTION` / `SET FOREIGN_KEY_CHECKS` / `COMMIT` / `ROLLBACK` through **`db.query` on the pool**.
  - Verified with node + mysql2 against launchtest: START TRANSACTION, then a concurrent request, then DELETE, then ROLLBACK left **0 of 3 rows**. The DELETE ran on a different, autocommit connection.
  - Sequentially the pool happened to reuse the same connection, and a concurrent query saw `@@in_transaction=0` on another connection.

## 7. N+1 queries (read/list endpoints)

The scanner found 88 loops containing `await db.query`, 13 of them in GET handlers. Top offenders:

| file:line | endpoint | queries per request |
|---|---|---|
| services/chatService.js:122 (+ ~156) | GET /api/chat/conversations (chatRoutes.js:10) | 1 + **2 per conversation** (participants, then readers) |
| routes/courseTreeRoutes.js:35,41 | GET /:courseId/tree | 2 + units + lessons (one exercises query per lesson) |
| routes/enrollRoutes.js:135 | GET /learn-path | 1 + units |
| services/marketplaceService.js:47 | marketplace catalog (grades → subjects) | 1 + grades, each with 2 correlated subqueries |
| services/marketplaceService.js:123 | getBook (marketplaceRoutes.js:49) | 1 + units |
| routes/userGamificationRoutes.js:75 | GET /quests (user) | 1 + quests |
| routes/gamificationRoutes.js:73 | GET /quests (admin) | 1 + quests |
| routes/learnerInsightsRoutes.js:174 | GET /achievements (admin) | 1 + achievements |
| routes/adminLearningRoutes.js:736,743 / learningToolsRoutes.js:293,296 | course export | 1 + units + lessons |
| services/xpService.js:75 | quest progress on every XP event | up to 4 per active quest (read / insert / read / update), non-atomic |
| feat/hear-it services/clips/clipService.js:218 | POST /api/clips/coverage (unauthenticated, clipRoutes.js:70) | up to **200** (100 words × COUNT plus SELECT with `LIKE '%…%'`, full scans) |

Write-path loops (reorder, import, bulk and duplicate endpoints, mostly admin) are listed by the scanner but are lower priority.

## Findings

| ID | file:line | problem | sev | fix | effort |
|---|---|---|---|---|---|
| P1B-1 | migrations/* (004, 009–012 fail) | 113 tables used by code have no migration (111 have no DDL at all). A fresh deploy or DR restore is impossible, and 5 migrations fail on a fresh DB. | 🔴 | Export production schema (`mysqldump --no-data`) as a 000_baseline, reconcile, add a migration ledger | M |
| P1B-2 | routes/adminRoutes.js:83-102 | Restore "transaction" runs on the pool, so it is not atomic (verified). FK_CHECKS=0 lands on another connection, so `DELETE FROM users` cascades into 14 tables and ROLLBACK does nothing. Column names come from the request body. Teachers can reach it (middleware/admin.js:27). | 🔴 | Use `getConnection()` + beginTransaction on one connection, whitelist columns, restrict to role=admin, or remove the endpoint | S |
| P1B-3 | routes/adminRoutes.js:50-54 | GET /admin/backup dumps `SELECT * FROM users` (password_hash) to any admin-middleware role, including teacher | 🔴 | Admin-only; exclude password_hash | XS |
| P1B-4 | migrations/001_initial_schema_fixed.sql:10 | role ENUM lacks 'teacher', which the code assigns (adminService.js:47, marketplaceAdminRoutes.js:447). Verified: ERROR 1265 in strict mode. | 🟠 | Migration widening the enum (match production) | XS |
| P1B-5 | routes/userRoutes.js:131 | `const [[row]] = await db.query('UPDATE …')` throws TypeError after the UPDATE commits (verified), so POST /users/me/delete returns 500 even though deletion is scheduled | 🟠 | `await db.query(...)` without destructuring | XS |
| P1B-6 | services/notificationScheduler.js:181-194 | Purge relies on FK cascade, but school_lesson_completions, vocab_review_schedules, content_assignments (plus chat_reports, message_stars) have no FK: orphans verified. The purge also logs email and username into activity_logs. | 🟠 | Add FKs ON DELETE CASCADE after an orphan cleanup, or delete explicitly; log only the id | S |
| P1B-7 | config/database.js:4-13; profileRoutes.js:144, learningRoutes.js:908, socialRoutes.js:147 | No timezone or dateStrings. DATE values shift by −1 day when Node TZ is east of UTC (verified). JS-UTC "today" is mixed with CURDATE() / NOW(). | 🟠 | `timezone:'Z'`, `dateStrings:['DATE']`, TZ=UTC for the process and `SET time_zone='+00:00'` | S |
| P1B-8 | package.json:10; migrations/001_*.sql:2-3 | `npm run migrate` runs the wrong 001, which writes to `daybook_db`. `_fixed` hardcodes `USE eryducom_daily`. Two migration folders, no ledger, MariaDB-only `IF EXISTS` syntax. | 🟠 | Delete 001_initial_schema.sql, drop the USE lines, add a runner with a schema_migrations table | S |
| P1B-9 | services/chatService.js:122 | GET /chat/conversations runs 1+2N queries | 🟠 | Batch participants and readers with `IN (?)` and group in JS | S |
| P1B-10 | courseTreeRoutes.js:35-41, enrollRoutes.js:135, marketplaceService.js:47,123, userGamificationRoutes.js:75 | N+1 on list endpoints | 🟡 | One query per level with `IN (?)` | M |
| P1B-11 | (feat/hear-it) services/clips/clipService.js:218 | /clips/coverage runs up to 200 full-scan LIKE queries per unauthenticated call | 🟡 | Cap words (e.g. 20), require auth, or use a single query | S |
| P1B-12 | config/database.js:12 | queueLimit 0 (unbounded) | 🟡 | Set a finite queueLimit (e.g. 100) | XS |
| P1B-13 | db/migrations/2026-09-21-content-assignments.sql; 001, 010 | general_ci vs unicode_ci mix (ERROR 1267 verified). 001 and 010 declare no charset. | 🟡 | Explicit `CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci` | XS |
| P1B-14 | learningRoutes.js:803, chatService.js:977 | Aliases `rank` and `groups` are reserved on MySQL 8 (fine on MariaDB, verified) | 🟡 | Backtick them | XS |
| P1B-15 | activity_logs, users, school_enrollments | Missing indexes: activity_logs(created_at), (action), (user_id, created_at); users(created_at); school_enrollments(status) | 🟡 | Add indexes | XS |
| P1B-16 | services/userService.js:24; models/User.js:5 | A duplicate username, or an email race, returns 500 with the raw "Duplicate entry" text | 🟡 | Catch ER_DUP_ENTRY and return 409 | XS |
| P1B-17 | seeders/seed_admin_user.sql:5 | Seed hash ≠ 'admin123' (verified), so the seeded admin can't log in | 🟢 | Generate the hash in a node seed script | XS |
