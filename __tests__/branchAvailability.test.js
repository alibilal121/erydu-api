jest.mock('../config/database', () => ({query: jest.fn()}));
const db=require('../config/database');
const {assertBranchActive}=require('../services/school/gradeAvailability');
beforeEach(()=>jest.clearAllMocks());
test('active scientific branch is available',async()=>{
 db.query.mockResolvedValue([[{id:'br-g12-sci',is_active:1},{id:'br-g12-lit',is_active:0}]]);
 await expect(assertBranchActive('grade-12','br-g12-sci')).resolves.toBeUndefined();
});
test.each(['br-g12-lit','br-g11-sci',null])('disabled or invalid branch %s is rejected',async id=>{
 db.query.mockResolvedValue([[{id:'br-g12-sci',is_active:1},{id:'br-g12-lit',is_active:0}]]);
 await expect(assertBranchActive('grade-12',id)).rejects.toMatchObject({status:409,code:'BRANCH_DISABLED'});
});
test('grades without branches accept no branch',async()=>{
 db.query.mockResolvedValue([[]]);
 await expect(assertBranchActive('grade-9',null)).resolves.toBeUndefined();
});
