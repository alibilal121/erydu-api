const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

router.use(auth, admin);

// ============================================================================
// USERS OVERVIEW
// ============================================================================

// List all users with learning stats
router.get('/users', async (req, res) => {
  try {
    const { search, sort = 'recent', limit = 50, offset = 0 } = req.query;
    let query = `
      SELECT 
        u.id, u.username, u.email, u.role, u.created_at,
        COALESCE(lp.total_xp, 0) AS total_xp,
        COALESCE(lp.streak, 0) AS streak,
        COALESCE(lp.longest_streak, 0) AS longest_streak,
        COALESCE(lp.hearts, 5) AS hearts,
        lp.last_activity,
        lp.course_id AS current_course,
        JSON_LENGTH(lp.completed_lessons) AS lessons_completed,
        (SELECT COUNT(*) FROM learning_events le WHERE le.user_id = u.id AND le.event_type = 'exercise_correct') AS correct_answers,
        (SELECT COUNT(*) FROM learning_events le WHERE le.user_id = u.id AND le.event_type = 'exercise_wrong') AS wrong_answers
      FROM users u
      LEFT JOIN learning_progress lp ON lp.user_id = u.id
      WHERE 1=1
    `;
    const params = [];
    if (search) {
      query += ' AND (u.username LIKE ? OR u.email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    switch (sort) {
      case 'xp':
        query += ' ORDER BY total_xp DESC';
        break;
      case 'streak':
        query += ' ORDER BY streak DESC';
        break;
      case 'lessons':
        query += ' ORDER BY lessons_completed DESC';
        break;
      default:
        query += ' ORDER BY u.created_at DESC';
    }
    query += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// Detailed view of one user's progress
router.get('/users/:id/progress', async (req, res) => {
  try {
    const userId = req.params.id;

    const [userRows] = await db.query(
      'SELECT id, username, email, avatar, role, created_at FROM users WHERE id = ?',
      [userId]
    );
    if (userRows.length === 0) return res.status(404).json({ error: 'User not found' });

    const [progressRows] = await db.query(
      'SELECT * FROM learning_progress WHERE user_id = ?',
      [userId]
    );

    // Course breakdown — completions per course
    const [courseProgress] = await db.query(`
      SELECT 
        c.id, c.name, c.icon, c.language,
        (SELECT COUNT(*) FROM units u 
          JOIN lessons l ON l.unit_id = u.id 
          WHERE u.course_id = c.id) AS total_lessons,
        (SELECT COUNT(*) FROM learning_events le 
          WHERE le.user_id = ? AND le.course_id = c.id AND le.event_type = 'lesson_complete') AS lessons_completed
      FROM courses c
      WHERE EXISTS (
        SELECT 1 FROM learning_events le 
        WHERE le.user_id = ? AND le.course_id = c.id
      )
      ORDER BY lessons_completed DESC
    `, [userId, userId]);

    // Recent activity
    const [recent] = await db.query(`
      SELECT le.*, e.question AS exercise_question, l.title AS lesson_title
      FROM learning_events le
      LEFT JOIN exercises e ON le.exercise_id = e.id
      LEFT JOIN lessons l ON le.lesson_id = l.id
      WHERE le.user_id = ?
      ORDER BY le.created_at DESC
      LIMIT 30
    `, [userId]);

    // Achievements unlocked
    const [achievements] = await db.query(`
      SELECT a.*, ua.unlocked_at
      FROM user_achievements ua
      JOIN achievements a ON a.id = ua.achievement_id
      WHERE ua.user_id = ?
      ORDER BY ua.unlocked_at DESC
    `, [userId]);

    // Speaking submissions
    const [speaking] = await db.query(`
      SELECT * FROM speaking_submissions
      WHERE user_id = ?
      ORDER BY submitted_at DESC
      LIMIT 20
    `, [userId]);

    const progress = progressRows[0] || null;
    if (progress && typeof progress.completed_lessons === 'string') {
      try { progress.completed_lessons = JSON.parse(progress.completed_lessons); }
      catch { progress.completed_lessons = []; }
    }
    res.json({
      user: userRows[0],
      progress,
      courses: courseProgress,
      recent_activity: recent,
      achievements,
      speaking_submissions: speaking,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// Per-user accuracy breakdown
router.get('/users/:id/accuracy', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        l.id AS lesson_id,
        l.title AS lesson_title,
        u.title AS unit_title,
        c.name AS course_name,
        COUNT(CASE WHEN le.event_type = 'exercise_correct' THEN 1 END) AS correct_count,
        COUNT(CASE WHEN le.event_type = 'exercise_wrong' THEN 1 END) AS wrong_count,
        COUNT(*) AS total_attempts,
        ROUND(COUNT(CASE WHEN le.event_type = 'exercise_correct' THEN 1 END) / COUNT(*) * 100, 1) AS accuracy
      FROM learning_events le
      JOIN lessons l ON le.lesson_id = l.id
      JOIN units u ON l.unit_id = u.id
      JOIN courses c ON u.course_id = c.id
      WHERE le.user_id = ?
        AND le.event_type IN ('exercise_correct','exercise_wrong')
      GROUP BY l.id, l.title, u.title, c.name
      ORDER BY accuracy ASC
    `, [req.params.id]);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================================
// ACHIEVEMENTS MANAGER
// ============================================================================

router.get('/achievements', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM achievements ORDER BY order_number, criteria_value'
    );
    // Count how many users unlocked each
    for (const a of rows) {
      const [[{ cnt }]] = await db.query(
        'SELECT COUNT(*) AS cnt FROM user_achievements WHERE achievement_id = ?',
        [a.id]
      );
      a.unlocked_by = cnt;
    }
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/achievements', async (req, res) => {
  try {
    const { id, name, description, icon, criteria_type, criteria_value, xp_reward, order_number, criteria_config } = req.body;
    if (!id || !name || !criteria_type || !criteria_value) {
      return res.status(400).json({ error: 'id, name, criteria_type, criteria_value required' });
    }
    await db.query(
      `INSERT INTO achievements 
       (id, name, description, icon, criteria_type, criteria_value, xp_reward, order_number, criteria_config, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [id, name, description || '', icon || '🏆', criteria_type, criteria_value,
       xp_reward || 50, order_number || 0,
       criteria_config ? JSON.stringify(criteria_config) : null]
    );
    const [rows] = await db.query('SELECT * FROM achievements WHERE id = ?', [id]);
    res.status(201).json(rows[0]);
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Achievement ID exists' });
    res.status(500).json({ error: e.message });
  }
});

router.put('/achievements/:id', async (req, res) => {
  try {
    const { name, description, icon, criteria_type, criteria_value, xp_reward, order_number, is_active, criteria_config } = req.body;
    await db.query(
      `UPDATE achievements SET
        name = COALESCE(?, name),
        description = COALESCE(?, description),
        icon = COALESCE(?, icon),
        criteria_type = COALESCE(?, criteria_type),
        criteria_value = COALESCE(?, criteria_value),
        xp_reward = COALESCE(?, xp_reward),
        order_number = COALESCE(?, order_number),
        is_active = COALESCE(?, is_active),
        criteria_config = ?
       WHERE id = ?`,
      [name, description, icon, criteria_type, criteria_value, xp_reward, order_number, is_active,
       criteria_config ? JSON.stringify(criteria_config) : null, req.params.id]
    );
    const [rows] = await db.query('SELECT * FROM achievements WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/achievements/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM achievements WHERE id = ?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Manually grant achievement to a user
router.post('/achievements/:id/grant', async (req, res) => {
  try {
    const { user_id } = req.body;
    if (!user_id) return res.status(400).json({ error: 'user_id required' });
    await db.query(
      'INSERT IGNORE INTO user_achievements (user_id, achievement_id, unlocked_at) VALUES (?, ?, NOW())',
      [user_id, req.params.id]
    );
    res.json({ message: 'Achievement granted' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================================
// ENROLLMENTS
// ============================================================================

router.get('/enrollments/course/:courseId', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT ce.*, u.username, u.email
      FROM course_enrollments ce
      JOIN users u ON ce.user_id = u.id
      WHERE ce.course_id = ?
      ORDER BY ce.enrolled_at DESC
    `, [req.params.courseId]);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/enrollments', async (req, res) => {
  try {
    const { user_id, course_id } = req.body;
    if (!user_id || !course_id) return res.status(400).json({ error: 'user_id, course_id required' });
    await db.query(
      'INSERT IGNORE INTO course_enrollments (user_id, course_id, status, enrolled_at) VALUES (?, ?, "active", NOW())',
      [user_id, course_id]
    );
    res.json({ message: 'Enrolled' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/enrollments/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM course_enrollments WHERE id = ?', [req.params.id]);
    res.json({ message: 'Removed' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================================
// SPEAKING SUBMISSIONS (grading queue)
// ============================================================================

router.get('/speaking/pending', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT ss.*, u.username,
        sp.target_text AS exercise_question,
        sp.translation,
        NULL AS lesson_title
      FROM speaking_submissions ss
      JOIN users u ON ss.user_id = u.id
      LEFT JOIN speaking_prompts sp ON ss.prompt_id = sp.id
      /* no lessons join: speaking_submissions has no lesson_id */
      WHERE ss.status = 'pending'
      ORDER BY ss.submitted_at ASC
    `);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/speaking/all', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT ss.*, u.username, sp.target_text AS exercise_question, NULL AS lesson_title
      FROM speaking_submissions ss
      JOIN users u ON ss.user_id = u.id
      LEFT JOIN speaking_prompts sp ON ss.prompt_id = sp.id
      /* no lessons join: speaking_submissions has no lesson_id */
      ORDER BY ss.submitted_at DESC
      LIMIT 100
    `);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/speaking/:id/grade', async (req, res) => {
  try {
    const { score, feedback, status } = req.body;
    if (![1, 2, 3, 4, 5].includes(score)) return res.status(400).json({ error: 'score 1-5 required' });

    await db.query(
      `UPDATE speaking_submissions 
       SET status = ?, score = ?, feedback = ?, graded_by = ?, graded_at = NOW()
       WHERE id = ?`,
      [status || 'graded', score, feedback || null, req.user.userId, req.params.id]
    );
    res.json({ message: 'Graded' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================================
// COHORT REPORTS
// ============================================================================

router.get('/cohorts/weekly', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        YEARWEEK(created_at, 1) AS yw,
        MIN(DATE(created_at)) AS week_start,
        COUNT(DISTINCT user_id) AS active_users,
        COUNT(CASE WHEN event_type = 'lesson_complete' THEN 1 END) AS lessons_completed,
        COUNT(CASE WHEN event_type = 'exercise_correct' THEN 1 END) AS correct_answers,
        COUNT(CASE WHEN event_type = 'exercise_wrong' THEN 1 END) AS wrong_answers
      FROM learning_events
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 12 WEEK)
      GROUP BY yw
      ORDER BY yw DESC
    `);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
