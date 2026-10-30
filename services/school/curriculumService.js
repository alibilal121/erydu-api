const db = require('../../config/database');
const { pickColumns, setClause } = require('../../utils/safeColumns');
const crypto = require('crypto');

// ── Compute cached flags from content JSON ──
const _EX_BLOCKS = new Set(['custom.trueFalse','custom.matching','custom.quiz','custom.exercise']);
function computeLessonFlags(content) {
  const blocks = Array.isArray(content?.blocks) ? content.blocks : [];
  const exercise_block_count = blocks.filter(b => _EX_BLOCKS.has(b.type)).length;
  const has_custom_layout = content?.layout?.html ? 1 : 0;
  return { exercise_block_count, has_custom_layout };
}



// ── Computed lesson status (draft / modified / published / archived) ──
// Matches Strapi's 3-state model:
//   draft       — never published (or unpublished with no snapshot)
//   modified    — has a published version, draft differs → pending changes
//   published   — snapshot matches draft
//   archived    — retired
function computeLessonStatus(row) {
  if (row.status === 'archived') return 'archived';
  if (row.status === 'draft') return 'draft';
  if (row.status === 'published') {
    // Normalize both to comparable strings — the driver can return
    // either an object or a string depending on the column and version.
    const norm = (v) => {
      if (v == null) return '';
      if (typeof v === 'string') {
        // Already a string — canonicalize by parsing + re-stringifying
        try { return JSON.stringify(JSON.parse(v)); } catch { return v; }
      }
      try { return JSON.stringify(v); } catch { return String(v); }
    };
    const draft = norm(row.content_json);
    const live  = norm(row.content_json_published);
    if (!live) return 'draft';
    if (draft !== live) return 'modified';
    return 'published';
  }
  return row.status;
}



// ── Lesson content validation ──────────────────────────────────
const ALLOWED_BLOCK_TYPES = new Set([
  // Core
  'heading', 'paragraph', 'custom.image', 'custom.video', 'custom.audio',
  // Structure
  'custom.exercise', 'custom.callout', 'divider',
  // Interactive
  'custom.trueFalse', 'custom.matching', 'custom.flashcards', 'custom.quiz',
  'custom.writing',
  // Game blocks
  'custom.dragWords', 'custom.fillBlanks', 'custom.typeAnswer', 'custom.categorize', 'custom.sortOrder', 'custom.memory', 'custom.hotspot', 'custom.estimate', 'custom.speedQuiz', 'custom.balloonPop', 'custom.mysteryBoxes'
,
  // Three lesson games
  'custom.answerCatcher', 'custom.snakeKnowledge', 'custom.answerCannon']);

function validateLessonContent(content) {
  const errors = [];

  if (!content || typeof content !== 'object') {
    return ['content must be an object'];
  }
  if (!Array.isArray(content.blocks)) {
    return ['content.blocks must be an array'];
  }
  if (content.blocks.length > 500) {
    errors.push(`too many blocks (max 500, got ${content.blocks.length})`);
  }

  const seenIds = new Set();

  content.blocks.forEach((b, i) => {
    const at = `blocks[${i}]`;

    if (!b || typeof b !== 'object') { errors.push(`${at}: not an object`); return; }
    if (!b.id || typeof b.id !== 'string') errors.push(`${at}: missing id`);
    else if (seenIds.has(b.id)) errors.push(`${at}: duplicate id "${b.id}"`);
    else seenIds.add(b.id);

    if (!b.type || !ALLOWED_BLOCK_TYPES.has(b.type)) {
      errors.push(`${at}: unknown type "${b.type}"`);
      return;
    }

    if (b.type === 'heading' || b.type === 'paragraph') {
      if (!Array.isArray(b.content) || !b.content[0] || typeof b.content[0].text !== 'string') {
        errors.push(`${at}: ${b.type} needs content[0].text`);
      }
    }

    if (b.type === 'custom.image' || b.type === 'custom.video' || b.type === 'custom.audio') {
      if (!b.props || typeof b.props.url !== 'string') {
        errors.push(`${at}: ${b.type} needs props.url`);
      } else if (b.props.url && !/^(https?:\/\/|\/)/.test(b.props.url)) {
        errors.push(`${at}: url must start with http://, https://, or /`);
      }
    }

    if (b.type === 'custom.exercise') {
      if (!b.props || typeof b.props.exercise_id !== 'string' || !b.props.exercise_id) {
        errors.push(`${at}: custom.exercise needs props.exercise_id`);
      }
    }

    if (b.type === 'custom.callout') {
      if (!b.props || !['tip', 'info', 'warning'].includes(b.props.kind)) {
        errors.push(`${at}: callout.kind must be tip / info / warning`);
      }
      if (!b.props || typeof b.props.text !== 'string') {
        errors.push(`${at}: callout needs props.text`);
      }
    }

    // ── Interactive blocks ──
    if (b.type === 'custom.trueFalse') {
      if (!b.props || typeof b.props.question !== 'string' || !b.props.question.trim()) {
        errors.push(`${at}: trueFalse needs props.question`);
      }
      if (!b.props || typeof b.props.answer !== 'boolean') {
        errors.push(`${at}: trueFalse needs props.answer (true/false)`);
      }
    }

    if (b.type === 'custom.matching') {
      if (!b.props || !Array.isArray(b.props.pairs) || b.props.pairs.length < 2) {
        errors.push(`${at}: matching needs at least 2 pairs`);
      } else {
        b.props.pairs.forEach((p, pi) => {
          if (!p || typeof p.left !== 'string' || typeof p.right !== 'string') {
            errors.push(`${at}.pairs[${pi}]: needs {left, right} strings`);
          }
        });
      }
    }

    if (b.type === 'custom.flashcards') {
      if (!b.props || !Array.isArray(b.props.cards) || b.props.cards.length < 1) {
        errors.push(`${at}: flashcards needs at least 1 card`);
      } else {
        b.props.cards.forEach((c, ci) => {
          if (!c || typeof c.front !== 'string' || typeof c.back !== 'string') {
            errors.push(`${at}.cards[${ci}]: needs {front, back} strings`);
          }
        });
      }
    }

    if (b.type === 'custom.quiz') {
      if (!b.props || typeof b.props.question !== 'string' || !b.props.question.trim()) {
        errors.push(`${at}: quiz needs props.question`);
      }
      if (!b.props || !Array.isArray(b.props.options) || b.props.options.length < 2) {
        errors.push(`${at}: quiz needs at least 2 options`);
      }
      if (!b.props || typeof b.props.answerIndex !== 'number' ||
          b.props.answerIndex < 0 ||
          (Array.isArray(b.props.options) && b.props.answerIndex >= b.props.options.length)) {
        errors.push(`${at}: quiz.answerIndex must be a valid index into options`);
      }
    }
  });

  // ── Optional custom layout (HTML + CSS only, no JS) ──
  if (content.layout !== undefined && content.layout !== null) {
    const L = content.layout;
    if (typeof L !== 'object' || Array.isArray(L)) {
      errors.push('content.layout must be an object');
    } else {
      if (L.html != null && typeof L.html !== 'string') errors.push('layout.html must be a string');
      if (L.css  != null && typeof L.css  !== 'string') errors.push('layout.css must be a string');
      if (typeof L.html === 'string' && L.html.length > 200000) errors.push('layout.html too large (max 200 KB)');
      if (typeof L.css  === 'string' && L.css.length  >  100000) errors.push('layout.css too large (max 100 KB)');

      if (typeof L.html === 'string' && L.html) {
        if (/<\s*script\b/i.test(L.html))
          errors.push('layout.html must not contain <script> tags');
        if (/<\s*iframe\b/i.test(L.html))
          errors.push('layout.html must not contain <iframe> tags');
        if (/<\s*(object|embed)\b/i.test(L.html))
          errors.push('layout.html must not contain <object> or <embed>');
        if (/\son[a-z]+\s*=/i.test(L.html))
          errors.push('layout.html must not use inline event handlers (onclick, onload, etc.)');
        if (/javascript\s*:/i.test(L.html))
          errors.push('layout.html must not contain javascript: URLs');
        if (/<\s*meta\b|<\s*link\b|<\s*base\b/i.test(L.html))
          errors.push('layout.html must not contain <meta>, <link>, or <base>');
      }

      if (typeof L.css === 'string' && L.css) {
        if (/@import/i.test(L.css))
          errors.push('layout.css must not use @import');
        if (/url\s*\(\s*['"]?\s*javascript:/i.test(L.css))
          errors.push('layout.css must not use javascript: URLs');
        if (/expression\s*\(/i.test(L.css))
          errors.push('layout.css must not use CSS expressions');

      // Every CSS rule must be scoped so it can't bleed into other lessons.
      // (Warning only — the wrapped container also isolates it visually.)
    }
  }
  }

  return errors;
}

const uuid = () => crypto.randomUUID();

// ─────────────────────────────────────────────────────────────
//  Translation helpers — keys are school.<entity>.<code>.<field>
// ─────────────────────────────────────────────────────────────
async function upsertTranslations(context, code, translations) {
  // translations = { name: { en: 'Primary', ar: 'الابتدائية', ku: '...' }, ... }
  if (!translations || typeof translations !== 'object') return;
  for (const [field, langs] of Object.entries(translations)) {
    if (!langs || typeof langs !== 'object') continue;
    const key = `school.${context}.${code}.${field}`;
    for (const [lang, value] of Object.entries(langs)) {
      if (value === undefined || value === null) continue;
      await db.query(
        `INSERT INTO translations (lang_code, trans_key, trans_value, context)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE trans_value = VALUES(trans_value)`,
        [lang, key, String(value), `school.${context}`]
      );
    }
  }
}

function localizedSelect(table, alias, codeField, lang, order) {
  // Returns SQL joining translations for a single name/title field
  return `
    SELECT ${alias}.*,
           COALESCE(t_target.trans_value, t_en.trans_value) AS name
    FROM ${table} ${alias}
    LEFT JOIN translations t_target
      ON t_target.trans_key = CONCAT('school.', '${alias}', '.', ${alias}.${codeField}, '.name')
     AND t_target.lang_code = ?
    LEFT JOIN translations t_en
      ON t_en.trans_key = CONCAT('school.', '${alias}', '.', ${alias}.${codeField}, '.name')
     AND t_en.lang_code = 'en'
    ${order ? 'ORDER BY ' + order : ''}
  `;
}

// ─────────────────────────────────────────────────────────────
//  Generic helpers
// ─────────────────────────────────────────────────────────────
async function getById(t, id) {
  const [rows] = await db.query(`SELECT * FROM ${t} WHERE id = ? LIMIT 1`, [id]);
  return rows[0] || null;
}
async function updateRow(t, id, data) {
  // Only real, writable columns of the table (request keys are not trusted).
  const cols = await pickColumns(t, data, ['translations']);
  if (!cols.length) return getById(t, id);
  const sets = setClause(cols);
  const vals = cols.map(c => data[c]);
  await db.query(`UPDATE ${t} SET ${sets} WHERE id = ?`, [...vals, id]);
  return getById(t, id);
}
async function deleteRow(t, id) {
  const [r] = await db.query(`DELETE FROM ${t} WHERE id = ?`, [id]);
  return r.affectedRows > 0;
}

// ─────────────────────────────────────────────────────────────
//  STAGES
// ─────────────────────────────────────────────────────────────
const Stages = {
  list: async (lang = 'en') => {
    const [rows] = await db.query(`
      SELECT s.*,
             COALESCE(t_target.trans_value, t_en.trans_value, s.code) AS name
      FROM school_stages s
      LEFT JOIN translations t_target
        ON t_target.trans_key = CONCAT('school.stage.', s.code, '.name')
       AND t_target.lang_code = ?
      LEFT JOIN translations t_en
        ON t_en.trans_key = CONCAT('school.stage.', s.code, '.name')
       AND t_en.lang_code = 'en'
      ORDER BY s.rank_order ASC, s.created_at ASC
    `, [lang]);
    return rows;
  },
  get: (id) => getById('school_stages', id),
  create: async (d) => {
    const id = d.id || uuid();
    await db.query(
      `INSERT INTO school_stages (id, code, rank_order) VALUES (?, ?, ?)`,
      [id, d.code, d.rank_order ?? 0]
    );
    await upsertTranslations('stage', d.code, d.translations);
    return getById('school_stages', id);
  },
  update: async (id, d) => {
    await updateRow('school_stages', id, d);
    const row = await getById('school_stages', id);
    if (row && d.translations) await upsertTranslations('stage', row.code, d.translations);
    return row;
  },
  remove: (id) => deleteRow('school_stages', id),
};

// ─────────────────────────────────────────────────────────────
//  GRADES
// ─────────────────────────────────────────────────────────────
function gradeActiveValue(value, fallback) {
  if (value === undefined && fallback !== undefined) return fallback;
  if (value === true || value === 1 || value === '1') return 1;
  if (value === false || value === 0 || value === '0') return 0;
  throw Object.assign(new Error('is_active must be 0 or 1'), { status: 400 });
}
const Grades = {
  list: async (stageId, lang = 'en') => {
    const where = stageId ? 'WHERE g.stage_id = ?' : '';
    const params = stageId ? [lang, stageId] : [lang];
    const [rows] = await db.query(`
      SELECT g.*,
             COALESCE(t_target.trans_value, t_en.trans_value, g.code) AS name
      FROM school_grades g
      LEFT JOIN translations t_target
        ON t_target.trans_key = CONCAT('school.grade.', g.code, '.name')
       AND t_target.lang_code = ?
      LEFT JOIN translations t_en
        ON t_en.trans_key = CONCAT('school.grade.', g.code, '.name')
       AND t_en.lang_code = 'en'
      ${where}
      ORDER BY g.rank_order ASC
    `, params);
    return rows;
  },
  get: (id) => getById('school_grades', id),
  create: async (d) => {
    const id = d.id || uuid();
    const active = gradeActiveValue(d.is_active, 1);
    await db.query(
      `INSERT INTO school_grades (id, stage_id, code, rank_order, is_exam_year, is_active) VALUES (?, ?, ?, ?, ?, ?)`,
      [id, d.stage_id, d.code, d.rank_order ?? 0, d.is_exam_year ?? 0, active]
    );
    await upsertTranslations('grade', d.code, d.translations);
    return getById('school_grades', id);
  },
  update: async (id, d) => {
    if (d.is_active !== undefined) d = { ...d, is_active: gradeActiveValue(d.is_active) };
    await updateRow('school_grades', id, d);
    const row = await getById('school_grades', id);
    if (row && d.translations) await upsertTranslations('grade', row.code, d.translations);
    return row;
  },
  remove: (id) => deleteRow('school_grades', id),
};

// ─────────────────────────────────────────────────────────────
//  BRANCHES
// ─────────────────────────────────────────────────────────────
const Branches = {
  list: async (gradeId, lang = 'en', activeOnly = false) => {
    const where = 'WHERE 1=1' + (gradeId ? ' AND b.grade_id = ?' : '') + (activeOnly ? ' AND b.is_active=1 AND EXISTS (SELECT 1 FROM school_grades g WHERE g.id=b.grade_id AND g.is_active=1)' : '');
    const params = gradeId ? [lang, gradeId] : [lang];
    const [rows] = await db.query(`
      SELECT b.*,
             COALESCE(t_target.trans_value, t_en.trans_value, b.code) AS name
      FROM school_branches b
      LEFT JOIN translations t_target
        ON t_target.trans_key = CONCAT('school.branch.', b.code, '.name')
       AND t_target.lang_code = ?
      LEFT JOIN translations t_en
        ON t_en.trans_key = CONCAT('school.branch.', b.code, '.name')
       AND t_en.lang_code = 'en'
      ${where}
      ORDER BY b.code ASC
    `, params);
    return rows;
  },
  get: (id) => getById('school_branches', id),
  create: async (d) => {
    const id = d.id || uuid();
    await db.query(
      `INSERT INTO school_branches (id, grade_id, code, is_active) VALUES (?, ?, ?, ?)`,
      [id, d.grade_id, d.code, gradeActiveValue(d.is_active, 1)]
    );
    await upsertTranslations('branch', d.code, d.translations);
    return getById('school_branches', id);
  },
  update: async (id, d) => {
    if (d.is_active !== undefined) d = { ...d, is_active: gradeActiveValue(d.is_active) };
    await updateRow('school_branches', id, d);
    const row = await getById('school_branches', id);
    if (row && d.translations) await upsertTranslations('branch', row.code, d.translations);
    return row;
  },
  remove: (id) => deleteRow('school_branches', id),
};

// ─────────────────────────────────────────────────────────────
//  SUBJECTS
// ─────────────────────────────────────────────────────────────
const Subjects = {
  // list(lang) OR list({ lang, grade_id, stage_id })
  list: async (opts = 'en') => {
    let lang = 'en';
    let grade_id = null;
    let stage_id = null;

    if (typeof opts === 'string') {
      lang = opts;
    } else if (opts && typeof opts === 'object') {
      lang = opts.lang || 'en';
      grade_id = opts.grade_id || null;
      stage_id = opts.stage_id || null;
    }

    let where = '';
    const params = [lang];

    if (grade_id) {
      where = ` WHERE s.id IN (SELECT DISTINCT subject_id FROM school_terms WHERE grade_id = ?)`;
      params.push(grade_id);
    } else if (stage_id) {
      where = ` WHERE s.id IN (
        SELECT DISTINCT st.subject_id FROM school_terms st
        JOIN school_grades sg ON sg.id = st.grade_id
        WHERE sg.stage_id = ?
      )`;
      params.push(stage_id);
    }

    const [rows] = await db.query(`
      SELECT s.*,
             COALESCE(t_target.trans_value, t_en.trans_value, s.code) AS name
      FROM school_subjects s
      LEFT JOIN translations t_target
        ON t_target.trans_key = CONCAT('school.subject.', s.code, '.name')
       AND t_target.lang_code = ?
      LEFT JOIN translations t_en
        ON t_en.trans_key = CONCAT('school.subject.', s.code, '.name')
       AND t_en.lang_code = 'en'
      ${where}
      ORDER BY s.code ASC
    `, params);
    return rows;
  },
  get: (id) => getById('school_subjects', id),
  create: async (d) => {
    const id = d.id || uuid();
    await db.query(
      `INSERT INTO school_subjects (id, code, color) VALUES (?, ?, ?)`,
      [id, d.code, d.color || null]
    );
    await upsertTranslations('subject', d.code, d.translations);
    return getById('school_subjects', id);
  },
  update: async (id, d) => {
    await updateRow('school_subjects', id, d);
    const row = await getById('school_subjects', id);
    if (row && d.translations) await upsertTranslations('subject', row.code, d.translations);
    return row;
  },
  remove: (id) => deleteRow('school_subjects', id),
};

// ─────────────────────────────────────────────────────────────
//  TERMS
// ─────────────────────────────────────────────────────────────
const Terms = {
  list: async (f = {}, lang = 'en') => {
    const conds = [], params = [lang];
    if (f.gradeId)   { conds.push('t.grade_id = ?');   params.push(f.gradeId); }
    if (f.subjectId) { conds.push('t.subject_id = ?'); params.push(f.subjectId); }
    const where = conds.length ? 'WHERE ' + conds.join(' AND ') : '';
    const [rows] = await db.query(`
      SELECT t.*,
             COALESCE(tt.trans_value, te.trans_value, t.code) AS name
      FROM school_terms t
      LEFT JOIN translations tt
        ON tt.trans_key = CONCAT('school.term.', t.id, '.name')
       AND tt.lang_code = ?
      LEFT JOIN translations te
        ON te.trans_key = CONCAT('school.term.', t.id, '.name')
       AND te.lang_code = 'en'
      ${where}
      ORDER BY t.rank_order ASC
    `, params);
    return rows;
  },
  get: (id) => getById('school_terms', id),
  create: async (d) => {
    const id = d.id || uuid();
    await db.query(
      `INSERT INTO school_terms (id, grade_id, subject_id, code, academic_year, rank_order)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, d.grade_id, d.subject_id, d.code, d.academic_year || null, d.rank_order ?? 0]
    );
    await upsertTranslations('term', id, d.translations);
    return getById('school_terms', id);
  },
  update: async (id, d) => {
    await updateRow('school_terms', id, d);
    if (d.translations) await upsertTranslations('term', id, d.translations);
    return getById('school_terms', id);
  },
  remove: (id) => deleteRow('school_terms', id),
};

// ─────────────────────────────────────────────────────────────
//  UNITS
// ─────────────────────────────────────────────────────────────
const Units = {
  list: async (termId, lang = 'en') => {
    const where = termId ? 'WHERE u.term_id = ?' : '';
    const params = termId ? [lang, termId] : [lang];
    const [rows] = await db.query(`
      SELECT u.*,
             COALESCE(tt.trans_value, te.trans_value, u.code) AS title
      FROM school_units u
      LEFT JOIN translations tt
        ON tt.trans_key = CONCAT('school.unit.', u.id, '.title')
       AND tt.lang_code = ?
      LEFT JOIN translations te
        ON te.trans_key = CONCAT('school.unit.', u.id, '.title')
       AND te.lang_code = 'en'
      ${where}
      ORDER BY u.rank_order ASC
    `, params);
    return rows;
  },
  get: (id) => getById('school_units', id),
  create: async (d) => {
    const id = d.id || uuid();
    await db.query(
      `INSERT INTO school_units (id, term_id, code, rank_order) VALUES (?, ?, ?, ?)`,
      [id, d.term_id, d.code, d.rank_order ?? 0]
    );
    await upsertTranslations('unit', id, d.translations);
    return getById('school_units', id);
  },
  update: async (id, d) => {
    await updateRow('school_units', id, d);
    if (d.translations) await upsertTranslations('unit', id, d.translations);
    return getById('school_units', id);
  },
  remove: (id) => deleteRow('school_units', id),
};

// ─────────────────────────────────────────────────────────────
//  LESSONS
// ─────────────────────────────────────────────────────────────
const Lessons = {
  // list(filters) where filters can be:
  //   string (legacy) — treated as unit_id
  //   object — { unit_id, term_id, subject_id, grade_id, stage_id, lang }
  list: async (filters, legacyLang) => {
    let f = {};
    if (typeof filters === 'string') {
      f = { unit_id: filters, lang: legacyLang || 'en' };
    } else if (filters && typeof filters === 'object') {
      f = filters;
    }
    const lang = f.lang || 'en';

    const joins = [];
    const conds = [];
    const params = [lang];

    if (f.unit_id || f.term_id || f.subject_id || f.grade_id || f.stage_id) {
      joins.push("JOIN school_units u ON u.id = l.unit_id");
    }
    if (f.term_id || f.subject_id || f.grade_id || f.stage_id) {
      joins.push("JOIN school_terms t ON t.id = u.term_id");
    }
    if (f.grade_id || f.stage_id) {
      joins.push("JOIN school_grades g ON g.id = t.grade_id");
    }

    if (f.unit_id)    { conds.push('l.unit_id = ?');    params.push(f.unit_id); }
    if (f.term_id)    { conds.push('u.term_id = ?');    params.push(f.term_id); }
    if (f.subject_id) { conds.push('t.subject_id = ?'); params.push(f.subject_id); }
    if (f.grade_id)   { conds.push('t.grade_id = ?');   params.push(f.grade_id); }
    if (f.stage_id)   { conds.push('g.stage_id = ?');   params.push(f.stage_id); }

    const joinSql = joins.join('\n      ');
    const whereSql = conds.length ? 'WHERE ' + conds.join(' AND ') : '';

    const [rows] = await db.query(`
      SELECT l.*,
             COALESCE(tt.trans_value, te.trans_value, l.code) AS title
      FROM school_lessons l
      ${joinSql}
      LEFT JOIN translations tt
        ON tt.trans_key = CONCAT('school.lesson.', l.id, '.title')
       AND tt.lang_code = ?
      LEFT JOIN translations te
        ON te.trans_key = CONCAT('school.lesson.', l.id, '.title')
       AND te.lang_code = 'en'
      ${whereSql}
      ORDER BY l.rank_order ASC, l.id ASC
      LIMIT 500
    `, params);
    return rows;
  },
  get: (id) => getById('school_lessons', id),
  create: async (d) => {
    let id = d.id || uuid();

    // Safety net: if the client-supplied ID already exists (global PK),
    // bump it with a numeric suffix until unique.
    if (d.id) {
      const [exists] = await db.query('SELECT id FROM school_lessons WHERE id = ?', [id]);
      if (exists.length) {
        let n = 2;
        while (n < 1000) {
          const candidate = `${id}-${n}`;
          const [e] = await db.query('SELECT id FROM school_lessons WHERE id = ?', [candidate]);
          if (!e.length) { id = candidate; break; }
          n++;
        }
        if (n >= 1000) throw new Error('Could not generate unique lesson ID');
      }
    }

    await db.query(
      `INSERT INTO school_lessons (id, unit_id, code, estimated_minutes, rank_order, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, d.unit_id, d.code, d.estimated_minutes ?? 10, d.rank_order ?? 0, d.status || 'draft']
    );
    await upsertTranslations('lesson', id, d.translations);
    return getById('school_lessons', id);
  },
  update: async (id, d) => {
    await updateRow('school_lessons', id, d);
    if (d.translations) await upsertTranslations('lesson', id, d.translations);
    return getById('school_lessons', id);
  },
  remove: (id) => deleteRow('school_lessons', id),
  getContent: async (id) => {
    const [rows] = await db.query(
      'SELECT id, content_json, content_json_published, status, published_at FROM school_lessons WHERE id = ?',
      [id]
    );
    if (!rows.length) return null;
    const row = rows[0];

    const parse = (raw) => {
      if (!raw) return null;
      try {
        return typeof raw === 'string' ? JSON.parse(raw) : raw;
      } catch (e) {
        return { version: 1, blocks: [], __error: 'invalid json: ' + e.message };
      }
    };

    // A lesson that was published without a draft (content only in content_json_published) would open
    // as an empty editor. Seed the editor from the live content; the first save creates the draft.
    const draftOnly = parse(row.content_json);
    const seeded = !draftOnly && row.status === 'published' ? parse(row.content_json_published) : null;
    return {
      lesson_id: row.id,
      status: row.status,                                // stored status
      computed_status: seeded ? 'published' : computeLessonStatus(row),         // draft / modified / published / archived
      published_at: row.published_at,
      content: draftOnly || seeded || { version: 1, blocks: [] },          // draft (what you edit)
      published_content: parse(row.content_json_published),                    // live (what students see)
    };
  },

  setContent: async (id, content) => {
    // Deep validate
    const errors = validateLessonContent(content);
    if (errors.length) {
      const err = new Error('Invalid lesson content: ' + errors.slice(0, 3).join('; '));
      err.validationErrors = errors;
      throw err;
    }
    if (typeof content.version !== 'number') {
      content.version = 1;
    }
    const json = JSON.stringify(content);
    if (json.length > 1024 * 1024) {
      throw new Error('content too large (max 1MB)');
    }
    const [r] = await db.query(
      'UPDATE school_lessons SET content_json = ?, updated_at = NOW() WHERE id = ?',
      [json, id]
    );
    if (r.affectedRows === 0) return null;
    return { lesson_id: id, saved: true, size: json.length };
  },

  publish: async (id) => {
    // Copy draft → live, sync cached flags
    const [draftRows] = await db.query('SELECT content_json FROM school_lessons WHERE id = ?', [id]);
    if (!draftRows.length) return false;
    let flags = { exercise_block_count: 0, has_custom_layout: 0 };
    try {
      const parsed = typeof draftRows[0].content_json === 'string'
        ? JSON.parse(draftRows[0].content_json)
        : draftRows[0].content_json;
      flags = computeLessonFlags(parsed);
    } catch { /* keep zeroes */ }

    const [r] = await db.query(`
      UPDATE school_lessons
         SET content_json_published = content_json,
             status = 'published',
             published_at = NOW(),
             exercise_block_count = ?,
             has_custom_layout = ?,
             updated_at = NOW()
       WHERE id = ?
    `, [flags.exercise_block_count, flags.has_custom_layout, id]);
    return r.affectedRows > 0;
  },

  unpublish: async (id) => {
    // Unpublish keeps the snapshot (so we can restore), just flips status
    const [r] = await db.query(`
      UPDATE school_lessons
         SET status = 'draft',
             updated_at = NOW()
       WHERE id = ?
    `, [id]);
    return r.affectedRows > 0;
  },
  getPath: async (id) => {
    const [rows] = await db.query(`
      SELECT
        l.id            AS lesson_id,
        l.title_en      AS lesson_title_en,
        l.title_ar      AS lesson_title_ar,
        l.status        AS lesson_status,
        u.id            AS unit_id,
        u.title_en      AS unit_title_en,
        u.title_ar      AS unit_title_ar,
        t.id            AS term_id,
        t.code          AS term_code,
        s.id            AS subject_id,
        s.code          AS subject_code,
        s.name_en       AS subject_name_en,
        s.name_ar       AS subject_name_ar,
        s.color         AS subject_color,
        g.id            AS grade_id,
        g.code          AS grade_code,
        g.name_en       AS grade_name_en,
        g.name_ar       AS grade_name_ar,
        st.id           AS stage_id,
        st.code         AS stage_code,
        st.name_en      AS stage_name_en,
        st.name_ar      AS stage_name_ar
      FROM school_lessons l
      LEFT JOIN school_units    u  ON u.id  = l.unit_id
      LEFT JOIN school_terms    t  ON t.id  = COALESCE(u.term_id, l.term_id)
      LEFT JOIN school_subjects s  ON s.id  = t.subject_id
      LEFT JOIN school_grades   g  ON g.id  = t.grade_id
      LEFT JOIN school_stages   st ON st.id = g.stage_id
      WHERE l.id = ?
      LIMIT 1
    `, [id]);
    if (!rows.length) return null;
    return rows[0];
  },
  schedulePublish: async (id, whenIso) => {
    // whenIso: ISO datetime string OR null to cancel
    let when = null;
    if (whenIso) {
      const d = new Date(whenIso);
      if (isNaN(d.getTime())) throw new Error('invalid date');
      if (d.getTime() < Date.now() - 60000) throw new Error('date must be in the future');
      when = d;
    }
    const [r] = await db.query(
      `UPDATE school_lessons
          SET scheduled_publish_at = ?,
              updated_at = NOW()
        WHERE id = ?`,
      [when, id]
    );
    return r.affectedRows > 0 ? { lesson_id: id, scheduled_publish_at: when } : null;
  },

  // Called periodically (or on-demand) to publish scheduled lessons
  autoPublishDue: async () => {
    const [rows] = await db.query(`
      SELECT id FROM school_lessons
       WHERE status = 'draft'
         AND scheduled_publish_at IS NOT NULL
         AND scheduled_publish_at <= NOW()
    `);
    if (rows.length === 0) return { published: 0 };
    const ids = rows.map(r => r.id);
    const [r] = await db.query(`
      UPDATE school_lessons
         SET status = 'published',
             scheduled_publish_at = NULL,
             updated_at = NOW()
       WHERE id IN (?)
    `, [ids]);
    return { published: r.affectedRows, ids };
  },

  // List with filters.
  // status options:
  //   'draft'      — real drafts (status=draft AND has at least 1 block)
  //   'empty'      — shells (status=draft AND 0 blocks)
  //   'published'  — live
  //   'scheduled'  — draft with scheduled_publish_at set
  //   'in_review'  — workflow state
  //   'approved'   — workflow state
  //   'archived'   — retired
  listByStatus: async (opts = {}) => {
    const where = [];
    const params = [];

    // Filter by stored status, but computed_status is what UI shows
    if (opts.status === 'draft') {
      where.push("l.status = 'draft'");
      where.push('l.scheduled_publish_at IS NULL');
    } else if (opts.status === 'modified') {
      // Published but has pending draft changes
      where.push("l.status = 'published'");
      where.push('l.content_json_published IS NOT NULL');
      where.push('(l.content_json IS NULL OR l.content_json != l.content_json_published)');
    } else if (opts.status === 'published') {
      where.push("l.status = 'published'");
      where.push('l.content_json_published IS NOT NULL');
      where.push('(l.content_json IS NULL OR l.content_json = l.content_json_published)');
    } else if (opts.status === 'scheduled') {
      where.push('l.scheduled_publish_at IS NOT NULL');
    } else if (opts.status) {
      where.push('l.status = ?');
      params.push(opts.status);
    }

    if (opts.unit_id) { where.push('l.unit_id = ?'); params.push(opts.unit_id); }
    for (const [key, column] of [['term_id','t.id'],['subject_id','t.subject_id'],['grade_id','t.grade_id'],['stage_id','g.stage_id']]) {
      if (opts[key]) { where.push(column + ' = ?'); params.push(opts[key]); }
    }
    if (opts.scheduled_only) { where.push('l.scheduled_publish_at IS NOT NULL'); }

    const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';

    const [rows] = await db.query(`
      SELECT l.id, l.title_en, l.title_ar, COALESCE(NULLIF(l.title_en,''),NULLIF(l.title_ar,''),l.code,l.id) AS title, l.status, l.unit_id, l.term_id,
             l.scheduled_publish_at, l.published_at, l.updated_at,
             CASE WHEN l.content_json IS NULL THEN 0
                  ELSE JSON_LENGTH(l.content_json, '$.blocks')
             END AS blocks,
             CASE
               WHEN l.status = 'archived' THEN 'archived'
               WHEN l.scheduled_publish_at IS NOT NULL THEN 'scheduled'
               WHEN l.status = 'draft' THEN 'draft'
               WHEN l.content_json_published IS NULL THEN 'draft'
               WHEN l.content_json IS NULL THEN 'draft'
               WHEN LENGTH(l.content_json) != LENGTH(l.content_json_published) THEN 'modified'
               WHEN l.content_json != l.content_json_published THEN 'modified'
               ELSE 'published'
             END AS computed_status
        FROM school_lessons l
        LEFT JOIN school_terms t ON t.id = l.term_id
        LEFT JOIN school_grades g ON g.id = t.grade_id
        ${whereSql}
        ORDER BY l.updated_at DESC
        LIMIT 500
    `, params);
    return rows;
  },
  updateMeta: async (id, patch) => {
    const allowed = ['title_en', 'title_ar', 'estimated_minutes', 'rank_order'];
    const sets = [];
    const params = [];
    for (const k of allowed) {
      if (k in patch) { sets.push(k + ' = ?'); params.push(patch[k]); }
    }
    if (sets.length === 0) return { ok: false, reason: 'no allowed fields' };
    sets.push('updated_at = NOW()');
    params.push(id);
    const [r] = await db.query(
      'UPDATE school_lessons SET ' + sets.join(', ') + ' WHERE id = ?',
      params
    );
    if (r.affectedRows === 0) return null;
    const [rows] = await db.query(
      'SELECT id, title_en, title_ar, estimated_minutes, rank_order, status FROM school_lessons WHERE id = ?',
      [id]
    );
    return rows[0];
  },
};

// ─────────────────────────────────────────────────────────────
//  Full tree (locale-aware)
// ─────────────────────────────────────────────────────────────
async function getGradeTree(gradeId, lang = 'en') {
  const [g] = await db.query('SELECT * FROM school_grades WHERE id = ?', [gradeId]);
  if (!g.length) return null;

  const subjects = await Subjects.list({ lang });
  const terms = await Terms.list({ gradeId }, lang);
  const units = await db.query(`
    SELECT u.*, COALESCE(tt.trans_value, te.trans_value, u.code) AS title
    FROM school_units u
    JOIN school_terms t ON t.id = u.term_id
    LEFT JOIN translations tt ON tt.trans_key = CONCAT('school.unit.', u.id, '.title') AND tt.lang_code = ?
    LEFT JOIN translations te ON te.trans_key = CONCAT('school.unit.', u.id, '.title') AND te.lang_code = 'en'
    WHERE t.grade_id = ?
    ORDER BY u.rank_order
  `, [lang, gradeId]).then(r => r[0]);

  const lessons = await db.query(`
    SELECT l.*, COALESCE(tt.trans_value, te.trans_value, l.code) AS title
    FROM school_lessons l
    JOIN school_units u ON u.id = l.unit_id
    JOIN school_terms t ON t.id = u.term_id
    LEFT JOIN translations tt ON tt.trans_key = CONCAT('school.lesson.', l.id, '.title') AND tt.lang_code = ?
    LEFT JOIN translations te ON te.trans_key = CONCAT('school.lesson.', l.id, '.title') AND te.lang_code = 'en'
    WHERE t.grade_id = ?
    ORDER BY l.rank_order
  `, [lang, gradeId]).then(r => r[0]);

  const activeSubjectIds = new Set(terms.map(t => t.subject_id));

  const bySubject = subjects
    .filter(s => activeSubjectIds.has(s.id))
    .map((s) => ({
      ...s,
      terms: terms
        .filter((t) => t.subject_id === s.id)
        .map((t) => ({
          ...t,
          units: units
            .filter((u) => u.term_id === t.id)
            .map((u) => ({ ...u, lessons: lessons.filter((l) => l.unit_id === u.id) })),
        })),
    }));

  return { grade: g[0], subjects: bySubject };
}


module.exports = { Stages, Grades, Branches, Subjects, Terms, Units, Lessons, getGradeTree };
