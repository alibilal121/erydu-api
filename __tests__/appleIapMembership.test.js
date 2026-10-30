jest.mock('../config/database', () => ({ query: jest.fn() }));
jest.mock('../services/subscriptionService', () => ({ getRow: jest.fn(), rowIsPro: jest.fn() }));
const db = require('../config/database');
const Subs = require('../services/subscriptionService');
const { writeMembership } = require('../services/appleIapService');

const later = new Date('2027-12-01T00:00:00Z');
const eventAt = new Date('2026-10-12T05:00:00Z');
beforeEach(() => jest.resetAllMocks());

describe('Apple purchases cannot shorten an existing Pro membership', () => {
  test('preserves indefinite manual Pro grant', async () => {
    Subs.getRow.mockResolvedValue({ status: 'active', source: 'manual', current_period_end: null });
    Subs.rowIsPro.mockReturnValue(true);
    expect(await writeMembership(7, 'pro-year', 'active', later, eventAt)).toEqual({ kept: 'manual' });
    expect(db.query).not.toHaveBeenCalled();
  });

  test('preserves longer active membership from Stripe', async () => {
    Subs.getRow.mockResolvedValue({ status: 'active', source: 'stripe', current_period_end: new Date('2028-01-01T00:00:00Z') });
    Subs.rowIsPro.mockReturnValue(true);
    expect(await writeMembership(7, 'pro-year', 'active', later, eventAt)).toEqual({ kept: 'stripe' });
    expect(db.query).not.toHaveBeenCalled();
  });

  test('can replace an expired membership with an active Apple purchase', async () => {
    Subs.getRow.mockResolvedValue({ status: 'expired', source: 'manual', current_period_end: null });
    Subs.rowIsPro.mockReturnValue(false);
    db.query.mockResolvedValue([{ affectedRows: 1 }]);
    expect(await writeMembership(7, 'pro-year', 'active', later, eventAt)).toEqual({ applied: true });
    expect(db.query).toHaveBeenCalledTimes(1);
    expect(db.query.mock.calls[0][0]).toContain("source = 'apple'");
  });

  test('Apple refund only expires Apple-owned membership', async () => {
    db.query.mockResolvedValue([{ affectedRows: 0 }]);
    expect(await writeMembership(7, 'pro-year', 'revoked', later, eventAt)).toEqual({ applied: true });
    expect(db.query.mock.calls[0][0]).toContain("source = 'apple'");
    expect(db.query.mock.calls[0][1]).toEqual([eventAt, 7]);
  });
});
