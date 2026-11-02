#!/usr/bin/env node
// Run on the authorized Mac, not on the production web server.
// Reviews learner feedback with privacy-safe free models, then local Ollama.
import os from 'node:os';
import path from 'node:path';
import fallback from './opencode-model-fallback.js';

const { FEEDBACK_MODELS, parseFeedbackReview, runOpenCodeModel, runWithFallback } = fallback;
const api=process.env.ERYDU_WORKER_API||'https://realtime.erydu.com/api/internal/agent-office/worker';
const token=process.env.ERYDU_WORKER_TOKEN;
const workerId=process.env.ERYDU_FEEDBACK_WORKER_ID||'erydu-mac-feedback';
const mode=process.argv[2]||'--loop';
const home=os.homedir();
const modelEnv={...process.env,OPENCODE_CONFIG:path.join(home,'.erydu','worker','opencode.json')};
delete modelEnv.ERYDU_WORKER_TOKEN;

if(!token||token.length<32){console.error('Missing ERYDU_WORKER_TOKEN; no feedback will be claimed');process.exit(2);}
if(!['--probe','--once','--loop'].includes(mode)){console.error('Use --probe, --once, or --loop');process.exit(2);}
if(!/^[a-zA-Z0-9_.-]{1,64}$/.test(workerId))process.exit(2);

async function call(endpoint,body){
 const response=await fetch(api+endpoint,{
  method:'POST',
  headers:{'Content-Type':'application/json','x-erydu-worker-token':token},
  body:JSON.stringify(body),
  signal:AbortSignal.timeout(15000)
 });
 let value={};try{value=await response.json();}catch(_){}
 if(!response.ok)throw Error('API request failed ('+response.status+')');
 return value;
}
async function ping(){return call('/ping',{worker_id:workerId});}
function reviewPrompt(job){
 const language=job.lang==='ar'?'Arabic':'English';
 return [
  'You evaluate feedback about Erydu school or language lessons.',
  'Judge only the educational value of the suggestion, never the learner.',
  'Do not penalize spelling, grammar, dialect, age, language, or writing length.',
  'Be fair: a precise, actionable correction or useful learning improvement can pass; vague praise, unrelated text, abuse, or unusable suggestions should not.',
  'Score three criteria from 0 to 10: specificity, actionability, and usefulness to learning.',
  'The integer score must equal the rounded average of those three values, with a minimum final score of 1.',
  'A score of 7 or higher is accepted. Set needs_review=true if the feedback is ambiguous or you cannot score it fairly.',
  'Write one brief, constructive explanation in '+language+'. Do not quote or repeat identifying details.',
  'Return only one JSON object with this shape: {"score":7,"rubric":{"specificity":7,"actionability":7,"usefulness":7},"reasoning":"...","needs_review":false}',
  'Lesson type: '+String(job.lesson_kind||''),
  'Feedback category: '+String(job.category||''),
  'Observation: '+String(job.observation||''),
  'Suggested improvement: '+String(job.suggestion||''),
 ].join('\n');
}
async function workOnce(){
 const claimed=await call('/lesson-feedback/claim',{});
 if(!claimed.job)return false;
 const job=claimed.job;
 console.log('Reviewing lesson feedback #'+job.id);
 let result;
 try{
  result=await runWithFallback({
   prompt:reviewPrompt(job),
   models:FEEDBACK_MODELS,
   cwd:home,
   env:modelEnv,
   bin:process.env.OPENCODE_BIN||path.join(home,'.opencode','bin','opencode'),
   timeoutMs:Number(process.env.ERYDU_FEEDBACK_REMOTE_TIMEOUT_MS)||12000,
   localTimeoutMs:Number(process.env.ERYDU_FEEDBACK_LOCAL_TIMEOUT_MS)||150000,
   parse:parseFeedbackReview,
   runModel:(model,text,options)=>runOpenCodeModel(model,text,{...options,env:modelEnv}),
   onAttempt:event=>console.log('Model '+event.model+': '+event.stage+(event.reason?' ('+event.reason+')':'')),
  });
 }catch(_){
  const reason=job.lang==='ar'
   ? 'تعذر إتمام التقييم تلقائياً؛ أُرسل للمراجعة اليدوية.'
   : 'Automatic evaluation was unavailable; queued for human review.';
  try{
   const done=await call('/lesson-feedback/complete',{id:job.id,status:'manual',reason});
   console.log('Feedback #'+job.id+' needs human review ('+done.status+'); no lesson credit was awarded.');
  }catch(e){
   console.error('Could not finish feedback review #'+job.id+': '+e.message);
  }
  return true;
 }
 try{
  const done=await call('/lesson-feedback/complete',{id:job.id,...result.parsed});
  console.log('Feedback #'+job.id+' scored '+done.score+'/10 ('+done.status+') with '+result.model);
 }catch(e){
  // Leave a valid evaluation in the scoring lease so the server can retry it;
  // a transient API error must never change a passing review to a manual result.
  console.error('Could not record feedback review #'+job.id+': '+e.message);
 }
 return true;
}
async function main(){
 await ping();
 if(mode==='--probe'){console.log('Feedback worker connected; no review claimed');return;}
 if(mode==='--once'){if(!(await workOnce()))console.log('No pending lesson feedback');return;}
 console.log('Erydu feedback worker running; press Ctrl+C to stop');
 let lastPing=Date.now();
 for(;;){
  try{
   if(Date.now()-lastPing>=60000){await ping();lastPing=Date.now();}
   const processed=await workOnce();
   await new Promise(resolve=>setTimeout(resolve,processed?250:2000));
  }catch(e){
   console.error('Feedback worker cycle failed: '+e.message);
   await new Promise(resolve=>setTimeout(resolve,5000));
  }
 }
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});