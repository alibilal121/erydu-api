const {extractBookQuestions,htmlText}=require('../services/adventure/bookQuestionSource');
describe('native book question sources',()=>{
 test('biology keeps complete source question and answer, without shortening',()=>{
  const question='ما هي مراحل العملية؟',answer='تفصيل الإجابة الأصلية من الكتاب.\n'.repeat(30);
  const r=extractBookQuestions({blocks:[{id:'bio',props:{biologyRole:'question',biologyTitle:question,answerBlocks:[{type:'text',text:answer}],sourcePrintedPages:[7]}}]},'bio-lesson');
  expect(r.pairs[0].question).toBe(question);expect(r.pairs[0].answer).toBe(answer.trim());expect(r.pairs[0].source).toMatchObject({lessonId:'bio-lesson',blockId:'bio',pages:[7]});
 });
 test('Islamic Q/A references are resolved only within the same lesson',()=>{
  const c={blocks:[{id:'q',props:{islamicRole:'qaGroup',islamicAnswerIds:['a','foreign']},content:[{text:'سؤال الكتاب'}]},{id:'a',content:[{text:'جواب الكتاب'}]}]};
  expect(extractBookQuestions(c,'lesson').pairs[0]).toMatchObject({question:'سؤال الكتاب',answer:'جواب الكتاب'});
  expect(extractBookQuestions({blocks:[c.blocks[0]]},'different').pairs).toEqual([]);
 });
 test('physics source answers, writing samples and original matching pairs are imported',()=>{
  const r=extractBookQuestions({blocks:[
   {id:'physics',props:{physicsRole:'question',title:'Why?',answer:['First reason.','Second reason.']}},
   {id:'writing',type:'custom.writing',props:{prompt:'Prompt',sample:'Model answer'}},
   {id:'matching',type:'custom.matching',props:{pairs:[{left:'Term',right:'Definition'}]}}
  ]},'lesson');
  expect(r.pairs.map(p=>[p.question,p.answer])).toEqual([['Why?','First reason.\nSecond reason.'],['Prompt','Model answer'],['Term','Definition']]);
 });
 test('unanswered writing and source questions never receive invented answers',()=>{
  expect(extractBookQuestions({blocks:[{id:'q',props:{biologyRole:'question',biologyTitle:'Question'}},{id:'w',type:'custom.writing',props:{prompt:'Write',sample:''}}]},'lesson').pairs).toEqual([]);
 });
 test('maths uses the published expected value and original answer format',()=>{
  const r=extractBookQuestions({blocks:[{id:'m',type:'custom.mathComplex',props:{prompt:'Simplify sqrt(-64)',expected:[0,8],answerFormat:'normal',printedPage:9}},{id:'bad',type:'custom.mathComplex',props:{prompt:'Unknown',expected:['0','8']}}]},'math-lesson');
  expect(r.math).toHaveLength(1);expect(r.math[0]).toMatchObject({question:'Simplify sqrt(-64)',quiz:{expected:[0,8],format:'normal'},source:{pages:[9]}});
 });
 test('chemistry reads only explicit original Q/A sections and decodes entities',()=>{
  const r=extractBookQuestions({layout:{theme:'chemistry',html:'<section class="question"><h2>Why A &amp; B?</h2><p class="answer"><em>ج/</em> Original<br>answer</p></section><section><h2>Other text</h2></section>'}},'chem-lesson');
  expect(r.pairs).toHaveLength(1);expect(r.pairs[0]).toMatchObject({question:'Why A & B?',answer:'ج/ Original\nanswer'});
 });
 test('missing linked answers cannot leak into another book',()=>{
  const a=extractBookQuestions({blocks:[{id:'q',props:{islamicRole:'qaGroup',islamicAnswerIds:['answer-in-other-book']},content:[{text:'Question'}]}]},'book-a');
  expect(a.pairs).toEqual([]);
 });
});
