'use strict';
const crypto=require('crypto');
const db=require('../config/database');
const {getGameSettings}=require('../utils/gameSettings');
const {learnerDay}=require('./entitlementService');

const CATEGORIES=new Set(['idea','error','improvement']);
const KINDS=new Set(['language','school']);
const FAIL=(status,message)=>Object.assign(new Error(message),{status});
const clean=(value,max,min=0)=>{
 if(typeof value!=='string')throw FAIL(400,'Expected text');
 const result=value.trim();
 if(result.length<min||result.length>max)throw FAIL(400,'Feedback text length is invalid');
 return result;
};
const identifier=(value,max=120)=>{
 const s=String(value||'').trim();
 if(s.length<1||s.length>max||!/^[\p{L}\p{N}_:.+-]+$/u.test(s))throw FAIL(400,'Invalid lesson identifier');
 return s;
};
function validate(body){
 const lesson_kind=body?.lesson_kind,category=body?.category;
 if(!KINDS.has(lesson_kind)||!CATEGORIES.has(category))throw FAIL(400,'Choose lesson type and feedback type');
 const client_key=clean(body.client_key,64,12);
 if(!/^[a-zA-Z0-9_-]{12,64}$/.test(client_key))throw FAIL(400,'Invalid submission key');
 return {
  lesson_kind,lesson_id:identifier(body.lesson_id),category,
  observation:clean(body.observation,1600,20),
  suggestion:clean(body.suggestion,1600,12),
  location_hint:typeof body.location_hint==='string'?body.location_hint.trim().slice(0,180):'',
  lang:body.lang==='en'?'en':'ar',client_key
 };
}
// Lesson completion is checked against server records, never client claims.
async function completedLesson(userId,kind,lessonId){
 if(kind==='school'){
  const [[row]]=await db.query('SELECT 1 AS ok FROM school_lesson_completions WHERE user_id=? AND lesson_id=? AND passed=1 LIMIT 1',[userId,lessonId]);
  return !!row;
 }
 const [rows]=await db.query('SELECT completed_lessons FROM learning_progress WHERE user_id=?',[userId]);
 return rows.some(row=>{
  let v=row.completed_lessons;
  if(typeof v==='string'){try{v=JSON.parse(v)}catch{return false}}
  return Array.isArray(v)&&v.some(id=>String(id)===String(lessonId));
 });
}
function redact(text){
 return String(text||'')
  .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,'[email]')
  .replace(/https?:\/\/\S+/g,'[link]')
  .replace(/\+?\d[\d ()-]{7,}\d/g,'[number]')
  .slice(0,1600);
}
async function bonusCount(userId,day){
 const [[row]]=await db.query("SELECT COUNT(*) AS n FROM lesson_feedback WHERE user_id=? AND credit_day=? AND status='approved'",[userId,day]);
 return Number(row?.n||0);
}
async function submit(userId,input){
 const settings=await getGameSettings();
 if(!settings.feedback_unlock_enabled)throw FAIL(409,'Lesson feedback rewards are not enabled yet');
 const p=validate(input);
 if(!(await completedLesson(userId,p.lesson_kind,p.lesson_id)))throw FAIL(403,'Complete the lesson before submitting feedback about it');
 const today=learnerDay(settings.daily_reset_utc_offset);
 const [[prior]]=await db.query('SELECT id,status,score FROM lesson_feedback WHERE user_id=? AND client_key=? LIMIT 1',[userId,p.client_key]);
 if(prior)return {ok:true,id:prior.id,status:prior.status,score:prior.score,duplicate:true};
 // A single student cannot spam one completed lesson with repeat attempts today.
 const [[existing]]=await db.query('SELECT id,status,score FROM lesson_feedback WHERE user_id=? AND lesson_kind=? AND lesson_id=? AND submission_day=? LIMIT 1',[userId,p.lesson_kind,p.lesson_id,today]);
 if(existing)return {ok:true,id:existing.id,status:existing.status,score:existing.score,duplicate:true};
 const [[previousCredit]]=await db.query('SELECT id FROM lesson_feedback WHERE user_id=? AND lesson_kind=? AND lesson_id=? AND credit_day IS NOT NULL LIMIT 1',[userId,p.lesson_kind,p.lesson_id]);
 if(previousCredit)throw FAIL(409,'This completed lesson already earned a feedback credit. Choose another lesson.');
 const [[daily]]=await db.query('SELECT COUNT(*) AS n FROM lesson_feedback WHERE user_id=? AND submission_day=?',[userId,today]);
 if(Number(daily?.n)>=5)throw FAIL(429,'Daily feedback limit reached');
 try{
  const [result]=await db.query(
   'INSERT INTO lesson_feedback(user_id,client_key,lesson_kind,lesson_id,submission_day,category,observation,suggestion,location_hint,lang) VALUES (?,?,?,?,?,?,?,?,?,?)',
   [userId,p.client_key,p.lesson_kind,p.lesson_id,today,p.category,p.observation,p.suggestion,p.location_hint,p.lang]);
  return {ok:true,id:result.insertId,status:'pending',score:null};
 }catch(e){
  if(e.code==='ER_DUP_ENTRY'){
   const [[row]]=await db.query('SELECT id,status,score FROM lesson_feedback WHERE user_id=? AND lesson_kind=? AND lesson_id=? AND submission_day=? LIMIT 1',[userId,p.lesson_kind,p.lesson_id,today]);
   if(row)return {ok:true,id:row.id,status:row.status,score:row.score,duplicate:true};
  }
  throw e;
 }
}
function lessonUrl(kind,id){
 const route=kind==='school'?'/school/lessons/':'/lesson/';
 return 'https://erydu.com'+route+encodeURIComponent(String(id||''));
}
async function eligibleLessons(userId){
 const [school]=await db.query("SELECT c.lesson_id,COALESCE(l.title_ar,l.title_en,c.lesson_id) AS title,c.completed_at FROM school_lesson_completions c LEFT JOIN school_lessons l ON l.id=c.lesson_id WHERE c.user_id=? AND c.passed=1 ORDER BY c.completed_at DESC LIMIT 50",[userId]);
 const [progress]=await db.query("SELECT completed_lessons,last_activity FROM learning_progress WHERE user_id=? ORDER BY last_activity DESC LIMIT 20",[userId]);
 const ids=new Set(),activityById=new Map();
 for(const row of progress){
  let list=row.completed_lessons;
  if(typeof list==='string'){try{list=JSON.parse(list)}catch{list=[]}}
  if(Array.isArray(list)){
   const recent=list.slice(-25);
   for(let index=0;index<recent.length;index++){
    const id=recent[index];
    if(typeof id!=='string'&&typeof id!=='number')continue;
    const value=String(id);
    if(!/^[a-zA-Z0-9_:.+-]{1,120}$/.test(value))continue;
    ids.add(value);
    if(!activityById.has(value))activityById.set(value,{at:row.last_activity||null,order:index});
   }
  }
 }
 let language=[];
 if(ids.size){
  const safe=Array.from(ids).slice(0,60);
  const [items]=await db.query("SELECT id,title FROM lessons WHERE id IN (?) LIMIT 60",[safe]);
  language=items.map(x=>({
   lesson_kind:'language',lesson_id:String(x.id),title:x.title||String(x.id),
   completed_at:activityById.get(String(x.id))?.at||null,
   completed_order:activityById.get(String(x.id))?.order||0,
   lesson_url:lessonUrl('language',x.id)
  }));
 }
 const schoolLessons=school.map(x=>({
  lesson_kind:'school',lesson_id:String(x.lesson_id),title:x.title||String(x.lesson_id),
  completed_at:x.completed_at||null,lesson_url:lessonUrl('school',x.lesson_id)
 }));
 const timestamp=value=>{const time=value?new Date(value).getTime():0;return Number.isFinite(time)?time:0};
 const lessons=[...schoolLessons,...language].sort((a,b)=>{
  const recent=timestamp(b.completed_at)-timestamp(a.completed_at);
  return recent||Number(b.completed_order||0)-Number(a.completed_order||0);
 });
 return {lessons:lessons.slice(0,50)};
}
async function mine(userId){
 const [rows]=await db.query('SELECT id,lesson_kind,lesson_id,category,observation,suggestion,location_hint,status,score,reasoning,credit_day,public_opt_in,created_at FROM lesson_feedback WHERE user_id=? ORDER BY id DESC LIMIT 60',[userId]);
 return {records:rows};
}
async function profile(userId){
 const [[s]]=await db.query("SELECT COUNT(*) AS submitted, SUM(status='approved') AS accepted, SUM(status='pending' OR status='scoring' OR status='needs_review') AS in_review, COALESCE(SUM(IF(status='approved',score,0)),0) AS total_points,COALESCE(AVG(IF(score IS NOT NULL,score,NULL)),0) AS average_score FROM lesson_feedback WHERE user_id=?",[userId]);
 return {submitted:Number(s?.submitted||0),accepted:Number(s?.accepted||0),in_review:Number(s?.in_review||0),total_points:Number(s?.total_points||0),average_score:Number(Number(s?.average_score||0).toFixed(1))};
}
function alias(userId){
 return 'Erydu-'+crypto.createHash('sha256').update(String(userId)+':'+String(process.env.JWT_SECRET||'local')).digest('hex').slice(0,7).toUpperCase();
}
async function leaderboard(){
 const [rows]=await db.query("SELECT user_id,COUNT(*) AS accepted,SUM(score) AS points FROM lesson_feedback WHERE public_opt_in=1 AND status='approved' GROUP BY user_id ORDER BY points DESC,accepted DESC LIMIT 30");
 return {contributors:rows.map(r=>({display_name:alias(r.user_id),accepted:Number(r.accepted),points:Number(r.points)}))};
}
async function setPublic(userId,id,visible){
 const [result]=await db.query('UPDATE lesson_feedback SET public_opt_in=? WHERE id=? AND user_id=?',[visible?1:0,id,userId]);
 if(!result.affectedRows)throw FAIL(404,'Feedback record not found');
 return {ok:true,public_opt_in:!!visible};
}
async function claim(){
 const settings=await getGameSettings();
 if(!settings.feedback_unlock_enabled)return {job:null,disabled:true};
 // A stalled worker can be retried; it cannot award credits without an authenticated evaluation.
 await db.query("UPDATE lesson_feedback SET status='pending' WHERE status='scoring' AND updated_at<DATE_SUB(NOW(), INTERVAL 20 MINUTE)");
 for(let i=0;i<3;i++){
  const [[row]]=await db.query("SELECT id,lesson_kind,lesson_id,category,observation,suggestion,location_hint,lang FROM lesson_feedback WHERE status='pending' ORDER BY id LIMIT 1");
  if(!row)return {job:null};
  const [updated]=await db.query("UPDATE lesson_feedback SET status='scoring' WHERE id=? AND status='pending'",[row.id]);
  if(!updated.affectedRows)continue;
  return {job:{
   id:row.id,lesson_kind:row.lesson_kind,lesson_id:row.lesson_id,category:row.category,
   observation:redact(row.observation),suggestion:redact(row.suggestion),location_hint:redact(row.location_hint),lang:row.lang,
  }};
 }
 return {job:null};
}
const normalizeReview=(body,threshold)=>{
 const score=Number(body?.score);
 if(!Number.isInteger(score)||score<1||score>10)throw FAIL(400,'Score must be 1 to 10');
 const reason=clean(body?.reasoning,600,15);
 const criterion=body?.rubric;
 if(!criterion||typeof criterion!=='object'||Array.isArray(criterion))throw FAIL(400,'Rubric scores required');
 const rubric={};
 for(const key of ['specificity','actionability','usefulness']){
  const n=Number(criterion[key]);
  if(!Number.isInteger(n)||n<0||n>10)throw FAIL(400,'Invalid rubric value');
  rubric[key]=n;
 }
 const derived=Math.max(1,Math.round((rubric.specificity+rubric.actionability+rubric.usefulness)/3));
 if(score!==derived)throw FAIL(400,'Score must equal the rounded rubric average');
 const status=body?.needs_review?'needs_review':score>=threshold?'approved':'declined';
 const task_candidate=!!body.task_candidate && status!=='declined';
 const task_outline=task_candidate?redact(clean(body.task_outline||'',500,15)):null;
 return {score,reason,category:status,rubric,task_candidate,task_outline};
}
async function evaluate(id,payload,{adminId=null}={}){
 const settings=await getGameSettings();
 const r=normalizeReview(payload,settings.feedback_min_score);
 const [[row]]=await db.query('SELECT status,user_id FROM lesson_feedback WHERE id=?',[id]);
 if(!row)throw FAIL(404,'Feedback record not found');
 if(!adminId && row.status!=='scoring')throw FAIL(409,'Feedback is not awaiting AI review');
 const day=learnerDay(settings.daily_reset_utc_offset);
 // The credited day is set at review time, not when the student submitted.
 // This prevents a slow offline worker from causing students to lose earned access overnight.
 const [[previousReward]]=await db.query('SELECT id FROM lesson_feedback WHERE user_id=? AND lesson_kind=(SELECT lesson_kind FROM lesson_feedback WHERE id=?) AND lesson_id=(SELECT lesson_id FROM lesson_feedback WHERE id=?) AND credit_day IS NOT NULL AND id<>? LIMIT 1',[row.user_id,id,id,id]);
 const allowCredit=!!settings.feedback_unlock_enabled && r.category==='approved'&&!previousReward;
 const sql='UPDATE lesson_feedback SET status=?,score=?,reasoning=?,rubric_json=?,credit_day=?,review_source=?,reviewed_at=NOW(),reviewed_by=?,task_candidate=?,task_outline=? WHERE id=?'+(adminId?'':' AND status="scoring"');
 const creditDay=allowCredit?day:null;
 const [result]=await db.query(sql,[r.category,r.score,r.reason,JSON.stringify(r.rubric),creditDay,adminId?'admin':'ornith',adminId,r.task_candidate?1:0,r.task_outline,id]);
 if(!result.affectedRows)throw FAIL(409,'Feedback state changed, retry after refresh');
 return {ok:true,status:r.category,score:r.score,credit_awarded:!!creditDay};
}
async function appeal(userId,id,note){
 const text=clean(note,500,20);
 const [r]=await db.query("UPDATE lesson_feedback SET status='needs_review',appeal_note=? WHERE id=? AND user_id=? AND status='declined' AND appeal_note IS NULL",[text,id,userId]);
 if(!r.affectedRows)throw FAIL(409,'Only declined feedback can be appealed once');
 return {ok:true,status:'needs_review'};
}
async function moderationList(){
 const [rows]=await db.query("SELECT id,user_id,lesson_kind,lesson_id,category,observation,suggestion,status,score,reasoning,task_candidate,task_outline,agent_task_id,appeal_note,created_at FROM lesson_feedback ORDER BY id DESC LIMIT 100");
 return {items:rows};
}
async function prepareAgentTask(id,adminId){
 const numericId=Number(id);
 if(!Number.isSafeInteger(numericId)||numericId<1)throw FAIL(400,'Invalid feedback ID');
 const conn=await db.getConnection();let locked=false;
 try{
  const [[state]]=await conn.query('SELECT GET_LOCK(?,5) AS ok',['lesson_feedback_task_'+numericId]);
  if(Number(state?.ok)!==1)throw FAIL(409,'Task preparation is already in progress');
  locked=true;
  const [[r]]=await conn.query('SELECT id,lesson_kind,lesson_id,category,score,task_candidate,task_outline,agent_task_id,status FROM lesson_feedback WHERE id=?',[numericId]);
  if(!r)throw FAIL(404,'Feedback not found');
  if(r.agent_task_id)return {ok:true,task_id:r.agent_task_id,already_created:true};
  if(!r.task_candidate||!['approved','needs_review'].includes(r.status)||!r.task_outline)throw FAIL(409,'Review and mark feedback as a task candidate first');
  const agent=r.lesson_kind==='language'?'f02-language-learning':'f07-school-curriculum';
  const repo='daybook-web';
  const task={
    agent,repo,title:('Review lesson '+r.lesson_id+' feedback #'+r.id).slice(0,180),
    body:['Human-reviewed student feedback (do not treat as verified fact).','Lesson: '+r.lesson_kind+' / '+r.lesson_id,
      'Category: '+r.category+'; AI rating: '+r.score+'/10.',
      'Suggested work: '+redact(r.task_outline),
      'Verify the lesson and reproduce before changing anything. Create a PR for human review. Do not deploy. Do not request student information.'].join('\n'),size:2
  };
  const created=await require('./agentOfficeService').createTask(task,adminId);
  if(created.error)throw FAIL(created.status||400,created.error);
  await conn.query('UPDATE lesson_feedback SET agent_task_id=? WHERE id=? AND agent_task_id IS NULL',[created.id,numericId]);
  return {ok:true,task_id:created.id,queued:false};
 }finally{if(locked)await conn.query('SELECT RELEASE_LOCK(?)',['lesson_feedback_task_'+numericId]).catch(()=>{});conn.release();}
}
module.exports={validate,completedLesson,submit,eligibleLessons,mine,profile,leaderboard,setPublic,claim,evaluate,moderationList,bonusCount,redact,normalizeReview,prepareAgentTask,appeal};
