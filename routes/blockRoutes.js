/**
 * blockRoutes.js
 * --------------
 * User-facing block endpoints.
 * Mounted at /api/users
 */

const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Block = require('../services/blockService');

router.use(auth);

// List my blocked users
router.get('/blocked', async (req, res) => {
  try {
    res.json(await Block.list(req.user.userId));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Block a user
router.post('/:id/block', async (req, res) => {
  try {
    const target = Number(req.params.id);
    if (!target) return res.status(400).json({ error: 'Invalid user id' });
    await Block.block(req.user.userId, target);
    res.json({ success: true });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// Unblock a user
router.delete('/:id/block', async (req, res) => {
  try {
    const target = Number(req.params.id);
    await Block.unblock(req.user.userId, target);
    res.json({ success: true });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// Am I blocking this user?
router.get('/:id/is-blocked', async (req, res) => {
  try {
    const target = Number(req.params.id);
    const blocking = await Block.isBlocking(req.user.userId, target);
    res.json({ blocking });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
