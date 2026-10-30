const crypto=require('node:crypto'),jwt=require('jsonwebtoken'),db=require('../config/database');
const digest=v=>crypto.createHash('sha256').update(String(v)).digest('hex');
async function version(userId,connection=db) {
 const [[u]]=await connection.query('SELECT auth_version FROM users WHERE id=?',[userId]);
 if(!u)throw Object.assign(new Error('Account not found'),{status:401});
 return Number(u.auth_version)||0;
}
async function issue(payload,options={}) {
 const {version:snapshot,...jwtOptions}=options;
 const av=snapshot===undefined?await version(payload.userId):snapshot;
 return jwt.sign({...payload,av},process.env.JWT_SECRET,{expiresIn:process.env.JWT_EXPIRES_IN||'7d',...jwtOptions});
}
async function challenge(user) {
 const av=await version(user.id),jti=crypto.randomBytes(32).toString('base64url');
 await db.query('INSERT INTO auth_login_challenges (id,user_id,auth_version,expires_at) VALUES (?,?,?,DATE_ADD(NOW(3),INTERVAL 10 MINUTE))',[digest(jti),user.id,av]);
 await db.query('DELETE FROM auth_login_challenges WHERE expires_at<DATE_SUB(NOW(),INTERVAL 1 DAY)');
 return {requires2FA:true,tempToken:jwt.sign({userId:user.id,pending2FA:true,jti,av},process.env.JWT_SECRET,{expiresIn:'10m'}),username:user.username};
}
async function consume(token,verify) {
 const p=jwt.verify(token,process.env.JWT_SECRET);
 if(!p.pending2FA||typeof p.jti!=='string'||!Number.isInteger(p.av))throw Object.assign(new Error('Sign in again'),{status:401});
 const c=await db.getConnection();
 try {
  await c.beginTransaction();
  const [[r]]=await c.query('SELECT * FROM auth_login_challenges WHERE id=? FOR UPDATE',[digest(p.jti)]);
  const [[u]]=await c.query('SELECT id,auth_version FROM users WHERE id=? FOR UPDATE',[p.userId]);
  if(!r||r.consumed_at||r.user_id!==p.userId||new Date(r.expires_at)<=new Date()||!u||r.auth_version!==p.av||u.auth_version!==p.av)throw Object.assign(new Error('Session expired — sign in again'),{status:401});
  await verify(p.userId);
  await c.query('UPDATE auth_login_challenges SET consumed_at=NOW(3) WHERE id=?',[digest(p.jti)]);
  await c.commit();return {userId:p.userId,version:p.av};
 } catch(e){await c.rollback();throw e}finally{c.release()}
}
module.exports={issue,challenge,consume,version};
