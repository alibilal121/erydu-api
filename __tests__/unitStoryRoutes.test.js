jest.mock('../config/database', () => ({ query: jest.fn() }));
jest.mock('../middleware/auth', () => (req, res, next) => { req.user = { userId: 7 }; next(); });
jest.mock('../services/entitlementService', () => ({ requireCourseAccess: () => (req, res, next) => next() }));
jest.mock('../services/unitStoryService', () => ({ listStories: jest.fn(), storyForUser: jest.fn(), checkAnswers: jest.fn() }));
const express = require('express');
const request = require('supertest');
const db = require('../config/database');
const service = require('../services/unitStoryService');
const app = express(); app.use(express.json()); app.use('/learning', require('../routes/unitStoryRoutes'));
beforeEach(() => jest.resetAllMocks());
test('unpublished stories cannot be read', async () => {
  service.storyForUser.mockResolvedValue(null);
  expect((await request(app).get('/learning/stories/hidden')).status).toBe(404);
});
test('locked unit content and completion are rejected', async () => {
  service.storyForUser.mockResolvedValue({ id: 'later', available: false });
  expect((await request(app).get('/learning/stories/later/lines')).status).toBe(403);
  expect((await request(app).post('/learning/stories/later/complete').send({ answers: [0] })).status).toBe(403);
  expect(db.query).not.toHaveBeenCalled();
});
test('answer keys never appear in the reader response', async () => {
  service.storyForUser.mockResolvedValue({ id: 'one', available: true, questions: [{ en: 'Who?', correct: 1 }] });
  const result = await request(app).get('/learning/stories/one');
  expect(result.body.questions).toEqual([{ en: 'Who?' }]);
});
test('wrong quiz answers do not save completion', async () => {
  service.storyForUser.mockResolvedValue({ id: 'one', available: true, questions: [{}] });
  service.checkAnswers.mockReturnValue(false);
  expect((await request(app).post('/learning/stories/one/complete').send({ answers: [0] })).status).toBe(422);
  expect(db.query).not.toHaveBeenCalled();
});
test('a successful completion is saved without claiming unpaid XP', async () => {
  service.storyForUser.mockResolvedValue({ id: 'one', available: true, questions: [] });
  db.query.mockResolvedValueOnce([[{ n: 8 }]]).mockResolvedValueOnce([{}]);
  const result = await request(app).post('/learning/stories/one/complete').send({});
  expect(result.body).toMatchObject({ completed: true, xp_awarded: 0 });
  expect(db.query.mock.calls[1][1]).toEqual([7, 'one']);
});
