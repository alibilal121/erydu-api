const express = require('express');
const request = require('supertest');
jest.mock('../config/database', () => ({ query: jest.fn() }));
jest.mock('../middleware/auth', () => (req,res,next) => { req.user={userId:41,role:'teacher'}; next(); });
jest.mock('../middleware/admin', () => (req,res,next) => next());
jest.mock('../middleware/rateLimiter', () => ({authLimiter:(req,res,next)=>next()}));
jest.mock('bcryptjs', () => ({compare:jest.fn().mockResolvedValue(false),hash:jest.fn()}));
const db=require('../config/database');
const app=express();app.use(express.json());app.use('/profile',require('../routes/adminProfileRoutes'));app.use('/insights',require('../routes/learnerInsightsRoutes'));
beforeEach(()=>db.query.mockReset());
test('own profile always uses authenticated ID',async()=>{
 db.query.mockResolvedValueOnce([[{id:41,username:'Teacher',role:'teacher'}]]);
 const r=await request(app).get('/profile');
 expect(r.status).toBe(200);expect(db.query.mock.calls[0][1]).toEqual([41]);
});
test('profile cannot change role, email or another user',async()=>{
 for(const body of [{role:'admin'},{id:53,username:'Other'},{email:'other@example.com'}]){
  const r=await request(app).put('/profile').send(body);expect(r.status).toBe(400);
 }
 expect(db.query).not.toHaveBeenCalled();
});
test('profile update scopes name and avatar to own account',async()=>{
 db.query.mockResolvedValueOnce([{affectedRows:1}]).mockResolvedValueOnce([[{id:41,username:'Teacher Name',role:'teacher'}]]);
 const r=await request(app).put('/profile').send({username:'Teacher Name',avatar:'https://realtime.erydu.com/media/avatars/example.png'});
 expect(r.status).toBe(200);expect(db.query.mock.calls[0][0]).toContain('WHERE id = ?');expect(db.query.mock.calls[0][1].at(-1)).toBe(41);
});
test('rejects invalid avatars and executable upload content',async()=>{
 expect((await request(app).put('/profile').send({avatar:'javascript:alert(1)'})).status).toBe(400);
 const r=await request(app).post('/profile/avatar').attach('file',Buffer.from('<script>malicious</script>'),{filename:'photo.png',contentType:'image/png'});
 expect(r.status).toBe(400);expect(db.query).not.toHaveBeenCalled();
});
test('password change reuses current password verification and writes nothing on failure',async()=>{
 db.query.mockResolvedValueOnce([[{id:41,username:'Teacher',password_hash:'test-hash'}]]);
 const r=await request(app).post('/profile/password').send({current_password:'wrong-current',new_password:'a sufficiently long new password'});
 expect(r.status).toBe(401);expect(r.body.code).toBe('WRONG_PASSWORD');expect(db.query).toHaveBeenCalledTimes(1);
});
test('learner progress uses joined exercise/lesson columns and normalizes JSON',async()=>{
 db.query.mockResolvedValueOnce([[{id:53,username:'Learner'}]])
  .mockResolvedValueOnce([[{completed_lessons:'["one","two"]',hearts:0}]])
  .mockResolvedValueOnce([[]]).mockResolvedValueOnce([[]]).mockResolvedValueOnce([[]]).mockResolvedValueOnce([[]]);
 const r=await request(app).get('/insights/users/53/progress');
 expect(r.status).toBe(200);expect(r.body.progress.completed_lessons).toEqual(['one','two']);expect(r.body.progress.hearts).toBe(0);
 const sql=db.query.mock.calls[3][0];expect(sql).toContain('e.question AS exercise_question');expect(sql).toContain('l.title AS lesson_title');expect(sql).not.toContain('sp.target_text');
});
test('missing learner is a genuine 404',async()=>{
 db.query.mockResolvedValueOnce([[]]);const r=await request(app).get('/insights/users/99999/progress');expect(r.status).toBe(404);
});
