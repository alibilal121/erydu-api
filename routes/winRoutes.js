const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');

// GET all wins for the authenticated user
router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM wins WHERE user_id = ? ORDER BY date DESC',
      [req.user.userId]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// POST create a new win
router.post('/', auth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'Win text is required' });
    const id = 'win_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
    const date = new Date().toISOString().split('T')[0];
    await db.query(
      `INSERT INTO wins (id, user_id, text, date)
       VALUES (?, ?, ?, ?)`,
      [id, req.user.userId, text, date]
    );
    res.status(201).json({ id, text, date, done: false });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// PUT toggle win done
router.put('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { done } = req.body;
    await db.query('UPDATE wins SET done = ? WHERE id = ? AND user_id = ?', [done, id, req.user.userId]);
    res.json({ message: 'Win updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// DELETE a win
router.delete('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM wins WHERE id = ? AND user_id = ?', [id, req.user.userId]);
    res.json({ message: 'Win deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
