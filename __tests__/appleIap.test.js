jest.mock('../config/database', () => ({ query: jest.fn() }));
jest.mock('../utils/gameSettings', () => ({ getGameSettings: jest.fn().mockResolvedValue({ pro_grace_days: 3 }) }));
jest.mock('@apple/app-store-server-library', () => ({
  Environment: { PRODUCTION: 'Production', SANDBOX: 'Sandbox' },
  SignedDataVerifier: jest.fn().mockImplementation(() => ({
    verifyAndDecodeTransaction: jest.fn(async (jws) => {
      if (jws === 'bad') throw new Error('bad signature');
      return { productId: 'erydu.pro.year', originalTransactionId: 'T1', transactionId: 'T1', purchaseDate: Date.now(), environment: 'Sandbox' };
    }),
  })),
}));

const db = require('../config/database');
const Apple = require('../services/appleIapService');

beforeEach(() => db.query.mockReset());

describe('interpret', () => {
  const now = Date.UTC(2026, 9, 8);
  test('non-renewing purchase lasts one year from purchase date', () => {
    const r = Apple.interpret({ purchaseDate: now }, 'pro-year', 'year', now);
    expect(r.status).toBe('active');
    expect(r.expires.getTime()).toBe(now + 365 * 24 * 3600 * 1000);
  });
  test('renewing subscription uses Apple expiry; expired is expired', () => {
    expect(Apple.interpret({ expiresDate: now + 1000 }, 'p', 'year', now).status).toBe('active');
    expect(Apple.interpret({ expiresDate: now - 1000 }, 'p', 'year', now).status).toBe('expired');
  });
  test('a refunded transaction is revoked', () => {
    expect(Apple.interpret({ expiresDate: now + 1000, revocationDate: now }, 'p', 'year', now).status).toBe('revoked');
  });
});

describe('claimTransaction', () => {
  const setup = (over = {}) => {
    db.query.mockImplementation(async (sql) => {
      if (/FROM apple_iap_settings/.test(sql)) return [[{ is_enabled: 1, bundle_id: 'com.erydu.app', app_apple_id: null }]];
      if (/FROM apple_products/.test(sql)) return [[{ product_id: 'erydu.pro.year', plan_code: 'pro-year' }]];
      if (/FROM subscription_plans/.test(sql)) return [[{ code: 'pro-year', billing_interval: 'year' }]];
      if (/FROM apple_transactions/.test(sql)) return [[over.owner ? { user_id: over.owner } : undefined]];
      if (/FROM user_subscriptions/.test(sql)) return [[undefined]];
      return [{ affectedRows: 1 }];
    });
  };
  test('refuses when Apple purchases are switched off', async () => {
    db.query.mockResolvedValue([[{ is_enabled: 0 }]]);
    await expect(Apple.claimTransaction(5, 'x')).rejects.toThrow(/not set up/);
  });
  test('activates Pro for the buyer', async () => {
    setup();
    const r = await Apple.claimTransaction(5, 'good');
    expect(r.status).toBe('active');
    expect(db.query.mock.calls.some((c) => /INSERT INTO user_subscriptions/.test(c[0]) && c[1][0] === 5)).toBe(true);
  });
  test('a purchase already linked to another account is refused', async () => {
    setup({ owner: 9 });
    await expect(Apple.claimTransaction(5, 'good')).rejects.toThrow(/another Erydu account/);
  });
  test('an invalid signature is refused', async () => {
    setup();
    await expect(Apple.claimTransaction(5, 'bad')).rejects.toThrow(/could not verify/);
  });
});
