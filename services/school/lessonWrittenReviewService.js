'use strict';
const db=require('../../config/database'),crypto=require('crypto');
const parse=v=>typeof v==='string'?JSON.parse(v):v;
const fail=(m,s=400)=>Object.assign(Error(m),{status:s});
async function save(userId,lessonId,blockId,text,role){
 if(typeof text!=='string'||!text.trim()||text.length>12000)throw fail('اكتب إجابة لا تتجاوز 12000 حرف.');text=text.trim();
 const {content}=await require('./lessonActivityService').load(userId,lessonId,role);
 const b=(content?.blocks||[]).find(b=>b.id===blockId&&b.type==='custom.writing');if(!b)throw fail('السؤال غير موجود في الدرس المنشور.',404);
 const question=String(b.props?.prompt||b.props?.question||b.props?.title||blockId),reference=String(b.props?.sample||'');
 const hash=crypto.createHash('sha256').update(text).digest('hex'),c=await db.getConnection();
 try{await c.beginTransaction();
 // Shared lesson lock serializes the first submission and concurrent edits/reviews.
 await c.query('SELECT id FROM school_lessons WHERE id=? FOR UPDATE',[lessonId]);
 const [old]=await c.query('SELECT * FROM school_lesson_written_reviews WHERE user_id=? AND lesson_id=? AND block_id=? FOR UPDATE',[userId,lessonId,blockId]);
 if(!old.length)await c.query('INSERT INTO school_lesson_written_reviews (id,user_id,lesson_id,block_id,answer_text,answer_hash,question_text,reference_text) VALUES (?,?,?,?,?,?,?,?)',[crypto.randomUUID(),userId,lessonId,blockId,text,hash,question,reference]);
 else if(old[0].answer_hash!==hash)await c.query("UPDATE school_lesson_written_reviews SET answer_text=?,answer_hash=?,question_text=?,status='pending',is_correct=NULL,feedback=NULL,ai_json=NULL,reviewer_id=NULL,reviewed_at=NULL,version=version+1 WHERE id=?",[text,hash,question,old[0].id]);
 if(!old.length||old[0].answer_hash!==hash)await c.query('INSERT INTO lesson_block_answers (user_id,lesson_id,block_id,is_correct,answer_json) VALUES (?,?,?,0,?) ON DUPLICATE KEY UPDATE is_correct=0,answer_json=VALUES(answer_json),updated_at=NOW()',[userId,lessonId,blockId,JSON.stringify({text,grading:'ungraded',status:'saved'})]);
 await c.commit();
 }catch(e){await c.rollback();throw e}finally{c.release()}
 return {ok:true,saved:true,is_correct:null,review_status:'pending',...await require('./lessonActivityService').state(userId,lessonId,role)};
}
async function settings(enabled){if(enabled!==undefined){if(typeof enabled!=='boolean')throw fail('Boolean required');await db.query('UPDATE school_lesson_review_settings SET ai_enabled=? WHERE id=1',[enabled?1:0]);}const [rows]=await db.query('SELECT ai_enabled FROM school_lesson_review_settings WHERE id=1');return {ai_enabled:!!rows[0]?.ai_enabled,human_required:true};}
async function list(status='pending',page=0){if(!['pending','reviewed','all'].includes(status))throw fail('Invalid status');const limit=50,offset=Math.max(0,Math.min(100000,Number(page)||0))*limit;
 const [rows]=await db.query(`SELECT r.*,l.title_ar AS lesson_title,l.term_id FROM school_lesson_written_reviews r JOIN school_lessons l ON l.id=r.lesson_id ${status==='all'?'':'WHERE r.status=?'} ORDER BY r.updated_at DESC LIMIT ? OFFSET ?`,[...(status==='all'?[]:[status]),limit,offset]);
 return rows.map(r=>({...r,ai:r.ai_json?parse(r.ai_json):null,ai_json:undefined}));}
async function human(id,reviewer,data){if(typeof data.is_correct!=='boolean'||typeof data.feedback!=='string'||!data.feedback.trim()||data.feedback.length>12000)throw fail('حدد صحة الإجابة وأضف ملاحظات التصحيح.');
 const c=await db.getConnection();let row;try{await c.beginTransaction();const [initial]=await c.query('SELECT lesson_id FROM school_lesson_written_reviews WHERE id=?',[id]);if(!initial[0])throw fail('الإجابة غير موجودة.',404);
 await c.query('SELECT id FROM school_lessons WHERE id=? FOR UPDATE',[initial[0].lesson_id]);
 const [rows]=await c.query('SELECT * FROM school_lesson_written_reviews WHERE id=? FOR UPDATE',[id]);row=rows[0];if(row.version!==Number(data.version))throw fail('تغيّرت الإجابة؛ حدّث الصفحة قبل التصحيح.',409);
 const revised={is_correct:data.is_correct,feedback:data.feedback.trim()};
 await c.query('INSERT INTO school_lesson_review_audit (id,review_id,reviewer_id,previous_json,revised_json) VALUES (?,?,?,?,?)',[crypto.randomUUID(),id,reviewer,JSON.stringify({is_correct:row.is_correct,feedback:row.feedback,version:row.version}),JSON.stringify(revised)]);
 await c.query("UPDATE school_lesson_written_reviews SET status='reviewed',is_correct=?,feedback=?,reviewer_id=?,reviewed_at=NOW(),version=version+1 WHERE id=?",[data.is_correct?1:0,revised.feedback,reviewer,id]);
 await c.query('UPDATE lesson_block_answers SET is_correct=?,answer_json=?,updated_at=NOW() WHERE user_id=? AND lesson_id=? AND block_id=?',[data.is_correct?1:0,JSON.stringify({text:row.answer_text,grading:'human',status:'reviewed',feedback:revised.feedback}),row.user_id,row.lesson_id,row.block_id]);await c.commit();
 }catch(e){await c.rollback();throw e}finally{c.release()}
 const xp=data.is_correct?await require('./lessonTaskRewards').award(row.user_id,row.lesson_id,'writing:'+row.block_id):0;
 return {ok:true,xp_earned:xp};
}
async function ai(id,data){if(!(await settings()).ai_enabled)throw fail('التصحيح بالذكاء الاصطناعي متوقف.',409);
 if(typeof data.reference!=='string'||!data.reference.trim()||data.reference.length>12000)throw fail('أضف إجابة مرجعية معتمدة أولاً.');
 const [rows]=await db.query('SELECT * FROM school_lesson_written_reviews WHERE id=?',[id]);const row=rows[0];if(!row)throw fail('الإجابة غير موجودة.',404);if(row.version!==Number(data.version))throw fail('تغيّرت الإجابة؛ حدّث الصفحة.',409);
 const paper={title:row.question_text,verified:true,max_score:100,groups:[{answer_count:1,questions:[{id:'response',text:row.question_text,reference:data.reference.trim(),points:100}]}]};
 const result=await require('./writtenExamGrader').grade(paper,{response:row.answer_text});
 const [saved]=await db.query('UPDATE school_lesson_written_reviews SET reference_text=?,ai_json=?,version=version+1 WHERE id=? AND version=?',[data.reference.trim(),JSON.stringify(result),id,row.version]);
 if(!saved.affectedRows)throw fail('تغيّرت الإجابة أثناء التقييم؛ لم تُنشر النتيجة.',409);
 return {ok:true,ai:result,requires_human_review:true};
}
module.exports={save,list,settings,human,ai};
