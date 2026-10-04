const parts = Array.from({length:12}, (_, i) => require('../docs/agents/reports/school-lesson-author/JAPANESE-N5-CONTENT/unit-'+String(i+1).padStart(2,'0')+'-content.json'));
const units=parts.map(d=>d.units[0]);
const unit=units[11];
const vocabulary=units.flatMap(u=>u.vocabulary);
const words=new Map(vocabulary.map(v=>[v.id,v]));
const exercises=units.flatMap(u=>u.lessons.flatMap(l=>l.exercises));

test('assembled beginner draft has twelve units without adding integration vocabulary',()=>{
 expect(units).toHaveLength(12);
 expect(units.flatMap(u=>u.lessons)).toHaveLength(48);
 expect(exercises).toHaveLength(504);
 expect(new Set(exercises.map(e=>e.id)).size).toBe(504);
 expect(vocabulary).toHaveLength(257);
 expect(words.size).toBe(257);
 expect(unit.vocabulary).toEqual([]);
 unit.lessons.forEach(l=>expect(l.new_vocabulary_ids).toEqual([]));
 expect(unit.review_vocabulary).toHaveLength(24);
 expect(new Set(unit.review_vocabulary.map(v=>v.source_unit)).size).toBeGreaterThanOrEqual(8);
});

test('all exercise references and single-word choice answers resolve actual authored records',()=>{
 exercises.forEach(e=>{
  e.metadata.vocab_ids.forEach(id=>expect(words.has(id)).toBe(true));
  if(e.type==='multiple-choice' && e.metadata.vocab_ids.length===1) expect(e.correct_answer).toBe(words.get(e.metadata.vocab_ids[0]).word);
 });
 unit.review_vocabulary.forEach(v=>{
  expect(v.word).toBe(words.get(v.id).word);
  expect(v.tokens).toEqual(words.get(v.id).tokens);
 });
});

test('integration sentence tiles preserve prior canonical target forms',()=>{
 unit.lessons.flatMap(l=>l.exercises).filter(e=>e.type==='word-order').forEach(e=>{
  expect(e.metadata.word_order_tokens.join('')).toBe(e.correct_answer);
  expect([...e.options].sort()).toEqual([...e.metadata.word_order_tokens].sort());
 });
 const used=new Set(unit.lessons.flatMap(l=>l.exercises).flatMap(e=>e.metadata.vocab_ids));
 unit.review_vocabulary.forEach(v=>expect(used.has(v.id)).toBe(true));
 unit.lessons.flatMap(l=>l.exercises).forEach(e=>expect(e.metadata.retrieval).toBe(true));
});

test('full draft keeps unpublished and empty-recording release gates',()=>{
 parts.forEach(p=>expect(p.course.is_published).toBe(0));
 const listening=exercises.filter(e=>e.type==='listening');
 const speaking=exercises.filter(e=>e.type==='speaking');
 expect(listening).toHaveLength(96);
 expect(speaking).toHaveLength(48);
 [...listening,...speaking].forEach(e=>{expect(e.audio_url).toBeNull();expect(e.metadata.audio_pending).toBe(true);});
 unit.lessons.forEach(l=>{expect(l.title_ar).toBeTruthy();expect(l.description_ar).toBeTruthy();});
});

test('offline assembly preserves IDs and answers while eliminating repeated generic hints',()=>{
 const path=require('path');
 const root=path.resolve(__dirname,'../docs/agents/reports/school-lesson-author/JAPANESE-N5-CONTENT');
 const run=require('child_process').spawnSync('python3',[path.join(root,'assemble-beginner-draft.py')],{encoding:'utf8'});
 expect(run.status).toBe(0);
 const assembled=require(path.join(root,'complete-beginner-draft.json'));
 const compiled=assembled.units.flatMap(u=>u.lessons.flatMap(l=>l.exercises));
 expect(assembled.course.title_ar).toBeTruthy();
 expect(assembled.course.title_target).toBeTruthy();
 assembled.units.forEach(u=>{expect(u.can_do).toHaveLength(3);expect(u.description_ar).toBeTruthy();});
 compiled.forEach(e=>{expect(e.metadata.feedback).toBeTruthy();expect(e.metadata.ar.feedback).toBeTruthy();});
 expect(compiled.map(e=>[e.id,e.correct_answer,e.options])).toEqual(exercises.map(e=>[e.id,e.correct_answer,e.options]));
 const hints={};compiled.forEach(e=>hints[e.hint]=(hints[e.hint]||0)+1);
 expect(Math.max(...Object.values(hints))).toBeLessThan(10);
 const audit=require('child_process').spawnSync(process.execPath,[path.resolve(__dirname,'../scripts/audit-course-draft.js'),path.join(root,'complete-beginner-draft.json')],{encoding:'utf8'});
 expect(audit.status).toBe(1);
 expect(audit.stdout).toContain('SUMMARY: 96 failures, 0 warnings.');
 expect((audit.stdout.match(/R5 .*listening without audio_url/g)||[])).toHaveLength(96);
 expect((audit.stdout.match(/R3 .*tiles are not exactly the words of the answer/g)||[])).toHaveLength(0);
 const {validWordTiles}=require('../scripts/audit-course-draft');
 const ordered=compiled.filter(e=>['word-order','sentence-builder'].includes(e.type));
 expect(ordered).toHaveLength(48);
 expect(ordered.every(e=>validWordTiles(e,e.options))).toBe(true);
});
