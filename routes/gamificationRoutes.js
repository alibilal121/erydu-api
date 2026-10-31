const express = require('express');
const Economy = require('../services/economy/economyService');
const router = express.Router();
const RewardsConfig = require('../services/economy/rewardsConfig');
const db = require('../config/database');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

router.use(auth, admin);

// ============================================================================
// XP RULES
// ============================================================================

router.get('/xp-rules', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM xp_rules ORDER BY category, label');
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put('/xp-rules/:id', async (req, res) => {
  try {
    const { xp_value, label, description, is_active } = req.body;
    await db.query(
      `UPDATE xp_rules SET
        xp_value = COALESCE(?, xp_value),
        label = COALESCE(?, label),
        description = COALESCE(?, description),
        is_active = COALESCE(?, is_active)
       WHERE id = ?`,
      [xp_value, label, description, is_active, req.params.id]
    );
    const [rows] = await db.query('SELECT * FROM xp_rules WHERE id = ?', [req.params.id]);
    await RewardsConfig.reload();
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/xp-rules', async (req, res) => {
  try {
    const { id, action_type, label, description, xp_value, category } = req.body;
    if (!id || !action_type || !label) return res.status(400).json({ error: 'id, action_type, label required' });
    await db.query(
      `INSERT INTO xp_rules (id, action_type, label, description, xp_value, category, is_active)
       VALUES (?, ?, ?, ?, ?, ?, 1)`,
      [id, action_type, label, description || null, xp_value || 0, category || 'bonus']
    );
    const [rows] = await db.query('SELECT * FROM xp_rules WHERE id = ?', [id]);
    await RewardsConfig.reload();
    res.status(201).json(rows[0]);
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'ID exists' });
    res.status(500).json({ error: e.message });
  }
});

router.delete('/xp-rules/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM xp_rules WHERE id = ?', [req.params.id]);
    await RewardsConfig.reload();
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================================
// DAILY QUESTS
// ============================================================================

router.get('/quests', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM daily_quests ORDER BY order_number');
    for (const q of rows) {
      const [[{ cnt }]] = await db.query(
        `SELECT COUNT(*) AS cnt FROM quest_progress 
         WHERE quest_id = ? AND completed = 1 AND quest_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)`,
        [q.id]
      );
      q.completed_last_30d = cnt;
    }
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/quests', async (req, res) => {
  try {
    const { id, title, description, icon, quest_type, target_value, xp_reward, order_number } = req.body;
    if (!id || !title || !quest_type || !target_value) {
      return res.status(400).json({ error: 'id, title, quest_type, target_value required' });
    }
    await db.query(
      `INSERT INTO daily_quests (id, title, description, icon, quest_type, target_value, xp_reward, order_number)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, title, description || null, icon || '🎯', quest_type, target_value, xp_reward || 20, order_number || 0]
    );
    const [rows] = await db.query('SELECT * FROM daily_quests WHERE id = ?', [id]);
    res.status(201).json(rows[0]);
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'ID exists' });
    res.status(500).json({ error: e.message });
  }
});

router.put('/quests/:id', async (req, res) => {
  try {
    const { title, description, icon, target_value, xp_reward, is_active, order_number } = req.body;
    await db.query(
      `UPDATE daily_quests SET
        title = COALESCE(?, title),
        description = COALESCE(?, description),
        icon = COALESCE(?, icon),
        target_value = COALESCE(?, target_value),
        xp_reward = COALESCE(?, xp_reward),
        is_active = COALESCE(?, is_active),
        order_number = COALESCE(?, order_number)
       WHERE id = ?`,
      [title, description, icon, target_value, xp_reward, is_active, order_number, req.params.id]
    );
    const [rows] = await db.query('SELECT * FROM daily_quests WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/quests/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM daily_quests WHERE id = ?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================================
// LEADERBOARD CONFIG
// ============================================================================

router.get('/leaderboard/config', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM leaderboard_config WHERE id = 1');
    res.json(rows[0] || {});
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put('/leaderboard/config', async (req, res) => {
  try {
    const { is_enabled, period, metric, group_by, cohort_size, show_usernames, show_avatars, reset_day } = req.body;
    await db.query(
      `UPDATE leaderboard_config SET
        is_enabled = COALESCE(?, is_enabled),
        period = COALESCE(?, period),
        metric = COALESCE(?, metric),
        group_by = COALESCE(?, group_by),
        cohort_size = COALESCE(?, cohort_size),
        show_usernames = COALESCE(?, show_usernames),
        show_avatars = COALESCE(?, show_avatars),
        reset_day = COALESCE(?, reset_day)
       WHERE id = 1`,
      [is_enabled, period, metric, group_by, cohort_size, show_usernames, show_avatars, reset_day]
    );
    const [rows] = await db.query('SELECT * FROM leaderboard_config WHERE id = 1');
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Preview leaderboard
router.get('/leaderboard/preview', async (req, res) => {
  try {
    const [config] = await db.query('SELECT * FROM leaderboard_config WHERE id = 1');
    const cfg = config[0];

    let dateFilter = '';
    if (cfg.period === 'weekly') dateFilter = 'AND le.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)';
    else if (cfg.period === 'monthly') dateFilter = 'AND le.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)';

    let metricField = 'total_xp';
    if (cfg.metric === 'lessons') metricField = 'lessons_completed';
    else if (cfg.metric === 'streak') metricField = 'streak';

    const [rows] = await db.query(`
      SELECT 
        u.id, u.username,
        COALESCE(lp.total_xp, 0) AS total_xp,
        COALESCE(lp.streak, 0) AS streak,
        JSON_LENGTH(lp.completed_lessons) AS lessons_completed
      FROM users u
      LEFT JOIN learning_progress lp ON lp.user_id = u.id
      ORDER BY ${metricField} DESC
      LIMIT ?
    `, [cfg.cohort_size || 30]);

    res.json({ config: cfg, entries: rows });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Snapshot current leaderboard
router.post('/leaderboard/snapshot', async (req, res) => {
  try {
    const [config] = await db.query('SELECT * FROM leaderboard_config WHERE id = 1');
    const cfg = config[0];

    const periodKey = `${cfg.period}_${new Date().toISOString().split('T')[0]}`;

    const [users] = await db.query(`
      SELECT u.id, COALESCE(lp.total_xp, 0) AS score
      FROM users u
      LEFT JOIN learning_progress lp ON lp.user_id = u.id
      ORDER BY score DESC
      LIMIT 100
    `);

    for (let i = 0; i < users.length; i++) {
      await db.query(
        `INSERT INTO leaderboard_snapshots (period_key, user_id, rank_position, score)
         VALUES (?, ?, ?, ?)`,
        [periodKey, users[i].id, i + 1, users[i].score]
      );
    }

    res.json({ message: 'Snapshot saved', period_key: periodKey, count: users.length });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/leaderboard/snapshots', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT period_key, COUNT(*) AS entries, MAX(snapshot_at) AS last_at
      FROM leaderboard_snapshots
      GROUP BY period_key
      ORDER BY last_at DESC
      LIMIT 20
    `);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================================
// STREAK SETTINGS
// ============================================================================

router.get('/streak-settings', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM streak_settings WHERE id = 1');
    res.json(rows[0] || {});
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put('/streak-settings', async (req, res) => {
  try {
    const { min_xp_for_streak, allow_freeze, freeze_max, freeze_cost_gems, reminder_hour } = req.body;
    await db.query(
      `UPDATE streak_settings SET
        min_xp_for_streak = COALESCE(?, min_xp_for_streak),
        allow_freeze = COALESCE(?, allow_freeze),
        freeze_max = COALESCE(?, freeze_max),
        freeze_cost_gems = COALESCE(?, freeze_cost_gems),
        reminder_hour = COALESCE(?, reminder_hour)
       WHERE id = 1`,
      [min_xp_for_streak, allow_freeze, freeze_max, freeze_cost_gems, reminder_hour]
    );
    const [rows] = await db.query('SELECT * FROM streak_settings WHERE id = 1');
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Adjust a user's streak manually
router.post('/streak/adjust', async (req, res) => {
  try {
    const { user_id, streak, gems } = req.body;
    if (!user_id) return res.status(400).json({ error: 'user_id required' });

    if (streak !== undefined) {
      // Read old value to detect milestone crossing
      const [oldRows] = await db.query(
        'SELECT streak FROM learning_progress WHERE user_id = ?',
        [user_id]
      );
      const oldStreak = Number(oldRows[0]?.streak) || 0;

      await db.query('UPDATE learning_progress SET streak = ? WHERE user_id = ?', [streak, user_id]);

      // Fire streak-milestone notification on crossing a milestone
      const MILESTONES = [7, 30, 100, 365];
      const hit = MILESTONES.find(m => oldStreak < m && streak >= m);
      if (hit) {
        setImmediate(async () => {
          const { notify } = require('../services/notificationService');
          try {
            await notify(user_id, {
              type: 'streak_milestone',
              category: 'learning',
              templateKey: 'streak_milestone',
              data: { days: hit },
            });
          } catch (e) {
            console.error('notify streak_milestone:', e.message);
          }
        });
      }
    }
    if (gems !== undefined) {
      // Admin set — convert to diff-based award/spend so ledger stays accurate.
      const [[before]] = await db.query(
        'SELECT COALESCE(gems, 0) AS gems FROM users WHERE id = ?',
        [user_id]
      );
      const diff = Number(gems) - Number(before.gems);
      if (diff > 0) {
        await Economy.awardGems(user_id, diff, 'admin.gems.set', {
          source: 'admin.gamification', ref_id: String(user_id),
        });
      } else if (diff < 0) {
        await Economy.spendGems(user_id, -diff, 'admin.gems.set', {
          source: 'admin.gamification', ref_id: String(user_id),
        });
      }
    }
    res.json({ message: 'Adjusted' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================================
// OVERVIEW STATS
// ============================================================================

router.get('/overview', async (req, res) => {
  try {
    const [[{ total_xp_awarded }]] = await db.query(
      `SELECT COALESCE(SUM(JSON_EXTRACT(metadata, '$.xp')), 0) AS total_xp_awarded 
       FROM learning_events WHERE event_type = 'xp_awarded'`
    );
    const [[{ quests_completed }]] = await db.query(
      `SELECT COUNT(*) AS quests_completed FROM learning_events WHERE event_type = 'quest_complete'`
    );
    const [[{ quests_today }]] = await db.query(
      `SELECT COUNT(*) AS quests_today FROM quest_progress 
       WHERE quest_date = CURDATE() AND completed = 1`
    );
    const [[{ active_streaks }]] = await db.query(
      `SELECT COUNT(*) AS active_streaks FROM learning_progress WHERE streak >= 3`
    );
    const [[{ freeze_uses }]] = await db.query(
      `SELECT COUNT(*) AS freeze_uses FROM learning_events WHERE event_type = 'streak_used'`
    );

    res.json({
      total_xp_awarded,
      quests_completed,
      quests_today,
      active_streaks,
      freeze_uses,
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
