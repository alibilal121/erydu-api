'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const norm=s=>String(s).toLowerCase().normalize('NFC').replace(/[¿¡?!.,;:"“”«»()]/g,' ').replace(/\s+/g,' ').trim();
function repairOptions(row){
 if(['spa-a1-u02-l04-ex04','spa-a1-u02-l04-ex09'].includes(row.id) && ['word-order','sentence-builder'].includes(row.type)) {
  const options=typeof row.options==='string'?JSON.parse(row.options):row.options;
  if(!Array.isArray(options)||!options.every(o=>typeof o==='string'))throw new Error('Unsupported email tile format');
  if(!options.includes('ana@examplecom'))return null;
  if(row.correct_answer!=='Mi correo es ana@example.com.'||options.filter(o=>o==='ana@examplecom').length!==1)throw new Error('Email tile guard mismatch');
  return {id:row.id,before:row.options,after:JSON.stringify(options.map(o=>o==='ana@examplecom'?'ana@example.com.':o)),duplicate:false,missing:false,email_tile:true};
 }
 if(!['multiple-choice','listening','fill-blank'].includes(row.type))return null;
 const options=typeof row.options==='string'?JSON.parse(row.options):row.options;
 if(!Array.isArray(options)||!options.every(o=>typeof o==='string'&&o.trim())||typeof row.correct_answer!=='string'||!row.correct_answer.trim())throw new Error('Unsupported option/answer format');
 const seen=new Set();const unique=[];
 for(const option of options){const k=norm(option);if(!seen.has(k)){seen.add(k);unique.push(option);}}
 const duplicate=unique.length!==options.length;const missing=!seen.has(norm(row.correct_answer));
 if(!duplicate&&!missing)return null;
 if(missing){unique.unshift(row.correct_answer);if(unique.length>options.length)unique.length=options.length;}
 if(unique.length<2)throw new Error('Insufficient distinct choices; needs author review');
 const varied=unique.sort((a,b)=>crypto.createHash('sha256').update(row.id+'|'+a).digest('hex').localeCompare(crypto.createHash('sha256').update(row.id+'|'+b).digest('hex')));
 return {id:row.id,before:row.options,after:JSON.stringify(varied),duplicate,missing};
}
async function run(db,backupDir,apply=false){
 const conn=await db.getConnection();
 try{
  if(apply)await conn.beginTransaction();
  const [rows]=await conn.query('SELECT e.id,e.type,e.options,e.correct_answer FROM exercises e JOIN lessons l ON l.id=e.lesson_id JOIN units u ON u.id=l.unit_id WHERE u.course_id=?'+(apply?' FOR UPDATE':''),['spanish-explorer']);
  if(rows.length!==504)throw new Error('Unexpected Spanish course size');
  const changes=rows.map(repairOptions).filter(Boolean);
  const report={course:'spanish-explorer',changed:changes.length,duplicate_items:changes.filter(c=>c.duplicate).length,missing_answer_items:changes.filter(c=>c.missing).length,applied:apply};
  if(apply){if(!backupDir||!fs.statSync(backupDir).isDirectory())throw new Error('Backup directory required');
   const backup=path.join(backupDir,'spanish-options-before.json');fs.writeFileSync(backup,JSON.stringify({course:'spanish-explorer',rows,changes},null,2),{flag:'wx',mode:0o600});report.backup=backup;
   for(const c of changes)await conn.query('UPDATE exercises SET options=? WHERE id=?',[c.after,c.id]);
   await conn.commit();
  }
  return report;
 }catch(e){if(apply)await conn.rollback();throw e}finally{conn.release()}
}
if(require.main===module){const [modulePath,mode,backupDir]=process.argv.slice(2);if(!modulePath||!['--check','--apply'].includes(mode))throw new Error('Requires DB_MODULE --check or --apply BACKUP_DIRECTORY');const db=require(path.resolve(modulePath));run(db,backupDir,mode==='--apply').then(r=>console.log(JSON.stringify(r))).catch(e=>{console.error(e.code||e.message);process.exitCode=1}).finally(()=>db.end());}
module.exports={repairOptions,run};
