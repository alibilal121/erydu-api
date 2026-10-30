// Previous revision algorithm, used only to accept pre-update queued answers.
'use strict';
const crypto=require('crypto');
const text=v=>String(v??'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const label=b=>text(b.props?.biologyTitle||b.props?.islamicTitle||b.props?.mathTitle||b.props?.title||b.props?.question||b.props?.prompt||(b.content||[]).map(x=>x.text||'').join(' ')).slice(0,160);
function quizFor(b){const p=b.props||{};if((b.type==='custom.quiz'||p.physicsRole==='quiz')&&(p.options||[]).length>=2)return {mode:'choice',options:p.options||[],answer:Number.isInteger(p.answerIndex)?p.answerIndex:0,explanation:p.explanation||'',title:label(b)};if(b.type==='custom.trueFalse')return {mode:'boolean',answer:p.answer===true,options:['صحيح','خطأ'],explanation:p.explanation||'',title:label(b)};if(b.type==='custom.matching'&&(p.pairs||[]).length)return {mode:'matching',pairs:p.pairs||[],title:label(b),...(Number.isInteger(p.requiredMatches)&&p.requiredMatches>0&&p.requiredMatches<p.pairs.length?{required:p.requiredMatches}:{})};return null}
function catalog(content,lessonId,chemistry={}){
 const tasks=[],blocks=content?.blocks||[],theme=content?.layout?.theme||'',seen=new Set();let section=null;
 const add=t=>{if(!seen.has(t.id)){seen.add(t.id);tasks.push(t)}};
 for(const b of blocks){const p=b.props||{},q=quizFor(b);if(q){add({id:'answer:'+b.id,blockId:b.id,kind:'answer',title:q.title||'سؤال الدرس',quiz:q,bindings:[b.id]});continue}
  if(b.type==='custom.exercise'||b.type==='custom.writing')continue;
  if(b.type==='heading'){section={id:'read:'+b.id,kind:'read',title:label(b)||'جزء الدرس',bindings:[b.id]};continue}
  if(p.mathematicsDocumentHtml||p.physicsRole==='intro'||p.pdfMirror)continue;
  if(['custom.audio','custom.video','custom.divider'].includes(b.type))continue;
  let id=b.id,title=label(b)||'جزء الدرس';
  if(p.islamicTopicId){id=p.islamicTopicId;title=p.islamicTopicTitle||title}
  else if(p.chemistryRole==='sourcePage'){id='page-'+p.sourcePdfPage;title='صفحة '+(Number(p.sourcePdfPage)-1)}
  else if(section&&!p.physicsRole&&!p.biologyRole&&!p.mathRole&&!p.chemistryRole){id=section.id.slice(5);title=section.title}
  const taskId='read:'+id,existing=tasks.find(t=>t.id===taskId);if(existing)existing.bindings.push(b.id);else add({id:taskId,kind:'read',title,bindings:[id,b.id],sourcePage:p.sourcePdfPage||null});
 }
 const chem=chemistry[lessonId];if(theme==='chemistry'&&chem){if(chem.readTopics){for(let i=tasks.length-1;i>=0;i--)if(tasks[i].kind==='read')tasks.splice(i,1);for(const [id,title]of chem.readTopics)add({id:'read:'+id,kind:'read',title,bindings:[id]})}for(const e of chem.experiments||[])add({id:'read:lab:'+e.id,kind:'read',title:e.title,bindings:[e.id]})}if(theme==='chemistry'&&chem)for(const [i,q]of (chem.quiz||[]).entries())add({id:'quiz:'+i,kind:'answer',title:q.question||q.q,bindings:['quiz'],quiz:{mode:'choice',options:q.choices||q.options,answer:q.answer??q.correct,explanation:q.explanation||q.why||''}});
 if(!tasks.length&&!content?.is_placeholder)add({id:'read:lesson',kind:'read',title:'قراءة الدرس ومراجعة محتواه',bindings:['lesson']});
 return tasks;
}
function grade(task,answer){const q=task.quiz;if(!q)throw Object.assign(Error('This task is not automatically graded'),{status:400});if(q.mode==='choice'){const v=answer?.picked;if(!Number.isInteger(v)||v<0||v>=q.options.length)throw Object.assign(Error('Invalid option'),{status:400});return {isCorrect:v===Number(q.answer),answer:{picked:v}}}if(q.mode==='boolean'){if(typeof answer?.picked!=='boolean')throw Object.assign(Error('Invalid true/false answer'),{status:400});return {isCorrect:answer.picked===Boolean(q.answer),answer:{picked:answer.picked}}}if(q.mode==='matching'){const m=answer?.matched;if(!m||typeof m!=='object'||Array.isArray(m)||Object.keys(m).length>q.pairs.length)throw Object.assign(Error('Invalid matching answer'),{status:400});for(const[k,v]of Object.entries(m))if(!/^\d+$/.test(k)||!Number.isInteger(v)||Number(k)>=q.pairs.length||v<0||v>=q.pairs.length)throw Object.assign(Error('Invalid matching pair'),{status:400});const baseCorrect=Object.entries(m).every(([k,v])=>Number(k)===v);if(answer.leftIndex!==undefined){const left=answer.leftIndex,right=answer.rightIndex;if(!Number.isInteger(left)||!Number.isInteger(right)||left<0||right<0||left>=q.pairs.length||right>=q.pairs.length)throw Object.assign(Error('Invalid matching selection'),{status:400});return {isCorrect:baseCorrect&&left===right,completed:baseCorrect&&left===right&&Object.keys(m).length>=(q.required||q.pairs.length),answer:{matched:m,leftIndex:left,rightIndex:right}}}if(Object.keys(m).length<(q.required||q.pairs.length))throw Object.assign(Error('Incomplete matching answer'),{status:400});return {isCorrect:baseCorrect,completed:baseCorrect,answer:{matched:m}}}throw Error('Unsupported answer')}
function publicTask(t){const {quiz,...rest}=t;return {...rest,...(quiz?{questionType:quiz.mode,options:quiz.options||[],pairs:quiz.mode==='matching'?quiz.pairs:undefined}:{})}}
function revision(tasks){return crypto.createHash('sha256').update(JSON.stringify(tasks.map(t=>[t.id,t.kind,t.quiz||null]))).digest('hex').slice(0,20)}
module.exports={catalog,grade,publicTask,revision,label};
