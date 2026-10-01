jest.mock('../config/database', () => ({ query: jest.fn(), getConnection: jest.fn() }));
process.env.OFFICE_GITHUB_SECRET = 'whsec';
const crypto = require('crypto');
const express = require('express');
const request = require('supertest');
const db = require('../config/database');
const svc = require('../services/agentOfficeService');

function app() {
  const a = express();
  a.use(express.json({ verify: (req, res, buf) => { req.rawBody = buf; } }));
  a.use('/internal', require('../routes/agentOfficeRoutes').internal);
  return a;
}
const post = (a, event, body, delivery) => {
  const raw = JSON.stringify(body);
  const sig = 'sha256=' + crypto.createHmac('sha256', 'whsec').update(raw).digest('hex');
  let r = request(a).post('/internal/github').set('content-type', 'application/json').set('x-github-event', event).set('x-hub-signature-256', sig);
  if (delivery) r = r.set('x-github-delivery', delivery);
  return r.send(raw);
};
const pr = (over = {}) => ({
  action: 'closed', sender: { login: 'alibilal121' }, repository: { name: 'daybook-web' },
  pull_request: { number: 7, title: 'Add thing', merged: true, user: { login: 'builder-bot' }, head: { ref: 'agent/owner-web/x' }, labels: [] }, ...over,
});
beforeEach(() => { jest.resetAllMocks(); svc.setLoginMap([['builder-bot', 'owner-web'], ['review-bot', 'review-qa']]); db.query.mockResolvedValue([[]]); });

describe('attribution', () => {
  test('a human merging a registered agent PR credits the PR author', () => {
    const e = svc.fromGithub('pull_request', pr());
    expect(e).toMatchObject({ agent: 'owner-web', kind: 'pr_merged', pr_number: 7 });
  });
  test('a registered bot merging someone else\'s PR does not steal the credit', () => {
    const e = svc.fromGithub('pull_request', pr({ sender: { login: 'review-bot' } }));
    expect(e.agent).toBe('owner-web');
  });
  test('opening still credits the sender', () => {
    const e = svc.fromGithub('pull_request', pr({ action: 'opened', sender: { login: 'review-bot' } }));
    expect(e).toMatchObject({ agent: 'review-qa', kind: 'pr_opened' });
  });
  test('closing an issue credits its author when registered', () => {
    const e = svc.fromGithub('issues', { action: 'closed', sender: { login: 'alibilal121' }, repository: { name: 'erydu-api' }, issue: { number: 3, title: 't', user: { login: 'builder-bot' }, labels: [] } });
    expect(e).toMatchObject({ agent: 'owner-web', kind: 'issue_closed' });
  });
  test('unknown author and sender with no area label is ignored', () => {
    expect(svc.fromGithub('pull_request', pr({ pull_request: { number: 1, title: 'x', merged: true, user: { login: 'stranger' }, labels: [] } }))).toBeNull();
  });
  test('label events carry the label so they can be de-duplicated', () => {
    const e = svc.fromGithub('issues', { action: 'labeled', label: { name: 'size:3' }, sender: { login: 'review-bot' }, repository: { name: 'erydu-api' }, issue: { number: 3, title: 't', user: { login: 'x' }, labels: [] } });
    expect(e).toMatchObject({ agent: 'review-qa', kind: 'issue_labeled', tool: 'size:3' });
  });
});

describe('login map refresh', () => {
  test('an older in-flight refresh never overwrites a newer one', async () => {
    let releaseOld;
    db.query.mockImplementationOnce(() => new Promise((res) => { releaseOld = () => res([[{ agent: 'old-agent', github_login: 'Old-Login' }]]); }));
    const old = svc.ensureLoginMap(true);
    db.query.mockResolvedValueOnce([[{ agent: 'new-agent', github_login: 'New-Login' }]]);
    await svc.ensureLoginMap(true);
    releaseOld();
    await old;
    expect(svc.fromGithub('pull_request', pr({ action: 'opened', sender: { login: 'new-login' } })).agent).toBe('new-agent');
    expect(svc.fromGithub('pull_request', pr({ action: 'opened', sender: { login: 'old-login' }, pull_request: { number: 1, title: 'x', user: { login: 'zz' }, labels: [] } }))).toBeNull();
  });
});

describe('webhook route', () => {
  test('a repeated delivery id is acknowledged once and recorded once', async () => {
    db.query.mockResolvedValue([[]]);
    const a = app();
    const body = pr({ action: 'opened', sender: { login: 'builder-bot' } });
    const first = await post(a, 'pull_request', body, 'delivery-1');
    expect(first.status).toBe(202);
    expect(first.body.saved).toBe(1);
    const inserts = () => db.query.mock.calls.filter((c) => /INSERT INTO agent_office_events/.test(c[0])).length;
    expect(inserts()).toBe(1);
    const second = await post(a, 'pull_request', body, 'delivery-1');
    expect(second.status).toBe(200);
    expect(second.body.duplicate).toBe(true);
    expect(inserts()).toBe(1);
  });
  test('a failed delivery can be retried with the same id', async () => {
    const a = app();
    const body = pr({ action: 'opened', sender: { login: 'builder-bot' } });
    db.query.mockRejectedValueOnce(new Error('db down'));
    const bad = await post(a, 'pull_request', body, 'delivery-2');
    expect(bad.status).toBe(500);
    db.query.mockResolvedValue([[]]);
    const retry = await post(a, 'pull_request', body, 'delivery-2');
    expect(retry.status).toBe(202);
  });
  test('the same label on the same issue is counted once a day', async () => {
    const a = app();
    const body = { action: 'labeled', label: { name: 'size:3' }, sender: { login: 'review-bot' }, repository: { name: 'erydu-api' }, issue: { number: 3, title: 't', user: { login: 'x' }, labels: [] } };
    db.query.mockImplementation(async (sql) => (/SELECT id FROM agent_office_events/.test(sql) ? [[{ id: 1 }]] : [[]]));
    const r = await post(a, 'issues', body, 'delivery-3');
    expect(r.status).toBe(202);
    expect(r.body.saved).toBe(0);
    expect(db.query.mock.calls.some((c) => /INSERT INTO agent_office_events/.test(c[0]))).toBe(false);
  });
  test('a bad signature is rejected', async () => {
    const r = await request(app()).post('/internal/github').set('x-hub-signature-256', 'sha256=00').send({});
    expect(r.status).toBe(401);
  });
});

describe('push and branch events', () => {
  const push = (over = {}) => ({
    ref: 'refs/heads/agent/owner-web/fix-x', sender: { login: 'alibilal121' }, repository: { name: 'daybook-web' },
    commits: [{ id: 'a' }], head_commit: { message: 'Fix x\n\nAgent: owner-web' }, ...over,
  });
  test('a push to an agent branch is credited by branch name, even under another account', () => {
    expect(svc.fromGithub('push', push())).toMatchObject({ agent: 'owner-web', kind: 'commit_pushed', repo: 'daybook-web', target: 'Fix x' });
  });
  test('a push by a registered login on a non-agent branch is credited to that login', () => {
    expect(svc.fromGithub('push', push({ ref: 'refs/heads/docs/x', sender: { login: 'builder-bot' } }))).toMatchObject({ agent: 'owner-web', kind: 'commit_pushed' });
  });
  test('pushes to main, deletions, empty pushes and unknown pushers are ignored', () => {
    expect(svc.fromGithub('push', push({ ref: 'refs/heads/main' }))).toBeNull();
    expect(svc.fromGithub('push', push({ deleted: true }))).toBeNull();
    expect(svc.fromGithub('push', push({ commits: [] }))).toBeNull();
    expect(svc.fromGithub('push', push({ ref: 'refs/heads/docs/x' }))).toBeNull();
  });
  test('creating an agent branch is recorded; tags are not', () => {
    const c = { ref: 'agent/review-qa/t', ref_type: 'branch', sender: { login: 'alibilal121' }, repository: { name: 'erydu-api' } };
    expect(svc.fromGithub('create', c)).toMatchObject({ agent: 'review-qa', kind: 'branch_created' });
    expect(svc.fromGithub('create', { ...c, ref_type: 'tag' })).toBeNull();
  });
  test('a PR opened from an agent branch by a connector account is still credited to the agent', () => {
    const e = svc.fromGithub('pull_request', pr({ action: 'opened', pull_request: { number: 9, title: 't', user: { login: 'alibilal121' }, head: { ref: 'agent/owner-web/y' }, labels: [] } }));
    expect(e).toMatchObject({ agent: 'owner-web', kind: 'pr_opened' });
  });
});
