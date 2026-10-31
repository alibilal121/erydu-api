jest.mock('../config/database', () => ({ query: jest.fn() }));
const { accessibleUnits, checkAnswers, parseQuestions } = require('../services/unitStoryService');
test('stories advance with course lessons, and missing or incomplete units stay locked', () => {
 const units = [{id:'u1'},{id:'u2'},{id:'u3'}], lessons=[{id:'l1',unit_id:'u1'},{id:'l2',unit_id:'u2'}];
 expect([...accessibleUnits(units,lessons,[])]).toEqual(['u1']);
 expect([...accessibleUnits(units,lessons,['l1'])]).toEqual(['u1','u2']);
 expect([...accessibleUnits(units,lessons,['l1','l2'])]).toEqual(['u1','u2','u3']);
 expect([...accessibleUnits(units,lessons,['l2'])]).toEqual(['u1']);
 expect([...accessibleUnits(units,[],[])]).toEqual(['u1']);
});
test('reading check requires all correct integer answers', () => {
 const q=[{correct:1},{correct:0}];
 expect(checkAnswers(q,[1,0])).toBe(true);
 for(const answers of [null,[],[1],[1,2],['1',0],[1,0,2]]) expect(checkAnswers(q,answers)).toBe(false);
});
test('malformed question content is safe to parse', () => {
 expect(parseQuestions('bad')).toEqual([]);
 expect(parseQuestions('{"x":1}')).toEqual([]);
 expect(parseQuestions('[{"correct":0}]')).toEqual([{correct:0}]);
});
