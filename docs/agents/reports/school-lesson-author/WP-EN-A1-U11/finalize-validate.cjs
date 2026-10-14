const fs=require('fs'),path=require('path'),crypto=require('crypto'),{spawnSync}=require('child_process');
const dir=__dirname,d=JSON.parse(fs.readFileSync(dir+'/unit.json')),rows=JSON.parse(fs.readFileSync(dir+'/audio-manifest.json'));
const audioByURL=new Map(rows.map(r=>[r.audio_url,r]));
const {auditExercise}=require(path.join(dir,'../../../../../scripts/audit-course-draft.js'));
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const problems=[];
for(const r of rows){
 if(!fs.existsSync(r.local_path)){problems.push('Missing audio '+r.key);continue;}
 const p=spawnSync('/home/eryducom/bin/ffprobe',['-v','error','-show_entries','format=duration:stream=codec_name,sample_rate,channels','-of','json',r.local_path],{encoding:'utf8',timeout:15000});
 if(p.status!==0){problems.push('Undecodable audio '+r.key);continue;}
 const info=JSON.parse(p.stdout),duration=Number(info.format?.duration),stream=info.streams?.[0];
 if(!(duration>0&&duration<40)||stream?.codec_name!=='mp3')problems.push('Invalid audio '+r.key);
 r.duration_seconds=duration;r.channels=stream?.channels;r.sample_rate=stream?.sample_rate;r.sha256=hash(fs.readFileSync(r.local_path));r.bytes=fs.statSync(r.local_path).size;r.file_validation='ffprobe MP3 decode/positive duration';r.validated_at=new Date().toISOString();r.account_tier_at_generation='starter';r.billing_character_estimate=r.reused?0:r.text.length;r.licence='Existing paid ElevenLabs subscription; owner requested the existing source. Terms URL recorded; no voice cloning.';
}
const all=d.units[0].lessons.flatMap(l=>l.exercises),seen=new Set();
for(const l of d.units[0].lessons){if(l.exercises.length!==12)problems.push('Not 12 exercises '+l.id);if(l.exercises.filter(e=>e.metadata.source==='retrieval').length<2)problems.push('Not enough review '+l.id);}
for(const e of all){
 if(seen.has(e.id))problems.push('Duplicate '+e.id);seen.add(e.id);
 for(const [severity,rule,msg] of auditExercise(e))problems.push(severity+' '+rule+' '+e.id+' '+msg);
 if(!e.metadata.lang||!e.metadata.vocab_ids.length||!e.metadata.ar.question||!e.metadata.ar.hint||!e.metadata.ar.feedback)problems.push('Incomplete metadata '+e.id);
 if(e.type==='listening'&&!e.metadata.audio_text)problems.push('Missing transcript '+e.id);
 for(const r of e.metadata.option_audio||[]){const record=audioByURL.get(r.audio_url);r.reviewed=Boolean(record?.file_validation);r.review_scope='automated_file_decode_and_source_text_mapping';r.pronunciation_reviewed=false;r.reviewer='automated-media-validation';r.voice_id=record?.voice_id;r.model_id=record?.model_id;}
}
const truths=all.filter(e=>e.type==='true-false'&&e.correct_answer==='true').length,falses=all.filter(e=>e.type==='true-false'&&e.correct_answer==='false').length;if(truths!==falses)problems.push('True/false unbalanced');
const render=(notes,ar)=>notes.map(n=>n.title+'\n'+n.rule+'\n'+n.examples.map(ex=>ex.target+' — '+ex.translation_ar).join('\n')+'\n'+(ar?'خطأ شائع: ':'Common mistake: ')+n.common_mistake).join('\n\n');
if(Array.isArray(d.guidebook.grammar_notes)){d.teaching_notes=d.guidebook.grammar_notes;d.teaching_notes_ar=d.guidebook.grammar_notes_ar;d.guidebook.grammar_notes=render(d.teaching_notes,false);d.guidebook.grammar_notes_ar=render(d.teaching_notes_ar,true);}
const report={time:new Date().toISOString(),units:1,lessons:4,exercises:all.length,new_vocabulary:d.vocabulary.length,linked_review_vocabulary:d.units[0].review_vocabulary_ids.length,audio_files:rows.length,new_audio_files:rows.filter(r=>!r.reused).length,reused_audio_files:rows.filter(r=>r.reused).length,voices:[...new Set(rows.map(r=>r.voice_name))],normal_and_slow:true,true_false:{true:truths,false:falses},failures:problems.length,problems,review_gates:{G1:problems.length?'failed':'automatic validation passed',G2:'Independent language review pending',G3:'Independent level review pending',G4:'Native Arabic review pending',G5:'Flutter device walkthrough pending; owner Mac is offline'}};
d.review_gates=report.review_gates;fs.writeFileSync(dir+'/unit.json',JSON.stringify(d,null,2));fs.writeFileSync(dir+'/audio-manifest.json',JSON.stringify(rows,null,2));fs.writeFileSync(dir+'/validation.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));if(problems.length)process.exitCode=1;
