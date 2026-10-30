const db=require('../config/database'),speakeasy=require('speakeasy'),bcrypt=require('bcryptjs'),crypto=require('node:crypto');
module.exports=async function verify(table,userId,code,allowBackup=false){
 if(!['admin_2fa','user_2fa'].includes(table))throw new Error('Invalid verifier');
 const c=await db.getConnection();
 try{
  await c.beginTransaction();
  const [[row]]=await c.query('SELECT secret,enabled,backup_codes,last_totp_step FROM '+table+' WHERE user_id=? FOR UPDATE',[userId]);
  if(!row||row.enabled!==1){await c.rollback();return false;}
  const delta=/^\d{6}$/.test(String(code))?speakeasy.totp.verifyDelta({secret:row.secret,encoding:'base32',token:String(code),window:1}):undefined;
  const step=delta?Math.floor(Date.now()/30000)+delta.delta:null;
  if(step!==null&&(row.last_totp_step==null||Number(row.last_totp_step)<step)){
   await c.query('UPDATE '+table+' SET last_totp_step=?,last_used=NOW() WHERE user_id=?',[step,userId]);await c.commit();return true;
  }
  if(allowBackup){
   let codes=Array.isArray(row.backup_codes)?row.backup_codes:JSON.parse(row.backup_codes||'[]');
   const normalized=String(code).trim().toUpperCase();
   for(let i=0;i<codes.length;i++){
    const stored=String(codes[i]);
    const valid=stored.startsWith('$2')?await bcrypt.compare(normalized,stored):crypto.timingSafeEqual(crypto.createHash('sha256').update(normalized).digest(),crypto.createHash('sha256').update(stored).digest());
    if(valid){codes.splice(i,1);await c.query('UPDATE '+table+' SET backup_codes=? WHERE user_id=?',[JSON.stringify(codes),userId]);await c.commit();return true;}
   }
  }
  await c.rollback();return false;
 }catch(e){await c.rollback();throw e}finally{c.release()}
};
