jest.mock('../config/database', () => ({ query: jest.fn() }));
jest.mock('../middleware/auth', () => (req, res, next) => { req.user = { userId: 1, role: 'admin' }; next(); });
jest.mock('../middleware/admin', () => (req, res, next) => next());

const express = require('express');
const request = require('supertest');
const db = require('../config/database');
const storyRoutes = require('../routes/storyRoutes');
const roleplayRoutes = require('../routes/adminRoleplayRoutes');

const app = express();
app.use(express.json());
app.use('/admin/learning/stories', storyRoutes);
app.use('/admin/roleplay', roleplayRoutes);

const validScenario = {
  id: 'test_cafe', course_id: 'chinese-basics', title: 'At the café',
  character_name: 'Barista', system_prompt: 'Speak as a barista',
  starter_message: 'Welcome!',
};

beforeEach(() => jest.resetAllMocks());

test('story creation refuses immediate publish before lines exist', async () => {
  const response = await request(app).post('/admin/learning/stories')
    .send({ id: 'story_new', course_id: 'english-basics', title: 'Story', is_published: true });
  expect(response.status).toBe(400);
  expect(response.body.error).toMatch(/draft/);
  expect(db.query).not.toHaveBeenCalled();
});

test('new translated story is drafted with Arabic metadata', async () => {
  db.query.mockResolvedValueOnce([{ affectedRows: 1 }])
    .mockResolvedValueOnce([[{
      id: 'story_new', course_id: 'english-basics', title: 'A New Story',
      title_ar: 'قصة جديدة', is_published: 0,
    }]]);
  const res = await request(app).post('/admin/learning/stories')
    .send({
      id: 'story_new', course_id: 'english-basics', title: 'A New Story',
      title_ar: 'قصة جديدة', description_ar: 'اقرأ القصة', is_published: false,
    });
  expect(res.status).toBe(201);
  expect(res.body.is_published).toBe(0);
  expect(db.query.mock.calls[0][0]).toContain('title_ar');
  expect(db.query.mock.calls[0][1]).toContain('قصة جديدة');
});

test('stories cannot be published with zero reading lines', async () => {
  db.query.mockResolvedValueOnce([[{ total: 0 }]]);
  const response = await request(app).put('/admin/learning/stories/story_new')
    .send({ is_published: true });
  expect(response.status).toBe(400);
  expect(response.body.error).toMatch(/line/);
});

test('scenario authoring creates a draft scoped to the selected language course', async () => {
  db.query.mockResolvedValueOnce([[{ id: 'chinese-basics', is_published: 1 }]])
    .mockResolvedValueOnce([{ affectedRows: 1 }])
    .mockResolvedValueOnce([[{ ...validScenario, is_published: 0 }]]);
  const response = await request(app).post('/admin/roleplay/scenarios').send(validScenario);
  expect(response.status).toBe(201);
  expect(response.body.is_published).toBe(0);
  expect(db.query.mock.calls[1][0]).toContain('INSERT INTO roleplay_scenarios');
});

test('scenario authoring rejects a missing course before insertion', async () => {
  db.query.mockResolvedValueOnce([[]]);
  const response = await request(app).post('/admin/roleplay/scenarios').send(validScenario);
  expect(response.status).toBe(400);
  expect(db.query).toHaveBeenCalledTimes(1);
});

test('scenario editor rejects incomplete character prompts', async () => {
  const response = await request(app).post('/admin/roleplay/scenarios')
    .send({ ...validScenario, system_prompt: '' });
  expect(response.status).toBe(400);
  expect(db.query).not.toHaveBeenCalled();
});
