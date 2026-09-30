const { KEYS } = require('../scripts/add-i18n-app-missing');

describe('app missing i18n keys', () => {
  test('every key has English and Arabic text', () => {
    for (const [key, [en, ar]] of Object.entries(KEYS)) {
      expect(en.trim()).not.toBe('');
      expect(/[؀-ۿ]/.test(ar)).toBe(true);
      expect(key).toMatch(/^[a-z]+(\.[A-Za-z]+)+$/);
    }
  });
  test('placeholders match in both languages', () => {
    for (const [, [en, ar]] of Object.entries(KEYS)) {
      const p = (s) => (s.match(/\{\w+\}/g) || []).sort().join(',');
      expect(p(en)).toBe(p(ar));
    }
  });
});
