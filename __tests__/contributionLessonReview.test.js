jest.mock('../config/database',()=>({query:jest.fn(),getConnection:jest.fn()}));
jest.mock('../utils/gameSettings',()=>({getGameSettings:jest.fn(async()=>({
 feedback_unlock_enabled:1,
 feedback_min_score:7,
 feedback_bonus_lessons_per_day:9,
 daily_reset_utc_offset:0,
}))}));
jest.mock('../services/entitlementService',()=>({learnerDay:()=> '2026-11-02'}));

const db=require('../config/database');
const review=require('../services/contributionLessonReviewService');

beforeEach(()=>jest.clearAllMocks());

test('fallback reports pending status without granting a lesson or changing review state',async()=>{
 db.query.mockResolvedValueOnce([[{
  contribution_id:51,status:'pending',score:null,review_reason:null,credit_day:null,
 }]]);
 const result=await review.fallback(7,51);
 expect(result).toMatchObject({id:51,status:'pending',credit_ready:false,still_processing:true});
 expect(db.query.mock.calls.some(([sql])=>/^UPDATE/i.test(sql))).toBe(false);
 expect(db.getConnection).not.toHaveBeenCalled();
});

test('model failure can mark feedback for human review without awarding lesson credit',async()=>{
 const conn={
  beginTransaction:jest.fn(async()=>{}),
  commit:jest.fn(async()=>{}),
  rollback:jest.fn(async()=>{}),
  release:jest.fn(),
  query:jest.fn(async sql=>{
   if(sql.includes('SELECT user_id,status'))return [[{user_id:7,status:'scoring'}]];
   return [{affectedRows:1}];
  }),
 };
 db.getConnection.mockResolvedValue(conn);
 const result=await review.complete(51,{
  status:'manual',
  reason:'Automatic scoring was unavailable; queued for a human review.',
 });
 expect(result).toEqual({ok:true,status:'manual',score:null,credit_awarded:false});
 expect(conn.commit).toHaveBeenCalled();
 const update=conn.query.mock.calls.find(([sql])=>sql.includes("SET status='manual'"));
 expect(update[1][1]).toBe(51);
 expect(update[0]).toContain('credit_day=NULL');
 expect(conn.query.mock.calls.some(([sql])=>sql.includes('SELECT COUNT(*)'))).toBe(false);
});
