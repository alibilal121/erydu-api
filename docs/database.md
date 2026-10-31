# Database

- **Engine:** MariaDB 10.11 (production). All 173 tables are InnoDB and utf8mb4 (mostly `utf8mb4_unicode_ci`; search/JSON columns use `utf8mb4_bin`).
- **Schema source of truth:** `migrations/000_baseline_schema.sql`, the production export of 2026-09-26 (same as `docs/database-schema.sql`).
- **Changes:** new files in `migrations/`, applied with `npm run migrate` and tracked in `schema_migrations` *(PR fix/db-baseline-migrations)*. Old files are in `migrations/legacy/` for history only.

## Table groups (173)
| Group | Tables | Main ones |
|---|---|---|
| Users & auth | ~20 | users, user_2fa, admin_2fa, password_resets, user_settings, user_blocks, friendships, sms_* |
| Language learning | ~25 | courses, units, lessons, exercises, learning_progress, lesson_attempts, practice_mistakes, vocab*, vocab_review_schedules, stories, speaking_*, roleplay_*, radio_* |
| School curriculum | 35 | school_stages … school_lessons, school_items, school_assessments/attempts, school_mastery_states, school_review_schedules |
| Economy & gamification | ~15 | points_ledger (shared ledger: typed rows = XP/gems, type NULL = daily points), daily_quests, quest_progress, achievements, leaderboard_*, streak_* |
| Adventure | 7 | adventure_locations, adventure_quests, adventure_progress, avatar_* |
| Chat | ~8 | conversations, conversation_participants, messages, message_reads, message_reactions, message_stars, chat_reports |
| Marketplace & payments | ~20 | marketplace_* (books, lessons, purchases, reviews, coupons, bundles, refunds), creator_*, orders, payment_* |
| Notifications & comms | ~8 | notifications, notification_preferences, push_*, email_*, notification_templates |
| Admin & config | ~10 | activity_logs, admin_*, translations, languages, recaptcha_settings, integration settings |

## Rules for new migrations
- Name `YYYY-MM-DD-short-name.sql`. Never edit a file that has already run; fix forward with a new one.
- Declare `ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci` on new tables (mixed collations break joins).
- Add a foreign key to `users(id) ON DELETE CASCADE` for per-user tables. If you can't, add the table to the purge list in `services/notificationScheduler.js`.
- Backtick names that are reserved in MySQL 8 (`rank`, `groups`, `lines` …).
- Store times in UTC. The pool's timezone setting is pending (audit finding P1-18).
