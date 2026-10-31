const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');

router.use(auth);

// ═══════════════════════════════════════════════════════
// SEARCH USERS
// ═══════════════════════════════════════════════════════
router.get('/search', async (req, res) => {
  try {
    const userId = req.user.userId;
    const q = (req.query.q || '').trim();
    if (q.length < 2) return res.json([]);

    const [rows] = await db.query(
      `SELECT u.id, u.username,
              COALESCE(lp.total_xp, 0) AS total_xp,
              COALESCE(lp.streak, 0) AS streak,
              EXISTS(
                SELECT 1 FROM friendships f
                WHERE (f.user_a_id = ? AND f.user_b_id = u.id)
                   OR (f.user_b_id = ? AND f.user_a_id = u.id)
              ) AS is_friend,
              (SELECT status FROM friend_requests fr
                WHERE fr.from_user_id = ? AND fr.to_user_id = u.id
                  AND fr.status = 'pending' LIMIT 1) AS outgoing_status
       FROM users u
       LEFT JOIN learning_progress lp ON lp.user_id = u.id
       LEFT JOIN user_settings us_show
         ON us_show.user_id = u.id AND us_show.setting_key = 'privacy_show_in_search'
       LEFT JOIN user_settings us_search
         ON us_search.user_id = u.id AND us_search.setting_key = 'privacy_who_can_search'
       WHERE u.username LIKE ? AND u.id != ?
         AND (us_show.setting_value IS NULL OR us_show.setting_value != 'false')
         AND (
           us_search.setting_value IS NULL
           OR us_search.setting_value = '"everyone"'
           OR (us_search.setting_value = '"friends"' AND EXISTS(
             SELECT 1 FROM friendships f2
             WHERE (f2.user_a_id = ? AND f2.user_b_id = u.id)
                OR (f2.user_b_id = ? AND f2.user_a_id = u.id)
           ))
         )
       ORDER BY total_xp DESC
       LIMIT 20`,
      [userId, userId, userId, `%${q}%`, userId, userId, userId]
    );

    res.json(rows.map(r => ({
      id: r.id,
      username: r.username,
      totalXp: r.total_xp,
      streak: r.streak,
      isFriend: r.is_friend === 1,
      alreadyRequested: r.outgoing_status === 'pending',
    })));
  } catch (e) {
    console.error('search:', e);
    res.status(500).json({ error: e.message });
  }
});

// ═══════════════════════════════════════════════════════
// PUBLIC PROFILE CARD (rich)
// ═══════════════════════════════════════════════════════
router.get("/user/:id", async (req, res) => {
  try {
    const meId = req.user.userId;
    const otherId = parseInt(req.params.id, 10);
    if (!Number.isFinite(otherId) || otherId <= 0) return res.status(400).json({ error: "Invalid user id" });
    const safeQ = async (sql, params) => { try { const [r] = await db.query(sql, params); return r; } catch (e) { console.error("profile sub:", e.message); return []; } };
    const userRows = await safeQ(
      `SELECT u.id, u.username, u.avatar, u.cover_url, u.created_at, u.gems,
              COALESCE(lp.total_xp, 0) AS total_xp,
              COALESCE(lp.streak, 0) AS streak,
              COALESCE(lp.longest_streak, 0) AS longest_streak,
              lp.completed_lessons, lp.completed_units
       FROM users u LEFT JOIN learning_progress lp ON lp.user_id = u.id
       WHERE u.id = ? LIMIT 1`,
      [otherId]
    );
    if (!userRows || userRows.length === 0) return res.status(404).json({ error: "User not found" });
    const u = userRows[0];
    const arrLen = (v) => { if (Array.isArray(v)) return v.length; if (typeof v === "string") { try { const p = JSON.parse(v); return Array.isArray(p) ? p.length : 0; } catch { return 0; } } return 0; };
    const [friendRows, reqRows, blockRows] = await Promise.all([
      safeQ(`SELECT 1 FROM friendships WHERE (user_a_id=? AND user_b_id=?) OR (user_a_id=? AND user_b_id=?)`, [meId, otherId, otherId, meId]),
      safeQ(`SELECT 1 FROM friend_requests WHERE from_user_id=? AND to_user_id=? AND status="pending" LIMIT 1`, [meId, otherId]),
      safeQ(`SELECT 1 FROM user_blocks WHERE blocker_id=? AND blocked_id=? LIMIT 1`, [meId, otherId]),
    ]);
    // ── Privacy: hide stats based on target's setting ──
    const isSelf = meId === otherId;
    const isFriend = friendRows.length > 0;
    let statsVisible = isSelf;
    if (!isSelf) {
      const visRows = await safeQ(
        `SELECT setting_value FROM user_settings WHERE user_id = ? AND setting_key = 'privacy_who_can_see_stats' LIMIT 1`,
        [otherId]
      );
      const raw = visRows && visRows[0] ? visRows[0].setting_value : null;
      let who = 'everyone';
      if (raw) {
        try { who = JSON.parse(raw); } catch { who = String(raw).replace(/^"|"$/g, ''); }
      }
      if (who === 'everyone') statsVisible = true;
      else if (who === 'friends') statsVisible = isFriend;
      else statsVisible = false;
    }

    // ── Privacy: can current user message the target? ──
    let canMessage = false;
    if (!isSelf) {
      // Did either side block the other? Blocking is mutual for messaging.
      const theyBlockedMe = await safeQ(
        `SELECT 1 FROM user_blocks WHERE blocker_id=? AND blocked_id=? LIMIT 1`,
        [otherId, meId]
      );
      const blockedEitherWay = blockRows.length > 0 || theyBlockedMe.length > 0;

      if (blockedEitherWay) {
        canMessage = false;
      } else {
        const msgRows = await safeQ(
          `SELECT setting_value FROM user_settings WHERE user_id=? AND setting_key='privacy_who_can_message' LIMIT 1`,
          [otherId]
        );
        const rawMsg = msgRows && msgRows[0] ? msgRows[0].setting_value : null;
        let who = 'everyone';
        if (rawMsg) {
          try { who = JSON.parse(rawMsg); } catch { who = String(rawMsg).replace(/^"|"$/g, ''); }
        }
        if (who === 'everyone') canMessage = true;
        else if (who === 'friends') canMessage = isFriend;
        else canMessage = false;
      }
    }

    const [achCountRows, recentAchRows, activeDaysRows, lastActiveRows, calRows] = await Promise.all([
      safeQ(`SELECT COUNT(*) AS c FROM user_achievements WHERE user_id=?`, [otherId]),
      safeQ(`SELECT ua.achievement_id, ua.unlocked_at, a.name, a.description, a.icon, a.xp_reward FROM user_achievements ua LEFT JOIN achievements a ON a.id = ua.achievement_id WHERE ua.user_id=? ORDER BY ua.unlocked_at DESC LIMIT 8`, [otherId]),
      safeQ(`SELECT COUNT(DISTINCT DATE(created_at)) AS c FROM activity_logs WHERE user_id=?`, [otherId]),
      safeQ(`SELECT MAX(created_at) AS last_at FROM activity_logs WHERE user_id=?`, [otherId]),
      safeQ(`SELECT DATE(created_at) AS date, COUNT(*) AS events FROM activity_logs WHERE user_id=? AND created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY) GROUP BY DATE(created_at) ORDER BY date ASC`, [otherId]),
    ]);
    const byDate = new Map(calRows.map(r => {
      const k = (r.date instanceof Date ? r.date.toISOString().slice(0,10) : String(r.date)).slice(0,10);
      return [k, Number(r.events) || 0];
    }));
    const streakCalendar = [];
    const today = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(today); d.setDate(today.getDate() - i);
      const k = d.toISOString().slice(0,10);
      streakCalendar.push({ date: k, events: byDate.get(k) || 0, active: (byDate.get(k) || 0) > 0 });
    }
    const [enrollRows, lessonRows, assessRows, masteryRows] = await Promise.all([
      safeQ(`SELECT sc.id, sc.name, sc.grade_id FROM school_enrollments se LEFT JOIN school_classes sc ON sc.id = se.class_id WHERE se.user_id=? AND se.status="active" AND sc.id IS NOT NULL LIMIT 6`, [otherId]),
      safeQ(`SELECT COUNT(*) AS total, SUM(CASE WHEN passed=1 THEN 1 ELSE 0 END) AS passed, AVG(score) AS avg_score FROM school_lesson_completions WHERE user_id=?`, [otherId]),
      safeQ(`SELECT COUNT(*) AS attempts, AVG(score) AS avg_score, MAX(submitted_at) AS last_at FROM school_assessment_attempts WHERE user_id=? AND submitted_at IS NOT NULL`, [otherId]),
      safeQ(`SELECT state, COUNT(*) AS n FROM school_mastery_states WHERE user_id=? GROUP BY state`, [otherId]),
    ]);
    const mastery = { unseen: 0, learning: 0, practiced: 0, mastered: 0, needs_review: 0 };
    for (const r of masteryRows) mastery[r.state] = Number(r.n) || 0;
    const [courseRows, speakRows, rpRows] = await Promise.all([
      safeQ(`SELECT status, COUNT(*) AS n FROM course_enrollments WHERE user_id=? GROUP BY status`, [otherId]),
      safeQ(`SELECT status, COUNT(*) AS n, AVG(score) AS avg_score FROM speaking_submissions WHERE user_id=? GROUP BY status`, [otherId]),
      safeQ(`SELECT COUNT(*) AS total, SUM(CASE WHEN completed=1 THEN 1 ELSE 0 END) AS done, SUM(xp_earned) AS xp FROM roleplay_sessions WHERE user_id=?`, [otherId]),
    ]);
    const courses = { active: 0, completed: 0, paused: 0 };
    for (const r of courseRows) courses[r.status] = Number(r.n) || 0;
    const speak = { pending: 0, graded: 0, avg: null };
    for (const r of speakRows) { speak[r.status] = Number(r.n) || 0; if (r.status === "graded" && r.avg_score != null) speak.avg = Number(r.avg_score); }
    const rp = rpRows[0] || {};
    const L = lessonRows[0] || {};
    const A = assessRows[0] || {};
    res.json({
      id: u.id, username: u.username, avatar: u.avatar, coverUrl: u.cover_url,
      memberSince: u.created_at,
      statsVisible,
      totalXp: statsVisible ? (Number(u.total_xp) || 0) : 0,
      gems: statsVisible ? (Number(u.gems) || 0) : 0,
      streak: statsVisible ? (Number(u.streak) || 0) : 0,
      longestStreak: statsVisible ? (Number(u.longest_streak) || 0) : 0,
      lessonsCompleted: statsVisible ? arrLen(u.completed_lessons) : 0,
      unitsCompleted: statsVisible ? arrLen(u.completed_units) : 0,
      achievementsCount: statsVisible ? (Number((achCountRows[0] || {}).c) || 0) : 0,
      activeDays: statsVisible ? (Number((activeDaysRows[0] || {}).c) || 0) : 0,
      lastActiveAt: statsVisible ? ((lastActiveRows[0] || {}).last_at || null) : null,
      isFriend: isFriend,
      alreadyRequested: reqRows.length > 0,
      isBlocked: blockRows.length > 0,
      isSelf: isSelf,
      canMessage,
      streakCalendar: statsVisible ? streakCalendar : [],
      recentAchievements: statsVisible ? recentAchRows.map(r => ({ id: r.achievement_id, name: r.name || r.achievement_id, description: r.description || "", icon: r.icon || "🏆", xpReward: Number(r.xp_reward) || 0, unlockedAt: r.unlocked_at })) : [],
      school: statsVisible ? {
        activeSubjects: enrollRows.map(r => ({ id: r.id, nameEn: r.name || "", nameAr: r.name || "", iconUrl: null, color: null })),
        lessonsTotal: Number(L.total) || 0,
        lessonsPassed: Number(L.passed) || 0,
        lessonsAvgScore: L.avg_score != null ? Number(L.avg_score) : null,
        assessmentsTaken: Number(A.attempts) || 0,
        assessmentsAvgScore: A.avg_score != null ? Number(A.avg_score) : null,
        lastAssessmentAt: A.last_at || null,
        mastery,
      } : { activeSubjects: [], lessonsTotal: 0, lessonsPassed: 0, lessonsAvgScore: null, assessmentsTaken: 0, assessmentsAvgScore: null, lastAssessmentAt: null, mastery: {} },
      language: statsVisible ? { coursesActive: courses.active, coursesCompleted: courses.completed, coursesPaused: courses.paused } : { coursesActive: 0, coursesCompleted: 0, coursesPaused: 0 },
      activity: statsVisible ? {
        speakingPending: speak.pending,
        speakingGraded: speak.graded,
        speakingAvgScore: speak.avg,
        roleplayTotal: Number(rp.total) || 0,
        roleplayCompleted: Number(rp.done) || 0,
        roleplayXp: Number(rp.xp) || 0,
      } : { speakingPending: 0, speakingGraded: 0, speakingAvgScore: null, roleplayTotal: 0, roleplayCompleted: 0, roleplayXp: 0 },
    });
  } catch (e) {
    console.error("get user profile:", e);
    res.status(500).json({ error: e.message });
  }
});

// ═══════════════════════════════════════════════════════
// SEND A FRIEND REQUEST
// ═══════════════════════════════════════════════════════
router.post('/requests', async (req, res) => {
  try {
    const fromUserId = req.user.userId;
    const { toUserId, message } = req.body;
    if (!toUserId) return res.status(400).json({ error: 'toUserId required' });
    if (toUserId === fromUserId) {
      return res.status(400).json({ error: 'Cannot add yourself' });
    }

    // Check if already friends
    const [existing] = await db.query(
      `SELECT 1 FROM friendships
       WHERE (user_a_id = ? AND user_b_id = ?)
          OR (user_a_id = ? AND user_b_id = ?)`,
      [fromUserId, toUserId, toUserId, fromUserId]
    );
    if (existing.length > 0) {
      return res.status(400).json({ error: 'Already friends' });
    }

    // Check if reverse request exists (they invited us first)
    const [reverse] = await db.query(
      `SELECT id FROM friend_requests
       WHERE from_user_id = ? AND to_user_id = ? AND status = 'pending'`,
      [toUserId, fromUserId]
    );

    if (reverse.length > 0) {
      // Auto-accept — both want it
      await db.query(
        `UPDATE friend_requests SET status = 'accepted', responded_at = NOW()
         WHERE id = ?`,
        [reverse[0].id]
      );
      const [a, b] = fromUserId < toUserId
        ? [fromUserId, toUserId]
        : [toUserId, fromUserId];
      await db.query(
        'INSERT IGNORE INTO friendships (user_a_id, user_b_id) VALUES (?, ?)',
        [a, b]
      );

      // Notify both users (non-blocking)
      setImmediate(async () => {
        const { notify } = require('../services/notificationService');
        try {
          const [r1] = await db.query('SELECT username FROM users WHERE id = ?', [fromUserId]);
          const [r2] = await db.query('SELECT username FROM users WHERE id = ?', [toUserId]);
          const nameFrom = r1[0]?.username || 'Someone';
          const nameTo = r2[0]?.username || 'Someone';
          await notify(toUserId, {
            type: 'friend_accepted',
            category: 'social',
            templateKey: 'friend_accepted',
            data: { name: nameFrom },
          });
          await notify(fromUserId, {
            type: 'friend_accepted',
            category: 'social',
            templateKey: 'friend_accepted',
            data: { name: nameTo },
          });
        } catch (e) {
          console.error('notify auto_accept:', e.message);
        }
      });

      return res.json({ success: true, autoAccepted: true });
    }

    // Insert new request
    await db.query(
      `INSERT INTO friend_requests (from_user_id, to_user_id, message)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE
         status = 'pending',
         message = VALUES(message),
         created_at = NOW(),
         responded_at = NULL`,
      [fromUserId, toUserId, message || null]
    );

    // Notify recipient (non-blocking)
    setImmediate(async () => {
      const { notify } = require('../services/notificationService');
      try {
        const [rows] = await db.query(
          'SELECT username FROM users WHERE id = ?',
          [fromUserId]
        );
        const senderName = rows[0]?.username || 'Someone';
        await notify(toUserId, {
          type: 'friend_request',
          category: 'social',
          templateKey: 'friend_request',
          data: { name: senderName },
        });
      } catch (e) {
        console.error('notify friend_request:', e.message);
      }
    });

    res.json({ success: true });
  } catch (e) {
    console.error('send request:', e);
    res.status(500).json({ error: e.message });
  }
});

// ═══════════════════════════════════════════════════════
// LIST MY FRIEND REQUESTS (incoming + outgoing)
// ═══════════════════════════════════════════════════════
router.get('/requests', async (req, res) => {
  try {
    const userId = req.user.userId;

    // Incoming
    const [incoming] = await db.query(
      `SELECT fr.id, fr.message, fr.created_at,
              u.id AS user_id, u.username,
              COALESCE(lp.total_xp, 0) AS total_xp,
              COALESCE(lp.streak, 0) AS streak
       FROM friend_requests fr
       JOIN users u ON u.id = fr.from_user_id
       LEFT JOIN learning_progress lp ON lp.user_id = u.id
       WHERE fr.to_user_id = ? AND fr.status = 'pending'
       ORDER BY fr.created_at DESC`,
      [userId]
    );

    // Outgoing
    const [outgoing] = await db.query(
      `SELECT fr.id, fr.created_at,
              u.id AS user_id, u.username
       FROM friend_requests fr
       JOIN users u ON u.id = fr.to_user_id
       WHERE fr.from_user_id = ? AND fr.status = 'pending'
       ORDER BY fr.created_at DESC`,
      [userId]
    );

    res.json({
      incoming: incoming.map(r => ({
        id: r.id,
        userId: r.user_id,
        username: r.username,
        message: r.message,
        totalXp: r.total_xp,
        streak: r.streak,
        createdAt: r.created_at,
      })),
      outgoing: outgoing.map(r => ({
        id: r.id,
        userId: r.user_id,
        username: r.username,
        createdAt: r.created_at,
      })),
    });
  } catch (e) {
    console.error('list requests:', e);
    res.status(500).json({ error: e.message });
  }
});

// ═══════════════════════════════════════════════════════
// ACCEPT A FRIEND REQUEST
// ═══════════════════════════════════════════════════════
router.post('/requests/:id/accept', async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const userId = req.user.userId;
    const requestId = req.params.id;

    const [rows] = await conn.query(
      `SELECT * FROM friend_requests
       WHERE id = ? AND to_user_id = ? AND status = 'pending'`,
      [requestId, userId]
    );
    if (rows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Request not found' });
    }
    const req_ = rows[0];

    await conn.query(
      `UPDATE friend_requests SET status = 'accepted', responded_at = NOW()
       WHERE id = ?`,
      [requestId]
    );

    const [a, b] = req_.from_user_id < req_.to_user_id
      ? [req_.from_user_id, req_.to_user_id]
      : [req_.to_user_id, req_.from_user_id];

    await conn.query(
      'INSERT IGNORE INTO friendships (user_a_id, user_b_id) VALUES (?, ?)',
      [a, b]
    );

    await conn.commit();
    res.json({ success: true });

    // Notify the original sender (non-blocking, after commit)
    setImmediate(async () => {
      const { notify } = require('../services/notificationService');
      try {
        const [r] = await db.query('SELECT username FROM users WHERE id = ?', [userId]);
        const accepterName = r[0]?.username || 'Someone';
        await notify(req_.from_user_id, {
          type: 'friend_accepted',
          category: 'social',
          templateKey: 'friend_accepted',
          data: { name: accepterName },
        });
      } catch (e) {
        console.error('notify accepted:', e.message);
      }
    });
  } catch (e) {
    await conn.rollback();
    console.error('accept:', e);
    res.status(500).json({ error: e.message });
  } finally {
    conn.release();
  }
});

// ═══════════════════════════════════════════════════════
// REJECT A FRIEND REQUEST
// ═══════════════════════════════════════════════════════
router.post('/requests/:id/reject', async (req, res) => {
  try {
    const userId = req.user.userId;
    await db.query(
      `UPDATE friend_requests SET status = 'rejected', responded_at = NOW()
       WHERE id = ? AND to_user_id = ? AND status = 'pending'`,
      [req.params.id, userId]
    );
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ═══════════════════════════════════════════════════════
// CANCEL MY OUTGOING REQUEST
// ═══════════════════════════════════════════════════════
router.delete('/requests/:id', async (req, res) => {
  try {
    const userId = req.user.userId;
    await db.query(
      `DELETE FROM friend_requests
       WHERE id = ? AND from_user_id = ? AND status = 'pending'`,
      [req.params.id, userId]
    );
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ═══════════════════════════════════════════════════════
// LIST MY FRIENDS (with stats)
// ═══════════════════════════════════════════════════════
router.get('/friends', async (req, res) => {
  try {
    const userId = req.user.userId;

    const [rows] = await db.query(
      `SELECT u.id, u.username,
              COALESCE(lp.total_xp, 0) AS total_xp,
              COALESCE(lp.streak, 0) AS streak,
              COALESCE(lp.longest_streak, 0) AS longest_streak,
              JSON_LENGTH(lp.completed_lessons) AS lessons_completed,
              (SELECT COUNT(*) FROM user_achievements WHERE user_id = u.id) AS achievements_count,
              f.created_at AS friends_since
       FROM friendships f
       JOIN users u
         ON u.id = CASE
              WHEN f.user_a_id = ? THEN f.user_b_id
              ELSE f.user_a_id
            END
       LEFT JOIN learning_progress lp ON lp.user_id = u.id
       WHERE f.user_a_id = ? OR f.user_b_id = ?
       ORDER BY total_xp DESC`,
      [userId, userId, userId]
    );

    res.json(rows.map(r => ({
      id: r.id,
      username: r.username,
      totalXp: r.total_xp,
      streak: r.streak,
      longestStreak: r.longest_streak,
      lessonsCompleted: r.lessons_completed || 0,
      achievementsCount: r.achievements_count || 0,
      friendsSince: r.friends_since,
    })));
  } catch (e) {
    console.error('friends:', e);
    res.status(500).json({ error: e.message });
  }
});

// ═══════════════════════════════════════════════════════
// REMOVE A FRIEND
// ═══════════════════════════════════════════════════════
router.delete('/friends/:id', async (req, res) => {
  try {
    const userId = req.user.userId;
    const otherId = req.params.id;
    const [a, b] = userId < otherId
      ? [userId, otherId]
      : [otherId, userId];

    await db.query(
      'DELETE FROM friendships WHERE user_a_id = ? AND user_b_id = ?',
      [a, b]
    );
    // Also remove any prior requests so they can re-add later
    await db.query(
      `DELETE FROM friend_requests
       WHERE (from_user_id = ? AND to_user_id = ?)
          OR (from_user_id = ? AND to_user_id = ?)`,
      [userId, otherId, otherId, userId]
    );
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ═══════════════════════════════════════════════════════
// COMPARE STATS WITH A FRIEND
// ═══════════════════════════════════════════════════════
router.get('/compare/:userId', async (req, res) => {
  try {
    const userId = req.user.userId;
    const otherId = req.params.userId;

    // Verify they are friends
    const [check] = await db.query(
      `SELECT 1 FROM friendships
       WHERE (user_a_id = ? AND user_b_id = ?)
          OR (user_a_id = ? AND user_b_id = ?)`,
      [userId, otherId, otherId, userId]
    );
    if (check.length === 0) {
      return res.status(403).json({ error: 'Not friends' });
    }

    const getStats = async (id) => {
      const [rows] = await db.query(
        `SELECT u.username,
                COALESCE(lp.total_xp, 0) AS total_xp,
                COALESCE(lp.streak, 0) AS streak,
                COALESCE(lp.longest_streak, 0) AS longest_streak,
                JSON_LENGTH(lp.completed_lessons) AS lessons_completed,
                JSON_LENGTH(lp.completed_units) AS units_completed,
                (SELECT COUNT(*) FROM user_achievements WHERE user_id = u.id) AS achievements_count,
                (SELECT COUNT(*) FROM speaking_submissions WHERE user_id = u.id AND status = 'graded') AS speaking_count,
                (SELECT COUNT(*) FROM roleplay_sessions WHERE user_id = u.id AND completed = 1) AS roleplay_count
         FROM users u
         LEFT JOIN learning_progress lp ON lp.user_id = u.id
         WHERE u.id = ?`,
        [id]
      );
      return rows[0];
    };

    const [me, them] = await Promise.all([getStats(userId), getStats(otherId)]);

    const format = (s) => ({
      username: s.username,
      totalXp: s.total_xp,
      streak: s.streak,
      longestStreak: s.longest_streak,
      lessonsCompleted: s.lessons_completed || 0,
      unitsCompleted: s.units_completed || 0,
      achievementsCount: s.achievements_count || 0,
      speakingCount: s.speaking_count || 0,
      roleplayCount: s.roleplay_count || 0,
    });

    res.json({ me: format(me), friend: format(them) });
  } catch (e) {
    console.error('compare:', e);
    res.status(500).json({ error: e.message });
  }
});

// ═══════════════════════════════════════════════════════
// ACTIVITY FEED (friends' recent activity)
// ═══════════════════════════════════════════════════════
router.get('/feed', async (req, res) => {
  try {
    const userId = req.user.userId;
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);

    const [rows] = await db.query(
      `SELECT sa.id, sa.activity_type, sa.title, sa.subtitle, sa.icon,
              sa.meta, sa.created_at,
              u.id AS user_id, u.username
       FROM social_activity sa
       JOIN users u ON u.id = sa.user_id
       WHERE sa.visibility = 'public'
          OR (sa.visibility = 'friends' AND sa.user_id IN (
                SELECT CASE
                  WHEN f.user_a_id = ? THEN f.user_b_id
                  ELSE f.user_a_id
                END
                FROM friendships f
                WHERE f.user_a_id = ? OR f.user_b_id = ?
              ))
          OR sa.user_id = ?
       ORDER BY sa.created_at DESC
       LIMIT ?`,
      [userId, userId, userId, userId, limit]
    );

    res.json(rows.map(r => ({
      id: r.id,
      userId: r.user_id,
      username: r.username,
      activityType: r.activity_type,
      title: r.title,
      subtitle: r.subtitle,
      icon: r.icon,
      meta: r.meta,
      createdAt: r.created_at,
    })));
  } catch (e) {
    console.error('feed:', e);
    res.status(500).json({ error: e.message });
  }
});

// ═══════════════════════════════════════════════════════
// RECORD AN ACTIVITY (used internally by other routes)
// ═══════════════════════════════════════════════════════
async function recordActivity(userId, type, title, subtitle, icon, meta) {
  try {
    await db.query(
      `INSERT INTO social_activity
       (user_id, activity_type, title, subtitle, icon, meta, visibility)
       VALUES (?, ?, ?, ?, ?, ?, 'friends')`,
      [userId, type, title, subtitle || null, icon || null, meta ? JSON.stringify(meta) : null]
    );
  } catch (e) {
    console.error('recordActivity:', e);
  }
}

// ═══════════════════════════════════════════════════════
// SOCIAL STATS (my numbers)
// ═══════════════════════════════════════════════════════
router.get('/stats', async (req, res) => {
  try {
    const userId = req.user.userId;

    const [[{ friend_count }]] = await db.query(
      `SELECT COUNT(*) AS friend_count FROM friendships
       WHERE user_a_id = ? OR user_b_id = ?`,
      [userId, userId]
    );
    const [[{ pending_count }]] = await db.query(
      `SELECT COUNT(*) AS pending_count FROM friend_requests
       WHERE to_user_id = ? AND status = 'pending'`,
      [userId]
    );
    const [[{ outgoing_count }]] = await db.query(
      `SELECT COUNT(*) AS outgoing_count FROM friend_requests
       WHERE from_user_id = ? AND status = 'pending'`,
      [userId]
    );

    res.json({
      friends: friend_count,
      incomingRequests: pending_count,
      outgoingRequests: outgoing_count,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
module.exports.recordActivity = recordActivity;
