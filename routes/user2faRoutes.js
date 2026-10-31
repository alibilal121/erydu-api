/**
 * user2faRoutes.js
 * ----------------
 * User-facing 2FA endpoints. Mounted at /api/2fa
 */

const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Svc = require('../services/user2faService');
const User = require('../services/userService');

router.use(auth);
const verifyLimit=require('express-rate-limit')({windowMs:10*60000,max:10,keyGenerator:req=>String(req.user.userId),standardHeaders:true,legacyHeaders:false});
router.use((req,res,next)=>req.method==='POST'?verifyLimit(req,res,next):next());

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
    const username = rows[0]?.username || 'user';
    res.json(await Svc.setup(req.user.userId, username));
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.post('/enable', async (req, res) => {
  try {
    const { code } = req.body || {};
    if (!code) return res.status(400).json({ error: 'code required' });
    res.json(await Svc.enable(req.user.userId, code));
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// Turning 2FA off needs a current TOTP (or backup) code, so a stolen
// password alone can't remove the second factor.
router.post('/disable', async (req, res) => {
  try {
    const body = req.body || {};
    const code = String(body.code ?? body.token ?? '').trim(); // the Flutter app sends `token`
    if (!code) return res.status(400).json({ error: 'code required' });
    // 6 digits = authenticator code; anything else is treated as a backup code.
    if (/^\d{6}$/.test(code) && !body.useBackup) await Svc.verify(req.user.userId, code);
    else await Svc.verifyBackup(req.user.userId, code);
    await Svc.disable(req.user.userId);
    res.json({ success: true });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

module.exports = router;
