#!/usr/bin/env node
// Subprocess adapter for realtime-reviewer.py on the authorized Mac.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import fallback from '../opencode-model-fallback.js';

const {FEEDBACK_MODELS,feedbackReviewPrompt,parseFeedbackReview,runWithFallback}=fallback;
const home=os.homedir();
const modelEnv={...process.env,OPENCODE_CONFIG:path.join(home,'.erydu','worker','opencode.json')};
delete modelEnv.ERYDU_WORKER_TOKEN;
const job=JSON.parse(fs.readFileSync(0,'utf8'));

runWithFallback({
 prompt:feedbackReviewPrompt(job),
 models:FEEDBACK_MODELS,
 cwd:home,
 bin:process.env.OPENCODE_BIN||path.join(home,'.opencode','bin','opencode'),
 env:modelEnv,
 timeoutMs:Number(process.env.ERYDU_FEEDBACK_REMOTE_TIMEOUT_MS)||12000,
 localTimeoutMs:Number(process.env.ERYDU_FEEDBACK_LOCAL_TIMEOUT_MS)||150000,
 parse:parseFeedbackReview,
}).then(result=>{
 process.stdout.write(JSON.stringify({id:job.id,model:result.model,...result.parsed}));
}).catch(()=>{
 console.error('No configured feedback model returned a valid review');
 process.exitCode=1;
});