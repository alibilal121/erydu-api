const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const Svc = require('../services/admin2faService');

router.use(auth, admin);
const verifyLimit=require('express-rate-limit')({windowMs:10*60000,max:10,keyGenerator:req=>String(req.user.userId),standardHeaders:true,legacyHeaders:false});
router.use((req,res,next)=>req.method==='POST'?verifyLimit(req,res,next):next());

router.get('/status', async (req, res) => {
  try {
    const status=await Svc.status(req.user.userId);
    res.json({...status,required:true,verified:status.enabled&&Number(req.user.twofa_verified_at)>Math.floor(Date.now()/1000)-12*3600});
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/setup', async (req, res) => {
  try {
    if(typeof req.body?.currentPassword!=='string')return res.status(400).json({error:'Confirm your current password to set up admin security'});
    const [rows] = await require('../config/database').query(
      'SELECT username,password_hash FROM users WHERE id = ?', [req.user.userId]
    );
    if(!rows[0]||!await require('bcryptjs').compare(req.body.currentPassword,rows[0].password_hash))return res.status(403).json({error:'Current password is incorrect'});
    res.json(await Svc.setup(req.user.userId, rows[0].username));
  } catch (e) { res.status(e.status || 500).json({ error: e.message }); }
});

router.post('/enable', async (req, res) => {
  try {
    const { code } = req.body;
    if (!code) return res.status(400).json({ error: 'code required' });
    const result=await Svc.enable(req.user.userId,code);
    require('../middleware/admin').forget(req.user.userId);
    const token=await require('../services/sessionTokens').issue({userId:req.user.userId,username:req.user.username,role:req.user.role,twofa_verified_at:Math.floor(Date.now()/1000)},{expiresIn:'12h',version:Number(req.user.av)||0});
    res.json({...result,token});
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// Turning 2FA off needs a current code (TOTP or backup), so a stolen
// password alone can't remove the second factor.
router.post('/disable', async (req, res) => {
  try {
    const { code } = req.body || {};
    if (!code) return res.status(400).json({ error: 'code required' });
    const status = await Svc.status(req.user.userId);
    if (!status.enabled) return res.status(400).json({ error: '2FA not enabled' });
    const ok = await Svc.verify(req.user.userId, String(code).trim());
    if (!ok) return res.status(400).json({ error: 'Invalid code' });
    await Svc.disable(req.user.userId);
    require('../middleware/admin').forget(req.user.userId);
    await require('../services/tokenGuard').revokeAll(req.user.userId);
    res.json({ success: true });
  } catch (e) {
    console.error('admin 2fa disable:', e.message);
    res.status(500).json({ error: 'Could not disable 2FA' });
  }
});

router.post('/verify', async (req, res) => {
  try {
    const { code } = req.body;
    if (!code) return res.status(400).json({ error: 'code required' });

    const ok = await Svc.verify(req.user.userId, code);
    if (!ok) return res.status(400).json({ valid: false, error: 'Invalid code' });

    // Issue a fresh JWT with the 2FA-verified claim so the middleware allows through
    const jwt = require('jsonwebtoken');
    const fresh = await require('../services/sessionTokens').issue(
      {
        userId: req.user.userId,
        username: req.user.username,
        role: req.user.role,
        twofa_verified_at: Math.floor(Date.now() / 1000),
      },
      
      { expiresIn: '12h',version:Number(req.user.av)||0 }
    );

    res.json({ valid: true, token: fresh });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
