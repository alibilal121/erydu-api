const draft = require('../docs/agents/reports/school-lesson-author/KOREAN-TOPIK1-CONTENT/unit-05-content.json');
const previous = require('../docs/agents/reports/school-lesson-author/KOREAN-TOPIK1-CONTENT/unit-04-content.json');
const unit = draft.units[0];
const words = new Map(unit.vocabulary.map(v => [v.id, v]));
const prior = new Map(previous.units[0].vocabulary.map(v => [v.id, v]));

test('home-location retrieval resolves previous daily-action records and does not test future vocabulary', () => {
  expect(draft.previous_unit_dependencies.map(id => prior.get(id).word)).toEqual(['물을 마셔요.', '밥을 먹어요.']);
  unit.lessons.forEach((lesson, index) => {
    let retrieval = 0;
    lesson.exercises.forEach(e => {
      e.metadata.vocab_ids.forEach(id => {
        expect(prior.has(id) || words.has(id)).toBe(true);
        if (words.has(id)) expect(words.get(id).introduced_in).toBeLessThanOrEqual(Math.min(index + 1, 3));
      });
      if (e.metadata.retrieval) {
        retrieval += 1;
        e.metadata.vocab_ids.forEach(id => expect(prior.has(id) || words.get(id).introduced_in < index + 1).toBe(true));
      }
    });
    expect(retrieval).toBeGreaterThanOrEqual(2);
  });
});

test('home tiles preserve Korean spacing and location distinctions', () => {
  unit.lessons.flatMap(l => l.exercises).filter(e => e.type === 'word-order').forEach(e => {
    expect(e.metadata.word_order_tokens.join(' ')).toBe(e.correct_answer);
    expect([...e.options].sort()).toEqual([...e.metadata.word_order_tokens].sort());
  });
  const byKey = Object.fromEntries(unit.vocabulary.map(v => [v.key, v]));
  expect(byKey.desk_room.tokens[0]).toBe('방에');
  expect(byKey.study_room.tokens[0]).toBe('방에서');
  expect(byKey.window_this.tokens.slice(0,2)).toEqual(['이','방에']);
  expect(byKey.that_you.en).toContain('listener');
  expect(byKey.desk_far.en).toContain('both');
});

test('checkpoint tests action place, below and distant room', () => {
  const cloze = unit.lessons[3].exercises.filter(e => e.type === 'fill-blank');
  expect(cloze.map(e => e.correct_answer)).toEqual(['방에서', '아래에', '저']);
  cloze.forEach(e => { expect(e.question).toContain('Meaning:'); expect(e.options.filter(x => x === e.correct_answer)).toHaveLength(1); });
});

test('home/location content retains empty-audio and independent-review gates', () => {
  expect(draft.course.is_published).toBe(0);
  expect(unit.lessons.map(l => l.exercises.length)).toEqual([10, 10, 10, 12]);
  const listening = unit.lessons.flatMap(l => l.exercises).filter(e => e.type === 'listening');
  expect(listening).toHaveLength(8);
  listening.forEach(e => { expect(e.audio_url).toBeNull(); expect(e.metadata.audio_pending).toBe(true); });
  expect(unit.lessons[3].new_vocabulary_ids).toEqual([]);
});
