// Spaced Repetition scheduler — FSRS-inspired.
// Simpler than full FSRS but works: interval grows on success,
// resets on failure, ease factor adapts per skill.

const db = require('../../config/database');

// Scheduling knobs (tune later per skill via decay_days)
const INITIAL_INTERVAL = 1;       // days
const EASE_DEFAULT      = 2.5;
const EASE_MIN          = 1.3;
const EASE_MAX          = 3.0;
const MASTERY_THRESHOLD = 0.85;   // must be at/above to enter SRS

// ─────────────────────────────────────────────────────────────
//  After an attempt, update or create the review schedule
// ─────────────────────────────────────────────────────────────
async function scheduleNextReview(userId, skillId, wasCorrect) {
  const [existing] = await db.query(
    `SELECT * FROM school_review_schedules WHERE user_id = ? AND skill_id = ?`,
    [userId, skillId]
  );

  // Also fetch current mastery state (only schedule if mastered)
  const [masteryRows] = await db.query(
    `SELECT state, mastery_score FROM school_mastery_states
      WHERE user_id = ? AND skill_id = ?`,
    [userId, skillId]
  );
  const state = masteryRows[0]?.state || 'learning';
  const score = Number(masteryRows[0]?.mastery_score || 0);

  // Below mastery threshold — don't schedule yet, keep practicing
  if (score < MASTERY_THRESHOLD) {
    // If they were previously scheduled, remove (they regressed)
    if (existing.length) {
      await db.query(
        `DELETE FROM school_review_schedules WHERE user_id = ? AND skill_id = ?`,
        [userId, skillId]
      );
    }
    return null;
  }

  if (!existing.length) {
    // First time entering SRS
    const interval = wasCorrect ? INITIAL_INTERVAL : 1;
    const dueAt = new Date(Date.now() + interval * 86400000);
    await db.query(`
      INSERT INTO school_review_schedules
        (user_id, skill_id, due_at, interval_days, ease_factor, repetitions, last_review_at)
      VALUES (?, ?, ?, ?, ?, ?, NOW())
    `, [userId, skillId, dueAt, interval, EASE_DEFAULT, wasCorrect ? 1 : 0]);
    return { interval, dueAt };
  }

  const prev = existing[0];
  const ease = Number(prev.ease_factor) || EASE_DEFAULT;

  let newEase, newInterval, newReps;

  if (wasCorrect) {
    // Success: grow interval
    newEase = Math.min(EASE_MAX, ease + 0.05);
    newReps = (prev.repetitions || 0) + 1;
    newInterval = Math.max(1, Math.round((prev.interval_days || 1) * newEase));
  } else {
    // Failure: reset
    newEase = Math.max(EASE_MIN, ease - 0.20);
    newReps = 0;
    newInterval = 1;
  }

  // Cap at 180 days
  newInterval = Math.min(180, newInterval);
  const dueAt = new Date(Date.now() + newInterval * 86400000);

  await db.query(`
    UPDATE school_review_schedules
    SET due_at = ?, interval_days = ?, ease_factor = ?, repetitions = ?,
        last_review_at = NOW()
    WHERE user_id = ? AND skill_id = ?
  `, [dueAt, newInterval, newEase, newReps, userId, skillId]);

  return { interval: newInterval, ease: newEase, dueAt };
}

// ─────────────────────────────────────────────────────────────
//  Get skills due for review right now
// ─────────────────────────────────────────────────────────────
async function getDueReviews(userId, lang = 'en', limit = 20) {
  const [rows] = await db.query(`
    SELECT r.*, s.code, s.grade_id, s.subject_id, s.difficulty,
           m.state AS mastery_state, m.mastery_score,
           COALESCE(tt.trans_value, te.trans_value, s.code) AS title
    FROM school_review_schedules r
    JOIN school_skills s ON s.id = r.skill_id
    LEFT JOIN school_mastery_states m ON m.user_id = r.user_id AND m.skill_id = r.skill_id
    LEFT JOIN translations tt ON tt.trans_key = CONCAT('school.skill.', s.code, '.title') AND tt.lang_code = ?
    LEFT JOIN translations te ON te.trans_key = CONCAT('school.skill.', s.code, '.title') AND te.lang_code = 'en'
    WHERE r.user_id = ? AND r.due_at <= NOW()
    ORDER BY r.due_at ASC
    LIMIT ?
  `, [lang, userId, limit]);
  return rows;
}

// Count only — for badges/widgets
async function countDue(userId) {
  const [rows] = await db.query(`
    SELECT COUNT(*) AS n FROM school_review_schedules
    WHERE user_id = ? AND due_at <= NOW()
  `, [userId]);
  return Number(rows[0]?.n || 0);
}

// ─────────────────────────────────────────────────────────────
//  Adaptive item picker — serve items near user's ability
// ─────────────────────────────────────────────────────────────
async function getNextItemsForSkill(userId, skillId, lang = 'en', limit = 10) {
  // Get user's current ability for this skill (mastery score)
  const [mRows] = await db.query(
    `SELECT mastery_score FROM school_mastery_states
      WHERE user_id = ? AND skill_id = ?`,
    [userId, skillId]
  );
  const mastery = Number(mRows[0]?.mastery_score || 0.5);

  // Target difficulty: 0.5 mastery → diff 2, 0.9 → diff 4 (roughly)
  const targetDiff = 1 + mastery * 3.5;

  // Prefer items closest to target, with some randomness, never seen correctly
  const [items] = await db.query(`
    SELECT i.id, i.code, i.payload_json, i.difficulty, i.bloom_level,
           t.code AS template_code, t.name_en AS template_name
    FROM school_items i
    JOIN school_template_schemas t ON t.id = i.template_id
    JOIN school_item_skills is_ ON is_.item_id = i.id AND is_.skill_id = ?
    LEFT JOIN (
      SELECT item_id, COUNT(*) AS n FROM school_attempts
      WHERE user_id = ? GROUP BY item_id
    ) a ON a.item_id = i.id
    WHERE i.status = 'published'
    ORDER BY ABS(i.difficulty - ?) ASC, COALESCE(a.n, 0) ASC
    LIMIT ?
  `, [skillId, userId, targetDiff, limit]);

  // Project payload to requested language
  const { projectToLang } = require('./itemService');
  return items.map(i => ({
    id: i.id,
    code: i.code,
    template_code: i.template_code,
    template_name: i.template_name,
    difficulty: i.difficulty,
    bloom_level: i.bloom_level,
    payload: projectToLang(
      typeof i.payload_json === 'string' ? JSON.parse(i.payload_json) : i.payload_json,
      lang
    ),
  }));
}

// ─────────────────────────────────────────────────────────────
//  Nightly maintenance — mark overdue mastered as 'needs_review'
// ─────────────────────────────────────────────────────────────
async function runNightlyMaintenance() {
  // Any skill past its due date by >2 intervals → needs_review
  const [result] = await db.query(`
    UPDATE school_mastery_states m
    JOIN school_review_schedules r ON r.user_id = m.user_id AND r.skill_id = m.skill_id
    SET m.state = 'needs_review'
    WHERE r.due_at < DATE_SUB(NOW(), INTERVAL (r.interval_days * 2) DAY)
      AND m.state = 'mastered'
  `);
  return { updated: result.affectedRows };
}

module.exports = {
  scheduleNextReview, getDueReviews, countDue,
  getNextItemsForSkill, runNightlyMaintenance,
};
