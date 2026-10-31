jest.mock('../config/database', () => ({ query: jest.fn() }));
const db = require('../config/database');
const V = require('../services/emailVerificationService');
beforeEach(() => db.query.mockReset());

test('accounts without a verification row remain unverified', async () => {
  db.query.mockResolvedValue([[undefined]]);
  expect(await V.isVerified(1)).toBe(false);
});
test('a pending row is unverified, a verified row is verified', async () => {
  db.query.mockResolvedValueOnce([[{ verified_at: null }]]);
  expect(await V.isVerified(1)).toBe(false);
  db.query.mockResolvedValueOnce([[{ verified_at: new Date() }]]);
  expect(await V.isVerified(1)).toBe(true);
});
test('verify rejects malformed tokens without touching the database', async () => {
  expect(await V.verify('abc')).toBe(false);
  expect(db.query).not.toHaveBeenCalled();
});
test('verify accepts a valid unexpired token once', async () => {
  db.query.mockResolvedValueOnce([{ affectedRows: 1 }]);
  expect(await V.verify('a'.repeat(64))).toBe(true);
  db.query.mockResolvedValueOnce([{ affectedRows: 0 }]);
  expect(await V.verify('a'.repeat(64))).toBe(false);
});
test('resend within two minutes is refused', async () => {
  db.query.mockResolvedValueOnce([[{ sent_at: new Date(), verified_at: null }]]);
  expect((await V.sendFor(1, 'a@b.c', 'x')).tooSoon).toBe(true);
});

test('verified Google identity counts as verified', async () => {
  db.query.mockResolvedValueOnce([[{ google_id: 'verified-google-id', verified_at: null }]]);
  expect(await V.isVerified(1)).toBe(true);
});
