const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

router.use(auth, admin);

// List sent notifications
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT n.*, u.username AS sent_by_name
      FROM admin_notifications n
      LEFT JOIN users u ON n.created_by = u.id
      ORDER BY n.sent_at DESC
      LIMIT 100
    `);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Create & send
router.post('/', async (req, res) => {
  try {
    const { title, body, target_audience, target_id } = req.body;
    if (!title || !body) return res.status(400).json({ error: 'title and body required' });

    await db.query(
      `INSERT INTO admin_notifications 
       (title, body, target_audience, target_id, created_by, sent_at)
       VALUES (?, ?, ?, ?, ?, NOW())`,
      [title, body, target_audience || 'all', target_id || null, req.user.userId]
    );
    res.json({ message: 'Notification sent' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM admin_notifications WHERE id = ?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
