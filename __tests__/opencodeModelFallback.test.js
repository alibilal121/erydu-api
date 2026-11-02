const {
  AGENT_MODELS,
  FEEDBACK_MODELS,
  FREE_AGENT_MODELS,
  LOCAL_MODEL,
  runWithFallback,
  parseFeedbackReview,
  feedbackReviewPrompt,
}=require('../scripts/opencode-model-fallback');

test('agent chain tries configured free models in order and stops at the first usable reply',async()=>{
 const runModel=jest.fn()
  .mockResolvedValueOnce({ok:false,reason:'timeout'})
  .mockResolvedValueOnce({ok:true,output:'  useful result  '});
 const result=await runWithFallback({
  models:['free-one','free-two',LOCAL_MODEL],
  prompt:'task',
  parse:value=>value.trim(),
  runModel,
 });
 expect(runModel.mock.calls.map(call=>call[0])).toEqual(['free-one','free-two']);
 expect(result).toMatchObject({model:'free-two',parsed:'useful result'});
});

test('local offline model is the final fallback when all remote models fail',async()=>{
 const runModel=jest.fn()
  .mockResolvedValueOnce({ok:false,reason:'unavailable'})
  .mockResolvedValueOnce({ok:true,output:'offline result'});
 const result=await runWithFallback({
  models:['free-model',LOCAL_MODEL],
  prompt:'task',
  parse:value=>value.trim(),
  runModel,
  localTimeoutMs:45000,
 });
 expect(result.model).toBe(LOCAL_MODEL);
 expect(runModel.mock.calls[1][2].timeoutMs).toBe(45000);
});

test('model process receives the isolated environment and project directory',async()=>{
 const env={PATH:'/safe/bin',OPENCODE_CONFIG:'/worker/opencode.json'};
 let received;
 await runWithFallback({
  models:['free-model'],
  prompt:'task',
  parse:value=>value.trim(),
  env,
  cwd:'/workspace/repo',
  runModel:async(_model,_prompt,options)=>{
   received=options;
   return {ok:true,output:'done'};
  },
 });
 expect(received).toMatchObject({env,cwd:'/workspace/repo'});
});

test('feedback uses zero-retention remote models, then the local model',()=>{
 expect(FEEDBACK_MODELS).toEqual([
  'opencode/deepseek-v4.1-flash-free',
  'opencode/glm-5.3-flash-free',
  LOCAL_MODEL,
 ]);
 expect(AGENT_MODELS).toEqual([...FREE_AGENT_MODELS,LOCAL_MODEL]);
 expect(FREE_AGENT_MODELS).not.toContain('opencode/beam-free');
});

test('feedback review parser enforces a valid rubric and masks identifying details',()=>{
 const parsed=parseFeedbackReview(JSON.stringify({
  score:8,
  rubric:{specificity:8,actionability:8,usefulness:7},
  reasoning:'Clear next step for student@example.com and learning value.',
 }));
 expect(parsed.score).toBe(8);
 expect(parsed.reasoning).toContain('[email]');
 expect(parsed.reasoning).not.toContain('student@example.com');
 expect(parsed.task_candidate).toBe(false);
 expect(()=>parseFeedbackReview(JSON.stringify({
  score:8,
  rubric:{specificity:8,actionability:8,usefulness:6},
  reasoning:'This review has enough explanatory detail.',
 }))).toThrow();
});


test('feedback parser accepts bounded task work and removes links from the outline',()=>{
 const parsed=parseFeedbackReview(JSON.stringify({
  score:8,
  rubric:{specificity:8,actionability:8,usefulness:8},
  reasoning:'This is a clear and actionable educational improvement.',
  needs_review:false,
  task_candidate:true,
  task_outline:'Correct the example in https://erydu.com/school/lessons/lesson-one.',
 }));
 expect(parsed.task_candidate).toBe(true);
 expect(parsed.task_outline).toContain('[link]');
 expect(parsed.task_outline).not.toContain('https://');
});

test('feedback review prompt includes the exact completed lesson link and configured threshold',()=>{
 const prompt=feedbackReviewPrompt({
  lesson_kind:'school',
  lesson_id:'lesson-one',
  lesson_url:'https://erydu.com/school/lessons/lesson-one',
  minimum_score:8,
  lang:'en',
 });
 expect(prompt).toContain('https://erydu.com/school/lessons/lesson-one');
 expect(prompt).toContain('score of 8 or higher');
 expect(prompt).toContain('task_candidate');
});
