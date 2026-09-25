const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

router.use(auth, admin);

// ── Access rules: get + update ─────────────────────
router.get('/access-rules', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM roleplay_access_rules WHERE id = 1');
    res.json(rows[0] || {});
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.put('/access-rules', async (req, res) => {
  try {
    const {
      enabled,
      require_subscription,
      min_total_xp,
      min_streak,
      daily_session_limit,
      unlock_message,
      subscribe_message,
    } = req.body;

    await db.query(
      `UPDATE roleplay_access_rules SET
        enabled = COALESCE(?, enabled),
        require_subscription = COALESCE(?, require_subscription),
        min_total_xp = COALESCE(?, min_total_xp),
        min_streak = COALESCE(?, min_streak),
        daily_session_limit = COALESCE(?, daily_session_limit),
        unlock_message = COALESCE(?, unlock_message),
        subscribe_message = COALESCE(?, subscribe_message),
        updated_by = ?
       WHERE id = 1`,
      [
        enabled,
        require_subscription,
        min_total_xp,
        min_streak,
        daily_session_limit,
        unlock_message,
        subscribe_message,
        req.user.userId,
      ]
    );

    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── XP tiers: list / create / update / delete ──────
router.get('/xp-tiers', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM roleplay_xp_tiers ORDER BY order_number ASC'
    );
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/xp-tiers', async (req, res) => {
  try {
    const { tier_name, min_messages, xp_reward, icon, description, order_number } = req.body;
    if (!tier_name || min_messages == null || xp_reward == null) {
      return res.status(400).json({ error: 'tier_name, min_messages, xp_reward required' });
    }
    const [result] = await db.query(
      `INSERT INTO roleplay_xp_tiers
       (tier_name, min_messages, xp_reward, icon, description, order_number)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [tier_name, min_messages, xp_reward, icon || '⭐', description || null, order_number || 0]
    );
    res.status(201).json({ success: true, id: result.insertId });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.put('/xp-tiers/:id', async (req, res) => {
  try {
    const { tier_name, min_messages, xp_reward, icon, description, order_number, is_active } = req.body;
    await db.query(
      `UPDATE roleplay_xp_tiers SET
        tier_name = COALESCE(?, tier_name),
        min_messages = COALESCE(?, min_messages),
        xp_reward = COALESCE(?, xp_reward),
        icon = COALESCE(?, icon),
        description = COALESCE(?, description),
        order_number = COALESCE(?, order_number),
        is_active = COALESCE(?, is_active)
       WHERE id = ?`,
      [tier_name, min_messages, xp_reward, icon, description, order_number, is_active, req.params.id]
    );
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.delete('/xp-tiers/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM roleplay_xp_tiers WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Scenarios: quick list for admin editing reference ─
router.get('/scenarios', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT rs.*, c.name AS course_name,
              (SELECT COUNT(*) FROM roleplay_sessions WHERE scenario_id = rs.id) AS total_sessions,
              (SELECT COUNT(*) FROM roleplay_sessions WHERE scenario_id = rs.id AND completed = TRUE) AS completed_sessions
       FROM roleplay_scenarios rs
       LEFT JOIN courses c ON c.id = rs.course_id
       ORDER BY rs.course_id ASC, rs.order_number ASC`
    );
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Stats: roleplay usage ──────────────────────────
router.get('/stats', async (req, res) => {
  try {
    const [[{ total_sessions }]] = await db.query(
      'SELECT COUNT(*) AS total_sessions FROM roleplay_sessions'
    );
    const [[{ completed_sessions }]] = await db.query(
      'SELECT COUNT(*) AS completed_sessions FROM roleplay_sessions WHERE completed = TRUE'
    );
    const [[{ unique_users }]] = await db.query(
      'SELECT COUNT(DISTINCT user_id) AS unique_users FROM roleplay_sessions'
    );
    const [[{ total_xp }]] = await db.query(
      'SELECT COALESCE(SUM(xp_earned), 0) AS total_xp FROM roleplay_sessions'
    );
    const [[{ sessions_today }]] = await db.query(
      'SELECT COUNT(*) AS sessions_today FROM roleplay_sessions WHERE DATE(created_at) = CURDATE()'
    );

    res.json({
      totalSessions: Number(total_sessions) || 0,
      completedSessions: Number(completed_sessions) || 0,
      uniqueUsers: Number(unique_users) || 0,
      totalXpAwarded: Number(total_xp) || 0,
      sessionsToday: Number(sessions_today) || 0,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
