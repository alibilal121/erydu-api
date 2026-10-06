// GET /learning/vocabulary: learned words come from the review schedules (not from user_courses,
// which is empty for almost every student), and the course scope flags learned words.
jest.mock('../config/database', () => ({ query: jest.fn() }));
jest.mock('../middleware/auth', () => (req, _res, next) => { req.user = { userId: 37 }; next(); });
const express = require('express');
const request = require('supertest');
const db = require('../config/database');

const app = express();
app.use('/learning', require('../routes/learningRoutes'));

const row = (o = {}) => ({
  id: 'v1', word: '你好', translation: 'hello', translation_ar: 'مرحبا', pronunciation: 'nǐ hǎo',
  part_of_speech: 'phrase', example_sentence: '你好吗？', example_translation: 'How are you?',
  example_translation_ar: 'كيف حالك؟', audio_url: 'https://x/a.mp3', image_url: null, course_id: 'chinese-basics',
  course_name: 'Mandarin Basics', course_name_ar: 'أساسيات الماندرين', language: 'Chinese', learned: 1, ...o,
});

beforeEach(() => db.query.mockReset());

test('learned scope reads vocab_review_schedules for the user, never user_courses', async () => {
  db.query.mockResolvedValueOnce([[row()]]);
  const res = await request(app).get('/learning/vocabulary').set('x-lang', 'en');
  expect(res.status).toBe(200);
  const [sql, params] = db.query.mock.calls[0];
  expect(sql).toMatch(/FROM vocab_review_schedules s/);
  expect(sql).not.toMatch(/user_courses/);
  expect(params).toEqual([37, 1000]);
  expect(res.body[0]).toMatchObject({ word: '你好', translation: 'hello', example_translation: 'How are you?', audio_url: 'https://x/a.mp3', learned: true, course_name: 'Mandarin Basics' });
});

test('Arabic: translations and course name are localized, *_ar keys are not leaked', async () => {
  db.query.mockResolvedValueOnce([[row()]]);
  const res = await request(app).get('/learning/vocabulary?lang=ar');
  expect(res.body[0].translation).toBe('مرحبا');
  expect(res.body[0].example_translation).toBe('كيف حالك؟');
  expect(res.body[0].course_name).toBe('أساسيات الماندرين');
  expect(res.body[0]).not.toHaveProperty('translation_ar');
});

test('course_id filters the learned list and the limit is capped', async () => {
  db.query.mockResolvedValueOnce([[row()]]);
  await request(app).get('/learning/vocabulary?course_id=german-a1&limit=999999');
  const [sql, params] = db.query.mock.calls[0];
  expect(sql).toMatch(/v\.course_id = \?/);
  expect(params).toEqual([37, 'german-a1', 1000]);
});

test('course scope without course_id falls back to the course the student learned most from', async () => {
  db.query
    .mockResolvedValueOnce([[]])                              // no user_courses row
    .mockResolvedValueOnce([[{ course_id: 'chinese-basics' }]]) // most-learned course
    .mockResolvedValueOnce([[row({ learned: 0 }), row({ id: 'v2', learned: 1 })]]);
  const res = await request(app).get('/learning/vocabulary?scope=course');
  expect(res.body.map(w => w.learned)).toEqual([false, true]);
  const [sql, params] = db.query.mock.calls[2];
  expect(sql).toMatch(/LEFT JOIN vocab_review_schedules s ON s\.vocab_id = v\.id AND s\.user_id = \?/);
  expect(params).toEqual([37, 'chinese-basics', 1000]);
});

test('course scope with no course anywhere returns an empty list', async () => {
  db.query.mockResolvedValue([[]]);
  const res = await request(app).get('/learning/vocabulary?scope=course');
  expect(res.body).toEqual([]);
});

test('a database error is a 500, not a silent empty list', async () => {
  const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
  db.query.mockRejectedValueOnce(new Error('boom'));
  const res = await request(app).get('/learning/vocabulary');
  expect(res.status).toBe(500);
  spy.mockRestore();
});
