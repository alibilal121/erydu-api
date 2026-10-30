const express=require('express'),crypto=require('node:crypto'),jwt=require('jsonwebtoken'),db=require('../config/database');
const router=express.Router();
const ORIGINS={web:['https://erydu.com','https://www.erydu.com'],admin:['https://realtime.erydu.com']};
const cookies=req=>Object.fromEntries(String(req.headers.cookie||'').split(';').map(v=>{const i=v.indexOf('=');return i<0?null:[v.slice(0,i).trim(),decodeURIComponent(v.slice(i+1))]}).filter(Boolean));
const names=s=>({session:'__Host-erydu_'+s,csrf:'__Host-erydu_csrf_'+s});
const marker=t=>'cookie-session:'+crypto.createHash('sha256').update(t).digest('hex').slice(0,24);
const options={secure:true,httpOnly:true,sameSite:'strict',path:'/'};
function origin(req){try{return req.get('origin')||new URL(req.get('referer')).origin}catch{return null}}
function scope(req){
 const requested=req.get('x-erydu-client'),o=origin(req);
 if(requested==='native'&&/^Bearer ey/.test(req.headers.authorization||''))return null;
 if(requested==='web'||requested==='admin')return ORIGINS[requested].includes(o)?requested:null;
 return Object.keys(ORIGINS).find(s=>ORIGINS[s].includes(o))||null;
}
function equal(a,b){return typeof a==='string'&&typeof b==='string'&&a.length===b.length&&crypto.timingSafeEqual(Buffer.from(a),Buffer.from(b))}
function read(req,s){try{return cookies(req)[names(s).session]}catch{return null}}
async function store(req,res,s,token){
 const p=jwt.verify(token,process.env.JWT_SECRET,{algorithms:['HS256']});
 if(p.pending2FA)throw new Error('Pending challenge is not a session');
 let issued=token;
 if(p.authMethod!=='qr'){
  const sid=crypto.randomBytes(16).toString('hex');
  const expires=new Date(Math.min(p.exp*1000,Date.now()+7*86400000));
  await db.query('INSERT INTO auth_web_sessions (id,user_id,browser_name,created_at,expires_at,kind) VALUES (?,?,?,NOW(3),?,\'browser\')',[sid,p.userId,String(req.get('user-agent')||'Browser').slice(0,180),expires]);
  issued=jwt.sign({...p,sid,authMethod:'browser',browserScope:s},process.env.JWT_SECRET,{algorithm:'HS256'});
 }
 const old=read(req,s);
 if(old&&old!==issued){let prev;try{prev=jwt.verify(old,process.env.JWT_SECRET,{algorithms:['HS256'],ignoreExpiration:true})}catch{}if(prev?.sid){await db.query('UPDATE auth_web_sessions SET revoked_at=NOW(3) WHERE id=? AND user_id=?',[prev.sid,prev.userId]);require('../services/socketSessions').session(prev.sid);}}
 res.cookie(names(s).session,issued,{...options,maxAge:Math.max(0,Math.min(p.exp*1000-Date.now(),7*86400000))});
 return marker(issued);
}
function middleware(req,res,next){
 const s=scope(req);req.browserScope=s;
 if(s||/^\/api\/(auth|users|2fa)(\/|$)/.test(req.originalUrl||''))res.set('Cache-Control','no-store');
 const c=(()=>{try{return cookies(req)}catch{return {}}})();
 // Reject browser-controlled state changes without a same-origin CSRF proof.
 if(s&&!['GET','HEAD','OPTIONS'].includes(req.method)&&!equal(req.get('x-erydu-csrf'),c[names(s).csrf]))return res.status(403).json({error:'Refresh this page and try again',code:'CSRF_INVALID'});
 if(s){
  const incoming=req.headers.authorization||'';
  if(!incoming||incoming.startsWith('Bearer cookie-session:')){
   const t=c[names(s).session];
   if(t){req.headers.authorization='Bearer '+t;req.browserCookieUsed=true}else delete req.headers.authorization;
  }
  const json=res.json.bind(res);
  res.json=function(body){
   if(body&&typeof body.token==='string'&&body.token.startsWith('ey')){
    res.set('Cache-Control','no-store');
    store(req,res,s,body.token).then(t=>json({...body,token:t,session:true})).catch(()=>{res.status(503);json({error:'Could not establish browser session'})});
    return res;
   }
   return json(body);
  };
 }
 next();
}
router.get('/csrf',(req,res)=>{
 const s=req.browserScope;if(!s)return res.status(403).json({error:'Browser origin required'});
 let existing;try{existing=cookies(req)[names(s).csrf]}catch{}
 const t=/^[a-f0-9]{64}$/.test(existing||'')?existing:crypto.randomBytes(32).toString('hex');
 res.cookie(names(s).csrf,t,{...options,maxAge:7*86400000});
 res.set('Cache-Control','no-store').json({csrfToken:t});
});
router.post('/migrate',require('./auth'),(req,res)=>{
 if(!req.browserScope)return res.status(400).json({error:'Browser scope required'});
 // Send through the session response filter; the JWT never returns to JavaScript.
 res.json({token:req.headers.authorization.slice(7),user:req.user});
});
router.get('/session',require('./auth'),async(req,res)=>{
 try{const u=await require('../services/userService').findById(req.user.userId);res.set('Cache-Control','no-store').json({token:marker(req.headers.authorization.slice(7)),user:require('../services/userService').publicUser(u)});}
 catch{res.status(503).json({error:'Could not restore browser session'})}
});
router.post('/logout',async(req,res)=>{
 const s=req.browserScope;if(!s)return res.status(400).json({error:'Browser scope required'});
 try{const t=read(req,s);if(t){let p;try{p=jwt.verify(t,process.env.JWT_SECRET,{algorithms:['HS256'],ignoreExpiration:true})}catch{}if(p?.sid){await db.query('UPDATE auth_web_sessions SET revoked_at=NOW(3) WHERE id=? AND user_id=?',[p.sid,p.userId]);require('../services/socketSessions').session(p.sid);}}res.clearCookie(names(s).session,options);res.clearCookie(names(s).csrf,options);res.set('Cache-Control','no-store').json({success:true});}
 catch{res.status(503).json({error:'Could not end browser session'})}
});
function socketToken(socket){
 const req={headers:socket.handshake.headers,get(n){return this.headers[n.toLowerCase()]}},s=scope(req);
 if(!s)return null;
 try{const c=cookies(req);if(!equal(socket.handshake.auth?.csrfToken,c[names(s).csrf]))return null;return c[names(s).session]||null}catch{return null}
}
module.exports={middleware,router,socketToken,_cookies:cookies,_scope:scope,_marker:marker};
