/**
 * Agent Office routes.
 *  internal (machine → API):  /api/internal/agent-office/{events,github,health}
 *  admin (read):              /api/admin/agent-office/{state,events}
 */
const express = require('express');
const crypto = require('crypto');
const rateLimit = require('express-rate-limit');
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const svc = require('../services/agentOfficeService');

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

internal.post('/github', ingestLimiter, async (req, res) => {
  const secret = process.env.OFFICE_GITHUB_SECRET;
  if (!secret) return res.status(503).json({ error: 'GitHub webhook is not configured' });
  const sig = req.headers['x-hub-signature-256'];
  const expected = 'sha256=' + crypto.createHmac('sha256', secret).update(req.rawBody || Buffer.alloc(0)).digest('hex');
  if (!safeEqual(sig, expected)) return res.status(401).json({ error: 'bad signature' });
  try {
    const e = svc.fromGithub(req.headers['x-github-event'], req.body);
    if (e) await svc.record(e, req.app.get('io'));
    res.status(202).json({ saved: e ? 1 : 0 });
  } catch (e) {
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

module.exports = { internal, admin };
