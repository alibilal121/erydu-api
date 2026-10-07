jest.mock('../config/database', () => ({ query: jest.fn() }));
const db = require('../config/database');
const svc = require('../services/onboardingService');

beforeEach(() => db.query.mockReset());

test('level to skipped units, never the whole course', () => {
  expect(svc.unitsToSkip('beginner', 12)).toBe(0);
  expect(svc.unitsToSkip('elementary', 12)).toBe(3);
  expect(svc.unitsToSkip('intermediate', 12)).toBe(6);
  expect(svc.unitsToSkip('advanced', 12)).toBe(9);
  expect(svc.unitsToSkip('advanced', 2)).toBe(1);
  expect(svc.unitsToSkip('advanced', 1)).toBe(0);
  expect(svc.unitsToSkip('bogus', 12)).toBe(0);
});

test('score to level', () => {
  expect(svc.levelFromScore(10, 10)).toBe('advanced');
  expect(svc.levelFromScore(6, 10)).toBe('intermediate');
  expect(svc.levelFromScore(4, 10)).toBe('elementary');
  expect(svc.levelFromScore(1, 10)).toBe('beginner');
  expect(svc.levelFromScore(0, 0)).toBe('beginner');
});

test('weekly goal accepts only the offered sizes', () => {
  [50, 100, 200].forEach((n) => expect(svc.isGoal(n)).toBe(true));
  [0, 7, '50', 1e9, null].forEach((n) => expect(svc.isGoal(n)).toBe(false));
});

test('the test never exposes answers and spreads over the course', async () => {
  const rows = Array.from({ length: 40 }, (_, i) => ({ id: `e${i}`, question: `q${i}`, options: JSON.stringify(['a', 'b', 'c']), correct_answer: 'b', unit_order: i }));
  rows.push({ id: 'bad', question: 'x', options: JSON.stringify(['a', 'b']), correct_answer: 'z', unit_order: 99 });
  db.query.mockResolvedValueOnce([rows]);
  const qs = await svc.buildTest('c1', 10);
  expect(qs).toHaveLength(10);
  expect(qs[0].id).toBe('e0');
  expect(qs[9].id).toBe('e36');
  expect(JSON.stringify(qs)).not.toMatch(/correct/);
  expect(qs.find((q) => q.id === 'bad')).toBeUndefined();
});

test('grading is done on the server', async () => {
  db.query.mockResolvedValueOnce([[{ id: 'e1', correct_answer: 'b' }, { id: 'e2', correct_answer: 'a' }]]);
  const g = await svc.gradeTest('c1', [{ exerciseId: 'e1', answer: 'b' }, { exerciseId: 'e2', answer: 'c' }, { exerciseId: 'zz', answer: 'a' }]);
  expect(g).toEqual({ correct: 1, total: 3, level: 'beginner' });
  expect(await svc.gradeTest('c1', [])).toBeNull();
});

test('applying a level marks earlier units done and keeps existing progress', async () => {
  db.query
    .mockResolvedValueOnce([[{ id: 'u1' }, { id: 'u2' }, { id: 'u3' }, { id: 'u4' }]]) // units
    .mockResolvedValueOnce([{}]) // upsert user_courses
    .mockResolvedValueOnce([[{ id: 'l1' }, { id: 'l2' }]]) // lessons of skipped units
    .mockResolvedValueOnce([[{ completed_lessons: '["old"]', completed_units: '[]' }]]) // progress
    .mockResolvedValueOnce([{}]);
  const r = await svc.applyLevel(7, 'c1', 'intermediate', 70);
  expect(r).toEqual({ level: 'intermediate', skippedUnits: 2, totalUnits: 4 });
  const upd = db.query.mock.calls[4];
  expect(JSON.parse(upd[1][0]).sort()).toEqual(['l1', 'l2', 'old']);
  expect(JSON.parse(upd[1][1])).toEqual(['u1', 'u2']);
  await expect(svc.applyLevel(7, 'c1', 'nope')).rejects.toThrow('Invalid level');
});

test('week starts on Monday', () => {
  expect(svc.weekStart(new Date('2026-10-08T12:00:00Z')).toISOString()).toBe('2026-10-05T00:00:00.000Z');
  expect(svc.weekStart(new Date('2026-10-11T23:00:00Z')).toISOString()).toBe('2026-10-05T00:00:00.000Z');
});
