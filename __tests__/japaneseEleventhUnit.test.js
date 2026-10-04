const draft = require('../docs/agents/reports/school-lesson-author/JAPANESE-N5-CONTENT/unit-11-content.json');
const previous = require('../docs/agents/reports/school-lesson-author/JAPANESE-N5-CONTENT/unit-10-content.json');
const unit = draft.units[0];
const words = new Map(unit.vocabulary.map(v => [v.id, v]));
const prior = new Map(previous.units[0].vocabulary.map(v => [v.id, v]));

test('earlier-unit retrieval resolves previous earlier taught records and does not test future vocabulary', () => {
  expect(draft.previous_unit_dependencies.map(id => prior.get(id).word)).toEqual(["たすけがひつようです。", "まってください。"]);
  unit.lessons.forEach((lesson, index) => {
    let retrieval = 0;
    lesson.exercises.forEach(e => {
      e.metadata.vocab_ids.forEach(id => {
        expect(prior.has(id) || words.has(id)).toBe(true);
        if (prior.has(id) && e.type === "multiple-choice" && e.metadata.vocab_ids.length === 1) expect(e.correct_answer).toBe(prior.get(id).word);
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

test('unit 11 tiles preserve canonical target words and particle attachment', () => {
  unit.lessons.flatMap(l=>l.exercises).filter(e=>e.type==='word-order').forEach(e=>{
    expect(e.metadata.word_order_tokens.join('')).toBe(e.correct_answer);
    expect([...e.options].sort()).toEqual([...e.metadata.word_order_tokens].sort());
  });
  const used = new Set(unit.lessons.flatMap(l=>l.exercises).flatMap(e=>e.metadata.vocab_ids));
  unit.vocabulary.forEach(v=>expect(used.has(v.id)).toBe(true));
});

test('explicit unit 11 cloze meanings distinguish the explicitly taught phrase meanings',()=>{
  const cloze=unit.lessons[3].exercises.filter(e=>e.type==='fill-blank');
  expect(cloze.map(e=>e.correct_answer)).toEqual(["いきました。", "でした。", "いきませんでした。"]);
  cloze.forEach(e=>expect(e.question).toContain('Meaning:'));
});

test('unit 11 content retains empty-audio and independent-review gates', () => {
  expect(draft.course.is_published).toBe(0);
  expect(unit.lessons.map(l => l.exercises.length)).toEqual([10, 10, 10, 12]);
  const listening = unit.lessons.flatMap(l => l.exercises).filter(e => e.type === 'listening');
  expect(listening).toHaveLength(8);
  listening.forEach(e => { expect(e.audio_url).toBeNull(); expect(e.metadata.audio_pending).toBe(true); });
  expect(unit.lessons[3].new_vocabulary_ids).toEqual([]);
});
