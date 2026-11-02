jest.mock('../config/database',()=>({query:jest.fn(),getConnection:jest.fn()}));
jest.mock('../middleware/auth',()=> (req,res,next)=>{req.user={userId:5,role:'admin'};next()});
jest.mock('../middleware/adminOnly',()=> (req,res,next)=>next());
const express=require('express');
const request=require('supertest');
const db=require('../config/database');
const svc=require('../services/agentOfficeWorkerService');
const routes=require('../routes/agentOfficeRoutes');
const app=express();
app.use(express.json());
app.use('/internal',routes.internal);
app.use('/admin',routes.admin);
beforeEach(()=>{jest.clearAllMocks();delete process.env.OFFICE_WORKER_TOKEN;});
afterAll(()=>{delete process.env.OFFICE_WORKER_TOKEN;});

test('worker endpoints deny unauthenticated calls, then reject wrong token',async()=>{
 const a=await request(app).post('/internal/worker/claim').send({worker_id:'mac-m4'});
 expect([401,503]).toContain(a.status);
 process.env.OFFICE_WORKER_TOKEN='local-test-token-longer-than-32-characters-for-valid-auth';
 const b=await request(app).post('/internal/worker/claim').set('x-erydu-worker-token','wrong').send({worker_id:'mac-m4'});
 expect(b.status).toBe(401);
});
test('worker claim with valid token safely returns empty queue',async()=>{
 process.env.OFFICE_WORKER_TOKEN='local-test-token-longer-than-32-characters-for-valid-auth';
 const conn={beginTransaction:jest.fn(),commit:jest.fn(),rollback:jest.fn(),release:jest.fn(),query:jest.fn()};
 conn.query.mockResolvedValueOnce([[]]).mockResolvedValueOnce([[]]);
 db.getConnection.mockResolvedValue(conn);
 const r=await request(app).post('/internal/worker/claim').set('x-erydu-worker-token',process.env.OFFICE_WORKER_TOKEN).send({worker_id:'mac-m4'});
 expect(r.status).toBe(200);expect(r.body).toEqual({job:null});
 expect(conn.commit).toHaveBeenCalled();expect(conn.release).toHaveBeenCalled();
});
test('claims always prohibit automatic merges and production deployment',async()=>{
 const conn={beginTransaction:jest.fn(),commit:jest.fn(),rollback:jest.fn(),release:jest.fn(),query:jest.fn()};
 conn.query.mockResolvedValueOnce([[]]).mockResolvedValueOnce([[{id:1,task_id:3,agent:'owner-web',repo:'daybook-web',title:'Fix a UI',body:'',size:2}]]).mockResolvedValueOnce([{affectedRows:1}]);
 db.getConnection.mockResolvedValue(conn);
 const r=await svc.claim('mac-m4');
 expect(r.job).toMatchObject({id:1,task_id:3,repo:'daybook-web'});
 expect(r.claim_token).toMatch(/^[a-f0-9]{64}$/);
 expect(r.policy).toMatchObject({auto_merge:false,production_deploy:false,approval_required:true});
 expect(conn.commit).toHaveBeenCalled();
});
test('rejects a missing claim token and an unsafe PR URL',async()=>{
 expect((await svc.updateRun({id:2,claim_token:'bad'},true)).status).toBe(400);
 expect((await svc.updateRun({id:2,claim_token:'a'.repeat(64),status:'done'},true)).status).toBe(400);
 expect((await svc.updateRun({id:2,claim_token:'a'.repeat(64),status:'review',pr_url:'https://evil.test/pull/3'},true)).status).toBe(400);
});
test('completion always returns review and does not change original task status',async()=>{
 db.query.mockResolvedValue([{affectedRows:1}]);
 const r=await svc.updateRun({id:3,claim_token:'a'.repeat(64),status:'review',summary:'Tested',pr_url:'https://github.com/org/repo/pull/1'},true);
 expect(r).toEqual({ok:true,requires_review:true});
 const [sql]=db.query.mock.calls[0];
 expect(sql).toMatch(/agent_office_worker_jobs/);
 expect(sql).not.toMatch(/UPDATE agent_office_tasks/);
});
