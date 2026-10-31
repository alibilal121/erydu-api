'use strict';
const fs=require('fs'),path=require('path');
const id='hsk1-u02-l1-e12';
const before=['我们','wǒmen','我','wǒ','他','tā','人','rén','她','tā'];
const after=['我们','wǒmen — we; us','我','wǒ — I; me','他','tā — he; him','人','rén — person; people','她','tā — she; her'];
function prepare(row){
 if(row.id!==id||row.course_id!=='chinese-basics'||row.type!=='match'||row.correct_answer!=='all-pairs')throw new Error('Pronoun exercise guard mismatch');
 const options=typeof row.options==='string'?JSON.parse(row.options):row.options;
 if(JSON.stringify(options)===JSON.stringify(after))return null;
 if(JSON.stringify(options)!==JSON.stringify(before))throw new Error('Options changed; refuse overwrite');
 const meta=typeof row.metadata==='string'?JSON.parse(row.metadata):row.metadata;
 if(meta!==null&&(typeof meta!=='object'||Array.isArray(meta)))throw new Error('Unexpected metadata');
 return {question:'Match each character to its pinyin and meaning.',options:JSON.stringify(after),metadata:JSON.stringify({...meta,lang:'zh-CN',ar:{...(meta?.ar||{}),question:'اربط كل كلمة بنطقها ومعناها.',options:['我们','wǒmen — نحن','我','wǒ — أنا','他','tā — هو','人','rén — شخص؛ أشخاص','她','tā — هي']}})};
}
async function run(db,backupDir,apply=false){
 const conn=await db.getConnection();
 try{if(apply)await conn.beginTransaction();
  const [rows]=await conn.query('SELECT u.course_id,e.* FROM exercises e JOIN lessons l ON l.id=e.lesson_id JOIN units u ON u.id=l.unit_id WHERE e.id=?'+(apply?' FOR UPDATE':''),[id]);
  if(rows.length!==1)throw new Error('Expected one pronoun exercise');const change=prepare(rows[0]);
  const report={exercise:id,changed:Boolean(change),applied:apply&&Boolean(change)};
  if(apply&&change){if(!backupDir||!fs.statSync(backupDir).isDirectory())throw new Error('Backup directory required');
   report.backup=path.join(backupDir,'hsk1-pronoun-match-before.json');fs.writeFileSync(report.backup,JSON.stringify(rows[0],null,2),{flag:'wx',mode:0o600});
   await conn.query('UPDATE exercises SET question=?,options=?,metadata=? WHERE id=?',[change.question,change.options,change.metadata,id]);}
  if(apply)await conn.commit();return report;
 }catch(e){if(apply)await conn.rollback();throw e}finally{conn.release()}
}
if(require.main===module){const [modulePath,mode,backupDir]=process.argv.slice(2);if(!modulePath||!['--check','--apply'].includes(mode))throw new Error('Requires DB_MODULE --check or --apply BACKUP_DIRECTORY');const db=require(path.resolve(modulePath));run(db,backupDir,mode==='--apply').then(r=>console.log(JSON.stringify(r))).catch(e=>{console.error(e.code||e.message);process.exitCode=1}).finally(()=>db.end());}
module.exports={prepare,run};
