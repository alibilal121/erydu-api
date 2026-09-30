const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { resolveExerciseType } = require('../utils/exerciseTypes');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

// All routes require admin
router.use(auth, admin);

// ═════════════════════════════════════════════════════════════════════
//  CONTENT-OWNERSHIP GATE
//  Admins/developers pass. Teachers must have a matching
//  content_assignments row (or one on an ancestor).
//  Reads (GET) stay open for browsing.
// ═════════════════════════════════════════════════════════════════════
const assignmentSvc = require('../services/assignmentService');

// Match a write request to the content node it touches.
// Returns { type, id } or null (deny).
async function contentGateResolver(req) {
  const p = req.path;      // relative to /admin/learning mount
  const m = req.method;

  // /courses/:id  (update or delete)
  if ((m === 'PUT' || m === 'DELETE') && /^\/courses\/[^\/]+$/.test(p)) {
    return { type: 'course', id: p.split('/')[2] };
  }
  // /units  (create — requires body.course_id)
  if (m === 'POST' && p === '/units') {
    return req.body?.course_id ? { type: 'course', id: req.body.course_id } : null;
  }
  // /units/:id  (update or delete)
  if ((m === 'PUT' || m === 'DELETE') && /^\/units\/[^\/]+$/.test(p)) {
    return { type: 'course_unit', id: p.split('/')[2] };
  }
  // /courses/:courseId/units/reorder
  let match = p.match(/^\/courses\/([^\/]+)\/units\/reorder$/);
  if (m === 'POST' && match) {
    return { type: 'course', id: match[1] };
  }
  // /lessons  (create — requires body.unit_id)
  if (m === 'POST' && p === '/lessons') {
    return req.body?.unit_id ? { type: 'course_unit', id: req.body.unit_id } : null;
  }
  // /lessons/:id  (update or delete)
  if ((m === 'PUT' || m === 'DELETE') && /^\/lessons\/[^\/]+$/.test(p)) {
    return { type: 'course_lesson', id: p.split('/')[2] };
  }
  // /exercises  (create — requires body.lesson_id)
  if (m === 'POST' && p === '/exercises') {
    return req.body?.lesson_id ? { type: 'course_lesson', id: req.body.lesson_id } : null;
  }
  // /exercises/:id  (update or delete — look up lesson_id)
  if ((m === 'PUT' || m === 'DELETE') && /^\/exercises\/[^\/]+$/.test(p)) {
    const exerciseId = p.split('/')[2];
    try {
      const [[r]] = await db.query('SELECT lesson_id FROM exercises WHERE id = ? LIMIT 1', [exerciseId]);
      return r?.lesson_id ? { type: 'course_lesson', id: r.lesson_id } : null;
    } catch { return null; }
  }
  // /lessons/:lessonId/exercises/reorder | bulk
  match = p.match(/^\/lessons\/([^\/]+)\/exercises\/(reorder|bulk)$/);
  if (m === 'POST' && match) {
    return { type: 'course_lesson', id: match[1] };
  }
  // /units/:unitId/lessons/reorder
  match = p.match(/^\/units\/([^\/]+)\/lessons\/reorder$/);
  if (m === 'POST' && match) {
    return { type: 'course_unit', id: match[1] };
  }

  return null;
}

router.use(async (req, res, next) => {
  // Reads pass
  if (req.method === 'GET') return next();

  const role = req.user?.role;
  if (role === 'admin' || role === 'developer') return next();
  if (role !== 'teacher') return res.status(403).json({ error: 'Insufficient role' });

  // Teachers cannot create courses or import them
  if (req.method === 'POST' && req.path === '/courses') {
    return res.status(403).json({ error: 'Only admins can create courses' });
  }
  if (req.method === 'POST' && req.path === '/courses/import') {
    return res.status(403).json({ error: 'Only admins can import courses' });
  }

  let ref;
  try {
    ref = await contentGateResolver(req);
  } catch (e) {
    return res.status(500).json({ error: 'Gate resolver failed: ' + e.message });
  }

  if (!ref || !ref.id) {
    return res.status(403).json({ error: 'Cannot determine content target for this request' });
  }

  try {
    const hit = await assignmentSvc.resolveAccess(req.user.userId, ref.type, String(ref.id));
    if (!hit) {
      return res.status(403).json({
        error: 'You do not have access to this content',
        content_type: ref.type,
        content_id: String(ref.id),
      });
    }
    req.contentAccess = hit;
    next();
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


// ============================================================================
// COURSES
// ============================================================================

// List all courses (including drafts)
router.get('/courses', async (req, res) => {
  try {
    const { search, published } = req.query;
    let query = `
      SELECT c.*, 
        (SELECT COUNT(*) FROM units WHERE course_id = c.id) AS unit_count,
        (SELECT COUNT(*) FROM lessons l 
         JOIN units u ON l.unit_id = u.id 
         WHERE u.course_id = c.id) AS lesson_count
      FROM courses c
      WHERE 1=1`;
    const params = [];
    if (search) {
      query += ' AND (c.name LIKE ? OR c.language LIKE ? OR c.id LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (published === 'true' || published === 'false') {
      query += ' AND c.is_published = ?';
      params.push(published === 'true');
    }
    query += ' ORDER BY c.created_at DESC';

    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get one course
router.get('/courses/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM courses WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Course not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create course
router.post('/courses', async (req, res) => {
  try {
    const { id, language, name, description, icon, level, image_url, audio_url, is_published } = req.body;
    if (!id || !language || !name) {
      return res.status(400).json({ error: 'id, language, and name are required' });
    }
    await db.query(
      `INSERT INTO courses 
       (id, language, name, description, icon, level, image_url, audio_url, is_published, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [id, language, name, description || '', icon || '📚', level || 'Beginner',
       image_url || null, audio_url || null, is_published !== false]
    );
    const [rows] = await db.query('SELECT * FROM courses WHERE id = ?', [id]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Course ID already exists' });
    }
    res.status(500).json({ error: err.message });
  }
});

// Update course
router.put('/courses/:id', async (req, res) => {
  try {
    const { language, name, description, icon, level, image_url, audio_url, is_published } = req.body;
    await db.query(
      `UPDATE courses SET 
       language = COALESCE(?, language),
       name = COALESCE(?, name),
       description = COALESCE(?, description),
       icon = COALESCE(?, icon),
       level = COALESCE(?, level),
       image_url = ?,
       audio_url = ?,
       is_published = COALESCE(?, is_published)
       WHERE id = ?`,
      [language, name, description, icon, level,
       image_url || null, audio_url || null, is_published, req.params.id]
    );
    const [rows] = await db.query('SELECT * FROM courses WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete course (cascades units, lessons, exercises)
router.delete('/courses/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM courses WHERE id = ?', [req.params.id]);
    res.json({ message: 'Course deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// UNITS
// ============================================================================

router.get('/courses/:courseId/units', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT u.*, 
        (SELECT COUNT(*) FROM lessons WHERE unit_id = u.id) AS lesson_count
       FROM units u
       WHERE u.course_id = ?
       ORDER BY u.order_number`,
      [req.params.courseId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/units/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM units WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Unit not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/units', async (req, res) => {
  try {
    const { id, course_id, title, description, order_number, vocab_count } = req.body;
    if (!id || !course_id || !title) {
      return res.status(400).json({ error: 'id, course_id, and title are required' });
    }
    await db.query(
      `INSERT INTO units (id, course_id, title, description, order_number, vocab_count, created_at)
       VALUES (?, ?, ?, ?, ?, ?, NOW())`,
      [id, course_id, title, description || '', order_number || 1, vocab_count || 0]
    );
    const [rows] = await db.query('SELECT * FROM units WHERE id = ?', [id]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Unit ID already exists' });
    }
    res.status(500).json({ error: err.message });
  }
});

router.put('/units/:id', async (req, res) => {
  try {
    const { title, description, order_number, vocab_count } = req.body;
    await db.query(
      `UPDATE units SET
       title = COALESCE(?, title),
       description = COALESCE(?, description),
       order_number = COALESCE(?, order_number),
       vocab_count = COALESCE(?, vocab_count)
       WHERE id = ?`,
      [title, description, order_number, vocab_count, req.params.id]
    );
    const [rows] = await db.query('SELECT * FROM units WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/units/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM units WHERE id = ?', [req.params.id]);
    res.json({ message: 'Unit deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Reorder units
router.post('/courses/:courseId/units/reorder', async (req, res) => {
  try {
    const { order } = req.body; // array of unit ids
    if (!Array.isArray(order)) return res.status(400).json({ error: 'order must be an array' });
    for (let i = 0; i < order.length; i++) {
      await db.query(
        'UPDATE units SET order_number = ? WHERE id = ? AND course_id = ?',
        [i + 1, order[i], req.params.courseId]
      );
    }
    res.json({ message: 'Reordered' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// LESSONS
// ============================================================================

router.get('/units/:unitId/lessons', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT l.*, 
        (SELECT COUNT(*) FROM exercises WHERE lesson_id = l.id) AS exercise_count
       FROM lessons l
       WHERE l.unit_id = ?
       ORDER BY l.order_number`,
      [req.params.unitId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/lessons/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM lessons WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Lesson not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/lessons', async (req, res) => {
  try {
    const { id, unit_id, title, description, order_number, type, xp_reward, estimated_time } = req.body;
    if (!id || !unit_id || !title) {
      return res.status(400).json({ error: 'id, unit_id, and title are required' });
    }
    await db.query(
      `INSERT INTO lessons 
       (id, unit_id, title, description, order_number, type, xp_reward, estimated_time, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [id, unit_id, title, description || '', order_number || 1,
       type || 'regular', xp_reward || 10, estimated_time || 5]
    );
    const [rows] = await db.query('SELECT * FROM lessons WHERE id = ?', [id]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Lesson ID already exists' });
    }
    res.status(500).json({ error: err.message });
  }
});

router.put('/lessons/:id', async (req, res) => {
  try {
    const {
      title, description, order_number, type, xp_reward, estimated_time,
      video_url,
    } = req.body;

    // Allow clearing video_url with explicit null
    const videoUrlValue = video_url === undefined ? null : video_url;
    const updateVideo = video_url !== undefined;

    if (updateVideo) {
      await db.query(
        `UPDATE lessons SET
         title = COALESCE(?, title),
         description = COALESCE(?, description),
         order_number = COALESCE(?, order_number),
         type = COALESCE(?, type),
         xp_reward = COALESCE(?, xp_reward),
         estimated_time = COALESCE(?, estimated_time),
         video_url = ?
         WHERE id = ?`,
        [title, description, order_number, type, xp_reward, estimated_time, videoUrlValue, req.params.id]
      );
    } else {
      await db.query(
        `UPDATE lessons SET
         title = COALESCE(?, title),
         description = COALESCE(?, description),
         order_number = COALESCE(?, order_number),
         type = COALESCE(?, type),
         xp_reward = COALESCE(?, xp_reward),
         estimated_time = COALESCE(?, estimated_time)
         WHERE id = ?`,
        [title, description, order_number, type, xp_reward, estimated_time, req.params.id]
      );
    }

    const [rows] = await db.query('SELECT * FROM lessons WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/lessons/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM lessons WHERE id = ?', [req.params.id]);
    res.json({ message: 'Lesson deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// EXERCISES
// ============================================================================

router.get('/lessons/:lessonId/exercises', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT * FROM exercises WHERE lesson_id = ? ORDER BY difficulty, id`,
      [req.params.lessonId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/exercises/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM exercises WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Exercise not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/exercises', async (req, res) => {
  try {
    const {
      id, lesson_id, type, question, options, correct_answer,
      audio_url, video_url, image_url, hint, difficulty, xp_reward, metadata,
    } = req.body;

    if (!id || !lesson_id || !type || !question || !correct_answer) {
      return res.status(400).json({ error: 'id, lesson_id, type, question, correct_answer are required' });
    }

    const exType = resolveExerciseType(type);
    if (!exType) return res.status(400).json({ error: `Unknown exercise type "${type}"` });

    const optionsJson = options != null ? JSON.stringify(options) : null;
    const metadataJson = metadata != null ? JSON.stringify(metadata) : null;

    await db.query(
      `INSERT INTO exercises 
       (id, lesson_id, type, question, options, correct_answer,
        audio_url, video_url, image_url, hint, difficulty, xp_reward, metadata, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [id, lesson_id, exType, question, optionsJson, correct_answer,
       audio_url || null, video_url || null, image_url || null,
       hint || null, difficulty || 1, xp_reward || 5, metadataJson]
    );

    const [rows] = await db.query('SELECT * FROM exercises WHERE id = ?', [id]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Exercise ID already exists' });
    }
    res.status(500).json({ error: err.message });
  }
});

router.put('/exercises/:id', async (req, res) => {
  try {
    const {
      type, question, options, correct_answer,
      audio_url, video_url, image_url, hint, difficulty, xp_reward, metadata,
    } = req.body;

    let exType = null;
    if (type != null) {
      exType = resolveExerciseType(type);
      if (!exType) return res.status(400).json({ error: `Unknown exercise type "${type}"` });
    }

    const optionsJson = options != null ? JSON.stringify(options) : null;
    const metadataJson = metadata != null ? JSON.stringify(metadata) : null;

    await db.query(
      `UPDATE exercises SET
       type = COALESCE(?, type),
       question = COALESCE(?, question),
       options = ?,
       correct_answer = COALESCE(?, correct_answer),
       audio_url = ?,
       video_url = ?,
       image_url = ?,
       hint = ?,
       difficulty = COALESCE(?, difficulty),
       xp_reward = COALESCE(?, xp_reward),
       metadata = ?
       WHERE id = ?`,
      [exType, question, optionsJson, correct_answer,
       audio_url || null, video_url || null, image_url || null,
       hint || null, difficulty, xp_reward, metadataJson, req.params.id]
    );

    const [rows] = await db.query('SELECT * FROM exercises WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/exercises/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM exercises WHERE id = ?', [req.params.id]);
    res.json({ message: 'Exercise deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// STATS (for dashboard overview)
// ============================================================================

router.get('/stats', async (req, res) => {
  try {
    const [[{ courses }]] = await db.query('SELECT COUNT(*) AS courses FROM courses');
    const [[{ units }]] = await db.query('SELECT COUNT(*) AS units FROM units');
    const [[{ lessons }]] = await db.query('SELECT COUNT(*) AS lessons FROM lessons');
    const [[{ exercises }]] = await db.query('SELECT COUNT(*) AS exercises FROM exercises');
    const [[{ media }]] = await db.query('SELECT COUNT(*) AS media FROM media');
    res.json({ courses, units, lessons, exercises, media });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



// ═══════════════════════════════════════════════════════════
//  EXERCISE REORDER — for the language studio canvas
// ═══════════════════════════════════════════════════════════
router.post('/lessons/:lessonId/exercises/reorder', async (req, res) => {
  const { order } = req.body || {};
  if (!Array.isArray(order)) {
    return res.status(400).json({ error: 'order must be an array of exercise IDs' });
  }
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    for (let i = 0; i < order.length; i++) {
      await conn.query(
        'UPDATE exercises SET order_number = ? WHERE id = ? AND lesson_id = ?',
        [i, order[i], req.params.lessonId]
      );
    }
    await conn.commit();
    res.json({ ok: true, count: order.length });
  } catch (e) {
    await conn.rollback();
    res.status(500).json({ error: e.message });
  } finally {
    conn.release();
  }
});

// ═══════════════════════════════════════════════════════════
//  EXERCISE BULK SAVE — studio saves all changes in one call
// ═══════════════════════════════════════════════════════════
router.post('/lessons/:lessonId/exercises/bulk', async (req, res) => {
  const { exercises } = req.body || {};
  if (!Array.isArray(exercises)) {
    return res.status(400).json({ error: 'exercises must be an array' });
  }
  for (let i = 0; i < exercises.length; i++) {
    const resolved = resolveExerciseType(exercises[i] && exercises[i].type);
    if (!resolved) {
      return res.status(400).json({ error: `Exercise ${i + 1}: unknown type "${exercises[i] && exercises[i].type}"` });
    }
    exercises[i].type = resolved;
  }
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    let created = 0, updated = 0;
    for (let i = 0; i < exercises.length; i++) {
      const e = exercises[i];
      const payload = [
        e.type,
        e.question,
        e.options ? (typeof e.options === 'string' ? e.options : JSON.stringify(e.options)) : null,
        e.correct_answer,
        e.audio_url || null,
        e.video_url || null,
        e.metadata ? (typeof e.metadata === 'string' ? e.metadata : JSON.stringify(e.metadata)) : null,
        e.image_url || null,
        e.hint || null,
        e.difficulty ?? 1,
        e.xp_reward ?? 5,
        i,
        req.params.lessonId,
      ];
      // Existing → update; new (id starts with 'tmp-') → insert
      if (e.id && !String(e.id).startsWith('tmp-')) {
        await conn.query(
          `UPDATE exercises SET
             type = ?, question = ?, options = ?, correct_answer = ?,
             audio_url = ?, video_url = ?, metadata = ?, image_url = ?,
             hint = ?, difficulty = ?, xp_reward = ?, order_number = ?
           WHERE id = ? AND lesson_id = ?`,
          [payload[0], payload[1], payload[2], payload[3], payload[4], payload[5],
           payload[6], payload[7], payload[8], payload[9], payload[10], payload[11],
           e.id, req.params.lessonId]
        );
        updated++;
      } else {
        const newId = e.id && !String(e.id).startsWith('tmp-')
          ? e.id
          : `${req.params.lessonId}_ex_${Date.now()}_${i}`;
        await conn.query(
          `INSERT INTO exercises
             (id, lesson_id, type, question, options, correct_answer,
              audio_url, video_url, metadata, image_url, hint,
              difficulty, xp_reward, order_number)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [newId, req.params.lessonId, payload[0], payload[1], payload[2], payload[3],
           payload[4], payload[5], payload[6], payload[7], payload[8], payload[9],
           payload[10], i]
        );
        created++;
      }
    }
    // Delete any exercises that were removed from the canvas
    const keptIds = exercises.filter(e => e.id && !String(e.id).startsWith('tmp-')).map(e => e.id);
    if (keptIds.length > 0) {
      const placeholders = keptIds.map(() => '?').join(',');
      await conn.query(
        `DELETE FROM exercises WHERE lesson_id = ? AND id NOT IN (${placeholders})`,
        [req.params.lessonId, ...keptIds]
      );
    } else {
      await conn.query('DELETE FROM exercises WHERE lesson_id = ?', [req.params.lessonId]);
    }
    await conn.commit();
    res.json({ ok: true, created, updated });
  } catch (e) {
    await conn.rollback();
    res.status(500).json({ error: e.message });
  } finally {
    conn.release();
  }
});

module.exports = router;

// ============================================================================
// REORDER LESSONS
// ============================================================================
router.post('/units/:unitId/lessons/reorder', async (req, res) => {
  try {
    const { order } = req.body;
    if (!Array.isArray(order)) return res.status(400).json({ error: 'order must be array' });
    for (let i = 0; i < order.length; i++) {
      await db.query(
        'UPDATE lessons SET order_number = ? WHERE id = ? AND unit_id = ?',
        [i + 1, order[i], req.params.unitId]
      );
    }
    res.json({ message: 'Reordered' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// REORDER LESSONS
// ============================================================================
router.post('/units/:unitId/lessons/reorder', async (req, res) => {
  try {
    const { order } = req.body;
    if (!Array.isArray(order)) return res.status(400).json({ error: 'order must be array' });
    for (let i = 0; i < order.length; i++) {
      await db.query(
        'UPDATE lessons SET order_number = ? WHERE id = ? AND unit_id = ?',
        [i + 1, order[i], req.params.unitId]
      );
    }
    res.json({ message: 'Reordered' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// REORDER LESSONS
// ============================================================================
router.post('/units/:unitId/lessons/reorder', async (req, res) => {
  try {
    const { order } = req.body;
    if (!Array.isArray(order)) return res.status(400).json({ error: 'order must be array' });
    for (let i = 0; i < order.length; i++) {
      await db.query(
        'UPDATE lessons SET order_number = ? WHERE id = ? AND unit_id = ?',
        [i + 1, order[i], req.params.unitId]
      );
    }
    res.json({ message: 'Reordered' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════
//  COURSE EXPORT — returns full JSON tree
// ═══════════════════════════════════════════════════════
router.get('/courses/:courseId/export', async (req, res) => {
  try {
    const courseId = req.params.courseId;

    // Course
    const [courses] = await db.query('SELECT * FROM courses WHERE id = ?', [courseId]);
    if (courses.length === 0) return res.status(404).json({ error: 'Course not found' });
    const course = courses[0];

    // Units
    const [units] = await db.query(
      'SELECT * FROM units WHERE course_id = ? ORDER BY order_number',
      [courseId]
    );

    // For each unit, get lessons + exercises
    const fullUnits = [];
    for (const u of units) {
      const [lessons] = await db.query(
        'SELECT * FROM lessons WHERE unit_id = ? ORDER BY order_number',
        [u.id]
      );

      const fullLessons = [];
      for (const l of lessons) {
        const [exercises] = await db.query(
          'SELECT * FROM exercises WHERE lesson_id = ? ORDER BY created_at',
          [l.id]
        );
        fullLessons.push({ ...l, exercises });
      }

      fullUnits.push({ ...u, lessons: fullLessons });
    }

    res.json({
      version: 1,
      exported_at: new Date().toISOString(),
      course: {
        ...course,
        units: fullUnits,
      },
    });
  } catch (err) {
    console.error('export:', err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════
//  COURSE IMPORT — accepts full JSON tree, creates everything
// ═══════════════════════════════════════════════════════
router.post('/courses/import', async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const payload = req.body;
    if (!payload?.course) return res.status(400).json({ error: 'Missing course data' });

    const c = payload.course;
    const newCourseId = c.id || `course_${Date.now()}`;

    // Check duplicate
    const [existing] = await conn.query('SELECT id FROM courses WHERE id = ?', [newCourseId]);
    if (existing.length > 0) {
      await conn.rollback();
      return res.status(409).json({ error: `Course ID '${newCourseId}' already exists` });
    }

    // Insert course
    await conn.query(
      `INSERT INTO courses (id, name, description, language, level, icon, is_published, is_free, price, currency, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        newCourseId,
        c.name || 'Untitled',
        c.description || null,
        c.language || 'Unknown',
        c.level || 'Beginner',
        c.icon || '📘',
        c.is_published ? 1 : 0,
        c.is_free !== false ? 1 : 0,
        c.price || 0,
        c.currency || 'USD',
      ]
    );

    let unitCount = 0;
    let lessonCount = 0;
    let exerciseCount = 0;

    // Insert units
    for (const u of c.units || []) {
      const newUnitId = u.id || `unit_${Date.now()}_${unitCount}`;
      await conn.query(
        `INSERT INTO units (id, course_id, title, description, order_number, vocab_count, created_at)
         VALUES (?, ?, ?, ?, ?, ?, NOW())`,
        [
          newUnitId,
          newCourseId,
          u.title || `Unit ${unitCount + 1}`,
          u.description || null,
          u.order_number || unitCount + 1,
          u.vocab_count || 0,
        ]
      );
      unitCount++;

      // Insert lessons
      for (const l of u.lessons || []) {
        const newLessonId = l.id || `lesson_${Date.now()}_${lessonCount}`;
        await conn.query(
          `INSERT INTO lessons (id, unit_id, title, description, order_number, type, xp_reward, estimated_time, legendary_xp, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
          [
            newLessonId,
            newUnitId,
            l.title || `Lesson ${lessonCount + 1}`,
            l.description || null,
            l.order_number || lessonCount + 1,
            l.type || 'regular',
            l.xp_reward || 10,
            l.estimated_time || 5,
            l.legendary_xp || 40,
          ]
        );
        lessonCount++;

        // Insert exercises
        for (const e of l.exercises || []) {
          const newExId = e.id || `ex_${Date.now()}_${Math.round(Math.random() * 1e6)}`;
          await conn.query(
            `INSERT INTO exercises (id, lesson_id, type, question, options, correct_answer, audio_url, video_url, image_url, metadata, hint, difficulty, xp_reward, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
            [
              newExId,
              newLessonId,
              e.type || 'multiple-choice',
              e.question || '',
              typeof e.options === 'string' ? e.options : JSON.stringify(e.options || []),
              e.correct_answer || '',
              e.audio_url || null,
              e.video_url || null,
              e.image_url || null,
              e.metadata ? (typeof e.metadata === 'string' ? e.metadata : JSON.stringify(e.metadata)) : null,
              e.hint || null,
              e.difficulty || 1,
              e.xp_reward || 5,
            ]
          );
          exerciseCount++;
        }
      }
    }

    await conn.commit();
    res.json({
      success: true,
      course_id: newCourseId,
      units: unitCount,
      lessons: lessonCount,
      exercises: exerciseCount,
    });
  } catch (err) {
    await conn.rollback();
    console.error('import:', err);
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});
