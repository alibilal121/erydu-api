const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

router.use(auth, admin);

// List questions with filters
router.get('/', async (req, res) => {
  try {
    const { language, topic, type, search, limit = 50, offset = 0 } = req.query;
    let q = 'SELECT * FROM question_bank WHERE 1=1';
    const params = [];
    if (language) { q += ' AND language = ?'; params.push(language); }
    if (topic) { q += ' AND topic = ?'; params.push(topic); }
    if (type) { q += ' AND question_type = ?'; params.push(type); }
    if (search) {
      q += ' AND (question LIKE ? OR correct_answer LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    q += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));
    const [rows] = await db.query(q, params);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Get one
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM question_bank WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Create
router.post('/', async (req, res) => {
  try {
    const { id, question_type, question, options, correct_answer, hint,
            difficulty, xp_reward, language, topic, image_url, audio_url, video_url, tags } = req.body;
    if (!id || !question_type || !question || !correct_answer) {
      return res.status(400).json({ error: 'id, question_type, question, correct_answer required' });
    }
    await db.query(
      `INSERT INTO question_bank 
       (id, question_type, question, options, correct_answer, hint, difficulty, xp_reward,
        language, topic, image_url, audio_url, video_url, tags, created_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [id, question_type, question, options ? JSON.stringify(options) : null, correct_answer,
       hint || null, difficulty || 1, xp_reward || 5, language || null, topic || null,
       image_url || null, audio_url || null, video_url || null,
       tags ? JSON.stringify(tags) : null, req.user.userId]
    );
    const [rows] = await db.query('SELECT * FROM question_bank WHERE id = ?', [id]);
    res.status(201).json(rows[0]);
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'ID already exists' });
    res.status(500).json({ error: e.message });
  }
});

// Replace all questions for a lesson + game type (admin bulk entry)
// POST body: { lesson_id, game_type: 'catcher'|'snake'|'cannon', questions: [...] }
//   - catcher / snake questions: { text, ok }
//   - cannon questions:          { q, correct, wrong: [] }
router.post('/for-lesson', async (req, res) => {
  try {
    const { lesson_id, game_type, questions } = req.body || {};
    if (!lesson_id || !game_type || !Array.isArray(questions)) {
      return res.status(400).json({ error: 'lesson_id, game_type, questions[] required' });
    }
    const map = { catcher: 'true-false', snake: 'true-false', cannon: 'multiple-choice' };
    const qType = map[game_type];
    if (!qType) return res.status(400).json({ error: 'game_type must be catcher|snake|cannon' });

    // Clean replace for this lesson+type
    await db.query('DELETE FROM question_bank WHERE topic = ? AND question_type = ?', [lesson_id, qType]);

    const created = [];
    for (const q of questions) {
      const id = 'qb-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
      let questionText, options, correctAnswer;
      if (game_type === 'cannon') {
        questionText = String((q && q.q) || '').trim();
        const wrong = Array.isArray(q && q.wrong) ? q.wrong.map(String) : [];
        correctAnswer = String((q && q.correct) || '').trim();
        options = JSON.stringify([correctAnswer, ...wrong]);
        if (!questionText || !correctAnswer || !wrong.length) continue;
      } else {
        questionText = String((q && q.text) || '').trim();
        correctAnswer = q && q.ok ? 'true' : 'false';
        options = null;
        if (!questionText) continue;
      }
      await db.query(
        `INSERT INTO question_bank
           (id, question_type, question, options, correct_answer, topic, created_by, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
        [id, qType, questionText, options, correctAnswer, lesson_id, req.user.userId]
      );
      created.push(id);
    }

    res.status(201).json({ ok: true, created: created.length, game_type, lesson_id });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Update
router.put('/:id', async (req, res) => {
  try {
    const fields = ['question_type', 'question', 'options', 'correct_answer', 'hint',
                    'difficulty', 'xp_reward', 'language', 'topic', 'image_url',
                    'audio_url', 'video_url', 'tags'];
    const updates = [];
    const params = [];
    for (const f of fields) {
      if (req.body[f] !== undefined) {
        updates.push(`${f} = ?`);
        params.push(f === 'options' || f === 'tags' ? JSON.stringify(req.body[f]) : req.body[f]);
      }
    }
    if (updates.length === 0) return res.status(400).json({ error: 'No fields to update' });
    params.push(req.params.id);
    await db.query(`UPDATE question_bank SET ${updates.join(', ')} WHERE id = ?`, params);
    const [rows] = await db.query('SELECT * FROM question_bank WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Delete
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM question_bank WHERE id = ?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Import question from bank to a lesson
router.post('/:id/attach', async (req, res) => {
  try {
    const { lesson_id, new_exercise_id } = req.body;
    if (!lesson_id) return res.status(400).json({ error: 'lesson_id required' });

    const [qRows] = await db.query('SELECT * FROM question_bank WHERE id = ?', [req.params.id]);
    if (!qRows.length) return res.status(404).json({ error: 'Question not found' });
    const q = qRows[0];

    const exId = new_exercise_id || `ex_${Date.now()}_${Math.round(Math.random() * 1e5)}`;
    await db.query(
      `INSERT INTO exercises 
       (id, lesson_id, type, question, options, correct_answer, hint, difficulty, xp_reward,
        image_url, audio_url, video_url, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [exId, lesson_id, q.question_type, q.question, q.options, q.correct_answer,
       q.hint, q.difficulty, q.xp_reward, q.image_url, q.audio_url, q.video_url]
    );

    await db.query('UPDATE question_bank SET usage_count = usage_count + 1 WHERE id = ?', [req.params.id]);

    res.json({ message: 'Added to lesson', exercise_id: exId });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
