const { KEYS } = require('../scripts/add-i18n-lesson-ui');

const placeholders = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

test('every key has an English and an Arabic text, and both are non-empty', () => {
  for (const [key, pair] of Object.entries(KEYS)) {
    expect(pair).toHaveLength(2);
    expect(pair[0].trim().length).toBeGreaterThan(0);
    expect(pair[1].trim().length).toBeGreaterThan(0);
    expect(key).toMatch(/^lesson\.[A-Za-z]+$/);
  }
});

test('the Arabic text is really Arabic and the English is not', () => {
  const arabic = /[؀-ۿ]/;
  for (const [key, [en, ar]] of Object.entries(KEYS)) {
    expect({ key, ok: arabic.test(ar) }).toEqual({ key, ok: true });
    expect({ key, ok: arabic.test(en) }).toEqual({ key, ok: false });
  }
});

test('placeholders such as {xp} are identical in both languages', () => {
  for (const [key, [en, ar]] of Object.entries(KEYS)) {
    expect({ key, p: placeholders(ar) }).toEqual({ key, p: placeholders(en) });
  }
});

test('key names are unique and the list covers the lesson buttons', () => {
  const names = Object.keys(KEYS);
  expect(new Set(names).size).toBe(names.length);
  for (const k of ['lesson.btnCheck', 'lesson.btnContinue', 'lesson.btnGotIt', 'lesson.btnFinish', 'lesson.nextLesson', 'lesson.play', 'lesson.slow']) {
    expect(names).toContain(k);
  }
});
