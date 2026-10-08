jest.mock('../config/database', () => ({ query: jest.fn() }));
jest.mock('../utils/gameSettings', () => ({ getGameSettings: jest.fn() }));
jest.mock('../services/paymentService', () => ({ userHasAccess: jest.fn(), getConfig: jest.fn() }));

const db = require('../config/database');
const { getGameSettings } = require('../utils/gameSettings');
const PaymentService = require('../services/paymentService');
const Subs = require('../services/subscriptionService');
const { requireDailyLessonSlot, lessonFromParam, learnerDay, nextResetIso, dailyStatus } = require('../services/entitlementService');

const DAY = 24 * 3600 * 1000;
const settings = (over = {}) => ({ free_daily_lessons: 1, pro_grace_days: 3, daily_reset_utc_offset: 3, enforce_paid_courses: 0, ...over });

beforeEach(() => jest.resetAllMocks());

describe('rowIsPro', () => {
  const now = Date.now();
  test('active and not expired is Pro', () => {
    expect(Subs.rowIsPro({ status: 'active', current_period_end: new Date(now + DAY) }, 3, now)).toBe(true);
  });
  test('active but period ended is not Pro', () => {
    expect(Subs.rowIsPro({ status: 'active', current_period_end: new Date(now - 1000) }, 3, now)).toBe(false);
  });
  test('canceled-at-period-end keeps Pro until the end', () => {
    expect(Subs.rowIsPro({ status: 'active', cancel_at_period_end: 1, current_period_end: new Date(now + DAY) }, 3, now)).toBe(true);
  });
  test('past_due keeps Pro during the grace window only', () => {
    expect(Subs.rowIsPro({ status: 'past_due', current_period_end: new Date(now - 2 * DAY) }, 3, now)).toBe(true);
    expect(Subs.rowIsPro({ status: 'past_due', current_period_end: new Date(now - 4 * DAY) }, 3, now)).toBe(false);
  });
  test('canceled, unpaid, incomplete and missing rows are not Pro', () => {
    for (const status of ['canceled', 'unpaid', 'incomplete', 'expired']) {
      expect(Subs.rowIsPro({ status, current_period_end: new Date(now + DAY) }, 3, now)).toBe(false);
    }
    expect(Subs.rowIsPro(null)).toBe(false);
  });
  test('manual membership without an end date stays active', () => {
    expect(Subs.rowIsPro({ status: 'active', current_period_end: null }, 3, now)).toBe(true);
  });
});

describe('learner day', () => {
  test('day rolls over at midnight in the configured offset', () => {
    const t = Date.UTC(2026, 9, 8, 21, 30); // 21:30 UTC = 00:30 next day in Baghdad
    expect(learnerDay(3, t)).toBe('2026-10-09');
    expect(learnerDay(0, t)).toBe('2026-10-08');
  });
  test('next reset is the coming local midnight', () => {
    const t = Date.UTC(2026, 9, 8, 10, 0); // 13:00 Baghdad
    expect(nextResetIso(3, t)).toBe('2026-10-08T21:00:00.000Z');
  });
});

describe('requireDailyLessonSlot', () => {
  function run(req) {
    return new Promise((resolve) => {
      const res = { statusCode: 200, status(c) { this.statusCode = c; return this; }, json(b) { resolve({ status: this.statusCode, body: b }); } };
      requireDailyLessonSlot(lessonFromParam())({ params: { lessonId: 'L2' }, ...req }, res, () => resolve({ status: 'next' }));
    });
  }
  const sqls = () => db.query.mock.calls.map((c) => String(c[0]));

  test('does nothing while the limit is 0 (default)', async () => {
    getGameSettings.mockResolvedValue(settings({ free_daily_lessons: 0 }));
    expect((await run({ user: { userId: 1, role: 'user' } })).status).toBe('next');
    expect(db.query).not.toHaveBeenCalled();
  });

  test('staff are never limited', async () => {
    getGameSettings.mockResolvedValue(settings());
    expect((await run({ user: { userId: 1, role: 'teacher' } })).status).toBe('next');
    expect(db.query).not.toHaveBeenCalled();
  });

  test('Pro members are never limited', async () => {
    getGameSettings.mockResolvedValue(settings());
    db.query.mockResolvedValueOnce([[{ status: 'active', current_period_end: new Date(Date.now() + DAY) }]]);
    expect((await run({ user: { userId: 1, role: 'user' } })).status).toBe('next');
  });

  test('free learner opens the first lesson of the day', async () => {
    getGameSettings.mockResolvedValue(settings());
    db.query
      .mockResolvedValueOnce([[]])                                  // no subscription row
      .mockResolvedValueOnce([[]])                                  // no progress row
      .mockResolvedValueOnce([[{ course_id: 'c1' }]])               // lesson → course
      .mockResolvedValueOnce([[{ is_free: 1, price: 0 }]])          // course is free
      .mockResolvedValueOnce([{ affectedRows: 1 }]);                // slot claimed
    expect((await run({ user: { userId: 1, role: 'user' } })).status).toBe('next');
    expect(sqls().some((q) => q.includes('INSERT IGNORE INTO lesson_daily_unlocks'))).toBe(true);
  });

  test('second different lesson the same day is refused with a clear code', async () => {
    getGameSettings.mockResolvedValue(settings());
    db.query
      .mockResolvedValueOnce([[]])
      .mockResolvedValueOnce([[]])
      .mockResolvedValueOnce([[{ course_id: 'c1' }]])
      .mockResolvedValueOnce([[{ is_free: 1, price: 0 }]])
      .mockResolvedValueOnce([{ affectedRows: 0 }])                 // no room
      .mockResolvedValueOnce([[]]);                                 // and this lesson was not unlocked before
    const r = await run({ user: { userId: 1, role: 'user' } });
    expect(r.status).toBe(403);
    expect(r.body.code).toBe('DAILY_LESSON_LIMIT');
    expect(r.body.limit).toBe(1);
    expect(r.body.upgrade).toBe(true);
    expect(typeof r.body.resets_at).toBe('string');
  });

  test('reopening the lesson already unlocked today is allowed', async () => {
    getGameSettings.mockResolvedValue(settings());
    db.query
      .mockResolvedValueOnce([[]])
      .mockResolvedValueOnce([[]])
      .mockResolvedValueOnce([[{ course_id: 'c1' }]])
      .mockResolvedValueOnce([[{ is_free: 1, price: 0 }]])
      .mockResolvedValueOnce([{ affectedRows: 0 }])
      .mockResolvedValueOnce([[{ x: 1 }]]);
    expect((await run({ user: { userId: 1, role: 'user' } })).status).toBe('next');
  });

  test('replaying a lesson the learner already completed is free and uses no slot', async () => {
    getGameSettings.mockResolvedValue(settings());
    db.query
      .mockResolvedValueOnce([[]])                                  // no subscription
      .mockResolvedValueOnce([[{ completed_lessons: JSON.stringify(['L2', 'L1']) }]]);
    expect((await run({ user: { userId: 1, role: 'user' } })).status).toBe('next');
    expect(sqls().some((q) => q.includes('lesson_daily_unlocks'))).toBe(false);
  });

  test('a lesson of a purchased course is outside the free allowance', async () => {
    getGameSettings.mockResolvedValue(settings());
    PaymentService.userHasAccess.mockResolvedValue(true);
    db.query
      .mockResolvedValueOnce([[]])
      .mockResolvedValueOnce([[]])
      .mockResolvedValueOnce([[{ course_id: 'c9' }]])
      .mockResolvedValueOnce([[{ is_free: 0, price: 20 }]]);
    expect((await run({ user: { userId: 1, role: 'user' } })).status).toBe('next');
    expect(sqls().some((q) => q.includes('lesson_daily_unlocks'))).toBe(false);
  });

  test('does not block learners before the migration is applied', async () => {
    getGameSettings.mockResolvedValue(settings());
    db.query
      .mockResolvedValueOnce([[]])
      .mockResolvedValueOnce([[]])
      .mockResolvedValueOnce([[{ course_id: 'c1' }]])
      .mockResolvedValueOnce([[{ is_free: 1, price: 0 }]])
      .mockRejectedValueOnce(Object.assign(new Error('x'), { code: 'ER_NO_SUCH_TABLE' }));
    expect((await run({ user: { userId: 1, role: 'user' } })).status).toBe('next');
  });
});

describe('dailyStatus', () => {
  test('free learner sees used and remaining', async () => {
    getGameSettings.mockResolvedValue(settings({ free_daily_lessons: 3 }));
    db.query.mockResolvedValueOnce([[]]).mockResolvedValueOnce([[{ n: 2 }]]);
    const d = await dailyStatus({ userId: 5, role: 'user' });
    expect(d).toMatchObject({ limit: 3, used: 2, remaining: 1, unlimited: false });
  });
});

describe('syncFromStripe', () => {
  test('writes a membership from a subscription event', async () => {
    db.query.mockResolvedValue([{ affectedRows: 1 }]);
    const sub = { id: 'sub_1', customer: 'cus_1', status: 'active', cancel_at_period_end: false,
      current_period_end: 1893456000, metadata: { user_id: '7', plan_code: 'pro-month' } };
    const r = await Subs.syncFromStripe(sub, 1790000000);
    expect(r).toMatchObject({ userId: 7, status: 'active' });
    const [sql, params] = db.query.mock.calls[0];
    expect(sql).toContain('ON DUPLICATE KEY UPDATE');
    expect(params[0]).toBe(7);
    expect(params[1]).toBe('pro-month');
  });
  test('ignores an event it cannot match to a learner', async () => {
    db.query.mockResolvedValueOnce([[]]);
    const r = await Subs.syncFromStripe({ id: 'sub_2', customer: 'cus_x', status: 'active', metadata: {} }, 1);
    expect(r.skipped).toBe('no user');
  });
});

describe('Pro refund and members routes', () => {
  const express = require('express');
  const request = require('supertest');
  jest.mock('../middleware/auth', () => (req, _res, next) => { req.user = { userId: 7, role: 'user' }; next(); });
  jest.mock('../middleware/adminOnly', () => (_req, _res, next) => next());
  const router = require('../routes/subscriptionRoutes');
  const app = express().use(express.json()).use('/s', router);

  test('refund needs a reason', async () => {
    const r = await request(app).post('/s/refund').send({});
    expect(r.status).toBe(400);
  });
  test('second pending refund is refused', async () => {
    db.query.mockResolvedValueOnce([[{ user_id: 7, plan_code: 'pro_month' }]]).mockResolvedValueOnce([[{ id: 3 }]]);
    const r = await request(app).post('/s/refund').send({ reason: 'x' });
    expect(r.status).toBe(409);
  });
  test('members only returns opted-in rows and survives a missing table', async () => {
    db.query.mockRejectedValueOnce(Object.assign(new Error('no'), { code: 'ER_NO_SUCH_TABLE' }));
    const r = await request(app).get('/s/members');
    expect(r.body).toEqual({ members: [] });
  });
});

describe('IQD plans', () => {
  test('Iraqi dinar plans are not sent to Stripe', () => {
    expect(Subs.stripeOk({ currency: 'IQD' })).toBe(false);
    expect(Subs.stripeOk({ currency: 'usd' })).toBe(true);
  });
});
