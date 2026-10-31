jest.mock('../config/database', () => ({ query: jest.fn() }));
jest.mock('../services/adventure/gateService', () => ({ resolveGameType: (game) => game || 'catcher' }));
const db = require('../config/database');
const {getGatePayload} = require('../services/adventure/questionPickerService');
function fixture({game='catcher', published={blocks:[]}, draft={blocks:[]}, bank=[], lesson=true}={}) {
  db.query.mockReset();
  db.query.mockImplementation(async (sql) => {
    if (sql.includes('FROM school_lessons l\n')) return [lesson ? [{
      id:'lesson-biology', title_ar:'Biology', rank_order:1, game_type:game,
      book_id:'book-biology', content_json_published:JSON.stringify(published),
      content_json:JSON.stringify(draft)
    }] : []];
    if (sql.includes('COUNT(*)')) return [[{pos:1}]];
    if (sql.includes('FROM question_bank')) return [bank];
    throw new Error('Unexpected query');
  });
}
test('an empty biology gate never receives sample chemistry', async()=>{
  fixture();
  const p=await getGatePayload('lesson-biology','student','book-biology');
  expect(p.statements).toEqual([]);
  expect(p.available).toBe(false);
});
test('only published statements are used and small sets are never padded',async()=>{
  const statement={type:'custom.trueFalse',props:{question:'Book statement',answer:false}};
  fixture({published:{blocks:[statement]},draft:{blocks:[{...statement,props:{question:'Draft',answer:true}}]}});
  const p=await getGatePayload('lesson-biology','student','book-biology');
  expect(p.statements).toEqual([{text:'Book statement',ok:false}]);
  expect(p.available).toBe(true);
});
test('draft-only exercises cannot appear in a gate',async()=>{
  fixture({published:null,draft:{blocks:[{type:'custom.trueFalse',props:{question:'Draft',answer:true}}]}});
  expect((await getGatePayload('lesson-biology','student')).statements).toEqual([]);
});
test('cannon keeps the exact published question and answer options without padding',async()=>{
  fixture({game:'cannon',published:{blocks:[{type:'custom.quiz',props:{question:'Book MCQ',options:['A','B'],answerIndex:1}}]}});
  expect((await getGatePayload('lesson-biology','student')).questions).toEqual([{q:'Book MCQ',correct:'B',wrong:['A']}]);
});
test('unrecognized bank answer is rejected instead of guessed false',async()=>{
  fixture({bank:[{question:'Ambiguous',correct_answer:'unknown'}]});
  expect((await getGatePayload('lesson-biology','student')).available).toBe(false);
});
test('query enforces enrolled grade, branch, published status and selected book or subject',async()=>{
  fixture({lesson:false});
  expect(await getGatePayload('foreign-lesson','student','book-biology')).toBeNull();
  const [sql,values]=db.query.mock.calls[0];
  expect(sql).toContain('sc.grade_id = t.grade_id');
  expect(sql).toContain('t.branch_id = sc.branch_id');
  expect(sql).toContain("l.status = 'published'");
  expect(sql).toContain('al.id = ? OR t.subject_id = ?');
  expect(values).toEqual(['student','foreign-lesson','book-biology','book-biology','book-biology']);
});
