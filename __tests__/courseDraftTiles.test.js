const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { auditExercise, validWordTiles } = require('../scripts/audit-course-draft');
const japanese = { type: 'word-order', correct_answer: 'わたしはゆいです。', options: ['です。','ゆい','は','わたし'], metadata: { word_order_tokens: ['わたし','は','ゆい','です。'] } };
const r3 = e => auditExercise(e).filter(i => i[1] === 'R3');

test('explicit Japanese boundaries validate shuffled actual sentence tiles', () => {
 expect(r3(japanese)).toEqual([]);
 expect(r3({...japanese,metadata:JSON.stringify(japanese.metadata)})).toEqual([]);
 expect(r3({...japanese,type:'sentence-builder'})).toEqual([]);
});

test.each([
 ['missing tile', {...japanese,options:['です。','ゆい','わたし']}],
 ['extra tile', {...japanese,options:[...japanese.options,'は']}],
 ['wrong tile', {...japanese,options:['です。','ゆい','が','わたし']}],
 ['wrong canonical order', {...japanese,metadata:{word_order_tokens:['ゆい','は','わたし','です。']}}],
 ['changed answer', {...japanese,correct_answer:'わたしはサラです。'}],
 ['empty metadata tokens', {...japanese,metadata:{word_order_tokens:[]}}],
 ['string tokens', {...japanese,metadata:{word_order_tokens:'わたしはゆいです。'}}],
 ['null token', {...japanese,metadata:{word_order_tokens:['わたし',null,'ゆい','です。']}}],
 ['empty tile', {...japanese,options:['','ゆい','は','わたし']}],
 ['missing options', {...japanese,options:null}],
 ['malformed metadata JSON', {...japanese,metadata:'{broken'}],
 ['no explicit Japanese boundaries', {...japanese,metadata:{}}],
])('%s still fails R3', (_,e) => { expect(r3(e)).toHaveLength(1); });

test('repeated legitimate word tiles retain exact occurrences without false duplicate-choice errors', () => {
 const repeated={type:'word-order',correct_answer:'I think that that works.',options:['that','works.','I','that','think']};
 expect(auditExercise(repeated)).toEqual([]);
 expect(r3({...repeated,options:['that','works.','I','think']})).toHaveLength(1);
 expect(auditExercise({type:'multiple-choice',correct_answer:'that',options:['that','that','this']})).toContainEqual(['FAIL','R2','duplicate options']);
});

test('spaced Korean and English cannot use metadata to merge written words', () => {
 const korean={type:'word-order',correct_answer:'저는 민아예요.',options:['민아예요.','저는'],metadata:{word_order_tokens:['저는','민아예요.']}};
 expect(r3(korean)).toEqual([]);
 expect(r3({...korean,correct_answer:'저는민아예요.'})).toHaveLength(1);
 const english={type:'word-order',correct_answer:'I am happy.',options:['amhappy.','I'],metadata:{word_order_tokens:['I','amhappy.']}};
 expect(r3(english)).toHaveLength(1);
 expect(validWordTiles({correct_answer:'Je suis ici.'},['ici.','Je','suis'])).toBe(true);
});

test('explicit Chinese metadata and NFC support retain distinctions', () => {
 expect(r3({type:'word-order',correct_answer:'我在学校。',options:['学校。','我','在'],metadata:{word_order_tokens:['我','在','学校。']}})).toEqual([]);
 expect(r3({type:'word-order',correct_answer:'Café ici.',options:['ici.','Cafe\u0301'],metadata:{word_order_tokens:['Café','ici.']}})).toEqual([]);
 expect(r3({type:'word-order',correct_answer:'Café ici.',options:['ici.','Cafe'],metadata:{word_order_tokens:['Café','ici.']}})).toHaveLength(1);
});

test('real CLI still fails missing audio and malformed tiles without changing source input', () => {
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'daybook-tiles-'));
 try {
  const file=path.join(root,'draft.json');
  const exercises=Array.from({length:10},(_,i)=>({...japanese,id:'test-'+i}));
  exercises[0]={id:'missing-audio',type:'listening',correct_answer:'こんにちは',options:['こんにちは','こんばんは'],audio_url:null};
  exercises[1]={...japanese,id:'bad-tiles',options:['わたし','ゆい','です。']};
  const content=JSON.stringify({units:[{title:'Greeting',lessons:[{id:'sample',title:'Sample',exercises}]}]});fs.writeFileSync(file,content);
  const run=spawnSync(process.execPath,[path.resolve(__dirname,'../scripts/audit-course-draft.js'),file],{encoding:'utf8'});
  expect(run.status).toBe(1);expect(run.stdout).toContain('SUMMARY: 2 failures, 0 warnings.');
  expect(run.stdout).toContain('R5 missing-audio');expect(run.stdout).toContain('R3 bad-tiles');
  expect(fs.readFileSync(file,'utf8')).toBe(content);
 } finally { fs.rmSync(root,{recursive:true,force:true}); }
});
