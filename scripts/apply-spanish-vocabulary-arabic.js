'use strict';
const fs=require('fs'),path=require('path');
const folder=path.join(__dirname,'../docs/agents/reports/school-lesson-author/SPANISH-GUIDEBOOK-ARABIC');
const original=JSON.parse(fs.readFileSync(path.join(folder,'vocabulary-source.json'),'utf8'));
function load(){let unit=null,index=0;const entries=[];
 for(const line of fs.readFileSync(path.join(folder,'vocabulary-arabic.txt'),'utf8').split('\n')){
  if(line.startsWith('## ')){unit=line.slice(3);index=0;continue;}if(!line.trim())continue;
  const parts=line.split('|');if(!unit||parts.length!==2||!parts.every(t=>/[\u0600-\u06ff]/.test(t)))throw new Error('Malformed Arabic vocabulary source');
  index++;const id='spa-a1-v'+unit+String(index).padStart(2,'0');const base=original.find(r=>r.id===id);if(!base)throw new Error('Unknown source vocabulary ID');entries.push({...base,translation_ar:parts[0],example_translation_ar:parts[1]});
 }
 if(entries.length!==144||new Set(entries.map(e=>e.id)).size!==144)throw new Error('Expected 144 unique entries');return entries;
}
const entries=load();
function prepare(row,source){
 if(row.course_id!=='spanish-explorer'||row.id!==source.id||['word','translation','example_sentence','example_translation'].some(k=>row[k]!==source[k]))throw new Error('Vocabulary source changed; refuse overwrite');
 const desired={translation_ar:source.translation_ar,example_translation_ar:source.example_translation_ar};
 for(const k of Object.keys(desired))if(row[k]&&row[k]!==desired[k])throw new Error('Arabic vocabulary already authored; refuse overwrite');
 return Object.keys(desired).every(k=>row[k]===desired[k])?null:desired;
}
async function run(db,backupDir,apply=false){const conn=await db.getConnection();
 try{if(apply)await conn.beginTransaction();const [rows]=await conn.query('SELECT * FROM vocabulary WHERE course_id=? ORDER BY id'+(apply?' FOR UPDATE':''),['spanish-explorer']);
  if(rows.length!==144)throw new Error('Unexpected Spanish vocabulary count');
  const changes=rows.map(row=>{const source=entries.find(e=>e.id===row.id);if(!source)throw new Error('Unexpected vocabulary ID');return {id:row.id,desired:prepare(row,source)};}).filter(c=>c.desired);
  const report={course:'spanish-explorer',changed:changes.length,applied:apply};
  if(apply&&changes.length){if(!backupDir||!fs.statSync(backupDir).isDirectory())throw new Error('Backup directory required');report.backup=path.join(backupDir,'spanish-vocabulary-before.json');fs.writeFileSync(report.backup,JSON.stringify(rows,null,2),{flag:'wx',mode:0o600});
   for(const c of changes)await conn.query('UPDATE vocabulary SET translation_ar=?,example_translation_ar=? WHERE id=?',[c.desired.translation_ar,c.desired.example_translation_ar,c.id]);}
  if(apply)await conn.commit();return report;
 }catch(e){if(apply)await conn.rollback();throw e}finally{conn.release()}
}
if(require.main===module){const [modulePath,mode,backupDir]=process.argv.slice(2);if(!modulePath||!['--check','--apply'].includes(mode))throw new Error('Requires DB_MODULE --check or --apply BACKUP_DIRECTORY');const db=require(path.resolve(modulePath));run(db,backupDir,mode==='--apply').then(r=>console.log(JSON.stringify(r))).catch(e=>{console.error(e.code||e.message);process.exitCode=1}).finally(()=>db.end());}
module.exports={prepare,run,entries};
