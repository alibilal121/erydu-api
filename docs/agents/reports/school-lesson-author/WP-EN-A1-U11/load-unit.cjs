const fs=require('fs'),path=require('path'),crypto=require('crypto');
const dir=__dirname,d=JSON.parse(fs.readFileSync(dir+'/unit.json')),u=d.units[0],g=d.guidebook;
const db=require('/home/eryducom/apps/erydu-api/config/database');
const apply=process.argv.includes('--apply');
const pick=(o,keys)=>Object.fromEntries(keys.map(k=>[k,o[k]??null]));
const unit=pick(u,['id','course_id','title','title_ar','title_target','description','description_ar','order_number','vocab_count']);
const lessons=u.lessons.map(l=>pick(l,['id','unit_id','title','title_ar','title_target','description','description_ar','order_number','type','xp_reward','estimated_time']));
const exercises=u.lessons.flatMap(l=>l.exercises).map(e=>({...pick(e,['id','lesson_id','type','question','correct_answer','audio_url','image_url','hint','difficulty','xp_reward','order_number']),options:JSON.stringify(e.options),metadata:JSON.stringify(e.metadata)}));
const vocabulary=d.vocabulary.map(v=>({...pick(v,['id','course_id','word','translation','translation_ar','pronunciation','part_of_speech','gender','example_sentence','example_translation','example_translation_ar','image_url','audio_url','order_number']),tags:JSON.stringify(v.tags)}));
const guidebook={...pick(g,['id','unit_id','title','title_ar','grammar_notes','grammar_notes_ar']),key_phrases:JSON.stringify(g.key_phrases),key_phrases_ar:JSON.stringify(g.key_phrases_ar),tips:JSON.stringify(g.tips),tips_ar:JSON.stringify(g.tips_ar)};
const packageRows={units:[unit],lessons,exercises,vocabulary,guidebooks:[guidebook]};
const checksum=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
async function existing(conn){
 const out={};
 [out.courses]=await conn.query('SELECT * FROM courses WHERE id=? ORDER BY id',[u.course_id]);
 [out.units]=await conn.query('SELECT * FROM units WHERE course_id=? AND id<>? ORDER BY id',[u.course_id,u.id]);
 [out.lessons]=await conn.query('SELECT l.* FROM lessons l JOIN units u ON u.id=l.unit_id WHERE u.course_id=? AND u.id<>? ORDER BY l.id',[u.course_id,u.id]);
 [out.exercises]=await conn.query('SELECT e.* FROM exercises e JOIN lessons l ON l.id=e.lesson_id JOIN units u ON u.id=l.unit_id WHERE u.course_id=? AND u.id<>? ORDER BY e.id',[u.course_id,u.id]);
 [out.vocabulary]=await conn.query('SELECT * FROM vocabulary WHERE course_id=? AND id NOT IN (?) ORDER BY id',[u.course_id,vocabulary.map(v=>v.id)]);
 [out.guidebooks]=await conn.query('SELECT g.* FROM guidebooks g JOIN units u ON u.id=g.unit_id WHERE u.course_id=? AND u.id<>? ORDER BY g.id',[u.course_id,u.id]);
 return out;
}
async function main(){
 const conn=await db.getConnection();let transaction=false;
 try{
 for(const [table,rows] of Object.entries(packageRows)){
 const [cols]=await conn.query('SHOW COLUMNS FROM '+table),byName=new Map(cols.map(c=>[c.Field,c]));
 for(const row of rows)for(const [k,v]of Object.entries(row)){
 const col=byName.get(k);if(!col)throw Error('Missing schema column '+table+'.'+k);
 const match=/^(?:var)?char\((\d+)\)/.exec(col.Type);if(match&&typeof v==='string'&&[...v].length>Number(match[1]))throw Error('Value too long '+table+'.'+k);
 }
 const [collisions]=await conn.query('SELECT id FROM '+table+' WHERE id IN (?)',[rows.map(r=>r.id)]);if(collisions.length)throw Error('Refusing to overwrite existing '+table+' IDs');
 }
 const [[occupant]]=await conn.query('SELECT COUNT(*) n FROM units WHERE course_id=? AND order_number=?',[u.course_id,u.order_number]);if(occupant.n)throw Error('Unit order 11 occupied');
 const before=await existing(conn);if(before.units.length!==10||before.lessons.length!==90||before.vocabulary.length!==604)throw Error('English baseline changed');
 const incoming=d.vocabulary.map(v=>v.word.toLowerCase());const duplicate=before.vocabulary.filter(v=>incoming.includes(v.word.toLowerCase()));if(duplicate.length)throw Error('Vocabulary duplicates existing words: '+duplicate.map(v=>v.word).join(','));
 const checked={scope:u.id,mode:apply?'apply':'dry-run',counts:{units:1,lessons:lessons.length,exercises:exercises.length,vocabulary:vocabulary.length,guidebooks:1},baseline:{units:before.units.length,lessons:before.lessons.length,exercises:before.exercises.length,vocabulary:before.vocabulary.length},baseline_sha256:checksum(before),patch_sha256:checksum(packageRows)};
 console.log('PREFLIGHT',JSON.stringify(checked));if(!apply){fs.writeFileSync(dir+'/load-preflight.json',JSON.stringify(checked,null,2));return;}
 const gate=JSON.parse(fs.readFileSync(dir+'/validation.json'));if(gate.failures!==0)throw Error('Automatic validation not passed');
 const backup='/home/eryducom/backups/english-u11-'+new Date().toISOString().replace(/[:.]/g,'-');fs.mkdirSync(backup,{recursive:true,mode:0o700});
 fs.writeFileSync(backup+'/english-content-before.json',JSON.stringify(before),{flag:'wx',mode:0o600});fs.writeFileSync(backup+'/new-unit-rows.json',JSON.stringify(packageRows,null,2),{flag:'wx',mode:0o600});
 const rollback=[...Object.entries(packageRows)].reverse().map(([t,rows])=>'DELETE FROM '+t+' WHERE id IN ('+rows.map(r=>conn.escape(r.id)).join(',')+');').join('\n');
 fs.writeFileSync(backup+'/rollback.sql','-- Owner-only rollback before any learner uses this unit. Never delete new learner progress.\nSTART TRANSACTION;\n'+rollback+'\nCOMMIT;\n',{flag:'wx',mode:0o600});
 await conn.beginTransaction();transaction=true;await conn.query('SELECT id FROM courses WHERE id=? FOR UPDATE',[u.course_id]);
 if(checksum(await existing(conn))!==checked.baseline_sha256)throw Error('Content changed since backup; refusing load');
 for(const [table,rows]of Object.entries(packageRows))for(const row of rows){const keys=Object.keys(row);await conn.query('INSERT INTO '+table+' ('+keys.join(',')+') VALUES ('+keys.map(()=>'?').join(',')+')',keys.map(k=>row[k]));}
 if(checksum(await existing(conn))!==checked.baseline_sha256)throw Error('Existing content changed during insertion');
 await conn.commit();transaction=false;
 const report={...checked,backup,committed_at:new Date().toISOString(),existing_content_unchanged:true,user_tables_touched:false,review_gates:d.review_gates,authorization:'Owner explicitly requested inclusion of the new English unit now on 2026-10-14. Independent review gates remain pending; not self-approved.'};
 fs.writeFileSync(dir+'/load-result.json',JSON.stringify(report,null,2));console.log('LOAD_RESULT',JSON.stringify(report));
 }catch(e){if(transaction)await conn.rollback();throw e;}finally{conn.release();await db.end();}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;db.end().catch(()=>{});});
