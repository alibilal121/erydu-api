jest.mock('../config/database', () => ({ query: jest.fn() }));

const express = require('express');
const request = require('supertest');
const db = require('../config/database');
const admin = require('../middleware/admin');
const { teacherMayUse } = admin;

const DEFAULTS = ['dashboard', 'learning', 'learners', 'ai', 'content-studio', 'curriculum', 'docs'];

describe('teacherMayUse (teachers are denied unless the area is listed)', () => {
  const cases = [
    // [path, method, features, expected]
    ['/admin/learning/units', 'GET', DEFAULTS, true],
    ['/admin/learning/units', 'GET', ['docs'], false],
    ['/admin/curriculum/workflow/pending', 'GET', DEFAULTS, true],
    ['/admin/ai/generate/story', 'POST', DEFAULTS, true],
    ['/admin/ai/settings', 'PUT', DEFAULTS, false],
    ['/admin/ai/keys/openai', 'POST', DEFAULTS, false],
    ['/admin/2fa/setup', 'POST', [], true],
    ['/admin/me/features', 'GET', [], true],
    ['/media/list', 'GET', DEFAULTS, true],
    ['/media/12', 'DELETE', DEFAULTS, false],
    // never teacher areas, whatever features are granted
    ['/admin/users/role', 'PUT', DEFAULTS.concat('users', 'system'), false],
    ['/admin/impersonate/1', 'POST', DEFAULTS.concat('users'), false],
    ['/admin/backup', 'GET', DEFAULTS.concat('system'), false],
    ['/payments/admin/settings', 'PUT', DEFAULTS.concat('payments'), false],
    ['/admin/integrations/google', 'PUT', DEFAULTS.concat('third-party'), false],
    ['/admin/chat/messages', 'GET', DEFAULTS.concat('chat'), false],
    ['/admin/notifications/broadcast', 'POST', DEFAULTS, false],
    ['/admin/email', 'PUT', DEFAULTS.concat('third-party'), false],
    ['/admin/legal/privacy', 'PUT', DEFAULTS, false],
    ['/settings/game', 'PUT', DEFAULTS.concat('gamification'), false],
    ['/admin/schools/classes/1', 'GET', DEFAULTS, false],
    ['/admin/learningx', 'GET', DEFAULTS, false], // prefix must end at a path boundary
  ];
  test.each(cases)('%s %s → %s', (path, method, features, expected) => {
    expect(teacherMayUse(path, method, features)).toBe(expected);
  });
});

describe('admin middleware', () => {
  function app(user) {
    const a = express();
    a.use((req, res, next) => { req.user = { ...user }; next(); });
    a.use('/api', admin, (req, res) => res.json({ role: req.user.role }));
    return a;
  }
  beforeEach(() => {
    jest.resetAllMocks();
    admin._caches.staffCache.clear();
    admin._caches.twofaCache.clear();
  });

  test('role comes from the DB: a token saying admin for a plain user is refused', async () => {
    db.query.mockResolvedValueOnce([[{ role: 'user', feature_access: null }]]);
    const r = await request(app({ userId: 3, role: 'admin' })).get('/api/admin/users');
    expect(r.status).toBe(403);
  });

  test('teacher → /admin/users is refused', async () => {
    db.query.mockResolvedValueOnce([[{ role: 'teacher', feature_access: null }]]);
    const r = await request(app({ userId: 4, role: 'teacher' })).get('/api/admin/users');
    expect(r.status).toBe(403);
  });

  test('teacher with default features → /admin/learning is allowed', async () => {
    db.query.mockResolvedValueOnce([[{ role: 'teacher', feature_access: null }]]);
    const r = await request(app({ userId: 4, role: 'teacher' })).get('/api/admin/learning/units');
    expect(r.status).toBe(200);
  });

  test('teacher whose features exclude learning → /admin/learning is refused', async () => {
    db.query.mockResolvedValueOnce([[{ role: 'teacher', feature_access: '["docs"]' }]]);
    const r = await request(app({ userId: 4, role: 'teacher' })).get('/api/admin/learning/units');
    expect(r.status).toBe(403);
  });

  test('admin must enroll and then verify 2FA before access', async () => {
    db.query
      .mockResolvedValueOnce([[{ role: 'admin', feature_access: null }]])
      .mockResolvedValueOnce([[]]);
    let r = await request(app({ userId: 1, role: 'admin' })).get('/api/admin/users');
    expect(r.status).toBe(403);
    expect(r.body.requires_2fa_setup).toBe(true);

    admin._caches.staffCache.clear();
    admin._caches.twofaCache.clear();
    db.query
      .mockResolvedValueOnce([[{ role: 'admin', feature_access: null }]])
      .mockResolvedValueOnce([[{ enabled: 1 }]]);
    r = await request(app({ userId: 1, role: 'admin' })).get('/api/admin/users');
    expect(r.status).toBe(403);
    expect(r.body.requires_2fa).toBe(true);
  });

  test('DB error fails closed', async () => {
    db.query.mockRejectedValueOnce(new Error('down'));
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const r = await request(app({ userId: 1, role: 'admin' })).get('/api/admin/users');
    spy.mockRestore();
    expect(r.status).toBe(503);
  });
});
