// routes/adminLegalRoutes.js — admin CRUD for content_pages.
// Mounted at /api/admin/legal. Auth + admin required.

const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

router.use(auth, admin);

const wrap = (fn) => (req, res) => fn(req, res).catch(e => {
  console.error('[legal/admin]', e.message);
  res.status(400).json({ error: e.message });
});

// ── Slugs that would clash with app routes ─────────────────────
const RESERVED = new Set([
  'app','api','admin','www',
  'static','assets','public','uploads','media',
  'login','register','signup','signin','logout','auth','password','reset',
  'dashboard','settings','profile','school','adventure','practice',
  'chat','friends','shop','leaderboard','roleplay',
  'p','index','home','page','pages','content',
]);

function slugify(title) {
  return String(title || '')
    .toLowerCase()
    .trim()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')   // strip accents
    .replace(/[^a-z0-9\s-]/g, '')                        // keep a-z 0-9 space hyphen
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);
}

async function uniqueSlug(base, excludeId = null) {
  let candidate = base || 'page';
  let n = 1;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const [rows] = await db.query(
      'SELECT id FROM content_pages WHERE slug = ?' + (excludeId ? ' AND id <> ?' : ''),
      excludeId ? [candidate, excludeId] : [candidate]
    );
    if (rows.length === 0) return candidate;
    n += 1;
    candidate = `${base}-${n}`;
  }
}

function validateSlug(slug) {
  if (!slug) throw new Error('slug is required');
  if (slug.length < 2 || slug.length > 128) throw new Error('slug must be 2–128 characters');
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error('slug may only contain a-z, 0-9, and hyphens');
  if (slug.startsWith('-') || slug.endsWith('-')) throw new Error('slug cannot start or end with a hyphen');
  if (RESERVED.has(slug)) throw new Error(`"${slug}" is reserved and cannot be used`);
}

// ── LIST ───────────────────────────────────────────────────────
router.get('/', wrap(async (req, res) => {
  const where = [];
  const params = [];
  if (req.query.status)   { where.push('status = ?');   params.push(req.query.status); }
  if (req.query.category) { where.push('category = ?'); params.push(req.query.category); }
  const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';

  const [rows] = await db.query(`
    SELECT id, slug, title_en, title_ar, category, status,
           show_in_footer, sort_order,
           LENGTH(body_en) AS en_len, LENGTH(body_ar) AS ar_len,
           created_at, updated_at
    FROM content_pages
    ${whereSql}
    ORDER BY sort_order ASC, slug ASC
  `, params);
  res.json(rows);
}));

// ── SLUG CHECK ─────────────────────────────────────────────────
router.get('/slug-check', wrap(async (req, res) => {
  const requested = String(req.query.slug || '').toLowerCase().trim();
  const excludeId = req.query.exclude_id ? Number(req.query.exclude_id) : null;

  if (!requested) return res.json({ available: false, reason: 'empty' });
  if (RESERVED.has(requested)) return res.json({ available: false, reason: 'reserved' });
  if (!/^[a-z0-9-]+$/.test(requested)) return res.json({ available: false, reason: 'invalid_chars' });

  const [rows] = await db.query(
    'SELECT id FROM content_pages WHERE slug = ?' + (excludeId ? ' AND id <> ?' : ''),
    excludeId ? [requested, excludeId] : [requested]
  );
  if (rows.length === 0) return res.json({ available: true });
  res.json({ available: false, reason: 'taken' });
}));

// ── GET ONE ────────────────────────────────────────────────────
router.get('/:id', wrap(async (req, res) => {
  const [rows] = await db.query('SELECT * FROM content_pages WHERE id = ?', [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ error: 'page not found' });
  res.json(rows[0]);
}));

// ── CREATE ─────────────────────────────────────────────────────
router.post('/', wrap(async (req, res) => {
  const {
    slug: rawSlug, title_en, title_ar, body_en, body_ar,
    category = 'legal', status = 'draft',
    show_in_footer = 0, sort_order = 0,
  } = req.body || {};

  if (!title_en) throw new Error('title_en is required');

  // If no slug given, generate from title
  let slug = rawSlug ? String(rawSlug).toLowerCase().trim() : slugify(title_en);
  validateSlug(slug);
  slug = await uniqueSlug(slug);

  const [r] = await db.query(`
    INSERT INTO content_pages
      (slug, title_en, title_ar, body_en, body_ar, category, status, show_in_footer, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [slug, title_en, title_ar || null, body_en || null, body_ar || null,
      category, status, show_in_footer ? 1 : 0, sort_order]);

  const [rows] = await db.query('SELECT * FROM content_pages WHERE id = ?', [r.insertId]);
  res.status(201).json(rows[0]);
}));

// ── UPDATE ─────────────────────────────────────────────────────
router.put('/:id', wrap(async (req, res) => {
  const id = req.params.id;
  const [existing] = await db.query('SELECT * FROM content_pages WHERE id = ?', [id]);
  if (existing.length === 0) return res.status(404).json({ error: 'page not found' });

  const cur = existing[0];
  const next = {
    slug:         req.body.slug !== undefined ? String(req.body.slug).toLowerCase().trim() : cur.slug,
    title_en:     req.body.title_en !== undefined ? req.body.title_en : cur.title_en,
    title_ar:     req.body.title_ar !== undefined ? req.body.title_ar : cur.title_ar,
    body_en:      req.body.body_en  !== undefined ? req.body.body_en  : cur.body_en,
    body_ar:      req.body.body_ar  !== undefined ? req.body.body_ar  : cur.body_ar,
    category:     req.body.category !== undefined ? req.body.category : cur.category,
    status:       req.body.status   !== undefined ? req.body.status   : cur.status,
    show_in_footer: req.body.show_in_footer !== undefined ? (req.body.show_in_footer ? 1 : 0) : cur.show_in_footer,
    sort_order:   req.body.sort_order !== undefined ? req.body.sort_order : cur.sort_order,
  };

  if (!next.title_en) throw new Error('title_en is required');

  // If slug changed, validate + ensure unique (excluding this row)
  if (next.slug !== cur.slug) {
    validateSlug(next.slug);
    next.slug = await uniqueSlug(next.slug, id);
  }

  await db.query(`
    UPDATE content_pages
       SET slug = ?, title_en = ?, title_ar = ?,
           body_en = ?, body_ar = ?,
           category = ?, status = ?, show_in_footer = ?, sort_order = ?,
           updated_at = NOW()
     WHERE id = ?
  `, [next.slug, next.title_en, next.title_ar,
      next.body_en, next.body_ar,
      next.category, next.status, next.show_in_footer, next.sort_order,
      id]);

  const [rows] = await db.query('SELECT * FROM content_pages WHERE id = ?', [id]);
  res.json(rows[0]);
}));

// ── DELETE (soft — sets status archived) ───────────────────────
router.delete('/:id', wrap(async (req, res) => {
  const hard = req.query.hard === '1';

  if (hard) {
    const [r] = await db.query('DELETE FROM content_pages WHERE id = ?', [req.params.id]);
    return res.status(r.affectedRows > 0 ? 200 : 404).json({ ok: r.affectedRows > 0, hard: true });
  }

  const [r] = await db.query(
    "UPDATE content_pages SET status = 'archived', show_in_footer = 0, updated_at = NOW() WHERE id = ?",
    [req.params.id]
  );
  res.status(r.affectedRows > 0 ? 200 : 404).json({ ok: r.affectedRows > 0, hard: false });
}));

module.exports = router;
