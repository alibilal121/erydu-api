const { parse } = require('csv-parse/sync');
const db = require('../../config/database');
const crypto = require('crypto');
const templateSvc = require('./templateService');
const itemSvc = require('./itemService');
const uuid = () => crypto.randomUUID();

function emptyI18n(en, ar, ku) {
  const out = {};
  if (en) out.en = en;
  if (ar) out.ar = ar; else if (en) out.ar = en;
  if (ku) out.ku = ku; else if (en) out.ku = en;
  return out;
}

function buildPayload(templateCode, row) {
  const p = {};
  switch (templateCode) {
    case 'mcq': {
      p.question = emptyI18n(row.question_en, row.question_ar, row.question_ku);
      let opts = [];
      if (row.options_json) {
        try { opts = JSON.parse(row.options_json); } catch { opts = []; }
      }
      if (!opts.length && row.options_plain) {
        opts = row.options_plain.split('|').map(s => s.trim());
      }
      p.options = opts.map(o => {
        if (typeof o === 'string') return emptyI18n(o, o, o);
        return emptyI18n(o.en, o.ar || o.en, o.ku || o.en);
      });
      p.correct_index = Number(row.correct_index || 0);
      if (row.explanation_en) {
        p.explanation = emptyI18n(row.explanation_en, row.explanation_ar, row.explanation_ku);
      }
      break;
    }
    case 'fill_blank': {
      p.text = emptyI18n(row.text_en, row.text_ar, row.text_ku);
      let blanks = [];
      if (row.blanks_json) {
        try { blanks = JSON.parse(row.blanks_json); } catch { blanks = []; }
      }
      p.blanks = blanks.map(b => ({
        accepted_answers: (b.accepted_answers || b.answers || []).map(a =>
          typeof a === 'string' ? emptyI18n(a, a, a) : a),
        case_sensitive: !!b.case_sensitive,
      }));
      break;
    }
    case 'drag_match': {
      const parseArr = (s) => { try { return JSON.parse(s || '[]'); } catch { return []; } };
      const wrap = (arr) => arr.map(x => typeof x === 'string' ? emptyI18n(x, x, x) : x);
      p.left_items  = wrap(parseArr(row.left_json));
      p.right_items = wrap(parseArr(row.right_json));
      p.correct_pairs = parseArr(row.pairs_json);
      break;
    }
    case 'sorting': {
      const parseArr = (s) => { try { return JSON.parse(s || '[]'); } catch { return []; } };
      p.categories = parseArr(row.categories_json).map(c =>
        typeof c === 'string' ? emptyI18n(c, c, c) : c);
      p.items = parseArr(row.items_json).map(it => ({
        text: typeof it.text === 'string' ? emptyI18n(it.text, it.text, it.text) : it.text,
        category_index: Number(it.category_index || 0),
      }));
      break;
    }
    case 'step_solver': {
      p.prompt = emptyI18n(row.prompt_en, row.prompt_ar, row.prompt_ku);
      let steps = [];
      try { steps = JSON.parse(row.steps_json || '[]'); } catch {}
      p.steps = steps.map(s => ({
        step_label: typeof s.step_label === 'string'
          ? emptyI18n(s.step_label, s.step_label, s.step_label) : s.step_label,
        accepted_answers: (s.accepted_answers || []).map(a =>
          typeof a === 'string' ? emptyI18n(a, a, a) : a),
        hint: s.hint || null,
      }));
      break;
    }
    case 'timed_mock': {
      p.title = emptyI18n(row.title_en, row.title_ar, row.title_ku);
      p.duration_seconds = Number(row.duration_sec || 600);
      p.item_ids = (row.item_ids || '').split(',').map(s => s.trim()).filter(Boolean);
      p.shuffle = row.shuffle !== 'false';
      break;
    }
    default:
      throw new Error('Unknown template: ' + templateCode);
  }
  Object.keys(p).forEach(k => p[k] === undefined && delete p[k]);
  return p;
}

async function findTemplateId(payload) {
  const codeMap = [
    ['mcq',         (p) => p.question && p.options],
    ['fill_blank',  (p) => p.text && p.blanks],
    ['drag_match',  (p) => p.left_items && p.right_items],
    ['sorting',     (p) => p.categories && p.items],
    ['step_solver', (p) => p.prompt && p.steps],
    ['timed_mock',  (p) => p.title && p.item_ids],
  ];
  for (const [code, test] of codeMap) {
    if (test(payload)) {
      const t = await templateSvc.getByCode(code);
      return t.id;
    }
  }
  throw new Error('Could not resolve template from payload shape');
}

async function parseAndPreview(csvText) {
  let rows;
  try {
    rows = parse(csvText, { columns: true, skip_empty_lines: true, trim: true, relax_column_count: true });
  } catch (e) {
    throw new Error('CSV parse failed: ' + e.message);
  }

  const templates = await templateSvc.list();
  const tmplByCode = {};
  templates.forEach(t => { tmplByCode[t.code] = t; });

  const results = [];
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const result = { row: i + 2, code: row.code, ok: false, errors: [], lesson_id: row.lesson_id, skill_ids: row.skill_ids };
    try {
      if (!row.template_code) throw new Error('template_code required');
      const tmpl = tmplByCode[row.template_code];
      if (!tmpl) throw new Error('Unknown template: ' + row.template_code);

      const payload = buildPayload(row.template_code, row);

      const validation = itemSvc.validatePayload({ schema_json: { schema: tmpl.schema_json && tmpl.schema_json.schema } }, payload);
      if (!validation.ok) {
        const msg = (validation.errors || []).map(e => (e.instancePath || '/') + ' ' + e.message).join('; ');
        throw new Error('Schema: ' + msg);
      }
      result.payload = payload;
      result.ok = true;
    } catch (e) {
      result.errors.push(e.message);
    }
    results.push(result);
  }

  return {
    total: results.length,
    valid: results.filter(r => r.ok).length,
    invalid: results.filter(r => !r.ok).length,
    rows: results,
  };
}

async function commitImport(csvText, authorId) {
  const preview = await parseAndPreview(csvText);
  let created = 0, failed = 0;
  const results = [];

  for (const r of preview.rows) {
    if (!r.ok) { failed++; results.push(r); continue; }
    try {
      const templateId = await findTemplateId(r.payload);
      const item = await itemSvc.create({
        id: r.code ? 'item-' + r.code.replace(/[^a-z0-9._-]/gi, '-') : undefined,
        template_id: templateId,
        lesson_id: r.lesson_id || null,
        code: r.code,
        difficulty: 1.5,
        status: 'draft',
        payload_json: r.payload,
        skill_ids: (r.skill_ids || '').split(',').map(s => s.trim()).filter(Boolean),
        author_id: authorId,
      });
      created++;
      results.push(Object.assign({}, r, { item_id: item.id }));
    } catch (e) {
      failed++;
      results.push(Object.assign({}, r, { ok: false, errors: (r.errors || []).concat([e.message]) }));
    }
  }

  return { created: created, failed: failed, total: preview.total, results: results };
}

module.exports = { parseAndPreview: parseAndPreview, commitImport: commitImport };
