// Assessment attempts belong to their owner; client-reported rewards and
// points are bounded; exercises (which carry answers) need a login.
jest.mock('../config/database', () => ({ query: jest.fn() }));
jest.mock('../services/pointService', () => ({ syncPoints: jest.fn() }));

const express = require('express');
const request = require('supertest');
const db = require('../config/database');

beforeEach(() => jest.resetAllMocks());

describe('assessmentService.submitAttempt', () => {
  const svc = require('../services/school/assessmentService');

  test("someone else's attempt → 404, nothing updated", async () => {
    db.query.mockResolvedValueOnce([[]]); // WHERE id = ? AND user_id = ?
    await expect(svc.submitAttempt('9001', [], 6)).rejects.toMatchObject({ status: 404 });
    expect(db.query).toHaveBeenCalledTimes(1);
    expect(db.query.mock.calls[0][1]).toEqual(['9001', 6]);
  });

  test('an already submitted attempt → 409', async () => {
    db.query.mockResolvedValueOnce([[{ id: '9001', user_id: 6, submitted_at: new Date(), answers_json: '{}' }]]);
    await expect(svc.submitAttempt('9001', [], 6)).rejects.toMatchObject({ status: 409 });
  });

  test('own open attempt is scored and the update is scoped to owner + open', async () => {
    db.query
      .mockResolvedValueOnce([[{ id: '9001', user_id: 6, submitted_at: null, answers_json: '{"item_ids":[]}' }]])
      .mockResolvedValueOnce([[]]) // no rubric skills for an empty assessment
      .mockResolvedValueOnce([{ affectedRows: 1 }]);
    const r = await svc.submitAttempt('9001', [], 6);
    expect(r.attempt_id).toBe('9001');
    const [sql, params] = db.query.mock.calls.find(([query]) =>
      String(query).includes('UPDATE school_assessment_attempts'));
    expect(sql).toMatch(/WHERE id = \? AND user_id = \? AND submitted_at IS NULL/);
    expect(params.slice(-2)).toEqual(['9001', 6]);
  });
});

describe('POST /points/sync', () => {
  const PointService = require('../services/pointService');
  function app() {
    const a = express();
    a.use(express.json());
    a.use((req, res, next) => { req.user = { userId: 3 }; next(); });
    a.post('/points/sync', require('../controllers/pointController').syncPoints);
    return a;
  }
  const today = new Date().toISOString().slice(0, 10);

  test.each([
    [{ date: today, points: 999999 }, 400],
    [{ date: today, points: -5 }, 400],
    [{ date: today, points: 'lots' }, 400],
    [{ date: '2020-01-01', points: 10 }, 400],
    [{ points: 10 }, 400],
    [{ date: today, points: 120 }, 200],
  ])('%j → %i', async (body, status) => {
    const r = await request(app()).post('/points/sync').send(body);
    expect(r.status).toBe(status);
    expect(PointService.syncPoints).toHaveBeenCalledTimes(status === 200 ? 1 : 0);
  });
});

describe('GET exercise routes need a login', () => {
  test('anonymous → 401 on both routes', async () => {
    const a = express();
    a.use('/learning', require('../routes/learningRoutes'));
    for (const url of ['/learning/lessons/1/exercises', '/learning/exercises/1']) {
      const r = await request(a).get(url);
      expect(r.status).toBe(401);
    }
    expect(db.query).not.toHaveBeenCalled();
  });
});
