// Localize DB content rows: when lang=ar, prefer *_ar column, else fall back.
// Deletes the *_ar keys from output so the frontend sees one field.

function pickLang(row, field, lang) {
  if (!row) return undefined;
  if (lang === 'ar' && row[`${field}_ar`]) return row[`${field}_ar`];
  return row[field];
}

function localizeRow(row, fields, lang) {
  if (!row) return row;
  const out = { ...row };
  for (const f of fields) {
    if (f in row || `${f}_ar` in row) {
      out[f] = pickLang(row, f, lang);
    }
    delete out[`${f}_ar`];
  }
  return out;
}

function localizeRows(rows, fields, lang) {
  return rows.map(r => localizeRow(r, fields, lang));
}

// Get lang from request: ?lang=ar → 'ar', else 'en'
function getLang(req) {
  const l = String(req.query.lang || req.headers['x-lang'] || 'en').toLowerCase();
  return l === 'ar' ? 'ar' : 'en';
}

// Learning titles have an independent target-language value; never localize it.
function localizeLearningRow(row, fields, lang) {
  const out = localizeRow(row, fields, lang);
  if (!out) return out;
  for (const field of ['name', 'title']) {
    if (fields.includes(field)) out[`${field}_target`] = row[`${field}_target`] || null;
  }
  return out;
}
function localizeLearningRows(rows, fields, lang) {
  return rows.map(row => localizeLearningRow(row, fields, lang));
}


function metadataObject(value) {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value;
  if (typeof value === 'string') { try { const parsed = JSON.parse(value); return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}; } catch {} }
  return {};
}
function localizeExercise(row, lang) {
  if (!row || lang !== 'ar') return row;
  const ar = metadataObject(row.metadata).ar;
  if (!ar || typeof ar !== 'object' || Array.isArray(ar)) return row;
  const out = { ...row };
  for (const field of ['question', 'hint', 'feedback']) {
    if (typeof ar[field] === 'string' && ar[field].trim()) out[field] = ar[field];
  }
  return out; // Target options/answers, metadata and speech locale remain untouched.
}
function serializeGuidebook(row, lang) {
  if (!row) return { id: null, title: '', grammarNotes: '', keyPhrases: '', tips: '' };
  const g = localizeRow(row, ['title', 'grammar_notes', 'key_phrases', 'tips'], lang);
  return { id: g.id, unitId: g.unit_id, title: g.title || '',
    grammarNotes: g.grammar_notes || '', keyPhrases: g.key_phrases || '', tips: g.tips || '' };
}

module.exports = { pickLang, localizeRow, localizeRows, getLang, localizeLearningRow, localizeLearningRows, localizeExercise, serializeGuidebook };
