const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { getHearts } = require('../services/heartsService');
const auth = require('../middleware/auth');
const { localizeRow, getLang } = require('../helpers/i18nContent');

router.use(auth);

// Safe wrapper — returns null on error instead of crashing
async function safe(fn, fallback) {
  try {
    return await fn();
  } catch (err) {
    console.warn('[home-summary] query failed:', err.message);
    return fallback;
  }
}

router.get('/', async (req, res) => {
  const userId = req.user.userId;

  // ── 0. Hearts — same source as /learning/progress/hearts
  const hearts = await safe(() => getHearts(userId), {
    hearts: 5, hearts_max: 5,
    hearts_refill_minutes: 30, hearts_refill_amount: 1,
    hearts_refill_cost_xp: 0, nextRefillAt: null, full: false,
  });

  // ── 1. User progress ──
  const progress = await safe(async () => {
    const [rows] = await db.query(
      `SELECT * FROM learning_progress WHERE user_id = ? LIMIT 1`,
      [userId]
    );
    const r = rows[0] || {};
    return {
      streak: r.streak || 0,
      longestStreak: r.longest_streak || r.longestStreak || 0,
      totalXp: r.total_xp || r.totalXp || 0,
      gems: r.gems || 0,
      ...hearts,
    };
  }, { streak: 0, longestStreak: 0, totalXp: 0, gems: 0, ...hearts });

  // ── 2. Daily goal — try user_daily_goals, fallback to default ──
  const goal = await safe(async () => {
    const [rows] = await db.query(
      `SELECT * FROM user_daily_goals WHERE user_id = ? LIMIT 1`,
      [userId]
    );
    const r = rows[0] || {};
    return {
      targetLessons: r.target_lessons || r.targetLessons || 3,
      targetXp: r.target_xp || r.targetXp || 30,
    };
  }, { targetLessons: 3, targetXp: 30 });

  // ── 3. Today's lessons ──
  const lessonsToday = await safe(async () => {
    const [rows] = await db.query(
      `SELECT COUNT(*) AS c FROM learning_events
       WHERE user_id = ? AND event_type = 'lesson_complete'
         AND DATE(created_at) = CURDATE()`,
      [userId]
    );
    return Number(rows[0]?.c || 0);
  }, 0);

  // ── 4. Continue lesson ──
  const continueLesson = await safe(async () => {
    const [rows] = await db.query(
      `SELECT le.lesson_id, le.created_at,
              l.title AS lesson_title, l.title_ar AS lesson_title_ar, l.unit_id,
              u.title AS unit_title, u.title_ar AS unit_title_ar,
              c.id AS course_id, c.name AS course_name, c.name_ar AS course_name_ar
       FROM learning_events le
       JOIN lessons l ON l.id = le.lesson_id
       JOIN units u ON u.id = l.unit_id
       JOIN courses c ON c.id = u.course_id
       WHERE le.user_id = ?
         AND le.event_type IN ('lesson_start','lesson_complete')
       ORDER BY le.created_at DESC
       LIMIT 1`,
      [userId]
    );
    return rows[0]
      ? localizeRow(rows[0], ['lesson_title', 'unit_title', 'course_name'], getLang(req))
      : null;
  }, null);

  // ── 5. Recent chats ──
  const chats = await safe(async () => {
    const [rows] = await db.query(
      `SELECT
         c.id, c.type, c.title AS conv_title, c.last_message_at, c.last_message_preview,
         (SELECT u2.username FROM conversation_participants p2
            JOIN users u2 ON u2.id = p2.user_id
           WHERE p2.conversation_id = c.id AND p2.user_id != ?
             AND p2.left_at IS NULL LIMIT 1) AS other_username
       FROM conversations c
       JOIN conversation_participants p ON p.conversation_id = c.id AND p.user_id = ?
       WHERE p.left_at IS NULL
       ORDER BY c.last_message_at DESC
       LIMIT 3`,
      [userId, userId]
    );
    return rows.map(c => ({
      id: c.id,
      type: c.type,
      title: c.conv_title || c.other_username || 'Chat',
      lastMessageAt: c.last_message_at,
      lastMessagePreview: c.last_message_preview,
      unreadCount: 0,
    }));
  }, []);

  // ── 6. Activity feed ──
  const feed = await safe(async () => {
    const [rows] = await db.query(
      `SELECT sa.id, sa.activity_type, sa.title, sa.subtitle, sa.icon, sa.created_at,
              u.id AS user_id, u.username
       FROM social_activity sa
       JOIN users u ON u.id = sa.user_id
       WHERE sa.user_id = ?
          OR (sa.visibility = 'friends' AND sa.user_id IN (
                SELECT CASE WHEN f.user_a_id = ? THEN f.user_b_id ELSE f.user_a_id END
                FROM friendships f
                WHERE f.user_a_id = ? OR f.user_b_id = ?
              ))
       ORDER BY sa.created_at DESC
       LIMIT 5`,
      [userId, userId, userId, userId]
    );
    return rows.map(a => ({
      id: a.id,
      userId: a.user_id,
      username: a.username,
      activityType: a.activity_type,
      title: a.title,
      subtitle: a.subtitle,
      icon: a.icon,
      createdAt: a.created_at,
    }));
  }, []);

  // ── 7. Pending friend requests ──
  const pendingRequests = await safe(async () => {
    const [rows] = await db.query(
      `SELECT COUNT(*) AS c FROM friend_requests
       WHERE to_user_id = ? AND status = 'pending'`,
      [userId]
    );
    return Number(rows[0]?.c || 0);
  }, 0);

  // ── 8. Unread chat count ──
  const unreadTotal = await safe(async () => {
    const [rows] = await db.query(
      `SELECT COUNT(*) AS c
       FROM messages m
       JOIN conversation_participants p
         ON p.conversation_id = m.conversation_id AND p.user_id = ?
       WHERE m.deleted_at IS NULL
         AND m.sender_id != ?
         AND p.left_at IS NULL
         AND (p.last_read_message_id IS NULL OR m.id > p.last_read_message_id)`,
      [userId, userId]
    );
    return Number(rows[0]?.c || 0);
  }, 0);

  res.json({
    progress,
    goal: {
      ...goal,
      lessonsToday,
      completed: lessonsToday >= goal.targetLessons,
    },
    continueLesson,
    chats,
    unreadTotal,
    feed,
    pendingRequests,
  });
});

module.exports = router;
