jest.mock('../services/emailVerificationService',()=>({isVerified:jest.fn(async()=>true)}));
jest.mock('../config/database', () => ({ query: jest.fn() }));

process.env.JWT_SECRET = 'test-secret';

const jwt = require('jsonwebtoken');
const express = require('express');
const request = require('supertest');
const db = require('../config/database');
const auth = require('../middleware/auth');
const tokenGuard = require('../services/tokenGuard');

const sign = (payload, opts = {}) => jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h', ...opts });

function app() {
  const a = express();
  a.use(express.json());
  a.get('/me', auth, (req, res) => res.json(req.user));
  return a;
}

beforeEach(() => {
  jest.resetAllMocks();
  require('../services/emailVerificationService').isVerified.mockResolvedValue(true);
  tokenGuard._cache.clear();
});

describe('auth middleware + tokenGuard', () => {
  test('a normal token passes and the role comes from the DB', async () => {
    db.query.mockResolvedValueOnce([[{ id: 5, role: 'user', tokens_valid_after: 0 }]]);
    const r = await request(app()).get('/me').set('Authorization', `Bearer ${sign({ userId: 5, role: 'admin' })}`);
    expect(r.status).toBe(200);
    expect(r.body.userId).toBe(5);
    expect(r.body.role).toBe('user'); // token said admin; DB wins
  });

  test('a pending-2FA token is not a session', async () => {
    const r = await request(app()).get('/me').set('Authorization', `Bearer ${sign({ userId: 5, pending2FA: true })}`);
    expect(r.status).toBe(401);
    expect(db.query).not.toHaveBeenCalled();
  });

  test('a token issued before tokens_valid_after is revoked', async () => {
    const now = Math.floor(Date.now() / 1000);
    db.query.mockResolvedValueOnce([[{ id: 5, role: 'user', tokens_valid_after: now + 10 }]]);
    const r = await request(app()).get('/me').set('Authorization', `Bearer ${sign({ userId: 5 })}`);
    expect(r.status).toBe(401);
  });

  test('a deleted user is rejected', async () => {
    db.query.mockResolvedValueOnce([[]]);
    const r = await request(app()).get('/me').set('Authorization', `Bearer ${sign({ userId: 99 })}`);
    expect(r.status).toBe(401);
  });

  test('missing auth schema fails closed instead of disabling revocation', async () => {
    const err = Object.assign(new Error('Unknown column'), { code: 'ER_BAD_FIELD_ERROR' });
    db.query.mockRejectedValueOnce(err).mockResolvedValueOnce([[{ id: 5, role: 'teacher' }]]);
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const r = await request(app()).get('/me').set('Authorization', `Bearer ${sign({ userId: 5 })}`);
    warn.mockRestore();
    expect(r.status).toBe(503);
  });

  test('a DB outage fails closed with 503', async () => {
    db.query.mockRejectedValueOnce(new Error('ECONNREFUSED'));
    const err = jest.spyOn(console, 'error').mockImplementation(() => {});
    const r = await request(app()).get('/me').set('Authorization', `Bearer ${sign({ userId: 6 })}`);
    err.mockRestore();
    expect(r.status).toBe(503);
  });

  test('a bad signature is rejected', async () => {
    const bad = jwt.sign({ userId: 5 }, 'other-secret');
    const r = await request(app()).get('/me').set('Authorization', `Bearer ${bad}`);
    expect(r.status).toBe(401);
  });

  test('optionalUser ignores pending-2FA tokens', async () => {
    const u = await tokenGuard.optionalUser({ headers: { authorization: `Bearer ${sign({ userId: 5, pending2FA: true })}` } });
    expect(u).toBeNull();
  });
});
