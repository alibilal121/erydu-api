#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path');
const source=require('../docs/agents/reports/school-lesson-author/WP-EN-ZH-REP-TITLES-TILES/source-and-titles.json');
const {projectedMetadata,planTitle}=require('../scripts/lib/titleTileRepair');
const args=process.argv.slice(2);
if(args.length!==1||!['--check','--apply'].includes(args[0])){console.error('Usage: node migrations/2026-10-04-chinese-tiles-target-titles.js --check|--apply');process.exit(2);}
const apply=args[0]==='--apply';
const db=require(path.join(process.cwd(),'config/database'));
const titleSchemas={courses:'id,name,name_ar,name_target',units:'id,course_id,title,title_ar,title_target',lessons:'id,unit_id,title,title_ar,title_target'};
(async()=>{
 let conn;
 try{
  conn=await db.getConnection();
  if(apply)await conn.beginTransaction();else await conn.query('START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY');
  if(source.word_order.length!==70||source.titles.length!==157||new Set(source.word_order.map(e=>e.id)).size!==70||new Set(source.titles.map(e=>e.table+':'+e.id)).size!==157)throw Error('SOURCE_COVERAGE_MISMATCH');
  const titleUpdates=[],metadataUpdates=[];
  for(const entry of source.titles){
   if(!titleSchemas[entry.table])throw Error('INVALID_TITLE_TABLE');
   const [rows]=await conn.query('SELECT '+titleSchemas[entry.table]+' FROM '+entry.table+' WHERE id=?'+(apply?' FOR UPDATE':''),[entry.id]);
   if(rows.length!==1)throw Error('MISSING_TITLE '+entry.id);
   if(planTitle(entry,rows[0]))titleUpdates.push({entry,before:rows[0]});
  }
  for(const e of source.word_order){
   const [rows]=await conn.query('SELECT id,lesson_id,type,question,options,correct_answer,audio_url,hint,metadata FROM exercises WHERE id=?'+(apply?' FOR UPDATE':''),[e.id]);
   if(rows.length!==1)throw Error('MISSING_EXERCISE '+e.id);
   const next=projectedMetadata(e,rows[0]);
   if(next.changed)metadataUpdates.push({source:e,before:rows[0],metadata:next.metadata});
  }
  let backup=null;
  if(apply&&(titleUpdates.length||metadataUpdates.length)){
   backup='/path/to/local/workspace/backups/chinese-tiles-target-titles-'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z');
   fs.mkdirSync(backup,{mode:0o700});
   fs.writeFileSync(path.join(backup,'before.json'),JSON.stringify({scope:'only target-title columns and exercise word_order_tokens',titles:titleUpdates.map(r=>({entry:r.entry,before:r.before})),exercises:metadataUpdates.map(r=>r.before)},null,2),{mode:0o600,flag:'wx'});
   for(const {entry} of titleUpdates){const [result]=await conn.query('UPDATE '+entry.table+' SET '+entry.field+'=? WHERE id=?',[entry.value,entry.id]);if(result.affectedRows!==1)throw Error('TITLE_UPDATE_FAILED');}
   for(const r of metadataUpdates){const [result]=await conn.query('UPDATE exercises SET metadata=? WHERE id=?',[JSON.stringify(r.metadata),r.source.id]);if(result.affectedRows!==1)throw Error('METADATA_UPDATE_FAILED');}
   for(const entry of source.titles){const [rows]=await conn.query('SELECT '+titleSchemas[entry.table]+' FROM '+entry.table+' WHERE id=?',[entry.id]);if(rows.length!==1||planTitle(entry,rows[0]))throw Error('TITLE_READBACK_FAILED');}
   for(const e of source.word_order){const [rows]=await conn.query('SELECT id,lesson_id,type,question,options,correct_answer,audio_url,hint,metadata FROM exercises WHERE id=?',[e.id]);if(rows.length!==1||projectedMetadata(e,rows[0]).changed)throw Error('METADATA_READBACK_FAILED');}
  }
  if(apply)await conn.commit();else await conn.rollback();
  console.log(JSON.stringify({mode:apply?'apply':'check',titles:titleUpdates.length,word_order_metadata:metadataUpdates.length,backup,committed:apply},null,2));
 }finally{if(conn){try{await conn.rollback()}catch{}conn.release()}await db.end()}
})().catch(e=>{console.error(e.code||e.message||'REPAIR_FAILED');process.exitCode=1});
