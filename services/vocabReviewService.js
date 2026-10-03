// services/vocabReviewService.js
// ─────────────────────────────────────────────────────────────
// Spaced-repetition review queue for language-course vocabulary.
//
// Words enter the queue when a lesson that teaches them is completed
// (exercises carry `metadata.vocab_ids`), and are pulled forward to
// "due now" when the learner gets one of their exercises wrong.
// Scheduling maths: services/srs/scheduler.js.
// ─────────────────────────────────────────────────────────────
const db = require('../config/database');
const { localizeRow } = require('../helpers/i18nContent');
const Economy = require('./economy/economyService');
const RewardsConfig = require('./economy/rewardsConfig');
const { firstSchedule, nextSchedule } = require('./srs/scheduler');

function parseMeta(raw) {
  if (!raw) return {};
  if (typeof raw === 'object') return raw;
  try { return JSON.parse(raw) || {}; } catch { return {}; }
}

function vocabIdsFromRows(rows) {
  const ids = new Set();
  for (const r of rows) {
    const m = parseMeta(r.metadata);
    for (const id of Array.isArray(m.vocab_ids) ? m.vocab_ids : []) ids.add(String(id));
  }
  return [...ids];
}

async function courseIdForLesson(lessonId) {
  const [[row]] = await db.query(
    'SELECT u.course_id FROM lessons l JOIN units u ON u.id = l.unit_id WHERE l.id = ? LIMIT 1',
    [lessonId]
  );
  return row?.course_id || null;
}

/** Queue every word taught in a lesson (first review tomorrow). */
async function scheduleLessonVocab(userId, lessonId) {
  const [rows] = await db.query('SELECT metadata FROM exercises WHERE lesson_id = ?', [lessonId]);
  const vocabIds = vocabIdsFromRows(rows);
  if (!vocabIds.length) return { queued: 0 };
  const courseId = await courseIdForLesson(lessonId);
  const first = firstSchedule(true);
  let queued = 0;
  for (const vocabId of vocabIds) {
    const [r] = await db.query(
      `INSERT IGNORE INTO vocab_review_schedules
         (user_id, vocab_id, course_id, due_at, interval_days, ease_factor, repetitions)
       VALUES (?, ?, ?, ?, ?, ?, 0)`,
      [userId, vocabId, courseId || '', first.dueAt, first.interval, first.ease]
    );
    queued += r.affectedRows || 0;
  }
  return { queued };
}

/** A wrong answer on an exercise makes its words due immediately. */
async function markExerciseVocabDue(userId, exerciseId) {
  const [rows] = await db.query('SELECT metadata, lesson_id FROM exercises WHERE id = ?', [exerciseId]);
  const vocabIds = vocabIdsFromRows(rows);
  if (!vocabIds.length) return { updated: 0 };
  const courseId = await courseIdForLesson(rows[0].lesson_id);
  let updated = 0;
  for (const vocabId of vocabIds) {
    const [r] = await db.query(
      `INSERT INTO vocab_review_schedules
         (user_id, vocab_id, course_id, due_at, interval_days, ease_factor, repetitions)
       VALUES (?, ?, ?, NOW(), 1, 2.50, 0)
       ON DUPLICATE KEY UPDATE due_at = NOW(), interval_days = 1, repetitions = 0`,
      [userId, vocabId, courseId || '']
    );
    updated += r.affectedRows ? 1 : 0;
  }
  return { updated };
}

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Due words with a ready-to-render multiple-choice card each:
 *   mode 'meaning'   — show the word, pick the translation
 *   mode 'listening' — play audio, pick the word (only when audio exists)
 */
async function getDue(userId, { courseId = null, limit = 20, lang = 'en' } = {}) {
  const n = Math.min(50, Math.max(1, Number(limit) || 20));
  const params = [userId];
  let courseSql = '';
  if (courseId) { courseSql = 'AND r.course_id = ?'; params.push(courseId); }
  params.push(n);
  const [due] = await db.query(
    `SELECT r.vocab_id, r.course_id, r.due_at, r.interval_days, r.repetitions,
            v.word, v.translation, v.translation_ar, v.pronunciation, v.audio_url, v.image_url
       FROM vocab_review_schedules r
       JOIN vocabulary v ON v.id = r.vocab_id
      WHERE r.user_id = ? AND r.due_at <= NOW() ${courseSql}
      ORDER BY r.due_at ASC
      LIMIT ?`,
    params
  );
  if (!due.length) return [];

  // Distractor pool per course.
  const courses = [...new Set(due.map((d) => d.course_id))];
  const [pool] = await db.query(
    'SELECT id, course_id, word, translation, translation_ar FROM vocabulary WHERE course_id IN (?)',
    [courses]
  );

  const localizedPool = pool.map(row => localizeRow(row, ['translation'], lang));
  return due.map((row, i) => {
    const d = localizeRow(row, ['translation'], lang);
    const others = shuffle(localizedPool.filter((p) => p.course_id === d.course_id && p.id !== d.vocab_id));
    const mode = d.audio_url && i % 2 === 1 ? 'listening' : 'meaning';
    const key = mode === 'meaning' ? 'translation' : 'word';
    const answer = d[key];
    const options = [answer];
    for (const o of others) {
      if (options.length >= 4) break;
      if (o[key] && !options.includes(o[key])) options.push(o[key]);
    }
    return {
      vocab_id: d.vocab_id,
      course_id: d.course_id,
      mode,
      word: d.word,
      pronunciation: d.pronunciation,
      translation: d.translation,
      audio_url: d.audio_url,
      image_url: d.image_url,
      options: shuffle(options),
      correct_answer: answer,
      repetitions: d.repetitions,
    };
  });
}

async function countDue(userId, courseId = null) {
  const params = [userId];
  let courseSql = '';
  if (courseId) { courseSql = 'AND course_id = ?'; params.push(courseId); }
  const [[row]] = await db.query(
    `SELECT COUNT(*) AS n FROM vocab_review_schedules WHERE user_id = ? AND due_at <= NOW() ${courseSql}`,
    params
  );
  return Number(row?.n || 0);
}

/** Record a review answer, reschedule, and pay XP for a correct one. */
async function answer(userId, vocabId, wasCorrect) {
  const [[prev]] = await db.query(
    'SELECT * FROM vocab_review_schedules WHERE user_id = ? AND vocab_id = ?',
    [userId, vocabId]
  );
  if (!prev) return null;
  const next = nextSchedule(prev, wasCorrect);
  await db.query(
    `UPDATE vocab_review_schedules
        SET due_at = ?, interval_days = ?, ease_factor = ?, repetitions = ?,
            lapses = lapses + ?, last_review_at = NOW()
      WHERE id = ?`,
    [next.dueAt, next.interval, next.ease, next.repetitions, wasCorrect ? 0 : 1, prev.id]
  );
  let xp = 0;
  if (wasCorrect) {
    xp = await RewardsConfig.get('review_correct', 2);
    if (xp > 0) {
      await Economy.awardXP(userId, xp, 'learning.review.correct', {
        source: 'learning.review', ref_id: vocabId, course_id: prev.course_id,
      });
    }
  }
  return { vocab_id: vocabId, correct: wasCorrect, xp, next_due_at: next.dueAt, interval_days: next.interval };
}

module.exports = {
  scheduleLessonVocab, markExerciseVocabDue, getDue, countDue, answer,
  _vocabIdsFromRows: vocabIdsFromRows,
};
