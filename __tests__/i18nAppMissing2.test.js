const { KEYS } = require('../scripts/add-i18n-app-missing-2');

describe('25 more app texts', () => {
  test('25 keys; Arabic is Arabic; placeholders are kept in both languages', () => {
    const entries = Object.entries(KEYS);
    expect(entries).toHaveLength(25);
    for (const [, [en, ar]] of entries) {
      expect(/[A-Za-z]/.test(en)).toBe(true);
      expect(/[؀-ۿ]/.test(ar)).toBe(true);
      for (const ph of en.match(/\{[a-z]+\}/g) || []) expect(ar).toContain(ph);
    }
  });
});
