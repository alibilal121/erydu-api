const { FIXES } = require('../scripts/fix-i18n-today-keys');

describe('today.* wording fixes', () => {
  test('12 rows, every new value differs and none is empty', () => {
    expect(FIXES).toHaveLength(12);
    for (const [, , oldV, newV] of FIXES) { expect(newV.length).toBeGreaterThan(0); expect(newV).not.toBe(oldV); }
  });
  test('gates text keeps both placeholders in en and ar', () => {
    for (const f of FIXES.filter((x) => x[1] === 'today.gatesPassed')) {
      expect(f[3]).toContain('{n}'); expect(f[3]).toContain('{total}');
    }
  });
  test('Arabic rows are Arabic', () => {
    for (const f of FIXES.filter((x) => x[0] === 'ar')) expect(/[؀-ۿ]/.test(f[3])).toBe(true);
  });
});
