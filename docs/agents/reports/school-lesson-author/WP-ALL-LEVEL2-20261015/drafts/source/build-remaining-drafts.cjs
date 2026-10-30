const fs=require('fs'),path=require('path');
const w=__dirname,code=process.argv[2]||'FR';
const specs={FR:['french','french-a2','french-a1','Français A2'],DE:['german','german-a2','german-a1','Deutsch A2'],TR:['turkish','turkish-a2','turkish-journey','Türkçe A2'],AR:['arabic','arabic-a2','arabic-foundations','العربية A2'],ZH:['chinese','chinese-hsk2','chinese-basics','汉语 HSK 2'],JA:['japanese','japanese-n4','japanese-n5','日本語 N4'],KO:['korean','korean-topik2','korean-topik1','한국어 TOPIK I 2급']};
if(!specs[code])throw Error('Unsupported language');
const [slug,id,prior,nativeName]=specs[code],banks=JSON.parse(fs.readFileSync(w+'/'+slug+'-units03-12-banks.json'));
const profiles=JSON.parse(fs.readFileSync(w+'/unit02/unit02-language-banks.json'));
const plan=JSON.parse(fs.readFileSync(w+'/level2-curriculum-plan.json')).courses.find(c=>c.id===id);
const base=fs.readFileSync(w+'/unit02/build-unit02.cjs','utf8'),pictures=JSON.parse(fs.readFileSync(w+'/english-illustrations.json'));
let previous=JSON.parse(fs.readFileSync(w+'/unit02/ready/'+id+'.json'));
for(const input of banks){
 const n=input.n,nn=String(n).padStart(2,'0'),dir=w+'/'+slug+'-unit'+nn;
 if(fs.existsSync(dir+'/publication.json'))throw Error('Refusing to rebuild published unit '+n);
 if(input.rows.length!==15||input.cloze.length!==4)throw Error('Bank shape');
 if(['ZH','JA'].includes(code)&&(!input.readings||input.readings.length!==15||!input.word_variants))throw Error('Readings and word tiles required');
 fs.mkdirSync(dir,{recursive:true});
 const b=structuredClone(profiles);b[code]={...b[code],title:plan.units[n-1].title,grammar:input.grammar,grammar_ar:input.ar,rows:input.rows,cloze:input.cloze,readings:input.readings||null,word_variants:input.word_variants||null};
 // Do not inherit Unit 2 word-tile examples or readings.
 if(code==='KO'&&!b[code].word_variants)b[code].word_variants=[1,9,13,14].map(i=>[i,input.rows[i][0].replace(/[.,!?؟¿¡。！？]/gu,'').split(/\s+/)]);
 fs.writeFileSync(dir+'/unit'+nn+'-language-banks.json',JSON.stringify(b));
 let review=previous.vocabulary.slice(0,4);
 if(n===12){review=[];for(const num of [1,3,5,8]){const p=num===1?w+'/ready/'+id+'.json':w+'/'+slug+'-unit'+String(num).padStart(2,'0')+'/ready/'+id+'.json';review.push(...JSON.parse(fs.readFileSync(p)).vocabulary.slice(0,2));}}
 fs.writeFileSync(dir+'/prerequisites.json',JSON.stringify({[prior]:{id,icon:previous.course.icon,vocabulary:review}}));
 let build=base.replaceAll('unit02','unit'+nn).replaceAll('-u02','-u'+nn).replaceAll('Unit 2','Unit '+n).replaceAll('الوحدة 2','الوحدة '+n)
 .replace("offset=code==='EN'?23:15","offset="+15*(n-1))
 .replace('for(const [code,b] of Object.entries(banks)){',"for(const [code,b] of Object.entries(banks)){if(code!=="+JSON.stringify(code)+")continue;")
 .replace('b.target,description:',"targetThemes[code]["+(n-1)+"],description:");
 fs.writeFileSync(dir+'/build-unit'+nn+'.cjs',build);require(dir+'/build-unit'+nn+'.cjs');
 const p=dir+'/courses/'+id+'.json',d=JSON.parse(fs.readFileSync(p)),themes=JSON.parse(fs.readFileSync(dir+'/theme-translations.json')),nativeTitle=themes.targetThemes[code][n-1];
 d.course.name_target=nativeName;d.course.is_published=0;
 d.course.description='Unpublished curriculum draft. Audio and independent language review are pending.';
 d.course.description_ar='مسودة منهج غير منشورة؛ التسجيلات والمراجعة اللغوية المستقلة قيد الإعداد.';
 const u=d.units[0];u.order_number=n;u.title_ar=plan.units[n-1].title_ar;u.title_target=nativeTitle;u.review_vocabulary_ids=review.map(v=>v.id);
 for(const [j,l]of u.lessons.entries()){
  l.title_target=themes.roleTargets[code][j]+' — '+nativeTitle;
  for(const [ri,e]of l.exercises.filter(e=>e.metadata.source==='review').entries()){
   const index=(j*2+ri)%review.length,v=review[index];e.question='Earlier-unit review. Choose: '+v.translation;e.correct_answer=v.word;
   e.options=Array.from({length:Math.min(4,review.length)},(_,i)=>review[(index+i)%review.length].word);e.options.push(e.options.shift());
   e.metadata.vocab_ids=[v.id];e.hint='Recall the meaning of this expression from an earlier unit.';
   e.metadata.feedback='The expression means: '+v.translation;e.metadata.ar.question='مراجعة وحدة سابقة. اختر: '+v.translation_ar;
   e.metadata.ar.hint='استرجع معنى العبارة التي درستها في وحدة سابقة.';e.metadata.ar.feedback='المعنى الصحيح: '+v.translation_ar;
  }
  for(const e of l.exercises){
   if(e.type==='fill-blank'){const full=e.question.split(': ').slice(1).join(': ').replace('___',e.correct_answer);
    e.metadata.feedback='Correct sentence: '+full;e.metadata.ar.feedback='الجملة الصحيحة: '+(code==='AR'?full:'\u2068'+full+'\u2069');
   }
   if(e.type==='word-order'){e.metadata.accepted=[e.correct_answer];e.correct_answer=e.metadata.word_order_tokens.join(['ZH','JA'].includes(code)?'':' ');}
  }
 }
 d.guidebook.title_ar=u.title_ar+' — '+profiles[code].level;d.guidebook.tips_ar[0].title=u.title_ar;
 d.guidebook.grammar_notes=d.guidebook.grammar_notes.split('\n\nPractice tip')[0]+'\n\nPractice\nRead the situation, identify the speaker and time, then select the form. Practise the dialogue with a partner and change one detail.';
 d.guidebook.grammar_notes_ar=d.guidebook.grammar_notes_ar.split('\n\nللتدرّب')[0]+'\n\nللتدرّب\nاقرأ الموقف وحدّد المتحدّث والزمن ثم اختر الصيغة. تدرّب على الحوار مع زميل وغيّر تفصيلًا واحدًا.';
 d.story.title=plan.units[n-1].title+': A Practical Conversation';d.story.title_ar=u.title_ar+': حوار عملي';
 if(input.questions)d.story.questions=input.questions;
 d.scope={requested:'Complete second level',authored:'Unit '+n+' draft',planned_units:12,published:false,full_level_complete:false};
 d.work_package='WP-'+code+'-LEVEL2-U'+nn;d.review={automated:false,independent_language:false,arabic_human:false,human_pronunciation:false,audio:false};
 const picture=pictures.find(a=>a.unit===n).url;
 function images(o){if(Array.isArray(o))o.forEach(images);else if(o&&typeof o==='object')for(const[k,v]of Object.entries(o)){if((k==='image_url'||k==='cover_image_url')&&v)o[k]=picture;else images(v);}}images(d);
 fs.writeFileSync(p,JSON.stringify(d,null,2));previous=d;
 fs.copyFileSync(w+'/voice-casting-plan.json',dir+'/voice-casting-plan.json');
 let prep=fs.readFileSync(w+'/unit02/prepare-audio.cjs','utf8').replace("fs.mkdirSync(w+'/audio'","for(const a of JSON.parse(fs.readFileSync('"+w+"/unit02/audio-plan.json')).normals)if(fs.existsSync(a.dest))cache.set(sig(a.locale,a.voice,a.text),a.dest);\nfs.mkdirSync(w+'/audio'");
 prep=prep.replace("reviewed:true,review_scope:'automated file decode and source mapping'","reviewed:false,review_scope:'planned source mapping; audio not generated or decoded'");
 fs.writeFileSync(dir+'/prepare-audio.cjs',prep);require(dir+'/prepare-audio.cjs');
 let validation=fs.readFileSync(w+'/unit02/validate-courses.cjs','utf8')
 .replace("assert(JSON.parse(fs.readFileSync(w+'/audio-complete.json')).complete);","const draft=process.env.DRAFT_ONLY==='1';if(!draft)assert(JSON.parse(fs.readFileSync(w+'/audio-complete.json')).complete);")
 .replace("const audio=JSON.parse(fs.readFileSync(w+'/audio-complete.json'));assert.equal(audio.decoded,342);assert.equal(audio.failures,0);","const audio=draft?{decoded:0,failures:null}:JSON.parse(fs.readFileSync(w+'/audio-complete.json'));if(!draft){assert.equal(audio.decoded,JSON.parse(fs.readFileSync(w+'/audio-plan.json')).normals.length*2);assert.equal(audio.failures,0);}")
 .replace('new_lessons:36,new_exercises:432','new_lessons:4,new_exercises:48')
 .replace('decoded_audio:342','decoded_audio:audio.decoded,audio_validation:draft?\'not_run\':\'passed\',published:false')
 .replace("e.metadata.word_order_tokens.join(' ')","e.metadata.word_order_tokens.join(['ZH','JA'].includes(d.code)?'':' ')")
 .replace("[...e.metadata.word_order_tokens].reverse().join(' ')","[...e.metadata.word_order_tokens].reverse().join(['ZH','JA'].includes(d.code)?'':' ')")
 .replace('d.review.automated=true;','d.review.automated=true;d.review.audio=!draft;');
 fs.writeFileSync(dir+'/validate-courses.cjs',validation);
}
console.log('Unpublished draft packages prepared for '+code+'. No audio generated; no content published.');
