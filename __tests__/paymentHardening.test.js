jest.mock('../config/database', () => ({ query: jest.fn() }));
jest.mock('../services/mailService', () => ({ sendPurchaseReceipt: jest.fn().mockResolvedValue() }));

const mockRefundsCreate = jest.fn();
jest.mock('stripe', () => () => ({ refunds: { create: mockRefundsCreate } }));

const db = require('../config/database');
const PaymentService = require('../services/paymentService');

const ORDER = { id: 'ord_1', user_id: 7, course_id: 'c1', amount: '9.99', currency: 'USD', status: 'pending' };
const sqls = () => db.query.mock.calls.map((c) => String(c[0]));
const ok = (affectedRows = 1) => [{ affectedRows }];

beforeEach(() => { jest.resetAllMocks(); jest.spyOn(global, 'setImmediate').mockImplementation(() => {}); });
afterEach(() => jest.restoreAllMocks());

describe('markOrderPaid', () => {
  test('grants access once when it wins the status flip', async () => {
    db.query
      .mockResolvedValueOnce([[ORDER]])           // read order
      .mockResolvedValueOnce(ok(1))               // atomic UPDATE wins
      .mockResolvedValue([[]]);                   // grant + anything after
    const r = await PaymentService.markOrderPaid('ord_1', { method: 'stripe' });
    expect(r.message).toBe('Order marked paid');
    expect(sqls().some((q) => q.includes('INSERT INTO course_access'))).toBe(true);
  });

  test('a second concurrent call loses the flip and grants nothing', async () => {
    db.query
      .mockResolvedValueOnce([[ORDER]])
      .mockResolvedValueOnce(ok(0));              // somebody else already flipped it
    const r = await PaymentService.markOrderPaid('ord_1', { method: 'stripe' });
    expect(r.message).toBe('Already paid');
    expect(sqls().some((q) => q.includes('course_access'))).toBe(false);
  });

  test('a refunded order cannot be paid again', async () => {
    db.query.mockResolvedValueOnce([[{ ...ORDER, status: 'refunded' }]]);
    await expect(PaymentService.markOrderPaid('ord_1')).rejects.toThrow('refunded');
  });
});

describe('handleStripeEvent', () => {
  const session = (over = {}) => ({
    id: 'evt_1', type: 'checkout.session.completed',
    data: { object: { client_reference_id: 'ord_1', payment_status: 'paid', amount_total: 999, currency: 'usd', payment_intent: 'pi_1', ...over } },
  });

  test('skips an event it has already seen', async () => {
    db.query.mockResolvedValueOnce(ok(0));        // INSERT IGNORE: already there
    expect(await PaymentService.handleStripeEvent(session())).toBe('duplicate');
    expect(db.query).toHaveBeenCalledTimes(1);
  });

  test('does not pay an order while the payment is still unpaid', async () => {
    db.query.mockResolvedValue(ok(1));
    expect(await PaymentService.handleStripeEvent(session({ payment_status: 'unpaid' }))).toBe('waiting');
    expect(sqls().some((q) => q.includes("SET status = 'paid'"))).toBe(false);
  });

  test('rejects an amount that does not match the order', async () => {
    db.query
      .mockResolvedValueOnce(ok(1))               // event recorded
      .mockResolvedValueOnce([[ORDER]])           // order lookup
      .mockResolvedValue(ok(1));
    expect(await PaymentService.handleStripeEvent(session({ amount_total: 100 }))).toBe('rejected');
    expect(sqls().some((q) => q.includes("SET status = 'paid'"))).toBe(false);
  });

  test('pays the order when amount and currency match', async () => {
    db.query
      .mockResolvedValueOnce(ok(1))               // event recorded
      .mockResolvedValueOnce([[ORDER]])           // amount check lookup
      .mockResolvedValueOnce([[ORDER]])           // markOrderPaid read
      .mockResolvedValueOnce(ok(1))               // atomic update
      .mockResolvedValue([[]]);
    expect(await PaymentService.handleStripeEvent(session())).toBe('paid');
  });

  test('keeps working before the payment_events table exists', async () => {
    const noTable = Object.assign(new Error('no table'), { code: 'ER_NO_SUCH_TABLE' });
    db.query
      .mockRejectedValueOnce(noTable)
      .mockResolvedValueOnce([[ORDER]])
      .mockResolvedValueOnce([[ORDER]])
      .mockResolvedValueOnce(ok(1))
      .mockResolvedValue([[]]);
    expect(await PaymentService.handleStripeEvent(session())).toBe('paid');
  });

  test('forgets a failed event so the retry is processed', async () => {
    db.query
      .mockResolvedValueOnce(ok(1))
      .mockRejectedValueOnce(new Error('db down'))
      .mockResolvedValue(ok(1));
    await expect(PaymentService.handleStripeEvent(session())).rejects.toThrow('db down');
    expect(sqls().some((q) => q.includes('DELETE FROM payment_events'))).toBe(true);
  });

  test('closes an expired checkout as cancelled', async () => {
    db.query.mockResolvedValue(ok(1));
    const evt = { id: 'evt_2', type: 'checkout.session.expired', data: { object: { client_reference_id: 'ord_1' } } };
    expect(await PaymentService.handleStripeEvent(evt)).toBe('closed');
    expect(db.query.mock.calls.some((c) => String(c[0]).includes('UPDATE orders SET status') && c[1][0] === 'cancelled')).toBe(true);
  });

  test('mirrors a full refund made in the Stripe dashboard', async () => {
    db.query
      .mockResolvedValueOnce(ok(1))
      .mockResolvedValueOnce([[{ ...ORDER, status: 'paid' }]])
      .mockResolvedValue(ok(1));
    const evt = { id: 'evt_3', type: 'charge.refunded', data: { object: { payment_intent: 'pi_1', amount: 999, amount_refunded: 999 } } };
    expect(await PaymentService.handleStripeEvent(evt)).toBe('refunded');
    expect(sqls().some((q) => q.includes('INSERT INTO refunds'))).toBe(true);
  });
});

describe('refundOrder', () => {
  const paid = { ...ORDER, status: 'paid', stripe_payment_intent: 'pi_1' };
  const stripeCfg = { provider: 'stripe', stripe_secret_key: 'sk_test' };

  test('leaves the order paid when Stripe refuses the refund', async () => {
    db.query
      .mockResolvedValueOnce([[paid]])
      .mockResolvedValueOnce([[stripeCfg]]);
    mockRefundsCreate.mockRejectedValueOnce(new Error('card closed'));
    await expect(PaymentService.refundOrder('ord_1', 'test', 1)).rejects.toThrow('Stripe refund failed');
    expect(sqls().some((q) => q.includes("status = 'refunded'"))).toBe(false);
  });

  test('refunds in Stripe first, then records it once', async () => {
    db.query
      .mockResolvedValueOnce([[paid]])
      .mockResolvedValueOnce([[stripeCfg]])
      .mockResolvedValue(ok(1));
    mockRefundsCreate.mockResolvedValueOnce({ id: 're_1' });
    const r = await PaymentService.refundOrder('ord_1', 'test', 1);
    expect(r.message).toBe('Refund processed');
    expect(mockRefundsCreate).toHaveBeenCalledWith({ payment_intent: 'pi_1' }, { idempotencyKey: 'refund_ord_1' });
  });
});

describe('refund of a marketplace book order', () => {
  const bookOrder = { id: 'ord_bk_1', user_id: 7, course_id: null, book_id: 'b1', bundle_id: null, amount: '5.00', currency: 'USD', status: 'paid' };

  test('takes the book back and cancels the unpaid creator earning', async () => {
    db.query.mockImplementation(async (sql) => {
      if (String(sql).includes('SELECT creator_id FROM marketplace_books')) return [[{ creator_id: 3 }]];
      if (String(sql).includes('COUNT(*) AS n FROM creator_earnings')) return [[{ n: 0 }]];
      return [{ affectedRows: 1 }];
    });
    const r = await PaymentService._applyRefund(bookOrder, 'test', 1);
    const q = db.query.mock.calls.map((c) => String(c[0]));
    expect(r.refund_id).toMatch(/^rf_/);
    expect(q.some((x) => x.includes('DELETE FROM marketplace_purchases WHERE user_id'))).toBe(true);
    expect(q.some((x) => x.includes('DELETE FROM creator_earnings WHERE order_id = ? AND paid_at IS NULL'))).toBe(true);
    expect(q.some((x) => x.includes('INSERT INTO marketplace_refunds'))).toBe(true);
  });

  test('a second refund of the same order does nothing', async () => {
    db.query.mockResolvedValueOnce([{ affectedRows: 0 }]);
    expect((await PaymentService._applyRefund(bookOrder, 'again', 1)).message).toBe('Already refunded');
    expect(db.query).toHaveBeenCalledTimes(1);
  });
});
