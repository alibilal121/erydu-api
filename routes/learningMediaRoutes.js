/**
 * Enhanced learning endpoints with full media support.
 */
const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const {getLang, pickLang} = require('../helpers/i18nContent');

// ── Helper: normalize an exercise row for the app ──
function normalizeExercise(row) {
  let options = row.options;
  if (typeof options === 'string') {
    try { options = JSON.parse(options); } catch { options = []; }
  }
  return {
    id: row.id,
    lessonId: row.lesson_id,
    type: row.type,
    question: row.question,
    options: options || [],
    correctAnswer: row.correct_answer,
    audioUrl: row.audio_url || null,
    imageUrl: row.image_url || null,
    hint: row.hint || null,
    difficulty: row.difficulty || 1,
    xpReward: row.xp_reward || 5,
  };
}

// ── GET exercises for a lesson (with media) ──
router.get('/lessons/:lessonId/exercises', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT * FROM exercises WHERE lesson_id = ? ORDER BY difficulty ASC`,
      [req.params.lessonId]
    );
    res.json(rows.map(normalizeExercise));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── GET one exercise ──
router.get('/exercises/:id', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM exercises WHERE id = ?',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(normalizeExercise(rows[0]));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── STORIES: list for a course ──
router.get('/courses/:courseId/stories', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT id, course_id, unit_id, title, description,
              cover_image_url, image_url, difficulty, xp_reward,
              order_number, is_published, created_at
       FROM stories
       WHERE course_id = ? AND is_published = 1
       ORDER BY order_number ASC, id ASC`,
      [req.params.courseId]
    );
    res.json(rows.map(s => ({
      id: s.id,
      courseId: s.course_id,
      unitId: s.unit_id,
      title: s.title,
      description: s.description || '',
      imageUrl: s.cover_image_url || s.image_url || null,
      difficulty: s.difficulty || 1,
      xpReward: s.xp_reward || 30,
      orderNumber: s.order_number || 0,
    })));
  } catch (e) {
    console.error('stories error:', e);
    res.json([]);
  }
});

// ── STORY: full detail with lines ──
router.get('/stories/:id', auth, async (req, res) => {
  try {
    const [storyRows] = await db.query(
      'SELECT * FROM stories WHERE id = ?',
      [req.params.id]
    );
    if (storyRows.length === 0) {
      return res.status(404).json({ error: 'Story not found' });
    }
    const story = storyRows[0];

    let lines = [];
    try {
      const [lineRows] = await db.query(
        'SELECT * FROM story_lines WHERE story_id = ? ORDER BY order_number ASC',
        [req.params.id]
      );
      lines = lineRows.map(l => ({
        id: l.id,
        speaker: l.speaker || null,
        speakerImageUrl: l.speaker_image_url || null,
        text: l.line_text || l.text || '',
        translation: l.line_translation || l.translation || null,
        audioUrl: l.audio_url || null,
        imageUrl: l.image_url || null,
        orderNumber: l.order_number || 0,
      }));
    } catch (e) {
      lines = [];
    }

    res.json({
      id: story.id,
      courseId: story.course_id || null,
      unitId: story.unit_id || null,
      title: story.title,
      description: story.description || '',
      imageUrl: story.cover_image_url || story.image_url || null,
      audioUrl: story.audio_url || null,
      difficulty: story.difficulty || 1,
      xpReward: story.xp_reward || 30,
      orderNumber: story.order_number || 0,
      lines,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── VOCABULARY: list for a course ──
router.get('/courses/:courseId/vocabulary', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT * FROM vocabulary
       WHERE course_id = ?
       ORDER BY order_number ASC, id ASC`,
      [req.params.courseId]
    );
    res.json(rows.map(v => ({
      id: v.id,
      courseId: v.course_id,
      word: v.word,
      translation: pickLang(v, 'translation', getLang(req)),
      pronunciation: v.pronunciation || null,
      partOfSpeech: v.part_of_speech || null,
      gender: v.gender || null,
      exampleSentence: v.example_sentence || null,
      exampleTranslation: pickLang(v, 'example_translation', getLang(req)) || null,
      audioUrl: v.audio_url || null,
      imageUrl: v.image_url || null,
      tags: (() => {
        if (!v.tags) return [];
        try { return JSON.parse(v.tags); } catch { return []; }
      })(),
      orderNumber: v.order_number || 0,
    })));
  } catch (e) {
    console.error('vocab error:', e);
    res.status(500).json({ error: e.message });
  }
});

// ── VOCABULARY: filtered list for a course (with tag filter) ──
router.get('/courses/:courseId/vocabulary/search', auth, async (req, res) => {
  try {
    const { q, tag } = req.query;
    let sql = 'SELECT * FROM vocabulary WHERE course_id = ?';
    const params = [req.params.courseId];

    if (q) {
      sql += ' AND (word LIKE ? OR translation LIKE ?)';
      params.push(`%${q}%`, `%${q}%`);
    }
    if (tag) {
      sql += ' AND tags LIKE ?';
      params.push(`%${tag}%`);
    }

    sql += ' ORDER BY order_number ASC, id ASC LIMIT 500';

    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
