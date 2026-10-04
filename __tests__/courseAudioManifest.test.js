const { buildManifest, keyFor, staticRecording, csv } = require('../scripts/lib/courseAudioManifest');
const course = {id:'es',language:'Spanish',level:'A1',is_published:1};
function data(exercises=[],vocabulary=[]) {return {courses:[course],exercises,vocabulary};}
function ex(extra={}) {return {id:'e',course_id:'es',type:'listening',question:'Listen and choose the exact expression.',
  options:['hola','adiós'],correct_answer:'hola',metadata:{lang:'es-ES'},...extra};}
test('one recording maps to all exact NFC text and locale slots; duplicate options retain indices',()=>{
 const m=buildManifest(data([ex({metadata:{lang:'es-ES',transcript:'hola'},options:['hola','hola']})],
  [{id:'v',course_id:'es',word:'hola'}]));
 const group=m.recordings.find(r=>r.text==='hola');
 expect(group.slots).toHaveLength(4);
 expect(group.missing_slots).toBe(4);
 expect(m.slots.filter(s=>s.field==='metadata.option_audio').map(s=>s.option_index)).toEqual([0,1]);
 expect(keyFor('es-ES','cafe\u0301')).toBe(keyFor('es-ES','café'));
 expect(keyFor('es-ES','hola')).not.toBe(keyFor('es-MX','hola'));
});
test('meaning listening uses uniquely linked target vocabulary, never the translation answer',()=>{
 const m=buildManifest(data([ex({question:'Listen and choose the correct meaning',correct_answer:'hello',options:['hello','bye'],
   metadata:{lang:'es-ES',vocab_ids:['v']}})],[{id:'v',course_id:'es',word:'hola',translation:'hello'}]));
 const prompt=m.slots.find(s=>s.role==='listening_prompt');
 expect(prompt.text).toBe('hola'); expect(prompt.text_source).toBe('unique_linked_vocabulary_meaning');
 expect(m.slots.filter(s=>s.role==='option_word_or_phrase').every(s=>s.status==='needs_text_or_locale_review')).toBe(true);
});
test('ambiguous or unlinked meaning targets require review rather than invented audio',()=>{
 const m=buildManifest(data([ex({question:'Listen and choose the meaning',correct_answer:'hello',metadata:{lang:'es-ES',vocab_ids:['v','w']}})],
  [{id:'v',course_id:'es',word:'hola',translation:'hello'},{id:'w',course_id:'es',word:'buenas',translation:'hello'}]));
 expect(m.slots.find(s=>s.role==='listening_prompt').recording_key).toBe('');
});
test('declared transcript takes priority over a translated listening answer',()=>{
 const m=buildManifest(data([ex({question:'Listen and choose the meaning',correct_answer:'hello',metadata:{lang:'es-ES',audio_text:'hola'}})]));
 expect(m.slots.find(s=>s.role==='listening_prompt').text).toBe('hola');
});
test('conflicting transcripts and speaking answers require review',()=>{
 for(const exercise of [ex({metadata:{lang:'es-ES',audio_text:'hola',transcript:'adiós'}}),
  ex({type:'speaking',metadata:{lang:'es-ES',transcript:'adiós'}})]) {
   expect(buildManifest(data([exercise])).slots[0].recording_key).toBe('');
 }
});
test('matching includes only the target column and never support meanings',()=>{
 const m=buildManifest(data([ex({type:'match',question:'Match each word to its meaning',options:['hola','hello','adiós','bye']})]));
 expect(m.slots.map(s=>s.text)).toEqual(['hola','adiós']);
 expect(m.slots.map(s=>s.option_index)).toEqual([0,2]);
});
test('missing explicit lang is inherited for export only, not claimed active playback',()=>{
 const m=buildManifest(data([ex({type:'speaking'}),ex({id:'w',type:'word-order',metadata:{},options:['yo','soy']})]));
 const row=m.slots.find(s=>s.source_id==='w');
 expect(row.locale).toBe('es-ES'); expect(row.locale_source).toBe('inherited_existing_course_metadata');
 expect(row.client_note).toContain('does not activate playback');
});
test('multiple course locales do not pick an arbitrary vocabulary dialect',()=>{
 const m=buildManifest(data([ex({type:'speaking'}),ex({id:'w',type:'speaking',metadata:{lang:'es-MX'}})],
  [{id:'v',course_id:'es',word:'hola'}]));
 expect(m.slots.find(s=>s.source_id==='v').locale).toBe('');
});
test('stored static URL is unchecked; unsupported TTS is still missing',()=>{
 const a=buildManifest(data([ex({audio_url:'https://realtime.erydu.com/api/uploads/audio/a.mp3'})]));
 expect(a.slots.find(s=>s.role==='listening_prompt').status).toBe('stored_url_unchecked');
 const b=buildManifest(data([ex({audio_url:'https://api.streamelements.com/kappa/v2/speech?text=hola'})]));
 expect(b.slots.find(s=>s.role==='listening_prompt').status).toBe('needs_recording');
});
test('recordings must be reviewed, exact text, one record and exact declared locale',()=>{
 for(const records of [[{text:'hola',lang:'es-ES',audio_url:'/hola.mp3',reviewed:false}],
   [{text:'hola',lang:'es-MX',audio_url:'/hola.mp3',reviewed:true}],
   [{text:'hola',lang:'es-ES',audio_url:'/a.mp3',reviewed:true},{text:'hola',lang:'es-ES',audio_url:'/b.mp3',reviewed:true}]]) {
  const m=buildManifest(data([ex({type:'match',options:['hola','hello'],metadata:{lang:'es-ES',option_audio:records}})]));
  expect(m.slots[0].status).not.toBe('stored_url_unchecked');
 }
});
test('non-listening prompts with declared target text retain their own attachment slot',()=>{
 const m=buildManifest(data([ex({type:'multiple-choice',question:'What does hola mean?',metadata:{lang:'es-ES',audio_text:'hola'}})]));
 expect(m.slots.find(s=>s.role==='exercise_prompt').field).toBe('audio_url');
});
test('legacy quoted meaning prompt recovers only a verified linked vocabulary target',()=>{
 const e=ex({type:'multiple-choice',question:'What does "hola" mean?',correct_answer:'hello',audio_url:'/old.mp3',metadata:{lang:'es-ES',vocab_ids:['v']}});
 const v={id:'v',course_id:'es',word:'hola',translation:'hello'};
 expect(buildManifest(data([e],[v])).slots.find(s=>s.role==='exercise_prompt').text).toBe('hola');
 expect(buildManifest(data([e],[{...v,word:'adiós'}])).slots.find(s=>s.role==='exercise_prompt').recording_key).toBe('');
});
test('verified Spanish checkpoint wording selects its exact target sentence',()=>{
 const e=ex({question:'Listen again and choose the correct sentence.',options:['Hola.','Adiós.'],correct_answer:'Hola.'});
 expect(buildManifest(data([e])).slots.find(s=>s.role==='listening_prompt').text).toBe('Hola.');
 expect(buildManifest(data([{...e,metadata:{lang:'en-US'}}])).slots.find(s=>s.role==='listening_prompt').recording_key).toBe('');
});
test('speaking, story and radio are target references, never learner submissions',()=>{
 const m=buildManifest({...data([ex({type:'speaking'})]),speaking_prompts:[{id:'p',course_id:'es',target_text:'hola'}],
  story_lines:[{id:'s',course_id:'es',line_text:'adiós'}],radio_lines:[{id:'r',course_id:'es',text:'buenas'}]});
 expect(m.slots.map(s=>s.table)).toEqual(['exercises','radio_lines','speaking_prompts','story_lines']);
 expect(m.slots.some(s=>s.table==='speaking_submissions')).toBe(false);
});
test('examples stay separate from word recordings when no example field exists',()=>{
 const m=buildManifest(data([ex({type:'speaking'})],[{id:'v',course_id:'es',word:'hola',example_sentence:'Hola, Ana.'}]));
 expect(m.notices[0].role).toBe('vocabulary_example');
 expect(m.slots.filter(s=>s.source_id==='v')).toHaveLength(1);
});
test('JSON-string metadata/options parse without mutation',()=>{
 const e=ex({metadata:JSON.stringify({lang:'es-ES',transcript:'hola'}),options:'["hola","adiós"]'});
 const before=JSON.stringify(e);expect(buildManifest(data([e])).slots).toHaveLength(3);expect(JSON.stringify(e)).toBe(before);
});
test('static URL validation rejects unsafe schemes, dynamic TTS and credentials',()=>{
 for(const url of ['http://site/a.mp3','//site/a.mp3','https://u:p@site/a.mp3','https://site/tts/a.mp3','javascript:alert(1)','https://site/a.mp3 x']) expect(staticRecording(url)).toBe(false);
 expect(staticRecording('/api/uploads/audio/a.mp3')).toBe(true);
});
test('CSV quotes text and blocks spreadsheet formulas, JSON text is exact',()=>{
 expect(csv([{text:'=1+1'},{text:'a,"b"\nc'}],['text'])).toContain('"\'=1+1"');
 expect(csv([{text:'a,"b"\nc'}],['text'])).toContain('"a,""b""\nc"');
});
