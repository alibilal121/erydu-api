const {auditExercise,validWordTiles}=require('../scripts/audit-course-draft');
const ja={type:'word-order',correct_answer:'わたしはゆいです。',options:['です。','ゆい','は','わたし'],metadata:{lang:'ja-JP',word_order_tokens:['わたし','は','ゆい','です。']}};
test('explicit Japanese segmentation matches the complete target with shuffled tiles',()=>{
 expect(validWordTiles(ja,ja.options)).toBe(true);
 expect(auditExercise(ja).filter(x=>x[1]==='R3')).toEqual([]);
 expect(validWordTiles({...ja,metadata:JSON.stringify(ja.metadata)},ja.options)).toBe(true);
});
test('missing, extra, duplicated and wrong tiles are rejected',()=>{
 for(const options of [ja.options.slice(1),[...ja.options,'か'],['です。','ゆい','は','は'],['です。','はる','は','わたし']])expect(validWordTiles(ja,options)).toBe(false);
 expect(validWordTiles({...ja,correct_answer:'わたしははるです。'},ja.options)).toBe(false);
});
test('malformed canonical tokens do not silently fall back',()=>{
 for(const tokens of [[],['わたしはゆいです。'],['わたし',''],['わたし',3],'invalid'])expect(validWordTiles({...ja,metadata:{word_order_tokens:tokens}},ja.options)).toBe(false);
});
test('legacy spaced and Chinese character tile checks retain their contract',()=>{
 expect(validWordTiles({correct_answer:'I like tea'},['tea','I','like'])).toBe(true);
 expect(validWordTiles({correct_answer:'I like tea'},['tea','I','like','like'])).toBe(false);
 expect(validWordTiles({correct_answer:'我 是 学生'},['学生','我','是'])).toBe(true);
});

test("null database metadata keeps legacy punctuation and spacing checks",()=>{expect(validWordTiles({correct_answer:"Hola, buenos días.",metadata:null},["buenos","días","Hola"])).toBe(true);expect(validWordTiles({correct_answer:"Hola, buenos días.",metadata:"null"},["buenos","días","Hola"])).toBe(true);});

test('unspaced Chinese consumes every supplied tile exactly once',()=>{
 expect(validWordTiles({correct_answer:'谢谢你',metadata:{vocab_ids:[]}},['你','谢谢'])).toBe(true);
 expect(validWordTiles({correct_answer:'你好吗'},['吗','你','好'])).toBe(true);
 expect(validWordTiles({correct_answer:'你好吗'},['吗','你','好','好'])).toBe(false);
 expect(validWordTiles({correct_answer:'你好吗'},['吗','你'])).toBe(false);
});
test('repeated construction tiles are allowed only when they match the complete answer',()=>{
 const e={type:'word-order',correct_answer:'Five and five is ten',options:['five','is','ten','Five','and'],metadata:null};
 expect(auditExercise(e).filter(x=>['R2','R3'].includes(x[1]))).toEqual([]);
 expect(auditExercise({...e,options:[...e.options,'five']}).some(x=>x[1]==='R3')).toBe(true);
 expect(auditExercise({...e,type:'multiple-choice'}).some(x=>x[1]==='R2')).toBe(true);
});

test('matching allows equal labels across columns but rejects ambiguous labels within a column',()=>{
 const e={type:'match',correct_answer:'all-pairs',options:['hotel','hotel','habitación','room']};
 expect(auditExercise(e).some(x=>x[1]==='R2')).toBe(false);
 expect(auditExercise({...e,options:['他','tā','她','tā']}).some(x=>x[1]==='R2')).toBe(true);
});

test('Arabic support hints are checked for target answer leakage',()=>{
 const e={type:'fill-blank',correct_answer:'학생이에요.',options:['학생이에요.','민아예요.'],metadata:{ar:{hint:'استخدم 학생이에요 وليس 학생예요.'}}};
 expect(auditExercise(e).some(x=>x[1]==='R6'&&x[2].includes('Arabic'))).toBe(true);
 expect(auditExercise({...e,metadata:JSON.stringify(e.metadata)}).some(x=>x[1]==='R6')).toBe(true);
 expect(auditExercise({...e,metadata:{ar:{hint:'راجع النهاية المهذبة بحسب آخر صوت في الاسم.'}}}).some(x=>x[1]==='R6')).toBe(false);
 expect(auditExercise({...e,type:'speaking'}).some(x=>x[1]==='R6')).toBe(false);
});
