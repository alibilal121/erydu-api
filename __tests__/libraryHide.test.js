jest.mock('../services/subscriptionService', () => ({ isPro: jest.fn().mockResolvedValue(false) }));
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
  expect(db.query.mock.calls.some(([sql]) => sql.includes('p.hidden_at IS NOT NULL'))).toBe(true);
});

test('the catalogue filters by language and stage, ignoring junk values', async () => {
  db.query.mockResolvedValue([[{ total: 0 }]]);
  await svc.listPublished({ language: 'ar', stage: 'primary' });
  let sql = db.query.mock.calls[0][0];
  expect(sql).toContain('b.language = ?'); expect(sql).toContain('b.stage = ?');
  expect(db.query.mock.calls[0][1]).toEqual(expect.arrayContaining(['ar', 'primary']));
  db.query.mockClear();
  await svc.listPublished({ language: 'ar; DROP', stage: 'wizard' });
  sql = db.query.mock.calls[0][0];
  const whereSql = sql.slice(sql.indexOf('WHERE b.status'));
  expect(whereSql).not.toContain('b.language'); expect(whereSql).not.toContain('b.stage');
});

test('the catalogue can be limited to audio or to text books', async () => {
  db.query.mockResolvedValue([[{ total: 0 }]]);
  await svc.listPublished({ format: 'audio' });
  expect(db.query.mock.calls[0][0]).toContain('al.content_json_published LIKE');
  db.query.mockClear();
  await svc.listPublished({ format: 'text' });
  expect(db.query.mock.calls[0][0]).toContain('pl.content_json_published LIKE');
  db.query.mockClear();
  await svc.listPublished({ format: 'junk' });
  const q = db.query.mock.calls[0][0];
  expect(q.slice(q.indexOf("WHERE b.status"))).not.toContain('al.content_json_published');
});
