const express=require('express');
const rateLimit=require('express-rate-limit');
const auth=require('../middleware/auth');
const Sms=require('../services/smsService');
const db=require('../config/database');
const router=express.Router();
router.use(auth);
const sendLimiter=rateLimit({windowMs:10*60000,max:3,keyGenerator:req=>String(req.user.userId),standardHeaders:true,legacyHeaders:false});
const verifyLimiter=rateLimit({windowMs:10*60000,max:15,keyGenerator:req=>String(req.user.userId),standardHeaders:true,legacyHeaders:false});
router.get('/status',async(req,res)=>{try{const [[u]]=await db.query('SELECT phone,phone_verified FROM users WHERE id=?',[req.user.userId]);const s=await Sms.get();res.json({verified:u?.phone_verified===1,phone:u?.phone||null,available:!!(s.enabled&&s.otpEnabled&&s.accountSid&&s.authToken&&s.fromNumber)});}catch{res.status(503).json({error:'Could not load phone status'})}});
router.post('/send-otp',sendLimiter,async(req,res)=>{
 try{
  const phone=Sms.normalize(req.body?.phone);
  if(!/^\+[1-9]\d{7,14}$/.test(phone))return res.status(400).json({error:'Invalid phone number'});
  if(req.body?.purpose && req.body.purpose!=='verify')return res.status(400).json({error:'Unsupported verification purpose'});
  if(!(await require('../services/emailVerificationService').isVerified(req.user.userId)))return res.status(403).json({error:'Confirm your email before requesting an SMS code',code:'EMAIL_NOT_VERIFIED'});
  const r=await Sms.sendOtp(phone,'verify',req.user.userId);
  if(r.skipped)return res.status(r.reason==='rate_limited'?429:503).json({sent:false,error:'SMS verification is currently unavailable',code:'SMS_UNAVAILABLE'});
  if(!r.sent)return res.status(502).json({sent:false,error:'Could not send verification code'});
  res.json({sent:true,phone,expiresAt:r.expiresAt});
 }catch(e){console.error('sms send:',e.code||e.name);res.status(503).json({error:'Could not send verification code'})}
});
router.post('/verify-otp',verifyLimiter,async(req,res)=>{
 try{
  if(!req.body?.phone||!req.body?.code)return res.status(400).json({error:'phone and code required'});
  const r=await Sms.verifyOtp(req.body.phone,req.body.code,'verify',req.user.userId);
  if(!r.ok)return res.status(400).json({error:'Invalid or expired verification code'});
  const [other]=await db.query('SELECT id FROM users WHERE phone=? AND phone_verified=1 AND id<>? LIMIT 1',[r.phone,req.user.userId]);
  if(other.length)return res.status(409).json({error:'This phone number is already linked'});
  await db.query('UPDATE users SET phone=?,phone_verified=1 WHERE id=?',[r.phone,req.user.userId]);
  res.json({ok:true,phone:r.phone,linked:true});
 }catch(e){console.error('sms verify:',e.code||e.name);res.status(503).json({error:'Could not verify phone'})}
});
router.post('/unlink',async(req,res)=>{try{await db.query('UPDATE users SET phone=NULL,phone_verified=0 WHERE id=?',[req.user.userId]);res.json({ok:true})}catch{res.status(503).json({error:'Could not unlink phone'})}});
module.exports=router;