const fs=require('fs'),path=require('path'),crypto=require('crypto');
const dir=__dirname,d=JSON.parse(fs.readFileSync(path.join(dir,'unit.json')));
const root='/home/eryducom',work=root+'/audio-work/english-u11-20261014';
const sha='1ffb34c752ecf5d402f04cfb4b392c77f57c54bc';
const pictures={plane:['Airplane','airplane'],departure:['Airplane departure','airplane_departure'],arrival:['Airplane arrival','airplane_arrival'],suitcase:['Luggage','luggage'],ticket:['Ticket','ticket'],hotel:['Hotel','hotel'],bed:['Bed','bed'],bell:['Bellhop bell','bellhop_bell'],key:['Key','key'],wifi:['Antenna bars','antenna_bars'],map:['World map','world_map']};
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
async function picturesDownload(){
 const licenseUrl='https://raw.githubusercontent.com/microsoft/fluentui-emoji/'+sha+'/LICENSE';
 const lic=await fetch(licenseUrl);if(!lic.ok)throw Error('Image licence unavailable');const license=await lic.text();if(!license.includes('MIT License'))throw Error('Unexpected image licence');fs.writeFileSync(dir+'/assets/LICENSE-Microsoft.txt',license);
 const manifest=[];
 for(const [key,[folder,name]] of Object.entries(pictures)){
 const source='https://raw.githubusercontent.com/microsoft/fluentui-emoji/'+sha+'/assets/'+encodeURIComponent(folder)+'/3D/'+name+'_3d.png';
 const res=await fetch(source,{signal:AbortSignal.timeout(15000)});if(!res.ok)throw Error('Picture download HTTP '+res.status);
 const bytes=Buffer.from(await res.arrayBuffer());if(bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')throw Error('Not PNG');
 const file=key+'.png';fs.writeFileSync(dir+'/assets/'+file,bytes);manifest.push({key,file:'assets/'+file,source,source_commit:sha,license:'MIT',copyright:'Microsoft Corporation',license_file:'assets/LICENSE-Microsoft.txt',sha256:hash(bytes),width:bytes.readUInt32BE(16),height:bytes.readUInt32BE(20),bytes:bytes.length,modified:false});
 }
 fs.writeFileSync(dir+'/image-manifest.json',JSON.stringify(manifest,null,2));
 for(const v of d.vocabulary)if(v.image_key)v.image_url='https://realtime.erydu.com/media/learning/english-u11-20261014/'+v.image_key+'.png';
 for(const e of d.units[0].lessons.flatMap(l=>l.exercises))if(e.image_key)e.image_url='https://realtime.erydu.com/media/learning/english-u11-20261014/'+e.image_key+'.png';
 d.units[0].illustration_url='https://realtime.erydu.com/media/learning/english-u11-20261014/hotel.png';console.log('IMAGES',manifest.length);
}
const old=JSON.parse(fs.readFileSync(root+'/audio-work/english-elevenlabs-20261004T131130Z/after-manifest.json'));
const oldByText=new Map(old.recordings.map(r=>[r.text,r]));
const queue=new Map(),references=[];
function need(text,voice='XrExE9yKIg1WjnnlVkGX',speed=1){
 text=String(text).trim();if(!text||!/[A-Za-z]/.test(text))throw Error('Invalid audio text');
 const key=hash(JSON.stringify({text,voice,model:'eleven_multilingual_v2',speed,locale:'en-US'}));
 const oldRecord=voice==='XrExE9yKIg1WjnnlVkGX'&&speed===1?oldByText.get(text):null;
 let local,url,reused=false;
 if(oldRecord){local=root+'/course-recordings/english-elevenlabs-20261004T131130Z/'+oldRecord.recording_key+'.mp3';if(fs.existsSync(local)){url='https://realtime.erydu.com/media/audio/english-elevenlabs-20261004T131130Z/'+oldRecord.recording_key+'.mp3';reused=true;}}
 if(!reused){local=work+'/audio/'+key+'.mp3';url='https://realtime.erydu.com/media/audio/english-u11-20261014/'+key+'.mp3';}
 if(!queue.has(key))queue.set(key,{key,text,voice_id:voice,voice_name:voice==='SAz9YHcvj6GT2YYXdXww'?'River':'Matilda',provider:'ElevenLabs',model_id:'eleven_multilingual_v2',locale:'en-US',speed,local_path:local,audio_url:url,reused,license_url:'https://elevenlabs.io/terms-of-use',generated_at:null,pronunciation_reviewed:false,review_scope:'file decoding and source text mapping; human pronunciation review pending'});
 return url;
}
function audioFor(text,voice){return {text,lang:'en-US',audio_url:need(text,voice),slow_audio_url:need(text,voice,0.75),provider:'ElevenLabs',reviewed:false,pronunciation_reviewed:false};}
async function plan(){
 await picturesDownload();fs.mkdirSync(work+'/audio',{recursive:true,mode:0o700});
 for(const v of d.vocabulary){const r=audioFor(v.word);v.audio_url=r.audio_url;v.audio_slow_url=r.slow_audio_url;v.example_audio=audioFor(v.example_sentence);}
 for(const l of d.units[0].lessons)for(const e of l.exercises){
  if(e.metadata.audio_text){const voice=e.type==='listening'&&l.order_number>=3?'SAz9YHcvj6GT2YYXdXww':undefined;const r=audioFor(e.metadata.audio_text,voice);e.audio_url=r.audio_url;e.metadata.audio_slow_url=r.slow_audio_url;e.metadata.audio_provenance=r;}
  if(e.type==='speaking')e.metadata.audio_text=e.correct_answer;
  const targetOptions=(e.options||[]).filter(o=>typeof o==='string'&&/[A-Za-z]/.test(o)&&!/[\u0600-\u06ff]/.test(o)&&!['true','false'].includes(o));
  e.metadata.option_audio=targetOptions.map(t=>audioFor(t));
 }
 for(const p of d.guidebook.key_phrases){const r=audioFor(p.phrase);p.audio_url=r.audio_url;p.audio_slow_url=r.slow_audio_url;}d.guidebook.key_phrases_ar=d.guidebook.key_phrases.map(p=>({...p,translation:p.translation_ar}));
 for(const n of d.guidebook.grammar_notes)for(const example of n.examples)example.audio=audioFor(example.target);
 d.guidebook.grammar_notes_ar=d.guidebook.grammar_notes_ar.map((n,i)=>({...n,examples:d.guidebook.grammar_notes[i].examples}));
 const rows=[...queue.values()],pending=rows.filter(r=>!r.reused&&!fs.existsSync(r.local_path)),characters=pending.reduce((a,r)=>a+r.text.length,0);
 if(characters>14000)throw Error('Unit audio character cap exceeded: '+characters);
 fs.writeFileSync(dir+'/unit.json',JSON.stringify(d,null,2));fs.writeFileSync(dir+'/audio-manifest.json',JSON.stringify(rows,null,2));fs.writeFileSync(work+'/plan.json',JSON.stringify({rows:rows.length,reused:rows.filter(r=>r.reused).length,requests:pending.length,characters,cap:14000},null,2));console.log('AUDIO_PLAN',JSON.stringify({rows:rows.length,reused:rows.filter(r=>r.reused).length,requests:pending.length,characters}));
}
plan().catch(e=>{console.error(e.message);process.exitCode=1});
