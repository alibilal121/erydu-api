const fs=require('fs'),assert=require('assert/strict');
const w=__dirname,specs=[['FR','french','french-a2'],['DE','german','german-a2'],['TR','turkish','turkish-a2'],['AR','arabic','arabic-a2'],['ZH','chinese','chinese-hsk2'],['JA','japanese','japanese-n4'],['KO','korean','korean-topik2']];
const tasks={
3:[['Understand a work or study exchange.','فهم حوار عن العمل أو الدراسة.'],['Describe work or study using the unit forms.','وصف العمل أو الدراسة باستخدام تراكيب الوحدة.'],['Ask and answer a related follow-up question.','طرح سؤال متابعة مناسب والإجابة عنه.']],
4:[['Ask politely to change an appointment.','طلب تغيير موعد بأسلوب مهذّب.'],['Give and check contact details.','تقديم بيانات التواصل والتحقق منها.'],['Confirm the new date, time and next step.','تأكيد التاريخ والوقت والخطوة التالية.']],
5:[['Understand food quantities and ingredients.','فهم كميات الطعام ومكوناته.'],['Describe a simple cooking sequence.','وصف خطوات إعداد طعام بسيط.'],['Ask about ingredients and adapt the meal.','السؤال عن المكونات وتعديل الوجبة.']],
6:[['Understand a short conversation about travel plans.','فهم حوار قصير عن خطط السفر.'],['Describe a destination, transport and duration.','وصف الوجهة ووسيلة النقل والمدة.'],['Ask for and give practical travel details.','طلب معلومات عملية للسفر وتقديمها.']],
7:[['Describe how someone feels in simple language.','وصف الشعور والحالة بلغة بسيطة.'],['Arrange an appointment or explain a change of plans.','ترتيب موعد أو شرح تغيير في الخطط.'],['Understand the unit patterns in a health-related exchange.','فهم تراكيب الوحدة في حوار يتعلق بالصحة.']],
8:[['Understand a conversation about leisure activities.','فهم حوار عن أنشطة وقت الفراغ.'],['Describe activities and preferences using the unit forms.','وصف الأنشطة والتفضيلات باستخدام تراكيب الوحدة.'],['Make or respond to a plan for a shared activity.','اقتراح خطة لنشاط مشترك أو الرد عليها.']],
9:[['Understand a situation and its sequence of events.','فهم موقف وتسلسل أحداثه.'],['Describe an event using the unit grammar.','وصف حدث باستخدام تراكيب الوحدة.'],['Ask for and provide a relevant detail.','طلب تفصيل مرتبط بالموقف وتقديمه.']],
10:[['Understand plans, rules or advice in context.','فهم الخطط أو القواعد أو النصائح في سياقها.'],['Explain a next step using the unit patterns.','شرح خطوة مقبلة باستخدام تراكيب الوحدة.'],['Ask a practical question and respond clearly.','طرح سؤال عملي والرد بوضوح.']],
11:[['Compare two everyday choices.','المقارنة بين خيارين من الحياة اليومية.'],['Express an opinion or preference politely.','التعبير عن رأي أو تفضيل بأسلوب مهذّب.'],['Discuss an option and agree on a next step.','مناقشة خيار والاتفاق على خطوة تالية.']],
12:[['Explain a practical problem using familiar language.','شرح مشكلة عملية باستخدام لغة مألوفة.'],['Ask for information and compare alternatives.','طلب المعلومات والمقارنة بين البدائل.'],['Agree on the next action in a complete exchange.','الاتفاق على الإجراء التالي في حوار متكامل.']]
};
const alts={3:['A three-dimensional briefcase representing work and study.','حقيبة عمل ثلاثية الأبعاد ترمز إلى العمل والدراسة.'],4:['A calendar representing appointments.','تقويم يرمز إلى المواعيد.'],5:['A cooking illustration representing meal preparation.','رسم للطهي يرمز إلى إعداد الطعام.'],6:['A beach umbrella representing travel and holidays.','مظلة شاطئ ترمز إلى السفر والعطلات.'],7:['A stethoscope representing a health appointment.','سماعة طبيب ترمز إلى موعد صحي.'],8:['An artist palette representing leisure and culture.','لوحة ألوان ترمز إلى الترفيه والثقافة.'],9:['A clock representing timing and events.','ساعة ترمز إلى توقيت الأحداث.'],10:['A calendar representing plans and arrangements.','تقويم يرمز إلى الخطط والترتيبات.'],11:['A speech balloon representing discussion.','فقاعة حوار ترمز إلى النقاش.'],12:['A ticket representing an everyday travel task.','تذكرة ترمز إلى مهمة سفر من الحياة اليومية.']};
const strip=s=>String(s).replace(/[\u2066-\u2069]/g,'');
const iso=(s,code)=>code==='AR'?strip(s):'\u2068'+strip(s)+'\u2069';
const text=x=>String(x||'').normalize('NFC');
let count=0;
for(const [code,slug,id]of specs){
const banks=JSON.parse(fs.readFileSync(w+'/'+slug+'-units03-12-banks.json'));
for(const b of banks){
const nn=String(b.n).padStart(2,'0'),dir=w+'/'+slug+'-unit'+nn,p=dir+'/ready/'+id+'.json',d=JSON.parse(fs.readFileSync(p));assert(!fs.existsSync(dir+'/publication.json'));
const u=d.units[0],byWord=new Map(d.vocabulary.map(v=>[v.word,v])),allVocab=new Map([...d.vocabulary,...Object.values(JSON.parse(fs.readFileSync(dir+'/prerequisites.json'))).flatMap(v=>v.vocabulary)].map(v=>[v.word,v]));
u.can_do=tasks[b.n].map(([en,ar],i)=>({id:u.id+'-cd'+(i+1),en,ar}));
for(const l of u.lessons)for(const e of l.exercises){
const v=allVocab.get(e.correct_answer),rv=e.metadata.source==='review';
if(e.type==='multiple-choice'){
const meaning=v?.translation_ar||strip(e.metadata.ar.feedback).replace(/^المعنى الصحيح: /,'').replace(/^تعني العبارة: /,'');
e.metadata.ar.feedback='الإجابة الصحيحة: '+iso(e.correct_answer,code)+(meaning?' — '+meaning:'');
if(code==='AR'&&!rv&&v)e.metadata.ar.question='اختر العبارة العربية المقابلة لهذا المعنى: '+iso(v.translation,'EN');
}
if(e.type==='listening')e.metadata.ar.feedback='الجملة المسموعة: '+iso(e.correct_answer,code)+(v?' — '+v.translation_ar:'');
if(e.type==='fill-blank'){
const sentence=e.question.split(': ').slice(1).join(': '),full=sentence.replace('___',e.correct_answer);
e.metadata.ar.question='أكمل الجملة: '+iso(sentence,code);
e.metadata.ar.feedback='الجملة الصحيحة: '+iso(full,code);
}
if(e.type==='word-order'){
e.metadata.ar.question='رتّب الجملة، وابدأ بـ '+iso(e.metadata.word_order_tokens[0],code);
e.metadata.ar.feedback='الجملة الصحيحة: '+iso(e.metadata.accepted?.[0]||e.correct_answer,code);
}
if(e.type==='speak')e.metadata.ar.question='قل: '+iso(e.correct_answer,code);
if(e.type==='matching'&&code==='AR'){
e.options=e.options.map((s,i)=>i%2?byWord.get(e.options[i-1])?.translation||s:s);
e.question='Match each Arabic expression to its English meaning.';
e.metadata.ar.question='صِل كل عبارة عربية بمعناها باللغة الإنجليزية.';
e.metadata.ar.hint='قارن معنى العبارة كاملة، لا شكل الكلمات فقط.';
}
}
for(const [i,q]of d.story.questions.entries()){
const source=[0,2,6][i];
if(/\?\s*$/.test(b.rows[source][1])){
q.en=b.rows[source][1];q.ar=b.rows[source][2];
const answerIndex=[1,3,7][i],idx=[answerIndex,(answerIndex+2)%8,(answerIndex+4)%8];
q.options_en=idx.map(k=>b.rows[k][1]);q.options_ar=idx.map(k=>b.rows[k][2]);
for(const f of ['options_en','options_ar'])q[f].push(...q[f].splice(0,i));
q.correct=(3-i)%3;
}
}
for(const field of ['key_phrases','key_phrases_ar'])for(const ph of d.guidebook[field])if(ph.image_url)ph.image_alt=alts[b.n][field.endsWith('_ar')?1:0];
d.guidebook.tips[0].image_alt=alts[b.n][0];d.guidebook.tips_ar[0].image_alt=alts[b.n][1];
if(b.readings){
const heading='\n\nReading support\n';
d.guidebook.grammar_notes=d.guidebook.grammar_notes.split(heading)[0]+heading+b.rows.map((r,i)=>r[0]+' — '+b.readings[i]).join('\n');
const ah='\n\nمساعدة على القراءة\n';
d.guidebook.grammar_notes_ar=d.guidebook.grammar_notes_ar.split(ah)[0]+ah+b.rows.map((r,i)=>iso(r[0],code)+' — '+iso(b.readings[i],code)).join('\n');
}
d.scope.media_status='planned URLs only; recordings pending';
d.scope.published=false;
d.review.audio=false;d.review.independent_language=false;d.review.human_pronunciation=false;
for(const l of u.lessons)for(const e of l.exercises)for(const a of e.metadata.option_audio||[]){a.reviewed=false;a.review_scope='planned source mapping; audio not generated or decoded';}
fs.writeFileSync(p,JSON.stringify(d,null,2));fs.writeFileSync(dir+'/courses/'+id+'.json',JSON.stringify(d,null,2));count++;
}
}
console.log(JSON.stringify({refined_unpublished_units:count,published_content_changed:false}));
