jest.mock('../config/database',()=>({query:jest.fn()}));
jest.mock('../services/emailSettingsService',()=>({getSafe:jest.fn(async()=>({enabled:true,smtpHost:'host',smtpUser:'user',smtpPassSet:true,smtpPass:'DO-NOT-RETURN'}))}));
jest.mock('../services/recaptchaService',()=>({get:jest.fn(async()=>({enabled:false,siteKey:'',secretKey:''}))}));
jest.mock('../services/googleOAuthService',()=>({get:jest.fn(async()=>({enabled:true,clientId:'DO-NOT-RETURN'}))}));
jest.mock('../services/appleOAuthService',()=>({get:jest.fn(async()=>({enabled:false}))}));
jest.mock('../services/smsService',()=>({get:jest.fn(async()=>({enabled:true,accountSid:'sid',authToken:''}))}));
jest.mock('../services/aiConfig',()=>({getSafeSettings:jest.fn(async()=>({gemini_key_configured:true,gemini_key_masked:'DO-NOT-RETURN'}))}));
jest.mock('../services/paymentService',()=>({getConfig:jest.fn(async()=>({provider:'manual',stripe_secret_key:'DO-NOT-RETURN'}))}));
const db=require('../config/database');
const S=require('../services/dashboardReadinessService');
beforeEach(()=>jest.clearAllMocks());
test('disabled, missing and configured are distinct states',()=>{
 expect(S.configStatus(false,false)).toBe('disabled');
 expect(S.configStatus(true,false)).toBe('missing');
 expect(S.configStatus(true,true)).toBe('configured');
});
test('configuration results only expose booleans and status, never credentials or masks',async()=>{
 const rows=await S.configuration();
 expect(JSON.stringify(rows)).not.toContain('DO-NOT-RETURN');
 expect(rows.find(r=>r.id==='sms')).toMatchObject({configured:false,status:'missing'});
 expect(rows.find(r=>r.id==='recaptcha')).toMatchObject({status:'disabled'});
 expect(rows.find(r=>r.id==='payments')).toMatchObject({configured:true});
 expect(rows.every(r=>Object.keys(r).every(k=>['id','to','enabled','configured','status'].includes(k)))).toBe(true);
});
test('configuration failure is unknown rather than empty or disabled',async()=>{
 const r=await S.configCheck('broken','/settings',async()=>{throw Error('secret detail')});
 expect(r).toEqual({id:'broken',to:'/settings',enabled:null,configured:null,status:'unknown'});
});
test('readiness keeps empty sections separate from query failures and never writes data',async()=>{
 db.query.mockImplementation(async sql=>{
  if(sql==='SELECT COUNT(*) count FROM stories')throw Error('unavailable');
  if(sql.startsWith('SELECT COUNT(*)'))return [[{count:sql.endsWith('school_classes')?0:5}]];
  if(sql.includes('FROM courses c'))return [[{id:'c',last_unit_id:'u12',last_lesson_id:null,unit_count:12,lesson_count:44,empty_units:1}]];
  if(sql.includes('FROM school_terms t LEFT JOIN school_grades'))return [[{id:'t',last_lesson_id:'last',lesson_count:10}]];
  throw Error('Unexpected SQL');
 });
 const r=await S.readiness();
 expect(r.resources.find(x=>x.id==='stories')).toMatchObject({count:null,status:'unknown'});
 expect(r.resources.find(x=>x.id==='classes')).toMatchObject({count:0,status:'empty'});
 expect(r.resources[0].id).toBe('classes');
 expect(r.languages[0]).toMatchObject({last_unit_id:'u12',last_lesson_id:null});
 expect(r.school_books_status).toBe('ok');
 for(const [sql] of db.query.mock.calls)expect(sql.trim()).toMatch(/^SELECT/);
 const courseSQL=db.query.mock.calls.find(([sql])=>sql.includes('FROM courses c'))[0];
 expect(courseSQL).toContain('ux.order_number DESC,ux.created_at DESC,ux.id DESC');
 expect(courseSQL).toContain('WHERE lx.unit_id=u.id');
});
