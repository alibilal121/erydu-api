const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('assert/strict');
const w=__dirname,root=w+'/private-development-20261016';fs.mkdirSync(root,{recursive:true,mode:0o700});fs.chmodSync(root,0o700);
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const presets=JSON.parse(fs.readFileSync(w+'/new-account-default-voices.json')),available=new Set(presets.map(v=>v.id));
const profiles={
japanese:{primary:'onwK4e9ZLuTAKqWW03F9',secondary:'cgSgspJ2msm6clMCkdW9'},
korean:{primary:'bIHbv24MWmeRgasZH58o',secondary:'EXAVITQu4vr4xnSDxMaL'},
french:{primary:'JBFqnCBsd6RMkjVDRZzb',secondary:'FGY2WhTYpPnrIDTdsKH5'},
german:{primary:'Xb7hH8MSUJpSbSDYk0k2',secondary:'CwhRBWXzGAHq8TQ4Fs17'},
turkish:{primary:'cjVigY5qzO86Huf0OWal',secondary:'pFZP5JQG7iQjIQuC4Bku'},
arabic:{primary:'nPczCjzI2devNBz1zQrb',secondary:'hpp4J3VqNfWAUOO0d1Us'}
};
for(const p of Object.values(profiles))for(const id of Object.values(p))assert(available.has(id),'Default voice not verified');
const jobs=new Map(),units=[];
for(const [slug,profile]of Object.entries(profiles))for(let n=3;n<=12;n++){
const dir=w+'/'+slug+'-unit'+String(n).padStart(2,'0');if(fs.existsSync(dir+'/audio-complete.json'))continue;
const p=JSON.parse(fs.readFileSync(dir+'/audio-plan.json')),file=fs.readdirSync(dir+'/ready')[0],d=JSON.parse(fs.readFileSync(dir+'/ready/'+file)),primary=d.audio_policy.primary_voice;
const unit={id:d.units[0].id,slug,number:n,source_directory:dir,locale:d.locale,cast:d.story.cast.map(c=>({...c})),recordings:[],published:false,usage:'private personal development; not for public deployment'};
for(const role of ['primary','secondary']){
const originals=p.normals.filter(a=>(a.voice===primary)===(role==='primary'));
const roleComplete=originals.every(a=>fs.existsSync(a.dest));
const voice=roleComplete?originals[0].voice:profile[role];const ci=role==='primary'?0:1;unit.cast[ci].voice_id=voice;
unit.cast[ci].replacement=voice!==d.story.cast[ci].voice_id;
for(const a of originals){
if(roleComplete){unit.recordings.push({original_key:a.key,text:a.text,voice:a.voice,role,reused_paid:true,normal_path:a.dest,slow_path:p.slows.find(s=>s.text===a.text&&s.voice===a.voice).dest});continue;}
const signature=JSON.stringify([a.locale,voice,a.text]),key=hash(signature),raw=root+'/raw/'+key+'.mp3',normal=root+'/normal/'+key+'.mp3',slow=root+'/slow/'+key+'.mp3';
if(!jobs.has(signature))jobs.set(signature,{signature,key,original_keys:[],locale:a.locale,text:a.text,voice,role,raw_file:raw,normal_path:normal,slow_path:slow,units:[],provider:'ElevenLabs',model:'eleven_multilingual_v2',licence:'Free plan; private noncommercial development only; public distribution not authorized'});
const j=jobs.get(signature);if(!j.original_keys.includes(a.key))j.original_keys.push(a.key);if(!j.units.includes(unit.id))j.units.push(unit.id);
unit.recordings.push({original_key:a.key,key,text:a.text,voice,role,reused_paid:false,normal_path:normal,slow_path:slow});
}
}
unit.character_consistency='One fixed actual voice per character in this story; incomplete roles replaced as a whole; original assets preserved';
units.push(unit);
}
for(const sub of ['raw','normal','slow'])fs.mkdirSync(root+'/'+sub,{recursive:true,mode:0o700});
const plan={at:new Date().toISOString(),usage:'Private personal development only; not published',publication_authorized:false,original_content_modified:false,voice_profiles:profiles,units,jobs:[...jobs.values()]};
plan.text_characters=plan.jobs.reduce((s,j)=>s+j.text.length,0);
fs.writeFileSync(root+'/plan.json',JSON.stringify(plan,null,2),{mode:0o600});
console.log(JSON.stringify({private_units:units.length,recordings:plan.jobs.length,text_characters:plan.text_characters,first_unit:units[0].id,published:false}));
