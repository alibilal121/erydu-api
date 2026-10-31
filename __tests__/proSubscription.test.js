jest.mock('../services/contributionBonusService', () => ({ status: jest.fn() }));
jest.mock('../config/database', () => ({ query: jest.fn(), getConnection: jest.fn() }));
jest.mock('../utils/gameSettings', () => ({ getGameSettings: jest.fn() }));
jest.mock('../services/paymentService', () => ({ userHasAccess: jest.fn(), getConfig: jest.fn() }));

const db = require('../config/database');
const { getGameSettings } = require('../utils/gameSettings');
const PaymentService = require('../services/paymentService');
const Subs = require('../services/subscriptionService');
const { requireDailyLessonSlot, lessonFromParam, learnerDay, nextResetIso, dailyStatus } = require('../services/entitlementService');

const DAY = 24 * 3600 * 1000;
const settings = (over = {}) => ({ free_daily_lessons: 1, pro_grace_days: 3, daily_reset_utc_offset: 3, enforce_paid_courses: 0, ...over });

beforeEach(() => { jest.resetAllMocks(); require('../services/contributionBonusService').status.mockResolvedValue({active:false,pending_days:0,expires_at:null}); });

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

  // The current production quota uses a MySQL advisory lock and a pooled
  // connection. Older tests mocked INSERT IGNORE on db.query, so they did not
  // exercise the actual atomic COUNT+INSERT implementation at all.
  function configureFreeSlot({ used = 0, reopened = false, purchased = false, lockOk = 1 } = {}) {
    getGameSettings.mockResolvedValue(settings());
    db.query.mockImplementation(async (sql) => {
      const query = String(sql);
      if (query.includes('user_subscriptions')) return [[]];
      if (query.includes('SELECT u.course_id')) return [[{ course_id: purchased ? 'c9' : 'c1' }]];
      if (query.includes('SELECT is_free, price')) return [[{ is_free: purchased ? 0 : 1, price: purchased ? 20 : 0 }]];
      if (query.includes('completed_lessons')) return [[]];
      if (query.includes('AND day <')) return [[]];
      throw new Error('Unexpected DB query in daily quota: ' + query);
    });
    const connection = {
      query: jest.fn(async (sql) => {
        const query = String(sql);
        if (query.includes('GET_LOCK')) return [[{ ok: lockOk }]];
        if (query.includes('RELEASE_LOCK')) return [[{ ok: 1 }]];
        if (query.includes('SELECT 1 AS ok FROM lesson_daily_unlocks')) {
          return reopened ? [[{ ok: 1 }]] : [[]];
        }
        if (query.includes('SELECT COUNT(*) AS n FROM lesson_daily_unlocks')) return [[{ n: used }]];
        if (query.includes('INSERT INTO lesson_daily_unlocks')) return [{ affectedRows: 1 }];
        throw new Error('Unexpected locked connection query: ' + query);
      }),
      release: jest.fn(),
    };
    db.getConnection.mockResolvedValue(connection);
    return connection;
  }

  test('free learner claims first slot atomically and releases advisory lock', async () => {
    const conn = configureFreeSlot();
    expect((await run({ user: { userId: 1, role: 'user' } })).status).toBe('next');
    const statements = conn.query.mock.calls.map(([sql]) => String(sql));
    expect(statements.some(q => q.includes('GET_LOCK'))).toBe(true);
    expect(statements.some(q => q.includes('INSERT INTO lesson_daily_unlocks'))).toBe(true);
    expect(statements.some(q => q.includes('RELEASE_LOCK'))).toBe(true);
    expect(conn.release).toHaveBeenCalledTimes(1);
  });

  test('second new lesson is denied under the locked daily counter', async () => {
    const conn = configureFreeSlot({ used: 1 });
    const result = await run({ user: { userId: 1, role: 'user' } });
    expect(result.status).toBe(403);
    expect(result.body.code).toBe('DAILY_LESSON_LIMIT');
    expect(result.body.limit).toBe(1);
    expect(result.body.upgrade).toBe(true);
    expect(typeof result.body.resets_at).toBe('string');
    expect(conn.query.mock.calls.some(([sql]) => String(sql).includes('INSERT INTO lesson_daily_unlocks'))).toBe(false);
    expect(conn.release).toHaveBeenCalledTimes(1);
  });

  test('reopening the same lesson today is allowed without another slot', async () => {
    const conn = configureFreeSlot({ used: 1, reopened: true });
    expect((await run({ user: { userId: 1, role: 'user' } })).status).toBe('next');
    expect(conn.query.mock.calls.some(([sql]) => String(sql).includes('INSERT INTO lesson_daily_unlocks'))).toBe(false);
    expect(conn.release).toHaveBeenCalledTimes(1);
  });

  test('a paid course is exempt without claiming or checking daily slots', async () => {
    const conn = configureFreeSlot({ purchased: true });
    PaymentService.userHasAccess.mockResolvedValue(true);
    expect((await run({ user: { userId: 1, role: 'user' } })).status).toBe('next');
    expect(db.getConnection).not.toHaveBeenCalled();
    expect(conn.query).not.toHaveBeenCalled();
  });

  test('unavailable daily allowance database fails closed, not unlimited', async () => {
    configureFreeSlot();
    db.getConnection.mockRejectedValue(Object.assign(new Error('database not ready'), { code: 'ER_NO_SUCH_TABLE' }));
    const result = await run({ user: { userId: 1, role: 'user' } });
    expect(result.status).toBe(503);
    expect(result.body.code).toBe('LESSON_ACCESS_UNAVAILABLE');
  });

  test('unavailable advisory lock fails closed and releases its connection', async () => {
    const conn = configureFreeSlot({ lockOk: 0 });
    const result = await run({ user: { userId: 1, role: 'user' } });
    expect(result.status).toBe(503);
    expect(conn.release).toHaveBeenCalledTimes(1);
    expect(conn.query.mock.calls.some(([sql]) => String(sql).includes('INSERT INTO lesson_daily_unlocks'))).toBe(false);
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
