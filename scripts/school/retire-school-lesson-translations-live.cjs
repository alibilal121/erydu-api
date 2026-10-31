'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
require('dotenv').config();const db=require('../../config/database');
const mode=process.argv[2];
if(!['--check','--publish'].includes(mode))throw Error('Use --check or --publish');
function obj(v){return v&&typeof v==='object'&&!Array.isArray(v)}
function parse(v){return v==null?null:typeof v==='string'?JSON.parse(v):v}
function has(v){return obj(v)&&((Array.isArray(v.blocks)&&v.blocks.length>0)||(obj(v.layout)&&typeof v.layout.html==='string'&&!!v.layout.html.trim()))}
function transform(raw,id,field){
 const x=parse(raw);if(!obj(x)||!obj(x.i18n))return null;
 const a=obj(x.i18n.ar)?x.i18n.ar:null;
 if(!has(x)&&!has(a)&&Object.entries(x.i18n).some(([k,v])=>k!=='ar'&&has(v)))throw Error('Foreign-only '+id+' '+field);
 let next={...x};
 if(!has(x)&&has(a)){next.blocks=a.blocks||[];next.layout=a.layout||null}
 delete next.i18n;
 return JSON.stringify(next);
}
async function main(){
 const [rows]=await db.query("SELECT * FROM school_lessons WHERE JSON_CONTAINS_PATH(content_json,'one','$.i18n') OR JSON_CONTAINS_PATH(content_json_published,'one','$.i18n') ORDER BY id");
 const prepared=rows.map(r=>({row:r,draft:transform(r.content_json,r.id,'draft'),published:transform(r.content_json_published,r.id,'published')}));
 const stats={mode,affected:prepared.length,published:prepared.filter(p=>p.row.status==='published').length,withSeparateEnglish:prepared.filter(p=>['content_json','content_json_published'].some(k=>Object.hasOwn(parse(p.row[k])?.i18n||{},'en'))).length,withSeparateKurdish:prepared.filter(p=>['content_json','content_json_published'].some(k=>Object.hasOwn(parse(p.row[k])?.i18n||{},'ku'))).length};
 console.log('AUDIT',JSON.stringify(stats));
 if(mode==='--check'||!prepared.length)return;
 const dest=path.join(process.env.HOME||'/home/eryducom','backups','school-single-arabic');
 fs.mkdirSync(dest,{recursive:true,mode:0o700});
 const stamp=new Date().toISOString().replace(/[:.]/g,'-');
 const backup=path.join(dest,'school-lessons-before-'+stamp+'.json');
 const buf=JSON.stringify({timestamp:new Date().toISOString(),rows},null,2)+'\n';
 fs.writeFileSync(backup,buf,{mode:0o600,flag:'wx'});
 console.log('BACKUP',backup,crypto.createHash('sha256').update(buf).digest('hex'),'bytes',Buffer.byteLength(buf));
 const conn=await db.getConnection();
 try{
  await conn.beginTransaction();
  for(const p of prepared){
   const [[cur]]=await conn.query('SELECT content_json,content_json_published FROM school_lessons WHERE id=? FOR UPDATE',[p.row.id]);
   if(JSON.stringify(parse(cur.content_json))!==JSON.stringify(parse(p.row.content_json))||JSON.stringify(parse(cur.content_json_published))!==JSON.stringify(parse(p.row.content_json_published)))throw Error('Concurrent edit '+p.row.id);
   const [w]=await conn.query('UPDATE school_lessons SET content_json=?,content_json_published=? WHERE id=?',[
    p.draft||p.row.content_json,p.published||p.row.content_json_published,p.row.id]);
   if(w.affectedRows!==1)throw Error('Update failed '+p.row.id);
  }
  const [[after]]=await conn.query("SELECT COUNT(*) n FROM school_lessons WHERE JSON_CONTAINS_PATH(content_json,'one','$.i18n') OR JSON_CONTAINS_PATH(content_json_published,'one','$.i18n')");
  if(Number(after.n)!==0)throw Error('Residual i18n '+after.n);
  await conn.commit();
  console.log('COMMITTED',prepared.length,'all legacy variants removed, no lessons deleted');
 }catch(e){await conn.rollback();throw e}finally{conn.release()}
}
main().catch(e=>{console.error('FAILED',e.stack);process.exitCode=1}).finally(()=>db.end());
