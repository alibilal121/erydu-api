// Daily quests come back in the language the app asks for (x-lang: ar), English otherwise.
jest.mock('../config/database', () => ({ query: jest.fn() }));
jest.mock('../middleware/auth', () => (req, res, next) => { req.user = { userId: 7, role: 'user' }; next(); });

process.env.JWT_SECRET = 'test-secret';
const express = require('express');
const request = require('supertest');
const db = require('../config/database');

const QUEST = {
  id: 'q1', title: 'Earn 50 XP', title_ar: 'اربح 50 نقطة خبرة',
  description: 'Collect 50 XP today', description_ar: 'اجمع 50 نقطة خبرة اليوم',
  icon: '⭐', quest_type: 'earn_xp', target_value: 50, xp_reward: 30,
  current_value: 0, completed: 0, reward_claimed: 0,
};

function app() {
  const a = express();
  a.use('/learning', require('../routes/learningRoutes'));
  return a;
}

beforeEach(() => { db.query.mockReset(); db.query.mockResolvedValue([[QUEST]]); });

test('Arabic when x-lang is ar', async () => {
  const r = await request(app()).get('/learning/gamification/quests').set('x-lang', 'ar');
  expect(r.status).toBe(200);
  expect(r.body[0].title).toBe('اربح 50 نقطة خبرة');
  expect(r.body[0].description).toBe('اجمع 50 نقطة خبرة اليوم');
  expect(r.body[0].title_ar).toBe('اربح 50 نقطة خبرة'); // still there for the web
});

test('English by default', async () => {
  const r = await request(app()).get('/learning/gamification/quests');
  expect(r.body[0].title).toBe('Earn 50 XP');
});

test('falls back to English when there is no Arabic text', async () => {
  db.query.mockResolvedValue([[{ ...QUEST, title_ar: null, description_ar: null }]]);
  const r = await request(app()).get('/learning/gamification/quests').set('x-lang', 'ar');
  expect(r.body[0].title).toBe('Earn 50 XP');
});
