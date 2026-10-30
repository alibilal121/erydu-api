'use strict';
const db=require('../config/database');
const DAY=86400000;
const missing=e=>e?.code==='ER_NO_SUCH_TABLE'||e?.errno===1146;
function summarize(rows,now=Date.now()){
 const active=rows.filter(r=>r.starts_at&&new Date(r.starts_at).getTime()<=now&&new Date(r.expires_at).getTime()>now);
 return {active:active.length>0,expires_at:active.length?new Date(Math.max(...active.map(r=>new Date(r.expires_at).getTime()))).toISOString():null,pending_days:rows.filter(r=>!r.starts_at).reduce((n,r)=>n+Number(r.days),0)};
}
function schedule(rows,now=Date.now()){
 let end=Math.max(now,...rows.filter(r=>r.expires_at).map(r=>new Date(r.expires_at).getTime()));
 return rows.filter(r=>!r.starts_at).map(r=>{const starts_at=new Date(end);end+=Number(r.days)*DAY;return {id:r.id,starts_at,expires_at:new Date(end)}});
}
async function status(userId,baseActive,isBaseActive){
 let rows;
 try{[rows]=await db.query('SELECT id,days,starts_at,expires_at FROM support_contribution_rewards WHERE user_id=? ORDER BY id',[userId])}
 catch(e){if(missing(e))return summarize([]);throw e}
 if(baseActive||!rows.some(r=>!r.starts_at))return summarize(rows);
 const c=await db.getConnection();
 try{
  await c.beginTransaction();
  await c.query('SELECT id FROM users WHERE id=? FOR UPDATE',[userId]);
  const [[sub]]=await c.query('SELECT * FROM user_subscriptions WHERE user_id=? FOR UPDATE',[userId]);
  [rows]=await c.query('SELECT id,days,starts_at,expires_at FROM support_contribution_rewards WHERE user_id=? ORDER BY id FOR UPDATE',[userId]);
  if(!isBaseActive(sub)){
   for(const item of schedule(rows)){
    await c.query('UPDATE support_contribution_rewards SET starts_at=?,expires_at=? WHERE id=? AND starts_at IS NULL',[item.starts_at,item.expires_at,item.id]);
    Object.assign(rows.find(r=>r.id===item.id),item);
   }
  }
  await c.commit();return summarize(rows);
 }catch(e){await c.rollback();throw e}finally{c.release()}
}
module.exports={status,summarize,schedule};
