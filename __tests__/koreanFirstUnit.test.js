const fs=require('fs'),path=require('path');
const d=JSON.parse(fs.readFileSync(path.join(__dirname,'../docs/agents/reports/school-lesson-author/KOREAN-TOPIK1-CONTENT/unit-01-content.json')));
test('partial scope stays unpublished and audio remains genuinely empty',()=>{
 expect(d.course.is_published).toBe(0);expect(d.units).toHaveLength(1);expect(d.release_blockers).toContain('Units 2–12 not authored');
 const exercises=d.units[0].lessons.flatMap(l=>l.exercises);expect(exercises).toHaveLength(42);
 expect(new Set(exercises.map(e=>e.id)).size).toBe(42);expect(exercises.every(e=>e.audio_url===null)).toBe(true);
 expect(d.course.name_ar).toMatch(/[\u0600-\u06ff]/);
});
test('only introduced vocabulary is exercised and checkpoint introduces none',()=>{
 const introduced=new Set();
 d.units[0].lessons.forEach((l,i)=>{expect(l.new_vocabulary_ids.length).toBeLessThanOrEqual([10,4,3,0][i]);l.new_vocabulary_ids.forEach(id=>introduced.add(id));
  for(const e of l.exercises){expect(e.metadata.ar.question).toMatch(/[\u0600-\u06ff]/);expect(e.metadata.vocab_ids.every(id=>introduced.has(id))).toBe(true);}
 });
 expect(introduced.size).toBe(17);
});
test('Korean word-bank canonical segments preserve particle attachment and spacing',()=>{
 const ex=d.units[0].lessons.flatMap(l=>l.exercises).filter(e=>e.type==='word-order');expect(ex).toHaveLength(4);
 for(const e of ex){expect(e.metadata.word_order_tokens.length).toBeGreaterThan(1);expect(e.metadata.word_order_tokens.join(' ')).toBe(e.correct_answer);
  expect([...e.options].sort()).toEqual([...e.metadata.word_order_tokens].sort());}
});

test('Arabic hints do not reveal non-speaking phrase answers',()=>{
 for(const e of d.units[0].lessons.flatMap(l=>l.exercises).filter(e=>!['speaking','match'].includes(e.type))){
 const norm=s=>s.toLowerCase().normalize('NFC').replace(/[。.!?،؟]/g,' ').trim();
 if(norm(e.correct_answer).length>=4)expect(norm(e.metadata.ar.hint)).not.toContain(norm(e.correct_answer));
 }
});
