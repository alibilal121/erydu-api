'use strict';
const fs=require('fs');const {isDeepStrictEqual:eq}=require('util');const {auditExercise}=require('/path/to/local/workspace/apps/erydu-api/scripts/audit-course-draft');
process.chdir('/path/to/local/workspace/apps/erydu-api');
const db=require('/path/to/local/workspace/apps/erydu-api/config/database');
const x=JSON.parse(fs.readFileSync('/path/to/local/workspace/staging/language-20261004/spanish-arabic-source.json','utf8'));
const items=x.units.flatMap(u=>u.lessons.flatMap(l=>l.exercises));
function obj(v){return typeof v==='string'?JSON.parse(v):v;}
(async()=>{const c=await db.getConnection();let backup;
try{
 await c.beginTransaction();
 const [live]=await c.query("SELECT e.* FROM exercises e JOIN lessons l ON l.id=e.lesson_id JOIN units u ON u.id=l.unit_id WHERE u.course_id='spanish-explorer' FOR UPDATE");
 if(live.length!==504||items.length!==504)throw Error('Exercise count mismatch');
 const mapped=new Map(live.map(e=>[e.id,e]));
 for(const e of items){
 const old=mapped.get(e.id);if(!old||old.type!==e.type)throw Error('ID/type mismatch '+e.id);
 if(!e.metadata.ar.question||!e.metadata.ar.hint||!e.metadata.ar.feedback)throw Error('Missing support '+e.id);
 e.metadata={...obj(old.metadata),...e.metadata};
 if(old.type==='word-order'){e.options=obj(old.options);e.correct_answer=old.correct_answer;if(obj(old.metadata)?.word_order_tokens)e.metadata.word_order_tokens=obj(old.metadata).word_order_tokens;}
 e.audio_url=old.audio_url;e.image_url=old.image_url;
 const problems=auditExercise(e).filter(i=>i[0]==='FAIL');if(problems.length)throw Error('Projected audit fails '+e.id+' '+JSON.stringify(problems));
 }
 fs.writeFileSync('/path/to/local/workspace/staging/language-20261004/spanish-projected.json',JSON.stringify(x));
 if(process.argv.includes('--check')){await c.rollback();console.log(JSON.stringify({status:'PREFLIGHT_OK',count:504,answerChanges:items.filter(e=>e.correct_answer!==mapped.get(e.id).correct_answer).length,preserve:'IDs/types/word-order tiles/recordings/images/progress'}));return;}
 backup='/path/to/local/workspace/backups/spanish-repair-arabic-'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z');
 fs.mkdirSync(backup,{recursive:true,mode:0o700});
 fs.writeFileSync(backup+'/exercises-before.json',JSON.stringify(live,null,2),{mode:0o600});
 fs.writeFileSync(backup+'/manifest.json',JSON.stringify({commit:'c040b4d4b1b99261fc18972a9b243ca16d0d18b1',dependencies:[172,173,174],preserved:'IDs/types/word-order tiles/recordings/images/progress',nativeReview:'pending'},null,2),{mode:0o600});
 for(const e of items){
 await c.query('UPDATE exercises SET question=?,options=?,correct_answer=?,hint=?,metadata=? WHERE id=?',[e.question,JSON.stringify(e.options),e.correct_answer,e.hint,JSON.stringify(e.metadata),e.id]);
 const [[r]]=await c.query('SELECT * FROM exercises WHERE id=?',[e.id]),old=mapped.get(e.id);
 if(r.question!==e.question||!eq(obj(r.options),e.options)||r.correct_answer!==e.correct_answer||r.hint!==e.hint||!eq(obj(r.metadata),e.metadata)||r.audio_url!==old.audio_url||r.image_url!==old.image_url||r.type!==old.type)throw Error('Readback mismatch '+e.id);
 }
 await c.commit();console.log(JSON.stringify({status:'COMMITTED',backup,count:504,commit:'c040b4d4b1b99261fc18972a9b243ca16d0d18b1',change:'review-pending repaired questions/options/answers/hints plus Arabic metadata',preserved:'IDs/types/recordings/images/progress'}));
}catch(e){await c.rollback();console.error(JSON.stringify({status:'ROLLED_BACK',error:e.message,backup}));process.exitCode=1;}finally{c.release();await db.end();}})();
