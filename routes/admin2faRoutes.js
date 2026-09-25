const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const Svc = require('../services/admin2faService');

router.use(auth, admin);

router.get('/status', async (req, res) => {
  try {
    res.json(await Svc.status(req.user.userId));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/setup', async (req, res) => {
  try {
    const [rows] = await require('../config/database').query(
      'SELECT username FROM users WHERE id = ?', [req.user.userId]
    );
    res.json(await Svc.setup(req.user.userId, rows[0].username));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/enable', async (req, res) => {
  try {
    const { code } = req.body;
    if (!code) return res.status(400).json({ error: 'code required' });
    res.json(await Svc.enable(req.user.userId, code));
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.post('/disable', async (req, res) => {
  try {
    await Svc.disable(req.user.userId);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/verify', async (req, res) => {
  try {
    const { code } = req.body;
    if (!code) return res.status(400).json({ error: 'code required' });

    const ok = await Svc.verify(req.user.userId, code);
    if (!ok) return res.status(400).json({ valid: false, error: 'Invalid code' });

    // Issue a fresh JWT with the 2FA-verified claim so the middleware allows through
    const jwt = require('jsonwebtoken');
    const fresh = jwt.sign(
      {
        userId: req.user.userId,
        username: req.user.username,
        role: req.user.role,
        twofa_verified_at: Math.floor(Date.now() / 1000),
      },
      process.env.JWT_SECRET,
      { expiresIn: '12h' }
    );

    res.json({ valid: true, token: fresh });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
