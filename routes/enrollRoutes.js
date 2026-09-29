const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { jsonArrayColumn } = require('../utils/jsonColumn');
const { getMaxHearts } = require('../utils/gameSettings');
const auth = require('../middleware/auth');
const { requireCourseAccess } = require('../services/entitlementService');

router.use(auth);

// List all enrolled courses
router.get('/enrolled', async (req, res) => {
  try {
    const userId = req.user.userId;
    const [rows] = await db.query(
      `SELECT uc.course_id, uc.is_active, uc.enrolled_at,
              c.language, c.name, c.description, c.icon, c.level
       FROM user_courses uc
       JOIN courses c ON c.id = uc.course_id
       WHERE uc.user_id = ?
       ORDER BY uc.enrolled_at ASC`,
      [userId]
    );
    const active = rows.find(r => r.is_active) || null;
    res.json({ enrolled: rows, active });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Enroll in a course (and make it active)
router.post('/enroll', requireCourseAccess((req) => req.body?.courseId || null), async (req, res) => {
  const userId = req.user.userId;
  const { courseId } = req.body || {};
  if (!courseId) return res.status(400).json({ error: 'courseId required' });

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query(
      `INSERT IGNORE INTO user_courses (user_id, course_id, is_active)
       VALUES (?, ?, FALSE)`,
      [userId, courseId]
    );
    await conn.query(
      'UPDATE user_courses SET is_active = FALSE WHERE user_id = ?',
      [userId]
    );
    await conn.query(
      'UPDATE user_courses SET is_active = TRUE WHERE user_id = ? AND course_id = ?',
      [userId, courseId]
    );
    await conn.commit();
    res.json({ success: true, activeCourseId: courseId });
  } catch (e) {
    await conn.rollback();
    res.status(500).json({ error: e.message });
  } finally {
    conn.release();
  }
});

// Set active course
router.post('/activate', async (req, res) => {
  const userId = req.user.userId;
  const { courseId } = req.body || {};
  if (!courseId) return res.status(400).json({ error: 'courseId required' });

  try {
    await db.query('UPDATE user_courses SET is_active = FALSE WHERE user_id = ?', [userId]);
    await db.query(
      'UPDATE user_courses SET is_active = TRUE WHERE user_id = ? AND course_id = ?',
      [userId, courseId]
    );
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Unenroll from a course
router.delete('/enroll/:courseId', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { courseId } = req.params;

    await db.query(
      'DELETE FROM user_courses WHERE user_id = ? AND course_id = ?',
      [userId, courseId]
    );

    // If the removed one was active, pick another (or none)
    const [remaining] = await db.query(
      'SELECT course_id FROM user_courses WHERE user_id = ? ORDER BY enrolled_at ASC LIMIT 1',
      [userId]
    );
    if (remaining.length > 0) {
      await db.query(
        'UPDATE user_courses SET is_active = TRUE WHERE user_id = ? AND course_id = ?',
        [userId, remaining[0].course_id]
      );
    }

    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Combined "learn path" — active course + its units + lessons + user progress
router.get('/learn-path', async (req, res) => {
  try {
    const userId = req.user.userId;

    // 1. Active course
    const [activeRows] = await db.query(
      `SELECT uc.course_id, c.language, c.name, c.description, c.icon, c.level
       FROM user_courses uc
       JOIN courses c ON c.id = uc.course_id
       WHERE uc.user_id = ? AND uc.is_active = TRUE
       LIMIT 1`,
      [userId]
    );
    if (activeRows.length === 0) {
      return res.json({ active: null, units: [], progress: null });
    }
    const active = activeRows[0];

    // 2. Units of that course
    const [units] = await db.query(
      `SELECT * FROM units WHERE course_id = ? ORDER BY order_number ASC`,
      [active.course_id]
    );

    // 3. Lessons per unit
    for (const u of units) {
      const [lessons] = await db.query(
        `SELECT * FROM lessons WHERE unit_id = ? ORDER BY order_number ASC`,
        [u.id]
      );
      u.lessons = lessons;
    }

    // 4. User progress (completed lessons + units)
    const maxHearts = await getMaxHearts();
    const [progressRows] = await db.query(
      'SELECT completed_lessons, completed_units, total_xp, streak, hearts FROM learning_progress WHERE user_id = ?',
      [userId]
    );
    let progress = { completedLessons: [], completedUnits: [], totalXp: 0, streak: 0, hearts: maxHearts };
    if (progressRows[0]) {
      progress.completedLessons = jsonArrayColumn(progressRows[0].completed_lessons);
      progress.completedUnits = jsonArrayColumn(progressRows[0].completed_units);
      progress.totalXp = Number(progressRows[0].total_xp) || 0;
      progress.streak = Number(progressRows[0].streak) || 0;
      progress.hearts = Math.min(maxHearts, Number(progressRows[0].hearts) || 0);
    }

    // 5. Compute active lesson = first lesson not in completedLessons
    let activeLessonId = null;
    for (const u of units) {
      for (const l of u.lessons) {
        if (!progress.completedLessons.includes(l.id)) {
          activeLessonId = l.id;
          break;
        }
      }
      if (activeLessonId) break;
    }

    res.json({ active, units, progress, activeLessonId });
  } catch (e) {
    console.error('learn-path error:', e);
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
