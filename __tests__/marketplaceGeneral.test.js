jest.mock('../services/subscriptionService', () => ({ isPro: jest.fn().mockResolvedValue(false) }));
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
    db.query.mockResolvedValueOnce([[lessonRow]]).mockResolvedValueOnce([[{ id: 'p1' }]]).mockResolvedValueOnce([order]).mockResolvedValueOnce([[{ position: '{"scroll":0.4}', progress_pct: 40 }]]);
    const r = await svc.getReadableLesson(5, 'b1', 'l2');
    expect(r.owned).toBe(true);
    expect(r.saved).toEqual({ position: { scroll: 0.4 }, progress_pct: 40 });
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

describe('reader progress and files', () => {
  test('only sane position values are stored', () => {
    expect(svc.cleanPosition({ scroll: 0.123456, page: 12, zoom: 1.256, cfi: 'epubcfi(/6/2)', evil: 'x' })).toEqual({ scroll: 0.1235, page: 12, zoom: 1.26, cfi: 'epubcfi(/6/2)' });
    expect(svc.cleanPosition({ scroll: 9, page: -3, zoom: 99 })).toEqual({ scroll: 1, zoom: 5 });
    expect(svc.cleanPosition({ cfi: 'x'.repeat(301), page: 1.5 })).toBeNull();
    expect(svc.cleanPosition({ track: 3, time: 125.9, junk: 1 })).toEqual({ track: 3, time: 125 });
    expect(svc.cleanPosition({ track: -1, time: -5 })).toEqual({ time: 0 });
    expect(svc.cleanPosition('nope')).toBeNull();
  });

  test('progress keeps the furthest percent and saves where the reader stopped', async () => {
    db.query.mockResolvedValueOnce([[{ id: 'p' }]]).mockResolvedValueOnce([[{ id: 'l1' }]]).mockResolvedValueOnce([{}]);
    await svc.recordProgress(5, 'b1', 'l1', 150, { page: 7 });
    const [sql, params] = db.query.mock.calls[2];
    expect(sql).toContain('GREATEST(progress_pct');
    expect(params).toEqual([5, 'b1', 'l1', 100, '{"page":7}']);
  });

  test('progress rejects a lesson from another book and non-owners', async () => {
    db.query.mockResolvedValueOnce([[{ id: 'p' }]]).mockResolvedValueOnce([[]]);
    await expect(svc.recordProgress(5, 'b1', 'other', 10)).rejects.toThrow('Lesson not found');
    db.query.mockReset();
    db.query.mockResolvedValueOnce([[]]);
    await expect(svc.recordProgress(5, 'b1', 'l1', 10)).rejects.toThrow('Get this book or upgrade to Pro first');
  });

  test('a lesson file is served only for a valid key from a readable lesson', async () => {
    const mk = (props) => ({ id: 'l1', unit_id: 'u', title_ar: 'a', title_en: 'A', rank_order: 1, is_preview: 0, content_json_published: JSON.stringify({ blocks: [{ type: 'file', props }] }) });
    const order = [{ id: 'l1', title_ar: 'a', title_en: 'A', is_preview: 0 }];
    db.query.mockResolvedValueOnce([[mk({ file: 'abcdef0123456789.pdf', name: 'Book.pdf' })]]).mockResolvedValueOnce([[{ id: 'p' }]]).mockResolvedValueOnce([order]).mockResolvedValueOnce([[]]);
    const f = await svc.getLessonFile(5, 'b1', 'l1');
    expect(f.type).toBe('application/pdf');
    expect(f.path.endsWith('abcdef0123456789.pdf')).toBe(true);
    db.query.mockReset();
    db.query.mockResolvedValueOnce([[mk({ file: '../../etc/passwd' })]]).mockResolvedValueOnce([[{ id: 'p' }]]).mockResolvedValueOnce([order]).mockResolvedValueOnce([[]]);
    expect(await svc.getLessonFile(5, 'b1', 'l1')).toEqual({ error: 'not_found' });
    db.query.mockReset();
    db.query.mockResolvedValueOnce([[mk({ file: 'abcdef0123456789.pdf' })]]).mockResolvedValueOnce([[]]);
    expect(await svc.getLessonFile(5, 'b1', 'l1')).toEqual({ error: 'locked' });
  });
});
