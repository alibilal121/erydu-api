'use strict';
const fs = require('fs');
const path = require('path');
const {prepare} = require('../scripts/prepare-turkish-a1-rows');
const source = JSON.parse(fs.readFileSync(path.join(__dirname,
  '../docs/agents/reports/school-lesson-author/TURKISH-A1-CONTENT/turkish-a1-content.json'), 'utf8'));
test('guidebook phrases use the reader contract and Arabic support without English support leakage', () => {
  const output = prepare(source);
  const row = output.rows.guidebooks[0];
  const ar = JSON.parse(row.key_phrases_ar);
  expect(ar[0]).toEqual({phrase: source.units[0].guidebook.key_phrases[0].target,
    translation: source.units[0].guidebook.key_phrases[0].translation_ar, audio_url: null});
  expect(row.grammar_notes_ar).toContain(source.units[0].guidebook.grammar_notes[0].rule_ar);
  expect(row.grammar_notes_ar).not.toContain(source.units[0].guidebook.grammar_notes[0].rule);
  expect(row.grammar_notes).toContain('Practice dialogue');
  expect(row.grammar_notes_ar).toContain('حوار للتدريب');
});
test('all database rows preserve IDs and keep recordings blank', () => {
  const output = prepare(source);
  expect(output.publication).toBe('draft-only');
  expect(output.rows.exercises).toHaveLength(504);
  expect(output.rows.vocabulary).toHaveLength(187);
  expect(output.required_schema_additions).toContain('vocabulary.example_translation_ar');
  for (const ex of output.rows.exercises) {
    expect(ex.audio_url).toBeNull();
    const original = source.units.flatMap(u => u.lessons).flatMap(l => l.exercises).find(e => e.id === ex.id);
    expect(ex.correct_answer).toBe(original.correct_answer);
    expect(JSON.parse(ex.options)).toEqual(original.options ?? null);
  }
});
test('a foreign course, duplicate IDs and fabricated audio URLs are rejected', () => {
  const copy = () => JSON.parse(JSON.stringify(source));
  let d = copy(); d.course.id = 'spanish-explorer'; expect(() => prepare(d)).toThrow('Unexpected course');
  d = copy(); d.units[1].id = d.units[0].id; expect(() => prepare(d)).toThrow('Duplicate ID');
  d = copy(); d.units[0].lessons[0].exercises[0].audio_url = 'https://invalid.example/audio.mp3';
  expect(() => prepare(d)).toThrow('Unexpected audio URL');
});
