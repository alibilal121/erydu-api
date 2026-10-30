const { normalizeScenario } = require('../services/roleplayScenarioEditor');
const base = {
  id: 'test_scenario_1', course_id: 'chinese-basics', title: 'At the café',
  character_name: 'Barista', system_prompt: 'You are a helpful barista',
  starter_message: 'Hello, what would you like?', difficulty: 2,
};
test('new scenario stays a draft until explicitly published', () => {
  const row = normalizeScenario(base, { creating: true });
  expect(row.is_published).toBe(0);
  expect(row.course_id).toBe('chinese-basics');
});
test('cannot create blank AI scenario', () => {
  expect(() => normalizeScenario({ ...base, starter_message: '  ' }, { creating: true })).toThrow(/starter_message/);
});
test('cannot inject DB columns through user input', () => {
  expect(() => normalizeScenario({ ...base, created_at: '2024-01-01', id: 'x;DROP' }, { creating: true })).toThrow(/Invalid scenario ID/);
});
test('only known editable fields can change on update', () => {
  const old = normalizeScenario(base, { creating: true });
  const updated = normalizeScenario({ title_ar: 'في المقهى', created_at: 'something' }, { prior: old });
  expect(updated.title_ar).toBe('في المقهى');
  expect(updated.created_at).toBeUndefined();
});
test('rejects invalid difficulty and missing required course', () => {
  expect(() => normalizeScenario({ ...base, difficulty: 8 }, { creating: true })).toThrow();
  expect(() => normalizeScenario({ ...base, course_id: '' }, { creating: true })).toThrow();
});
