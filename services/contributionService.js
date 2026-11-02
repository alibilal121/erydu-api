'use strict';
const db=require('../config/database');
const crypto=require('crypto');
const fail=(message,status=400)=>Object.assign(Error(message),{status});
const KINDS=new Set(['content_error','app_problem','idea']);
const STATES=new Set(['reviewing','accepted','duplicate','declined']);
const text=(v,n,required=false)=>{if(typeof v!=='string'){if(required)throw fail('Required text is missing');return ''}v=v.trim();if(v.length>n)throw fail('Text is too long');if(required&&!v)throw fail('Required text is missing');return v};
async function context(userId){
 const [[student]]=await db.query(`SELECT c.grade_id,c.branch_id,g.name_ar grade_ar,g.name_en grade_en,br.name_ar branch_ar,br.name_en branch_en FROM school_student_curriculum c JOIN school_grades g ON g.id=c.grade_id LEFT JOIN school_branches br ON br.id=c.branch_id WHERE c.user_id=? LIMIT 1`,[userId]);
 const books=[];
 if(student){
  const [terms]=await db.query(`SELECT t.id,t.name_ar,t.name_en,s.name_ar subject_ar,s.name_en subject_en FROM school_terms t JOIN school_subjects s ON s.id=t.subject_id WHERE t.grade_id=? AND (t.branch_id IS NULL OR t.branch_id=?) ORDER BY s.code,t.rank_order`,[student.grade_id,student.branch_id]);
  const [lessons]=await db.query(`SELECT l.id,l.term_id,l.title_ar,l.title_en FROM school_lessons l JOIN school_terms t ON t.id=l.term_id LEFT JOIN school_units u ON u.id=l.unit_id WHERE t.grade_id=? AND (t.branch_id IS NULL OR t.branch_id=?) AND l.status='published' ORDER BY COALESCE(u.rank_order,0),l.rank_order,l.code`,[student.grade_id,student.branch_id]);
  for(const t of terms)books.push({key:'school:'+t.id,title_ar:t.subject_ar+' · '+t.name_ar,title_en:t.subject_en+' · '+t.name_en,lessons:lessons.filter(l=>l.term_id===t.id)});
 }
 const [owned]=await db.query(`SELECT DISTINCT b.id,b.title_ar,b.title_en,b.grade_id,g.name_ar grade_ar,g.name_en grade_en FROM marketplace_books b LEFT JOIN school_grades g ON g.id=b.grade_id JOIN marketplace_purchases p ON p.book_id=b.id AND p.user_id=? WHERE b.status='published' ORDER BY b.title_ar`,[userId]);
 if(owned.length){
  const [lessons]=await db.query(`SELECT l.id,l.book_id,l.title_ar,l.title_en FROM marketplace_book_lessons l WHERE l.book_id IN (?) AND l.status='published' ORDER BY l.rank_order,l.id`,[owned.map(b=>b.id)]);
  for(const b of owned)books.push({key:'market:'+b.id,title_ar:b.title_ar,title_en:b.title_en,grade_id:b.grade_id,grade_ar:b.grade_ar,grade_en:b.grade_en,lessons:lessons.filter(l=>l.book_id===b.id)});
 }
 return {student:student||null,books};
}
function validate(body,ctx){
 const kind=body.kind;if(!KINDS.has(kind))throw fail('Choose a report type');
 const out={kind,title:text(body.title,180,true),description:text(body.description,6000,true),proposal:text(body.proposal,4000,true),evidence:text(body.evidence,4000),page_reference:text(body.page_reference,180),book_reference:text(body.book_reference,300),lang:body.lang==='en'?'en':'ar',client_key:text(body.client_key,64,true)};
 if(!/^[a-zA-Z0-9_-]{12,64}$/.test(out.client_key))throw fail('Invalid submission key');
 if(out.description.length<20)throw fail('Please describe the problem or idea in more detail');
 if(kind==='content_error'){
  const b=ctx.books.find(b=>b.key===body.book_key),l=b?.lessons.find(l=>l.id===body.lesson_id);
  if(!b||!l)throw fail('Choose a book and lesson available to your account',403);
  if(!out.page_reference||!out.book_reference||!out.evidence)throw fail('Include the book edition, page/question and supporting evidence');
  if(b.key.startsWith('school:')&&!ctx.student?.grade_id)throw fail('Choose your school grade first',409);
  out.book_key=b.key;out.lesson_id=l.id;
  out.grade_id=b.grade_id||ctx.student?.grade_id||null;out.branch_id=b.grade_id&&b.grade_id!==ctx.student?.grade_id?null:ctx.student?.branch_id||null;
  out.context_json=JSON.stringify({student:ctx.student,book:{key:b.key,title_ar:b.title_ar,title_en:b.title_en,grade_id:out.grade_id,grade_ar:b.grade_ar||ctx.student?.grade_ar,grade_en:b.grade_en||ctx.student?.grade_en},lesson:{id:l.id,title_ar:l.title_ar,title_en:l.title_en}});
 }else {out.book_key=null;out.lesson_id=null;out.grade_id=ctx.student?.grade_id||null;out.branch_id=ctx.student?.branch_id||null;out.context_json=null}
 return out;
}
async function create(userId,body){
 const r=validate(body,await context(userId));
 const [result]=await db.query(`INSERT INTO support_contributions (user_id,client_key,kind,title,description,proposal,evidence,grade_id,branch_id,book_key,lesson_id,context_json,book_reference,page_reference,lang) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)`,[userId,r.client_key,r.kind,r.title,r.description,r.proposal,r.evidence,r.grade_id,r.branch_id,r.book_key,r.lesson_id,r.context_json,r.book_reference,r.page_reference,r.lang]);
 return {ok:true,id:result.insertId};
}
async function mine(userId){const [rows]=await db.query('SELECT * FROM support_contributions WHERE user_id=? ORDER BY id DESC LIMIT 100',[userId]);return rows}
async function list({status='all',search=''}={}){
 if(!['all','new','reviewing','accepted','duplicate','declined','rewarded'].includes(status))throw fail('Invalid status');
 const params=[];let where='1=1';
 if(status!=='all'){where+=' AND r.status=?';params.push(status)}
 if(search){where+=' AND (r.title LIKE ? OR u.username LIKE ? OR r.id=?)';params.push('%'+text(search,180)+'%','%'+search+'%',Number(search)||0)}
 const [rows]=await db.query(`SELECT r.*,u.username,m.score AS lesson_score,m.status AS lesson_review_status,m.credit_day AS lesson_credit_day,m.lesson_kind FROM support_contributions r JOIN users u ON u.id=r.user_id LEFT JOIN support_contribution_lesson_reviews m ON m.contribution_id=r.id WHERE ${where} ORDER BY r.id DESC LIMIT 200`,params);return rows;
}
async function messages(id,userId=null){
 const [reports]=await db.query('SELECT id FROM support_contributions WHERE id=?'+(userId?' AND user_id=?':''),userId?[id,userId]:[id]);
 if(!reports.length)throw fail('Report not found',404);
 const [rows]=await db.query(`SELECT m.id,m.body,m.created_at,(m.author_id=r.user_id) AS from_learner FROM support_contribution_messages m JOIN support_contributions r ON r.id=m.contribution_id WHERE m.contribution_id=? ORDER BY m.id LIMIT 200`,[id]);return rows;
}
async function reply(id,userId,body){
 const message=text(body,4000,true);
 const [r]=await db.query('INSERT INTO support_contribution_messages (contribution_id,author_id,body) SELECT id,?,? FROM support_contributions WHERE id=? AND user_id=?',[userId,message,id,userId]);
 if(!r.affectedRows)throw fail('Report not found',404);
 await db.query("UPDATE support_contributions SET status=IF(status='new','new',IF(status='reviewing','reviewing',status)),updated_at=NOW() WHERE id=?",[id]);
 return {ok:true};
}
async function decision(id,adminId,body){
 if(!STATES.has(body.status))throw fail('Invalid review status');
 const note=text(body.note,4000,true),issue=text(body.issue_key,120).normalize('NFKC').replace(/\s+/gu,'-');
 if(body.status==='accepted'&&!/^[\p{L}\p{N}\p{M}:_-]{3,120}$/u.test(issue))throw fail('Set an issue key using 3–120 letters, numbers, colons, hyphens or underscores.');
 const c=await db.getConnection();let report;
 try{
  await c.beginTransaction();
  [[report]]=await c.query('SELECT * FROM support_contributions WHERE id=? FOR UPDATE',[id]);
  if(!report)throw fail('Report not found',404);
  if(report.status==='rewarded')throw fail('Rewarded reports cannot be changed',409);
  let duplicate=null;
  if(body.status==='duplicate'){
   duplicate=Number(body.duplicate_of);if(!Number.isSafeInteger(duplicate)||duplicate<=0||duplicate===Number(id))throw fail('Choose the original report ID');
   const [original]=await c.query('SELECT id FROM support_contributions WHERE id=?',[duplicate]);if(!original.length)throw fail('Original report not found');
  }
  await c.query('UPDATE support_contributions SET status=?,review_note=?,issue_key=?,duplicate_of=?,reviewed_by=?,reviewed_at=NOW() WHERE id=?',[body.status,note,body.status==='accepted'?issue:null,duplicate,adminId,id]);
  await c.query('INSERT INTO support_contribution_events (contribution_id,admin_id,action,note) VALUES (?,?,?,?)',[id,adminId,body.status,note]);
  await c.commit();
 }catch(e){await c.rollback();throw e}finally{c.release()}
 await inform(report.user_id,report.lang,id,body.status,note);return {ok:true};
}
async function inform(userId,lang,id,status,note){
 const ar=lang!=='en';
 const labels=ar?{reviewing:'قيد المراجعة',accepted:'مقبولة',duplicate:'مكررة',declined:'غير مقبولة',rewarded:'تم منح المكافأة'}:{reviewing:'Under review',accepted:'Accepted',duplicate:'Duplicate',declined:'Declined',rewarded:'Reward granted'};
 try{return await require('./notificationService').notify(userId,{type:'support_contribution',category:'system',override:{title:ar?'تحديث مساهمتك في إريدو':'Your Erydu contribution',body:(labels[status]||status)+' — #'+id+'\n'+note,icon:'🎁',action_url:'/support?tab=contributions&report='+id}})}catch(e){console.error('[contribution notification]',e.message)}
}
async function reward(id,adminId){
 const c=await db.getConnection();let report;
 try{
  await c.beginTransaction();
  [[report]]=await c.query('SELECT * FROM support_contributions WHERE id=? FOR UPDATE',[id]);
  if(!report)throw fail('Report not found',404);
  if(report.status==='rewarded'){await c.commit();return {ok:true,already_rewarded:true}}
  if(report.status!=='accepted'||!report.issue_key||report.duplicate_of)throw fail('Accept and verify this contribution before rewarding',409);
  const [[user]]=await c.query('SELECT id,(suspended_at IS NOT NULL) AS suspended,(deletion_requested_at IS NOT NULL) AS deletion_requested FROM users WHERE id=? FOR UPDATE',[report.user_id]);
  if(!user||user.suspended||user.deletion_requested)throw fail('Account is unavailable',409);
  await c.query('INSERT INTO support_contribution_rewards (contribution_id,user_id,issue_key,days,granted_by) VALUES (?,?,?,30,?)',[id,report.user_id,report.issue_key,adminId]);
  await c.query("UPDATE support_contributions SET status='rewarded',reviewed_by=?,reviewed_at=NOW() WHERE id=?",[adminId,id]);
  await c.query("INSERT INTO support_contribution_events (contribution_id,admin_id,action,note) VALUES (?,?,'rewarded','30 days Pro credit')",[id,adminId]);
  await c.commit();
 }catch(e){await c.rollback();if(e.code==='ER_DUP_ENTRY')throw fail('This issue has already received its reward',409);throw e}finally{c.release()}
 const note=report.lang==='en'?'You earned 30 days of Pro. If you already have Pro, the gift is saved and starts when your current membership ends.':'حصلت على 30 يومًا من Pro. إذا كان اشتراكك فعالًا، تُحفظ الهدية وتبدأ عند انتهاء عضويتك الحالية.';
 await inform(report.user_id,report.lang,id,'rewarded',note);
 return {ok:true,days:30};
}
module.exports={context,validate,create,mine,list,messages,reply,decision,reward};
