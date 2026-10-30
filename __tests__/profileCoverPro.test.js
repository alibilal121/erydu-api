jest.mock('fs',()=>({...jest.requireActual('fs'),mkdirSync:jest.fn()}));
jest.mock('../config/database',()=>({query:jest.fn()}));
jest.mock('../middleware/auth',()=> (req,res,next)=>{req.user={userId:17,role:'user'};next();});
jest.mock('../services/subscriptionService',()=>({isPro:jest.fn()}));
const express=require('express'),request=require('supertest');
const db=require('../config/database'),subscription=require('../services/subscriptionService');
const app=express();app.use(express.json());app.use('/users',require('../routes/userRoutes'));
beforeEach(()=>{jest.clearAllMocks();db.query.mockReset();subscription.isPro.mockResolvedValue(false);});
test('free accounts cannot set/replace a cover, even with a direct API request',async()=>{
 const res=await request(app).put('/users/me').send({cover_url:'/uploads/cover.png',username:'Another name'});
 expect(res.status).toBe(403);expect(res.body.code).toBe('PRO_REQUIRED');expect(subscription.isPro).toHaveBeenCalledWith(17);expect(db.query).not.toHaveBeenCalled();
});
test('active Pro membership can update a cover',async()=>{
 subscription.isPro.mockResolvedValue(true);db.query.mockResolvedValueOnce([{affectedRows:1}]).mockResolvedValueOnce([[{id:17,cover_url:'/uploads/cover.png'}]]);
 const res=await request(app).put('/users/me').send({cover_url:'/uploads/cover.png'});
 expect(res.status).toBe(200);expect(res.body.cover_url).toBe('/uploads/cover.png');expect(db.query.mock.calls[0][1]).toEqual(['/uploads/cover.png',17]);
});
test.each([null,''])('removing an existing cover remains available without Pro: %s',async cover=>{
 db.query.mockResolvedValueOnce([{affectedRows:1}]).mockResolvedValueOnce([[{id:17,cover_url:null}]]);
 const res=await request(app).put('/users/me').send({cover_url:cover});
 expect(res.status).toBe(200);expect(subscription.isPro).not.toHaveBeenCalled();
});
test('avatar editing stays free',async()=>{
 db.query.mockResolvedValueOnce([{affectedRows:1}]).mockResolvedValueOnce([[{id:17,avatar:'/uploads/avatar.png'}]]);
 const res=await request(app).put('/users/me').send({avatar:'/uploads/avatar.png'});
 expect(res.status).toBe(200);expect(subscription.isPro).not.toHaveBeenCalled();
});
test('a failed membership lookup cannot grant cover changes',async()=>{
 subscription.isPro.mockRejectedValue(new Error('Membership unavailable'));
 const res=await request(app).put('/users/me').send({cover_url:'/uploads/cover.png'});
 expect(res.status).toBe(500);expect(db.query).not.toHaveBeenCalled();
});
