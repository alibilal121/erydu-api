const { UNITS, LESSONS } = require('../scripts/add-i18n-hsk1-titles');
const AR = /[؀-ۿ]/;

describe('HSK1 Arabic titles', () => {
  test('11 units and 44 lessons (33 teaching + 11 checkpoints), all in Arabic', () => {
    expect(Object.keys(UNITS)).toHaveLength(11);
    expect(Object.keys(LESSONS)).toHaveLength(44);
    for (const [title, desc] of Object.values(UNITS)) { expect(AR.test(title)).toBe(true); expect(AR.test(desc)).toBe(true); }
    for (const t of Object.values(LESSONS)) expect(AR.test(t)).toBe(true);
  });
  test('every unit has a checkpoint and the Chinese grammar characters are kept', () => {
    for (const id of Object.keys(UNITS)) expect(LESSONS[`${id}-cp`]).toBeDefined();
    expect(UNITS['hsk1-u01'][1]).toContain('吗');
    expect(UNITS['hsk1-u11'][1]).toContain('会');
  });
});
