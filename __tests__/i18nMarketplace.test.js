const { KEYS } = require('../scripts/add-i18n-marketplace');

describe('marketplace texts', () => {
  test('22 keys, all under marketplace., English is Latin and Arabic is Arabic', () => {
    const entries = Object.entries(KEYS);
    expect(entries).toHaveLength(22);
    for (const [k, [en, ar]] of entries) {
      expect(k.startsWith('marketplace.')).toBe(true);
      expect(/[A-Za-z]/.test(en)).toBe(true);
      expect(/[؀-ۿ]/.test(ar)).toBe(true);
    }
  });
});
