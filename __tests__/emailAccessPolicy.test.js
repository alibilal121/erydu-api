jest.mock('../config/database',()=>({query:jest.fn()}));
const db=require('../config/database'),guard=require('../services/tokenGuard'),auth=require('../middleware/auth'),express=require('express'),request=require('supertest'),jwt=require('jsonwebtoken'),V=require('../services/emailVerificationService');
process.env.JWT_SECRET='email-policy-test-only';
beforeEach(()=>{jest.resetAllMocks();guard._cache.clear()});
const user=()=>[[{id:9,role:'user',tokens_valid_after:0}]];
const token=()=>jwt.sign({userId:9},process.env.JWT_SECRET,{expiresIn:'1h'});
function app(path){const a=express();a.get(path,auth,(_q,r)=>r.json({ok:true}));return a}
test('valid session without email proof cannot enter a protected API',async()=>{
 db.query.mockResolvedValueOnce(user()).mockResolvedValueOnce([[{google_id:null,verified_at:null}]]);
 const r=await request(app('/private')).get('/private').set('Authorization','Bearer '+token());
 expect(r.status).toBe(403);expect(r.body.code).toBe('EMAIL_NOT_VERIFIED');
});
test('confirmation status remains accessible to an unconfirmed account',async()=>{
 db.query.mockResolvedValueOnce(user());
 expect((await request(app('/api/users/me/email-status')).get('/api/users/me/email-status').set('Authorization','Bearer '+token())).status).toBe(200);
});
test('missing email verification record is not proof of confirmation',async()=>{
 db.query.mockResolvedValueOnce([[{google_id:null,verified_at:null}]]);
 expect(await V.isVerified(9)).toBe(false);
});
test('Google-verified account does not require a redundant email',async()=>{
 db.query.mockResolvedValueOnce([[{google_id:'trusted-provider-id',verified_at:null}]]);
 expect(await V.isVerified(9)).toBe(true);
});
test('verification lookup failure blocks access',async()=>{
 db.query.mockResolvedValueOnce(user()).mockRejectedValueOnce(new Error('unavailable'));
 expect((await request(app('/private')).get('/private').set('Authorization','Bearer '+token())).status).toBe(503);
});
test('profile updates do not bypass confirmation',async()=>{
 db.query.mockResolvedValueOnce(user()).mockResolvedValueOnce([[{google_id:null,verified_at:null}]]);
 const a=express();a.put('/api/users/me',auth,(_q,r)=>r.json({ok:true}));
 expect((await request(a).put('/api/users/me').set('Authorization','Bearer '+token())).status).toBe(403);
});
