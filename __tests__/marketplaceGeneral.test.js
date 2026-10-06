jest.mock('../config/database', () => ({ query: jest.fn() }));
const db = require('../config/database');
const svc = require('../services/marketplaceService');
beforeEach(() => db.query.mockReset());

test("gradeId 'general' lists books with no grade", async () => {
  db.query.mockResolvedValueOnce([[]]).mockResolvedValueOnce([[{ total: 0 }]]);
  await svc.listPublished({ gradeId: 'general' });
  const sql = db.query.mock.calls[0][0];
  expect(sql).toContain('b.grade_id IS NULL');
  expect(db.query.mock.calls[0][1]).not.toContain('general');
});

test('categories add a General shelf only when ungraded books exist', async () => {
  db.query.mockResolvedValueOnce([[]]).mockResolvedValueOnce([[{ n: 3 }]]).mockResolvedValueOnce([[{ id: 'sub-cs', book_count: 3 }]]);
  const cats = await svc.getCategories();
  expect(cats).toHaveLength(1);
  expect(cats[0]).toMatchObject({ id: 'general', book_count: 3 });
  expect(cats[0].subjects[0].id).toBe('sub-cs');
  db.query.mockReset();
  db.query.mockResolvedValueOnce([[]]).mockResolvedValueOnce([[{ n: 0 }]]);
  expect(await svc.getCategories()).toEqual([]);
});
