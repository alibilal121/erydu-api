// routes/legalRoutes.js — public content pages (legal, help, etc.)
// Mounted at /api/legal. No auth required.
//
//   GET /api/legal/pages              — list published pages (footer/nav)
//   GET /api/legal/pages?footer=1     — only footer-eligible pages
//   GET /api/legal/pages/:slug        — one page by slug

const express = require('express');
const router = express.Router();
const db = require('../config/database');

const wrap = (fn) => (req, res) => fn(req, res).catch(e => {
  console.error('[legal]', e.message);
  res.status(400).json({ error: e.message });
});

// List published pages
router.get('/pages', wrap(async (req, res) => {
  const onlyFooter = req.query.footer === '1';
  const category = req.query.category || null;

  const where = ["status = 'published'"];
  const params = [];
  if (onlyFooter) where.push('show_in_footer = 1');
  if (category) { where.push('category = ?'); params.push(category); }

  const [rows] = await db.query(`
    SELECT slug, title_en, title_ar, category, sort_order
    FROM content_pages
    WHERE ${where.join(' AND ')}
    ORDER BY sort_order ASC, slug ASC
  `, params);
  res.json(rows);
}));

// One page
router.get('/pages/:slug', wrap(async (req, res) => {
  const [rows] = await db.query(`
    SELECT slug, title_en, title_ar, body_en, body_ar, category, updated_at
    FROM content_pages
    WHERE slug = ? AND status = 'published'
  `, [req.params.slug]);

  if (rows.length === 0) return res.status(404).json({ error: 'page not found' });
  res.json(rows[0]);
}));

module.exports = router;
