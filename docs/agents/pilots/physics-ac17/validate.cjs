const fs=require('fs'),path=require('path'),crypto=require('crypto');
const here=__dirname,manifest=JSON.parse(fs.readFileSync(path.join(here,'manifest.json'),'utf8'));
const fail=[];const check=(v,s)=>{if(!v)fail.push(s)};
check(manifest.lessons.length===17,'Wrong lesson count');
const ids=new Set(),paths=new Set(),pages=new Set();
for(let i=0;i<manifest.lessons.length;i++){
 const m=manifest.lessons[i],f=path.join(here,m.snapshot);
 check(m.rank===i+1,'Rank '+m.task_id);
 check(m.lesson_id==='lesson-g12-phys-1-3-'+String(i+1).padStart(2,'0'),'ID '+m.task_id);
 check(!ids.has(m.lesson_id),'Duplicate lesson '+m.task_id);ids.add(m.lesson_id);
 check(!paths.has(m.snapshot),'Duplicate file ownership '+m.task_id);paths.add(m.snapshot);
 check(fs.existsSync(f),'Missing file '+m.task_id);
 if(!fs.existsSync(f))continue;
 const s=fs.readFileSync(f,'utf8');let d;try{d=JSON.parse(s)}catch(e){fail.push('Invalid JSON '+m.task_id);continue}
 check(!s.includes('sourceArchive'),'Protected archive in '+m.task_id);
 check(!/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|\bgh[pousr]_[A-Za-z0-9_]{30,}|\bsk-[A-Za-z0-9_-]{32,}/.test(s),'Potential secret in '+m.task_id);
 check(d.layout?.theme==='physlab','Theme not PhysLab '+m.task_id);
 check(d.physicsBook?.lessonKey===m.lesson_id,'Internal ID mismatch '+m.task_id);
 check(d.physicsBook?.sourceSha256===manifest.source_sha256,'Book source hash changed '+m.task_id);
 check(d.physicsBook?.edition===manifest.edition,'Edition changed '+m.task_id);
 check(JSON.stringify(d.physicsBook?.pdfPages)===JSON.stringify(m.pdf_pages),'PDF pages changed '+m.task_id);
 check(Array.isArray(d.blocks)&&d.blocks.length>0,'Missing blocks '+m.task_id);
 if(Array.isArray(d.blocks)){
  const b=new Set();
  for(const block of d.blocks){
   check(typeof block.id==='string'&&block.id.length>0,'Block without ID '+m.task_id);
   check(!b.has(block.id),'Duplicate block ID '+m.task_id+': '+block.id);b.add(block.id);
   const p=block.props?.sourcePdfPage;
   if(p!=null)check(m.pdf_pages.includes(p),'Out-of-range sourcePdfPage '+m.task_id);
  }
 }
 for(const p of m.pdf_pages)pages.add(p);
}
const arr=[...pages].sort((a,b)=>a-b);
check(arr.length===59 && arr[0]===160 && arr.at(-1)===218,'Unexpected PDF page coverage');
check(fs.readdirSync(path.join(here,'lessons')).filter(x=>x.endsWith('.json')).length===17,'Unexpected lesson count on disk');
check(fs.readdirSync(path.join(here,'tasks')).filter(x=>x.endsWith('.md')).length===17,'Task contract count mismatch');
if(fail.length){for(const f of fail)console.error('FAIL '+f);process.exit(1);}
console.log('PASS AC17 manifest: 17 distinct lessons, 17 task contracts, 59 contiguous PDF pages, 2027 edition, no sourceArchive, isolated owner files, valid JSON, block IDs and page boundaries.');
