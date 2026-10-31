const express = require('express');
const router = express.Router();
const auth = require('../../middleware/auth');
const creator = require('../../middleware/creator');
const db_ = null;
const db = require('../../config/database');
const crypto = require('crypto');
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const rid = (p) => p + crypto.randomBytes(12).toString('hex');
router.use(auth, creator);

router.get('/books/:id/full', wrap(async (req, res) => {
  const [rows] = await db.query('SELECT id FROM marketplace_books WHERE id = ?', [req.params.id]);
  if (!rows || rows.length === 0) return res.status(404).json({ error: 'Book not found' });
  if (!await assertOwnsBook(req, req.params.id)) return res.status(403).json({ error: 'Not your book' });
  const svc = require('../../services/marketplaceService');
  try {
    res.json(await svc.getBook(req.params.id));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}));


// Ownership guard — teachers can only touch their own books.
async function assertOwnsBook(req, bookId) {
  const role = req.user && req.user.role;
  if (role === 'admin' || role === 'developer') return true;
  if (!bookId) return false;
  const [rows] = await db.query('SELECT creator_id FROM marketplace_books WHERE id = ?', [bookId]);
  if (!rows || rows.length === 0) return false;
  return rows[0].creator_id === req.user.userId;
}
async function ownsUnit(req) {
  const [[u]] = await db.query('SELECT book_id FROM marketplace_book_units WHERE id = ?', [req.params.id]);
  return u ? assertOwnsBook(req, u.book_id) : false;
}
async function ownsLesson(req) {
  const [[l]] = await db.query('SELECT book_id FROM marketplace_book_lessons WHERE id = ?', [req.params.id]);
  return l ? assertOwnsBook(req, l.book_id) : false;
}
async function ownsUnitId(req, unitId) {
  const [[u]] = await db.query('SELECT book_id FROM marketplace_book_units WHERE id = ?', [unitId]);
  return u ? assertOwnsBook(req, u.book_id) : false;
}
const NOT_YOURS = { error: 'Not your book' };

// ── Book CRUD (creator scope) ──────────────────────────────────────

router.get('/books/:id/verify', wrap(async (req, res) => {
  if (!await assertOwnsBook(req, req.params.id)) return res.status(403).json({ error: 'Not your book' });
  const id = req.params.id;
  const [[book]] = await db.query('SELECT * FROM marketplace_books WHERE id = ?', [id]);
  if (!book) return res.status(404).json({ error: 'Book not found' });
  const [lessons] = await db.query(
    'SELECT id, title_ar, title_en, game_type, status, LENGTH(content_json) AS draft_size, LENGTH(content_json_published) AS pub_size, exercise_block_count FROM marketplace_book_lessons WHERE book_id = ? ORDER BY rank_order',
    [id]
  );
  const problems = [];
  if (lessons.length === 0) problems.push('No lessons');
  lessons.forEach((l, i) => {
    if (!l.game_type) problems.push('Lesson #' + (i+1) + ' has no game_type');
    if (!l.draft_size && !l.pub_size) problems.push('Lesson #' + (i+1) + ' has no content');
  });
  res.json({ book: { id: book.id, title_ar: book.title_ar, title_en: book.title_en, status: book.status, price: book.price },
    lesson_count: lessons.length, lessons, problems, ready: problems.length === 0 });
}));

router.get('/my-books', wrap(async (req, res) => {
  const svc = require('../../services/marketplaceService');
  res.json(await svc.listMyBooks(req.user.userId));
}));

router.post('/books', wrap(async (req, res) => {
  const svc = require('../../services/marketplaceService');
  const id = await svc.createBook(req.user.userId, req.body || {});
  res.json({ id });
}));

router.put('/books/:id', wrap(async (req, res) => {
  if (!await assertOwnsBook(req, req.params.id)) return res.status(403).json({ error: 'Not your book' });
  const svc = require('../../services/marketplaceService');
  await svc.updateBook(req.user.userId, req.params.id, req.body || {});
  res.json({ ok: true });
}));

router.post('/books/:id/submit', wrap(async (req, res) => {
  if (!await assertOwnsBook(req, req.params.id)) return res.status(403).json({ error: 'Not your book' });
  const svc = require('../../services/marketplaceService');

  const [[book]] = await db.query('SELECT id, title_ar, title_en, creator_id FROM marketplace_books WHERE id = ?', [req.params.id]);
  const result = await svc.submitForReview(req.user.userId, req.params.id);

  // Alert admins asynchronously
  try {
    const [[creator]] = await db.query('SELECT username FROM users WHERE id = ?', [book.creator_id]);
    svc.notifyAdmins({
      event_label: 'New book for review',
      who: (creator && creator.username) || 'A teacher',
      details: '"' + (book.title_ar || book.title_en || 'Untitled') + '"',
      link: '/marketplace/pending',
    });
  } catch (e) { console.error('admin submit alert:', e.message); }

  res.json(result);
}));

router.get('/books/:bookId/units', wrap(async (req, res) => {
  if (!await assertOwnsBook(req, req.params.bookId)) return res.status(403).json(NOT_YOURS);
  const [rows] = await db.query('SELECT * FROM marketplace_book_units WHERE book_id = ? ORDER BY rank_order', [req.params.bookId]);
  res.json(rows);
}));

router.post('/units', wrap(async (req, res) => {
  if (!await assertOwnsBook(req, req.body.book_id)) return res.status(403).json({ error: 'Not your book' });
  const id = rid('mu_');
  const { book_id, title_ar, title_en, title_ku, code, description, rank_order } = req.body;
  await db.query('INSERT INTO marketplace_book_units (id, book_id, code, title_ar, title_en, title_ku, description, rank_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [id, book_id, code || null, title_ar, title_en || null, title_ku || null, description || null, rank_order || 1]);
  res.json({ id });
}));

router.put('/units/:id', wrap(async (req, res) => {
  if (!await ownsUnit(req)) return res.status(403).json({ error: 'Not your book' });
  const fields = []; const params = [];
  for (const k of ['title_ar','title_en','title_ku','code','description','rank_order','icon_url'])
    if (req.body[k] !== undefined) { fields.push(k + ' = ?'); params.push(req.body[k]); }
  if (fields.length) { params.push(req.params.id); await db.query('UPDATE marketplace_book_units SET ' + fields.join(', ') + ' WHERE id = ?', params); }
  res.json({ ok: true });
}));

router.delete('/units/:id', wrap(async (req, res) => {
  if (!await ownsUnit(req)) return res.status(403).json({ error: 'Not your book' });
  await db.query('DELETE FROM marketplace_book_units WHERE id = ?', [req.params.id]);
  await db.query('UPDATE marketplace_book_lessons SET unit_id = NULL WHERE unit_id = ?', [req.params.id]);
  res.json({ ok: true });
}));

router.get('/units/:unitId/lessons', wrap(async (req, res) => {
  if (!await ownsUnitId(req, req.params.unitId)) return res.status(403).json(NOT_YOURS);
  const [rows] = await db.query(
    'SELECT id, unit_id, book_id, code, title_ar, title_en, title_ku, summary_ar, estimated_minutes, game_type, rank_order, status, exercise_block_count, ' +
    'LENGTH(content_json) AS draft_size, LENGTH(content_json_published) AS pub_size ' +
    'FROM marketplace_book_lessons WHERE unit_id = ? ORDER BY rank_order', [req.params.unitId]);
  res.json(rows);
}));

router.get('/books/:bookId/lessons', wrap(async (req, res) => {
  if (!await assertOwnsBook(req, req.params.bookId)) return res.status(403).json(NOT_YOURS);
  const [rows] = await db.query(
    'SELECT id, unit_id, book_id, code, title_ar, title_en, title_ku, summary_ar, estimated_minutes, game_type, rank_order, status, exercise_block_count, ' +
    'LENGTH(content_json) AS draft_size, LENGTH(content_json_published) AS pub_size ' +
    'FROM marketplace_book_lessons WHERE book_id = ? ORDER BY rank_order', [req.params.bookId]);
  res.json(rows);
}));

router.get('/lessons/:id', wrap(async (req, res) => {
  if (!await ownsLesson(req)) return res.status(403).json(NOT_YOURS);
  const [[row]] = await db.query('SELECT * FROM marketplace_book_lessons WHERE id = ?', [req.params.id]);
  if (!row) return res.status(404).json({ error: 'Lesson not found' });
  res.json(row);
}));

router.post('/lessons', wrap(async (req, res) => {
  if (!await assertOwnsBook(req, req.body.book_id)) return res.status(403).json({ error: 'Not your book' });
  if (req.body.unit_id && !await ownsUnitId(req, req.body.unit_id)) return res.status(403).json(NOT_YOURS);
  const id = rid('ml_');
  const { unit_id, book_id, title_ar, title_en, title_ku, code, game_type, rank_order, estimated_minutes, summary_ar } = req.body;
  await db.query('INSERT INTO marketplace_book_lessons (id, unit_id, book_id, code, title_ar, title_en, title_ku, summary_ar, game_type, rank_order, estimated_minutes, status) ' +
    'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, "draft")',
    [id, unit_id || null, book_id, code || null, title_ar, title_en || null, title_ku || null, summary_ar || null, game_type || null, rank_order || 1, estimated_minutes || null]);
  res.json({ id });
}));

router.put('/lessons/:id', wrap(async (req, res) => {
  if (!await ownsLesson(req)) return res.status(403).json({ error: 'Not your book' });
  if (req.body.unit_id && !await ownsUnitId(req, req.body.unit_id)) return res.status(403).json(NOT_YOURS);
  const fields = []; const params = [];
  for (const k of ['title_ar','title_en','title_ku','code','game_type','rank_order','estimated_minutes','summary_ar','unit_id','content_json','has_custom_layout','exercise_block_count'])
    if (req.body[k] !== undefined) {
      fields.push(k + ' = ?'); let v = req.body[k];
      if (k === 'has_custom_layout') v = v ? 1 : 0;
      if (k === 'content_json' && typeof v === 'object') v = JSON.stringify(v);
      params.push(v);
    }
  if (fields.length) { params.push(req.params.id); await db.query('UPDATE marketplace_book_lessons SET ' + fields.join(', ') + ' WHERE id = ?', params); }
  res.json({ ok: true });
}));

// ── Content (studio) ─────────────────────────────────────────────────
router.get('/lessons/:id/content', wrap(async (req, res) => {
  if (!await ownsLesson(req)) return res.status(403).json(NOT_YOURS);
  const [[row]] = await db.query(
    'SELECT id, content_json, content_json_published, status, exercise_block_count, has_custom_layout FROM marketplace_book_lessons WHERE id = ?',
    [req.params.id]
  );
  if (!row) return res.status(404).json({ error: 'Lesson not found' });

  let content = { version: 1, blocks: [] };
  const raw = row.content_json || row.content_json_published;
  if (raw) { try { content = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch {} }

  let computed_status = 'draft';
  if (row.content_json_published) {
    if (row.content_json && row.content_json !== row.content_json_published) computed_status = 'modified';
    else if (row.status === 'published') computed_status = 'published';
    else computed_status = 'draft';
  } else if (row.content_json) {
    computed_status = 'draft';
  }

  res.json({ content, computed_status });
}));

router.put('/lessons/:id/content', wrap(async (req, res) => {
  if (!await ownsLesson(req)) return res.status(403).json({ error: 'Not your book' });
  const body = req.body || {};
  const content = body.content || body;
  const payload = typeof content === 'string' ? content : JSON.stringify(content);
  const blockCount = Array.isArray((content && content.blocks) || []) ? content.blocks.length : 0;
  const custom = blockCount > 0 && (content.layout_html || (content.blocks || []).some(b => b && b.type === 'custom.html'));
  await db.query(
    'UPDATE marketplace_book_lessons SET content_json = ?, exercise_block_count = ?, has_custom_layout = ? WHERE id = ?',
    [payload, blockCount, custom ? 1 : 0, req.params.id]
  );
  res.json({ ok: true });
}));

router.get('/lessons/:id/path', wrap(async (req, res) => {
  if (!await ownsLesson(req)) return res.status(403).json(NOT_YOURS);
  const [[self]] = await db.query('SELECT id, unit_id, book_id, rank_order FROM marketplace_book_lessons WHERE id = ?', [req.params.id]);
  if (!self) return res.status(404).json({ error: 'Lesson not found' });
  const [[book]] = await db.query('SELECT id, title_ar, title_en FROM marketplace_books WHERE id = ?', [self.book_id]);
  const [unit] = self.unit_id ? await db.query('SELECT id, title_ar, title_en FROM marketplace_book_units WHERE id = ?', [self.unit_id]) : [[]];
  const siblings = await db.query(
    'SELECT id, title_ar, title_en, rank_order FROM marketplace_book_lessons WHERE book_id = ? ORDER BY rank_order',
    [self.book_id]
  );
  const list = siblings[0];
  const idx = list.findIndex(l => l.id === self.id);
  res.json({
    book: book || null,
    unit: (unit && unit[0]) || null,
    prev: idx > 0 ? list[idx - 1] : null,
    next: idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null,
    siblings: list,
  });
}));

router.post('/lessons/:id/schedule', wrap(async (req, res) => {
  if (!await ownsLesson(req)) return res.status(403).json({ error: 'Not your book' });
  const { when } = req.body || {};
  if (!when) return res.status(400).json({ error: 'when required' });
  const d = new Date(when);
  if (isNaN(d.getTime())) return res.status(400).json({ error: 'invalid date' });
  await db.query('UPDATE marketplace_book_lessons SET scheduled_publish_at = ? WHERE id = ?', [d, req.params.id]);
  res.json({ ok: true });
}));

router.post('/lessons/:id/unpublish', wrap(async (req, res) => {
  if (!await ownsLesson(req)) return res.status(403).json({ error: 'Not your book' });
  await db.query('UPDATE marketplace_book_lessons SET content_json_published = NULL, status = "draft", published_at = NULL WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
}));

router.post('/lessons/:id/publish', wrap(async (req, res) => {
  if (!await ownsLesson(req)) return res.status(403).json({ error: 'Not your book' });
  await db.query('UPDATE marketplace_book_lessons SET content_json_published = content_json, status = "published", published_at = NOW() WHERE id = ? AND content_json IS NOT NULL', [req.params.id]);
  res.json({ ok: true });
}));

router.delete('/lessons/:id', wrap(async (req, res) => {
  if (!await ownsLesson(req)) return res.status(403).json({ error: 'Not your book' });
  await db.query('DELETE FROM marketplace_book_lessons WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
}));

module.exports = router;
