const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');

// GET all tasks for the authenticated user
router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM tasks WHERE user_id = ? ORDER BY done ASC, added_date DESC',
      [req.user.userId]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// POST create a new task
router.post('/', auth, async (req, res) => {
  try {
    const { text, priority } = req.body;
    if (!text) return res.status(400).json({ error: 'Task text is required' });
    const id = 'task_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
    await db.query(
      `INSERT INTO tasks (id, user_id, text, priority, added_date)
       VALUES (?, ?, ?, ?, NOW())`,
      [id, req.user.userId, text, priority || 'med']
    );
    res.status(201).json({ id, text, priority: priority || 'med', done: false });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// PUT update a task (toggle done, update text, etc.)
router.put('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { text, priority, done, carryCount } = req.body;
    let query = 'UPDATE tasks SET ';
    const params = [];
    if (text !== undefined) {
      query += 'text = ?, ';
      params.push(text);
    }
    if (priority !== undefined) {
      query += 'priority = ?, ';
      params.push(priority);
    }
    if (done !== undefined) {
      query += 'done = ?, done_date = ?, ';
      params.push(done, done ? new Date() : null);
    }
    if (carryCount !== undefined) {
      query += 'carry_count = ?, ';
      params.push(carryCount);
    }
    query = query.slice(0, -2) + ' WHERE id = ? AND user_id = ?';
    params.push(id, req.user.userId);
    await db.query(query, params);
    res.json({ message: 'Task updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// DELETE a task
router.delete('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM tasks WHERE id = ? AND user_id = ?', [id, req.user.userId]);
    res.json({ message: 'Task deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
