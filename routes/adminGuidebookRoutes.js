const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

router.use(auth, admin);

// ── List all guidebooks ───────────────────────────
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT g.*, u.title AS unit_title, u.course_id, c.name AS course_name
       FROM guidebooks g
       JOIN units u ON u.id = g.unit_id
       LEFT JOIN courses c ON c.id = u.course_id
       ORDER BY u.course_id ASC, u.order_number ASC`
    );
    res.json(rows.map(g => ({
      id: g.id,
      unitId: g.unit_id,
      unitTitle: g.unit_title,
      courseId: g.course_id,
      courseName: g.course_name,
      title: g.title,
      grammarNotes: g.grammar_notes || '',
      keyPhrases: g.key_phrases || '',
      tips: g.tips || '',
      createdAt: g.created_at,
    })));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Get one ────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT g.*, u.title AS unit_title
       FROM guidebooks g
       JOIN units u ON u.id = g.unit_id
       WHERE g.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Not found' });
    const g = rows[0];
    res.json({
      id: g.id,
      unitId: g.unit_id,
      unitTitle: g.unit_title,
      title: g.title,
      grammarNotes: g.grammar_notes || '',
      keyPhrases: g.key_phrases || '',
      tips: g.tips || '',
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Create ─────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { id, unitId, title, grammarNotes, keyPhrases, tips } = req.body;
    if (!id || !unitId || !title) {
      return res.status(400).json({ error: 'id, unitId, title required' });
    }
    await db.query(
      `INSERT INTO guidebooks (id, unit_id, title, grammar_notes, key_phrases, tips)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, unitId, title, grammarNotes || '', keyPhrases || '', tips || '']
    );
    res.status(201).json({ success: true, id });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'ID already exists' });
    }
    res.status(500).json({ error: e.message });
  }
});

// ── Update ─────────────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const { title, grammarNotes, keyPhrases, tips } = req.body;
    await db.query(
      `UPDATE guidebooks
       SET title = COALESCE(?, title),
           grammar_notes = COALESCE(?, grammar_notes),
           key_phrases = COALESCE(?, key_phrases),
           tips = COALESCE(?, tips)
       WHERE id = ?`,
      [title, grammarNotes, keyPhrases, tips, req.params.id]
    );
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Delete ─────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM guidebooks WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Units without guidebooks (helper for create form) ──
router.get('/units/available', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT u.id, u.title, u.course_id, c.name AS course_name
       FROM units u
       LEFT JOIN courses c ON c.id = u.course_id
       LEFT JOIN guidebooks g ON g.unit_id = u.id
       WHERE g.id IS NULL
       ORDER BY u.course_id ASC, u.order_number ASC`
    );
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
