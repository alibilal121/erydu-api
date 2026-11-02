'use strict';
const crypto = require('crypto');
const db = require('../config/database');
// Admin explicitly queues a task. The worker never receives production credentials.
const validId = v => /^\d{1,12}$/.test(String(v || ''));
const validPr = v => !v || /^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/pull\/\d+$/.test(v);

async function queueTask(taskId) {
  if (!validId(taskId)) return {error:'Invalid task ID',status:400};
  const conn=await db.getConnection();
  try {
    await conn.beginTransaction();
    const [rows]=await conn.query('SELECT id,agent,repo,status FROM agent_office_tasks WHERE id=? FOR UPDATE',[Number(taskId)]);
    const task=rows[0];
    if(!task){await conn.rollback();return {error:'Task not found',status:404};}
    if(!['draft','issue_created'].includes(task.status)){await conn.rollback();return {error:'Inactive task',status:409};}
    const [existing]=await conn.query('SELECT id FROM agent_office_worker_jobs WHERE task_id=?',[task.id]);
    if(existing.length){await conn.rollback();return {error:'Already queued',status:409};}
    const [r]=await conn.query("INSERT INTO agent_office_worker_jobs (task_id,agent,repo,status) VALUES (?,?,?,'queued')",[task.id,task.agent,task.repo]);
    await conn.commit();
    return {ok:true,id:r.insertId,task_id:task.id,status:'queued'};
  } catch(e) {try{await conn.rollback();}catch(_){} throw e;}
  finally{conn.release();}
}

async function status() {
  const [rows]=await db.query(
    'SELECT j.id,j.task_id,j.agent,j.repo,j.status,j.worker_id,j.attempts,j.summary,j.pr_url,j.created_at,j.started_at,j.heartbeat_at,j.finished_at,t.title '+
    'FROM agent_office_worker_jobs j JOIN agent_office_tasks t ON t.id=j.task_id ORDER BY j.id DESC LIMIT 100'
  );
  const now=Date.now();
  const [pingRows]=await db.query("SELECT v FROM agent_office_settings WHERE k='worker_last_seen'");
  const workerLastSeen=pingRows[0]?.v||null;
  return {
    jobs:rows.map(j=>({...j,stalled:j.status==='running'&&(!j.heartbeat_at||now-new Date(j.heartbeat_at).getTime()>20*60*1000)})),
    worker_connected:!!workerLastSeen && now-new Date(workerLastSeen).getTime()<3*60*1000,
    worker_last_seen:workerLastSeen,
    review_only:true
  };
}

async function claim(workerId) {
  if(typeof workerId!=='string'|| !/^[a-zA-Z0-9_.-]{1,64}$/.test(workerId))return {error:'Invalid worker ID',status:400};
  const conn=await db.getConnection();
  try {
    await conn.beginTransaction();
    const [freeze]=await conn.query("SELECT v FROM agent_office_settings WHERE k='freeze'");
    if(freeze[0] && freeze[0].v==='1'){await conn.rollback();return {error:'Agent Office frozen',status:423};}
    const [jobs]=await conn.query(
      "SELECT j.id,j.task_id,j.agent,j.repo,t.title,t.body,t.size,t.issue_url FROM agent_office_worker_jobs j "+
      "JOIN agent_office_tasks t ON t.id=j.task_id LEFT JOIN agent_office_registry r ON r.agent=j.agent "+
      "WHERE j.status='queued' AND t.status IN ('draft','issue_created') AND COALESCE(r.paused,0)=0 "+
      "ORDER BY j.id ASC LIMIT 1 FOR UPDATE"
    );
    if(!jobs.length){await conn.commit();return {job:null};}
    const job=jobs[0],lease=crypto.randomBytes(32).toString('hex');
    const hash=crypto.createHash('sha256').update(lease).digest('hex');
    await conn.query("UPDATE agent_office_worker_jobs SET status='running',worker_id=?,claim_hash=?,attempts=attempts+1,started_at=NOW(),heartbeat_at=NOW() WHERE id=? AND status='queued'",[workerId,hash,job.id]);
    await conn.commit();
    return {job:{id:job.id,task_id:job.task_id,agent:job.agent,repo:job.repo,title:job.title,body:job.body||'',size:job.size,issue_url:job.issue_url},claim_token:lease,policy:{auto_merge:false,production_deploy:false,approval_required:true}};
  }catch(e){try{await conn.rollback();}catch(_){}throw e;}finally{conn.release();}
}

async function updateRun(payload,done=false) {
  if(!payload||!validId(payload.id)||typeof payload.claim_token!=='string'|| !/^[a-f0-9]{64}$/.test(payload.claim_token))return {error:'Invalid lease',status:400};
  const hash=crypto.createHash('sha256').update(payload.claim_token).digest('hex');
  if(done) {
    if(!['review','blocked'].includes(payload.status))return {error:'Status must be review or blocked',status:400};
    if(payload.pr_url && (typeof payload.pr_url!=='string'||!validPr(payload.pr_url)))return {error:'Invalid PR URL',status:400};
    const [r]=await db.query(
      "UPDATE agent_office_worker_jobs SET status=?,summary=?,pr_url=?,finished_at=NOW(),heartbeat_at=NOW(),claim_hash=NULL WHERE id=? AND status='running' AND claim_hash=?",
      [payload.status,String(payload.summary||'').slice(0,2000),payload.pr_url||null,Number(payload.id),hash]
    );
    return r.affectedRows===1?{ok:true,requires_review:true}:{error:'Lease not active',status:409};
  }
  const [r]=await db.query("UPDATE agent_office_worker_jobs SET heartbeat_at=NOW() WHERE id=? AND status='running' AND claim_hash=?",[Number(payload.id),hash]);
  return r.affectedRows===1?{ok:true}:{error:'Lease not active',status:409};
}
async function ping(workerId) {
  if(typeof workerId!=='string'||!/^[a-zA-Z0-9_.-]{1,64}$/.test(workerId))return {error:'Invalid worker ID',status:400};
  await db.query("INSERT INTO agent_office_settings (k,v) VALUES ('worker_last_seen',?) ON DUPLICATE KEY UPDATE v=VALUES(v)",[new Date().toISOString()]);
  return {ok:true,worker_id:workerId};
}
module.exports={queueTask,status,claim,updateRun,ping};
