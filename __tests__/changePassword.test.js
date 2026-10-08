jest.mock('../config/database', () => ({ query: jest.fn() }));
jest.mock('../middleware/auth', () => (req, _res, next) => { req.user = { userId: 7 }; next(); });
jest.mock('../middleware/rateLimiter', () => ({ authLimiter: (_q, _s, n) => n(), passwordResetLimiter: (_q, _s, n) => n() }));
jest.mock('../services/tokenGuard', () => ({ revokeAll: jest.fn().mockResolvedValue(true) }));
jest.mock('../services/mailService', () => ({ sendPasswordChanged: jest.fn().mockResolvedValue({}) }));
process.env.JWT_SECRET = 'test-secret';

const express = require('express');
const request = require('supertest');
const bcrypt = require('bcryptjs');
const db = require('../config/database');
const tokenGuard = require('../services/tokenGuard');
const app = express().use(express.json()).use('/u', require('../routes/userRoutes'));

beforeEach(() => db.query.mockReset());

test('needs both passwords', async () => {
  expect((await request(app).post('/u/me/change-password').send({})).status).toBe(400);
});
test('new password must be 6+ characters and different', async () => {
  expect((await request(app).post('/u/me/change-password').send({ current_password: 'abcdef', new_password: '123' })).body.code).toBe('WEAK_PASSWORD');
  expect((await request(app).post('/u/me/change-password').send({ current_password: 'abcdef', new_password: 'abcdef' })).body.code).toBe('SAME_PASSWORD');
});
test('wrong current password is refused', async () => {
  db.query.mockResolvedValueOnce([[{ id: 7, username: 'a', email: 'a@b.c', role: 'user', password_hash: await bcrypt.hash('right-one', 4) }]]);
  const r = await request(app).post('/u/me/change-password').send({ current_password: 'nope-nope', new_password: 'brand-new' });
  expect(r.status).toBe(401);
  expect(r.body.code).toBe('WRONG_PASSWORD');
  expect(tokenGuard.revokeAll).not.toHaveBeenCalled();
});
test('correct current password changes it, signs out others and returns a fresh token', async () => {
  db.query.mockResolvedValueOnce([[{ id: 7, username: 'a', email: 'a@b.c', role: 'user', password_hash: await bcrypt.hash('right-one', 4) }]])
    .mockResolvedValueOnce([{ affectedRows: 1 }]);
  const r = await request(app).post('/u/me/change-password').send({ current_password: 'right-one', new_password: 'brand-new' });
  expect(r.status).toBe(200);
  expect(typeof r.body.token).toBe('string');
  expect(tokenGuard.revokeAll).toHaveBeenCalledWith(7);
  expect(db.query.mock.calls[1][0]).toContain('UPDATE users SET password_hash');
});
