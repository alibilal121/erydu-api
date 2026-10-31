// Student-facing read-only curriculum + items + attempt logging.
// All queries are locale-aware via ?lang= and never expose draft items.

const db = require('../../config/database');
const SL = require('./lang');
const srs = require('./srsService');
const availability = require('./gradeAvailability');

// ─────────────────────────────────────────────────────────────
//  Curriculum browse
// ─────────────────────────────────────────────────────────────
async function listGrades(lang = 'en') {
  const [rows] = await db.query(`
    SELECT g.*,
           COALESCE(tt.trans_value, te.trans_value, ${SL.cols('g', 'name', lang)}, g.code) AS name
    FROM school_grades g
    LEFT JOIN translations tt
      ON tt.trans_key = CONCAT('school.grade.', g.code, '.name') AND tt.lang_code = ?
    LEFT JOIN translations te
      ON te.trans_key = CONCAT('school.grade.', g.code, '.name') AND te.lang_code = '${SL.fbLang(lang)}'
    WHERE g.is_active = 1
    ORDER BY g.rank_order
  `, [lang]);
  return rows;
}

async function listSubjectsForGrade(gradeId, lang = 'en', userId = null) {
  // Resolve the student's branch (null for KG–9 or unset)
  let branchId = null;
  if (userId) {
    const [rows] = await db.query(
      'SELECT branch_id FROM school_student_curriculum WHERE user_id = ?',
      [userId]
    );
    branchId = (rows && rows[0] && rows[0].branch_id) || null;
  }
  // Shared subjects have t.branch_id IS NULL; branch-specific terms match the student's branch.
  const [rows] = await db.query(`
    SELECT DISTINCT s.id, s.code, s.color,
           COALESCE(tt.trans_value, te.trans_value, ${SL.cols('s', 'name', lang)}, s.code) AS name,
           (SELECT COUNT(*) FROM school_lessons l
              JOIN school_terms t ON t.id = l.term_id
             WHERE t.grade_id = ? AND t.subject_id = s.id
               AND l.status = 'published') AS lesson_count
    FROM school_subjects s
    JOIN school_terms t ON t.subject_id = s.id AND t.grade_id = ?
    LEFT JOIN translations tt
      ON tt.trans_key = CONCAT('school.subject.', s.code, '.name') AND tt.lang_code = ?
    LEFT JOIN translations te
      ON te.trans_key = CONCAT('school.subject.', s.code, '.name') AND te.lang_code = '${SL.fbLang(lang)}'
    WHERE (t.branch_id IS NULL OR t.branch_id = ?)
    ORDER BY s.code
  `, [gradeId, gradeId, lang, branchId]);
  return rows;
}

async function subjectTree(gradeId, subjectId, lang = 'en', userId = null) {
  const [terms] = await db.query(`
    SELECT t.*, COALESCE(tt.trans_value, te.trans_value, ${SL.cols('t', 'name', lang, ['ar', 'en'])}, t.code) AS name
    FROM school_terms t
    LEFT JOIN translations tt
      ON tt.trans_key = CONCAT('school.term.', t.id, '.name') AND tt.lang_code = ?
    LEFT JOIN translations te
      ON te.trans_key = CONCAT('school.term.', t.id, '.name') AND te.lang_code = '${SL.fbLang(lang)}'
    WHERE t.grade_id = ? AND t.subject_id = ?
    ORDER BY t.rank_order
  `, [lang, gradeId, subjectId]);

  const [units] = await db.query(`
    SELECT u.*, COALESCE(tt.trans_value, te.trans_value, ${SL.cols('u', 'title', lang)}, u.code) AS title
    FROM school_units u
    JOIN school_terms t ON t.id = u.term_id
    LEFT JOIN translations tt
      ON tt.trans_key = CONCAT('school.unit.', u.id, '.title') AND tt.lang_code = ?
    LEFT JOIN translations te
      ON te.trans_key = CONCAT('school.unit.', u.id, '.title') AND te.lang_code = '${SL.fbLang(lang)}'
    WHERE t.grade_id = ? AND t.subject_id = ?
    ORDER BY u.rank_order
  `, [lang, gradeId, subjectId]);

  const [lessons] = await db.query(`
    SELECT l.id, l.unit_id, l.term_id, l.code, l.estimated_minutes, l.rank_order, l.status,
           l.exercise_block_count, l.has_custom_layout, l.content_json_published AS progress_content,
           COALESCE(tt.trans_value, te.trans_value, ${SL.cols('l', 'title', lang)}, l.code) AS title,
           COALESCE(ts.trans_value, ts_en.trans_value, l.summary_ar, '') AS summary,
           (SELECT COUNT(*) FROM school_items i
              WHERE i.lesson_id = l.id AND i.status = 'published') AS item_count,
           CASE WHEN l.content_json_published IS NULL THEN 0
                ELSE JSON_LENGTH(l.content_json_published, '$.blocks')
           END AS block_count
    FROM school_lessons l
    LEFT JOIN school_units u ON u.id = l.unit_id
    JOIN school_terms t ON t.id = l.term_id
    LEFT JOIN translations tt
      ON tt.trans_key = CONCAT('school.lesson.', l.id, '.title') AND tt.lang_code = ?
    LEFT JOIN translations te
      ON te.trans_key = CONCAT('school.lesson.', l.id, '.title') AND te.lang_code = '${SL.fbLang(lang)}'
    LEFT JOIN translations ts
      ON ts.trans_key = CONCAT('school.lesson.', l.id, '.summary') AND ts.lang_code = ?
    LEFT JOIN translations ts_en
      ON ts_en.trans_key = CONCAT('school.lesson.', l.id, '.summary') AND ts_en.lang_code = '${SL.fbLang(lang)}'
    WHERE t.grade_id = ? AND t.subject_id = ? AND l.status = 'published'
    ORDER BY t.rank_order,
             COALESCE(u.rank_order, 9999),
             l.rank_order
  `, [lang, lang, gradeId, subjectId]);

  const taskCatalog=new Map();
  for(const l of lessons){let content=l.progress_content;try{if(typeof content==='string')content=JSON.parse(content)}catch{content=null}
    taskCatalog.set(l.id,require('./lessonActivityPolicy').catalog(content,l.id,require('./schoolChemistryActivities.json')));delete l.progress_content;}
  // ── Per-user progress ──
  //   "done" is real completion: a row in school_lesson_completions.
  //   "in_progress" % comes from lesson_block_answers (partial credit).
  // ── Per-user progress ──
  //   "done" = a row in school_lesson_completions.
  //   "in_progress" % from lesson_block_answers (partial credit).
  //   "new" when no answers and no completion.
  const completedTasksByLesson={};
  let answeredByLesson = {};
  let lastAnsweredByLesson = {};
  let completedByLesson = {};
  const activityByLesson = {};

  if (userId && lessons.length) {
    const ids = lessons.map(l => l.id);

    const [prog] = await db.query(`
      SELECT lesson_id, COUNT(*) AS answered, MAX(updated_at) AS last_at
      FROM lesson_block_answers
      WHERE user_id = ? AND lesson_id IN (?)
      GROUP BY lesson_id
    `, [userId, ids]);
    for (const p of prog) {
      answeredByLesson[p.lesson_id] = p.answered;
      lastAnsweredByLesson[p.lesson_id] = p.last_at;
    }

    const [correctAnswers]=await db.query('SELECT lesson_id,block_id,answer_json FROM lesson_block_answers WHERE user_id=? AND lesson_id IN (?)',[userId,ids]);
    for(const a of correctAnswers){const tasks=taskCatalog.get(a.lesson_id)||[];const t=tasks.find(t=>t.blockId===a.block_id&&t.kind==='answer');if(t)try{const g=require('./lessonActivityPolicy').grade(t,typeof a.answer_json==='string'?JSON.parse(a.answer_json):a.answer_json);if(g.isCorrect&&g.completed!==false)(completedTasksByLesson[a.lesson_id]||=new Set()).add(t.id)}catch{};}
    const [written]=await db.query("SELECT lesson_id,block_id FROM school_lesson_written_reviews WHERE user_id=? AND lesson_id IN (?) AND status='reviewed' AND is_correct=1",[userId,ids]);
    for(const a of written){const id='writing:'+a.block_id;if((taskCatalog.get(a.lesson_id)||[]).some(t=>t.id===id))(completedTasksByLesson[a.lesson_id]||=new Set()).add(id);}
    const [activityRows] = await db.query(`SELECT lesson_id,task_id,content_revision,completed,is_correct,answer_json,task_total,updated_at FROM school_lesson_activity_progress WHERE user_id=? AND lesson_id IN (?) AND kind='answer' ORDER BY updated_at DESC`,[userId,ids]);
    for(const a of activityRows){const t=(taskCatalog.get(a.lesson_id)||[]).find(t=>t.id===a.task_id);if(t)try{const g=require('./lessonActivityPolicy').grade(t,typeof a.answer_json==='string'?JSON.parse(a.answer_json):a.answer_json);if(g.isCorrect&&g.completed!==false)(completedTasksByLesson[a.lesson_id]||=new Set()).add(a.task_id)}catch{}}
    for(const a of activityRows){let entry=activityByLesson[a.lesson_id];if(!entry){entry=activityByLesson[a.lesson_id]={revision:a.content_revision,total:Number(a.task_total)||0,done:0};if(!lastAnsweredByLesson[a.lesson_id]||new Date(a.updated_at)>new Date(lastAnsweredByLesson[a.lesson_id]))lastAnsweredByLesson[a.lesson_id]=a.updated_at}if(a.content_revision===entry.revision&&a.completed)entry.done++;}

    const [comps] = await db.query(`
      SELECT lesson_id, score, passed, completed_at
      FROM school_lesson_completions
      WHERE user_id = ? AND lesson_id IN (?)
    `, [userId, ids]);
    for (const c of comps) {
      completedByLesson[c.lesson_id] = c;
    }
  }

  function statusOf(l) {
    const tasks=taskCatalog.get(l.id)||[],total=tasks.length,done=completedTasksByLesson[l.id]?.size||0;
    if(total){const pct=Math.min(100,Math.floor(done/total*100));return {status:pct===100?'done':(done||answeredByLesson[l.id])?'in_progress':'new',progress:pct,passed:pct===100,score:done/total};}
    // Reading-only lessons do not acquire artificial question progress.
    return {status:lastAnsweredByLesson[l.id]?'in_progress':'new',progress:0,passed:false,score:0};
  }

  return terms.map(t => {
    // ── NEW: lessons attached directly to this term (no unit) ──
    // Books without units (like G1 Islamic) use this path.
    const directLessons = lessons
      .filter(l => l.unit_id === null && l.term_id === t.id)
      .map(l => {
        const st = statusOf(l);
        return {
          ...l,
          answered_count: answeredByLesson[l.id] || 0,
          progress_status: st.status,
          progress_pct: st.progress,
          passed: st.passed,
          score: st.score,
          last_answered_at:
            completedByLesson[l.id]?.completed_at ||
            lastAnsweredByLesson[l.id] ||
            null,
        };
      });

    const realUnits = units
      .filter(u => u.term_id === t.id)
      .map(u => {
        const unitLessons = lessons.filter(l => l.unit_id === u.id).map(l => {
          const st = statusOf(l);
          return {
            ...l,
            answered_count: answeredByLesson[l.id] || 0,
            progress_status: st.status,
            progress_pct: st.progress,
            passed: st.passed,
            score: st.score,
            last_answered_at:
              completedByLesson[l.id]?.completed_at ||
              lastAnsweredByLesson[l.id] ||
              null,
          };
        });
        const total = unitLessons.length;
        const done = unitLessons.filter(l => l.progress_status === 'done').length;
        const started = unitLessons.filter(l => l.progress_status === 'in_progress').length;
        return {
          ...u,
          lessons: unitLessons,
          lesson_count: total,
          done_count: done,
          in_progress_count: started,
          unit_progress: total === 0 ? 0 : Math.round(unitLessons.reduce((sum,l)=>sum+(Number(l.progress_pct)||0),0)/total),
        };
      });

    // ── Synthesize a virtual unit for unit-less books ──
    // The React app reads term.units[].lessons[], so if a book has no
    // units (like G1 Islamic) we wrap direct lessons in a title-less
    // unit. React hides the header when title is null/empty.
    let allUnits = realUnits;
    if (realUnits.length === 0 && directLessons.length > 0) {
      const total = directLessons.length;
      const done = directLessons.filter(l => l.progress_status === 'done').length;
      const started = directLessons.filter(l => l.progress_status === 'in_progress').length;
      allUnits = [{
        id: '__direct__',
        term_id: t.id,
        code: '__direct__',
        title: null,
        title_ar: null,
        title_en: null,
        is_virtual: true,
        rank_order: 0,
        lessons: directLessons,
        lesson_count: total,
        done_count: done,
        in_progress_count: started,
        unit_progress: total === 0 ? 0 : Math.round(directLessons.reduce((sum,l)=>sum+(Number(l.progress_pct)||0),0)/total),
      }];
    }

    return {
      ...t,
      direct_lessons: directLessons,
      direct_lesson_count: directLessons.length,
      units: allUnits,
    };
  });
}

async function getLesson(lessonId, lang = 'en', opts = {}) {
  // Marketplace lesson? (id starts with ml_)
  if (typeof lessonId === 'string' && lessonId.startsWith('ml_')) {
    return getMarketplaceLesson(lessonId, lang, opts);
  }
  const [lessonRows] = await db.query(`
    SELECT l.*,
           u.id AS unit_id, l.term_id,
           u.title_en AS unit_title_en, u.title_ar AS unit_title_ar, u.title_ku AS unit_title_ku,
           u.rank_order AS unit_rank_order,
           t.grade_id, t.subject_id,
           COALESCE(tt.trans_value, te.trans_value, ${SL.cols('l', 'title', lang)}, l.code) AS title,
           COALESCE(tt2.trans_value, te2.trans_value, '') AS summary,
           (SELECT COUNT(*) FROM school_lessons l2
            WHERE l2.term_id = l.term_id
              AND (
                (l.unit_id IS NULL     AND l2.unit_id IS NULL)
                OR (l.unit_id IS NOT NULL AND l2.unit_id = l.unit_id)
              )
              AND l2.status = 'published'
              AND (l2.rank_order < l.rank_order
                   OR (l2.rank_order = l.rank_order AND l2.id <= l.id))) AS lesson_number,
           (SELECT COUNT(*) FROM school_lessons l2
            WHERE l2.term_id = l.term_id
              AND (
                (l.unit_id IS NULL     AND l2.unit_id IS NULL)
                OR (l.unit_id IS NOT NULL AND l2.unit_id = l.unit_id)
              )
              AND l2.status = 'published') AS total_in_unit
    FROM school_lessons l
    LEFT JOIN school_units u ON u.id = l.unit_id
    JOIN school_terms t ON t.id = l.term_id
    LEFT JOIN translations tt
      ON tt.trans_key = CONCAT('school.lesson.', l.id, '.title') AND tt.lang_code = ?
    LEFT JOIN translations te
      ON te.trans_key = CONCAT('school.lesson.', l.id, '.title') AND te.lang_code = '${SL.fbLang(lang)}'
    LEFT JOIN translations tt2
      ON tt2.trans_key = CONCAT('school.lesson.', l.id, '.summary') AND tt2.lang_code = ?
    LEFT JOIN translations te2
      ON te2.trans_key = CONCAT('school.lesson.', l.id, '.summary') AND te2.lang_code = '${SL.fbLang(lang)}'
    WHERE l.id = ? LIMIT 1
  `, [lang, lang, lessonId]);

  if (!lessonRows.length) return null;
  const lesson = lessonRows[0];

  // School lesson body has one authored version. The app's interface locale
  // is used for labels, never for selecting a different lesson body.
  // Preserve the existing JSON exactly: no variant is reselected or stripped
  // during requests, and no extra per-lesson parsing is required here.

  if (lesson.status !== 'published') {
    return { ...lesson, items: [], not_published: true };
  }

  const [items] = await db.query(`
    SELECT i.id, i.code, i.payload_json, i.difficulty, i.bloom_level,
           t.code AS template_code, t.name_en AS template_name, t.genre,
           t.schema_json, t.scoring_json
    FROM school_items i
    JOIN school_template_schemas t ON t.id = i.template_id
    WHERE i.lesson_id = ? AND i.status = 'published'
    ORDER BY i.created_at
  `, [lessonId]);

  const itemIds = items.map(i => i.id);
  let skillsByItem = {};
  if (itemIds.length) {
    const [links] = await db.query(
      `SELECT item_id, skill_id FROM school_item_skills WHERE item_id IN (?)`,
      [itemIds]
    );
    for (const l of links) {
      (skillsByItem[l.item_id] ||= []).push(l.skill_id);
    }
  }

  const [orderedLessons]=await db.query(`SELECT l.id,l.title_ar,l.title_en FROM school_lessons l LEFT JOIN school_units u ON u.id=l.unit_id
    WHERE l.term_id=? AND l.status='published' AND COALESCE(JSON_UNQUOTE(JSON_EXTRACT(l.content_json_published,'$.is_placeholder')),'false')<>'true'
    ORDER BY COALESCE(u.rank_order,9999),l.rank_order,l.id`,[lesson.term_id]);
  const nextIndex=orderedLessons.findIndex(l=>l.id===lessonId)+1;
  return {
    ...lesson,
    next_lesson:nextIndex>0?orderedLessons[nextIndex]||null:null,
    lesson_number: Number(lesson.lesson_number || 1),
    total_in_unit: Number(lesson.total_in_unit || 1),
    items: items.map(i => ({
      id: i.id,
      code: i.code,
      template_code: i.template_code,
      template_name: i.template_name,
      genre: i.genre,
      difficulty: i.difficulty,
      bloom_level: i.bloom_level,
      payload: projectToLang(
        typeof i.payload_json === 'string' ? JSON.parse(i.payload_json) : i.payload_json,
        lang
      ),
      skill_ids: skillsByItem[i.id] || [],
    })),
  };
}

// Reuse the projection helper from itemService

const { projectToLang } = require('./itemService');

// ─────────────────────────────────────────────────────────────
//  Attempt logging
// ─────────────────────────────────────────────────────────────
async function logAttempt(userId, d) {
  const crypto = require('crypto'), clientId = d.client_attempt_id;
  if (clientId != null && (typeof clientId !== 'string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(clientId))) {
    throw Object.assign(new Error('Invalid client attempt id'), {status:400});
  }
  // The caller's retry key is scoped to this authenticated student.
  const digest = clientId ? crypto.createHash('sha256').update(String(userId)+':'+clientId).digest('hex') : null;
  const id = digest ? [digest.slice(0,8),digest.slice(8,12),digest.slice(12,16),digest.slice(16,20),digest.slice(20,32)].join('-') : crypto.randomUUID();
  const {
    item_id, session_id, answer_json, is_correct, score,
    duration_ms, distractor_id, template_code, difficulty_at_time,
  } = d;

  try {
  await db.query(`
    INSERT INTO school_attempts
      (id, user_id, item_id, session_id, answer_json, is_correct, score,
       duration_ms, distractor_id, template_code, difficulty_at_time)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    id, userId, item_id, session_id || null,
    answer_json ? JSON.stringify(answer_json) : null,
    is_correct ? 1 : 0,
    score ?? (is_correct ? 1 : 0),
    duration_ms || null,
    distractor_id || null,
    template_code || null,
    difficulty_at_time || null,
  ]);

  } catch (e) {
    if (clientId && e.code === 'ER_DUP_ENTRY') {
      const [same] = await db.query('SELECT id FROM school_attempts WHERE id=? AND user_id=? AND item_id=?', [id,userId,item_id]);
      if (same.length) return {id,ok:true,replayed:true};
    }
    throw e;
  }

  // Update mastery (best-effort — never fail the request)
  try {
    await updateMasteryForAttempt(userId, item_id, is_correct);
  } catch (e) {
    console.error('[school/attempt] mastery update failed:', e.message);
  }

  // Update spaced-repetition schedule (best-effort)
  try {
    const [links] = await db.query(
      `SELECT skill_id FROM school_item_skills WHERE item_id = ?`,
      [item_id]
    );
    for (const { skill_id } of links) {
      await srs.scheduleNextReview(userId, skill_id, is_correct);
    }
  } catch (e) {
    console.error('[school/attempt] SRS update failed:', e.message);
  }

  return { id, ok: true };
}

async function updateMasteryForAttempt(userId, itemId, isCorrect) {
  const [links] = await db.query(
    `SELECT skill_id FROM school_item_skills WHERE item_id = ?`,
    [itemId]
  );
  if (!links.length) return;

  for (const { skill_id } of links) {
    const [existing] = await db.query(
      `SELECT * FROM school_mastery_states WHERE user_id = ? AND skill_id = ?`,
      [userId, skill_id]
    );

    if (!existing.length) {
      // First attempt
      const alpha = isCorrect ? 2 : 1;
      const beta  = isCorrect ? 1 : 2;
      await db.query(`
        INSERT INTO school_mastery_states
          (user_id, skill_id, state, mastery_score, confidence_a, confidence_b,
           evidence_count, last_correct_at, last_practiced_at)
        VALUES (?, ?, ?, ?, ?, ?, 1, ?, NOW())
      `, [
        userId, skill_id,
        isCorrect ? 'learning' : 'learning',
        isCorrect ? 0.5 : 0.0,
        alpha, beta,
        isCorrect ? new Date() : null,
      ]);
    } else {
      const prev = existing[0];
      const a = Number(prev.confidence_a) + (isCorrect ? 1 : 0);
      const b = Number(prev.confidence_b) + (isCorrect ? 0 : 1);
      const score = a / (a + b);
      const state = score >= 0.85 ? 'mastered'
                  : score >= 0.6 ? 'practiced'
                  : 'learning';
      await db.query(`
        UPDATE school_mastery_states
        SET mastery_score = ?, confidence_a = ?, confidence_b = ?,
            state = ?, evidence_count = evidence_count + 1,
            last_correct_at = ${isCorrect ? 'NOW()' : 'last_correct_at'},
            last_practiced_at = NOW()
        WHERE user_id = ? AND skill_id = ?
      `, [score, a, b, state, userId, skill_id]);
    }
  }
}

// ─────────────────────────────────────────────────────────────
//  User's own progress (for dashboard)
// ─────────────────────────────────────────────────────────────
async function getMyMastery(userId, lang = 'en', opts = {}) {
  // Title: translations table first, then the skill's own title columns, then the code.
  const title = `COALESCE(tt.trans_value, te.trans_value, ${SL.cols('s', 'title', lang)}, s.code)`;
  const joins = `
    LEFT JOIN translations tt
      ON tt.trans_key = CONCAT('school.skill.', s.code, '.title') AND tt.lang_code = ?
    LEFT JOIN translations te
      ON te.trans_key = CONCAT('school.skill.', s.code, '.title') AND te.lang_code = '${SL.fbLang(lang)}'
    LEFT JOIN school_subjects sub ON sub.id = s.subject_id`;
  const [rows] = await db.query(`
    SELECT m.*, s.code, s.grade_id, s.subject_id, s.difficulty,
           ${title} AS title, COALESCE(${SL.cols('sub', 'name', lang)}) AS subject_name
    FROM school_mastery_states m
    JOIN school_skills s ON s.id = m.skill_id
    ${joins}
    WHERE m.user_id = ?
    ORDER BY m.updated_at DESC
  `, [lang, userId]);
  if (!opts.includeUnseen) return rows;

  // Also list the skills of the student's own grade/branch they have not practised yet.
  const [cur] = await db.query(
    `SELECT grade_id, branch_id FROM school_student_curriculum WHERE user_id = ? LIMIT 1`, [userId]);
  if (!cur.length) return rows;
  const seen = new Set(rows.map(r => r.skill_id));
  const [open] = await db.query(`
    SELECT s.id AS skill_id, s.code, s.grade_id, s.subject_id, s.difficulty,
           ${title} AS title, COALESCE(${SL.cols('sub', 'name', lang)}) AS subject_name
    FROM school_skills s
    ${joins}
    WHERE s.grade_id = ? AND s.deprecated_at IS NULL
      AND s.subject_id IN (SELECT t.subject_id FROM school_terms t
                           WHERE t.grade_id = ? AND (t.branch_id IS NULL OR t.branch_id <=> ?))
    ORDER BY s.subject_id, s.code
  `, [lang, cur[0].grade_id, cur[0].grade_id, cur[0].branch_id]);
  const unseen = open.filter(r => !seen.has(r.skill_id)).map(r => ({
    ...r, user_id: userId, state: 'unseen', mastery_score: 0, evidence_count: 0,
  }));
  return rows.concat(unseen);
}

// Enroll user in a grade (or update existing)
async function enroll(userId, gradeId, branchId = null) {
  await availability.assertActive(gradeId);
  await availability.assertBranchActive(gradeId, branchId);
  await db.query(`
    INSERT INTO school_student_curriculum (user_id, grade_id, branch_id)
    VALUES (?, ?, ?)
    ON DUPLICATE KEY UPDATE grade_id = VALUES(grade_id), branch_id = VALUES(branch_id)
  `, [userId, gradeId, branchId]);
  return { ok: true, grade_id: gradeId, branch_id: branchId };
}

async function getMyCurriculum(userId) {
  const [rows] = await db.query(
    `SELECT * FROM school_student_curriculum WHERE user_id = ? LIMIT 1`,
    [userId]
  );
  const base = rows[0] || null;
  if (!base) return null;
  if (!await availability.isActive(base.grade_id)) return null;
  // Library books enter this grade only through an explicit per-student choice.
  base.purchased_books = await require('./schoolLibraryService').books(userId,base.grade_id,true);
  base.library_imports_version = 1;
  return base;
}

async function saveBlockAnswer(userId, lessonId, blockId, isCorrect, answerJson) {
  const payload = answerJson == null ? null : JSON.stringify(answerJson);
  await db.query(`
    INSERT INTO lesson_block_answers (user_id, lesson_id, block_id, is_correct, answer_json)
    VALUES (?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      is_correct = VALUES(is_correct),
      answer_json = VALUES(answer_json),
      updated_at = NOW()
  `, [userId, lessonId, blockId, isCorrect ? 1 : 0, payload]);
  return { ok: true };
}

async function getBlockAnswers(userId, lessonId) {
  const [rows] = await db.query(`
    SELECT block_id, is_correct, answer_json
    FROM lesson_block_answers
    WHERE user_id = ? AND lesson_id = ?
  `, [userId, lessonId]);
  return rows.map(r => ({
    block_id: r.block_id,
    is_correct: !!r.is_correct,
    answer_json: typeof r.answer_json === 'string'
      ? (() => { try { return JSON.parse(r.answer_json); } catch { return null; } })()
      : r.answer_json,
  }));
}

async function getMarketplaceLesson(lessonId, lang = 'en', opts = {}) {
  const [rows] = await db.query(`
    SELECT l.*,
           l.unit_id, l.book_id,
           u.title_ar AS unit_title_ar, u.title_en AS unit_title_en, u.title_ku AS unit_title_ku,
           u.rank_order AS unit_rank_order,
           b.grade_id, b.subject_id,
           b.title_ar AS book_title_ar, b.title_en AS book_title_en,
           (SELECT COUNT(*) FROM marketplace_book_lessons l2
            WHERE l2.book_id = l.book_id AND l2.status = 'published'
              AND (l2.rank_order < l.rank_order OR (l2.rank_order = l.rank_order AND l2.id <= l.id))) AS lesson_number,
           (SELECT COUNT(*) FROM marketplace_book_lessons l2
            WHERE l2.book_id = l.book_id AND l2.status = 'published') AS total_in_unit
    FROM marketplace_book_lessons l
    LEFT JOIN marketplace_book_units u ON u.id = l.unit_id
    JOIN marketplace_books b ON b.id = l.book_id
    WHERE l.id = ? AND l.status = 'published' LIMIT 1
  `, [lessonId]);

  if (!rows.length) return null;
  const l = rows[0];

  // The School and Marketplace viewers must use the *same* entitlement:
  // permanent purchase OR active Pro. An old purchase-only lookup blocked
  // Pro members who opened a Marketplace lesson using the School player.
  const userId = opts.userId;
  const role = opts.role;
  if (role !== 'admin' && role !== 'developer') {
    const marketplace = require('../marketplaceService');
    if (!userId || !(await marketplace.canReadBook(userId, l.book_id))) {
      return { __not_purchased: true };
    }
  }

  const [bookLessons]=await db.query("SELECT id,title_ar,title_en FROM marketplace_book_lessons WHERE book_id=? AND status='published' ORDER BY rank_order,id",[l.book_id]);
  const position=bookLessons.findIndex(row=>row.id===lessonId);
  return {
    ...l,
    next_lesson:position>=0?bookLessons[position+1]||null:null,
    term_id: l.book_id,
    title: l.title_ar || l.title_en || l.title_ku,
    summary: l.summary_ar || '',
    source: 'marketplace',
  };
}

module.exports = {
  listGrades, listSubjectsForGrade, subjectTree,
  getLesson, logAttempt, getMyMastery, updateMasteryForAttempt, enroll, getMyCurriculum,
  saveBlockAnswer, getBlockAnswers,
};
