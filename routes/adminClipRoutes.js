// routes/adminClipRoutes.js — manage the "Hear it" clip library.
// Mounted at /api/admin/clips (admin / developer / teacher roles).
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const Clips = require('../services/clips/clipService');

router.use(auth, admin);
// Subtitle files arrive as JSON text; the global 2 MB body limit (server.js)
// covers several hours of subtitles.

const wrap = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (e) {
    if (e instanceof Clips.ClipError) return res.status(e.status).json({ error: e.message });
    console.error('[admin/clips]', e);
    res.status(500).json({ error: 'Something went wrong' });
  }
};

router.get('/videos', wrap(async (req, res) => {
  res.json(await Clips.listVideos(req.query));
}));

router.post('/videos', wrap(async (req, res) => {
  res.status(201).json(await Clips.createVideo(req.body, req.user.userId));
}));

router.get('/videos/:id', wrap(async (req, res) => {
  const v = await Clips.getVideo(Number(req.params.id));
  if (!v) return res.status(404).json({ error: 'Video not found' });
  res.json(v);
}));

router.put('/videos/:id', wrap(async (req, res) => {
  res.json(await Clips.updateVideo(Number(req.params.id), req.body));
}));

router.delete('/videos/:id', wrap(async (req, res) => {
  const ok = await Clips.deleteVideo(Number(req.params.id));
  if (!ok) return res.status(404).json({ error: 'Video not found' });
  res.json({ ok: true });
}));

// POST /videos/:id/subtitles { content: "<srt or vtt text>", mode: "replace"|"append", offset_ms }
router.post('/videos/:id/subtitles', wrap(async (req, res) => {
  const { content, mode, offset_ms } = req.body || {};
  if (!content) return res.status(400).json({ error: 'content (the .srt/.vtt text) is required' });
  const result = await Clips.importSubtitles(Number(req.params.id), {
    content: String(content), mode: mode === 'append' ? 'append' : 'replace', offset_ms,
  });
  res.json({ ...result, video: await Clips.getVideo(Number(req.params.id)) });
}));

// PUT /videos/:id/segments { segments: [{id?, start_ms, end_ms, text, translation, romanization}] }
router.put('/videos/:id/segments', wrap(async (req, res) => {
  res.json(await Clips.saveSegments(Number(req.params.id), req.body?.segments));
}));

// GET /search?q=&lang= — like the public search but drafts included (studio picker, testing)
router.get('/search', wrap(async (req, res) => {
  const { q, lang, limit, offset, drafts } = req.query;
  if (!q) return res.status(400).json({ error: 'q is required' });
  res.json(await Clips.search({ q, lang, limit, offset, includeDrafts: drafts !== '0' }));
}));

// POST /coverage { words: [...], lang } → { word: publishedLineCount }
router.post('/coverage', wrap(async (req, res) => {
  const words = Array.isArray(req.body?.words) ? req.body.words.map(String) : [];
  res.json(await Clips.coverage(words, req.body?.lang));
}));

module.exports = router;
