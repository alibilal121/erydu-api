'use strict';
const feedback=require('../services/lessonFeedbackService');
const {normalize,defaults}=require('../utils/gameSettings');

test('lesson rewards are opt-in and default disabled',()=>{
 const s=defaults();
 expect(s.feedback_unlock_enabled).toBe(0);
 expect(s.feedback_bonus_lessons_per_day).toBe(9);
 expect(s.feedback_min_score).toBe(7);
 expect(normalize({feedback_bonus_lessons_per_day:999}).feedback_bonus_lessons_per_day).toBe(9);
});
test('feedback input is bounded, lesson-linked and idempotent',()=>{
 const ok=feedback.validate({lesson_kind:'school',lesson_id:'lesson-12-01',category:'error',
 observation:'الجواب في السؤال الثالث يبدو مختلفاً عن الشرح.',suggestion:'أرجو توضيح طريقة الحل خطوة خطوة.',client_key:'validuniqueclientkey123',lang:'ar'});
 expect(ok.lesson_kind).toBe('school');expect(ok.lang).toBe('ar');
 expect(()=>feedback.validate({...ok,lesson_id:'../etc/passwd'})).toThrow('Invalid lesson identifier');
 expect(()=>feedback.validate({...ok,observation:'Not detailed'})).toThrow();
 expect(()=>feedback.validate({...ok,client_key:'bad'})).toThrow();
});
test('AI must provide an internally consistent 1–10 score and safety flags',()=>{
 const b={score:8,rubric:{specificity:8,actionability:9,usefulness:8},reasoning:'A clear testable improvement for students.',task_candidate:true,task_outline:'Add a more detailed diagram in this lesson.'};
 const score=feedback.normalizeReview(b,7);
 expect(score.score).toBe(8);expect(score.category).toBe('approved');
 expect(score.task_candidate).toBe(true);
 expect(feedback.normalizeReview({...b,needs_review:true},7).category).toBe('needs_review');
 expect(()=>feedback.normalizeReview({...b,score:3},7)).toThrow('rubric average');
});
test('offline processing strips common identifying patterns',()=>{
 const clean=feedback.redact('Please email student@example.com or phone +964 770 123 4567 at https://bad.example.com');
 expect(clean).not.toMatch(/student@example|770 123|https/);
});
