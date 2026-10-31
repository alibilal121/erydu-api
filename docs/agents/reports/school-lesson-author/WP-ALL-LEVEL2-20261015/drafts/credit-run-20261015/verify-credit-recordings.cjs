const fs=require('fs'),assert=require('assert/strict');const w=__dirname,run=w+'/credit-run-20261015';
async function main(){const units=[],urls=new Set();let checks=0;for(const slug of ['chinese','japanese','korean','french','german','turkish','arabic'])for(let n=3;n<=12;n++){
const dir=w+'/'+slug+'-unit'+String(n).padStart(2,'0');if(!fs.existsSync(dir+'/audio-manifest.json'))continue;
const m=JSON.parse(fs.readFileSync(dir+'/audio-manifest.json')),complete=fs.existsSync(dir+'/audio-complete.json');m.forEach(a=>urls.add(a.url));
if(complete){const v=JSON.parse(fs.readFileSync(dir+'/draft-validation.json'));assert.equal(v.audio_validation,'passed');assert.equal(v.structural_failures,0);checks+=v.answer_checks;}
units.push({slug,unit:n,complete,decoded:m.length});
}
const failures=[];let i=0;const list=[...urls];async function worker(){while(i<list.length){const url=list[i++];try{const r=await fetch(url,{method:'HEAD',signal:AbortSignal.timeout(12000)});if(r.status!==200)failures.push({url,status:r.status});}catch(e){failures.push({url,error:e.message});}}}await Promise.all(Array.from({length:6},worker));
const ledger=JSON.parse(fs.readFileSync(run+'/ledger.json')),summary={at:new Date().toISOString(),unique_new_recordings:ledger.filter(r=>r.status==='saved').length,actual_reported_credit_cost:ledger.reduce((s,r)=>s+Number(r.character_cost||0),0),effective_credits_left:JSON.parse(fs.readFileSync(run+'/balance-before.json')).remaining-ledger.reduce((s,r)=>s+Number(r.character_cost||r.characters),0),complete_units:units.filter(u=>u.complete).length,partial_units:units.filter(u=>!u.complete).length,units,unique_audio_urls:list.length,media_url_failures:failures,full_unit_answer_checks:checks,new_units_published:0,new_account:{tier:'free',credits:10000,default_voices_available:21,generation_performed:false,usage_rights:'Noncommercial use with attribution; commercial use requires a paid plan'},human_pronunciation_review:false,independent_language_review:false};
fs.writeFileSync(run+'/verification.json',JSON.stringify(summary,null,2));assert.equal(failures.length,0);console.log(JSON.stringify(summary));}
main().catch(e=>{console.error(e.stack);process.exitCode=1});
