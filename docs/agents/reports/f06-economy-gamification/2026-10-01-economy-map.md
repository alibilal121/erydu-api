# F06 Economy Map — 2026-10-01

Issue: #95 (`TASK f06-economy-gamification: list every place XP and gems are granted`)
Snapshot reviewed: `main` at commit `4820c8a645e26cce1bc6a03fcdf348e820325537` (2026-10-01 merge).

## Verification boundary

This is a source-code report only. No reward number was changed, no migration was run, and no live server/database was queried. `xp_rules`, achievement rows, daily-quest rows, side-quest rows, and adventure reward rows are DB-backed, so this report records the code path and its configured/fallback amount rather than claiming a current live value.

The shared economy writer is `services/economy/economyService.js`. Its `awardXP` and `awardGems` methods update the wallet and then insert a typed `points_ledger` row. The ledger writer catches and logs ledger errors instead of failing the wallet update, so "ledger: yes" below means the code calls the shared ledger path, not that a ledger row is guaranteed if the insert fails.

## Grant map

| Source / path | Currency | Amount / formula | Ledger | Idempotent? / duplicate risk | Notes |
|---|---|---|---|---|---|
| `services/economy/economyService.js: awardXP` | XP | Caller supplied, clamped to `>= 0` | Yes, typed `currency=xp` | Caller-dependent | Canonical XP mint. Updates `learning_progress.total_xp`. |
| `services/economy/economyService.js: awardGems` | Gems | Caller supplied, clamped to `>= 0` | Yes, typed `currency=gems` | Caller-dependent | Canonical gem mint. Updates `users.gems`. |
| `routes/learningRoutes.js` lesson finish | XP | `RewardsConfig.get('lesson_complete', lesson.xp_reward || 10)` once per not-already-completed lesson; plus `RewardsConfig.get('unit_complete', 25)` when the unit becomes complete | Yes | Lesson finish guarded by `alreadyDone`; unit bonus guarded by completed-unit membership | Also calls `LeagueService.addXp` for the same XP, but league weekly XP is not another wallet grant. |
| `routes/learningRoutes.js` achievement unlock | XP | `achievements.xp_reward` when criteria qualify | Yes | Intended once: achievements are selected only when absent from `user_achievements` and inserted with `INSERT IGNORE` | Current source does not filter `is_active`, so inactive achievements can qualify if criteria match. |
| `services/xpService.js: awardXP` | XP | First active `xp_rules.xp_value` for the action type | Yes | Caller/action dependent | Also writes a `learning_events` `xp_awarded` record and then updates daily-quest progress. |
| `services/xpService.js: daily quest completion` | XP | `daily_quests.xp_reward` | Yes | Reward has a `reward_claimed` guard | Progress increments are action-driven; `earn_xp` uses `context.xp`. |
| `services/xpService.js: streak bonuses` | XP | Active `xp_rules` for `streak_daily`, plus `streak_week` at 7-day multiples and `streak_month` at 30-day multiples | Yes | **Not proven idempotent in this service**; repeated calls can award again unless the caller guarantees one invocation per qualifying day/milestone | This is a duplicate-risk area to verify before changing reward numbers. |
| `routes/sideQuestRoutes.js` side-quest submit | XP | `round(correctCount / totalCount * side_quest_base)` plus `side_quest_perfect_bonus` on a perfect result; fallbacks are `40` and `20` | Yes | **Not idempotent**: each submit can award XP; progress has no reward-claimed guard | A repeated perfect submission can mint the same reward repeatedly. |
| `services/adventure/adventureService.js` `finishSession` base reward | XP + Gems | Client-supplied `xp` / `gems`, bounded by the adventure finish route (test covers max `50 XP`, `10 gems`) | Yes | **Not inherently idempotent**: each accepted finish can call `grantReward` again | `grantReward` routes both currencies through Economy. |
| `services/adventure/adventureService.js` location unlock reward | XP + Gems | `adventure_locations.reward_xp` / `reward_gems` for a newly unlocked location | Yes | Guarded by `result.just_unlocked`; verify unlock state before relying on exactly-once semantics | Reward values are DB-backed. |
| `services/adventure/adventureService.js` gate reward | XP | Gate `xpAward` value when a gate is passed | Yes | Gate-state dependent; exact once-only guarantee should be verified in gate state handling | Source comment identifies this as the gate XP mint. |
| `services/adventure/questService.js` adventure quest claim | XP + Gems | `adventure_quests.reward_xp` / `reward_gems` | Yes | **Idempotent at claim state**: returns `already_claimed` when status is already `claimed` | Also grants optional inventory item. Auto-claim uses the same claim path. |
| `routes/gamificationRoutes.js` admin gems adjustment | Gems | Difference between requested target and current `users.gems`; positive diff calls `awardGems`, negative diff calls `spendGems` | Yes | Repeating the same target converges to zero diff | The old miswired admin-gems path is now diff-based and ledger-aware. |

## Non-grant economy paths inspected

- `routes/gemStoreRoutes.js` spends gems through `Economy.spendGems`; it does not mint XP or gems.
- `routes/userGamificationRoutes.js` spends gems through `Economy.spendGems` for `streak_freeze`, `heart_refill`, and `hint_pack`; wager placement and streak repair also spend gems through Economy.
- `models/PointsLedger.js` keeps legacy daily Daybook points (`type IS NULL`) separate from typed XP/gem ledger rows. `POST /points/sync` is capped at 10,000 points and upserts the daily points row; it is not an XP/gem mint.
- `routes/matchMadnessRoutes.js` records game scores but does not itself award XP/gems.
- `routes/leagueRoutes.js` reads league standings/history. `LeagueService.addXp` updates weekly league XP and does not write the wallet ledger.
- `routes/rewardsRoutes.js` exposes the active XP-rule map; it does not grant rewards.

## Duplicates / inconsistencies found

1. **Side-quest reward duplication risk:** `POST /side-quests/:id/submit` calculates and awards XP on every submission. There is no `reward_claimed`/first-completion gate in that path.
2. **Streak bonus duplication risk:** `awardStreakBonus` has no persistence guard in the service itself. Exactly-once behavior depends on the caller.
3. **Adventure finish is a client-reported reward input:** the route caps the values, but repeated accepted finishes can still award repeatedly unless the activity state prevents replays.
4. **Multiple XP sources intentionally coexist:** lesson completion, unit completion, achievements, daily quests, streak bonuses, side quests, and adventure all mint through the same Economy writer, but their idempotency rules differ.
5. **Level formula duplication remains:** `learningRoutes.js` and `userGamificationRoutes.js` both use `XP_PER_LEVEL = 100` locally. This changes presentation/level calculation, not the wallet grant itself, but it is a known F6 inconsistency.
6. **Database-backed reward amounts are not safely enumerable from source alone:** the live `xp_rules`, achievement, quest, side-quest, and adventure reward rows were not queried. No claim is made here about their current production values.

## Ledger and balance integrity observations

- The intended single write path is `Economy.awardXP` / `awardGems`; inspected F6 grant paths use it rather than directly incrementing `users.gems` or `learning_progress.total_xp`.
- `Economy._ledger` catches ledger insert failures and only logs a warning. A balance can therefore change even if its ledger insert fails. This is a reliability/integrity finding, not a number recommendation.
- `points_ledger` uses typed rows for economy currencies and `type IS NULL` rows for legacy daily points, so the daily-points sync does not rewrite XP/gem history.

## Owner-decision boundary

No reward amount, XP formula, price, or balance was changed by this report. Any proposed number change must be raised as an `owner-decision` issue before implementation.

## Verification status

- Source files read from `main`: economy writer/config, learning routes, XP service, gamification/reward routes, side quests, adventure reward/quest services, points ledger/controller, league service/routes, and relevant school student service.
- Live database values: **not run**.
- Live server/API calls: **not run**.
- `npm test`: **not run**.
- `node --check`: **not run** (report-only task).
- CI / Review-QA approval: **not run** at report creation time.
