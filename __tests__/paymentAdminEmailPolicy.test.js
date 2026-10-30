jest.mock('../config/database',()=>({query:jest.fn()}));
jest.mock('../services/emailVerificationService',()=>({isVerified:jest.fn(async()=>false)}));
const db=require('../config/database'),jwt=require('jsonwebtoken'),express=require('express'),request=require('supertest');
process.env.JWT_SECRET='payment-policy-test';
const auth=require('../middleware/auth'),admin=require('../middleware/admin');
function app(path){const a=express();a.get(path,auth,admin,(req,res)=>res.json({ok:true}));return a}
beforeEach(()=>{jest.clearAllMocks();db.query.mockImplementation(async sql=>sql.includes('SELECT enabled')?[[{enabled:1}]]:sql.includes('feature_access')?[[{role:'admin',feature_access:[]}]]:[[{id:1,role:'admin',auth_version:0,tokens_valid_after:0}]]);});
const token=extra=>jwt.sign({userId:1,role:'admin',twofa_verified_at:Math.floor(Date.now()/1000),...extra},process.env.JWT_SECRET);
test.each(['/api/payments/admin/revenue','/api/subscriptions/admin/plans','/api/payment-methods/admin/manual','/api/support/admin/settings','/api/support/contributions/admin/list'])('verified admin session opens %s without separate email confirmation',async path=>{const r=await request(app(path)).get(path).set('Authorization','Bearer '+token({}));expect(r.status).toBe(200)});
test('two-factor verification is still required',async()=>{const p='/api/payments/admin/revenue';const r=await request(app(p)).get(p).set('Authorization','Bearer '+token({twofa_verified_at:0}));expect(r.status).toBe(403);expect(r.body.requires_2fa).toBe(true)});
test('regular student requests still require email confirmation',async()=>{const p='/api/payments/my-orders';const r=await request(app(p)).get(p).set('Authorization','Bearer '+token({}));expect(r.status).toBe(403);expect(r.body.code).toBe('EMAIL_NOT_VERIFIED')});
test('changing the token role does not grant a student admin access',async()=>{db.query.mockImplementation(async()=>[[{id:1,role:'user',auth_version:0,tokens_valid_after:0}]]);const p='/api/payments/admin/revenue';expect((await request(app(p)).get(p).set('Authorization','Bearer '+token({}))).status).toBe(403)});
