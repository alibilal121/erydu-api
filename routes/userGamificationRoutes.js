/**
 * userGamificationRoutes.js
 * User-facing gamification. Auth: JWT (regular user).
 */
const express = require('express');
const { getLang } = require('../helpers/i18nContent');
const Economy = require('../services/economy/economyService');
const router = express.Router();
const db = require('../config/database');
const hearts = require('../services/heartsService');
const { getMaxHearts } = require('../utils/gameSettings');
const auth = require('../middleware/auth');

router.use(auth);

const XP_PER_LEVEL = 100;
const GEM_PRICES = {
  streak_freeze: 50,
  heart_refill: 30,
  hint_pack: 20,
};

// ── SUMMARY ────────────────────────────────
router.get('/summary', async (req, res) => {
  try {
    const userId = req.user.userId;

    const [userRows] = await db.query(
      'SELECT gems, streak_freezes FROM users WHERE id = ?',
      [userId]
    );
    const [progressRows] = await db.query(
      'SELECT total_xp, streak, longest_streak, hearts FROM learning_progress WHERE user_id = ?',
      [userId]
    );

    const user = userRows[0] || {};
    const progress = progressRows[0] || {};
    // Live hearts (regen applied) + the admin-configured maximum.
    const heartState = await hearts.getHearts(userId);

    const xp = Number(progress.total_xp) || 0;
    const level = Math.floor(xp / XP_PER_LEVEL) + 1;
    const xpInLevel = xp % XP_PER_LEVEL;

    res.json({
      gems: Number(user.gems) || 0,
      streakFreezes: Number(user.streak_freezes) || 0,
      hearts: heartState.hearts,
      maxHearts: heartState.hearts_max,
      streak: Number(progress.streak) || 0,
      longestStreak: Number(progress.longest_streak) || 0,
      totalXp: xp,
      level,
      xpInLevel,
      xpForLevel: XP_PER_LEVEL,
      xpToNext: XP_PER_LEVEL - xpInLevel,
    });
  } catch (e) {
    console.error('summary error:', e);
    res.status(500).json({ error: e.message });
  }
});

// ── QUESTS ─────────────────────────────────
router.get('/quests', async (req, res) => {
  try {
    const userId = req.user.userId;
    const today = new Date().toISOString().split('T')[0];

    const [quests] = await db.query(
      'SELECT * FROM daily_quests WHERE is_active = 1 ORDER BY order_number'
    );

    const result = [];
    for (const q of quests) {
      const [rows] = await db.query(
        `SELECT current_value, completed, reward_claimed
         FROM quest_progress
         WHERE user_id = ? AND quest_id = ? AND quest_date = ?`,
        [userId, q.id, today]
      );
      const prog = rows[0] || {};
      result.push({
        id: q.id,
        title: (getLang(req) === 'ar' && q.title_ar) || q.title,
        description: (getLang(req) === 'ar' && q.description_ar) || q.description,
        icon: q.icon || '🎯',
        questType: q.quest_type,
        targetValue: q.target_value,
        xpReward: q.xp_reward,
        currentValue: Number(prog.current_value) || 0,
        completed: !!prog.completed,
        rewardClaimed: !!prog.reward_claimed,
      });
    }

    res.json(result);
  } catch (e) {
    console.error('quests error:', e);
    res.status(500).json({ error: e.message });
  }
});

// ── SPEND GEMS ─────────────────────────────
router.post('/gems/spend', async (req, res) => {
  const userId = req.user.userId;
  const { item } = req.body || {};
  const cost = GEM_PRICES[item];

  if (!cost) return res.status(400).json({ error: 'Unknown item' });

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const [rows] = await conn.query(
      'SELECT gems FROM users WHERE id = ? FOR UPDATE',
      [userId]
    );
    const currentGems = Number(rows[0]?.gems) || 0;

    if (currentGems < cost) {
      await conn.rollback();
      return res.status(400).json({
        error: 'not_enough_gems',
        required: cost,
        have: currentGems,
      });
    }

    await Economy.spendGems(userId, cost, 'gamification.purchase', {
      source: 'gamification.purchase', ref_id: item,
    }, conn);

    if (item === 'streak_freeze') {
      await conn.query(
        'UPDATE users SET streak_freezes = streak_freezes + 1 WHERE id = ?',
        [userId]
      );
    } else if (item === 'heart_refill') {
      await conn.query(
        'UPDATE learning_progress SET hearts = ?, hearts_updated_at = NOW() WHERE user_id = ?',
        [await getMaxHearts(), userId]
      );
    }

    await conn.query(
      `INSERT INTO learning_events (user_id, event_type, metadata, created_at)
       VALUES (?, 'gems_spent', ?, NOW())`,
      [userId, JSON.stringify({ item, cost })]
    );

    await conn.commit();
    res.json({ success: true, newBalance: currentGems - cost, item });
  } catch (e) {
    await conn.rollback();
    console.error('spend error:', e);
    res.status(500).json({ error: e.message });
  } finally {
    conn.release();
  }
});

// ── USE STREAK FREEZE ──────────────────────
router.post('/streak/freeze', async (req, res) => {
  try {
    const userId = req.user.userId;

    const [rows] = await db.query(
      'SELECT streak_freezes FROM users WHERE id = ?',
      [userId]
    );
    const freezes = Number(rows[0]?.streak_freezes) || 0;

    if (freezes < 1) return res.status(400).json({ error: 'no_freezes' });

    await db.query(
      'UPDATE users SET streak_freezes = streak_freezes - 1 WHERE id = ?',
      [userId]
    );

    await db.query(
      `INSERT INTO learning_events (user_id, event_type, created_at)
       VALUES (?, 'streak_used', NOW())`,
      [userId]
    );

    res.json({ success: true, freezesLeft: freezes - 1 });
  } catch (e) {
    console.error('freeze error:', e);
    res.status(500).json({ error: e.message });
  }
});

// ═══════════════════════════════════════════════════════
//  STREAK WAGER — bet gems you'll hit today's goal
// ═══════════════════════════════════════════════════════

// GET /gamification/wager/today  — current wager (if any) + today's progress
router.get('/wager/today', async (req, res) => {
  try {
    const userId = req.user.userId;
    const today = new Date().toISOString().slice(0, 10);

    const [wagerRows] = await db.query(
      'SELECT * FROM streak_wagers WHERE user_id = ? AND goal_date = ?',
      [userId, today]
    );

    const [userRows] = await db.query(
      'SELECT gems FROM users WHERE id = ?', [userId]
    );

    // Today's lessons done (from learning_events)
    const [events] = await db.query(
      `SELECT COUNT(*) AS c FROM learning_events
       WHERE user_id = ? AND event_type = 'lesson_complete'
         AND DATE(created_at) = ?`,
      [userId, today]
    );

    const [settings] = await db.query(
      'SELECT min_xp_for_streak FROM streak_settings WHERE id = 1'
    );
    // Daily goal default 1 lesson (can be extended from game_settings later)
    const dailyGoal = 1;

    res.json({
      today,
      gems: userRows[0]?.gems || 0,
      lessonsDone: events[0]?.c || 0,
      dailyGoal,
      wager: wagerRows[0] || null,
      minBet: 20,
      maxBet: 200,
      payoutMultiplier: 2,
    });
  } catch (e) {
    console.error('wager today:', e);
    res.status(500).json({ error: e.message });
  }
});

// POST /gamification/wager/place  — { bet, goalLessons }
router.post('/wager/place', async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const userId = req.user.userId;
    const today = new Date().toISOString().slice(0, 10);
    const bet = Math.max(20, Math.min(200, Number(req.body.bet) || 50));
    const goalLessons = Math.max(1, Math.min(10, Number(req.body.goalLessons) || 1));

    // Existing wager today?
    const [existing] = await conn.query(
      'SELECT id FROM streak_wagers WHERE user_id = ? AND goal_date = ?',
      [userId, today]
    );
    if (existing.length > 0) {
      await conn.rollback();
      return res.status(400).json({ error: 'You already placed a wager today' });
    }

    // Enough gems?
    const [userRows] = await conn.query(
      'SELECT gems FROM users WHERE id = ? FOR UPDATE', [userId]
    );
    const gems = userRows[0]?.gems || 0;
    if (gems < bet) {
      await conn.rollback();
      return res.status(400).json({ error: `Not enough gems. You have ${gems}, need ${bet}.` });
    }

    // Deduct the bet
    await Economy.spendGems(userId, bet, 'gamification.wager.place', {
      source: 'gamification.wager', ref_id: today,
    }, conn);

    // Create wager
    await conn.query(
      `INSERT INTO streak_wagers (user_id, goal_date, goal_lessons, bet_gems)
       VALUES (?, ?, ?, ?)`,
      [userId, today, goalLessons, bet]
    );

    await conn.commit();
    res.json({ success: true, gems: gems - bet, bet, goalLessons });
  } catch (e) {
    await conn.rollback();
    console.error('wager place:', e);
    res.status(500).json({ error: e.message });
  } finally {
    conn.release();
  }
});

// POST /gamification/streak/repair  — buy back lost streak
router.post('/streak/repair', async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const userId = req.user.userId;
    const COST = 100;

    const [progressRows] = await conn.query(
      'SELECT streak, longest_streak, last_activity FROM learning_progress WHERE user_id = ? FOR UPDATE',
      [userId]
    );
    if (progressRows.length === 0) {
      await conn.rollback();
      return res.status(400).json({ error: 'No progress record' });
    }
    const p = progressRows[0];

    if (p.streak > 0) {
      await conn.rollback();
      return res.status(400).json({ error: 'Your streak is already active' });
    }
    if (p.longest_streak === 0) {
      await conn.rollback();
      return res.status(400).json({ error: 'You have no streak to repair' });
    }

    const [userRows] = await conn.query(
      'SELECT gems FROM users WHERE id = ? FOR UPDATE', [userId]
    );
    const gems = userRows[0]?.gems || 0;
    if (gems < COST) {
      await conn.rollback();
      return res.status(400).json({ error: `Need ${COST} gems. You have ${gems}.` });
    }

    // Deduct gems, restore streak
    await Economy.spendGems(userId, COST, 'gamification.streak_repair', {
      source: 'gamification.streak_repair',
    }, conn);
    await conn.query(
      'UPDATE learning_progress SET streak = ?, last_activity = NOW() WHERE user_id = ?',
      [p.longest_streak, userId]
    );

    await conn.commit();
    res.json({ success: true, gems: gems - COST, restoredStreak: p.longest_streak, cost: COST });
  } catch (e) {
    await conn.rollback();
    console.error('streak repair:', e);
    res.status(500).json({ error: e.message });
  } finally {
    conn.release();
  }
});

module.exports = router;
