jest.mock('../config/database', () => ({ query: jest.fn() }));
jest.mock('../utils/gameSettings', () => ({ getGameSettings: jest.fn(), getMaxHearts: jest.fn() }));
jest.mock('../services/subscriptionService', () => ({ isPro: jest.fn() }));

const db = require('../config/database');
const { getGameSettings } = require('../utils/gameSettings');
const Subs = require('../services/subscriptionService');
const hearts = require('../services/heartsService');

beforeEach(() => jest.resetAllMocks());

test('a Pro member does not lose hearts', async () => {
  getGameSettings.mockResolvedValue({ hearts_max: 5, hearts_refill_minutes: 30, hearts_refill_amount: 1, hearts_refill_cost_xp: 0 });
  Subs.isPro.mockResolvedValue(true);
  db.query.mockResolvedValue([[{ hearts: 5, hearts_updated_at: new Date() }]]);
  const r = await hearts.loseHeart(7, 1);
  expect(r.hearts).toBe(5);
  expect(db.query.mock.calls.some((c) => String(c[0]).startsWith('UPDATE learning_progress SET hearts'))).toBe(false);
});

test('a free learner still loses a heart', async () => {
  getGameSettings.mockResolvedValue({ hearts_max: 5, hearts_refill_minutes: 30, hearts_refill_amount: 1, hearts_refill_cost_xp: 0 });
  Subs.isPro.mockResolvedValue(false);
  db.query.mockImplementation(async (sql) => (String(sql).startsWith('UPDATE') ? [{ affectedRows: 1 }] : [[{ hearts: 5, hearts_updated_at: new Date() }]]));
  await hearts.loseHeart(7, 1);
  expect(db.query.mock.calls.some((c) => String(c[0]).startsWith('UPDATE learning_progress SET hearts'))).toBe(true);
});
