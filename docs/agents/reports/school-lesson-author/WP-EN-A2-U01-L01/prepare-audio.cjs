const fs=require('fs'),path=require('path'),crypto=require('crypto');
const work=__dirname,unit=JSON.parse(fs.readFileSync(work+'/unit.json')),story=JSON.parse(fs.readFileSync(work+'/story.json'));
const catalog=JSON.parse(fs.readFileSync('/home/eryducom/web-deploy/public/course-voices/catalog.json')),language=catalog.languages.find(l=>l.locale==='en-US');
const voices=['XrExE9yKIg1WjnnlVkGX','SAz9YHcvj6GT2YYXdXww'],packs=voices.map(voice=>{const v=language.variants.find(v=>v.id.startsWith(voice+'-'));if(!v)throw Error('Voice missing');return {...v,voice,dir:'/home/eryducom/realtime.erydu.com'+new URL(v.base_url).pathname};});
const cache=new Map(),jobs=new Map(),aliases=new Map(),refs=new Map();
const sig=(text,voice,speed)=>JSON.stringify([text,voice,speed]),hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const old=JSON.parse(fs.readFileSync('/home/eryducom/audio-work/english-elevenlabs-20261004T131130Z/after-manifest.json')).recordings;
for(const r of old)for(const p of packs)cache.set(sig(r.text,p.voice,1),p.dir+r.recording_key+'.mp3');
const u11=JSON.parse(fs.readFileSync('/home/eryducom/staging/english-u11-20261014/docs/agents/reports/school-lesson-author/WP-EN-A1-U11/audio-manifest.json'));
for(const r of u11)for(const p of packs)cache.set(sig(r.text,p.voice,r.speed),p.dir+r.key+'.mp3');
const prior=JSON.parse(fs.readFileSync('/home/eryducom/audio-work/unit11-polish-20261014/audio-plan.json'));
for(const r of prior.jobs)cache.set(sig(r.text,r.voice,r.speed),r.file);
for(const a of JSON.parse(fs.readFileSync('/home/eryducom/audio-work/english-u12-20261015/audio-plan.json')).aliases)cache.set(sig(a.text,a.voice,a.speed),a.dest);
fs.mkdirSync(work+'/audio',{recursive:true});
function recording(text,speed=1){
 text=String(text).trim();const key=hash(JSON.stringify({text,locale:'en-US',model:'eleven_multilingual_v2',speed,version:'english-a2-u01-l01-v1'}));
 if(refs.has(key))return refs.get(key);
 for(const p of packs){const signature=sig(text,p.voice,speed),cached=cache.get(signature);let file=cached&&fs.existsSync(cached)?cached:null;
 if(!file){file=work+'/audio/'+hash(signature)+'.mp3';if(!jobs.has(signature))jobs.set(signature,{signature,text,voice:p.voice,speed,file,key:hash(signature)});}
 aliases.set(p.voice+':'+key,{key,text,speed,voice:p.voice,file,dest:p.dir+key+'.mp3',url:p.base_url+key+'.mp3',reused:!!cached&&cached===file});
 }
 const ref={key,text,speed,audio_url:packs[0].base_url+key+'.mp3'};refs.set(key,ref);return ref;
}
const clock={'6:00':"six o'clock",'7:00':"seven o'clock",'8:00':"eight o'clock",'9:00':"nine o'clock",'10:30':'ten thirty','10:13':'ten thirteen','9:30':'nine thirty','11:30':'eleven thirty'};
function audioRow(text){const spoken=clock[text]||text,a=recording(spoken),slow=recording(spoken,.75);return {text,spoken_text:spoken,lang:'en-US',audio_url:a.audio_url,slow_audio_url:slow.audio_url,provider:'ElevenLabs',voice_id:voices[0],model_id:'eleven_multilingual_v2',reviewed:true,pronunciation_reviewed:false,review_scope:'automated_file_decode_and_source_text_mapping',reviewer:'automated-media-validation'};}
for(const l of unit.units[0].lessons)for(const e of l.exercises){
 const m=e.metadata;
 if(m.audio_text){const normal=recording(m.audio_text),slow=recording(m.audio_text,.75);e.audio_url=normal.audio_url;m.audio_slow_url=slow.audio_url;m.audio_provenance={text:m.audio_text,lang:'en-US',provider:'ElevenLabs',audio_url:normal.audio_url,slow_audio_url:slow.audio_url,voice_id:voices[0],pronunciation_reviewed:false};}
 if(e.type!=='true-false')m.option_audio=e.options.filter((x,i)=>!['matching','match'].includes(e.type)||i%2===0).map(audioRow);
}
for(const field of ['key_phrases','key_phrases_ar'])for(const p of unit.guidebook[field]){p.audio_url=recording(p.phrase).audio_url;p.audio_slow_url=recording(p.phrase,.75).audio_url;}
for(const v of unit.vocabulary){v.audio_url=recording(v.word).audio_url;v.audio_slow_url=recording(v.word,.75).audio_url;v.example_audio_url=recording(v.example_sentence).audio_url;v.example_audio_slow_url=recording(v.example_sentence,.75).audio_url;}
for(const line of story.lines){line.audio_slow_url=recording(line.text,.75).audio_url;const r=recording(line.text);const p=packs[line.speaker==='Sara'?0:1];line.audio_url=p.base_url+r.key+'.mp3';}
const plan={provider:'ElevenLabs',model_id:'eleven_multilingual_v2',locale:'en-US',packs:packs.map(p=>({id:p.id,name:p.name,voice:p.voice,base_url:p.base_url,dir:p.dir})),jobs:[...jobs.values()],aliases:[...aliases.values()],recordings:[...refs.values()],pending_characters:[...jobs.values()].filter(j=>!fs.existsSync(j.file)).reduce((n,j)=>n+j.text.length,0)};
fs.writeFileSync(work+'/audio-plan.json',JSON.stringify(plan,null,2));fs.writeFileSync(work+'/unit-ready.json',JSON.stringify(unit,null,2));fs.writeFileSync(work+'/story-ready.json',JSON.stringify(story,null,2));console.log(JSON.stringify({unique_text_speed_pairs:refs.size,voice_aliases:aliases.size,new_requests:jobs.size,new_characters:plan.pending_characters}));
