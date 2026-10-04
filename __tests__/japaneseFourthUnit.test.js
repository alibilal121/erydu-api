const draft = require('../docs/agents/reports/school-lesson-author/JAPANESE-N5-CONTENT/unit-04-content.json');
const previous = require('../docs/agents/reports/school-lesson-author/JAPANESE-N5-CONTENT/unit-03-content.json');
const unit = draft.units[0];
const words = new Map(unit.vocabulary.map(v => [v.id, v]));
const prior = new Map(previous.units[0].vocabulary.map(v => [v.id, v]));

test('daily-life retrieval resolves previous family records and does not test future vocabulary', () => {
  expect(draft.previous_unit_dependencies.map(id => prior.get(id).word)).toEqual(['ちち', 'はは']);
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

test('daily schedule tiles preserve complete unspaced Japanese and taught clock readings', () => {
  unit.lessons.flatMap(l => l.exercises).filter(e => e.type === 'word-order').forEach(e => {
    expect(e.metadata.word_order_tokens.join('')).toBe(e.correct_answer);
    expect([...e.options].sort()).toEqual([...e.metadata.word_order_tokens].sort());
  });
  const byKey = Object.fromEntries(unit.vocabulary.map(v => [v.key, v]));
  expect(byKey.wake_730.word).toBe('しちじさんじゅっぷんにおきます。');
  expect(byKey.work_range.word).toBe('くじからごじまではたらきます。');
  expect(unit.guidebook.script_reference.weekday_kanji.map(x => x.meaning)).toEqual(['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']);
});

test('checkpoint separately tests action place, object and clock-time particles', () => {
  const cloze = unit.lessons[3].exercises.filter(e => e.type === 'fill-blank');
  expect(cloze.map(e => e.correct_answer)).toEqual(['で', 'を', 'に']);
  cloze.forEach(e => expect(e.options.filter(x => x === e.correct_answer)).toHaveLength(1));
});

test('daily-life content retains empty-audio and independent-review gates', () => {
  expect(draft.course.is_published).toBe(0);
  expect(unit.lessons.map(l => l.exercises.length)).toEqual([10, 10, 10, 12]);
  const listening = unit.lessons.flatMap(l => l.exercises).filter(e => e.type === 'listening');
  expect(listening).toHaveLength(8);
  listening.forEach(e => { expect(e.audio_url).toBeNull(); expect(e.metadata.audio_pending).toBe(true); });
  expect(unit.lessons[3].new_vocabulary_ids).toEqual([]);
});
