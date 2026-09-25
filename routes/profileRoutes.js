const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const LeagueService = require('../services/leagueService');

router.use(auth);

// ═══════════════════════════════════════════════════════
// FULL PROFILE STATS
// ═══════════════════════════════════════════════════════
router.get('/profile/stats', async (req, res) => {
  try {
    const userId = req.user.userId;

    // User + progress
    const [uRows] = await db.query(
      `SELECT u.username, u.email, u.gems, u.streak_freezes, u.created_at,
              COALESCE(lp.total_xp, 0) AS total_xp,
              COALESCE(lp.streak, 0) AS streak,
              COALESCE(lp.longest_streak, 0) AS longest_streak,
              COALESCE(lp.hearts, 5) AS hearts
       FROM users u
       LEFT JOIN learning_progress lp ON lp.user_id = u.id
       WHERE u.id = ?`,
      [userId]
    );
    if (uRows.length === 0) return res.status(404).json({ error: 'User not found' });
    const u = uRows[0];

    // Lessons completed
    const [lessonRows] = await db.query(
      `SELECT JSON_LENGTH(completed_lessons) AS lessons,
              JSON_LENGTH(completed_units) AS units
       FROM learning_progress WHERE user_id = ?`,
      [userId]
    );
    const lessonsCompleted = Number(lessonRows[0]?.lessons) || 0;
    const unitsCompleted = Number(lessonRows[0]?.units) || 0;

    // Words learned (vocab from active course)
    const [vocabRows] = await db.query(
      `SELECT COUNT(DISTINCT v.id) AS words
       FROM vocabulary v
       WHERE v.course_id IN (
         SELECT course_id FROM user_courses WHERE user_id = ? AND is_active = TRUE
       )`,
      [userId]
    );

    // Achievements
    const [[{ achievements }]] = await db.query(
      'SELECT COUNT(*) AS achievements FROM user_achievements WHERE user_id = ?',
      [userId]
    );

    // Radio episodes completed
    const [[{ radio }]] = await db.query(
      'SELECT COUNT(*) AS radio FROM user_radio_progress WHERE user_id = ? AND completed = TRUE',
      [userId]
    );

    // Legendary lessons
    const [[{ legendary }]] = await db.query(
      'SELECT COUNT(*) AS legendary FROM legendary_progress WHERE user_id = ? AND completed = TRUE',
      [userId]
    );

    // Total XP earned (from events)
    const [[{ lifetime_xp }]] = await db.query(
      `SELECT COALESCE(SUM(JSON_EXTRACT(metadata, '$.xp')), 0) AS lifetime_xp
       FROM learning_events WHERE user_id = ? AND event_type = 'xp_awarded'`,
      [userId]
    );

    // Active days (days with any learning event)
    const [[{ active_days }]] = await db.query(
      `SELECT COUNT(DISTINCT DATE(created_at)) AS active_days
       FROM learning_events WHERE user_id = ?`,
      [userId]
    );

    // League
    let league = null;
    try {
      const [lRows] = await db.query(
        'SELECT league_name, weekly_xp FROM user_leagues WHERE user_id = ?',
        [userId]
      );
      if (lRows.length > 0) league = lRows[0];
    } catch {}

    res.json({
      username: u.username,
      email: u.email,
      gems: u.gems || 0,
      streakFreezes: u.streak_freezes || 0,
      totalXp: u.total_xp,
      lifetimeXp: Number(lifetime_xp) || 0,
      streak: u.streak,
      longestStreak: u.longest_streak,
      hearts: u.hearts,
      lessonsCompleted,
      unitsCompleted,
      wordsLearned: Number(vocabRows[0]?.words) || 0,
      achievementsUnlocked: Number(achievements) || 0,
      radioCompleted: Number(radio) || 0,
      legendaryCompleted: Number(legendary) || 0,
      activeDays: Number(active_days) || 0,
      joinedAt: u.created_at,
      league: league ? {
        name: league.league_name,
        weeklyXp: league.weekly_xp,
      } : null,
    });
  } catch (e) {
    console.error('profile stats:', e);
    res.status(500).json({ error: e.message });
  }
});

// ═══════════════════════════════════════════════════════
// STREAK CALENDAR — last 30 days
// ═══════════════════════════════════════════════════════
router.get('/profile/streak-calendar', async (req, res) => {
  try {
    const userId = req.user.userId;
    const days = Math.min(parseInt(req.query.days) || 30, 365);

    const [rows] = await db.query(
      `SELECT DATE(created_at) AS date, 
              COALESCE(SUM(JSON_EXTRACT(metadata, '$.xp')), 0) AS xp,
              COUNT(*) AS events
       FROM learning_events
       WHERE user_id = ?
         AND created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
       GROUP BY DATE(created_at)
       ORDER BY date ASC`,
      [userId, days]
    );

    const byDate = {};
    for (const r of rows) {
      const d = r.date.toISOString().split('T')[0];
      byDate[d] = {
        xp: Number(r.xp) || 0,
        events: r.events || 0,
      };
    }

    // Build full calendar
    const today = new Date();
    const result = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = d.toISOString().split('T')[0];
      const entry = byDate[key] || { xp: 0, events: 0 };
      result.push({
        date: key,
        xp: entry.xp,
        events: entry.events,
        active: entry.events > 0,
      });
    }

    res.json(result);
  } catch (e) {
    console.error('streak calendar:', e);
    res.status(500).json({ error: e.message });
  }
});

// ═══════════════════════════════════════════════════════
// RECENT ACTIVITY
// ═══════════════════════════════════════════════════════
router.get('/profile/activity', async (req, res) => {
  try {
    const userId = req.user.userId;
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);

    const [rows] = await db.query(
      `SELECT le.*, l.title AS lesson_title
       FROM learning_events le
       LEFT JOIN lessons l ON l.id = le.lesson_id
       WHERE le.user_id = ?
       ORDER BY le.created_at DESC
       LIMIT ?`,
      [userId, limit]
    );

    res.json(rows.map(r => ({
      id: r.id,
      type: r.event_type,
      lessonId: r.lesson_id,
      lessonTitle: r.lesson_title,
      metadata: r.metadata,
      createdAt: r.created_at,
    })));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
