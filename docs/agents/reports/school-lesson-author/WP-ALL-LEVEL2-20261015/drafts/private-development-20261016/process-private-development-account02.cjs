const fs=require('fs'),cp=require('child_process'),crypto=require('crypto'),assert=require('assert/strict');
const w=__dirname,root=w+'/private-development-20261016',plan=JSON.parse(fs.readFileSync(root+'/plan.json')),file=root+'/manifest.json',hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const done=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)).recordings:[],seen=new Set(done.map(r=>r.key));
function ff(args,info=false){const r=cp.spawnSync('/home/eryducom/bin/ffmpeg',['-nostdin','-hide_banner','-v',info?'info':'error','-threads','1','-filter_threads','1','-filter_complex_threads','1',...args.slice(0,-1),'-threads','1',args.at(-1)],{encoding:'utf8',env:{...process.env,OMP_NUM_THREADS:'1',OPENBLAS_NUM_THREADS:'1'}});if(r.status!==0)throw Error('Audio processing '+(r.error?.code||r.stderr));return r.stderr;}
function decoded(p){const s=ff(['-i',p,'-f','null','-'],true),m=s.match(/Duration:\s*(\d+):(\d+):([\d.]+)/);return m?Number(m[1])*3600+Number(m[2])*60+Number(m[3]):null;}
function checkpoint(){
const units=plan.units.map(u=>{const ready=u.recordings.filter(r=>r.reused_paid?fs.existsSync(r.normal_path)&&fs.existsSync(r.slow_path):seen.has(r.key));return{id:u.id,slug:u.slug,number:u.number,complete:ready.length===u.recordings.length,available_recordings:ready.length,total_recordings:u.recordings.length,cast:u.cast,reused_paid_recordings:u.recordings.filter(r=>r.reused_paid).length};});
const data={at:new Date().toISOString(),usage:'private personal development only',published:false,provider:'ElevenLabs',model:'eleven_multilingual_v2',settings:{stability:.7,similarity_boost:.75,use_speaker_boost:true,speed:.95},normal_format:'MP3 mono 44.1kHz 128kbps; loudnorm -18 LUFS/-1.5dBTP',slow_derivation:'atempo 0.75; pitch preserved',new_normal_recordings:done.length,new_slow_recordings:done.length,decoded_files:done.length*2,complete_units:units.filter(u=>u.complete).length,units,recordings:done,human_pronunciation_review:false,public_deployment_authorized:false};
fs.writeFileSync(file+'.tmp',JSON.stringify(data,null,2),{mode:0o600});fs.renameSync(file+'.tmp',file);return data;
}
async function main(){let emptyPasses=0;while(true){let added=0;
for(const j of plan.jobs){if(seen.has(j.key)||!fs.existsSync(j.raw_file))continue;
if(!fs.existsSync(j.normal_path)){const tmp=j.normal_path+'.tmp.mp3';ff(['-i',j.raw_file,'-af','loudnorm=I=-18:TP=-1.5:LRA=7','-ac','1','-ar','44100','-b:a','128k','-y',tmp]);assert(fs.statSync(tmp).size>500);fs.chmodSync(tmp,0o600);fs.renameSync(tmp,j.normal_path);}
if(!fs.existsSync(j.slow_path)){const tmp=j.slow_path+'.tmp.mp3';ff(['-i',j.normal_path,'-af','atempo=0.75','-ac','1','-ar','44100','-b:a','128k','-y',tmp]);assert(fs.statSync(tmp).size>500);fs.chmodSync(tmp,0o600);fs.renameSync(tmp,j.slow_path);}
const duration=decoded(j.normal_path),slowDuration=decoded(j.slow_path);assert(duration>0&&slowDuration>duration);done.push({...j,normal_sha256:hash(fs.readFileSync(j.normal_path)),slow_sha256:hash(fs.readFileSync(j.slow_path)),source_sha256:hash(fs.readFileSync(j.raw_file)),normal_duration_seconds:duration,slow_duration_seconds:slowDuration,decoded:true,human_pronunciation_review:false});seen.add(j.key);added++;if(done.length%10===0){const s=checkpoint();console.log(JSON.stringify({processed_recordings:done.length,complete_units:s.complete_units}));}
}
const status=checkpoint();if(fs.existsSync(root+'/accounts/account02/summary.json')){const missing=plan.jobs.some(j=>fs.existsSync(j.raw_file)&&!seen.has(j.key));if(!missing){console.log(JSON.stringify({finished:true,recordings:done.length,decoded_files:done.length*2,complete_units:status.complete_units}));return;}}
emptyPasses=added?0:emptyPasses+1;if(emptyPasses>600)throw Error('No new audio for 20 minutes; checkpoint saved');await new Promise(r=>setTimeout(r,2000));
}}
main().catch(e=>{checkpoint();console.error(e.stack);process.exitCode=1});
