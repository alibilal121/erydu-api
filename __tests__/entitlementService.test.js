jest.mock('../services/subscriptionService', () => ({ isPro: jest.fn() }));
jest.mock('../config/database', () => ({ query: jest.fn() }));
jest.mock('../utils/gameSettings', () => ({ getGameSettings: jest.fn() }));
jest.mock('../services/paymentService', () => ({ userHasAccess: jest.fn() }));

const db = require('../config/database');
const { getGameSettings } = require('../utils/gameSettings');
const PaymentService = require('../services/paymentService');
const SubscriptionService = require('../services/subscriptionService');
const { requireCourseAccess, hasCourseAccess } = require('../services/entitlementService');

function run(mw, req = {}) {
  return new Promise((resolve) => {
    const res = {
      statusCode: 200,
      status(c) { this.statusCode = c; return this; },
      json(body) { resolve({ status: this.statusCode, body }); },
    };
    mw({ headers: {}, params: {}, ...req }, res, () => resolve({ status: 'next' }));
  });
}

const paidCourse = () => db.query.mockResolvedValueOnce([[{ is_free: 0, price: 9.99 }]]);
const freeCourse = () => db.query.mockResolvedValueOnce([[{ is_free: 1, price: 0 }]]);

beforeEach(() => { jest.resetAllMocks(); SubscriptionService.isPro.mockResolvedValue(false); });

describe('requireCourseAccess', () => {
  test('passes through when enforcement is off', async () => {
    getGameSettings.mockResolvedValue({ enforce_paid_courses: 0 });
    const r = await run(requireCourseAccess(() => 'c1'));
    expect(r.status).toBe('next');
    expect(db.query).not.toHaveBeenCalled();
  });

  test('blocks anonymous access to a paid course when enforced', async () => {
    getGameSettings.mockResolvedValue({ enforce_paid_courses: 1 });
    paidCourse();
    const r = await run(requireCourseAccess(() => 'c1'));
    expect(r.status).toBe(403);
    expect(r.body.code).toBe('COURSE_NOT_PURCHASED');
  });

  test('allows free courses when enforced', async () => {
    getGameSettings.mockResolvedValue({ enforce_paid_courses: 1 });
    freeCourse();
    const r = await run(requireCourseAccess(() => 'c1'));
    expect(r.status).toBe('next');
  });

  test('passes when the route is not course-scoped', async () => {
    getGameSettings.mockResolvedValue({ enforce_paid_courses: 1 });
    const r = await run(requireCourseAccess(() => null));
    expect(r.status).toBe('next');
  });
});

describe('hasCourseAccess', () => {
  test('buyer with course_access row passes', async () => {
    paidCourse();
    PaymentService.userHasAccess.mockResolvedValue(true);
    await expect(hasCourseAccess({ userId: 7, role: 'user' }, 'c1')).resolves.toBe(true);
    expect(PaymentService.userHasAccess).toHaveBeenCalledWith(7, 'c1');
  });

  test('non-buyer is refused', async () => {
    paidCourse();
    PaymentService.userHasAccess.mockResolvedValue(false);
    await expect(hasCourseAccess({ userId: 7, role: 'user' }, 'c1')).resolves.toBe(false);
  });

  test('Pro membership includes paid courses without a separate purchase', async () => {
    paidCourse();
    SubscriptionService.isPro.mockResolvedValue(true);
    await expect(hasCourseAccess({ userId: 7, role: 'user' }, 'c1')).resolves.toBe(true);
    expect(PaymentService.userHasAccess).not.toHaveBeenCalled();
  });

  test('admins bypass without a lookup', async () => {
    await expect(hasCourseAccess({ userId: 1, role: 'admin' }, 'c1')).resolves.toBe(true);
    expect(db.query).not.toHaveBeenCalled();
  });
});
