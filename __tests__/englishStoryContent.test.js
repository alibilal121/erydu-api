const stories = require('../seed/english-unit-stories.json');
test('each English unit has its own levelled, translated story and valid reading check', () => {
  expect(stories).toHaveLength(10);
  expect(new Set(stories.map(s => s.id)).size).toBe(10);
  expect(new Set(stories.map(s => s.unit_id)).size).toBe(10);
  stories.forEach((s, i) => {
    expect(s.unit_id).toBe('eng-a1-u' + String(i + 1).padStart(2, '0'));
    expect(s.course_id).toBe('english-essentials');
    expect(s.image_index).toBe(i);
    expect(s.level_label).toMatch(/^A1/);
    expect(s.lines.length).toBeGreaterThanOrEqual(8);
    expect(s.lines.length).toBeLessThanOrEqual(16);
    s.lines.forEach(l => {
      expect(l.text.trim()).not.toBe('');
      expect(l.translation_ar).toMatch(/[\u0600-\u06ff]/);
    });
    expect(s.questions).toHaveLength(2);
    s.questions.forEach(q => {
      const en = q.options_en || q.options, ar = q.options_ar || q.options;
      expect(q.en).toBeTruthy(); expect(q.ar).toBeTruthy();
      expect(ar.length).toBe(en.length);
      expect(Number.isInteger(q.correct)).toBe(true);
      expect(q.correct).toBeGreaterThanOrEqual(0);
      expect(q.correct).toBeLessThan(en.length);
    });
  });
});
