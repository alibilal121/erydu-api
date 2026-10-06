// resolveCourseId decides which language course content endpoints serve.
jest.mock('../config/database', () => ({ query: jest.fn() }));
const db = require('../config/database');
const { resolveCourseId } = require('../services/learningCourse');

const req = (headers = {}, query = {}, userId = 5) => ({ headers, query, user: { userId } });
beforeEach(() => db.query.mockReset());

test('the course the app sends wins over the saved enrollment', async () => {
  db.query.mockResolvedValueOnce([[{ id: 'german-a1' }]]);
  expect(await resolveCourseId(req({ 'x-learning-course': 'german-a1' }))).toBe('german-a1');
  expect(db.query).toHaveBeenCalledTimes(1);
  expect(db.query.mock.calls[0][1]).toEqual(['german-a1']);
});

test('?course_id= works like the header', async () => {
  db.query.mockResolvedValueOnce([[{ id: 'french-a1' }]]);
  expect(await resolveCourseId(req({}, { course_id: 'french-a1' }))).toBe('french-a1');
});

test('an unknown or malformed course is ignored and the saved enrollment is used', async () => {
  db.query.mockResolvedValueOnce([[]]); // header course does not exist
  db.query.mockResolvedValueOnce([[{ course_id: 'spanish-explorer' }]]);
  expect(await resolveCourseId(req({ 'x-learning-course': 'nope' }))).toBe('spanish-explorer');
  db.query.mockReset();
  db.query.mockResolvedValueOnce([[{ course_id: 'korean-topik1' }]]);
  // SQL-looking input never reaches the database
  expect(await resolveCourseId(req({ 'x-learning-course': "x'; DROP TABLE courses;--" }))).toBe('korean-topik1');
  expect(db.query).toHaveBeenCalledTimes(1);
});

test('no enrollment: use the course the learner has learned most words from', async () => {
  db.query.mockResolvedValueOnce([[]]).mockResolvedValueOnce([[{ course_id: 'turkish-journey' }]]);
  expect(await resolveCourseId(req())).toBe('turkish-journey');
});

test('nothing known: legacy default, or null when asked', async () => {
  db.query.mockResolvedValue([[]]);
  expect(await resolveCourseId(req())).toBe('chinese-basics');
  expect(await resolveCourseId(req(), { fallback: null })).toBeNull();
});
