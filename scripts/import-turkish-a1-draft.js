#!/usr/bin/env node
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {prepare}=require('./prepare-turkish-a1-rows');
const {preflight}=require('./check-turkish-a1-import');
async function importDraft(db,prepared,backupDirectory) {
  if (!backupDirectory || !fs.statSync(backupDirectory).isDirectory()) throw new Error('Backup directory required');
  const conn=await db.getConnection();
  try {
    await conn.beginTransaction();
    const [courses]=await conn.query('SELECT * FROM courses WHERE id=? FOR UPDATE',[prepared.course_id]);
    if(courses.length!==1) throw new Error('Expected existing Turkish course');
    const report=await preflight(conn,prepared);
    if(!report.import_ready) throw new Error('Preflight blocks import');
    const backup={kind:'turkish-draft-import',course:courses[0],counts:report.counts,
      input_sha256:crypto.createHash('sha256').update(JSON.stringify(prepared)).digest('hex'),
      inserted_ids:Object.fromEntries(Object.entries(prepared.rows).map(([t,rows])=>[t,rows.map(r=>r.id)]))};
    fs.writeFileSync(path.join(backupDirectory,'turkish-draft-before.json'),JSON.stringify(backup,null,2),{flag:'wx',mode:0o600});
    for(const table of ['units','lessons','exercises','vocabulary','guidebooks']) {
      for(const row of prepared.rows[table]) {
        const keys=Object.keys(row);
        await conn.query('INSERT INTO '+table+' ('+keys.map(k=>'\x60'+k+'\x60').join(',')+') VALUES ('+keys.map(()=>'?').join(',')+')',keys.map(k=>row[k]));
      }
    }
    const labels=prepared.course_labels;
    const keys=Object.keys(labels);
    await conn.query('UPDATE courses SET '+keys.map(k=>'\x60'+k+'\x60=?').join(',')+',is_published=0 WHERE id=?',[...keys.map(k=>labels[k]),prepared.course_id]);
    await conn.commit();
    return {imported:true,published:false,course_id:prepared.course_id,counts:report.counts,
      backup:path.join(backupDirectory,'turkish-draft-before.json'),audio:'empty'};
  } catch(e) {await conn.rollback();throw e;}
  finally{conn.release();}
}
if(require.main===module) {
  const [input,modulePath,backupDirectory,mode]=process.argv.slice(2);
  if(!input||!modulePath||!backupDirectory||mode!=='--import-draft') throw new Error('Requires INPUT DB_MODULE BACKUP_DIRECTORY --import-draft; never publishes');
  const prepared=prepare(JSON.parse(fs.readFileSync(input,'utf8')));
  const db=require(path.resolve(modulePath));
  importDraft(db,prepared,backupDirectory).then(r=>console.log(JSON.stringify(r))).catch(e=>{
    console.error('Import failed:',e.code||e.message);process.exitCode=1;
  }).finally(()=>db.end());
}
module.exports={importDraft};
