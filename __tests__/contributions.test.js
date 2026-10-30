jest.mock('../config/database',()=>({query:jest.fn(),getConnection:jest.fn()}));
jest.mock('../utils/gameSettings',()=>({getGameSettings:jest.fn(async()=>({pro_grace_days:3}))}));
jest.mock('../services/notificationService',()=>({notify:jest.fn(async()=>({ok:true}))}));
const db=require('../config/database');
const S=require('../services/contributionService');
const B=require('../services/contributionBonusService');
const Subs=require('../services/subscriptionService');
const DAY=86400000;
const ctx={student:{grade_id:'g12',branch_id:'science'},books:[{key:'school:t1',title_ar:'Book A',lessons:[{id:'lesson-a',title_ar:'Lesson A'}]}]};
const body=()=>({kind:'content_error',title:'A correction',description:'This is a detailed, verifiable description.',proposal:'Use the correct published answer.',evidence:'Textbook page 12',book_key:'school:t1',lesson_id:'lesson-a',book_reference:'Book A, 2026 edition',page_reference:'Page 12, question 3',client_key:'abcdefghijklm123'});
beforeEach(()=>jest.clearAllMocks());
test('lesson context is server-owned, including grade and exact book',()=>{
 const r=S.validate({...body(),grade_id:'fake',context_json:'fake'},ctx);
 expect(r.grade_id).toBe('g12');expect(r.branch_id).toBe('science');
 expect(JSON.parse(r.context_json).lesson.id).toBe('lesson-a');
});
test('reports cannot select another book or a lesson outside that book',()=>{
 expect(()=>S.validate({...body(),book_key:'school:foreign'},ctx)).toThrow('available');
 expect(()=>S.validate({...body(),lesson_id:'foreign'},ctx)).toThrow('available');
});
test.each(['book_reference','page_reference','evidence','proposal','description'])('content report requires %s',field=>{
 expect(()=>S.validate({...body(),[field]:''},ctx)).toThrow();
});
test('general ideas work without a school grade or book',()=>{
 const r=S.validate({...body(),kind:'idea'}, {student:null,books:[]});
 expect(r.grade_id).toBeNull();expect(r.book_key).toBeNull();expect(r.lesson_id).toBeNull();
});
test('invalid kinds, oversized text and malformed retry keys are rejected',()=>{
 for(const data of [{kind:'rewarded'},{title:'x'.repeat(181)},{client_key:'bad'}])expect(()=>S.validate({...body(),...data},ctx)).toThrow();
});
function connection(report,duplicate=false){
 const c={beginTransaction:jest.fn(async()=>{}),commit:jest.fn(async()=>{}),rollback:jest.fn(async()=>{}),release:jest.fn()};
 c.query=jest.fn(async sql=>{
  if(sql.includes('SELECT * FROM support_contributions'))return [[report]];
  if(sql.includes('AS suspended'))return [[{id:7,suspended:0,deletion_requested:0}]];
  if(sql.includes('INSERT INTO support_contribution_rewards')&&duplicate)throw Object.assign(Error('duplicate'),{code:'ER_DUP_ENTRY'});
  return [{affectedRows:1}];
 });db.getConnection.mockResolvedValue(c);return c;
}
test('only an accepted, verified report can receive Pro',async()=>{
 const c=connection({id:1,user_id:7,status:'new'});
 await expect(S.reward(1,9)).rejects.toMatchObject({status:409});
 expect(c.rollback).toHaveBeenCalled();expect(c.commit).not.toHaveBeenCalled();
});
test('reward writes a separate gift credit and never changes billing',async()=>{
 const c=connection({id:1,user_id:7,status:'accepted',issue_key:'lesson:q3',lang:'en'});
 await expect(S.reward(1,9)).resolves.toMatchObject({ok:true,days:30});
 expect(c.commit).toHaveBeenCalled();
 expect(c.query.mock.calls.some(([sql])=>/UPDATE user_subscriptions|INSERT INTO user_subscriptions/.test(sql))).toBe(false);
 expect(c.query.mock.calls.find(([sql])=>sql.includes('INSERT INTO support_contribution_rewards'))[1]).toEqual([1,7,'lesson:q3',9]);
});
test('retrying reward is idempotent',async()=>{
 const c=connection({id:1,user_id:7,status:'rewarded'});
 expect(await S.reward(1,9)).toMatchObject({already_rewarded:true});
 expect(c.query.mock.calls.some(([sql])=>sql.includes('INSERT INTO support_contribution_rewards'))).toBe(false);
});
test('two reports for the same issue cannot both be rewarded',async()=>{
 const c=connection({id:2,user_id:7,status:'accepted',issue_key:'lesson:q3'},true);
 await expect(S.reward(2,9)).rejects.toMatchObject({status:409});
 expect(c.rollback).toHaveBeenCalled();
});
test('duplicate reports cannot be rewarded',async()=>{
 connection({id:2,user_id:7,status:'accepted',issue_key:'lesson:q3',duplicate_of:1});
 await expect(S.reward(2,9)).rejects.toMatchObject({status:409});
});
test('reviewing cannot bypass acceptance and acceptance requires an issue key',async()=>{
 await expect(S.decision(1,9,{status:'rewarded',note:'good'})).rejects.toThrow('Invalid review');
 await expect(S.decision(1,9,{status:'accepted',note:'Verified'})).rejects.toThrow('issue key');
});
test('gift windows append without shortening existing gift time',()=>{
 const now=Date.now(),rows=[{id:1,days:30,starts_at:new Date(now-DAY),expires_at:new Date(now+5*DAY)},{id:2,days:30,starts_at:null},{id:3,days:30,starts_at:null}];
 const next=B.schedule(rows,now);
 expect(+next[0].starts_at).toBe(now+5*DAY);expect(+next[1].expires_at).toBe(now+65*DAY);
});
test('expired and future gifts do not give premature access',()=>{
 const now=Date.now();expect(B.summarize([{starts_at:new Date(now+DAY),expires_at:new Date(now+31*DAY)}],now).active).toBe(false);
 expect(B.summarize([{starts_at:new Date(now-31*DAY),expires_at:new Date(now-DAY)}],now).active).toBe(false);
});
test('paid membership keeps gift credits pending',async()=>{
 db.query.mockResolvedValue([[{id:1,days:30,starts_at:null,expires_at:null}]]);
 const r=await B.status(7,true,()=>true);
 expect(r).toMatchObject({active:false,pending_days:30});expect(db.getConnection).not.toHaveBeenCalled();
});
test('pending credit starts once, after the billing status is rechecked under lock',async()=>{
 db.query.mockResolvedValue([[{id:1,days:30,starts_at:null,expires_at:null}]]);
 const c={beginTransaction:jest.fn(async()=>{}),commit:jest.fn(async()=>{}),rollback:jest.fn(async()=>{}),release:jest.fn(),query:jest.fn(async sql=>{
 if(sql.includes('user_subscriptions'))return [[{status:'expired'}]];
 if(sql.includes('SELECT id,days'))return [[{id:1,days:30,starts_at:null,expires_at:null}]];
 return [[]];
 })};db.getConnection.mockResolvedValue(c);
 const r=await B.status(7,false,()=>false);
 expect(r.active).toBe(true);expect(r.pending_days).toBe(0);
 expect(c.query.mock.calls.filter(([sql])=>sql.startsWith('UPDATE support_contribution_rewards'))).toHaveLength(1);
 expect(c.commit).toHaveBeenCalled();expect(c.release).toHaveBeenCalled();
});
test('a billing renewal racing activation keeps the gift pending',async()=>{
 db.query.mockResolvedValue([[{id:1,days:30,starts_at:null}]]);
 const c={beginTransaction:jest.fn(async()=>{}),commit:jest.fn(async()=>{}),rollback:jest.fn(async()=>{}),release:jest.fn(),query:jest.fn(async sql=>sql.includes('user_subscriptions')?[[{status:'active'}]]:sql.includes('SELECT id,days')?[[{id:1,days:30,starts_at:null}]]:[[]])};
 db.getConnection.mockResolvedValue(c);
 expect((await B.status(7,false,()=>true)).pending_days).toBe(30);
 expect(c.query.mock.calls.some(([sql])=>sql.startsWith('UPDATE'))).toBe(false);
});
test('gift Pro is recognized by the shared entitlement service',async()=>{
 db.query.mockImplementation(async sql=>sql.includes('user_subscriptions')?[[]]:[[{id:1,days:30,starts_at:new Date(Date.now()-DAY),expires_at:new Date(Date.now()+29*DAY)}]]);
 expect(await Subs.isPro(7)).toBe(true);
 expect(await Subs.describe(7)).toMatchObject({is_pro:true,source:'contribution_reward',status:'active'});
});

test('accepts Arabic issue keys and normalizes spaces without granting a gift',async()=>{
 const c=connection({id:1,user_id:7,status:'new',lang:'ar'});
 await expect(S.decision(1,9,{status:'accepted',note:'Verified correction',issue_key:'درس 12:سؤال-3'})).resolves.toEqual({ok:true});
 const update=c.query.mock.calls.find(([sql])=>sql.startsWith('UPDATE support_contributions SET status='));
 expect(update[1]).toEqual(['accepted','Verified correction','درس-12:سؤال-3',null,9,1]);
 expect(c.query.mock.calls.some(([sql])=>sql.includes('INSERT INTO support_contribution_rewards'))).toBe(false);
 expect(c.commit).toHaveBeenCalled();
});
test('rejects translated status values and invalid issue keys before writes',async()=>{
 await expect(S.decision(1,9,{status:'مقبولة',note:'Verified',issue_key:'lesson:q3'})).rejects.toThrow('Invalid review status');
 await expect(S.decision(1,9,{status:'accepted',note:'Verified',issue_key:'bad/key'})).rejects.toThrow('issue key');
 expect(db.getConnection).not.toHaveBeenCalled();
});
