'use strict';
const fs=require('fs');
const {isDeepStrictEqual}=require('util');
function equal(actual,expected){if(actual!==null&&typeof actual==='object'&&typeof expected==='string'){try{return isDeepStrictEqual(actual,JSON.parse(expected));}catch{return false;}}return String(actual)===String(expected);}
process.chdir('/path/to/local/workspace/apps/erydu-api');
const db=require('/path/to/local/workspace/apps/erydu-api/config/database');
const files=[
'/path/to/local/workspace/staging/language-20261004/japanese/docs/agents/reports/school-lesson-author/JAPANESE-N5-CONTENT/complete-beginner-draft.json',
'/path/to/local/workspace/staging/language-20261004/korean/docs/agents/reports/school-lesson-author/KOREAN-TOPIK1-CONTENT/complete-beginner-draft.json'];
const allowed={
courses:['id','language','name','description','icon','level','is_published','name_ar','description_ar','language_ar','level_ar','name_target'],
units:['id','course_id','title','description','order_number','vocab_count','title_ar','description_ar','title_target'],
lessons:['id','unit_id','title','description','order_number','type','xp_reward','estimated_time','title_ar','description_ar','title_target'],
exercises:['id','lesson_id','type','question','options','correct_answer','audio_url','metadata','image_url','hint','difficulty','xp_reward','order_number'],
vocabulary:['id','course_id','word','translation','pronunciation','example_sentence','example_translation','audio_url','translation_ar','example_translation_ar','order_number'],
guidebooks:['id','unit_id','title','grammar_notes','key_phrases','tips','title_ar','grammar_notes_ar','key_phrases_ar','tips_ar']};
const rows=Object.fromEntries(Object.keys(allowed).map(k=>[k,[]]));
for(const file of files){
 const x=JSON.parse(fs.readFileSync(file,'utf8'));
 rows.courses.push({...x.course,is_published:1,icon:x.course.language==='Japanese'?'🇯🇵':'🇰🇷'});
 let vi=0;
 for(const u of x.units){
 rows.units.push({...u,course_id:x.course.id,vocab_count:u.vocabulary.length});
 for(const l of u.lessons){
 rows.lessons.push({...l,unit_id:u.id,type:'regular'});
 for(const e of l.exercises)rows.exercises.push({...e,lesson_id:l.id});
 }
 for(const v of u.vocabulary)rows.vocabulary.push({...v,course_id:x.course.id,order_number:++vi});
 rows.guidebooks.push({...u.guidebook,unit_id:u.id});
 }
}
for(const [table,items] of Object.entries(rows)){
 const ids=new Set();
 for(const row of items){
 if(!row.id||row.id.length>50||ids.has(row.id))throw Error('Invalid/duplicate ID '+table);
 ids.add(row.id);
 if(table==='exercises' && (!row.question||typeof row.correct_answer!=='string'))throw Error('Exercise shape '+row.id);
 }
}
const expected={courses:2,units:24,lessons:96,exercises:1008,vocabulary:514,guidebooks:24};
for(const k of Object.keys(expected))if(rows[k].length!==expected[k])throw Error('Count mismatch '+k);
async function main(){
 const conn=await db.getConnection();
 const backup='/path/to/local/workspace/backups/japanese-korean-'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z');
 try{
 await conn.beginTransaction();
 for(const [table,items] of Object.entries(rows)){
 const ids=items.map(x=>x.id);
 const [existing]=await conn.query('SELECT id FROM '+table+' WHERE id IN ('+ids.map(()=>'?').join(',')+') FOR UPDATE',ids);
 if(existing.length)throw Error('Live ID collision '+table);
 }
 if(process.argv.includes('--check')){await conn.rollback();console.log(JSON.stringify({status:'PREFLIGHT_OK',counts:expected,review:'Pending; public beginner drafts, not full-level certification',audio:'empty by owner instruction'}));return;}
 fs.mkdirSync(backup,{recursive:true,mode:0o700});
 fs.writeFileSync(backup+'/manifest.json',JSON.stringify({before:'No matching IDs in any target table',insertIds:Object.fromEntries(Object.entries(rows).map(([k,v])=>[k,v.map(x=>x.id)])),commits:['aabf417a58d271d0bba4efcbf987d4f07d3e2d4d','6f290aaad7b48974822c769a2f15bb695f728d44'],ownerAuthorization:'now i need everything we did to be live and deplyed',review:'Pending; publicly labelled beginner drafts'},null,2),{mode:0o600});
 for(const [table,items] of Object.entries(rows)){
 for(const row of items){
 const fields=allowed[table].filter(k=>row[k]!==undefined);
 const vals=fields.map(k=>row[k]!==null && typeof row[k]==='object'?JSON.stringify(row[k]):row[k]);
 await conn.query('INSERT INTO '+table+' ('+fields.join(',')+') VALUES ('+fields.map(()=>'?').join(',')+')',vals);
 const [read]=await conn.query('SELECT '+fields.join(',')+' FROM '+table+' WHERE id=?',[row.id]);
 if(read.length!==1||fields.some((k,i)=>!equal(read[0][k],vals[i])))throw Error('Readback mismatch '+table+'/'+row.id+' fields='+fields.filter((k,i)=>!equal(read[0][k],vals[i])).map((k)=>k+':'+typeof read[0][k]+':'+String(read[0][k]).length+' expected:'+typeof vals[fields.indexOf(k)]+':'+String(vals[fields.indexOf(k)]).length).join(','));
 }
 }
 await conn.commit();
 console.log(JSON.stringify({status:'COMMITTED',backup,counts:expected,exactReadback:true,review:'Pending',audio:'empty'}));
 }catch(e){await conn.rollback();console.error(JSON.stringify({status:'ROLLED_BACK',error:e.message,backup}));process.exitCode=1;}
 finally{conn.release();await db.end();}
}main().catch(e=>{console.error(e.message);process.exitCode=1;});
