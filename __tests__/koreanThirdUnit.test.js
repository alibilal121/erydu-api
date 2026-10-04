const draft = require('../docs/agents/reports/school-lesson-author/KOREAN-TOPIK1-CONTENT/unit-03-content.json');
const previous = require('../docs/agents/reports/school-lesson-author/KOREAN-TOPIK1-CONTENT/unit-02-content.json');
const unit = draft.units[0];
const words = new Map(unit.vocabulary.map(v => [v.id, v]));
const prior = new Map(previous.units[0].vocabulary.map(v => [v.id, v]));

test('Korean family retrieval resolves real unit-2 country records without future items', () => {
  expect(draft.previous_unit_dependencies.map(id => prior.get(id).word)).toEqual(['한국', '이라크']);
  unit.lessons.forEach((lesson, index) => {
    let retrieved = 0;
    lesson.exercises.forEach(e => {
      e.metadata.vocab_ids.forEach(id => {
        expect(prior.has(id) || words.has(id)).toBe(true);
        if (words.has(id)) expect(words.get(id).introduced_in).toBeLessThanOrEqual(Math.min(index + 1, 3));
      });
      if (e.metadata.retrieval) {
        retrieved += 1;
        e.metadata.vocab_ids.forEach(id => expect(prior.has(id) || words.get(id).introduced_in < index + 1).toBe(true));
      }
    });
    expect(retrieved).toBeGreaterThanOrEqual(2);
  });
});

test('older-sibling matching specifies speaker context in both interface languages', () => {
  const e = unit.lessons[0].exercises.find(e => e.type === 'match');
  expect(e.options.filter((_, i) => i % 2 === 0)).toEqual(['형', '오빠', '누나', '언니']);
  for (const options of [e.options, e.metadata.ar.options]) {
    const meanings = options.filter((_, i) => i % 2 === 1);
    expect(new Set(meanings).size).toBe(4);
  }
  expect(e.options[1]).toContain('male speaker');
  expect(e.options[3]).toContain('female speaker');
});

test('family count and respectful presence preserve taught words and attached particles', () => {
  const byKey = Object.fromEntries(unit.vocabulary.map(v => [v.key, v]));
  expect(byKey.family_four.word).toBe('우리 가족은 네 명이에요.');
  expect(byKey.father_here.word).toBe('아버지가 계세요.');
  unit.lessons.flatMap(l => l.exercises).filter(e => e.type === 'word-order').forEach(e => {
    expect(e.metadata.word_order_tokens.join(' ')).toBe(e.correct_answer);
    expect([...e.options].sort()).toEqual([...e.metadata.word_order_tokens].sort());
    ['은', '가', '의'].forEach(particle => expect(e.options).not.toContain(particle));
  });
});

test('family content is still unpublished with empty listening recordings', () => {
  expect(draft.course.is_published).toBe(0);
  expect(unit.lessons.map(l => l.exercises.length)).toEqual([10, 10, 10, 12]);
  const listening = unit.lessons.flatMap(l => l.exercises).filter(e => e.type === 'listening');
  expect(listening).toHaveLength(8);
  listening.forEach(e => { expect(e.audio_url).toBeNull(); expect(e.metadata.audio_pending).toBe(true); });
  expect(unit.lessons[3].new_vocabulary_ids).toEqual([]);
});
