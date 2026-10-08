jest.mock('../config/database', () => ({ query: jest.fn() }));
jest.mock('../services/paymentService', () => ({
  createCheckout: jest.fn(), createBookCheckout: jest.fn(), createBundleCheckout: jest.fn(), markOrderPaid: jest.fn(),
}));
jest.mock('../services/subscriptionService', () => ({ getPlan: jest.fn(), isPro: jest.fn(), grantManual: jest.fn() }));

const db = require('../config/database');
const Payment = require('../services/paymentService');
const Subs = require('../services/subscriptionService');
const M = require('../services/manualPaymentService');

beforeEach(() => jest.resetAllMocks());

describe('WhatsApp numbers', () => {
  test('Iraqi local numbers become international digits', () => {
    expect(M.whatsappDigits('0770 123 4567')).toBe('9647701234567');
    expect(M.whatsappDigits('+964 770 123 4567')).toBe('9647701234567');
    expect(M.whatsappDigits('00964-770-123-4567')).toBe('9647701234567');
  });
  test('rubbish is rejected', () => {
    expect(M.whatsappDigits('abc')).toBeNull();
    expect(M.whatsappDigits('123')).toBeNull();
  });
  test('link carries an encoded message and no plus sign', () => {
    const u = M.whatsappUrl('07701234567', 'Pay & go #1');
    expect(u).toBe('https://wa.me/9647701234567?text=Pay%20%26%20go%20%231');
  });
});

describe('start', () => {
  const method = { code: 'zaincash', kind: 'wallet', name_en: 'ZainCash', name_ar: 'زين كاش', account_number: '07801112222', account_name: 'Erydu', whatsapp_number: '9647701234567', is_active: 1 };

  test('refuses a method that is switched off', async () => {
    db.query.mockResolvedValueOnce([[{ ...method, is_active: 0 }]]);
    await expect(M.start(1, { plan_code: 'pro-month' }, 'zaincash')).rejects.toThrow('not available');
  });

  test('Pro plan: creates a pending request with the account number and a WhatsApp link', async () => {
    db.query
      .mockResolvedValueOnce([[method]])                    // getMethod
      .mockResolvedValueOnce([[]])                          // no open request
      .mockResolvedValueOnce([{ affectedRows: 1 }]);        // insert
    Subs.getPlan.mockResolvedValue({ code: 'pro-month', name_en: 'Pro monthly', price: '7500', currency: 'IQD', is_active: 1 });
    Subs.isPro.mockResolvedValue(false);
    const r = await M.start(1, { plan_code: 'pro-month' }, 'zaincash');
    expect(r.amount).toBe(7500);
    expect(r.currency).toBe('IQD');
    expect(r.method.account_number).toBe('07801112222');
    expect(r.whatsapp_url).toContain('https://wa.me/9647701234567?text=');
    expect(r.payment_id).toMatch(/^mp_/);
  });

  test('a member who is already Pro cannot start another request', async () => {
    db.query.mockResolvedValueOnce([[method]]);
    Subs.getPlan.mockResolvedValue({ code: 'pro-month', is_active: 1, price: 1, currency: 'IQD' });
    Subs.isPro.mockResolvedValue(true);
    await expect(M.start(1, { plan_code: 'pro-month' }, 'zaincash')).rejects.toThrow('already');
  });

  test('course: creates the order without Stripe and records the request', async () => {
    db.query
      .mockResolvedValueOnce([[method]])
      .mockResolvedValueOnce([[]])                          // no open request for this course
      .mockResolvedValueOnce([[{ amount: '25000', currency: 'IQD' }]])
      .mockResolvedValueOnce([[]])                          // no open request by order
      .mockResolvedValueOnce([{ affectedRows: 1 }]);
    Payment.createCheckout.mockResolvedValue({ order_id: 'ord_1', method: 'manual', course_name: 'English' });
    const r = await M.start(1, { course_id: 'c1' }, 'zaincash');
    expect(Payment.createCheckout).toHaveBeenCalledWith(1, 'c1', { forceManual: true });
    expect(r.order_id).toBe('ord_1');
    expect(r.amount).toBe(25000);
  });
});

describe('review', () => {
  test('approving an order payment pays the order once', async () => {
    db.query
      .mockResolvedValueOnce([{ affectedRows: 1 }])
      .mockResolvedValueOnce([[{ id: 'mp_1', kind: 'order', order_id: 'ord_1', user_id: 1 }]]);
    await M.approve('mp_1', 9);
    expect(Payment.markOrderPaid).toHaveBeenCalledWith('ord_1', { method: 'manual' });
  });

  test('approving a Pro request starts Pro for a month or a year', async () => {
    db.query
      .mockResolvedValueOnce([{ affectedRows: 1 }])
      .mockResolvedValueOnce([[{ id: 'mp_2', kind: 'subscription', plan_code: 'pro-year', user_id: 4 }]]);
    Subs.getPlan.mockResolvedValue({ code: 'pro-year', billing_interval: 'year' });
    await M.approve('mp_2', 9);
    expect(Subs.grantManual).toHaveBeenCalledWith(4, { planCode: 'pro-year', days: 365, adminId: 9 });
  });

  test('a second reviewer cannot approve the same request', async () => {
    db.query.mockResolvedValueOnce([{ affectedRows: 0 }]);
    await expect(M.approve('mp_1', 10)).rejects.toThrow('Already reviewed');
    expect(Payment.markOrderPaid).not.toHaveBeenCalled();
  });

  test('if granting fails the request goes back to pending', async () => {
    db.query
      .mockResolvedValueOnce([{ affectedRows: 1 }])
      .mockResolvedValueOnce([[{ id: 'mp_1', kind: 'order', order_id: 'ord_1', user_id: 1 }]])
      .mockResolvedValue([{ affectedRows: 1 }]);
    Payment.markOrderPaid.mockRejectedValue(new Error('boom'));
    await expect(M.approve('mp_1', 9)).rejects.toThrow('boom');
    expect(db.query.mock.calls.some((c) => String(c[0]).includes("SET status = 'pending'"))).toBe(true);
  });

  test('reference must be entered', async () => {
    await expect(M.submitReference(1, 'mp_1', { reference: ' ' })).rejects.toThrow('Enter');
  });
});
