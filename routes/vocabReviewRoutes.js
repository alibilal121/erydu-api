// routes/vocabReviewRoutes.js — spaced-repetition review for course vocabulary.
// Mounted at /api/learning/review.
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Review = require('../services/vocabReviewService');
const { getLang } = require('../helpers/i18nContent');

router.use(auth);

// GET /learning/review/count?courseId=
router.get('/count', async (req, res) => {
  try {
    const due = await Review.countDue(req.user.userId, req.query.courseId || null);
    res.json({ due });
  } catch (e) {
    console.error('[review/count]', e);
    res.status(500).json({ error: e.message });
  }
});

// GET /learning/review/due?courseId=&limit=
router.get('/due', async (req, res) => {
  try {
    const cards = await Review.getDue(req.user.userId, {
      courseId: req.query.courseId || null,
      limit: req.query.limit,
      lang: getLang(req),
    });
    res.json({ cards, due: cards.length });
  } catch (e) {
    console.error('[review/due]', e);
    res.status(500).json({ error: e.message });
  }
});

// POST /learning/review/:vocabId  { correct: boolean }
router.post('/:vocabId', async (req, res) => {
  try {
    if (typeof req.body?.correct !== 'boolean') {
      return res.status(400).json({ error: 'correct (boolean) required' });
    }
    const out = await Review.answer(req.user.userId, req.params.vocabId, req.body.correct);
    if (!out) return res.status(404).json({ error: 'Word is not in your review queue' });
    res.json(out);
  } catch (e) {
    console.error('[review/answer]', e);
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
