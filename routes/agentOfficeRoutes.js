/**
 * Agent Office routes.
 *  internal (machine → API):  /api/internal/agent-office/{events,github,health}
 *  admin:                     /api/admin/agent-office/{state,events,registry,tasks,settings}
 */
const express = require('express');
const crypto = require('crypto');
const rateLimit = require('express-rate-limit');
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const svc = require('../services/agentOfficeService');
const worker = require('../services/agentOfficeWorkerService');
const featureSessions = require('../services/agentOfficeFeatureService');
const lessonFeedback = require('../services/contributionLessonReviewService');

const safeEqual = (a, b) => {
  const x = Buffer.from(String(a || '')); const y = Buffer.from(String(b || ''));
  return x.length === y.length && x.length > 0 && crypto.timingSafeEqual(x, y);
};

// ── Internal: write-only, token-protected ─────────────────────────────
const internal = express.Router();
const ingestLimiter = rateLimit({ windowMs: 60 * 1000, max: 600, standardHeaders: true, legacyHeaders: false });

function requireToken(req, res, next) {
  const expected = process.env.OFFICE_INGEST_TOKEN;
  if (!expected) return res.status(503).json({ error: 'Agent Office ingest is not configured' });
  if (!safeEqual(req.headers['x-office-token'], expected)) return res.status(401).json({ error: 'bad token' });
  next();
}

internal.post('/events', ingestLimiter, requireToken, async (req, res) => {
  const list = Array.isArray(req.body) ? req.body.slice(0, 50) : [req.body];
  const io = req.app.get('io');
  let saved = 0;
  try {
    for (const raw of list) {
      const e = svc.normalise(raw);
      if (e) { await svc.record(e, io); saved++; }
    }
    res.status(202).json({ saved });
  } catch (e) {
    console.error('[agent-office] ingest:', e.message);
    res.status(500).json({ error: 'could not save' });
  }
});

internal.post('/health', ingestLimiter, requireToken, async (req, res) => {
  try {
    await svc.setHealth(Array.isArray(req.body) ? req.body.slice(0, 30) : []);
    res.json({ ok: true });
  } catch (e) {
    console.error('[agent-office] health:', e.message);
    res.status(500).json({ error: 'could not save' });
  }
});

// Replay protection: remember recent X-GitHub-Delivery ids (oldest evicted first).
const DELIVERY_MAX = 1000;
const seenDeliveries = new Set();
function rememberDelivery(id) {
  seenDeliveries.add(id);
  while (seenDeliveries.size > DELIVERY_MAX) seenDeliveries.delete(seenDeliveries.values().next().value);
}

internal.post('/github', ingestLimiter, async (req, res) => {
  const secret = process.env.OFFICE_GITHUB_SECRET;
  if (!secret) return res.status(503).json({ error: 'GitHub webhook is not configured' });
  const sig = req.headers['x-hub-signature-256'];
  const expected = 'sha256=' + crypto.createHmac('sha256', secret).update(req.rawBody || Buffer.alloc(0)).digest('hex');
  if (!safeEqual(sig, expected)) return res.status(401).json({ error: 'bad signature' });
  const deliveryId = String(req.headers['x-github-delivery'] || '').slice(0, 100);
  if (deliveryId && seenDeliveries.has(deliveryId)) return res.status(200).json({ ok: true, duplicate: true });
  if (deliveryId) rememberDelivery(deliveryId);
  try {
    await svc.ensureLoginMap();
    const e = svc.fromGithub(req.headers['x-github-event'], req.body);
    let saved = 0;
    if (e && !(await svc.labelAlreadyCounted(e))) { await svc.record(e, req.app.get('io')); saved = 1; }
    res.status(202).json({ saved });
  } catch (e) {
    if (deliveryId) seenDeliveries.delete(deliveryId); // let GitHub's retry of a failed delivery through
    console.error('[agent-office] github:', e.message);
    res.status(500).json({ error: 'could not save' });
  }
});

// ── Admin: read-only ──────────────────────────────────────────────────
const admin = express.Router();
admin.use(auth, adminOnly);

admin.get('/state', async (req, res) => {
  try { res.json(await svc.state()); }
  catch (e) { console.error('[agent-office] state:', e.message); res.status(500).json({ error: 'could not load state' }); }
});

admin.get('/events', async (req, res) => {
  try { res.json({ events: await svc.events(req.query) }); }
  catch (e) { console.error('[agent-office] events:', e.message); res.status(500).json({ error: 'could not load events' }); }
});

// Registry of all agents: who they are, their GitHub account, setup progress.
admin.get('/registry', async (req, res) => {
  try { res.json({ agents: await svc.registry() }); }
  catch (e) { console.error('[agent-office] registry:', e.message); res.status(500).json({ error: 'could not load registry' }); }
});

admin.patch('/registry/:agent', async (req, res) => {
  try {
    const r = await svc.updateAgent(String(req.params.agent).slice(0, 64), req.body);
    if (r.error) return res.status(r.status).json({ error: r.error });
    res.json({ ok: true });
  } catch (e) { console.error('[agent-office] update:', e.message); res.status(500).json({ error: 'could not save' }); }
});

// Task board.
admin.get('/tasks', async (req, res) => {
  try { res.json({ tasks: await svc.listTasks(req.query) }); }
  catch (e) { console.error('[agent-office] tasks:', e.message); res.status(500).json({ error: 'could not load tasks' }); }
});

admin.post('/tasks', async (req, res) => {
  try {
    const r = await svc.createTask(req.body, req.user && req.user.userId);
    if (r.error) return res.status(r.status).json({ error: r.error });
    res.status(201).json(r);
  } catch (e) { console.error('[agent-office] create task:', e.message); res.status(500).json({ error: 'could not save' }); }
});

admin.patch('/tasks/:id', async (req, res) => {
  try {
    const r = await svc.updateTask(req.params.id, req.body);
    if (r.error) return res.status(r.status).json({ error: r.error });
    res.json({ ok: true });
  } catch (e) { console.error('[agent-office] update task:', e.message); res.status(500).json({ error: 'could not save' }); }
});

// Settings (the freeze note shown in the Office; the real stop is the GitHub "freeze" label).
admin.get('/settings', async (req, res) => {
  try { res.json(await svc.getSettings()); }
  catch (e) { console.error('[agent-office] settings:', e.message); res.status(500).json({ error: 'could not load settings' }); }
});

admin.put('/settings/freeze', async (req, res) => {
  try { await svc.setFreeze(!!(req.body && req.body.value)); res.json({ ok: true }); }
  catch (e) { console.error('[agent-office] freeze:', e.message); res.status(500).json({ error: 'could not save' }); }
});

// A separate credential for local workers; never reuse the write-only ingest token.
// Worker endpoints do not accept shell commands or production mutations.
const workerLimiter = rateLimit({windowMs:60*1000,max:120,standardHeaders:true,legacyHeaders:false});
function workerAuth(req,res,next){
  let expected=process.env.OFFICE_WORKER_TOKEN;
  if(!expected){
    try{expected=require('fs').readFileSync(require('path').join(process.env.HOME||'/path/to/local/workspace','secure','erydu-worker-bridge-token'),'utf8').trim();}
    catch(_){expected=null;}
  }
  if(!expected || expected.length<32)return res.status(503).json({error:'Worker bridge is not paired'});
  if(!safeEqual(req.headers['x-erydu-worker-token'],expected))return res.status(401).json({error:'Invalid worker credential'});
  next();
}
internal.use('/worker',workerLimiter,workerAuth);
function workerResult(promise,res,code=200){
  Promise.resolve(promise).then(value=>res.status(value.status||code).json(value))
    .catch(error=>{console.error('[agent-worker]',error.message);res.status(500).json({error:'Worker queue unavailable'});});
}
internal.post('/worker/ping',(req,res)=>workerResult(worker.ping(req.body?.worker_id),res));
internal.post('/worker/claim',(req,res)=>workerResult(worker.claim(req.body?.worker_id),res));
internal.post('/worker/heartbeat',(req,res)=>workerResult(worker.updateRun(req.body),res));
internal.post('/worker/complete',(req,res)=>workerResult(worker.updateRun(req.body,true),res));
internal.post('/worker/lesson-feedback/claim',(req,res)=>workerResult(lessonFeedback.claim(),res));
internal.post('/worker/lesson-feedback/complete',(req,res)=>workerResult(lessonFeedback.complete(req.body?.id,req.body),res));
internal.post('/worker/feature-sync',(req,res)=>{
  try {const result=featureSessions.save(req.body);res.status(result.status||200).json(result);}
  catch(e){console.error('[agent-features]',e.message);res.status(500).json({error:'Could not save manager index'});}
});
admin.get('/worker/status',(req,res)=>workerResult(worker.status(),res));
admin.get('/features/sessions',(req,res)=>res.json(featureSessions.read()));
admin.post('/worker/queue/:taskId',(req,res)=>workerResult(worker.queueTask(req.params.taskId),res,201));

module.exports = { internal, admin };
