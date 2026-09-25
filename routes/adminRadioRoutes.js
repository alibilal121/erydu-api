const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

router.use(auth, admin);

// ── List episodes ──────────────────────────────────
router.get('/episodes', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT re.*, c.name AS course_name,
              (SELECT COUNT(*) FROM radio_lines WHERE episode_id = re.id) AS line_count
       FROM radio_episodes re
       LEFT JOIN courses c ON c.id = re.course_id
       ORDER BY re.course_id ASC, re.order_number ASC`
    );
    res.json(rows.map(r => ({
      id: r.id,
      courseId: r.course_id,
      courseName: r.course_name,
      unitId: r.unit_id,
      title: r.title,
      description: r.description || '',
      coverImageUrl: r.cover_image_url,
      durationSeconds: r.duration_seconds || 0,
      difficulty: r.difficulty || 1,
      xpReward: r.xp_reward || 25,
      orderNumber: r.order_number || 0,
      isPublished: r.is_published === 1 || r.is_published === true,
      lineCount: r.line_count || 0,
      createdAt: r.created_at,
    })));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Get episode with lines ─────────────────────────
router.get('/episodes/:id', async (req, res) => {
  try {
    const [eps] = await db.query(
      'SELECT * FROM radio_episodes WHERE id = ?',
      [req.params.id]
    );
    if (eps.length === 0) return res.status(404).json({ error: 'Not found' });
    const ep = eps[0];

    const [lines] = await db.query(
      'SELECT * FROM radio_lines WHERE episode_id = ? ORDER BY order_number ASC',
      [req.params.id]
    );

    res.json({
      id: ep.id,
      courseId: ep.course_id,
      unitId: ep.unit_id,
      title: ep.title,
      description: ep.description || '',
      coverImageUrl: ep.cover_image_url,
      durationSeconds: ep.duration_seconds || 0,
      difficulty: ep.difficulty || 1,
      xpReward: ep.xp_reward || 25,
      orderNumber: ep.order_number || 0,
      isPublished: ep.is_published === 1 || ep.is_published === true,
      lines: lines.map(l => ({
        id: l.id,
        speaker: l.speaker,
        speakerAvatar: l.speaker_avatar,
        text: l.text,
        translation: l.translation,
        audioUrl: l.audio_url,
        orderNumber: l.order_number,
      })),
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Create episode ─────────────────────────────────
router.post('/episodes', async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const {
      id, courseId, unitId, title, description, coverImageUrl,
      durationSeconds, difficulty, xpReward, orderNumber, isPublished, lines,
    } = req.body;

    if (!id || !courseId || !title) {
      await conn.rollback();
      return res.status(400).json({ error: 'id, courseId, title required' });
    }

    await conn.query(
      `INSERT INTO radio_episodes
       (id, course_id, unit_id, title, description, cover_image_url,
        duration_seconds, difficulty, xp_reward, order_number, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id, courseId, unitId || null, title, description || '',
        coverImageUrl || null, durationSeconds || 0, difficulty || 1,
        xpReward || 25, orderNumber || 0, isPublished !== false ? 1 : 0,
      ]
    );

    if (Array.isArray(lines)) {
      for (let i = 0; i < lines.length; i++) {
        const l = lines[i];
        await conn.query(
          `INSERT INTO radio_lines
           (id, episode_id, speaker, speaker_avatar, text, translation, audio_url, order_number)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            l.id || `${id}-line-${i + 1}`,
            id,
            l.speaker || null,
            l.speakerAvatar || null,
            l.text || '',
            l.translation || null,
            l.audioUrl || null,
            i + 1,
          ]
        );
      }
    }

    await conn.commit();
    res.status(201).json({ success: true, id });
  } catch (e) {
    await conn.rollback();
    if (e.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'ID already exists' });
    }
    res.status(500).json({ error: e.message });
  } finally {
    conn.release();
  }
});

// ── Update episode ─────────────────────────────────
router.put('/episodes/:id', async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const { id } = req.params;
    const {
      title, description, coverImageUrl, durationSeconds,
      difficulty, xpReward, orderNumber, isPublished, unitId,
    } = req.body;

    await conn.query(
      `UPDATE radio_episodes
       SET title = COALESCE(?, title),
           description = COALESCE(?, description),
           cover_image_url = COALESCE(?, cover_image_url),
           duration_seconds = COALESCE(?, duration_seconds),
           difficulty = COALESCE(?, difficulty),
           xp_reward = COALESCE(?, xp_reward),
           order_number = COALESCE(?, order_number),
           is_published = COALESCE(?, is_published),
           unit_id = COALESCE(?, unit_id)
       WHERE id = ?`,
      [
        title, description, coverImageUrl, durationSeconds, difficulty,
        xpReward, orderNumber,
        typeof isPublished === 'boolean' ? (isPublished ? 1 : 0) : null,
        unitId, id,
      ]
    );

    // If lines provided, replace all
    if (Array.isArray(req.body.lines)) {
      await conn.query('DELETE FROM radio_lines WHERE episode_id = ?', [id]);
      for (let i = 0; i < req.body.lines.length; i++) {
        const l = req.body.lines[i];
        await conn.query(
          `INSERT INTO radio_lines
           (id, episode_id, speaker, speaker_avatar, text, translation, audio_url, order_number)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            l.id || `${id}-line-${i + 1}`,
            id,
            l.speaker || null,
            l.speakerAvatar || null,
            l.text || '',
            l.translation || null,
            l.audioUrl || null,
            i + 1,
          ]
        );
      }
    }

    await conn.commit();
    res.json({ success: true });
  } catch (e) {
    await conn.rollback();
    res.status(500).json({ error: e.message });
  } finally {
    conn.release();
  }
});

// ── Delete episode ─────────────────────────────────
router.delete('/episodes/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM radio_episodes WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
