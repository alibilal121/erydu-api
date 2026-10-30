jest.mock('../services/emailVerificationService',()=>({isVerified:jest.fn(async()=>true)}));
jest.mock('../config/database',()=>({query:jest.fn()}));
const express=require('express'),request=require('supertest'),jwt=require('jsonwebtoken'),db=require('../config/database'),auth=require('../middleware/auth'),admin=require('../middleware/admin'),guard=require('../services/tokenGuard');
process.env.JWT_SECRET='test-only-qr-guard';
const sid='a'.repeat(32);
function makeApp(staff=false){const a=express();a.get('/private',auth,...(staff?[admin]:[]),(req,res)=>res.json({ok:true}));return a;}
const token=()=>jwt.sign({userId:5,authMethod:'qr',sid},process.env.JWT_SECRET,{expiresIn:'1h'});
beforeEach(()=>{jest.clearAllMocks();guard._cache.clear();admin._caches.staffCache.clear();admin._caches.twofaCache.clear()});
test('disconnected QR session is rejected immediately',async()=>{db.query.mockResolvedValueOnce([[{role:'user',tokens_valid_after:0}]]).mockResolvedValueOnce([[]]);expect((await request(makeApp()).get('/private').set('Authorization','Bearer '+token())).status).toBe(401)});
test('valid QR session can use learner APIs',async()=>{db.query.mockResolvedValueOnce([[{role:'user',tokens_valid_after:0}]]).mockResolvedValueOnce([[{id:sid}]]);expect((await request(makeApp()).get('/private').set('Authorization','Bearer '+token())).status).toBe(200)});
test('QR sign-in never grants admin API access even to an admin account',async()=>{db.query.mockResolvedValueOnce([[{role:'admin',tokens_valid_after:0}]]).mockResolvedValueOnce([[{id:sid}]]);expect((await request(makeApp(true)).get('/private').set('Authorization','Bearer '+token())).status).toBe(403);expect(db.query).toHaveBeenCalledTimes(2)});
test('session storage outage fails closed',async()=>{db.query.mockResolvedValueOnce([[{role:'user',tokens_valid_after:0}]]).mockRejectedValueOnce(new Error('DB unavailable'));expect((await request(makeApp()).get('/private').set('Authorization','Bearer '+token())).status).toBe(503)});
