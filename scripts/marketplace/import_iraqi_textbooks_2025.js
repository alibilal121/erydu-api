#!/usr/bin/env node
'use strict';
// Erydu official Iraqi textbooks importer. DRY RUN by default.
// Usage: node scripts/marketplace/import_iraqi_textbooks_2025.js /path/to/Iraqi_Textbooks_2025-2026 [--commit]
// Requires original PDFs in stage/Grade_XX[/Scientific|Literary] directories.
require('dotenv').config();
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const db=require('../../config/database');
const ROOT=process.argv[2],COMMIT=process.argv.includes('--commit');
const EXPECTED=149;
const subjectMap=[
  [/اسلامية|القران/, 'sub-islamic'],[/اخلاقية/,'sub-moral'],
  [/اللغة_العربية|القراءة|قراءتي/,'sub-arabic'],[/قواعد/,'sub-arabic-grammar'],
  [/الرياضيات|تمرينات/,'sub-math'],[/الفيزياء/,'sub-physics'],[/الكيمياء/,'sub-chemistry'],
  [/الاحياء/,'sub-biology'],[/العلوم|نشاط_العلوم/,'sub-science'],
  [/الاجتماعيات/,'sub-social'],[/الجغرافية/,'sub-geography'],
  [/التاريخ/,'sub-history'],[/الاقتصاد/,'sub-economics'],[/الحاسوب/,'sub-cs'],
  [/اللغة_الفرنسية/,'sub-french'],[/الفلسفة/,'sub-philosophy'],[/علم_الاجتماع/,'sub-sociology'],
];
const id=p=>p+crypto.randomBytes(12).toString('hex');
const title=p=>p.replace(/^\d+_/,'').replace(/_/g,' ').replace(/\.pdf$/i,'');
function walk(root,rel='',a=[]){for(const ent of fs.readdirSync(path.join(root,rel),{withFileTypes:true})){const next=path.join(rel,ent.name);if(ent.isDirectory())walk(root,next,a);else if(ent.name.toLowerCase().endsWith('.pdf'))a.push(next)}return a}
async function go(){
 if(!ROOT||!fs.existsSync(ROOT))throw Error('PDF directory is missing');
 const files=walk(ROOT),issues=[],rows=[],seen=new Set();
 for(const rel of files){
  const parts=rel.split(path.sep),stage=parts[0],grade=Number((parts[1]||'').replace('Grade_',''));
  const branch=parts.length===4?parts[2]:null,filename=parts.at(-1),num=filename.match(/^(\d+)_/);
  if(!/^0[1-4]_/.test(stage)||!Number.isInteger(grade)||grade<1||grade>12||!num){issues.push('Invalid path '+rel);continue}
  const f=path.join(ROOT,rel),st=fs.statSync(f),fd=fs.openSync(f,'r');const magic=Buffer.alloc(5);fs.readSync(fd,magic,0,5,0);fs.closeSync(fd);
  if(magic.toString()!=='%PDF-'||st.size<1024){issues.push('Invalid PDF '+rel);continue}
  const key=rel;if(seen.has(key)){issues.push('Duplicate book path '+key);continue}seen.add(key);
  const subj=subjectMap.find(([re])=>re.test(filename))?.[1]||null;
  const schoolBranch=branch==='Scientific'?'العلمي':branch==='Literary'?'الأدبي':null;
  const bookTitle=title(filename);
  const suffix=stage.startsWith('04')?' - المتميزين':schoolBranch?' - '+schoolBranch:'';
  rows.push({rel,grade,stage,branch,source:key,filename,title_ar:bookTitle+suffix,title_en:'Iraqi Ministry Textbook '+key+' - Grade '+grade+(branch?' - '+branch:''),subject:subj,size:st.size});
 }
 console.log(JSON.stringify({found:files.length,valid:rows.length,expected:EXPECTED,issues:issues.slice(0,20),byStage:Object.fromEntries(['01','02','03','04'].map(s=>[s,rows.filter(r=>r.stage.startsWith(s)).length]))},null,2));
 if(!COMMIT){console.log('DRY RUN ONLY: no database changes.');return}
 if(issues.length||rows.length!==EXPECTED)throw Error('Refusing incomplete/unverified source directory');
 const [us]=await db.query("SELECT id FROM users WHERE username='erydu-library' LIMIT 1");if(!us.length)throw Error('Missing library creator');
 const [grades]=await db.query('SELECT id FROM school_grades');const validGrades=new Set(grades.map(g=>g.id));
 const [subjects]=await db.query('SELECT id FROM school_subjects');const validSubjects=new Set(subjects.map(s=>s.id));
 const dest=path.join(__dirname,'..','..','private-books');fs.mkdirSync(dest,{recursive:true});
 let imported=0,skipped=0;
 for(const r of rows){
  const bid='mb_iraq2526_'+r.stage.slice(0,2)+'_'+r.source+(r.branch?'_'+r.branch.slice(0,3):'');const [ex]=await db.query('SELECT id FROM marketplace_books WHERE id=?',[bid]);
  if(ex.length){skipped++;continue}
  const gid='grade-'+r.grade;if(!validGrades.has(gid))throw Error('Missing grade '+gid);
  const key=crypto.randomBytes(16).toString('hex')+'.pdf';
  const target=path.join(dest,key);fs.copyFileSync(path.join(ROOT,r.rel),target,fs.constants.COPYFILE_EXCL);fs.chmodSync(target,0o640);
  const unit=id('mu_'),lesson=id('ml_');
  const blocks=JSON.stringify({version:1,blocks:[{id:'f1',type:'file',props:{file:key,kind:'pdf',name:r.filename,size:r.size}}]});
  try{
   await db.query("INSERT INTO marketplace_books (id,creator_id,grade_id,subject_id,title_ar,title_en,description_ar,description_en,price,currency,is_free,status,submitted_at,approved_at,approved_by,total_units,total_lessons,language,stage) VALUES (?,?,?,?,?,?,?, ?,0,'IQD',1,'published',NOW(),NOW(),1,1,1,'ar',?)",
    [bid,us[0].id,gid,validSubjects.has(r.subject)?r.subject:null,r.title_ar,r.title_en,'الكتاب الرسمي الصادر عن المديرية العامة للمناهج العراقية، العام الدراسي 2025–2026. نسخة PDF الأصلية.','Official Iraqi Ministry of Education 2025–2026 PDF. Source document '+r.source,r.grade<=6?'primary':r.grade<=9?'middle':'secondary']);
   await db.query('INSERT INTO marketplace_book_units (id,book_id,title_ar,title_en,rank_order) VALUES (?,?,?,?,1)',[unit,bid,'الكتاب المدرسي','Textbook']);
   await db.query("INSERT INTO marketplace_book_lessons (id,unit_id,book_id,title_ar,title_en,content_json,content_json_published,published_at,estimated_minutes,rank_order,status,is_preview) VALUES (?,?,?,?,?,?,?,NOW(),1,1,'published',0)",[lesson,unit,bid,r.title_ar,r.title_en,blocks,blocks]);
   imported++;
  }catch(e){await db.query('DELETE FROM marketplace_book_lessons WHERE book_id=?',[bid]).catch(()=>{});await db.query('DELETE FROM marketplace_book_units WHERE book_id=?',[bid]).catch(()=>{});await db.query('DELETE FROM marketplace_books WHERE id=?',[bid]).catch(()=>{});fs.unlinkSync(target);throw e}
 }
 console.log({imported,skipped});
}
go().then(()=>process.exit(0)).catch(e=>{console.error(e.message);process.exit(1)});
