const E = require('../scripts/data/english-a1/engine');
const UNIT_MODULES = require('../scripts/data/english-a1');
const { content } = require('../scripts/seed-english-a1');
const { isCorrectAnswer } = require('../services/answerGrader');
const { EXERCISE_TYPES } = require('../utils/exerciseTypes');

const c = content();
const units = E.load(UNIT_MODULES);

describe('English A1 data', () => {
  test('passes the curriculum validator', () => {
    expect(E.validate(units)).toEqual([]);
  });

  test('has the promised shape', () => {
    expect(c.units).toHaveLength(10);
    expect(c.lessons).toHaveLength(90);
    expect(c.lessons.filter((l) => l.type === 'regular')).toHaveLength(80);
    expect(c.lessons.filter((l) => l.type === 'checkpoint')).toHaveLength(10);
    expect(c.vocabulary.length).toBeGreaterThanOrEqual(560);
  });

  test('every word is new exactly once', () => {
    const seen = new Set();
    for (const v of c.vocabulary) {
      const k = v.word.toLowerCase();
      expect(seen.has(k)).toBe(false);
      seen.add(k);
    }
  });

  test('every objective reads "I can ..." and is different', () => {
    const objectives = units.flatMap((u) => u.lessons.map((l) => l.objective));
    expect(objectives.every((o) => /^I can [a-z]/.test(o))).toBe(true);
    expect(new Set(objectives).size).toBe(objectives.length);
  });

  test('lessons are not clones: many different exercise mixes', () => {
    const mixes = new Set();
    for (const l of c.lessons.filter((x) => x.type === 'regular')) {
      const m = {};
      for (const e of c.byLesson[l.id]) m[e.type] = (m[e.type] || 0) + 1;
      mixes.add(JSON.stringify(Object.entries(m).sort()));
    }
    expect(mixes.size).toBeGreaterThanOrEqual(20);
  });

  test('ids are unique and use the eng-a1- prefix', () => {
    const ids = [...c.vocabulary, ...c.units, ...c.lessons, ...c.exercises].map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every((id) => id.startsWith('eng-a1-'))).toBe(true);
  });

  test('every word comes back later: at least 3 later exercises for nearly all, never fewer than 2', () => {
    const order = c.lessons.map((l) => l.id);
    const introduced = {};
    let n = 0;
    units.forEach((u) => u.lessons.forEach((l, li) => {
      const lid = `eng-a1-u${String(u.n).padStart(2, '0')}-l${li + 1}`;
      l.words.forEach(() => { introduced[c.vocabulary[n++].id] = lid; });
    }));
    const low = [];
    for (const [vid, lid] of Object.entries(introduced)) {
      let k = 0;
      for (const later of order.slice(order.indexOf(lid) + 1)) {
        for (const e of c.byLesson[later]) if ((e.metadata.vocab_ids || []).includes(vid)) k++;
      }
      expect(k).toBeGreaterThanOrEqual(2);
      if (k < 3) low.push(vid);
    }
    expect(low.length).toBeLessThanOrEqual(5);
  });
});

describe('English A1 exercises', () => {
  test('only ENUM types, sensible sizes', () => {
    for (const e of c.exercises) expect(EXERCISE_TYPES).toContain(e.type);
    for (const l of c.lessons) {
      const n = c.byLesson[l.id].length;
      expect(n).toBeGreaterThanOrEqual(9);
    }
  });

  test('choice questions: exactly one correct option, no duplicates', () => {
    for (const e of c.exercises.filter((x) => ['multiple-choice', 'listening', 'fill-blank', 'true-false'].includes(x.type))) {
      expect(new Set(e.options).size).toBe(e.options.length);
      expect(e.options.filter((o) => o === e.correct_answer)).toHaveLength(1);
    }
  });

  test('match: pairs are unique on both sides', () => {
    for (const e of c.exercises.filter((x) => x.type === 'match')) {
      expect(e.options.length % 2).toBe(0);
      const left = e.options.filter((_, i) => i % 2 === 0);
      const right = e.options.filter((_, i) => i % 2 === 1);
      expect(new Set(left).size).toBe(left.length);
      expect(new Set(right).size).toBe(right.length);
      expect(left.length).toBeGreaterThanOrEqual(3);
    }
  });

  test('word order: the tiles rebuild the answer, not already in order', () => {
    for (const e of c.exercises.filter((x) => x.type === 'word-order')) {
      expect([...e.options].sort().join(' ')).toBe(e.correct_answer.split(' ').sort().join(' '));
      expect(e.options.join(' ')).not.toBe(e.correct_answer);
    }
  });

  test('speaking: English sentence, en-US, Arabic hint, no audio that gives the answer away', () => {
    for (const e of c.exercises.filter((x) => x.type === 'speaking')) {
      expect(e.metadata.lang).toBe('en-US');
      expect(/[؀-ۿ]/.test(e.hint)).toBe(true);
      expect(e.audio_url).toBeNull();
      expect(e.options).toBeNull();
    }
  });

  test('every exercise is linked to its vocabulary for the review system (except pure sentence fills)', () => {
    const linked = c.exercises.filter((e) => (e.metadata.vocab_ids || []).length > 0).length;
    expect(linked / c.exercises.length).toBeGreaterThan(0.9);
  });
});

describe('English A1 through the real grader', () => {
  const graded = c.exercises.filter((e) => ['multiple-choice', 'listening', 'fill-blank', 'true-false', 'word-order'].includes(e.type));

  test('the correct answer is accepted for every exercise', () => {
    for (const e of graded) expect(isCorrectAnswer(e, e.correct_answer)).toBe(true);
  });

  test('every wrong option is rejected', () => {
    for (const e of graded.filter((x) => x.type !== 'word-order')) {
      for (const o of e.options.filter((x) => x !== e.correct_answer)) expect(isCorrectAnswer(e, o)).toBe(false);
    }
  });

  test('word order: tiles joined WITHOUT spaces (what the apps used to send) are accepted, wrong order is not', () => {
    for (const e of graded.filter((x) => x.type === 'word-order')) {
      expect(isCorrectAnswer(e, e.correct_answer.split(' ').join(''))).toBe(true);
      expect(isCorrectAnswer(e, e.options.join(' '))).toBe(false);
    }
  });
});

describe('the validator really rejects bad data', () => {
  const clone = () => JSON.parse(JSON.stringify(UNIT_MODULES));
  test('a sentence with a word that is not taught yet', () => {
    const bad = clone();
    bad[0].lessons[0].sentences.push('Good morning, table.|صباح الخير.');
    expect(E.validate(E.load(bad)).some((m) => m.includes('"table" before it is taught'))).toBe(true);
  });
  test('a word that is new twice', () => {
    const bad = clone();
    bad[0].lessons[1].words.push(bad[0].lessons[0].words[0]);
    expect(E.validate(E.load(bad)).some((m) => m.includes('already new'))).toBe(true);
  });
  test('an objective that is not "I can ..."', () => {
    const bad = clone();
    bad[0].lessons[0].objective = 'names in a real-world situation.';
    expect(E.validate(E.load(bad)).some((m) => m.includes('objective must read'))).toBe(true);
  });
});

describe('English A1 audio manifest', () => {
  const { manifest } = require('../scripts/english-audio');
  test('every clip has a unique file name and text, and every audio_text is covered', () => {
    const m = manifest();
    expect(new Set(m.map((x) => x.file)).size).toBe(m.length);
    expect(new Set(m.map((x) => x.text)).size).toBe(m.length);
    const files = new Set(m.map((x) => x.file));
    for (const e of c.exercises.filter((x) => x.audio_text)) {
      expect(files.has(E.audioFileFor(e.audio_text.trim()))).toBe(true);
    }
    for (const v of c.vocabulary) expect(files.has(E.audioFileFor(v.word.trim()))).toBe(true);
  });
});

describe('Arabic lesson texts', () => {
  test('every teaching lesson and unit has Arabic title and description', () => {
    for (const u of c.units) {
      expect(/[؀-ۿ]/.test(u.title_ar)).toBe(true);
      expect(/[؀-ۿ]/.test(u.description_ar)).toBe(true);
    }
    for (const l of c.lessons) {
      expect(/[؀-ۿ]/.test(l.title_ar)).toBe(true);
      expect(/[؀-ۿ]/.test(l.description_ar)).toBe(true);
    }
  });
});
