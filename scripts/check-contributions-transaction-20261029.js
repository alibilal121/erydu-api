'use strict';
const db=require('../config/database'),assert=require('assert');
(async()=>{
 const c=await db.getConnection(),oldQuery=db.query,oldConnection=db.getConnection;
 const notifications=require('../services/notificationService'),oldNotify=notifications.notify;
 try{
  await c.beginTransaction();
  db.query=c.query.bind(c);
  db.getConnection=async()=>({query:c.query.bind(c),beginTransaction:async()=>{},commit:async()=>{},rollback:async()=>{},release:()=>{}});
  notifications.notify=async()=>({ok:true,in_app:false});
  const [[user]]=await db.query("SELECT id FROM users WHERE role='admin' AND suspended_at IS NULL AND deletion_requested_at IS NULL LIMIT 1");
  assert(user);
  const [before]=await db.query('SELECT * FROM user_subscriptions WHERE user_id=?',[user.id]);
  const S=require('../services/contributionService'),B=require('../services/contributionBonusService');
  const originalContext=await S.context(user.id);assert(Array.isArray(originalContext.books));
  const client='qa_'+Date.now();
  const payload={client_key:client,kind:'idea',title:'Release validation (rolled back)',description:'Transactional release validation only, never committed.',proposal:'Validate the contribution review and reward flow.',lang:'en'};
  const first=await S.create(user.id,payload),retry=await S.create(user.id,payload);
  assert.equal(first.id,retry.id);
  await assert.rejects(S.reward(first.id,user.id),e=>e.status===409);
  const issue='qa:'+client;
  await S.decision(first.id,user.id,{status:'accepted',note:'Verified during rollback-only validation',issue_key:issue});
  assert.equal((await S.reward(first.id,user.id)).days,30);
  assert((await S.reward(first.id,user.id)).already_rewarded);
  const second=await S.create(user.id,{...payload,client_key:client+'_2'});
  await S.decision(second.id,user.id,{status:'accepted',note:'Duplicate reward validation',issue_key:issue});
  await assert.rejects(S.reward(second.id,user.id),e=>e.status===409);
  const bonus=await B.status(user.id,true,()=>true);
  assert(bonus.pending_days>=30);
  const [after]=await db.query('SELECT * FROM user_subscriptions WHERE user_id=?',[user.id]);
  assert.deepStrictEqual(after,before);
  const [[count]]=await db.query('SELECT COUNT(*) n FROM support_contribution_rewards WHERE issue_key=?',[issue]);assert.equal(count.n,1);
  const mine=await S.mine(user.id);assert(mine.some(r=>r.id===first.id&&r.status==='rewarded'));
  await c.rollback();
  console.log('PASS: live-SQL submission retry, acceptance, reward, duplicate reward, pending credit and unchanged paid membership. All test writes rolled back; no notifications sent.');
 }finally{
  await c.rollback();db.query=oldQuery;db.getConnection=oldConnection;notifications.notify=oldNotify;c.release();await db.end();
 }
})().catch(e=>{console.error(e.message);process.exitCode=1});
