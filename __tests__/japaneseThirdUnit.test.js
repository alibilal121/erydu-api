const draft = require('../docs/agents/reports/school-lesson-author/JAPANESE-N5-CONTENT/unit-03-content.json');
const previous = require('../docs/agents/reports/school-lesson-author/JAPANESE-N5-CONTENT/unit-02-content.json');
const unit = draft.units[0];
const words = new Map(unit.vocabulary.map(v => [v.id, v]));
const previousWords = new Map(previous.units[0].vocabulary.map(v => [v.id, v]));

test('family-unit dependencies resolve to actual unchanged unit-2 vocabulary', () => {
  expect(draft.previous_unit_dependencies.map(id => previousWords.get(id).word)).toEqual(['にほん', 'イラク']);
  unit.lessons.forEach((lesson, index) => {
    let retrieval = 0;
    lesson.exercises.forEach(e => {
      e.metadata.vocab_ids.forEach(id => {
        expect(previousWords.has(id) || words.has(id)).toBe(true);
        if (words.has(id)) expect(words.get(id).introduced_in).toBeLessThanOrEqual(Math.min(index + 1, 3));
      });
      if (e.metadata.retrieval) {
        retrieval += 1;
        e.metadata.vocab_ids.forEach(id => expect(previousWords.has(id) || words.get(id).introduced_in < index + 1).toBe(true));
      }
    });
    expect(retrieval).toBeGreaterThanOrEqual(2);
  });
});

test('Japanese family tiles reconstruct unspaced sentences without losing particles', () => {
  unit.lessons.flatMap(l => l.exercises).filter(e => e.type === 'word-order').forEach(e => {
    expect(e.metadata.word_order_tokens.join('')).toBe(e.correct_answer);
    expect([...e.options].sort()).toEqual([...e.metadata.word_order_tokens].sort());
  });
});

test('family register and animate/inanimate distinctions are explicit', () => {
  const byKey = Object.fromEntries(unit.vocabulary.map(v => [v.key, v]));
  expect(byKey.father.translation).toContain('outside my family');
  expect(byKey.your_father.translation).toContain('respectful');
  expect(byKey.friend_exists.word).toBe('ともだちがいます。');
  expect(byKey.book_exists.word).toBe('ほんがあります。');
  const verdicts = unit.lessons.flatMap(l => l.exercises).filter(e => e.type === 'true-false').map(e => e.correct_answer);
  expect(verdicts).toEqual(['false', 'true', 'false', 'true']);
});

test('new family unit preserves draft-only recording and review gates', () => {
  expect(draft.course.is_published).toBe(0);
  expect(unit.lessons.map(l => l.exercises.length)).toEqual([10, 10, 10, 12]);
  const listening = unit.lessons.flatMap(l => l.exercises).filter(e => e.type === 'listening');
  expect(listening).toHaveLength(8);
  listening.forEach(e => { expect(e.audio_url).toBeNull(); expect(e.metadata.audio_pending).toBe(true); });
  expect(unit.lessons[3].new_vocabulary_ids).toEqual([]);
});
