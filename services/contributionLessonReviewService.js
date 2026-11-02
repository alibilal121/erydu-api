'use strict';
const db=require('../config/database');
const {getGameSettings}=require('../utils/gameSettings');
const {learnerDay}=require('./entitlementService');
const old=require('./lessonFeedbackService');
const fail=(message,status=400)=>Object.assign(new Error(message),{status});
async function day(){return learnerDay((await getGameSettings()).daily_reset_utc_offset)}
function lessonUrl(kind,id){
 const route=kind==='school'?'/school/lessons/':'/lesson/';
 return 'https://erydu.com'+route+encodeURIComponent(String(id||''));
}
function jsonObject(value){
 if(value&&typeof value==='object')return value;
 try{const parsed=JSON.parse(value||'{}');return parsed&&typeof parsed==='object'?parsed:{};}catch(_){return {};}
}
async function createLessonTask(id,kind,lessonId,url,review){
 const task=await require('./agentOfficeService').createTask({
  agent:kind==='language'?'f02-language-learning':'f07-school-curriculum',
  repo:'daybook-web',
  title:('Review lesson '+lessonId+' feedback #'+id).slice(0,180),
  body:[
   'AI-reviewed learner feedback. Verify the lesson and reproduce the issue before making changes.',
   'Lesson: '+kind+' / '+lessonId,
   'Lesson URL: '+url,
   'AI score: '+review.score+'/10.',
   'AI explanation: '+old.redact(review.reason),
   'Suggested work: '+old.redact(review.task_outline),
   'Create a pull request for human review. Do not deploy. Do not request student information.'
  ].join('\n'),
  size:2
 },null);
 if(!task||task.error||!task.id)throw new Error(task?.error||'Could not create lesson follow-up task');
 const [[row]]=await db.query('SELECT context_json FROM support_contributions WHERE id=?',[id]);
 const context=jsonObject(row?.context_json);
 context.agent_task_id=task.id;
 await db.query('UPDATE support_contributions SET context_json=? WHERE id=?',[JSON.stringify(context),id]);
 return true;
}
async function bonusCount(uid,date){
 const [[r]]=await db.query("SELECT COUNT(*) AS n FROM support_contribution_lesson_reviews WHERE user_id=? AND credit_day=? AND status IN ('approved','manual')",[uid,date]);
 return Number(r?.n||0);
}
async function status(uid,id){
 const current=await day();
 const [[r]]=await db.query('SELECT m.*,c.context_json FROM support_contribution_lesson_reviews m JOIN support_contributions c ON c.id=m.contribution_id WHERE m.contribution_id=? AND m.user_id=?',[id,uid]);
 if(!r)throw fail('Contribution not found',404);
 const context=jsonObject(r.context_json),rubric=jsonObject(r.rubric_json);
 return {
  id:r.contribution_id,status:r.status,score:r.score,reason:r.review_reason,
  rubric:Object.keys(rubric).length?rubric:null,
  credit_ready:!!r.credit_day&&new Date(r.credit_day).toISOString().slice(0,10)===current,
  needs_team:r.status==='manual',
  lesson_url:context.lesson_url||lessonUrl(r.lesson_kind,r.lesson_id),
  task_candidate:!!Number(r.task_candidate),
  task_outline:r.task_outline||null,
  task_created:!!context.agent_task_id
 };
}
async function mine(uid){
 const [rows]=await db.query('SELECT m.contribution_id AS id,m.lesson_kind,m.lesson_id,m.status,m.score,m.review_reason AS reasoning,m.credit_day,c.description AS observation FROM support_contribution_lesson_reviews m JOIN support_contributions c ON c.id=m.contribution_id WHERE m.user_id=? ORDER BY m.contribution_id DESC LIMIT 50',[uid]);
 return {records:rows};
}
async function submit(uid,body){
 const settings=await getGameSettings();
 if(!settings.feedback_unlock_enabled)throw fail('Rewards not enabled',409);
 const kind=body?.lesson_kind,id=body?.lesson_id,key=body?.client_key;
 if(!['school','language'].includes(kind)||typeof id!=='string'||!/^[\\p{L}\\p{N}_:.+-]{1,120}$/u.test(id))throw fail('Invalid lesson');
 if(typeof key!=='string'||!/^[A-Za-z0-9_-]{12,64}$/.test(key))throw fail('Invalid request key');
 const observation=typeof body.observation==='string'?body.observation.trim():'';
 const suggestion=typeof body.suggestion==='string'?body.suggestion.trim():'';
 if(observation.length<20||observation.length>1600||suggestion.length>1600)throw fail('Please explain the lesson issue or idea');
 if(!(await old.completedLesson(uid,kind,id)))throw fail('Finish this lesson first',403);
 const today=await day();
 const [[previous]]=await db.query('SELECT contribution_id FROM support_contribution_lesson_reviews WHERE user_id=? AND lesson_kind=? AND lesson_id=?',[uid,kind,id]);
 if(previous)return {ok:true,...await status(uid,previous.contribution_id),duplicate:true};
 const [[cnt]]=await db.query('SELECT COUNT(*) n FROM support_contribution_lesson_reviews WHERE user_id=? AND submission_day=?',[uid,today]);
 if(Number(cnt.n)>=10)throw fail('Daily feedback limit reached',429);
 const conn=await db.getConnection();
 try{
  await conn.beginTransaction();
  const [[retry]]=await conn.query('SELECT id FROM support_contributions WHERE user_id=? AND client_key=?',[uid,key]);
  if(retry){await conn.rollback();return {ok:true,...await status(uid,retry.id),duplicate:true}}
  const lesson_url=lessonUrl(kind,id);
  const [created]=await conn.query('INSERT INTO support_contributions (user_id,client_key,kind,title,description,proposal,evidence,lesson_id,context_json,book_reference,page_reference,lang) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)',[uid,key,body.category==='error'?'content_error':'idea','Lesson feedback: '+id,observation,suggestion,'',id,JSON.stringify({source:'lesson_completion',kind,lesson_id:id,lesson_url}),null,null,body.lang==='en'?'en':'ar']);
  await conn.query('INSERT INTO support_contribution_lesson_reviews(contribution_id,user_id,lesson_kind,lesson_id,submission_day) VALUES (?,?,?,?,?)',[created.insertId,uid,kind,id,today]);
  await conn.commit();return {ok:true,id:created.insertId,status:'pending',score:null,credit_ready:false};
 }catch(e){await conn.rollback().catch(()=>{});if(e.code==='ER_DUP_ENTRY'){const [[x]]=await db.query('SELECT contribution_id FROM support_contribution_lesson_reviews WHERE user_id=? AND lesson_kind=? AND lesson_id=?',[uid,kind,id]);if(x)return {ok:true,...await status(uid,x.contribution_id),duplicate:true}}throw e}
 finally{conn.release()}
}
async function claim(){
 const settings=await getGameSettings();
 if(!settings.feedback_unlock_enabled)return {job:null,disabled:true};
 await db.query("UPDATE support_contribution_lesson_reviews SET status='pending' WHERE status='scoring' AND updated_at<DATE_SUB(NOW(),INTERVAL 3 MINUTE)");
 for(let i=0;i<3;i++){
  const [[r]]=await db.query("SELECT m.contribution_id id,m.lesson_kind,m.lesson_id,c.kind,c.description,c.proposal,c.lang,c.context_json FROM support_contribution_lesson_reviews m JOIN support_contributions c ON c.id=m.contribution_id WHERE m.status='pending' ORDER BY m.contribution_id LIMIT 1");
  if(!r)return {job:null};
  const [up]=await db.query("UPDATE support_contribution_lesson_reviews SET status='scoring' WHERE contribution_id=? AND status='pending'",[r.id]);
  if(!up.affectedRows)continue;
  const context=jsonObject(r.context_json);
  return {job:{id:r.id,lesson_kind:r.lesson_kind,lesson_id:r.lesson_id,lesson_url:context.lesson_url||lessonUrl(r.lesson_kind,r.lesson_id),minimum_score:Number(settings.feedback_min_score)||7,category:r.kind==='content_error'?'error':'idea',observation:old.redact(r.description),suggestion:old.redact(r.proposal),lang:r.lang}};
 }
 return {job:null};
}
async function complete(id,body){
 const settings=await getGameSettings(),manual=body?.status==='manual';
 const checked=manual?null:old.normalizeReview(body,settings.feedback_min_score),today=await day();
 const manualReason=typeof body?.reason==='string'?old.redact(body.reason.trim()):'';
 if(manual&&(manualReason.length<15||manualReason.length>600))throw fail('Manual review reason must be 15 to 600 characters');
 const result=manual?'manual':(checked.category==='needs_review'?'manual':checked.category);
 const conn=await db.getConnection();
 let response;
 let taskContext=null;
 try{
  await conn.beginTransaction();
  const [[row]]=await conn.query('SELECT user_id,status,lesson_kind,lesson_id FROM support_contribution_lesson_reviews WHERE contribution_id=? FOR UPDATE',[id]);
  if(!row)throw fail('Contribution not found',404);
  if(row.status!=='scoring'){await conn.commit();return {ok:true,status:row.status,late:true}}
  if(manual){
   await conn.query("UPDATE support_contribution_lesson_reviews SET status='manual',score=NULL,rubric_json=NULL,review_reason=?,credit_day=NULL,reviewed_at=NOW(),task_candidate=0,task_outline=NULL WHERE contribution_id=?",[manualReason,id]);
   await conn.query("UPDATE support_contributions SET status='reviewing' WHERE id=? AND status='new'",[id]);
   await conn.commit();
   return {ok:true,status:'manual',score:null,credit_awarded:false,task_candidate:false,task_created:false};
  }
  const [[used]]=await conn.query("SELECT COUNT(*) n FROM support_contribution_lesson_reviews WHERE user_id=? AND credit_day=? AND status IN ('approved','manual')",[row.user_id,today]);
  const credit=result==='approved'&&Number(used.n)<Math.min(10,settings.feedback_bonus_lessons_per_day)?today:null;
  await conn.query('UPDATE support_contribution_lesson_reviews SET status=?,score=?,rubric_json=?,review_reason=?,credit_day=?,reviewed_at=NOW(),task_candidate=?,task_outline=? WHERE contribution_id=?',[result,checked.score,JSON.stringify(checked.rubric),checked.reason,credit,checked.task_candidate?1:0,checked.task_outline,id]);
  if(result==='manual')await conn.query("UPDATE support_contributions SET status='reviewing' WHERE id=? AND status='new'",[id]);
  await conn.commit();
  response={ok:true,status:result,score:checked.score,credit_awarded:!!credit,task_candidate:!!checked.task_candidate,task_created:false};
  if(result==='approved'&&checked.task_candidate){
   taskContext={kind:row.lesson_kind,lessonId:row.lesson_id,url:lessonUrl(row.lesson_kind,row.lesson_id),review:checked};
  }
 }catch(e){await conn.rollback().catch(()=>{});throw e}
 finally{conn.release()}
 if(taskContext){
  try{response.task_created=await createLessonTask(id,taskContext.kind,taskContext.lessonId,taskContext.url,taskContext.review);}
  catch(e){console.error('[lesson-feedback] follow-up task creation failed',e.code||e.message);}
 }
 return response;
}
async function fallback(uid,id){
 const settings=await getGameSettings();
 if(!settings.feedback_unlock_enabled)throw fail('Rewards are disabled',409);
 const current=await status(uid,id);
 return {...current,still_processing:['pending','scoring'].includes(current.status)};
}
async function humanReview(adminId,id,body){
 const score=Number(body?.score),reason=typeof body?.reason==='string'?body.reason.trim():'';
 if(!Number.isInteger(score)||score<1||score>10||reason.length<15||reason.length>600)throw fail('Provide a score from 1–10 and an explanation');
 const conn=await db.getConnection(),today=await day(),settings=await getGameSettings();
 try{
  await conn.beginTransaction();
  const [[r]]=await conn.query('SELECT user_id,credit_day FROM support_contribution_lesson_reviews WHERE contribution_id=? FOR UPDATE',[id]);
  if(!r)throw fail('Contribution not found',404);
  const [[used]]=await conn.query("SELECT COUNT(*) n FROM support_contribution_lesson_reviews WHERE user_id=? AND credit_day=? AND status IN ('approved','manual') AND contribution_id<>?",[r.user_id,today,id]);
  const yes=!!body.approved,credit=yes&&Number(used.n)<Math.min(10,settings.feedback_bonus_lessons_per_day)?today:null;
  await conn.query('UPDATE support_contribution_lesson_reviews SET status=?,score=?,review_reason=?,credit_day=?,reviewed_at=NOW() WHERE contribution_id=?',[yes?'approved':'declined',score,reason,credit,id]);
  // A minor lesson-credit decision is not a major verified contribution: keep the existing Pro gift workflow separate.
  await conn.query("UPDATE support_contributions SET status=IF(status='new','reviewing',status),review_note=?,reviewed_by=?,reviewed_at=NOW() WHERE id=? AND status NOT IN ('rewarded','accepted')",[reason,adminId,id]);
  await conn.query('INSERT INTO support_contribution_events (contribution_id,admin_id,action,note) VALUES (?,?,?,?)',[id,adminId,yes?'lesson_approved':'lesson_declined',reason]);
  await conn.commit();return {ok:true,status:yes?'approved':'declined',credit_awarded:!!credit};
 }catch(e){await conn.rollback().catch(()=>{});throw e}finally{conn.release()}
}
module.exports={submit,status,mine,claim,complete,fallback,humanReview,bonusCount};
