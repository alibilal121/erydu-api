const fs=require('fs'),assert=require('assert/strict');
const {auditExercise}=require('/home/eryducom/apps/erydu-api/scripts/audit-course-draft');
const {isCorrectAnswer}=require('/home/eryducom/apps/erydu-api/services/answerGrader');
const w=__dirname,d=JSON.parse(fs.readFileSync(w+'/unit-ready.json')),s=JSON.parse(fs.readFileSync(w+'/story-ready.json'));
const u=d.units[0],l=u.lessons[0],ids=new Set([...d.vocabulary.map(v=>v.id),...u.review_vocabulary_ids]);
assert.equal(d.course.id,'english-a2');assert.equal(d.course.parent_course_id,null);assert.equal(d.units.length,1);assert.equal(u.lessons.length,1);assert.equal(l.exercises.length,12);assert.equal(d.vocabulary.length,8);assert.equal(l.order_number,1);
let assertions=0;for(const e of l.exercises){
assert.deepEqual(auditExercise(e),[],e.id);assert.equal(e.metadata.lang,'en-US');assert(e.metadata.ar.question&&e.metadata.ar.hint&&e.metadata.ar.feedback);assert(e.metadata.vocab_ids.length);for(const id of e.metadata.vocab_ids)assert(ids.has(id));
if(!['match','matching'].includes(e.type)){assert(isCorrectAnswer(e,e.correct_answer),e.id);assert(!isCorrectAnswer(e,'deliberately wrong answer'),e.id);assertions+=2;}
if(['multiple-choice','listening','fill-blank','true-false'].includes(e.type))for(const option of e.options){assert.equal(isCorrectAnswer(e,option),option===e.correct_answer,e.id+' '+option);assertions++;}
if(e.type==='word-order'){assert(isCorrectAnswer(e,e.metadata.word_order_tokens.join(' ')));assert(!isCorrectAnswer(e,[...e.metadata.word_order_tokens].reverse().join(' ')));assertions+=2;}
if(['listening','speak','speaking'].includes(e.type))assert(e.audio_url&&e.metadata.audio_slow_url&&e.metadata.audio_text);
if(e.type==='fill-blank'||e.type==='word-order')assert.equal(e.audio_url,null,'Answer leaked in pre-answer audio');
if(e.type!=='true-false')for(const text of e.options.filter((_,i)=>!['match','matching'].includes(e.type)||i%2===0)){const a=e.metadata.option_audio.find(x=>x.text===text);assert(a?.audio_url&&a.slow_audio_url);}
}
assert.equal(l.exercises.filter(e=>e.type==='true-false'&&e.correct_answer==='true').length,1);assert.equal(l.exercises.filter(e=>e.type==='true-false'&&e.correct_answer==='false').length,1);assert(l.exercises.filter(e=>e.metadata.source==='review').length>=2);
for(const v of d.vocabulary){assert(v.translation&&v.translation_ar&&v.example_sentence&&v.example_translation_ar&&v.audio_url&&v.audio_slow_url);}
assert.equal(d.guidebook.key_phrases.length,8);for(const f of ['key_phrases','key_phrases_ar'])for(const p of d.guidebook[f])assert(p.audio_url&&p.audio_slow_url&&p.translation);
assert.equal(s.lines.length,12);assert.equal(s.questions.length,3);for(const line of s.lines)assert(line.audio_url&&line.audio_slow_url&&line.translation);for(const q of s.questions){assert(q.en&&q.ar);assert.equal(q.options_en.length,q.options_ar.length);assert(q.correct>=0&&q.correct<q.options_en.length);}
const result={at:new Date().toISOString(),course:'english-a2',units:1,lessons:1,exercises:12,new_vocabulary:8,guidebook_phrases:8,story_lines:12,story_questions:3,structural_failures:0,answer_assertions:assertions,balanced_true_false:true,retrieval_items:2,full_unit_complete:false,human_review:false};
fs.writeFileSync(w+'/draft-validation.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));