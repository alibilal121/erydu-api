const db = require('../../config/database');
const { pickColumns, setClause } = require('../../utils/safeColumns');
const crypto = require('crypto');
const itemSvc = require('./itemService');
const SL = require('./lang');
const uuid = () => crypto.randomUUID();

// ── i18n helper — writes to the shared `translations` table ──
async function upsertAssessmentTranslations(code, translations) {
  if (!translations || typeof translations !== 'object') return;
  for (const [field, langs] of Object.entries(translations)) {
    if (!langs || typeof langs !== 'object') continue;
    const key = `school.assessment.${code}.${field}`;
    for (const [lang, value] of Object.entries(langs)) {
      if (value === undefined || value === null) continue;
      await db.query(
        `INSERT INTO translations (lang_code, trans_key, trans_value, context)
         VALUES (?, ?, ?, 'school.assessment')
         ON DUPLICATE KEY UPDATE trans_value = VALUES(trans_value)`,
        [lang, key, String(value)]
      );
    }
  }
}

// ── i18n lookup — joins translations for the title ──
// Falls back to school_assessments.title_en if no translation row exists.
function localizedSelect(lang = 'en') {
  return `
    SELECT a.*, p.marketplace_book_id, p.year AS exam_year, p.round_code,
           p.ai_enabled, p.human_required, JSON_LENGTH(p.paper_json, '$.groups') AS paper_group_count,
           COALESCE(tt.trans_value, te.trans_value, ${SL.cols('a', 'title', lang, ['ar', 'en'])}, a.code) AS title,
           (SELECT COUNT(*) FROM school_assessment_blueprints b WHERE b.assessment_id = a.id) AS blueprint_count,
           (SELECT COUNT(*) FROM school_assessment_attempts at WHERE at.assessment_id = a.id) AS attempt_count,
           (SELECT COUNT(*) FROM school_assessment_attempts at WHERE at.assessment_id = a.id AND at.submitted_at IS NOT NULL) AS completed_count
    FROM school_assessments a
    LEFT JOIN school_assessment_papers p ON p.assessment_id = a.id
    LEFT JOIN translations tt
      ON tt.trans_key = CONCAT('school.assessment.', a.code, '.title')
     AND tt.lang_code = ?
    LEFT JOIN translations te
      ON te.trans_key = CONCAT('school.assessment.', a.code, '.title')
     AND te.lang_code = '${SL.fbLang(lang)}'
  `;
}

// ─────────────────────────────────────────────────────────────
//  CRUD
// ─────────────────────────────────────────────────────────────
async function list(f = {}, lang = 'en') {
  const conds = [], params = [lang];
  if (f.gradeId)   { conds.push('a.grade_id = ?');   params.push(f.gradeId); }
  if (f.subjectId) { conds.push('a.subject_id = ?'); params.push(f.subjectId); }
  if (f.status)    { conds.push('a.status = ?');     params.push(f.status); }
  const where = conds.length ? 'WHERE ' + conds.join(' AND ') : '';

  const [rows] = await db.query(`
    ${localizedSelect(lang)}
    ${where}
    ORDER BY a.created_at DESC
  `, params);
  return rows;
}

async function getById(id, lang = 'en') {
  const [rows] = await db.query(
    `${localizedSelect(lang)} WHERE a.id = ? LIMIT 1`,
    [lang, id]
  );
  if (!rows.length) return null;

  const [blueprints] = await db.query(
    `SELECT b.*, COALESCE(tt.trans_value, te.trans_value, ${SL.cols('s', 'title', lang)}, s.code) AS skill_title, s.code AS skill_code
     FROM school_assessment_blueprints b
     LEFT JOIN school_skills s ON s.id = b.skill_id
     LEFT JOIN translations tt ON tt.trans_key = CONCAT('school.skill.', s.code, '.title') AND tt.lang_code = '${SL.norm(lang)}'
     LEFT JOIN translations te ON te.trans_key = CONCAT('school.skill.', s.code, '.title') AND te.lang_code = '${SL.fbLang(lang)}'
     WHERE b.assessment_id = ?`,
    [id]
  );

  return { ...rows[0], blueprints, paper_config: await require('./writtenPaperService').get(id) };
}

async function create(d) {
  const id = d.id || uuid();
  await db.query(`
    INSERT INTO school_assessments
      (id, grade_id, subject_id, code, title_ar, title_en, kind, duration_minutes, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    id, d.grade_id || null, d.subject_id || null,
    d.code, d.title_ar || d.code, d.title_en || d.code,
    d.kind || 'mock_exam', d.duration_minutes ?? 60,
    d.status || 'draft',
  ]);
  // If caller passed translations: { title: { en, ar, ku } } → write to translations table
  if (d.translations) {
    await upsertAssessmentTranslations(d.code, d.translations);
  }
  return getById(id);
}

async function update(id, d) {
  const cols = await pickColumns('school_assessments', d, ['blueprints', 'translations']);
  if (cols.length) {
    const sets = setClause(cols);
    const vals = cols.map(c => d[c]);
    await db.query(`UPDATE school_assessments SET ${sets} WHERE id = ?`, [...vals, id]);
  }
  const existing = await getById(id);
  if (existing && d.translations) {
    await upsertAssessmentTranslations(existing.code, d.translations);
  }
  return getById(id);
}

async function remove(id) {
  const [r] = await db.query(`DELETE FROM school_assessments WHERE id = ?`, [id]);
  return r.affectedRows > 0;
}

// ─────────────────────────────────────────────────────────────
//  Blueprints
// ─────────────────────────────────────────────────────────────
async function addBlueprint(assessmentId, d) {
  const id = d.id || uuid();
  await db.query(`
    INSERT INTO school_assessment_blueprints
      (id, assessment_id, skill_id, item_count, weight, difficulty_min, difficulty_max)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, [
    id, assessmentId, d.skill_id || null,
    d.item_count ?? 1, d.weight ?? 1.0,
    d.difficulty_min ?? 1.00, d.difficulty_max ?? 5.00,
  ]);
  return (await getById(assessmentId)).blueprints.find(b => b.id === id);
}

async function updateBlueprint(blueprintId, d) {
  const cols = await pickColumns('school_assessment_blueprints', d, ['assessment_id']);
  if (!cols.length) return null;
  const sets = setClause(cols);
  const vals = cols.map(c => d[c]);
  await db.query(`UPDATE school_assessment_blueprints SET ${sets} WHERE id = ?`, [...vals, blueprintId]);
  const [rows] = await db.query(`SELECT * FROM school_assessment_blueprints WHERE id = ?`, [blueprintId]);
  return rows[0];
}

async function removeBlueprint(blueprintId) {
  const [r] = await db.query(`DELETE FROM school_assessment_blueprints WHERE id = ?`, [blueprintId]);
  return r.affectedRows > 0;
}

// ─────────────────────────────────────────────────────────────
//  Auto-select items matching the blueprint
// ─────────────────────────────────────────────────────────────
async function autoSelectItems(assessmentId) {
  const assessment = await getById(assessmentId);
  if (!assessment) throw new Error('Assessment not found');
  if (assessment.paper_config) return { items: [{item_id:`paper:${assessmentId}`,template_code:'written_paper',code:assessment.code}],warnings:[],total:1 };
  if (!assessment.blueprints || assessment.blueprints.length === 0) {
    return { items: [], warnings: ['No blueprints defined'] };
  }

  const picked = [];
  const warnings = [];

  for (const bp of assessment.blueprints) {
    const target = Number(bp.item_count || 1);
    const conds = ['i.status = "published"'];
    const params = [];

    if (bp.skill_id) {
      conds.push('EXISTS (SELECT 1 FROM school_item_skills is_ WHERE is_.item_id = i.id AND is_.skill_id = ?)');
      params.push(bp.skill_id);
    }
    if (bp.difficulty_min != null) { conds.push('i.difficulty >= ?'); params.push(bp.difficulty_min); }
    if (bp.difficulty_max != null) { conds.push('i.difficulty <= ?'); params.push(bp.difficulty_max); }

    const [candidates] = await db.query(`
      SELECT i.id, i.code, i.difficulty, i.payload_json, i.template_id,
             t.code AS template_code
      FROM school_items i
      JOIN school_template_schemas t ON t.id = i.template_id
      WHERE ${conds.join(' AND ')}
      ORDER BY RAND()
      LIMIT ?
    `, [...params, target]);

    if (candidates.length < target) {
      const skillLabel = bp.skill_title || bp.skill_code || '(any skill)';
      warnings.push(`Only ${candidates.length}/${target} items available for "${skillLabel}"`);
    }

    for (const c of candidates) {
      picked.push({
        item_id: c.id,
        template_id: c.template_id,
        template_code: c.template_code,
        code: c.code,
        difficulty: c.difficulty,
        bp_id: bp.id,
        bp_skill_id: bp.skill_id,
        bp_weight: bp.weight,
      });
    }
  }

  // Dedupe if the same item matched two blueprints
  const seen = new Set();
  const unique = picked.filter(p => {
    if (seen.has(p.item_id)) return false;
    seen.add(p.item_id);
    return true;
  });

  return { items: unique, warnings, total: unique.length };
}

// ─────────────────────────────────────────────────────────────
//  Build manifest — stores the selected items on the assessment
// ─────────────────────────────────────────────────────────────
async function buildManifest(assessmentId) {
  const selection = await autoSelectItems(assessmentId);
  const assessment = await getById(assessmentId);

  // Store picked item ids inside the JSON column on blueprints? No —
  // we store in a dedicated spot: use the code field of the assessment
  // as a manifest cache? Simpler: store manifest as JSON in a synthetic field.
  // Since school_assessments has no manifest column, we persist item ids
  // by writing them into school_bundle_items (reused as "assessment items").
  //
  // Actually cleaner: reuse school_assessment_blueprints by adding a
  // "picked_item_ids" text column? That requires a schema change we shouldn't do.
  //
  // Best available: store the picked items in activity via answer_json when
  // the attempt is created. For now we return the selection to the client,
  // and the assessment attempt creation will call autoSelectItems fresh.

  return { assessment, selection };
}

// ─────────────────────────────────────────────────────────────
//  Attempt runner
// ─────────────────────────────────────────────────────────────
async function startAttempt(userId, assessmentId) {
  const assessment = await getById(assessmentId);
  if (!assessment) throw new Error('Assessment not found');
  if (assessment.status !== 'published') throw new Error('Assessment not published');

  await require('./assessmentAccess').assertAccess(userId, assessment);

  // Look for an existing unfinished attempt
  const [existing] = await db.query(`
    SELECT id, started_at, answers_json
    FROM school_assessment_attempts
    WHERE user_id = ? AND assessment_id = ? AND submitted_at IS NULL
    ORDER BY started_at DESC LIMIT 1
  `, [userId, assessmentId]);

  if (existing.length) {
    const attempt = existing[0];
    let stored = {};
    try { stored = typeof attempt.answers_json === 'string'
            ? JSON.parse(attempt.answers_json) : (attempt.answers_json || {}); }
    catch { stored = {}; }
    return {
      attempt_id: attempt.id, resumed: true,
      answers: Array.isArray(stored.answers) ? stored.answers : [],
      started_at: attempt.started_at,
      total_items: (stored.item_ids || []).length,
    };
  }

  // Fresh attempt: pick items
  const { items, warnings } = await autoSelectItems(assessmentId);
  const id = uuid();
  await db.query(`
    INSERT INTO school_assessment_attempts
      (id, assessment_id, user_id, started_at, answers_json)
    VALUES (?, ?, ?, NOW(), ?)
  `, [id, assessmentId, userId, JSON.stringify({ item_ids: items.map(i => i.item_id), answers: [], ...(assessment.paper_config ? {paper_snapshot:assessment.paper_config.paper} : {}) })]);

  return {
    attempt_id: id,
    resumed: false,
    started_at: new Date(),
    warnings,
    total_items: items.length,
  };
}

async function getAttempt(attemptId, lang = 'en') {
  const [rows] = await db.query(`
    SELECT * FROM school_assessment_attempts WHERE id = ? LIMIT 1
  `, [attemptId]);
  if (!rows.length) return null;
  const attempt = rows[0];

  let stored = {};
  try { stored = typeof attempt.answers_json === 'string'
          ? JSON.parse(attempt.answers_json) : (attempt.answers_json || {}); }
  catch { stored = {}; }

  const itemIds = stored.item_ids || [];

  // Load item payloads (projected to lang)
  const items = [];
  for (const id of itemIds) {
    if (id.startsWith('paper:')) {
      const cfg = await require('./writtenPaperService').get(attempt.assessment_id);
      if (cfg) items.push({id,code:attempt.assessment_id,template_code:'written_paper',payload:require('./writtenPaperService').publicPaper(stored.paper_snapshot || cfg.paper)});
      continue;
    }
    const item = await itemSvc.getById(id, lang);
    if (!item) continue;
    items.push({
      id: item.id,
      code: item.code,
      template_code: item.template_code,
      payload: item.payload_projected,
      difficulty: item.difficulty,
    });
  }

  const assessment = await getById(attempt.assessment_id, lang);
  let report = null;
  if (attempt.submitted_at && attempt.report_json) {
    try { report = typeof attempt.report_json === 'string' ? JSON.parse(attempt.report_json) : attempt.report_json; }
    catch { report = null; }
  }
  return {
    attempt_id: attemptId,
    assessment_id: attempt.assessment_id,
    assessment_title: assessment?.title || null,
    duration_minutes: assessment?.duration_minutes || 60,
    user_id: attempt.user_id,
    started_at: attempt.started_at,
    server_now: new Date(),
    submitted_at: attempt.submitted_at,
    score: attempt.score,
    max_score: attempt.max_score,
    items,
    answers: stored.answers || [],
    report,
  };
}

// Save the running answers (owner only, unsubmitted attempts only).
async function saveProgress(attemptId, userId, answers) {
  const [rows] = await db.query(
    `SELECT answers_json, submitted_at FROM school_assessment_attempts WHERE id = ? AND user_id = ? LIMIT 1`,
    [attemptId, userId]
  );
  if (!rows.length) throw Object.assign(new Error('Attempt not found'), { status: 404 });
  if (rows[0].submitted_at) throw Object.assign(new Error('Attempt already submitted'), { status: 409 });
  let stored = {};
  try { stored = typeof rows[0].answers_json === 'string'
          ? JSON.parse(rows[0].answers_json) : (rows[0].answers_json || {}); }
  catch { stored = {}; }
  const clean = (Array.isArray(answers) ? answers : [])
    .filter(a => a && typeof a.item_id === 'string')
    .map(a => ({ item_id: a.item_id, answer_json: a.answer_json || {} }));
  await db.query(
    `UPDATE school_assessment_attempts SET answers_json = ? WHERE id = ? AND user_id = ? AND submitted_at IS NULL`,
    [JSON.stringify({ ...stored, item_ids: stored.item_ids || [], answers: clean }), attemptId, userId]
  );
  return { ok: true, saved: clean.length };
}

// Only the attempt's owner can submit it, and only once.
async function submitAttempt(attemptId, answers, userId, lang = 'en') {
  const [rows] = await db.query(
    `SELECT * FROM school_assessment_attempts WHERE id = ? AND user_id = ? LIMIT 1`,
    [attemptId, userId]
  );
  if (!rows.length) throw Object.assign(new Error('Attempt not found'), { status: 404 });
  const attempt = rows[0];
  if (attempt.submitted_at) throw Object.assign(new Error('Attempt already submitted'), { status: 409 });

  let stored = {};
  try { stored = typeof attempt.answers_json === 'string'
          ? JSON.parse(attempt.answers_json) : (attempt.answers_json || {}); }
  catch { stored = {}; }

  if (stored.paper_snapshot || (await require('./writtenPaperService').get(attempt.assessment_id))) {
    return require('./writtenPaperService').submit(attempt, answers, userId);
  }

  const itemIds = stored.item_ids || [];
  const items = [];
  for (const id of itemIds) {
    const item = await itemSvc.getById(id, 'en');
    if (item) {
      // The localized view is only used for the review text; scoring stays on the English payload.
      const localized = lang === 'en' ? item : await itemSvc.getById(id, lang).catch(() => item);
      item._review = reviewFor(item, localized || item);
      items.push(item);
    }
  }

  // Score each answer
  let score = 0;
  const maxScore = items.length;
  const perItem = [];
  const answerMap = {};
  for (const a of answers || []) answerMap[a.item_id] = a;

  for (const item of items) {
    const a = answerMap[item.id] || {};
    const correct = computeCorrect(item, a);
    const pts = correct ? 1 : 0;
    score += pts;
    perItem.push({
      item_id: item.id,
      code: item.code,
      template_code: item.template_code,
      user_answer: a.answer_json || null,
      answered: Object.keys(a.answer_json || {}).length > 0,
      correct,
      points: pts,
      ...item._review,
    });
  }

  // Skill breakdown from linked skills
  const skillBreakdown = {};
  for (const item of items) {
    const [links] = await db.query(
      `SELECT skill_id FROM school_item_skills WHERE item_id = ?`, [item.id]
    );
    for (const l of links) {
      const sk = skillBreakdown[l.skill_id] ||= { correct: 0, total: 0, title: await skillTitle(l.skill_id, lang) };
      const p = perItem.find(p => p.item_id === item.id);
      sk.total += 1;
      if (p?.correct) sk.correct += 1;
    }
  }

  const [upd] = await db.query(`
    UPDATE school_assessment_attempts
    SET submitted_at = NOW(), score = ?, max_score = ?, answers_json = ?, report_json = ?
    WHERE id = ? AND user_id = ? AND submitted_at IS NULL
  `, [
    score, maxScore,
    JSON.stringify({ item_ids: itemIds, answers }),
    JSON.stringify({ per_item: perItem, skills: skillBreakdown }),
    attemptId, userId,
  ]);
  // A parallel submit got there first.
  if (!upd.affectedRows) throw Object.assign(new Error('Attempt already submitted'), { status: 409 });

  // Exam answers count as evidence for the student's mastery of each linked skill (best-effort).
  try {
    const studentSvc = require('./studentService');
    const srs = require('./srsService');
    for (const p of perItem) {
      if (!p.answered) continue;
      await studentSvc.updateMasteryForAttempt(userId, p.item_id, p.correct);
      const [links] = await db.query(`SELECT skill_id FROM school_item_skills WHERE item_id = ?`, [p.item_id]);
      for (const l of links) {
        // Same rule as lesson practice: a skill enters spaced review once mastery is high enough.
        await srs.scheduleNextReview(userId, l.skill_id, p.correct);
      }
    }
  } catch (e) { console.error('[school/assessment] mastery update failed:', e.message); }

  return {
    attempt_id: attemptId,
    score, max_score: maxScore,
    percent: maxScore > 0 ? Math.round((score / maxScore) * 100) : 0,
    report: { per_item: perItem, skills: skillBreakdown },
  };
}

async function skillTitle(skillId, lang) {
  const col = ['ar', 'ku'].includes(lang) ? `title_${lang}` : 'title_en';
  const [r] = await db.query(
    `SELECT COALESCE(NULLIF(${col}, ''), NULLIF(title_en, ''), NULLIF(title_ar, ''), code) AS t FROM school_skills WHERE id = ?`,
    [skillId]);
  return r[0]?.t || null;
}

// Text for the review screen: the question, the right answer and the explanation (MCQ and fill-in).
function reviewFor(item, localized) {
  const lp = localized.payload_projected || {};
  const ep = item.payload_projected || item.payload_json || {};
  const out = { question: lp.question || lp.text || lp.prompt || null, explanation: lp.explanation || null };
  if (item.template_code === 'mcq') {
    out.options = Array.isArray(lp.options) ? lp.options : null;
    out.correct_index = Number(ep.correct_index);
  }
  return out;
}

function computeCorrect(item, answer) {
  const payload = item.payload_projected || item.payload_json || {};
  const ans = answer.answer_json || {};

  switch (item.template_code) {
    case 'mcq':
      return Number(ans.selected_index) === Number(payload.correct_index);

    case 'fill_blank': {
      const blanks = payload.blanks || [];
      const vals = ans.values || [];
      return blanks.every((b, i) => {
        const accepted = (b.accepted_answers || []).map(String);
        const cs = !!b.case_sensitive;
        const v = cs ? String(vals[i] || '').trim() : String(vals[i] || '').trim().toLowerCase();
        return accepted.some(a => (cs ? a : a.toLowerCase()) === v);
      });
    }

    case 'drag_match': {
      const pairs = payload.correct_pairs || [];
      const m = ans.matches || {};
      // All pairs must be present and correct
      if (Object.keys(m).length !== pairs.length) return false;
      return pairs.every(([l, r]) => Number(m[String(l)]) === Number(r));
    }

    case 'sorting': {
      const items = payload.items || [];
      const a = ans.assignments || {};
      // Every item assigned to the correct category
      return items.every((it, i) => Number(a[String(i)]) === Number(it.category_index));
    }

    case 'step_solver': {
      const steps = payload.steps || [];
      const vals = ans.values || [];
      const norm = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
      return steps.every((s, i) => {
        const accepted = (s.accepted_answers || []).map(norm);
        return accepted.includes(norm(vals[i]));
      });
    }

    case 'timed_mock':
      // Container item — treated as auto-correct when acknowledged
      return !!ans.acknowledged || !!ans.is_correct;

    default:
      // Fallback: trust client-side is_correct if provided
      return !!ans.is_correct;
  }
}

module.exports = {
  list, getById, create, update, remove,
  addBlueprint, updateBlueprint, removeBlueprint,
  autoSelectItems, buildManifest,
  startAttempt, getAttempt, saveProgress, submitAttempt,
};
