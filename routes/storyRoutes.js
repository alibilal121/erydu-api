const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

router.use(auth, admin);

// List stories for a course
router.get('/course/:courseId', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT s.*, 
        (SELECT COUNT(*) FROM story_lines WHERE story_id = s.id) AS line_count
       FROM stories s WHERE s.course_id = ? ORDER BY s.order_number`,
      [req.params.courseId]
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Get one with lines
router.get('/:id', async (req, res) => {
  try {
    const [sRows] = await db.query('SELECT * FROM stories WHERE id = ?', [req.params.id]);
    if (!sRows.length) return res.status(404).json({ error: 'Not found' });
    const [lines] = await db.query(
      'SELECT * FROM story_lines WHERE story_id = ? ORDER BY order_number',
      [req.params.id]
    );
    res.json({ ...sRows[0], lines });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Create
router.post('/', async (req, res) => {
  try {
    const { id, course_id, unit_id, title, title_ar, description, description_ar, cover_image_url,
            difficulty, xp_reward, order_number, is_published } = req.body;
    if (!id || !course_id || !title) {
      return res.status(400).json({ error: 'id, course_id, title required' });
    }
    if (is_published === true) {
      return res.status(400).json({ error: 'Create as draft, add lines, then publish' });
    }
    await db.query(
      `INSERT INTO stories
       (id, course_id, unit_id, title, title_ar, description, description_ar, cover_image_url, difficulty, xp_reward, order_number, is_published, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [id, course_id, unit_id || null, title, title_ar || null, description || null, description_ar || null,
       cover_image_url || null, difficulty || 1, xp_reward || 30, order_number || 0, 0]
    );
    const [rows] = await db.query('SELECT * FROM stories WHERE id = ?', [id]);
    res.status(201).json(rows[0]);
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'ID exists' });
    res.status(500).json({ error: e.message });
  }
});

// Update
router.put('/:id', async (req, res) => {
  try {
    const allowed = ['title', 'title_ar', 'description', 'description_ar', 'cover_image_url', 'difficulty', 'xp_reward',
                     'order_number', 'is_published', 'unit_id'];
    const updates = [];
    const params = [];
    for (const f of allowed) {
      if (req.body[f] !== undefined) {
        updates.push(`${f} = ?`);
        params.push(req.body[f]);
      }
    }
    if (!updates.length) return res.status(400).json({ error: 'No fields' });
    if (req.body.is_published === true || req.body.is_published === 1) {
      const [[row]] = await db.query(
        'SELECT COUNT(*) AS total FROM story_lines WHERE story_id = ?',
        [req.params.id],
      );
      if (!row || Number(row.total) === 0)
        return res.status(400).json({ error: 'Add at least one story line before publishing' });
    }
    params.push(req.params.id);
    await db.query(`UPDATE stories SET ${updates.join(', ')} WHERE id = ?`, params);
    const [rows] = await db.query('SELECT * FROM stories WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Delete
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM stories WHERE id = ?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Add a story line
router.post('/:storyId/lines', async (req, res) => {
  try {
    const { id, speaker, speaker_image_url, line_text, line_translation, audio_url, order_number } = req.body;
    const lineId = id || `line_${Date.now()}_${Math.round(Math.random() * 1e5)}`;
    await db.query(
      `INSERT INTO story_lines 
       (id, story_id, speaker, speaker_image_url, line_text, line_translation, audio_url, order_number, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [lineId, req.params.storyId, speaker || null, speaker_image_url || null,
       line_text, line_translation || null, audio_url || null, order_number || 1]
    );
    const [rows] = await db.query('SELECT * FROM story_lines WHERE id = ?', [lineId]);
    res.status(201).json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Update a line
router.put('/lines/:lineId', async (req, res) => {
  try {
    const allowed = ['speaker', 'speaker_image_url', 'line_text', 'line_translation', 'audio_url', 'order_number'];
    const updates = [];
    const params = [];
    for (const f of allowed) {
      if (req.body[f] !== undefined) {
        updates.push(`${f} = ?`);
        params.push(req.body[f]);
      }
    }
    if (!updates.length) return res.status(400).json({ error: 'No fields' });
    params.push(req.params.lineId);
    await db.query(`UPDATE story_lines SET ${updates.join(', ')} WHERE id = ?`, params);
    const [rows] = await db.query('SELECT * FROM story_lines WHERE id = ?', [req.params.lineId]);
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Delete a line
router.delete('/lines/:lineId', async (req, res) => {
  try {
    await db.query('DELETE FROM story_lines WHERE id = ?', [req.params.lineId]);
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
