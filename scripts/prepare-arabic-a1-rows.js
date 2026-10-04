#!/usr/bin/env node
'use strict';
// Offline only: convert the reviewed draft to database rows. Never connects to a DB.
const fs = require('fs');
const path = require('path');
function required(value, label) {
  if (typeof value !== 'string' || !value.trim()) throw new Error('Missing ' + label);
  return value;
}
function pick(source, fields) {
  return Object.fromEntries(fields.map(k => [k, source[k] === undefined ? null : source[k]]));
}
function prepare(draft) {
  if (draft.course.id !== 'arabic-foundations') throw new Error('Unexpected course ID');
  if (draft.units.length !== 12) throw new Error('Expected 12 units');
  const result = {course_id: draft.course.id, publication: 'draft-only',
    audio_exception: 'Owner requested empty audio; listening is not verified',
    required_schema_additions: ['vocabulary.example_translation_ar'],
    course_labels: pick(draft.course, ['name','name_ar','name_target','description','description_ar']),
    rows: {units: [], lessons: [], exercises: [], vocabulary: [], guidebooks: []}};
  for (const unit of draft.units) {
    result.rows.units.push({...pick(unit, ['id','title','title_ar','title_target','description','description_ar','order_number']),
      course_id: draft.course.id, vocab_count: unit.vocabulary.length});
    if (unit.lessons.length !== 4) throw new Error('Expected four lessons in ' + unit.id);
    for (const lesson of unit.lessons) {
      result.rows.lessons.push({...pick(lesson, ['id','title','title_ar','title_target','description','description_ar','order_number','xp_reward','estimated_time']),
        unit_id: unit.id, type: lesson.role === 'checkpoint' ? 'checkpoint' : 'regular'});
      for (const ex of lesson.exercises) {
        if (ex.audio_url) throw new Error('Unexpected audio URL in blank-audio draft');
        const row = {...pick(ex, ['id','type','question','correct_answer','hint','difficulty','xp_reward','order_number','video_url','image_url']),
          lesson_id: lesson.id, audio_url: null, options: JSON.stringify(ex.options ?? null),
          metadata: JSON.stringify({...ex.metadata, audio_pending: ['listening','speaking'].includes(ex.type),
            transcript: ex.transcript ?? null, content_review: 'native-review-pending'})};
        result.rows.exercises.push(row);
      }
    }
    for (const word of unit.vocabulary) {
      result.rows.vocabulary.push({...pick(word, ['id','word','translation','translation_ar','pronunciation','part_of_speech','gender','example_sentence','example_translation','example_translation_ar','order_number']),
        course_id: draft.course.id, audio_url: null, tags: JSON.stringify(word.tags || [])});
    }
    const guide = unit.guidebook;
    function notes(ar) {
      return guide.grammar_notes.map(n => [
        required(ar ? n.rule_ar : n.rule, 'grammar rule'),
        ...n.examples.map(e => required(e.target, 'target example') + ' — ' +
          required(ar ? e.translation_ar : e.translation, 'example translation')),
        required(ar ? n.common_mistake_ar : n.common_mistake, 'common mistake')
      ].join('\n')).join('\n\n');
    }
    function phrases(ar) {
      return JSON.stringify(guide.key_phrases.map(p => ({phrase: required(p.target, 'phrase'),
        translation: required(ar ? p.translation_ar : p.translation, 'phrase translation'),
        audio_url: null})));
    }
    // Include the original transfer dialogue in the localized guidebook; lessons have no dialogue column.
    const dialogue = unit.lessons.find(l => Array.isArray(l.dialogue));
    function dialogueText(ar) {
      if (!dialogue) return '';
      return '\n\n' + (ar ? 'حوار للتدريب' : 'Practice dialogue') + '\n' +
        dialogue.dialogue.map(t => t.speaker + ': ' + t.target + ' — ' +
          required(ar ? t.translation_ar : t.translation, 'dialogue translation')).join('\n');
    }
    result.rows.guidebooks.push({id: guide.id, unit_id: unit.id,
      title: unit.title + ' — Guidebook', title_ar: unit.title_ar + ' — دليل الوحدة',
      grammar_notes: notes(false) + dialogueText(false), grammar_notes_ar: notes(true) + dialogueText(true),
      key_phrases: phrases(false), key_phrases_ar: phrases(true),
      tips: required(guide.tips, 'tips'), tips_ar: required(guide.tips_ar, 'Arabic tips')});
  }
  const expected = {units:12, lessons:48, exercises:504, vocabulary:187, guidebooks:12};
  for (const [table, rows] of Object.entries(result.rows)) {
    if (rows.length !== expected[table]) throw new Error('Unexpected count for ' + table);
    const ids = new Set();
    for (const row of rows) {
      required(row.id, table + ' ID');
      if (ids.has(row.id)) throw new Error('Duplicate ID: ' + row.id);
      ids.add(row.id);
      if (row.id.length > 50) throw new Error('ID too long');
      for (const field of ['title','title_ar']) {
        if (row[field] && Array.from(row[field]).length > (table === 'guidebooks' ? 200 : 100))
          throw new Error('Title too long: ' + row.id);
      }
    }
  }
  return result;
}
if (require.main === module) {
  const input = process.argv[2];
  const output = process.argv[3];
  if (!input || !output) throw new Error('Usage: node prepare-arabic-a1-rows.js INPUT.json OUTPUT.json');
  if (path.resolve(input) === path.resolve(output)) throw new Error('Output must not overwrite input');
  const result = prepare(JSON.parse(fs.readFileSync(input, 'utf8')));
  fs.writeFileSync(output, JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify({mode:'offline', publication: result.publication,
    counts: Object.fromEntries(Object.entries(result.rows).map(([k,v]) => [k,v.length])),
    required_schema_additions: result.required_schema_additions}));
}
module.exports = {prepare};
