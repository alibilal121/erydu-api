'use strict';
const fs=require('fs'),path=require('path');
process.chdir('/path/to/local/workspace/apps/erydu-api');
const db=require('/path/to/local/workspace/apps/erydu-api/config/database');
const root='/path/to/local/workspace/staging/language-20261004/guidebooks/docs/agents/reports/school-lesson-author';
const packages=['WP-EN-A1-GB','WP-ZH-H1-GB'].map(p=>JSON.parse(fs.readFileSync(path.join(root,p,'guidebooks-draft.json'),'utf8')));
const guides=packages.flatMap(p=>p.guidebooks);
const columns=['id','unit_id','title','grammar_notes','key_phrases','tips','title_ar','grammar_notes_ar','key_phrases_ar','tips_ar'];
async function main(){
 const conn=await db.getConnection();
 const dir='/path/to/local/workspace/backups/guidebooks-'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z');
 fs.mkdirSync(dir,{mode:0o700,recursive:true});
 try{
 await conn.beginTransaction();
 const before=[];
 for(const pack of packages){
 const [units]=await conn.query('SELECT id FROM units WHERE course_id=? ORDER BY order_number',[pack.course_id]);
 if(JSON.stringify(units.map(u=>u.id))!==JSON.stringify(pack.guidebooks.map(g=>g.unit_id)))throw Error('Unit mapping mismatch '+pack.course_id);
 }
 for(const g of guides){
 const [old]=await conn.query('SELECT * FROM guidebooks WHERE unit_id=? OR id=? FOR UPDATE',[g.unit_id,g.id]);
 if(old.length)throw Error('Existing guidebook collision '+g.unit_id);
 before.push({id:g.id,unit_id:g.unit_id,rows:old});
 }
 fs.writeFileSync(path.join(dir,'guidebooks-before.json'),JSON.stringify(before,null,2),{mode:0o600});
 fs.writeFileSync(path.join(dir,'manifest.json'),JSON.stringify({commit:'d6698a5310ab295f849802934d83bf8458cd2b35',insertIds:guides.map(g=>g.id),tables:['guidebooks'],review:'Independent language/level/Arabic/client reviews pending',ownerAuthorization:'now i need everything we did to be live and deplyed'},null,2),{mode:0o600});
 for(const g of guides){
 const values=columns.map(k=> typeof g[k]==='object'?JSON.stringify(g[k]):g[k]);
 await conn.query('INSERT INTO guidebooks ('+columns.join(',')+') VALUES ('+columns.map(()=>'?').join(',')+')',values);
 const [rows]=await conn.query('SELECT '+columns.join(',')+' FROM guidebooks WHERE id=?',[g.id]);
 if(rows.length!==1 || columns.some((k,i)=>rows[0][k]!==values[i]))throw Error('Readback mismatch '+g.id);
 }
 await conn.commit();
 console.log(JSON.stringify({status:'COMMITTED',backup:dir,inserted:guides.length,commit:'d6698a5310ab295f849802934d83bf8458cd2b35',exactReadback:true}));
 }catch(e){await conn.rollback();console.error(JSON.stringify({status:'ROLLED_BACK',error:e.message,backup:dir}));process.exitCode=1;}
 finally{conn.release();await db.end();}
}main().catch(e=>{console.error(e.message);process.exitCode=1;});
