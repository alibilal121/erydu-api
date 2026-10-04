'use strict';
const { isDeepStrictEqual } = require('util');

function decoded(value) {
  if (typeof value === 'string') return JSON.parse(value);
  return value;
}
function object(value) {
  const result = decoded(value);
  if (result == null) return {};
  if (typeof result !== 'object' || Array.isArray(result)) throw new Error('Malformed metadata');
  return result;
}
function hasArabic(value) {
  return typeof value === 'string' && /[\u0600-\u06ff]/u.test(value);
}

// Plans only the Arabic fields. Any changed grading or metadata means a new authoring snapshot
// is needed; it must not be silently overwritten. Already applied rows are an idempotent no-op.
function planArabicSupport(patch, exerciseRows, vocabularyRows) {
  if (!['english-essentials', 'chinese-basics'].includes(patch.course_id)) throw new Error('Unsupported course');
  const exercises = new Map(exerciseRows.map(e => [e.id, e]));
  const vocabulary = new Map(vocabularyRows.map(v => [v.id, v]));
  if (exercises.size !== exerciseRows.length || vocabulary.size !== vocabularyRows.length ||
      patch.exercises.length !== exercises.size || patch.vocabulary.length !== vocabulary.size ||
      new Set(patch.exercises.map(e => e.id)).size !== exercises.size ||
      new Set(patch.vocabulary.map(v => v.id)).size !== vocabulary.size) throw new Error('Coverage/ID mismatch');
  const changes = { exercises: [], vocabulary: [] };
  for (const e of patch.exercises) {
    const row = exercises.get(e.id);
    if (!row || row.type !== e.expected_type || row.question !== e.expected_question ||
        row.correct_answer !== e.expected_answer || !isDeepStrictEqual(decoded(row.options), e.expected_options)) {
      throw new Error('Changed grading or prompt: ' + e.id);
    }
    for (const field of ['question', 'hint', 'feedback']) if (!hasArabic(e.ar[field])) throw new Error('Missing Arabic support: ' + e.id);
    const expected = object(e.expected_metadata);
    const after = { ...expected, ar: { ...expected.ar, ...e.ar } };
    const current = object(row.metadata);
    if (isDeepStrictEqual(current, after)) continue;
    if (!isDeepStrictEqual(current, expected)) throw new Error('Changed metadata: ' + e.id);
    for (const [field, text] of Object.entries(expected.ar || {})) {
      if (text && !isDeepStrictEqual(e.ar[field], text)) throw new Error('Existing Arabic field overwritten: ' + e.id);
    }
    changes.exercises.push({ id: e.id, before: row.metadata, after });
  }
  for (const v of patch.vocabulary) {
    const row = vocabulary.get(v.id);
    if (!row || row.word !== v.expected_word || row.translation !== v.expected_translation ||
        ('example_translation_ar' in v && row.example_translation !== v.expected_example_translation)) {
      throw new Error('Changed vocabulary source: ' + v.id);
    }
    if (!hasArabic(v.translation_ar)) throw new Error('Missing Arabic meaning: ' + v.id);
    const after = { translation_ar: v.translation_ar };
    if ('example_translation_ar' in v) after.example_translation_ar = v.example_translation_ar;
    if (Object.entries(after).every(([field, value]) => row[field] === value)) continue;
    if (row.translation_ar !== v.expected_translation_ar ||
        ('example_translation_ar' in v && row.example_translation_ar !== v.expected_example_translation_ar)) {
      throw new Error('Changed Arabic vocabulary: ' + v.id);
    }
    const before = Object.fromEntries(Object.keys(after).map(field => [field, row[field]]));
    changes.vocabulary.push({ id: v.id, before, after });
  }
  return changes;
}

module.exports = { planArabicSupport };
