const db = require('../../config/database');
const SL = require('./lang');

async function assessmentHistory(userId, limit, lang) {
  limit = Math.min(limit || 20, 100);
  lang = SL.norm(lang);
  const [rows] = await db.query(
    'SELECT aa.id AS attempt_id, aa.assessment_id, aa.started_at, aa.submitted_at, ' +
    'aa.score, aa.max_score, a.code AS assessment_code, a.kind, a.duration_minutes, ' +
    'COALESCE((SELECT trans_value FROM translations WHERE trans_key = CONCAT(\'school.assessment.\', a.code, \'.title\') AND lang_code = ? LIMIT 1), ' +
    '(SELECT trans_value FROM translations WHERE trans_key = CONCAT(\'school.assessment.\', a.code, \'.title\') AND lang_code = ? LIMIT 1), ' +
    'NULLIF(a.title_' + lang + ", ''), NULLIF(a.title_ar, ''), NULLIF(a.title_en, ''), a.code) AS title " +
    'FROM school_assessment_attempts aa ' +
    'JOIN school_assessments a ON a.id = aa.assessment_id ' +
    'WHERE aa.user_id = ? AND aa.submitted_at IS NOT NULL ' +
    'ORDER BY aa.submitted_at DESC LIMIT ?',
    [lang, SL.fbLang(lang), userId, limit]
  );
  return rows.map(r => Object.assign({}, r, {
    percent: Number(r.max_score) > 0 ? Math.round((Number(r.score) / Number(r.max_score)) * 100) : 0,
  }));
}

async function skillDetail(userId, skillId, lang) {
  lang = SL.norm(lang || 'ar');
  const [skillRows] = await db.query(
    'SELECT s.*, ' +
    'COALESCE(' +
    "(SELECT trans_value FROM translations WHERE trans_key = CONCAT('school.skill.', s.code, '.title') AND lang_code = ? LIMIT 1), " +
    "(SELECT trans_value FROM translations WHERE trans_key = CONCAT('school.skill.', s.code, '.title') AND lang_code = ? LIMIT 1), " +
    SL.cols('s', 'title', lang) + ', ' +
    's.code) AS title ' +
    'FROM school_skills s WHERE s.id = ? LIMIT 1',
    [lang, SL.fbLang(lang), skillId]
  );
  if (!skillRows.length) return null;
  const skill = skillRows[0];

  const [mastery] = await db.query(
    'SELECT * FROM school_mastery_states WHERE user_id = ? AND skill_id = ? LIMIT 1',
    [userId, skillId]
  );
  const [review] = await db.query(
    'SELECT * FROM school_review_schedules WHERE user_id = ? AND skill_id = ? LIMIT 1',
    [userId, skillId]
  );
  const [stats] = await db.query(
    'SELECT COUNT(*) AS attempts, COALESCE(SUM(is_correct), 0) AS correct, MAX(created_at) AS last_attempt ' +
    'FROM school_attempts WHERE user_id = ? AND item_id IN ' +
    '(SELECT item_id FROM school_item_skills WHERE skill_id = ?)',
    [userId, skillId]
  );

  const [lessons] = await db.query(
    'SELECT DISTINCT l.id, l.code, l.status, ' +
    'COALESCE(' +
    "(SELECT trans_value FROM translations WHERE trans_key = CONCAT('school.lesson.', l.id, '.title') AND lang_code = ? LIMIT 1), " +
    "(SELECT trans_value FROM translations WHERE trans_key = CONCAT('school.lesson.', l.id, '.title') AND lang_code = ? LIMIT 1), " +
    SL.cols('l', 'title', lang) + ', ' +
    'l.code) AS title ' +
    'FROM school_lessons l ' +
    'JOIN school_items i ON i.lesson_id = l.id ' +
    'JOIN school_item_skills isk ON isk.item_id = i.id ' +
    'WHERE isk.skill_id = ? AND i.status = "published" LIMIT 10',
    [lang, SL.fbLang(lang), skillId]
  );

  const [items] = await db.query(
    'SELECT i.id, i.code, i.difficulty, i.status ' +
    'FROM school_items i ' +
    'JOIN school_item_skills isk ON isk.item_id = i.id ' +
    'WHERE isk.skill_id = ? AND i.status = "published" LIMIT 20',
    [skillId]
  );

  const s = stats[0] || {};
  return {
    skill: skill,
    mastery: mastery[0] || null,
    review: review[0] || null,
    stats: {
      attempts: Number(s.attempts || 0),
      correct: Number(s.correct || 0),
      accuracy: Number(s.attempts) > 0 ? Math.round((Number(s.correct) / Number(s.attempts)) * 100) : 0,
      last_attempt: s.last_attempt || null,
    },
    lessons: lessons,
    items: items,
  };
}

module.exports = { assessmentHistory: assessmentHistory, skillDetail: skillDetail };
