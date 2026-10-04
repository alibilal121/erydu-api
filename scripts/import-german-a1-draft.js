#!/usr/bin/env node
'use strict';
const fs=require('fs'),path=require('path');
const {prepare}=require('./prepare-german-a1-rows');
const {preflight}=require('./check-german-a1-import');
async function importDraft(db,prepared,backupDirectory) {
 if(prepared.course_id!=='german-a1'||!fs.statSync(backupDirectory).isDirectory())throw new Error('German scope and backup required');
 const conn=await db.getConnection();
 try {
  await conn.beginTransaction();
  const [courses]=await conn.query('SELECT * FROM courses WHERE id=? FOR UPDATE',['german-a1']);
  if(courses.length)throw new Error('Course already exists; do not overwrite');
  const report=await preflight(conn,prepared);
  if(!report.import_ready)throw new Error('Preflight blocks import');
  const snapshot={previous_courses:[],inserted_ids:Object.fromEntries(Object.entries(prepared.rows).map(([t,r])=>[t,r.map(x=>x.id)])),schema:{}};
  for(const t of ['courses','units','lessons','exercises','vocabulary','guidebooks']) {
   const [schema]=await conn.query('SHOW CREATE TABLE '+t);snapshot.schema[t]=schema;
  }
  fs.writeFileSync(path.join(backupDirectory,'german-draft-before.json'),JSON.stringify(snapshot,null,2),{flag:'wx',mode:0o600});
  const labels=prepared.course_labels,keys=Object.keys(labels);
  await conn.query('INSERT INTO courses (id,language,level,icon,is_published,'+keys.map(k=>'\x60'+k+'\x60').join(',')+') VALUES (?,?,?,?,?,'+keys.map(()=>'?').join(',')+')',
   ['german-a1','German','A1','🇩🇪',0,...keys.map(k=>labels[k])]);
  for(const table of ['units','lessons','exercises','vocabulary','guidebooks'])for(const row of prepared.rows[table]) {
   const fields=Object.keys(row);
   await conn.query('INSERT INTO '+table+' ('+fields.map(k=>'\x60'+k+'\x60').join(',')+') VALUES ('+fields.map(()=>'?').join(',')+')',fields.map(k=>row[k]));
  }
  await conn.commit();
  return {imported:true,published:false,course_id:'german-a1',counts:report.counts,backup:backupDirectory,audio:'empty'};
 } catch(error){await conn.rollback();throw error;}
 finally{conn.release();}
}
if(require.main===module) {
 const [input,modulePath,backup,mode]=process.argv.slice(2);
 if(!input||!modulePath||!backup||mode!=='--import-draft')throw new Error('Requires INPUT DB_MODULE BACKUP_DIRECTORY --import-draft');
 const prepared=prepare(JSON.parse(fs.readFileSync(input,'utf8'))),db=require(path.resolve(modulePath));
 importDraft(db,prepared,backup).then(r=>console.log(JSON.stringify(r))).catch(e=>{console.error('German import failed:',e.code||e.message);process.exitCode=1;}).finally(()=>db.end());
}
module.exports={importDraft};
