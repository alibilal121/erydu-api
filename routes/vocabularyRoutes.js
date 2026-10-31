const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

router.use(auth, admin);

// List words for a course
router.get('/course/:courseId', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM vocabulary WHERE course_id = ? ORDER BY order_number',
      [req.params.courseId]
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Create
router.post('/', async (req, res) => {
  try {
    const { id, course_id, word, translation, translation_ar, example_translation_ar, pronunciation, part_of_speech,
            gender, example_sentence, example_translation, image_url, audio_url, tags, order_number } = req.body;
    if (!id || !course_id || !word || !translation) {
      return res.status(400).json({ error: 'id, course_id, word, translation required' });
    }
    await db.query(
      `INSERT INTO vocabulary 
       (id, course_id, word, translation, translation_ar, example_translation_ar, pronunciation, part_of_speech, gender,
        example_sentence, example_translation, image_url, audio_url, tags, order_number, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [id, course_id, word, translation, translation_ar || null, example_translation_ar || null, pronunciation || null, part_of_speech || null,
       gender || null, example_sentence || null, example_translation || null,
       image_url || null, audio_url || null, tags ? JSON.stringify(tags) : null, order_number || 0]
    );
    const [rows] = await db.query('SELECT * FROM vocabulary WHERE id = ?', [id]);
    res.status(201).json(rows[0]);
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'ID exists' });
    res.status(500).json({ error: e.message });
  }
});

// Update
router.put('/:id', async (req, res) => {
  try {
    const allowed = ['word', 'translation', 'translation_ar', 'example_translation_ar', 'pronunciation', 'part_of_speech', 'gender',
                     'example_sentence', 'example_translation', 'image_url', 'audio_url',
                     'tags', 'order_number'];
    const updates = [];
    const params = [];
    for (const f of allowed) {
      if (req.body[f] !== undefined) {
        updates.push(`${f} = ?`);
        params.push(f === 'tags' ? JSON.stringify(req.body[f]) : req.body[f]);
      }
    }
    if (!updates.length) return res.status(400).json({ error: 'No fields' });
    params.push(req.params.id);
    await db.query(`UPDATE vocabulary SET ${updates.join(', ')} WHERE id = ?`, params);
    const [rows] = await db.query('SELECT * FROM vocabulary WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Delete
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM vocabulary WHERE id = ?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Bulk import — array of { word, translation, ... }
router.post('/bulk/:courseId', async (req, res) => {
  try {
    const { words } = req.body;
    if (!Array.isArray(words)) return res.status(400).json({ error: 'words array required' });
    let inserted = 0;
    for (const w of words) {
      if (!w.word || !w.translation) continue;
      const id = w.id || `voc_${Date.now()}_${Math.round(Math.random() * 1e5)}`;
      try {
        await db.query(
          `INSERT INTO vocabulary 
           (id, course_id, word, translation, pronunciation, part_of_speech, example_sentence, order_number)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [id, req.params.courseId, w.word, w.translation, w.pronunciation || null,
           w.part_of_speech || null, w.example_sentence || null, w.order_number || 0]
        );
        inserted++;
      } catch (err) { /* skip duplicates */ }
    }
    res.json({ inserted, total: words.length });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
