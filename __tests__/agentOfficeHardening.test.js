jest.mock('../config/database', () => ({ query: jest.fn(), getConnection: jest.fn() }));
const db = require('../config/database');
const svc = require('../services/agentOfficeService');

const row = (agent, login, setup = '{}') => ({ agent, name: agent, tier: 'feature', class: 'B', room: 'R', emoji: 'x', color: '#000', repos: '[]', github_login: login, setup, paused: 0, notes: null, sort: 1 });
const conn = () => {
  const c = { beginTransaction: jest.fn(), commit: jest.fn(), rollback: jest.fn(), release: jest.fn(), query: jest.fn() };
  db.getConnection.mockResolvedValue(c);
  return c;
};
beforeEach(() => { jest.resetAllMocks(); svc.setLoginMap([]); });

describe('registry patch is strict', () => {
  test('paused and setup ticks must be real booleans (or 0/1)', () => {
    expect(svc.validateRegistryPatch({ paused: 'false' }).error).toMatch(/paused/);
    expect(svc.validateRegistryPatch({ paused: 'true' }).error).toBeTruthy();
    expect(svc.validateRegistryPatch({ setup: { account: '0' } }).error).toMatch(/account/);
    expect(svc.validateRegistryPatch({ setup: [] }).error).toBeTruthy();
    expect(svc.validateRegistryPatch({ paused: 1 }).value).toEqual({ paused: true });
    expect(svc.validateRegistryPatch({ setup: { account: false } }).value.setup).toEqual({ account: false });
  });
  test('login is a string, stored lower-case', () => {
    expect(svc.validateRegistryPatch({ github_login: ['a'] }).error).toBeTruthy();
    expect(svc.validateRegistryPatch({ github_login: { toString: () => 'abc' } }).error).toBeTruthy();
    expect(svc.validateRegistryPatch({ github_login: 'Daybook-Bot' }).value.github_login).toBe('daybook-bot');
  });
  test('notes keep line breaks, other control characters go', () => {
    expect(svc.validateRegistryPatch({ notes: 'a\nb\tc\u0007d' }).value.notes).toBe('a\nb\tc d');
    expect(svc.validateRegistryPatch({ notes: { x: 1 } }).error).toBeTruthy();
  });
});

describe('task validation is strict', () => {
  const ok = { agent: 'owner-web', repo: 'daybook-web', title: 'Add a dark mode toggle', size: 3 };
  test('types', () => {
    expect(svc.validateTask({ ...ok, title: {} }, null).error).toBeTruthy();
    expect(svc.validateTask({ ...ok, title: ['long title here'] }, null).error).toBeTruthy();
    expect(svc.validateTask({ ...ok, size: [3] }, null).error).toMatch(/size/);
    expect(svc.validateTask({ ...ok, size: true }, null).error).toMatch(/size/);
    expect(svc.validateTask({ ...ok, size: '3' }, null).error).toMatch(/size/);
    expect(svc.validateTask({ ...ok, body: { a: 1 } }, null).error).toBeTruthy();
  });
  test('agent id shape is checked even when the registry is empty', () => {
    expect(svc.validateTask({ ...ok, agent: 'A'.repeat(80) }, null).error).toMatch(/agent/);
    expect(svc.validateTask({ ...ok, agent: 'x; DROP' }, null).error).toMatch(/agent/);
    expect(svc.validateTask({ ...ok, agent: 5 }, null).error).toMatch(/agent/);
    expect(svc.validateTask(ok, null).value.agent).toBe('owner-web');
  });
  test('details keep line breaks; the title is one line', () => {
    const v = svc.validateTask({ ...ok, title: 'Line one\nline two', body: 'a\nb' }, null).value;
    expect(v.body).toBe('a\nb');
    expect(v.title).toBe('Line one line two');
  });
  test('task id and issue link limits', async () => {
    expect((await svc.updateTask('abc', { status: 'done' })).status).toBe(400);
    expect((await svc.updateTask('1; DROP', { status: 'done' })).status).toBe(400);
    expect((await svc.updateTask(5, { issue_url: { a: 1 } })).status).toBe(400);
    const long = 'https://github.com/alibilal121/daybook-web/issues/' + '1'.repeat(300);
    expect((await svc.updateTask(5, { issue_url: long })).status).toBe(400);
    expect(db.query).not.toHaveBeenCalled();
  });
});

describe('updateAgent', () => {
  test('setup ticks are merged under a row lock inside a transaction', async () => {
    db.query.mockResolvedValueOnce([[row('a-one', null)]]).mockResolvedValue([{}]);
    const c = conn();
    c.query.mockResolvedValueOnce([[{ setup: '{"account":true,"invited":true}' }]]).mockResolvedValue([{}]);
    const r = await svc.updateAgent('a-one', { setup: { connector: true }, paused: true });
    expect(r).toEqual({ ok: true });
    expect(c.query.mock.calls[0][0]).toMatch(/FOR UPDATE/);
    const upd = c.query.mock.calls[1];
    expect(upd[0]).toMatch(/paused = \?/);
    expect(JSON.parse(upd[1][upd[1].length - 2])).toEqual({ account: true, invited: true, connector: true });
    expect(c.commit).toHaveBeenCalled();
    expect(c.release).toHaveBeenCalled();
  });
  test('a failed write rolls back and releases the connection', async () => {
    db.query.mockResolvedValueOnce([[row('a-one', null)]]);
    const c = conn();
    c.query.mockResolvedValueOnce([[{ setup: '{}' }]]).mockRejectedValueOnce(new Error('boom'));
    await expect(svc.updateAgent('a-one', { setup: { account: true } })).rejects.toThrow('boom');
    expect(c.rollback).toHaveBeenCalled();
    expect(c.commit).not.toHaveBeenCalled();
    expect(c.release).toHaveBeenCalled();
  });
  test('no setup keys means no transaction and no setup write', async () => {
    db.query.mockResolvedValueOnce([[row('a-one', null)]]).mockResolvedValue([{}]);
    await svc.updateAgent('a-one', { paused: true, setup: {} });
    expect(db.getConnection).not.toHaveBeenCalled();
    const upd = db.query.mock.calls.find((c) => /UPDATE agent_office_registry/.test(c[0]));
    expect(upd[0]).not.toMatch(/setup/);
  });
  test('the same login cannot go to two agents (case-insensitive)', async () => {
    db.query.mockResolvedValueOnce([[row('a-one', null), row('a-two', 'Taken-Bot')]]);
    const r = await svc.updateAgent('a-one', { github_login: 'taken-bot' });
    expect(r.status).toBe(409);
    expect(r.error).toMatch(/a-two/);
    expect(db.query).toHaveBeenCalledTimes(1);
  });
  test('an agent can keep its own login', async () => {
    db.query.mockResolvedValueOnce([[row('a-one', 'Mine')]]).mockResolvedValue([{}]);
    expect((await svc.updateAgent('a-one', { github_login: 'mine' })).ok).toBe(true);
  });
});
