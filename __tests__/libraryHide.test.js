jest.mock('../config/database', () => ({ query: jest.fn() }));
const db = require('../config/database');
const svc = require('../services/marketplaceService');
beforeEach(() => db.query.mockReset());

test('removing a book from the library only hides it: no purchase is deleted', async () => {
  db.query.mockResolvedValueOnce([{ affectedRows: 1 }]);
  expect(await svc.setPurchaseHidden(5, 'mb1', true)).toEqual({ ok: true, hidden: true });
  const [sql, params] = db.query.mock.calls[0];
  expect(sql).toMatch(/^UPDATE marketplace_purchases SET hidden_at = NOW\(\)/);
  expect(sql).not.toMatch(/DELETE/i);
  expect(params).toEqual([5, 'mb1']);
});

test('bringing a book back clears the flag', async () => {
  db.query.mockResolvedValueOnce([{ affectedRows: 1 }]);
  await svc.setPurchaseHidden(5, 'mb1', false);
  expect(db.query.mock.calls[0][0]).toContain('hidden_at = NULL');
});

test('a user cannot hide a book they do not have', async () => {
  db.query.mockResolvedValueOnce([{ affectedRows: 0 }]);
  await expect(svc.setPurchaseHidden(5, 'other', true)).rejects.toThrow('do not have');
});

test('the shelf excludes hidden books; the hidden list shows only them', async () => {
  db.query.mockResolvedValue([[]]);
  await svc.listPurchasedForUser(5);
  expect(db.query.mock.calls[0][0]).toContain('p.hidden_at IS NULL');
  await svc.listPurchasedForUser(5, true);
  expect(db.query.mock.calls[1][0]).toContain('p.hidden_at IS NOT NULL');
});
