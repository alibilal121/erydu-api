const draft = require('../docs/agents/reports/school-lesson-author/KOREAN-TOPIK1-CONTENT/unit-02-content.json');
const unit = draft.units[0];
const vocabulary = new Map(unit.vocabulary.map(v => [v.id, v]));
const previous = new Set(draft.previous_unit_dependencies);

test('Korean retrieval references previous content without testing future words', () => {
  unit.lessons.forEach((lesson, index) => {
    let retrieved = 0;
    lesson.exercises.forEach(exercise => {
      const ids = exercise.metadata.vocab_ids;
      expect(ids.length).toBeGreaterThan(0);
      ids.forEach(id => {
        expect(previous.has(id) || vocabulary.has(id)).toBe(true);
        if (vocabulary.has(id)) expect(vocabulary.get(id).introduced_in).toBeLessThanOrEqual(Math.min(index + 1, 3));
      });
      if (exercise.metadata.retrieval) {
        retrieved += 1;
        ids.forEach(id => expect(previous.has(id) || vocabulary.get(id).introduced_in < index + 1).toBe(true));
      }
    });
    expect(retrieved).toBeGreaterThanOrEqual(2);
  });
});

test('sentence tiles preserve Korean attached particles and the contact ending', () => {
  const builders = unit.lessons.flatMap(l => l.exercises).filter(e => e.type === 'word-order');
  builders.forEach(exercise => {
    expect(exercise.metadata.word_order_tokens.join(' ')).toBe(exercise.correct_answer);
    expect([...exercise.options].sort()).toEqual([...exercise.metadata.word_order_tokens].sort());
    ['는', '에서', '가'].forEach(particle => expect(exercise.options).not.toContain(particle));
  });
  expect(builders[3].options).toContain('sara@example.com이에요.');
});

test('both number systems retain distinct meanings in English and Arabic matching', () => {
  const exercise = unit.lessons[1].exercises.find(e => e.type === 'match');
  expect(exercise.options.filter((_, i) => i % 2 === 0)).toEqual(['하나', '둘', '일', '이']);
  for (const options of [exercise.options, exercise.metadata.ar.options]) {
    const meanings = options.filter((_, i) => i % 2 === 1);
    expect(new Set(meanings).size).toBe(4);
  }
  expect(unit.vocabulary.find(v => v.key === 'age_reply').word).toBe('스물세 살이에요.');
});

test('missing audio and reviews prevent a publication claim', () => {
  expect(draft.course.is_published).toBe(0);
  const listening = unit.lessons.flatMap(l => l.exercises).filter(e => e.type === 'listening');
  expect(listening).toHaveLength(8);
  listening.forEach(e => {
    expect(e.audio_url).toBeNull();
    expect(e.metadata.audio_pending).toBe(true);
  });
  expect(draft.release_blockers.some(b => b.includes('Independent Korean'))).toBe(true);
  expect(unit.lessons[3].new_vocabulary_ids).toEqual([]);
});
