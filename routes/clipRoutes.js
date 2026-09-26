// routes/clipRoutes.js — "Hear it" clip search for learners.
// Mounted at /api/clips. Public (no login needed) and read-only;
// only published videos are visible.
const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const Clips = require('../services/clips/clipService');

// Search is cheap but unauthenticated — keep scrapers polite.
const searchLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many searches — please wait a moment.' },
});

const fail = (res, e, where) => {
  if (e instanceof Clips.ClipError) return res.status(e.status).json({ error: e.message });
  console.error(`[clips/${where}]`, e);
  return res.status(500).json({ error: 'Something went wrong' });
};

// GET /api/clips/languages
router.get('/languages', async (req, res) => {
  try {
    res.set('Cache-Control', 'public, max-age=300');
    res.json(await Clips.languages());
  } catch (e) { fail(res, e, 'languages'); }
});

// GET /api/clips/search?q=谢谢&lang=zh&limit=20&offset=0
router.get('/search', searchLimiter, async (req, res) => {
  try {
    const { q, lang, limit, offset } = req.query;
    if (!q || !String(q).trim()) return res.status(400).json({ error: 'q is required' });
    res.set('Cache-Control', 'public, max-age=60');
    res.json(await Clips.search({ q: String(q), lang, limit, offset }));
  } catch (e) { fail(res, e, 'search'); }
});

// GET /api/clips/segments/:id?context=2
router.get('/segments/:id', async (req, res) => {
  try {
    const seg = await Clips.getSegment(Number(req.params.id), { context: req.query.context });
    if (!seg) return res.status(404).json({ error: 'Clip not found' });
    res.set('Cache-Control', 'public, max-age=300');
    res.json(seg);
  } catch (e) { fail(res, e, 'segment'); }
});

module.exports = router;
