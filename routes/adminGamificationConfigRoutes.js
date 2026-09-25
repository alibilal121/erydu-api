const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

router.use(auth, admin);

// ── Get settings ───────────────────────────────────
router.get('/settings', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM gamification_settings WHERE id = 1');
    if (rows.length === 0) return res.json({});
    const s = rows[0];
    let goalOptions = s.daily_goal_options;
    if (typeof goalOptions === 'string') {
      try { goalOptions = JSON.parse(goalOptions); } catch { goalOptions = [5,10,15,20,30]; }
    }
    res.json({
      leagueCohortSize: s.league_cohort_size,
      leaguePromotionCount: s.league_promotion_count,
      leagueDemotionCount: s.league_demotion_count,
      leagueResetDay: s.league_reset_day,
      leagueEnabled: s.league_enabled === 1,
      matchPairsCount: s.match_pairs_count,
      matchTimeLimitSeconds: s.match_time_limit_seconds,
      matchBasePoints: s.match_base_points,
      matchComboBonus: s.match_combo_bonus,
      matchEnabled: s.match_enabled === 1,
      dailyGoalOptions: goalOptions || [5, 10, 15, 20, 30],
      dailyGoalEnabled: s.daily_goal_enabled === 1,
      legendaryXpMultiplier: Number(s.legendary_xp_multiplier) || 4,
      legendaryEnabled: s.legendary_enabled === 1,
      radioEnabled: s.radio_enabled === 1,
      updatedAt: s.updated_at,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Update settings ────────────────────────────────
router.put('/settings', async (req, res) => {
  try {
    const b = req.body;
    const updates = [];
    const params = [];

    const map = {
      leagueCohortSize: 'league_cohort_size',
      leaguePromotionCount: 'league_promotion_count',
      leagueDemotionCount: 'league_demotion_count',
      leagueResetDay: 'league_reset_day',
      matchPairsCount: 'match_pairs_count',
      matchTimeLimitSeconds: 'match_time_limit_seconds',
      matchBasePoints: 'match_base_points',
      matchComboBonus: 'match_combo_bonus',
      legendaryXpMultiplier: 'legendary_xp_multiplier',
    };
    for (const [key, col] of Object.entries(map)) {
      if (b[key] !== undefined && b[key] !== null) {
        updates.push(`${col} = ?`);
        params.push(b[key]);
      }
    }

    const bools = {
      leagueEnabled: 'league_enabled',
      matchEnabled: 'match_enabled',
      dailyGoalEnabled: 'daily_goal_enabled',
      legendaryEnabled: 'legendary_enabled',
      radioEnabled: 'radio_enabled',
    };
    for (const [key, col] of Object.entries(bools)) {
      if (typeof b[key] === 'boolean') {
        updates.push(`${col} = ?`);
        params.push(b[key] ? 1 : 0);
      }
    }

    if (Array.isArray(b.dailyGoalOptions)) {
      updates.push('daily_goal_options = ?');
      params.push(JSON.stringify(b.dailyGoalOptions));
    }

    if (updates.length === 0) return res.json({ success: true, noop: true });

    params.push(req.user.userId);
    await db.query(
      `UPDATE gamification_settings SET ${updates.join(', ')}, updated_by = ?
       WHERE id = 1`,
      params
    );

    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
