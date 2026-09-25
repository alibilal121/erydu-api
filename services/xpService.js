const db = require('../config/database');
const Economy = require('./economy/economyService');

/**
 * Central XP engine — reads rules from DB, applies them to learning events.
 */

class XPService {
  /**
   * Award XP to a user for a given action.
   * @param {number} userId
   * @param {string} actionType - e.g. 'lesson_complete'
   * @param {object} context - { course_id, lesson_id, exercise_id }
   * @returns {object} { xp, rule }
   */
  static async awardXP(userId, actionType, context = {}) {
    const [rules] = await db.query(
      'SELECT * FROM xp_rules WHERE action_type = ? AND is_active = 1',
      [actionType]
    );
    if (rules.length === 0) return { xp: 0, rule: null };

    const rule = rules[0];
    const xp = rule.xp_value;

    // Track event
    await db.query(
      `INSERT INTO learning_events 
       (user_id, event_type, course_id, unit_id, lesson_id, exercise_id, metadata, created_at)
       VALUES (?, 'xp_awarded', ?, ?, ?, ?, ?, NOW())`,
      [userId,
       context.course_id || null,
       context.unit_id || null,
       context.lesson_id || null,
       context.exercise_id || null,
       JSON.stringify({ action: actionType, xp })]
    );

    // Update user's learning_progress.total_xp
    // Award via Economy — single write path + ledger
    await Economy.awardXP(userId, xp, actionType, {
      source: 'xpService',
      course_id: context.course_id || 'general',
      lesson_id: context.lesson_id || null,
      exercise_id: context.exercise_id || null,
      unit_id: context.unit_id || null,
    });

    // Update quests
    await XPService.updateQuestProgress(userId, actionType, context);

    return { xp, rule };
  }

  /**
   * Progress daily quests based on an action.
   */
  static async updateQuestProgress(userId, actionType, context) {
    const today = new Date().toISOString().split('T')[0];

    // Map action → quest types
    const questTypeMap = {
      lesson_complete: 'complete_lessons',
      exercise_correct: 'correct_answers',
      xp_awarded: 'earn_xp',
    };
    const questType = questTypeMap[actionType];
    if (!questType) return;

    const [quests] = await db.query(
      'SELECT * FROM daily_quests WHERE quest_type = ? AND is_active = 1',
      [questType]
    );

    for (const q of quests) {
      // Get or create progress row
      let [rows] = await db.query(
        'SELECT * FROM quest_progress WHERE user_id = ? AND quest_id = ? AND quest_date = ?',
        [userId, q.id, today]
      );

      if (rows.length === 0) {
        await db.query(
          `INSERT INTO quest_progress (user_id, quest_id, quest_date, current_value, completed)
           VALUES (?, ?, ?, ?, FALSE)`,
          [userId, q.id, today, 0]
        );
        [rows] = await db.query(
          'SELECT * FROM quest_progress WHERE user_id = ? AND quest_id = ? AND quest_date = ?',
          [userId, q.id, today]
        );
      }

      const prog = rows[0];

      // Increment based on the action
      let increment = 0;
      if (questType === 'earn_xp') {
        increment = context.xp || 0;
      } else {
        increment = 1;
      }

      const newValue = (prog.current_value || 0) + increment;
      const completed = newValue >= q.target_value;

      await db.query(
        `UPDATE quest_progress 
         SET current_value = ?, completed = ?, completed_at = ?
         WHERE id = ?`,
        [newValue, completed, completed ? new Date() : null, prog.id]
      );

      // Award XP once when quest completes
      if (completed && !prog.reward_claimed) {
        await db.query(
          'UPDATE quest_progress SET reward_claimed = 1 WHERE id = ?',
          [prog.id]
        );
        await Economy.awardXP(userId, q.xp_reward, 'daily_quest.complete', {
          source: 'xpService.quest', ref_id: String(q.id),
        });
        await db.query(
          `INSERT INTO learning_events 
           (user_id, event_type, metadata, created_at)
           VALUES (?, 'quest_complete', ?, NOW())`,
          [userId, JSON.stringify({ quest_id: q.id, xp: q.xp_reward })]
        );
      }
    }
  }

  /**
   * Get user's daily quests with progress.
   */
  static async getDailyQuests(userId) {
    const today = new Date().toISOString().split('T')[0];
    const [quests] = await db.query(
      'SELECT * FROM daily_quests WHERE is_active = 1 ORDER BY order_number'
    );

    const result = [];
    for (const q of quests) {
      const [rows] = await db.query(
        'SELECT * FROM quest_progress WHERE user_id = ? AND quest_id = ? AND quest_date = ?',
        [userId, q.id, today]
      );
      const prog = rows[0];
      result.push({
        ...q,
        current_value: prog?.current_value || 0,
        completed: prog?.completed || false,
        reward_claimed: prog?.reward_claimed || false,
      });
    }
    return result;
  }

  /**
   * Award streak bonuses on user's first action of the day.
   */
  static async awardStreakBonus(userId, newStreak) {
    const bonuses = [
      { days: 7, action: 'streak_week' },
      { days: 30, action: 'streak_month' },
    ];
    for (const b of bonuses) {
      if (newStreak > 0 && newStreak % b.days === 0) {
        await XPService.awardXP(userId, b.action, {});
      }
    }
    // Always award daily streak bonus
    await XPService.awardXP(userId, 'streak_daily', {});
  }
}

module.exports = XPService;
