const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const onboardingService = require('../services/onboardingService');

router.use(auth);

// ── Get user preferences ────────────────────────
router.get('/prefs', async (req, res) => {
  try {
    const userId = req.user.userId;
    const [rows] = await db.query(
      `SELECT daily_goal_minutes, onboarding_complete, gems, streak_freezes, school_mode, weekly_word_goal
       FROM users WHERE id = ?`,
      [userId]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'User not found' });
    const u = rows[0];
    // Older learners can have enrollments/progress even when their legacy
    // users.onboarding_complete flag was never set. Use the same established
    // account-aware decision as GET /onboarding/status.
    const completed = u.onboarding_complete === 1 || u.onboarding_complete === true;
    const status = completed ? null : await onboardingService.status(userId);
    res.json({
      dailyGoalMinutes: u.daily_goal_minutes || 10,
      onboardingComplete: completed || status?.setupComplete === true,
      gems: u.gems || 0,
      streakFreezes: u.streak_freezes || 0,
      schoolMode: u.school_mode || null,
      weeklyWordGoal: u.weekly_word_goal || null,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Save daily goal + mark onboarding done ──────
router.post('/prefs/daily-goal', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { minutes } = req.body;
    const allowed = [5, 10, 15, 20, 30];
    if (!allowed.includes(minutes)) {
      return res.status(400).json({ error: 'minutes must be 5, 10, 15, 20, or 30' });
    }
    await db.query(
      `UPDATE users SET daily_goal_minutes = ?, onboarding_complete = TRUE
       WHERE id = ?`,
      [minutes, userId]
    );
    res.json({ success: true, minutes });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
