jest.mock('../config/database', () => ({ query: jest.fn(), getConnection: jest.fn() }));
jest.mock('../middleware/auth', () => (req, res, next) => { req.user = { userId: 9, role: 'admin' }; next(); });
jest.mock('../middleware/adminOnly', () => (req, res, next) => next());
const express = require('express');
const request = require('supertest');
const db = require('../config/database');
const svc = require('../services/agentOfficeService');

function app() {
  const a = express();
  a.use(express.json());
  a.use('/admin', require('../routes/agentOfficeRoutes').admin);
  return a;
}
const REG_ROW = { agent: 'review-qa', name: 'Review / QA', tier: 'governance', class: 'C', room: 'Command Center', emoji: '🔎', color: '#2f6f5e',
  repos: '["daybook-web"]', github_login: 'daybook-review-bot', setup: '{"account":true}', paused: 0, notes: null, sort: 2 };
beforeEach(() => { jest.resetAllMocks(); svc.setLoginMap([]); });

test('registry patch validation', () => {
  expect(svc.validateRegistryPatch({ github_login: 'good-name1' }).value).toEqual({ github_login: 'good-name1' });
  expect(svc.validateRegistryPatch({ github_login: '-bad' }).error).toBeTruthy();
  expect(svc.validateRegistryPatch({ github_login: 'has space' }).error).toBeTruthy();
  expect(svc.validateRegistryPatch({ github_login: 'a'.repeat(40) }).error).toBeTruthy();
  expect(svc.validateRegistryPatch({ setup: { account: 1, evil: true, verified: 0 } }).value.setup).toEqual({ account: true, verified: false });
  expect(svc.validateRegistryPatch({ notes: 'x'.repeat(5000) }).value.notes.length).toBe(1000);
  expect(svc.validateRegistryPatch({}).error).toBeTruthy();
  expect(svc.validateRegistryPatch(null).error).toBeTruthy();
});

test('task validation', () => {
  const ok = { agent: 'owner-web', repo: 'daybook-web', title: 'Add a dark mode toggle', size: 3 };
  expect(svc.validateTask(ok, ['owner-web']).value).toMatchObject({ agent: 'owner-web', size: 3, body: '' });
  expect(svc.validateTask({ ...ok, repo: 'other/repo' }, null).error).toMatch(/repo/);
  expect(svc.validateTask({ ...ok, size: 4 }, null).error).toMatch(/size/);
  expect(svc.validateTask({ ...ok, title: 'hi' }, null).error).toMatch(/title/);
  expect(svc.validateTask(ok, ['someone-else']).error).toMatch(/agent/);
});

test('webhook maps registered accounts to agents, and ignores strangers', () => {
  svc.setLoginMap([['daybook-review-bot', 'review-qa'], ['supervisor-63', 'supervisor']]);
  const review = svc.fromGithub('pull_request_review', { action: 'submitted', sender: { login: 'Daybook-Review-Bot' }, pull_request: { number: 12, title: 'X', labels: [] }, repository: { name: 'daybook-web' } });
  expect(review).toMatchObject({ agent: 'review-qa', kind: 'review_posted', pr_number: 12 });
  const comment = svc.fromGithub('issue_comment', { action: 'created', sender: { login: 'supervisor-63' }, issue: { number: 3, title: 'T', labels: [] }, repository: { name: 'daybook-web' } });
  expect(comment).toMatchObject({ agent: 'supervisor', kind: 'comment_posted' });
  const labeled = svc.fromGithub('issues', { action: 'labeled', sender: { login: 'supervisor-63' }, issue: { number: 14, title: 'T', labels: [{ name: 'size:2' }] }, repository: { name: 'daybook-web' } });
  expect(labeled.kind).toBe('issue_labeled');
  // a human commenting is not an agent action
  expect(svc.fromGithub('issue_comment', { action: 'created', sender: { login: 'alibilal121' }, issue: { number: 3, title: 'T', labels: [] }, repository: { name: 'daybook-web' } })).toBeNull();
});

test('recent agent activity shows as working, then idle', () => {
  const now = Date.now();
  expect(svc.stateFrom({ kind: 'review_posted', created_at: new Date(now - 60 * 1000).toISOString() }, now)).toBe('typing');
  expect(svc.stateFrom({ kind: 'review_posted', created_at: new Date(now - 60 * 60 * 1000).toISOString() }, now)).toBe('idle');
});

test('GET /registry parses rows', async () => {
  db.query.mockResolvedValueOnce([[REG_ROW]]);
  const r = await request(app()).get('/admin/registry');
  expect(r.status).toBe(200);
  expect(r.body.agents[0]).toMatchObject({ agent: 'review-qa', klass: 'C', repos: ['daybook-web'], paused: false });
  expect(r.body.agents[0].setup.account).toBe(true);
  expect(r.body.agents[0].setup.verified).toBe(false);
});

test('PATCH /registry rejects bad input and saves good input', async () => {
  let r = await request(app()).patch('/admin/registry/review-qa').send({ github_login: 'no spaces' });
  expect(r.status).toBe(400);
  db.query.mockResolvedValueOnce([[REG_ROW]]).mockResolvedValue([{ affectedRows: 1 }]);
  const conn = { beginTransaction: jest.fn(), commit: jest.fn(), rollback: jest.fn(), release: jest.fn(), query: jest.fn() };
  conn.query.mockResolvedValueOnce([[{ setup: '{"account":true}' }]]).mockResolvedValue([{ affectedRows: 1 }]);
  db.getConnection.mockResolvedValue(conn);
  r = await request(app()).patch('/admin/registry/review-qa').send({ setup: { scheduled: true } });
  expect(r.status).toBe(200);
  const upd = conn.query.mock.calls.find((c) => /UPDATE agent_office_registry/.test(c[0]));
  expect(JSON.parse(upd[1][0])).toMatchObject({ account: true, scheduled: true });
  expect(conn.commit).toHaveBeenCalled();
  expect(conn.release).toHaveBeenCalled();
  db.query.mockReset(); db.query.mockResolvedValueOnce([[]]);
  r = await request(app()).patch('/admin/registry/nobody').send({ paused: true });
  expect(r.status).toBe(404);
});

test('POST /tasks validates and stores', async () => {
  db.query.mockResolvedValueOnce([[REG_ROW]]);
  let r = await request(app()).post('/admin/tasks').send({ agent: 'review-qa', repo: 'daybook-web', title: 'Do a thing', size: 9 });
  expect(r.status).toBe(400);
  db.query.mockResolvedValueOnce([[REG_ROW]]).mockResolvedValueOnce([{ insertId: 5 }]);
  r = await request(app()).post('/admin/tasks').send({ agent: 'review-qa', repo: 'daybook-web', title: 'Review the open PRs', size: 2 });
  expect(r.status).toBe(201);
  expect(r.body).toMatchObject({ id: 5, agent: 'review-qa', status: 'draft' });
});

test('PATCH /tasks only accepts real GitHub links', async () => {
  let r = await request(app()).patch('/admin/tasks/5').send({ issue_url: 'https://evil.example/x' });
  expect(r.status).toBe(400);
  db.query.mockResolvedValue([{ affectedRows: 1 }]);
  r = await request(app()).patch('/admin/tasks/5').send({ status: 'issue_created', issue_url: 'https://github.com/alibilal121/daybook-web/issues/20' });
  expect(r.status).toBe(200);
});

test('state() carries the daily budget', async () => {
  db.query
    .mockResolvedValueOnce([[REG_ROW]])                                   // registry
    .mockResolvedValueOnce([[]])                                          // last events
    .mockResolvedValueOnce([[]])                                          // today counts
    .mockResolvedValueOnce([[{ agent: 'review-qa', n: 3 }]])              // task counts
    .mockResolvedValueOnce([[]]);                                         // health
  const s = await svc.state();
  expect(s.agents[0]).toMatchObject({ agent: 'review-qa', klass: 'C', budget: { tasks_used: 3, tasks_cap: 5, points_cap: 10 } });
});
