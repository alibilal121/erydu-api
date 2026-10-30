jest.mock('fs',()=>({...jest.requireActual('fs'),mkdirSync:jest.fn()}));
jest.mock('../config/database',()=>({query:jest.fn()}));
jest.mock('../middleware/auth',()=> (req,res,next)=>{req.user={userId:17,role:'user'};next();});
const express=require('express');
const request=require('supertest');
const db=require('../config/database');
const app=express();app.use('/learning',require('../routes/learningRoutes'));
beforeEach(()=>db.query.mockReset());
test.each(['spanish-explorer','french-a1'])('mistakes bind both learner and selected course %s',async course=>{
 db.query.mockResolvedValueOnce([[{id:course}]]).mockResolvedValueOnce([[{id:4,course_id:course,question:'Question',wrong_count:2}]]);
 const response=await request(app).get('/learning/practice/mistakes?course_id=other').set('x-learning-course',course);
 expect(response.status).toBe(200);expect(response.body[0].course_id).toBe(course);
 const [sql,params]=db.query.mock.calls[1];expect(sql).toMatch(/pm.user_id = \? AND pm.course_id = \?/);expect(params).toEqual([17,course]);
});
test('summary count uses the same selected course',async()=>{
 db.query.mockResolvedValueOnce([[{id:'french-a1'}]]).mockResolvedValueOnce([[{c:2}]]);
 const response=await request(app).get('/learning/practice/summary').set('x-learning-course','french-a1');
 expect(response.body).toEqual({mistakesCount:2});expect(db.query.mock.calls[1][1]).toEqual([17,'french-a1']);
 expect(db.query.mock.calls[1][0]).toMatch(/user_id = \? AND course_id = \?/);
});
test.each(['/learning/practice/mistakes','/learning/practice/summary'])('no selected/enrolled course never returns another course at %s',async path=>{
 db.query.mockResolvedValue([[]]);
 const response=await request(app).get(path);
 expect(response.status).toBe(200);expect(response.body).toEqual(path.endsWith('/summary')?{mistakesCount:0}:[]);
 expect(db.query.mock.calls.some(([sql])=>/FROM practice_mistakes/.test(sql))).toBe(false);
});
