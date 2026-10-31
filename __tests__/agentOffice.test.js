jest.mock('../config/database', () => ({ query: jest.fn() }));
process.env.OFFICE_INGEST_TOKEN = 'tok';
process.env.OFFICE_GITHUB_SECRET = 'ghs';
const crypto = require('crypto');
const express = require('express');
const request = require('supertest');
const db = require('../config/database');
const svc = require('../services/agentOfficeService');

function app() {
  const a = express();
  a.use(express.json({ verify: (req, res, buf) => { req.rawBody = buf; } }));
  a.set('io', { to: () => ({ emit: jest.fn() }) });
  a.use('/internal', require('../routes/agentOfficeRoutes').internal);
  return a;
}
beforeEach(() => { jest.resetAllMocks(); db.query.mockResolvedValue([{ insertId: 1 }]); });

test('normalise keeps metadata only and rejects bad input', () => {
  expect(svc.normalise({ agent: 'f06-economy-gamification', kind: 'post_tool', tool: 'Edit', target: '/home/me/secret/dir/file.js' }))
    .toMatchObject({ agent: 'f06-economy-gamification', kind: 'post_tool', tool: 'Edit', target: 'file.js' });
  expect(svc.normalise({ agent: 'x y', kind: 'post_tool' })).toBeNull();
  expect(svc.normalise({ agent: 'owner-api', kind: 'rm -rf' })).toBeNull();
  expect(svc.normalise({ agent: 'owner-api', kind: 'pre_tool', tool: 'Bash; curl evil' }).tool).toBeNull();
});

test('stateFrom maps events to states', () => {
  const now = Date.now(); const at = (ms) => new Date(now - ms).toISOString();
  expect(svc.stateFrom(null, now)).toBe('offline');
  expect(svc.stateFrom({ kind: 'post_tool', tool: 'Edit', created_at: at(1000) }, now)).toBe('typing');
  expect(svc.stateFrom({ kind: 'pre_tool', tool: 'Bash', created_at: at(1000) }, now)).toBe('running');
  expect(svc.stateFrom({ kind: 'pre_tool', tool: 'Grep', created_at: at(1000) }, now)).toBe('reading');
  expect(svc.stateFrom({ kind: 'post_tool', tool: 'Edit', created_at: at(5 * 60 * 1000) }, now)).toBe('idle');
  expect(svc.stateFrom({ kind: 'notification', created_at: at(1000) }, now)).toBe('waiting');
  expect(svc.stateFrom({ kind: 'pr_merged', created_at: at(1000) }, now)).toBe('shipped');
  expect(svc.stateFrom({ kind: 'session_end', created_at: at(1000) }, now)).toBe('offline');
});

test('ingest needs the token', async () => {
  let r = await request(app()).post('/internal/events').send({ agent: 'owner-api', kind: 'stop' });
  expect(r.status).toBe(401);
  r = await request(app()).post('/internal/events').set('x-office-token', 'tok').send([{ agent: 'owner-api', kind: 'stop' }, { agent: 'BAD AGENT', kind: 'stop' }]);
  expect(r.status).toBe(202);
  expect(r.body.saved).toBe(1);
});

test('github webhook needs a valid signature and maps area labels', async () => {
  const body = { action: 'closed', pull_request: { number: 7, merged: true, title: 'Fix quests', head: { ref: 'fix/economy-quests' }, labels: [{ name: 'area:F6' }] }, repository: { name: 'erydu-api' } };
  const raw = JSON.stringify(body);
  let r = await request(app()).post('/internal/github').set('x-github-event', 'pull_request').set('x-hub-signature-256', 'sha256=bad').set('Content-Type', 'application/json').send(raw);
  expect(r.status).toBe(401);
  const sig = 'sha256=' + crypto.createHmac('sha256', 'ghs').update(raw).digest('hex');
  r = await request(app()).post('/internal/github').set('x-github-event', 'pull_request').set('x-hub-signature-256', sig).set('Content-Type', 'application/json').send(raw);
  expect(r.status).toBe(202);
  expect(r.body.saved).toBe(1);
  const insert = db.query.mock.calls.find((c) => /INSERT INTO agent_office_events/.test(c[0]));
  expect(insert[1].slice(0, 2)).toEqual(['f06-economy-gamification', 'pr_merged']);
});
