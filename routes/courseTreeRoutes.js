/**
 * Returns the FULL nested course tree in a single call.
 * Shape: course → units → lessons → exercises
 */
const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { getMaxHearts } = require('../utils/gameSettings');
const auth = require('../middleware/auth');

router.use(auth);

router.get('/:courseId/tree', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { courseId } = req.params;

    // 1. Course
    const [courseRows] = await db.query(
      'SELECT * FROM courses WHERE id = ?',
      [courseId]
    );
    if (courseRows.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }
    const course = courseRows[0];

    // 2. Units
    const [units] = await db.query(
      'SELECT * FROM units WHERE course_id = ? ORDER BY order_number ASC',
      [courseId]
    );

    // 3. Lessons + exercises for each unit
    for (const unit of units) {
      const [lessons] = await db.query(
        'SELECT * FROM lessons WHERE unit_id = ? ORDER BY order_number ASC',
        [unit.id]
      );

      for (const lesson of lessons) {
        const [exercises] = await db.query(
          'SELECT * FROM exercises WHERE lesson_id = ? ORDER BY difficulty ASC',
          [lesson.id]
        );
        lesson.exercises = exercises.map(ex => {
          let opts = ex.options;
          if (typeof opts === 'string') {
            try { opts = JSON.parse(opts); } catch { opts = []; }
          }
          return {
            id: ex.id,
            type: ex.type,
            question: ex.question,
            options: opts || [],
            correctAnswer: ex.correct_answer,
            audioUrl: ex.audio_url || null,
            imageUrl: ex.image_url || null,
            hint: ex.hint || null,
            difficulty: ex.difficulty || 1,
            xpReward: ex.xp_reward || 5,
          };
        });
      }

      unit.lessons = lessons;
    }

    // 4. User's progress
    const maxHearts = await getMaxHearts();
    const [progressRows] = await db.query(
      'SELECT completed_lessons, completed_units, total_xp, streak, hearts FROM learning_progress WHERE user_id = ?',
      [userId]
    );
    let progress = {
      completedLessons: [],
      completedUnits: [],
      totalXp: 0,
      streak: 0,
      hearts: maxHearts,
    };
    if (progressRows[0]) {
      try {
        progress.completedLessons =
          JSON.parse(progressRows[0].completed_lessons || '[]');
      } catch {}
      try {
        progress.completedUnits =
          JSON.parse(progressRows[0].completed_units || '[]');
      } catch {}
      progress.totalXp = Number(progressRows[0].total_xp) || 0;
      progress.streak = Number(progressRows[0].streak) || 0;
      progress.hearts = Math.min(maxHearts, Number(progressRows[0].hearts) || 0);
    }

    res.json({
      course: {
        id: course.id,
        language: course.language,
        name: course.name,
        description: course.description,
        icon: course.icon,
        level: course.level,
      },
      units,
      progress,
    });
  } catch (e) {
    console.error('tree error:', e);
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
