// Role changes, impersonation and backup (routes/adminRoutes.js).
jest.mock('../config/database', () => ({ query: jest.fn() }));
jest.mock('../middleware/auth', () => (req, res, next) => {
  req.user = { userId: Number(req.headers['x-uid'] || 1), role: req.headers['x-role'] || 'admin' };
  next();
});
jest.mock('../middleware/admin', () => {
  const mw = (req, res, next) => next();
  mw.forget = () => {};
  return mw;
});

process.env.JWT_SECRET = 'test-secret';
const express = require('express');
const request = require('supertest');
const db = require('../config/database');

function app() {
  const a = express();
  a.use(express.json());
  a.use('/admin', require('../routes/adminRoutes'));
  return a;
}

beforeEach(() => jest.resetAllMocks());

describe('PUT /admin/users/role', () => {
  test('unknown role → 400', async () => {
    const r = await request(app()).put('/admin/users/role').send({ userId: 5, role: 'superadmin' });
    expect(r.status).toBe(400);
    expect(db.query).not.toHaveBeenCalled();
  });

  test('changing your own role → 403', async () => {
    const r = await request(app()).put('/admin/users/role').set('x-uid', '5').send({ userId: 5, role: 'admin' });
    expect(r.status).toBe(403);
  });

  test('a developer cannot grant admin', async () => {
    db.query.mockResolvedValueOnce([[{ role: 'user' }]]);
    const r = await request(app()).put('/admin/users/role').set('x-role', 'developer').send({ userId: 9, role: 'admin' });
    expect(r.status).toBe(403);
    expect(db.query).toHaveBeenCalledTimes(1); // no UPDATE
  });

  test('an admin can make a user a teacher', async () => {
    db.query.mockResolvedValueOnce([[{ role: 'user' }]]).mockResolvedValueOnce([{}]);
    const r = await request(app()).put('/admin/users/role').send({ userId: 9, role: 'teacher' });
    expect(r.status).toBe(200);
    expect(db.query.mock.calls[1][1]).toEqual(['teacher', 9]);
  });
});

describe('impersonation', () => {
  test('admin/developer targets are refused', async () => {
    db.query.mockResolvedValueOnce([[{ id: 2, username: 'boss', email: 'b@x', role: 'admin' }]]);
    const r = await request(app()).post('/admin/impersonate/2');
    expect(r.status).toBe(403);
    expect(r.body.token).toBeUndefined();
  });

  test('a normal user can be impersonated', async () => {
    db.query
      .mockResolvedValueOnce([[{ id: 3, username: 'u', email: 'u@x', role: 'user' }]])
      .mockResolvedValueOnce([[{auth_version:0}]])
      .mockResolvedValueOnce([{}]);
    const r = await request(app()).post('/admin/impersonate/3');
    expect(r.status).toBe(200);
    expect(r.body.token).toBeTruthy();
  });
});

describe('backup', () => {
  test('export never contains password_hash', async () => {
    db.query.mockImplementation(async (sql) =>
      /FROM users/.test(sql) ? [[{ id: 1, email: 'a@x', password_hash: '$2b$10$secret' }]] : [[]]
    );
    const r = await request(app()).get('/admin/backup');
    expect(r.status).toBe(200);
    expect(JSON.stringify(r.body)).not.toContain('password_hash');
    expect(r.body.users[0].email).toBe('a@x');
  });

  test('restore is disabled', async () => {
    const r = await request(app()).post('/admin/backup/restore').send({ data: { users: [] } });
    expect(r.status).toBe(410);
    expect(db.query).not.toHaveBeenCalled();
  });
});

describe('safeColumns', () => {
  test('only real, non-protected columns pass', async () => {
    const { pickColumns, setClause, _cache } = require('../utils/safeColumns');
    _cache.clear();
    db.query.mockResolvedValueOnce([[{ c: 'id' }, { c: 'title' }, { c: 'status' }, { c: 'created_by' }]]);
    const cols = await pickColumns('t', { id: 1, title: 'x', 'title = 1, role': 'x', created_by: 9, status: 'draft', nope: 1 });
    expect(cols).toEqual(['title', 'status']);
    expect(setClause(cols)).toBe('`title` = ?, `status` = ?');
  });
});
