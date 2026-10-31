const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

router.use(auth, admin);

// ============================================================================
// ANALYTICS
// ============================================================================

// Dashboard overview
router.get('/analytics/overview', async (req, res) => {
  try {
    const [[{ totalUsers }]] = await db.query('SELECT COUNT(*) AS totalUsers FROM users');
    const [[{ activeLearners }]] = await db.query(
      `SELECT COUNT(DISTINCT user_id) AS activeLearners FROM learning_progress
       WHERE last_activity >= DATE_SUB(NOW(), INTERVAL 7 DAY)`
    );
    const [[{ lessonsCompleted }]] = await db.query(
      `SELECT COUNT(*) AS lessonsCompleted FROM learning_events WHERE event_type = 'lesson_complete'`
    );
    const [[{ exercisesAnswered }]] = await db.query(
      `SELECT COUNT(*) AS exercisesAnswered FROM learning_events 
       WHERE event_type IN ('exercise_correct','exercise_wrong')`
    );
    const [[{ correctAnswers }]] = await db.query(
      `SELECT COUNT(*) AS correctAnswers FROM learning_events WHERE event_type = 'exercise_correct'`
    );
    const accuracy = exercisesAnswered > 0 ? (correctAnswers / exercisesAnswered * 100).toFixed(1) : 0;

    res.json({
      totalUsers,
      activeLearners,
      lessonsCompleted,
      exercisesAnswered,
      correctAnswers,
      accuracy: parseFloat(accuracy),
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Per-course completion
router.get('/analytics/courses', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        c.id, c.name, c.icon,
        (SELECT COUNT(*) FROM units WHERE course_id = c.id) AS units,
        (SELECT COUNT(*) FROM lessons l JOIN units u ON l.unit_id = u.id WHERE u.course_id = c.id) AS lessons,
        (SELECT COUNT(DISTINCT lp.user_id) FROM learning_progress lp WHERE lp.course_id = c.id) AS enrolled_users,
        (SELECT COUNT(*) FROM learning_events le WHERE le.course_id = c.id AND le.event_type = 'lesson_complete') AS completions
      FROM courses c
      ORDER BY completions DESC
    `);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Hardest questions (highest wrong-answer rate)
router.get('/analytics/hardest-questions', async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    const [rows] = await db.query(`
      SELECT 
        e.id, e.question, e.type, e.correct_answer,
        SUM(CASE WHEN le.event_type = 'exercise_correct' THEN 1 ELSE 0 END) AS correct_count,
        SUM(CASE WHEN le.event_type = 'exercise_wrong' THEN 1 ELSE 0 END) AS wrong_count,
        COUNT(*) AS total_attempts,
        ROUND(SUM(CASE WHEN le.event_type = 'exercise_wrong' THEN 1 ELSE 0 END) / COUNT(*) * 100, 1) AS wrong_rate
      FROM exercises e
      JOIN learning_events le ON le.exercise_id = e.id
      WHERE le.event_type IN ('exercise_correct','exercise_wrong')
      GROUP BY e.id
      HAVING total_attempts >= 3
      ORDER BY wrong_rate DESC
      LIMIT ?
    `, [parseInt(limit)]);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Daily activity (last 30 days)
router.get('/analytics/daily', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        DATE(created_at) AS date,
        COUNT(DISTINCT user_id) AS users,
        COUNT(CASE WHEN event_type = 'lesson_complete' THEN 1 END) AS lessons_completed,
        COUNT(CASE WHEN event_type = 'exercise_correct' THEN 1 END) AS correct_answers
      FROM learning_events
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Recent activity feed
router.get('/analytics/activity', async (req, res) => {
  try {
    const { limit = 50 } = req.query;
    const [rows] = await db.query(`
      SELECT 
        le.*, 
        u.username,
        e.question AS exercise_question,
        l.title AS lesson_title,
        c.name AS course_name
      FROM learning_events le
      JOIN users u ON le.user_id = u.id
      LEFT JOIN exercises e ON le.exercise_id = e.id
      LEFT JOIN lessons l ON le.lesson_id = l.id
      LEFT JOIN courses c ON le.course_id = c.id
      ORDER BY le.created_at DESC
      LIMIT ?
    `, [parseInt(limit)]);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================================
// DUPLICATE COURSE
// ============================================================================

router.post('/courses/:id/duplicate', async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const courseId = req.params.id;
    const { new_id, new_name } = req.body;
    if (!new_id || !new_name) {
      await conn.rollback();
      return res.status(400).json({ error: 'new_id and new_name required' });
    }

    // Get original course
    const [c] = await conn.query('SELECT * FROM courses WHERE id = ?', [courseId]);
    if (!c.length) {
      await conn.rollback();
      return res.status(404).json({ error: 'Course not found' });
    }
    const course = c[0];

    // Insert cloned course
    await conn.query(
      `INSERT INTO courses (id, language, name, description, icon, level, image_url, audio_url, is_published, parent_course_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [new_id, course.language, new_name, course.description, course.icon, course.level,
       course.image_url, course.audio_url, false, courseId]
    );

    // Clone units + lessons + exercises
    const [units] = await conn.query('SELECT * FROM units WHERE course_id = ?', [courseId]);
    for (const u of units) {
      const newUnitId = `${new_id}-${u.id.split('-').pop()}`;
      await conn.query(
        `INSERT INTO units (id, course_id, title, description, order_number, vocab_count, created_at)
         VALUES (?, ?, ?, ?, ?, ?, NOW())`,
        [newUnitId, new_id, u.title, u.description, u.order_number, u.vocab_count]
      );

      const [lessons] = await conn.query('SELECT * FROM lessons WHERE unit_id = ?', [u.id]);
      for (const l of lessons) {
        const newLessonId = `${newUnitId}-${l.id.split('-').pop()}`;
        await conn.query(
          `INSERT INTO lessons (id, unit_id, title, description, order_number, type, xp_reward, estimated_time, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
          [newLessonId, newUnitId, l.title, l.description, l.order_number, l.type, l.xp_reward, l.estimated_time]
        );

        const [exercises] = await conn.query('SELECT * FROM exercises WHERE lesson_id = ?', [l.id]);
        for (const ex of exercises) {
          const newExId = `ex_${Date.now()}_${Math.round(Math.random() * 1e6)}`;
          await conn.query(
            `INSERT INTO exercises 
             (id, lesson_id, type, question, options, correct_answer, hint, difficulty, xp_reward,
              image_url, audio_url, video_url, metadata, order_number, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
            [newExId, newLessonId, ex.type, ex.question, ex.options, ex.correct_answer,
             ex.hint, ex.difficulty, ex.xp_reward, ex.image_url, ex.audio_url, ex.video_url,
             ex.metadata, ex.order_number]
          );
        }
      }
    }

    await conn.commit();
    res.json({ message: 'Course duplicated', new_id });
  } catch (e) {
    await conn.rollback();
    res.status(500).json({ error: e.message });
  } finally {
    conn.release();
  }
});

// ============================================================================
// BULK IMPORT
// ============================================================================

// Import a full course from JSON
router.post('/import/course', async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const { course, units } = req.body;
    if (!course || !course.id) {
      await conn.rollback();
      return res.status(400).json({ error: 'course object required' });
    }

    // Insert course
    await conn.query(
      `INSERT INTO courses (id, language, name, description, icon, level, is_published, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
      [course.id, course.language, course.name, course.description || '',
       course.icon || '📚', course.level || 'Beginner', course.is_published === true]
    );

    // Insert units, lessons, exercises
    let unitCount = 0, lessonCount = 0, exerciseCount = 0;
    for (const u of (units || [])) {
      await conn.query(
        `INSERT INTO units (id, course_id, title, description, order_number, vocab_count, created_at)
         VALUES (?, ?, ?, ?, ?, ?, NOW())`,
        [u.id, course.id, u.title, u.description || '', u.order_number || 1, u.vocab_count || 0]
      );
      unitCount++;

      for (const l of (u.lessons || [])) {
        await conn.query(
          `INSERT INTO lessons (id, unit_id, title, description, order_number, type, xp_reward, estimated_time, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
          [l.id, u.id, l.title, l.description || '', l.order_number || 1,
           l.type || 'regular', l.xp_reward || 10, l.estimated_time || 5]
        );
        lessonCount++;

        for (const ex of (l.exercises || [])) {
          const exId = ex.id || `ex_${Date.now()}_${Math.round(Math.random() * 1e6)}`;
          await conn.query(
            `INSERT INTO exercises 
             (id, lesson_id, type, question, options, correct_answer, hint, difficulty, xp_reward,
              image_url, audio_url, video_url, metadata, order_number, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
            [exId, l.id, ex.type, ex.question,
             ex.options ? JSON.stringify(ex.options) : null,
             ex.correct_answer, ex.hint || null, ex.difficulty || 1, ex.xp_reward || 5,
             ex.image_url || null, ex.audio_url || null, ex.video_url || null,
             ex.metadata ? (typeof ex.metadata === 'string' ? ex.metadata : JSON.stringify(ex.metadata)) : null,
             ex.order_number || 0]
          );
          exerciseCount++;
        }
      }
    }

    await conn.commit();
    res.json({
      message: 'Course imported',
      course_id: course.id,
      units: unitCount,
      lessons: lessonCount,
      exercises: exerciseCount,
    });
  } catch (e) {
    await conn.rollback();
    if (e.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Course or unit ID already exists' });
    }
    res.status(500).json({ error: e.message });
  } finally {
    conn.release();
  }
});

// ============================================================================
// EXPORT COURSE (JSON)
// ============================================================================

router.get('/export/course/:id', async (req, res) => {
  try {
    const courseId = req.params.id;
    const [[course]] = await db.query('SELECT * FROM courses WHERE id = ?', [courseId]);
    if (!course) return res.status(404).json({ error: 'Course not found' });

    const [units] = await db.query('SELECT * FROM units WHERE course_id = ? ORDER BY order_number', [courseId]);

    const fullUnits = [];
    for (const u of units) {
      const [lessons] = await db.query('SELECT * FROM lessons WHERE unit_id = ? ORDER BY order_number', [u.id]);
      const fullLessons = [];
      for (const l of lessons) {
        const [exercises] = await db.query('SELECT * FROM exercises WHERE lesson_id = ?', [l.id]);
        fullLessons.push({ ...l, exercises });
      }
      fullUnits.push({ ...u, lessons: fullLessons });
    }

    res.json({
      course: {
        id: course.id, language: course.language, name: course.name,
        description: course.description, icon: course.icon, level: course.level,
        is_published: course.is_published,
      },
      units: fullUnits,
      exported_at: new Date().toISOString(),
      version: '1.0',
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
