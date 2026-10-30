const fs=require('fs'),cp=require('child_process'),path=require('path'),crypto=require('crypto'),assert=require('assert/strict');
const w=__dirname,run=w+'/credit-run-20261015',hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function ff(args){const r=cp.spawnSync('/home/eryducom/bin/ffmpeg',['-nostdin','-hide_banner','-v','error','-threads','1','-filter_threads','1',...args],{encoding:'utf8',env:{...process.env,OMP_NUM_THREADS:'1',OPENBLAS_NUM_THREADS:'1'}});if(r.status!==0)throw Error('FFmpeg '+(r.error?.code||r.stderr));}
const results=[];
for(const slug of ['chinese','japanese','korean','french','german','turkish','arabic'])for(let n=3;n<=12;n++){
const dir=w+'/'+slug+'-unit'+String(n).padStart(2,'0'),plan=JSON.parse(fs.readFileSync(dir+'/audio-plan.json'));
if(fs.existsSync(dir+'/audio-complete.json'))continue;
const available=plan.normals.filter(a=>fs.existsSync(a.raw_file));if(!available.length)continue;const complete=available.length===plan.normals.length;
const manifest=[];
for(const a of available){
fs.mkdirSync(path.dirname(a.dest),{recursive:true});
if(!fs.existsSync(a.dest)){const temp=a.dest+'.working.mp3';ff(['-i',a.raw_file,'-af','loudnorm=I=-18:TP=-1.5:LRA=7','-ac','1','-ar','44100','-b:a','128k','-y',temp]);assert(fs.statSync(temp).size>500);fs.chmodSync(temp,0o644);fs.renameSync(temp,a.dest);}
manifest.push({...a,provider:'ElevenLabs',model_id:'eleven_multilingual_v2',licence:'Existing paid ElevenLabs plan',source_sha256:hash(fs.readFileSync(a.raw_file)),sha256:hash(fs.readFileSync(a.dest)),processing:'mono 44.1kHz 128kbps MP3; loudnorm -18 LUFS / -1.5dBTP',human_pronunciation_review:false});
}
for(const s of plan.slows.filter(s=>available.some(a=>a.locale===s.locale&&a.voice===s.voice&&a.text===s.text))){
const a=plan.normals.find(a=>a.locale===s.locale&&a.voice===s.voice&&a.text===s.text);assert(a);
if(!fs.existsSync(s.dest)){const temp=s.dest+'.working.mp3';ff(['-i',a.dest,'-af','atempo=0.75','-ac','1','-ar','44100','-b:a','128k','-y',temp]);assert(fs.statSync(temp).size>500);fs.chmodSync(temp,0o644);fs.renameSync(temp,s.dest);}
manifest.push({...s,source:a.url,provider:'ElevenLabs source; locally derived slow version',model_id:'eleven_multilingual_v2',licence:'Existing paid ElevenLabs plan',sha256:hash(fs.readFileSync(s.dest)),processing:'ffmpeg atempo=0.75, pitch preserved',human_pronunciation_review:false});
}
for(const a of manifest)ff(['-i',a.dest,'-f','null','-']);
fs.writeFileSync(dir+'/audio-manifest.json',JSON.stringify(manifest,null,2));fs.writeFileSync(dir+(complete?'/audio-complete.json':'/audio-partial.json'),JSON.stringify({complete,normal:available.length,slow:manifest.length-available.length,decoded:manifest.length,failures:0,at:new Date().toISOString()},null,2));
for(const file of fs.readdirSync(dir+'/ready')){
const d=JSON.parse(fs.readFileSync(dir+'/ready/'+file));d.review.audio=complete;d.scope.media_status=complete?'Normal and slow recordings generated; file decoding passed; human pronunciation review pending':'Some normal and slow recordings generated and decoded; remaining recordings pending';
for(const l of d.units[0].lessons)for(const e of l.exercises)for(const a of e.metadata.option_audio||[]){a.reviewed=fs.existsSync('/home/eryducom/realtime.erydu.com'+new URL(a.audio_url).pathname);a.review_scope=a.reviewed?'automated file decode and source mapping':'recording pending';a.pronunciation_reviewed=false;}
for(const sub of ['ready','courses'])fs.writeFileSync(dir+'/'+sub+'/'+file,JSON.stringify(d,null,2));
}
results.push({slug,unit:n,decoded:manifest.length,complete});console.log(JSON.stringify(results.at(-1)));
}
fs.writeFileSync(run+'/processed-units-latest.json',JSON.stringify({at:new Date().toISOString(),results},null,2));
