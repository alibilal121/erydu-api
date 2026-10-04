const path=require('path');
const fs=require('fs');
const root=path.resolve(__dirname,'../docs/agents/reports/school-lesson-author/KOREAN-TOPIK1-CONTENT');
function assemble(){
 const result=require('child_process').spawnSync('python3',[path.join(root,'assemble-beginner-draft.py')],{encoding:'utf8'});
 if(result.status!==0) throw Error(result.stderr||result.stdout);
 return JSON.parse(fs.readFileSync(path.join(root,'complete-beginner-draft.json'),'utf8'));
}
const draft=assemble();
const vocabulary=new Map(draft.units.flatMap(u=>u.vocabulary.map(v=>[v.id,v])));

test('each bilingual guidebook has translated examples tied to actual taught source records',()=>{
 expect(draft.units).toHaveLength(12);
 draft.units.forEach((u,index)=>{
  const g=u.guidebook,manifest=draft.guidebook_source_manifest[index];
  expect(g.grammar_notes).toHaveLength(3);expect(g.grammar_notes_ar).toHaveLength(3);
  g.grammar_notes.forEach((note,i)=>{
   const ar=g.grammar_notes_ar[i];
   expect(note.examples.length).toBeGreaterThanOrEqual(2);expect(note.examples.length).toBeLessThanOrEqual(3);
   expect(ar.examples).toHaveLength(note.examples.length);
   expect(note.common_mistake).toBeTruthy();expect(ar.common_mistake).toBeTruthy();
   note.examples.forEach((example,j)=>{
    const v=vocabulary.get(manifest.grammar_examples[i].vocab_ids[j]);
    expect(example.target).toBe(v.word);expect(example.translation).toBe(v.translation);
    expect(ar.examples[j].target).toBe(v.word);expect(ar.examples[j].translation).toBe(v.translation_ar);
    expect(example.audio_url).toBeNull();expect(ar.examples[j].audio_url).toBeNull();
   });
  });
 });
});

test('curated phrase lists and tips remain paired in English and Arabic',()=>{
 draft.units.forEach(u=>{
  const g=u.guidebook;
  expect(g.key_phrases.length).toBeGreaterThanOrEqual(8);expect(g.key_phrases.length).toBeLessThanOrEqual(12);
  expect(g.key_phrases_ar.map(p=>p.phrase)).toEqual(g.key_phrases.map(p=>p.phrase));
  expect(new Set(g.key_phrases.map(p=>p.phrase)).size).toBe(g.key_phrases.length);
  expect(g.tips_ar).toHaveLength(g.tips.length);
  expect(g.tips.length).toBeGreaterThanOrEqual(3);
  [...g.tips,...g.tips_ar].forEach(t=>expect(typeof t).toBe('string'));
 });
});

test('supplement does not alter course exercises, vocabulary, learner IDs or recordings',()=>{
 draft.units.forEach((u,i)=>{
  const raw=require(path.join(root,'unit-'+String(i+1).padStart(2,'0')+'-content.json')).units[0];
  expect(u.vocabulary).toEqual(raw.vocabulary);expect(u.guidebook.id).toBe(raw.guidebook.id);
  const fields=e=>[e.id,e.type,e.correct_answer,e.options,e.audio_url,e.metadata.vocab_ids];
  expect(u.lessons.flatMap(l=>l.exercises.map(fields))).toEqual(raw.lessons.flatMap(l=>l.exercises.map(fields)));
 });
 expect(draft.course.is_published).toBe(0);
 draft.units.forEach(u=>expect(u.guidebook.review).toBe('NOT REVIEWED'));
});

test('guidebook display objects contain prose and examples, not provenance IDs or mixed support fields',()=>{
 draft.units.forEach(u=>{
  for(const field of ['grammar_notes','grammar_notes_ar']) u.guidebook[field].forEach(note=>{
   expect(Object.keys(note).sort()).toEqual(['common_mistake','examples','rule','title']);
   note.examples.forEach(example=>expect(Object.keys(example).sort()).toEqual(['audio_url','target','translation']));
  });
 });
});

test('offline guidebook assembly is deterministic and its references never point to later units',()=>{
 const before=fs.readFileSync(path.join(root,'guidebooks-review.json'),'utf8');
 assemble();expect(fs.readFileSync(path.join(root,'guidebooks-review.json'),'utf8')).toBe(before);
 const unitOf=new Map(draft.units.flatMap((u,i)=>u.vocabulary.map(v=>[v.id,i+1])));
 draft.guidebook_source_manifest.forEach((m,i)=>{
  const ids=[...m.key_phrase_ids,...m.grammar_examples.flatMap(n=>n.vocab_ids)];
  ids.forEach(id=>{expect(unitOf.has(id)).toBe(true);expect(unitOf.get(id)).toBeLessThanOrEqual(i+1);});
 });
});
