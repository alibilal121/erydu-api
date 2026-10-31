const fs=require('fs'),assert=require('assert/strict'),crypto=require('crypto');
const w=__dirname,R='/home/eryducom/apps/erydu-api/docs/agents/reports/school-lesson-author/WP-ALL-LEVEL2-20261015',B='/home/eryducom/backups/all-level2-20261015';
const specs=[['FR','french','french-a2'],['DE','german','german-a2'],['TR','turkish','turkish-a2'],['AR','arabic','arabic-a2'],['ZH','chinese','chinese-hsk2'],['JA','japanese','japanese-n4'],['KO','korean','korean-topik2']];
const cast=JSON.parse(fs.readFileSync(w+'/voice-casting-plan.json')).languages,unique=new Map(),courses=[],allIds=new Set(),images=new Set();let answerChecks=0,sourceChars=0,courseUnits=0;
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
for(const [code,slug,id]of specs){
 const items=[];const banks=JSON.parse(fs.readFileSync(w+'/'+slug+'-units03-12-banks.json'));
 assert.equal(banks.length,10);
 for(let n=3;n<=12;n++){
 const dir=w+'/'+slug+'-unit'+String(n).padStart(2,'0'),d=JSON.parse(fs.readFileSync(dir+'/ready/'+id+'.json')),v=JSON.parse(fs.readFileSync(dir+'/draft-validation.json')),p=JSON.parse(fs.readFileSync(dir+'/audio-plan.json'));
 assert.equal(v.structural_failures,0);assert.equal(v.audio_validation,'not_run');assert.equal(v.decoded_audio,0);assert.equal(d.scope.published,false);assert.equal(d.course.is_published,0);assert.equal(d.review.audio,false);assert(!fs.existsSync(dir+'/publication.json'));assert.equal(d.units[0].order_number,n);
 const b=banks.find(u=>u.n===n);assert(b);assert.equal(new Set(b.rows.map(r=>r[0])).size,15);
 for(const r of b.rows){assert.equal(r.length,3);r.forEach(s=>assert(typeof s==='string'&&s.trim()));}
 if(['ZH','JA'].includes(code))assert(b.readings.length===15&&b.readings.every(Boolean));
 if(code==='AR')for(const r of b.rows)assert(/[\u064b-\u0652]/.test(r[0]),'Missing Arabic vowel marks');
 function ids(o){if(Array.isArray(o))return o.forEach(ids);if(o&&typeof o==='object'){if(o.id){assert(!allIds.has(o.id),'Duplicate ID '+o.id);allIds.add(o.id);}for(const [k,x]of Object.entries(o))if(k!=='course')ids(x);}}
 // Course and can-do IDs repeat by design in references; check actual content entity IDs only.
 for(const obj of [d.units[0],...d.units[0].lessons,...d.units[0].lessons.flatMap(l=>l.exercises),...d.vocabulary,d.guidebook,d.story,...d.story.lines]){assert(!allIds.has(obj.id),'Duplicate content ID '+obj.id);allIds.add(obj.id);}
 const actors=new Map();
 for(const [i,line]of d.story.lines.entries()){
 assert.equal(line.text,b.rows[i][0]);assert.equal(line.translation_en,b.rows[i][1]);assert.equal(line.translation,b.rows[i][2]);
 assert.equal(line.speaker,d.story.cast[i%2].name);
 if(actors.has(line.speaker))assert.equal(actors.get(line.speaker),line.voice_id);actors.set(line.speaker,line.voice_id);
 }
 assert.equal(new Set(actors.values()).size,2);
 for(const l of d.units[0].lessons)for(const e of l.exercises){
 const ar=e.metadata.ar;for(const key of ['question','hint','feedback'])assert.equal((ar[key].match(/\u2068/g)||[]).length,(ar[key].match(/\u2069/g)||[]).length,'Bidi pair '+e.id);
 if(e.type==='fill-blank'&&code!=='AR')assert(ar.feedback.includes('\u2068')&&ar.feedback.includes('\u2069'));
 }
 const image=d.guidebook.tips[0].image_url;assert(image.includes('/level2-20261015/fluent/'));images.add(image);assert(d.story.cover_image_url===image);
 for(const q of d.story.questions){assert.equal(new Set(q.options_en).size,3);assert.equal(new Set(q.options_ar).size,3);assert(q.correct>=0&&q.correct<3);}
 for(const a of p.normals){
 if(fs.existsSync(a.dest)||a.reused&&fs.existsSync(a.raw_file))continue;
 const key=JSON.stringify([a.locale,a.voice,a.text]);
 if(!unique.has(key))unique.set(key,{...a,units:[]});unique.get(key).units.push(d.units[0].id);
 }
 sourceChars+=p.planned_characters;answerChecks+=v.answer_checks;courseUnits++;
 items.push({unit:n,id:d.units[0].id,lessons:4,exercises:48,phrases:15,story_lines:8,structural_validation:'passed',grading_validation:'passed',audio:'pending',published:false,sha256:hash(fs.readFileSync(dir+'/ready/'+id+'.json'))});
 const dest=R+'/drafts/'+slug+'/unit'+String(n).padStart(2,'0');fs.mkdirSync(dest,{recursive:true});
 for(const f of ['audio-plan.json','prerequisites.json','draft-validation.json','flutter-fixtures.json','validate-courses.cjs'])fs.copyFileSync(dir+'/'+f,dest+'/'+f);
 fs.copyFileSync(dir+'/ready/'+id+'.json',dest+'/content.json');
 }
 courses.push({code,course:id,slug,draft_units:10,draft_lessons:40,draft_exercises:480,draft_stories:10,draft_guidebooks:10,units:items});
}
const jobs=[...unique.values()],chars=jobs.reduce((s,j)=>s+j.text.length,0);
const perLanguage=specs.map(([code,slug,id])=>{const related=jobs.filter(j=>j.units.some(u=>courses.find(c=>c.course===id).units.some(v=>v.id===u)));return{code,course:id,unique_recordings:related.length,text_characters:related.reduce((s,j)=>s+j.text.length,0),primary_recordings:related.filter(j=>j.voice===cast.find(c=>c.locale===j.locale).primary).length,secondary_story_recordings:related.filter(j=>j.voice!==cast.find(c=>c.locale===j.locale).primary).length};});
const balance=JSON.parse(fs.readFileSync(w+'/balance-current.json'));
const audio={at:new Date().toISOString(),provider:'ElevenLabs',model:'eleven_multilingual_v2',primary_full_voice_first:true,second_full_packs:false,character_voices_fixed:true,source_plan_characters:sourceChars,deduplicated_recordings:jobs.length,deduplicated_text_characters:chars,slow_versions:'Derived locally at 0.75 speed; no second TTS charge',available_credits:balance.remaining,balance_checked_at:balance.at,nominal_credit_estimate:chars,nominal_additional_credits_needed:Math.max(0,chars-balance.remaining),estimate_scope:'Standard 1 credit per text character; actual account and voice modifiers may differ. No paid overage or plan change authorized or performed.',status:'blocked: available allowance cannot cover remaining full recording batch',languages:perLanguage,jobs};
const summary={at:new Date().toISOString(),published_units:38,published_lessons:152,published_exercises:1824,new_draft_units:courseUnits,new_draft_lessons:courseUnits*4,new_draft_exercises:courseUnits*48,new_draft_stories:courseUnits,new_draft_guidebooks:courseUnits,draft_answer_checks:answerChecks,structural_failures:0,unique_draft_content_ids:allIds.size,guidebook_and_story_images:images.size,audio_validation:'not_run; recordings pending',live_database_changed:false,full_levels_complete:false,independent_language_review:false,arabic_human_review:false,human_pronunciation_review:false,framework_alignment_review_pending:true,vocabulary_scope:'15 original functional phrases per draft unit. Independent breadth/level review remains necessary; no external proficiency certification claim.',courses,audio_summary:{recordings:jobs.length,text_characters:chars,available_credits:balance.remaining,nominal_additional_credits_needed:audio.nominal_additional_credits_needed}};
fs.writeFileSync(w+'/remaining-audio-plan.json',JSON.stringify(audio,null,2));fs.writeFileSync(w+'/remaining-draft-summary.json',JSON.stringify(summary,null,2));
const p=w+'/level2-curriculum-plan.json',plan=JSON.parse(fs.readFileSync(p));
const backup=B+'/curriculum-before-draft-completion.json';if(!fs.existsSync(backup))fs.copyFileSync(p,backup);fs.chmodSync(backup,0o600);
plan.draft_checkpoint_at=summary.at;plan.authored_units=108;plan.published_units=38;plan.unpublished_draft_units=70;plan.full_levels_complete=false;
for(const c of plan.courses){const dc=courses.find(x=>x.course===c.id);if(!dc)continue;c.status='2 published units; Units 3–12 authored as unpublished drafts; audio and independent level/language review pending';for(const u of c.units)if(u.order_number>=3)u.status='unpublished draft; structural/grading checks passed; audio and independent review pending';}
fs.writeFileSync(p,JSON.stringify(plan,null,2));
fs.mkdirSync(R+'/drafts/source',{recursive:true});
for(const name of ['build-remaining-drafts.cjs','refine-draft-banks.cjs','refine-draft-packages.cjs','finalize-drafts.cjs','final-draft-checks.sh','rebuild-refined-drafts.sh',...specs.map(s=>s[1]+'-units03-12-banks.json')])if(fs.existsSync(w+'/'+name))fs.copyFileSync(w+'/'+name,R+'/drafts/source/'+name);
for(const name of ['remaining-audio-plan.json','remaining-draft-summary.json','level2-curriculum-plan.json','balance-current.json','final-draft-checks.log'])fs.copyFileSync(w+'/'+name,R+'/drafts/'+name);
const report='# Remaining Level 2 drafts — 15 October 2026\n\n70 unpublished units were assembled across French, German, Turkish, Arabic, Chinese, Japanese and Korean. They contain 280 lessons, 3,360 exercises, 70 stories and 70 guidebooks. All final structural and grading checks passed ('+answerChecks+' answer checks). Normal/slow recordings are planned, not generated or decoded.\n\nThe published checkpoint remains 38 units: 12 English, 12 Spanish and 2 in each other language. No live database content or learner progress was changed during this draft batch.\n\nAudio: '+jobs.length+' unique new recordings, '+chars+' text characters after deduplication. The account has '+balance.remaining+' credits. At the standard one-credit-per-character estimate, the shortfall is '+audio.nominal_additional_credits_needed+' credits; actual account/voice modifiers may differ. No paid overage or subscription change was performed.\n\nKeep these drafts unpublished until their recordings and release checks are complete. Independent language, Arabic, pronunciation and framework/breadth review remain pending. The 15 functional phrases per unit must not be represented as an official vocabulary-list completion or a proficiency certification.\n\nReproduction: build-remaining-drafts.cjs CODE builds from a source bank; refine-draft-packages.cjs applies final feedback, story-question and reading refinements; final-draft-checks.sh validates all 70 units with DRAFT_ONLY=1; finalize-drafts.cjs archives evidence and rebuilds the deduplicated audio plan. Do not run a published-unit builder over released content. No publish script is provided for these incomplete packages.\n';
fs.writeFileSync(R+'/drafts/README.md',report);console.log(JSON.stringify({...summary,courses:courses.map(c=>({course:c.course,draft_units:c.draft_units})),audio_plan_saved:true}));
