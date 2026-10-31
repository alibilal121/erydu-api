const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const ChatService = require('../services/chatService');

router.use(auth, admin);

router.get('/stats', async (req, res) => {
  try { res.json(await ChatService.adminStats()); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/conversations', async (req, res) => {
  try {
    const { search = '', type = 'all', limit = 100 } = req.query;
    res.json(await ChatService.adminListConversations({ search, type, limit: parseInt(limit) }));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/conversations/:id', async (req, res) => {
  try {
    const out = await ChatService.adminGetConversation(req.params.id, { limit: parseInt(req.query.limit) || 300 });
    if (!out) return res.status(404).json({ error: 'Conversation not found' });
    res.json(out);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/messages', async (req, res) => {
  try {
    const { search = '', conversationId = null, limit = 100 } = req.query;
    res.json(await ChatService.adminSearchMessages({
      search, conversationId, limit: parseInt(limit),
    }));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/messages/:id', async (req, res) => {
  try {
    const result = await ChatService.deleteMessage(req.params.id, req.user.userId, true);
    res.json({ success: true, ...result });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.post('/ban', async (req, res) => {
  try {
    const { userId, reason = null, expiresAt = null } = req.body;
    if (!userId) return res.status(400).json({ error: 'userId required' });
    await ChatService.banUser(userId, req.user.userId, reason, expiresAt);
    res.json({ success: true });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.delete('/ban/:userId', async (req, res) => {
  try {
    await ChatService.unbanUser(req.params.userId);
    res.json({ success: true });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.get('/bans', async (req, res) => {
  try { res.json(await ChatService.listBans()); }
  catch (e) { res.status(500).json({ error: e.message }); }
});


// ── List all user blocks (admin view) ──
router.get('/blocks', async (req, res) => {
  try {
    const [rows] = await require('../config/database').query(
      `SELECT b.id, b.blocker_id, b.blocked_id, b.created_at,
              u1.username AS blocker_username,
              u2.username AS blocked_username
         FROM user_blocks b
         JOIN users u1 ON u1.id = b.blocker_id
         JOIN users u2 ON u2.id = b.blocked_id
         ORDER BY b.created_at DESC
         LIMIT 500`
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Force unblock a pair ──
router.delete('/blocks/:blockerId/:blockedId', async (req, res) => {
  try {
    await require('../config/database').query(
      'DELETE FROM user_blocks WHERE blocker_id = ? AND blocked_id = ?',
      [req.params.blockerId, req.params.blockedId]
    );
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Reported conversations/users ──
router.get('/reports', async (req, res) => {
  try {
    const { status = 'open' } = req.query;
    const db = require('../config/database');
    const params = [];
    let where = '';
    if (status !== 'all') {
      where = 'WHERE r.status = ?';
      params.push(status);
    }
    const [rows] = await db.query(
      `SELECT r.id, r.conversation_id, r.reason, r.status, r.created_at,
              r.reporter_id, ru.username AS reporter_username, ru.email AS reporter_email,
              r.reported_user_id, tu.username AS reported_username, tu.email AS reported_email,
              c.type AS conversation_type, c.title AS conversation_title
         FROM chat_reports r
         JOIN users ru ON ru.id = r.reporter_id
         LEFT JOIN users tu ON tu.id = r.reported_user_id
         JOIN conversations c ON c.id = r.conversation_id
         ${where}
         ORDER BY r.created_at DESC
         LIMIT 500`,
      params
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Resolve a report (mark reviewed or dismissed) ──
router.patch('/reports/:id', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['open', 'reviewed', 'dismissed'].includes(status)) {
      return res.status(400).json({ error: "status must be 'open', 'reviewed', or 'dismissed'" });
    }
    const db = require('../config/database');
    await db.query('UPDATE chat_reports SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});


module.exports = router;
