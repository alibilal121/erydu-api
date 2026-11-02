#!/usr/bin/env node
// Run on the Mac (not the web server). One OpenCode process at a time, no merges or deployments.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import fallback from './opencode-model-fallback.js';

const { AGENT_MODELS, runOpenCodeModel, runWithFallback } = fallback;
const api='https://realtime.erydu.com/api/internal/agent-office/worker';
const token=process.env.ERYDU_WORKER_TOKEN;
const workerId=process.env.ERYDU_WORKER_ID||'erydu-mac-opencode';
const mode=process.argv[2]||'--once';
if(!token || token.length<32){console.error('Missing ERYDU_WORKER_TOKEN; no task will be claimed');process.exit(2);}
if(!['--once','--loop','--probe'].includes(mode)){console.error('Use --probe, --once, or --loop');process.exit(2);}
if(!/^[a-zA-Z0-9_.-]{1,64}$/.test(workerId))process.exit(2);
const home=os.homedir(), configPath=process.env.ERYDU_WORKSPACES||path.join(home,'.erydu','workspaces.json');
const agentEnv={...process.env,OPENCODE_CONFIG:path.join(home,'.erydu','worker','opencode.json')};
delete agentEnv.ERYDU_WORKER_TOKEN;
let workspaces={};
try {workspaces=JSON.parse(fs.readFileSync(configPath,'utf8'));}
catch(e) {if(mode!=='--probe'){console.error('Missing workspaces config:',configPath);process.exit(2);}}
const allowed=new Set(['erydu-api','daybook-web','daybook-admin','daybook-app']);
function command(file,args,cwd){
 const r=spawnSync(file,args,{cwd,encoding:'utf8',timeout:10000,env:agentEnv});
 if(r.status!==0)throw Error(file+' failed: '+String(r.stderr||'').slice(-200));
 return String(r.stdout).trim();
}
async function call(endpoint,body){
 const response=await fetch(api+endpoint,{
  method:'POST',headers:{'Content-Type':'application/json','x-erydu-worker-token':token},
  body:JSON.stringify(body),signal:AbortSignal.timeout(15000)
 });
 let v={};try{v=await response.json();}catch(_){}
 if(!response.ok)throw Error(endpoint+': '+(v.error||response.status));
 return v;
}
async function ping(){return call('/ping',{worker_id:workerId});}
function getWorkspace(repo){
 if(!allowed.has(repo))throw Error('Repository not allowed');
 const configured=workspaces[repo];
 if(typeof configured!=='string'||!path.isAbsolute(configured))throw Error('No absolute path configured for '+repo);
 const folder=fs.realpathSync(configured);
 const root=command('git',['rev-parse','--show-toplevel'],folder);
 if(root!==folder)throw Error('Configured directory must be the git root');
 if(command('git',['status','--porcelain'],folder))throw Error('Workspace has uncommitted changes; manual cleanup needed');
 return folder;
}
async function workOnce(){
 const claimed=await call('/claim',{worker_id:workerId});
 if(!claimed.job)return false;
 const {job,claim_token}=claimed;
 const logs=path.join(home,'.erydu','worker','logs');
 fs.mkdirSync(logs,{recursive:true,mode:0o700});
 const logPath=path.join(logs,'job-'+job.id+'.log');
 let heartbeat;
 try {
  const folder=getWorkspace(job.repo);
  const branch='erydu/ai-job-'+job.id;
  if(command('git',['branch','--list',branch],folder))throw Error('Branch already exists: '+branch);
  command('git',['switch','-c',branch],folder);
  const prompt=[
   'You are the Erydu '+job.agent+' coding agent.',
   'Task: '+job.title,
   'Instructions: '+job.body,
   'Edit only this repository. Prefer a minimal, testable change.',
   'Do not read secrets; do not deploy; do not merge, push, or delete branches.',
   'Do not change another Erydu project. Run relevant local tests where safe.',
   'Return a concise summary and remaining risks for human review.'
  ].join('\n');
  const file=fs.openSync(logPath,'w',0o600);
  heartbeat=setInterval(()=>call('/heartbeat',{id:job.id,claim_token}).catch(e=>console.error('Heartbeat failed:',e.message)),45000);
  const bin=process.env.OPENCODE_BIN||path.join(home,'.opencode','bin','opencode');
  let result;
  try {
   result=await runWithFallback({
    prompt,models:AGENT_MODELS,cwd:folder,bin,env:agentEnv,
    timeoutMs:Number(process.env.ERYDU_AGENT_MODEL_TIMEOUT_MS)||60000,
    localTimeoutMs:Number(process.env.ERYDU_AGENT_LOCAL_TIMEOUT_MS)||45*60*1000,
    parse:value=>value.trim(),
    runModel:(model,text,options)=>runOpenCodeModel(model,text,{...options,env:agentEnv,onOutput:chunk=>fs.writeSync(file,chunk)}),
    onAttempt:event=>fs.writeSync(file,'\n['+event.model+'] '+event.stage+(event.reason?': '+event.reason:'')+'\n'),
   });
  } finally {fs.closeSync(file);}
  const tail=result.output.slice(-3500);
  await call('/complete',{id:job.id,claim_token,status:'review',summary:
   ('Local branch '+branch+' used '+result.model+'. Review diff and tests before any commit, push, or deployment.\n'+tail).slice(0,1800)
  });
  console.log('Completed locally for human review:',job.id,branch,'using',result.model);
 } catch(e) {
  console.error('Task blocked:',job.id,e.message);
  try{await call('/complete',{id:job.id,claim_token,status:'blocked',summary:String(e.message).slice(0,1800)});}catch(err){console.error('Could not report blockage:',err.message);}
 } finally {if(heartbeat)clearInterval(heartbeat);}
 return true;
}
async function main(){
 await ping();
 if(mode==='--probe'){console.log('Connected to Erydu worker bridge; no job claimed');return;}
 if(mode==='--once'){await workOnce();return;}
 console.log('Erydu OpenCode worker running; press Ctrl+C to stop');
 for(;;) {
  try{await ping();await workOnce();}
  catch(e){console.error('Worker cycle error:',e.message);}
  await new Promise(resolve=>setTimeout(resolve,60000));
 }
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
