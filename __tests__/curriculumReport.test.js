jest.mock('../config/database',()=>({query:jest.fn()}));
const db=require('../config/database');
const {report,periodDays,fillTrend}=require('../services/school/curriculumReportService');
const workflow=require('../services/school/workflowService');
beforeEach(()=>jest.resetAllMocks());
test.each([7,30,90])('accepts supported %i-day windows',days=>expect(periodDays(String(days))).toBe(days));
test.each([0,-1,8,365,'30 OR 1=1','not-a-number'])('rejects unsupported window %s',days=>expect(()=>periodDays(days)).toThrow());
test('defaults to thirty days',()=>expect(periodDays()).toBe(30));
test('fills missing dates across month boundaries without fabricating activity',()=>{
 const r=fillTrend([{date:'2026-03-01',completions:'3',learners:'2',passed:'0'}],3,new Date('2026-03-02T15:00:00Z'));
 expect(r).toEqual([{date:'2026-02-28',completions:0,learners:0,passed:0},{date:'2026-03-01',completions:3,learners:2,passed:0},{date:'2026-03-02',completions:0,learners:0,passed:0}]);
});
test('report only reads data, includes zero scores, and avoids multiplying school completions by enrollments',async()=>{
 db.query.mockResolvedValueOnce([[{lessons:'4',published:'3'}]])
 .mockResolvedValueOnce([[{completions:'2',active_learners:'1',passed:'1',accuracy:'50.0',xp:'0',gems:'0'}]]);
 for(let i=0;i<7;i++)db.query.mockResolvedValueOnce([[]]);
 const r=await report({days:7});
 expect(r.totals.lessons).toBe(4);expect(r.activity.accuracy).toBe(50);expect(r.activity.xp).toBe(0);expect(r.trend).toHaveLength(7);
 expect(db.query).toHaveBeenCalledTimes(9);
 for(const [sql] of db.query.mock.calls)expect(sql.trim()).toMatch(/^SELECT/i);
 const schoolSQL=db.query.mock.calls[5][0];
 expect(schoolSQL).toContain('COUNT(DISTINCT e.user_id)');
 expect(schoolSQL).toContain('AND EXISTS(SELECT 1 FROM school_enrollments');
 expect(db.query.mock.calls[1][0]).not.toMatch(/score\s*>\s*0/);
 expect(r.activity.active_learners).toBe(1);
});
test('invalid window never queries the database',async()=>{await expect(report({days:500})).rejects.toMatchObject({status:400});expect(db.query).not.toHaveBeenCalled()});
test('review queue contains questions, lessons and assessments and preserves entity types',async()=>{
 db.query.mockResolvedValueOnce([[{id:'same',code:'q1',updated_at:'2026-10-03'}]])
 .mockResolvedValueOnce([[{id:'same',code:'l1',title:'درس',updated_at:'2026-10-01'}]])
 .mockResolvedValueOnce([[{id:'same',code:'a1',title:'اختبار',updated_at:'2026-10-02'}]]);
 const rows=await workflow.pendingReview('ar');
 expect(rows.map(r=>r.entity_type)).toEqual(['lesson','assessment','item']);
 expect(rows[0].title).toBe('درس');
 expect(db.query.mock.calls[1][0]).toContain('COALESCE(title_ar,title_en,code)');
 expect(db.query.mock.calls.every(([sql])=>sql.trim().startsWith('SELECT'))).toBe(true);
});
