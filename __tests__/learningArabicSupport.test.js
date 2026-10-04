jest.mock('fs', () => ({ ...jest.requireActual('fs'), mkdirSync: jest.fn() }));
jest.mock('../config/database', () => ({ query: jest.fn() }));
jest.mock('../middleware/auth', () => (req, res, next) => { req.user = { userId: 1 }; next(); });
const express = require('express');
const request = require('supertest');
const db = require('../config/database');
const { localizeExercise, localizeRow, serializeGuidebook } = require('../helpers/i18nContent');

test.each([JSON.stringify, x => x])('Arabic metadata reads both storage shapes without changing Spanish grading', encode => {
  const row = { question: 'Choose', hint: 'Think', options: ['hola', 'adiós'], correct_answer: 'hola', metadata: encode({ lang: 'es-ES', ar: { question: 'اختر', hint: 'فكّر', feedback: 'أحسنت' } }) };
  expect(localizeExercise(row, 'ar')).toMatchObject({ question: 'اختر', hint: 'فكّر', feedback: 'أحسنت', correct_answer: 'hola', options: ['hola', 'adiós'], metadata: row.metadata });
  expect(row.question).toBe('Choose');
  expect(localizeExercise(row, 'en')).toBe(row);
});
test.each([null, '{bad', '[]', '{}', '{"ar":{"question":""}}'])('missing/malformed Arabic %s keeps normal English data', metadata => {
  const row = { question: 'Choose', correct_answer: 'Hola', metadata };
  expect(localizeExercise(row, 'ar')).toEqual(row);
});
test('Arabic vocabulary translation falls back and never changes target word', () => {
  expect(localizeRow({ word: 'hola', translation: 'hello', translation_ar: 'مرحبًا' }, ['translation'], 'ar')).toEqual({ word: 'hola', translation: 'مرحبًا' });
  expect(localizeRow({ word: 'hola', translation: 'hello', translation_ar: null }, ['translation'], 'ar').translation).toBe('hello');
});
test.each([
  ['/learning/guidebook/u1', '/learning', '../routes/learning-aliases'],
  ['/guidebook/u1', '/', '../routes/practiceRoutes'],
])('%s returns localized guidebook sections with unchanged camelCase contract', async (url, prefix, route) => {
  db.query.mockResolvedValue([[{ id: 'g1', unit_id: 'u1', title: 'Greetings', title_ar: 'التحيات', grammar_notes: 'English rule', grammar_notes_ar: 'قاعدة بالعربية', key_phrases: 'Hola', tips: 'English tip' }]]);
  const app = express(); app.use(prefix, require(route));
  const response = await request(app).get(url).set('x-lang', 'ar');
  expect(response.status).toBe(200);
  expect(response.body).toMatchObject({ title: 'التحيات', grammarNotes: 'قاعدة بالعربية', keyPhrases: 'Hola', tips: 'English tip' });
});
test('a course without Arabic guidebook support stays readable', () => {
  expect(serializeGuidebook({ title: 'HSK1', grammar_notes: 'Chinese rule' }, 'ar')).toMatchObject({ title: 'HSK1', grammarNotes: 'Chinese rule' });
});

test('Arabic SRS meaning cards translate their answer and distractors consistently', async () => {
  db.query.mockReset();
  db.query.mockResolvedValueOnce([[{ vocab_id: 'v1', course_id: 'c', word: 'hola', translation: 'hello', translation_ar: 'مرحبًا' }]])
    .mockResolvedValueOnce([[{ id: 'v2', course_id: 'c', word: 'adiós', translation: 'goodbye', translation_ar: 'وداعًا' }]]);
  const cards = await require('../services/vocabReviewService').getDue(1, { lang: 'ar' });
  expect(cards[0]).toMatchObject({ word: 'hola', translation: 'مرحبًا', correct_answer: 'مرحبًا' });
  expect(cards[0].options.sort()).toEqual(['مرحبًا', 'وداعًا'].sort());
});
