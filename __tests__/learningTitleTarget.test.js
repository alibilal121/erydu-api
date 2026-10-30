// This suite isolates content localization; auth behavior is covered by authGuard.test.js.
jest.mock('../middleware/auth', () => (req, res, next) => { req.user = { userId: 1, role: 'admin' }; next(); });
jest.mock('fs', () => ({ ...jest.requireActual('fs'), mkdirSync: jest.fn() }));
jest.mock('../config/database', () => ({ query: jest.fn() }));
const express = require('express');
const request = require('supertest');
const db = require('../config/database');
const { localizeLearningRow } = require('../helpers/i18nContent');

test('Arabic labels never replace Spanish target text or mutate the source', () => {
  const row = { title: 'Greetings', title_ar: 'التحيات', title_target: 'Saludos' };
  expect(localizeLearningRow(row, ['title'], 'ar')).toEqual({ title: 'التحيات', title_target: 'Saludos' });
  expect(row.title).toBe('Greetings');
});

test('missing Arabic falls back to English; absent target is explicit null', () => {
  expect(localizeLearningRow({ name: 'Spanish', name_ar: '' }, ['name'], 'ar'))
    .toEqual({ name: 'Spanish', name_target: null });
});

test.each([
  ['/learning/courses', true, 'name'],
  ['/learning/courses/spanish-explorer', false, 'name'],
  ['/learning/courses/spanish-explorer/units', true, 'title'],
  ['/learning/units/spa-a1-u01', false, 'title'],
  ['/learning/lessons/spa-a1-u01-l01', false, 'title'],
])('%s exposes target text beside the requested interface label', async (url, list, field) => {
  db.query.mockResolvedValue([[{ id: 'same-id', [field]: 'Hello', [`${field}_ar`]: 'مرحبًا', [`${field}_target`]: 'Hola' }]]);
  const app = express(); app.use('/learning', require('../routes/learningRoutes'));
  const response = await request(app).get(url).set('x-lang', 'ar');
  expect(response.status).toBe(200);
  const row = list ? response.body[0] : response.body;
  expect(row).toMatchObject({ id: 'same-id', [field]: 'مرحبًا', [`${field}_target`]: 'Hola' });
  expect(row[`${field}_ar`]).toBeUndefined();
});
