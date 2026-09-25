/**
 * userNotificationRoutes.js
 * -------------------------
 * Endpoints for the in-app notification inbox (bell icon).
 * Mounted at /api/notifications
 */

const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');

router.use(auth);

// ── GET / — paginated list ─────────────────────
// ?limit=30&before=<id>
router.get('/', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 30, 100);
    const before = parseInt(req.query.before, 10);

    const params = [req.user.userId];
    let sql = 'SELECT * FROM notifications WHERE user_id = ?';
    if (!isNaN(before) && before > 0) {
      sql += ' AND id < ?';
      params.push(before);
    }
    sql += ' ORDER BY created_at DESC LIMIT ?';
    params.push(limit);

    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (e) {
    console.error('notifications list:', e);
    res.status(500).json({ error: e.message });
  }
});

// ── GET /unread-count ──────────────────────────
router.get('/unread-count', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT COUNT(*) AS count FROM notifications WHERE user_id = ? AND read_at IS NULL',
      [req.user.userId]
    );
    res.json({ count: rows[0]?.count || 0 });
  } catch (e) {
    console.error('unread-count:', e);
    res.status(500).json({ error: e.message });
  }
});

// ── POST /:id/read — mark one read ─────────────
router.post('/:id/read', async (req, res) => {
  try {
    await db.query(
      'UPDATE notifications SET read_at = NOW() WHERE id = ? AND user_id = ? AND read_at IS NULL',
      [req.params.id, req.user.userId]
    );
    res.json({ ok: true });
  } catch (e) {
    console.error('mark read:', e);
    res.status(500).json({ error: e.message });
  }
});

// ── POST /mark-all-read ────────────────────────
router.post('/mark-all-read', async (req, res) => {
  try {
    await db.query(
      'UPDATE notifications SET read_at = NOW() WHERE user_id = ? AND read_at IS NULL',
      [req.user.userId]
    );
    res.json({ ok: true });
  } catch (e) {
    console.error('mark-all-read:', e);
    res.status(500).json({ error: e.message });
  }
});

// ── DELETE /:id — dismiss ──────────────────────
router.delete('/:id', async (req, res) => {
  try {
    await db.query(
      'DELETE FROM notifications WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.userId]
    );
    res.json({ ok: true });
  } catch (e) {
    console.error('delete notification:', e);
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
