// POST /adventure/finish-session: client-reported XP/gems are bounded.
jest.mock('../config/database', () => ({ query: jest.fn() }));
jest.mock('../middleware/auth', () => (req, res, next) => { req.user = { userId: 8 }; next(); });
jest.mock('../services/adventure/adventureService', () => ({ finishSession: jest.fn(async () => ({ ok: true })) }));

const express = require('express');
const request = require('supertest');
const svc = require('../services/adventure/adventureService');

function app() {
  const a = express();
  a.use(express.json());
  a.use('/adventure', require('../routes/adventure/adventureUserRoutes'));
  return a;
}

test.each([
  [{ xp: 999999, gems: 999999 }, 50, 10],
  [{ xp: -40, gems: -1 }, 0, 0],
  [{ xp: '12.9', gems: 'x' }, 12, 0],
  [{ xp: 20, gems: 3 }, 20, 3],
])('%j → xp %i, gems %i', async (body, xp, gems) => {
  const r = await request(app()).post('/adventure/finish-session').send(body);
  expect(r.status).toBe(200);
  expect(svc.finishSession).toHaveBeenLastCalledWith(8, expect.objectContaining({ xp, gems }));
});
