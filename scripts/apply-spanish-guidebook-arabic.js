'use strict';
const fs=require('fs'),path=require('path');
const source=require('../docs/agents/reports/school-lesson-author/SPANISH-GUIDEBOOK-ARABIC/support.json');
function prepare(row,support){
 if(row.course_id!=='spanish-explorer'||row.id!==support.id||row.grammar_notes!==support.expected_grammar)throw new Error('Guidebook source guard mismatch');
 if(!row.unit_title||!row.unit_title_ar)throw new Error('Localized unit titles required');
 const desired={title:row.unit_title+' — Guidebook',title_ar:row.unit_title_ar+' — دليل الوحدة',grammar_notes_ar:support.grammar_notes_ar,
  key_phrases:JSON.stringify(support.phrases.map(({phrase,translation,audio_url})=>({phrase,translation,audio_url}))),
  key_phrases_ar:JSON.stringify(support.phrases.map(({phrase,translation_ar,audio_url})=>({phrase,translation:translation_ar,audio_url}))),tips_ar:support.tips_ar};
 for(const field of ['title_ar','grammar_notes_ar','key_phrases_ar','tips_ar'])if(row[field]&&row[field]!==desired[field])throw new Error('Arabic field already authored; refuse overwrite');
 if(row.key_phrases!==desired.key_phrases){
  const targets=String(row.key_phrases||'').split(' / ').map(x=>x.trim());
  if(JSON.stringify(targets)!==JSON.stringify(support.phrases.map(p=>p.phrase)))throw new Error('Target phrases changed; refuse overwrite');
 }
 return Object.keys(desired).every(k=>row[k]===desired[k])?null:desired;
}
async function run(db,backupDir,apply=false){
 const conn=await db.getConnection();
 try{if(apply)await conn.beginTransaction();
  const [rows]=await conn.query('SELECT g.*,u.course_id,u.title unit_title,u.title_ar unit_title_ar FROM guidebooks g JOIN units u ON u.id=g.unit_id WHERE u.course_id=? ORDER BY u.order_number'+(apply?' FOR UPDATE':''),[source.course_id]);
  if(rows.length!==12)throw new Error('Expected twelve Spanish guidebooks');
  const changes=rows.map(row=>{const support=source.guides.find(s=>s.id===row.id);if(!support)throw new Error('Unexpected guidebook ID');return {id:row.id,desired:prepare(row,support)};}).filter(c=>c.desired);
  const report={course:source.course_id,changed:changes.length,applied:apply};
  if(apply&&changes.length){if(!backupDir||!fs.statSync(backupDir).isDirectory())throw new Error('Backup directory required');report.backup=path.join(backupDir,'spanish-guidebooks-before.json');fs.writeFileSync(report.backup,JSON.stringify(rows,null,2),{flag:'wx',mode:0o600});
   for(const c of changes){const keys=Object.keys(c.desired);await conn.query('UPDATE guidebooks SET '+keys.map(k=>'`'+k+'`=?').join(',')+' WHERE id=?',[...keys.map(k=>c.desired[k]),c.id]);}}
  if(apply)await conn.commit();return report;
 }catch(e){if(apply)await conn.rollback();throw e}finally{conn.release()}
}
if(require.main===module){const [modulePath,mode,backupDir]=process.argv.slice(2);if(!modulePath||!['--check','--apply'].includes(mode))throw new Error('Requires DB_MODULE --check or --apply BACKUP_DIRECTORY');const db=require(path.resolve(modulePath));run(db,backupDir,mode==='--apply').then(r=>console.log(JSON.stringify(r))).catch(e=>{console.error(e.code||e.message);process.exitCode=1}).finally(()=>db.end());}
module.exports={prepare,run};
