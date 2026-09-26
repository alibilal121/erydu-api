# WS1 — XP, Rewards & Purchase Coherence: Audit + Proposal

**Status:** Audit and proposal only. No code, schema, or data has been changed.
**Audited:** `erydu-api` at `origin/main` `e2e1873`, 2026-09-26. Frontend references are from `daybook-web` `0c04b76` and `daybook-app` `72d4b20`.
**Method:** code reading only. This session's network policy blocks `realtime.erydu.com`, so no live data was checked. Every claim below cites the file and line where it can be verified.

---

## 1. Headline

The brief assumed two parallel economies. **At the wallet level there is already one.** `services/economy/economyService.js` is the single write path for XP (`learning_progress.total_xp`), gems (`users.gems`) and hearts. It writes every change to `points_ledger`. `services/economy/rewardsConfig.js` (`xp_rules` table) is the single source of reward values. Language lessons, school lessons, radio, roleplay, speaking, side quests and adventure all use both.

**The real divergence is everything that happens around the award.** When a school lesson finishes, it awards XP/gems but skips streak, league, achievements, level-up and social side effects that a language lesson finish triggers. The audit also found dead code, two ledger bypasses, and a server-side entitlement gap for paid courses.

## 2. Lesson-completion side effects compared

| Side effect | Language lesson (`routes/learningRoutes.js` ~L430–680) | School lesson (`routes/school/curriculumPublicRoutes.js` ~L396–620) |
|---|---|---|
| XP value | `xp_rules.lesson_complete` (+`unit_complete`), L444/L461 | Per attempt/correct: `school_exercise_attempt`, `_correct`, `school_block_*` (L396–402) |
| Gems | None per lesson (only streak-wager payout) | `floor(correct/3) × school_gems_per_3` (L403) |
| Wallet write | `Economy.awardXP` **inside a transaction** (L514) | `Economy.awardXP/awardGems`, **no transaction**, errors swallowed (L600–615) |
| Streak | Incremented inline (L482–507) | Only touches `last_activity` (L454–469). The comment says a "streak scheduler" handles it, but none exists: `jobs/` only has `school/runNightlyMaintenance.js`. **School-only learners' streaks never grow.** |
| Weekly league XP | `LeagueService.addXp` (L667) | **Not called**, so school XP never counts in leagues |
| Achievements | `checkAchievements` (L223–283) | **Not called** |
| Level-up detect/notify | Yes (`computeLevel`, L620+) | No |
| `learning_events.lesson_complete` | Yes (L637) | Yes, `source:'school'` (L449). Streak wagers count both ✅ |
| Social activity | `socialRecord` | Only `activity_logs` |

## 3. Other findings

1. **`services/xpService.js` is dead code.** Nothing imports it. As a result:
   - `quest_progress` is **never written** anywhere. The daily-quest boards (web `pages/gamification/Quests.jsx`, Flutter `quest_board_screen.dart`, via `userGamificationRoutes.js` L71–80) always show 0 progress, and quest XP is never paid.
   - The `streak_daily`, `streak_week` and `streak_month` XP rules are never awarded.
2. **Ledger bypasses:**
   - `services/heartsService.js` L165: the refill-hearts-with-XP flow runs `UPDATE learning_progress SET total_xp = total_xp - ?` directly. It writes no ledger row.
   - `models/PointsLedger.js` L16 (legacy `POST /points/sync`) inserts `points_ledger` rows with no `currency`, which mixes them into ledger sums.
3. **Level formula is duplicated in 3 places:** `userGamificationRoutes.js` L15/42, `learningRoutes.js` L220 and L984. All use 100 XP/level, so **unifying changes no user-facing numbers.**
4. **Achievements:**
   - `checkAchievements` ignores `achievements.is_active` (an admin-disabled achievement still unlocks) and ignores `criteria_config`.
   - The admin manual grant (`learnerInsightsRoutes.js` L243) pays no `xp_reward`.
5. **Three unrelated entitlement models:**
   - `course_access`: Stripe course purchases (`services/paymentService.js`, `userHasAccess` L448).
   - `marketplace_purchases`: school books. **Enforced server-side** in `services/school/studentService.js` L595–603 ✅
   - `user_subscription`: read only by roleplay gating (`roleplayRoutes.js` L50–62). No shared subscription concept.
6. **⚠ Paid language courses are not enforced server-side.** `enrollRoutes.js` `/enroll` and the lesson/exercise routes in `learningRoutes.js` never check `course_access`. `userHasAccess` is only reachable via `GET /payments/access/:courseId`. Only Flutter calls it (`payment_provider.dart` L42); daybook-web doesn't call it at all. Anyone can enroll in a paid course with a direct API call, and on the web through the UI. **This is a revenue/security bug and should be fixed regardless of the rest of WS1.**

## 4. Proposed target architecture

Keep `Economy` and `RewardsConfig`, which already work. Add two thin services on top:

**`services/progress/completionService.js` → `recordCompletion({ userId, source, refId, courseId, xp, gems, conn })`**
One place that runs every side effect for any "learning unit finished" event, whatever the source:
- the wallet award (Economy)
- a single `updateStreak()` (moved out of learningRoutes)
- the `learning_events` row
- league XP
- `checkAchievements` (fixed to respect `is_active`)
- level-up detection/notify via one shared `services/progress/levels.js`
- daily-quest progress (the useful part of `xpService.js`; the rest is deleted)

Each feature still decides **how much** XP/gems to give through its own `RewardsConfig` rules, so the rules stay layered and there's no duplicated award logic.
Callers: language lesson finish, school lesson finish. Later, optionally, radio, roleplay, speaking, side quests and adventure.

**`services/entitlementService.js` → `hasAccess(userId, { kind: 'course'|'book'|'feature', id })`**
- Wraps `course_access`, `marketplace_purchases` and `user_subscription`.
- Adds a `requireEntitlement` middleware on the language course's unit/lesson/exercise routes when `courses.is_free = 0`, plus a check in `/enroll`.
- Roleplay's subscription check moves onto it.

**Small fixes that go along with it:**
- Hearts refill goes through `Economy.spendXP`.
- The legacy `/points/sync` rows get tagged `currency='legacy_points'`.
- The admin achievement grant pays the reward.

**Schema:** nothing required. Optionally, a one-off migration backfilling `points_ledger.currency` for legacy rows (row count to be confirmed before running).

## 5. Product decisions needed (these change what users see)

1. **Should school lessons count toward streaks, leagues and achievements** like language lessons? Recommended: **yes**. It changes league standings from the rollout week onward, not retroactively.
2. **Should language lessons also award gems** (school does)? Recommended: yes, one shared `lesson_gems` rule, or keep as is. Your call.
3. **Paid-course enforcement:** turning it on locks out anyone currently using a paid course without a `course_access` row. Before enabling, run a read-only count query (§6) to see who's affected. Grandfather them with `access_type='grandfathered'` rows **only after you sign off on the exact rows**.
4. **Daily quests:** revive them via `completionService` (recommended; the UI already exists on both apps), or remove the boards.

## 6. Migration approach
1. Ship `completionService` + `levels.js` with language behavior unchanged (a pure refactor, covered by a before/after response comparison of `/progress/complete`).
2. Switch the school finish to it, gated by decision 1.
3. `entitlementService` + middleware behind a `game_settings` flag defaulting to **off**. Run `SELECT uc.user_id, uc.course_id FROM user_courses uc JOIN courses c ON c.id = uc.course_id LEFT JOIN course_access ca ON ca.user_id = uc.user_id AND ca.course_id = uc.course_id WHERE c.is_free = 0 AND ca.id IS NULL` (read-only), review the result, then turn the flag on.
4. Delete `xpService.js` once quest progress lives in `completionService`.
