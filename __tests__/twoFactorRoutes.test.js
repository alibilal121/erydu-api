// 2FA routes: turning 2FA off must need a valid code; an active admin
// secret must never be handed out again.
jest.mock('../config/database', () => ({ query: jest.fn(),getConnection:jest.fn() }));
jest.mock('../middleware/auth', () => (req, res, next) => { req.user = { userId: 7, role: 'admin' }; next(); });
jest.mock('../middleware/admin', () => Object.assign((req,res,next)=>next(),{forget:jest.fn()}));
jest.mock('../services/user2faService', () => ({
  verify: jest.fn(), verifyBackup: jest.fn(), disable: jest.fn(),
}));

const express = require('express');
const request = require('supertest');
const db = require('../config/database');
const User2FA = require('../services/user2faService');

function mount(path, router) {
  const a = express();
  a.use(express.json());
  a.use(path, router);
  return a;
}

beforeEach(() => {jest.resetAllMocks();db.getConnection.mockResolvedValue({query:db.query,beginTransaction:jest.fn(),commit:jest.fn(),rollback:jest.fn(),release:jest.fn()});});

describe('POST /2fa/disable (users)', () => {
  const app = () => mount('/2fa', require('../routes/user2faRoutes'));

  test('no code → 400 and 2FA stays on', async () => {
    const r = await request(app()).post('/2fa/disable').send({});
    expect(r.status).toBe(400);
    expect(User2FA.disable).not.toHaveBeenCalled();
  });

  test('wrong code → 400 and 2FA stays on', async () => {
    User2FA.verify.mockRejectedValue(new Error('Invalid code'));
    const r = await request(app()).post('/2fa/disable').send({ code: '123456' });
    expect(r.status).toBe(400);
    expect(User2FA.disable).not.toHaveBeenCalled();
  });

  test('valid code (sent as `token` like the Flutter app) → disabled', async () => {
    User2FA.verify.mockResolvedValue(true);
    const r = await request(app()).post('/2fa/disable').send({ token: '123456' });
    expect(r.status).toBe(200);
    expect(User2FA.verify).toHaveBeenCalledWith(7, '123456');
    expect(User2FA.disable).toHaveBeenCalledWith(7);
  });

  test('a backup code is checked as a backup code', async () => {
    User2FA.verifyBackup.mockResolvedValue(true);
    const r = await request(app()).post('/2fa/disable').send({ code: 'ABCDE12345' });
    expect(r.status).toBe(200);
    expect(User2FA.verifyBackup).toHaveBeenCalledWith(7, 'ABCDE12345');
  });
});

describe('admin 2FA', () => {
  const app = () => mount('/admin/2fa', require('../routes/admin2faRoutes'));

  test('disable without a code → 400, row kept', async () => {
    const r = await request(app()).post('/admin/2fa/disable').send({});
    expect(r.status).toBe(400);
    expect(db.query).not.toHaveBeenCalled();
  });

  test('disable with a wrong code → 400, row kept', async () => {
    db.query
      .mockResolvedValueOnce([[{ enabled: 1 }]]) // status
      .mockResolvedValueOnce([[{ secret: 'JBSWY3DPEHPK3PXP', enabled: 1, backup_codes: '[]' }]]); // verify
    const r = await request(app()).post('/admin/2fa/disable').send({ code: '000000' });
    expect(r.status).toBe(400);
    expect(db.query.mock.calls.some(([sql]) => /DELETE FROM admin_2fa/.test(sql))).toBe(false);
  });

  test('setup never returns the secret of an active 2FA', async () => {
    db.query
      .mockResolvedValueOnce([[{ username: 'boss',password_hash:require('bcryptjs').hashSync('test-password-confirmation',4) }]])
      .mockResolvedValueOnce([[{ secret: 'JBSWY3DPEHPK3PXP', enabled: 1 }]]);
    const r = await request(app()).post('/admin/2fa/setup').send({currentPassword:'test-password-confirmation'});
    expect(r.status).toBe(409);
    expect(JSON.stringify(r.body)).not.toContain('JBSWY3DPEHPK3PXP');
  });
});

describe('admin 2FA backup codes (JSON column comes back parsed)', () => {
  const app = () => mount('/admin/2fa', require('../routes/admin2faRoutes'));
  test('disable with a backup code works when backup_codes is already an array', async () => {
    db.query
      .mockResolvedValueOnce([[{ enabled: 1 }]]) // status
      .mockResolvedValueOnce([[{ secret: 'JBSWY3DPEHPK3PXP', enabled: 1, backup_codes: ['123456ABCD'] }]]) // verify
      .mockResolvedValue([{}]); // backup update + delete
    const r = await request(app()).post('/admin/2fa/disable').send({ code: '123456abcd' });
    expect(r.status).toBe(200);
  });
});
