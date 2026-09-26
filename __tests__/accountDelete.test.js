// Account deletion: scheduling returns 200; the purge removes rows that no
// foreign key would clean up, in one transaction, and logs no personal data.
jest.mock('../config/database', () => ({ query: jest.fn(), getConnection: jest.fn() }));
jest.mock('../services/pushService', () => ({}));
jest.mock('../middleware/auth', () => (req, res, next) => { req.user = { userId: 12 }; next(); });

const express = require('express');
const request = require('supertest');
const bcrypt = require('bcryptjs');
const db = require('../config/database');

beforeEach(() => jest.resetAllMocks());

test('POST /users/me/delete schedules deletion and returns 200', async () => {
  const hash = await bcrypt.hash('pw', 4);
  db.query
    .mockResolvedValueOnce([[{ id: 12, password_hash: hash, deletion_scheduled_at: null }]])
    .mockResolvedValueOnce([{ affectedRows: 1 }]) // UPDATE (was destructured as [[row]] → threw)
    .mockResolvedValueOnce([[{ deletion_scheduled_at: '2026-10-26' }]]);
  const a = express();
  a.use(express.json());
  a.use('/users', require('../routes/userRoutes'));
  const r = await request(a).post('/users/me/delete').send({ password: 'pw', confirm: 'DELETE' });
  expect(r.status).toBe(200);
  expect(r.body.ok).toBe(true);
});

test('purgeUser clears FK-less tables and the user in one transaction', async () => {
  const conn = {
    beginTransaction: jest.fn(), commit: jest.fn(), rollback: jest.fn(async () => {}), release: jest.fn(),
    query: jest.fn(async (sql) => {
      if (/message_stars/.test(sql)) throw Object.assign(new Error('no table'), { code: 'ER_NO_SUCH_TABLE' });
      return [{}];
    }),
  };
  db.getConnection.mockResolvedValue(conn);
  const { purgeUser } = require('../services/notificationScheduler');
  await purgeUser(12);
  const sqls = conn.query.mock.calls.map(([s]) => s);
  for (const t of ['school_lesson_completions', 'vocab_review_schedules', 'content_assignments', 'chat_reports']) {
    expect(sqls.some((s) => s.includes(t))).toBe(true);
  }
  expect(sqls[sqls.length - 1]).toBe('DELETE FROM users WHERE id = ?');
  expect(conn.commit).toHaveBeenCalled();
  expect(conn.release).toHaveBeenCalled();
});

test('purgeUser rolls back on a real error', async () => {
  const conn = {
    beginTransaction: jest.fn(), commit: jest.fn(), rollback: jest.fn(async () => {}), release: jest.fn(),
    query: jest.fn(async () => { throw Object.assign(new Error('lock wait'), { code: 'ER_LOCK_WAIT_TIMEOUT' }); }),
  };
  db.getConnection.mockResolvedValue(conn);
  const { purgeUser } = require('../services/notificationScheduler');
  await expect(purgeUser(12)).rejects.toThrow('lock wait');
  expect(conn.rollback).toHaveBeenCalled();
  expect(conn.commit).not.toHaveBeenCalled();
});
