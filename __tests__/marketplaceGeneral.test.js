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

test('preview lists preview lessons and only serves a requested one that is a preview of this book', async () => {
  const list = [{ id: 'l1', title_ar: 'a', title_en: 'A', rank_order: 1 }, { id: 'l2', title_ar: 'b', title_en: 'B', rank_order: 2 }];
  const row = { id: 'l2', title_ar: 'b', title_en: 'B', content_json_published: '{"blocks":[]}', rank_order: 2, unit_id: null };
  db.query.mockResolvedValueOnce([list]).mockResolvedValueOnce([[row]]);
  const p = await svc.getPreview('b1', 'l2');
  expect(p.lesson.id).toBe('l2');
  expect(p.lessons.map((l) => l.id)).toEqual(['l1', 'l2']);
  db.query.mockReset();
  // a lesson that is not a preview lesson is ignored: falls back to the marked preview
  db.query.mockResolvedValueOnce([list]).mockResolvedValueOnce([[{ ...row, id: 'l1' }]]);
  const q = await svc.getPreview('b1', 'secret-lesson');
  expect(q.lesson.id).toBe('l1');
  expect(db.query.mock.calls[1][1]).toEqual(['b1']);
});

describe('getReadableLesson', () => {
  const lessonRow = { id: 'l2', unit_id: 'u1', title_ar: 'b', title_en: 'B', estimated_minutes: 3, rank_order: 2, is_preview: 0, content_json_published: '{"blocks":[]}' };
  const order = [{ id: 'l1', title_ar: 'a', title_en: 'A', is_preview: 1 }, { id: 'l2', title_ar: 'b', title_en: 'B', is_preview: 0 }, { id: 'l3', title_ar: 'c', title_en: 'C', is_preview: 0 }];

  test('a non-owner cannot read a lesson that is not a preview', async () => {
    db.query.mockResolvedValueOnce([[lessonRow]]).mockResolvedValueOnce([[]]); // lesson, purchase check
    expect(await svc.getReadableLesson(5, 'b1', 'l2')).toEqual({ error: 'locked' });
  });
  test('an owner gets the lesson with prev/next and position', async () => {
    db.query.mockResolvedValueOnce([[lessonRow]]).mockResolvedValueOnce([[{ id: 'p1' }]]).mockResolvedValueOnce([order]);
    const r = await svc.getReadableLesson(5, 'b1', 'l2');
    expect(r.owned).toBe(true);
    expect(r.position).toEqual({ index: 2, total: 3 });
    expect(r.prev.id).toBe('l1');
    expect(r.next).toMatchObject({ id: 'l3', locked: false });
  });
  test('a visitor reading a preview sees the next lesson as locked', async () => {
    db.query.mockResolvedValueOnce([[{ ...lessonRow, id: 'l1', is_preview: 1 }]]).mockResolvedValueOnce([order]);
    const r = await svc.getReadableLesson(null, 'b1', 'l1');
    expect(r.owned).toBe(false);
    expect(r.next).toMatchObject({ id: 'l2', locked: true });
  });
  test('unknown lesson', async () => {
    db.query.mockResolvedValueOnce([[]]);
    expect(await svc.getReadableLesson(5, 'b1', 'zz')).toEqual({ error: 'not_found' });
  });
});
