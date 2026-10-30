jest.mock('../config/database', () => ({ query: jest.fn() }));
jest.mock('../middleware/auth', () => (req, res, next) => { req.user = { userId: 7 }; next(); });
jest.mock('../services/onboardingService', () => ({ status: jest.fn() }));
const request = require('supertest');
const express = require('express');
const db = require('../config/database');
const onboarding = require('../services/onboardingService');
const app = express();
app.use(express.json());
app.use('/user', require('../routes/userPrefsRoutes'));
beforeEach(() => jest.resetAllMocks());
const user = { daily_goal_minutes: 10, onboarding_complete: 0, gems: 0, streak_freezes: 0, school_mode: null, weekly_word_goal: null };
test('returning enrolled user does not see first-run onboarding again', async () => {
 db.query.mockResolvedValueOnce([[user]]);
 onboarding.status.mockResolvedValueOnce({ setupComplete: true, courses: [{ courseId:'chinese-basics' }] });
 const res = await request(app).get('/user/prefs');
 expect(res.status).toBe(200);
 expect(res.body.onboardingComplete).toBe(true);
 expect(onboarding.status).toHaveBeenCalledWith(7);
});
test('brand new account still sees first-run setup', async () => {
 db.query.mockResolvedValueOnce([[user]]);
 onboarding.status.mockResolvedValueOnce({ setupComplete:false, courses:[] });
 const res = await request(app).get('/user/prefs');
 expect(res.status).toBe(200);
 expect(res.body.onboardingComplete).toBe(false);
});
test('completed onboarding does not make unnecessary status calls', async () => {
 db.query.mockResolvedValueOnce([[{...user,onboarding_complete:1}]]);
 const res = await request(app).get('/user/prefs');
 expect(res.status).toBe(200);
 expect(res.body.onboardingComplete).toBe(true);
 expect(onboarding.status).not.toHaveBeenCalled();
});
