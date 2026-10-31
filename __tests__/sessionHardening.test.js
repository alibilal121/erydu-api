jest.mock('../config/database',()=>({query:jest.fn(),getConnection:jest.fn()}));
jest.mock('../services/emailVerificationService',()=>({isVerified:jest.fn(async()=>true)}));
const db=require('../config/database'),Tokens=require('../services/sessionTokens'),Guard=require('../services/tokenGuard'),jwt=require('jsonwebtoken'),express=require('express'),request=require('supertest'),Browser=require('../middleware/browserSession'),speakeasy=require('speakeasy');
process.env.JWT_SECRET='hardening-tests-only';
let c;
beforeEach(()=>{jest.resetAllMocks();require('../services/emailVerificationService').isVerified.mockResolvedValue(true);c={query:jest.fn(),beginTransaction:jest.fn(),commit:jest.fn(),rollback:jest.fn(),release:jest.fn()};db.getConnection.mockResolvedValue(c);Guard._cache.clear();});
test('same-second revocation rejects the old version but accepts a fresh session',async()=>{
 db.query.mockResolvedValue([[{id:1,role:'user',auth_version:2,tokens_valid_after:100}]]);
 await expect(Guard.check({userId:1,iat:100,av:1})).rejects.toThrow('Session expired');
 await expect(Guard.check({userId:1,iat:100,av:2})).resolves.toMatchObject({av:2});
});
test('session issuer includes the database auth version',async()=>{db.query.mockResolvedValue([[{auth_version:7}]]);const p=jwt.verify(await Tokens.issue({userId:1}),process.env.JWT_SECRET);expect(p.av).toBe(7)});
test('pending 2FA challenge requires a server-side single-use record',async()=>{
 const token=jwt.sign({userId:1,pending2FA:true,jti:'test-id',av:2},process.env.JWT_SECRET,{expiresIn:'10m'});
 c.query.mockResolvedValueOnce([[{user_id:1,auth_version:2,expires_at:new Date(Date.now()+60000),consumed_at:new Date()}]]).mockResolvedValueOnce([[{id:1,auth_version:2}]]);
 const verify=jest.fn();await expect(Tokens.consume(token,verify)).rejects.toThrow('Session expired');expect(verify).not.toHaveBeenCalled();
});
test('pending challenge issued before revoke cannot create a fresh session',async()=>{
 const token=jwt.sign({userId:1,pending2FA:true,jti:'test-id',av:1},process.env.JWT_SECRET,{expiresIn:'10m'});
 c.query.mockResolvedValueOnce([[{user_id:1,auth_version:1,expires_at:new Date(Date.now()+60000)}]]).mockResolvedValueOnce([[{id:1,auth_version:2}]]);
 const verify=jest.fn();await expect(Tokens.consume(token,verify)).rejects.toThrow('Session expired');expect(verify).not.toHaveBeenCalled();
});
test('successful pending challenge is consumed under a lock',async()=>{
 const token=jwt.sign({userId:1,pending2FA:true,jti:'test-id',av:2},process.env.JWT_SECRET,{expiresIn:'10m'});
 c.query.mockResolvedValueOnce([[{user_id:1,auth_version:2,expires_at:new Date(Date.now()+60000)}]]).mockResolvedValueOnce([[{id:1,auth_version:2}]]).mockResolvedValue([{affectedRows:1}]);
 expect(await Tokens.consume(token,jest.fn())).toEqual({userId:1,version:2});expect(c.query.mock.calls[0][0]).toContain('FOR UPDATE');expect(c.commit).toHaveBeenCalledTimes(1);
});
function app(){const a=express();a.use(express.json(),Browser.middleware);a.post('/issue',(_q,r)=>r.json({token:jwt.sign({userId:1,av:0},process.env.JWT_SECRET,{expiresIn:'1h'}),user:{id:1}}));return a}
const csrf='a'.repeat(64);
test('cookie browser login rejects missing CSRF proof',async()=>{const r=await request(app()).post('/issue').set('Origin','https://erydu.com').set('x-erydu-client','web');expect(r.status).toBe(403);expect(r.body.code).toBe('CSRF_INVALID')});
test('cookie browser login never returns a bearer JWT to JavaScript',async()=>{
 db.query.mockResolvedValue([{affectedRows:1}]);
 const r=await request(app()).post('/issue').set('Origin','https://erydu.com').set('x-erydu-client','web').set('Cookie','__Host-erydu_csrf_web='+csrf).set('x-erydu-csrf',csrf);
 expect(r.status).toBe(200);expect(r.body.token).toMatch(/^cookie-session:/);const header=r.headers['set-cookie'].join(';');expect(header).toContain('HttpOnly');expect(header).toContain('Secure');expect(header).toContain('SameSite=Strict');expect(header).toContain('__Host-erydu_web=');
});
test('native bearer login retains its token flow',async()=>{const r=await request(app()).post('/issue');expect(r.status).toBe(200);expect(jwt.verify(r.body.token,process.env.JWT_SECRET).userId).toBe(1);expect(r.headers['set-cookie']).toBeUndefined()});
test('untrusted origin cannot select an admin cookie',()=>{expect(Browser._scope({headers:{},get:n=>n==='origin'?'https://other.invalid':n==='x-erydu-client'?'admin':null})).toBeNull()});
test('used TOTP time step cannot be replayed',async()=>{
 const secret=speakeasy.generateSecret().base32,code=speakeasy.totp({secret,encoding:'base32'});c.query.mockResolvedValue([[{secret,enabled:1,backup_codes:'[]',last_totp_step:Math.floor(Date.now()/30000)}]]);
 expect(await require('../services/totpReplay')('admin_2fa',1,code,true)).toBe(false);expect(c.commit).not.toHaveBeenCalled();
});
