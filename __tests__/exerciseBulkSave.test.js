// Language Studio canvas save (routes/adminLearningRoutes.js, POST /lessons/:id/exercises/bulk).
// Regression: new exercises were inserted and then removed by the cleanup DELETE.
const mockConn = { query: jest.fn(), beginTransaction: jest.fn(), commit: jest.fn(), rollback: jest.fn(), release: jest.fn() };
jest.mock('../config/database', () => ({ query: jest.fn(), getConnection: jest.fn(async () => mockConn) }));
jest.mock('../middleware/auth', () => (req, res, next) => { req.user = { userId: 1, role: 'admin' }; next(); });
jest.mock('../middleware/admin', () => { const mw = (req, res, next) => next(); mw.forget = () => {}; return mw; });

process.env.JWT_SECRET = 'test-secret';
const express = require('express');
const request = require('supertest');
const db = require('../config/database');

function app() {
  const a = express();
  a.use(express.json());
  a.use('/admin', require('../routes/adminLearningRoutes'));
  return a;
}

const ex = (over) => ({ type: 'multiple-choice', question: 'q', options: ['a', 'b'], correct_answer: 'a', ...over });
const sqlOf = (c) => c[0];
const deleteCall = () => mockConn.query.mock.calls.find((c) => /^DELETE FROM exercises/.test(sqlOf(c).trim()));

beforeEach(() => {
  jest.resetAllMocks();
  db.getConnection.mockImplementation(async () => mockConn);
  mockConn.query.mockImplementation(async (sql) => (/^UPDATE/.test(sql.trim()) ? [{ affectedRows: 1 }] : [{ affectedRows: 1 }]));
});

test('a new (tmp-) exercise is inserted and is NOT deleted by the cleanup', async () => {
  const r = await request(app()).post('/admin/lessons/L1/exercises/bulk')
    .send({ exercises: [ex({ id: 'old-1' }), ex({ id: 'tmp-123-1' })] });
  expect(r.status).toBe(200);
  expect(r.body).toMatchObject({ created: 1, updated: 1 });
  const del = deleteCall();
  expect(del).toBeTruthy();
  const params = del[1];
  expect(params[0]).toBe('L1');
  expect(params).toContain('old-1');
  expect(params.some((p) => /^L1_ex_/.test(p))).toBe(true); // the id of the new row is kept
});

test('only new exercises: nothing is deleted from the lesson', async () => {
  const r = await request(app()).post('/admin/lessons/L1/exercises/bulk')
    .send({ exercises: [ex({ id: 'tmp-1' }), ex({})] });
  expect(r.status).toBe(200);
  expect(r.body).toMatchObject({ created: 2, updated: 0 });
  const del = deleteCall();
  expect(del[0]).toMatch(/NOT IN/); // keeps the two new rows, never "delete all"
  expect(del[1]).toHaveLength(3);
});

test('a stable id that is not in this lesson yet is inserted, not silently dropped', async () => {
  mockConn.query.mockImplementation(async (sql) => (/^UPDATE/.test(sql.trim()) ? [{ affectedRows: 0 }] : [{ affectedRows: 1 }]));
  const r = await request(app()).post('/admin/lessons/L1/exercises/bulk').send({ exercises: [ex({ id: 'spa-a1-u01-l01-ex01' })] });
  expect(r.status).toBe(200);
  expect(r.body).toMatchObject({ created: 1, updated: 0 });
  const ins = mockConn.query.mock.calls.find((c) => /^INSERT INTO exercises/.test(sqlOf(c).trim()));
  expect(ins[1][0]).toBe('spa-a1-u01-l01-ex01');
  expect(deleteCall()[1]).toContain('spa-a1-u01-l01-ex01');
});

test('an empty list still clears the lesson (explicit removal of everything)', async () => {
  const r = await request(app()).post('/admin/lessons/L1/exercises/bulk').send({ exercises: [] });
  expect(r.status).toBe(200);
  expect(deleteCall()[0]).not.toMatch(/NOT IN/);
});

test('a non-array body is rejected before any query', async () => {
  const r = await request(app()).post('/admin/lessons/L1/exercises/bulk').send({ exercises: 'x' });
  expect(r.status).toBe(400);
  expect(mockConn.query).not.toHaveBeenCalled();
});
