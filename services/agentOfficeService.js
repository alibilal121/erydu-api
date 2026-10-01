/**
 * Agent Office (docs/agents/AGENT-OFFICE.md).
 * Stores metadata-only events from Claude Code hooks and GitHub webhooks,
 * derives each agent's current state, and pushes live events to admins.
 */
const db = require('../config/database');
const path = require('path');

const ROSTER = require(path.join(__dirname, '..', 'config', 'agent-office-roster.json'));

// Hook event kinds (lower-case) + GitHub-derived kinds.
const KINDS = new Set([
  'session_start', 'session_end', 'pre_tool', 'post_tool', 'notification', 'stop',
  'subagent_start', 'subagent_stop', 'blocked',
  'pr_opened', 'pr_merged', 'pr_closed', 'issue_opened', 'issue_closed',
  'review_posted', 'comment_posted', 'issue_labeled',
  'commit_pushed', 'branch_created',
]);
// What counts as one "task" against an agent's daily budget of 5.
const TASK_KINDS = ['pr_opened', 'review_posted', 'issue_opened', 'issue_labeled'];
const RECENT_MS = 15 * 60 * 1000;
const STEPS = ['account', 'invited', 'connector', 'identity', 'prompted', 'scheduled', 'verified'];
const REPO_NAMES = ['erydu-api', 'daybook-web', 'daybook-admin', 'daybook-app'];
const SIZES = [1, 2, 3, 5, 8];
const TASK_STATUSES = ['draft', 'issue_created', 'done', 'cancelled'];
const POINTS_BY_CLASS = { A: 6, B: 8, C: 10 };
const READ_TOOLS = new Set(['Read', 'Grep', 'Glob', 'LS', 'NotebookRead', 'WebFetch', 'WebSearch']);
const EDIT_TOOLS = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit']);
const IDLE_MS = 2 * 60 * 1000;

const clip = (v, n) => (v == null ? null : String(v).slice(0, n));
// Only a file's base name ever leaves the machine.
const baseName = (v) => (v ? clip(String(v).split(/[\\/]/).pop(), 160) : null);

/** Validate + normalise one incoming event. Returns null if unusable. */
function normalise(e) {
  if (!e || typeof e !== 'object') return null;
  const agent = String(e.agent || '').trim().toLowerCase();
  const kind = String(e.kind || '').trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(agent) || !KINDS.has(kind)) return null;
  const pr = Number(e.pr_number);
  return {
    agent,
    kind,
    tool: e.tool && /^[A-Za-z0-9_:.-]{1,40}$/.test(e.tool) ? e.tool : null,
    target: baseName(e.target),
    repo: e.repo && /^[A-Za-z0-9_.-]{1,64}$/.test(e.repo) ? e.repo : null,
    branch: e.branch && /^[A-Za-z0-9_./-]{1,120}$/.test(e.branch) ? e.branch : null,
    pr_number: Number.isInteger(pr) && pr > 0 ? pr : null,
  };
}

async function record(e, io) {
  const [r] = await db.query(
    `INSERT INTO agent_office_events (agent, kind, tool, target, repo, branch, pr_number)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [e.agent, e.kind, e.tool, e.target, e.repo, e.branch, e.pr_number]
  );
  const event = { id: r.insertId, ...e, created_at: new Date().toISOString() };
  if (io) io.to('admin:agent-office').emit('agent-office:event', event);
  return event;
}

/** Current state of one agent from its latest event. */
function stateFrom(last, now = Date.now()) {
  if (!last) return 'offline';
  const age = now - new Date(last.created_at).getTime();
  switch (last.kind) {
    case 'session_end': return 'offline';
    case 'pr_merged': return age < 30 * 60 * 1000 ? 'shipped' : 'idle';
    case 'pr_opened': return 'review';
    case 'notification': return 'waiting';
    case 'blocked': return 'blocked';
    case 'subagent_start': return 'helper';
    case 'review_posted': case 'comment_posted': case 'issue_labeled': case 'issue_opened': case 'commit_pushed': case 'branch_created':
      return age < RECENT_MS ? 'typing' : (age > 8 * 60 * 60 * 1000 ? 'offline' : 'idle');
    default: break;
  }
  if (age > 8 * 60 * 60 * 1000) return 'offline';
  if (age > IDLE_MS || last.kind === 'stop' || last.kind === 'session_start') return 'idle';
  if (last.tool && EDIT_TOOLS.has(last.tool)) return 'typing';
  if (last.tool === 'Bash') return 'running';
  if (last.tool && READ_TOOLS.has(last.tool)) return 'reading';
  return 'idle';
}

const parse = (v, fallback) => { if (v == null) return fallback; try { return JSON.parse(v); } catch { return fallback; } };

async function registry() {
  try {
    const [rows] = await db.query(
      'SELECT agent, name, tier, class, room, emoji, color, repos, github_login, setup, paused, notes, sort FROM agent_office_registry ORDER BY sort'
    );
    if (!Array.isArray(rows)) return [];
    return rows.map((r) => ({
      agent: r.agent, title: r.name, tier: r.tier, klass: r.class, room: r.room, emoji: r.emoji, color: r.color,
      repos: parse(r.repos, []), github_login: r.github_login || null,
      setup: { ...Object.fromEntries(STEPS.map((k) => [k, false])), ...parse(r.setup, {}) },
      paused: !!r.paused, notes: r.notes || '', sort: r.sort,
    }));
  } catch (e) { if (e.code !== 'ER_NO_SUCH_TABLE') throw e; return []; }
}

async function agents() {
  const reg = await registry();
  if (reg.length) return reg;
  try {
    const [rows] = await db.query('SELECT agent, title, emoji, room, color, repo, sort FROM agent_office_agents ORDER BY sort');
    if (rows.length) return rows;
  } catch (e) { if (e.code !== 'ER_NO_SUCH_TABLE') throw e; }
  // Fallback to the roster file (e.g. before the migration's seed).
  let sort = 0;
  return [
    ...ROSTER.codebase_owners.map((a) => ({ agent: a.agent, title: a.title, emoji: a.emoji, room: a.room, color: '#2B6E63', repo: a.repo, sort: ++sort })),
    ...ROSTER.feature_agents.map((a) => ({ agent: a.agent, title: `${a.id} ${a.title}`, emoji: a.emoji, room: a.room, color: a.color, repo: null, sort: ++sort })),
  ];
}

async function state() {
  const list = await agents();
  const [last] = await db.query(
    `SELECT e.* FROM agent_office_events e
       JOIN (SELECT agent, MAX(id) AS id FROM agent_office_events GROUP BY agent) m ON m.id = e.id`
  );
  const lastBy = new Map(last.map((r) => [r.agent, r]));
  const [today] = await db.query(
    `SELECT agent, COUNT(*) AS events,
            SUM(kind = 'pr_merged') AS shipped, SUM(kind = 'pr_opened') AS prs
       FROM agent_office_events WHERE created_at >= CURDATE() GROUP BY agent`
  );
  const todayBy = new Map(today.map((r) => [r.agent, r]));
  const [taskRows] = await db.query(
    `SELECT agent, COUNT(*) AS n FROM agent_office_events
      WHERE created_at >= CURDATE() AND kind IN (${TASK_KINDS.map(() => '?').join(',')}) GROUP BY agent`, TASK_KINDS
  );
  const tasksBy = new Map((Array.isArray(taskRows) ? taskRows : []).map((r) => [r.agent, Number(r.n) || 0]));
  let health = [];
  try { [health] = await db.query('SELECT feature, red, orange, yellow, updated_at FROM agent_office_health'); }
  catch (e) { if (e.code !== 'ER_NO_SUCH_TABLE') throw e; }
  const featureOf = Object.fromEntries(ROSTER.feature_agents.map((a) => [a.agent, a.id]));
  const healthBy = new Map(health.map((h) => [h.feature, h]));
  const now = Date.now();
  return {
    agents: list.map((a) => {
      const l = lastBy.get(a.agent) || null;
      const t = todayBy.get(a.agent) || {};
      return {
        ...a,
        feature: featureOf[a.agent] || null,
        state: stateFrom(l, now),
        last_event: l,
        today: { events: Number(t.events) || 0, shipped: Number(t.shipped) || 0, prs: Number(t.prs) || 0 },
        budget: { tasks_used: tasksBy.get(a.agent) || 0, tasks_cap: 5, points_cap: POINTS_BY_CLASS[a.klass] || 8 },
        health: healthBy.get(featureOf[a.agent]) || null,
      };
    }),
    generated_at: new Date(now).toISOString(),
  };
}

async function events({ agent, since, limit }) {
  const where = [];
  const params = [];
  if (agent) { where.push('agent = ?'); params.push(String(agent).slice(0, 64)); }
  const s = since ? new Date(since) : new Date(Date.now() - 24 * 60 * 60 * 1000);
  where.push('created_at >= ?'); params.push(isNaN(s) ? new Date(Date.now() - 864e5) : s);
  params.push(Math.min(Math.max(parseInt(limit) || 500, 1), 2000));
  const [rows] = await db.query(
    `SELECT * FROM agent_office_events WHERE ${where.join(' AND ')} ORDER BY id DESC LIMIT ?`, params
  );
  return rows.reverse();
}

async function setHealth(rows) {
  for (const h of rows) {
    if (!/^F\d{1,2}$/.test(h.feature || '')) continue;
    await db.query(
      `INSERT INTO agent_office_health (feature, red, orange, yellow) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE red = VALUES(red), orange = VALUES(orange), yellow = VALUES(yellow)`,
      [h.feature, Number(h.red) || 0, Number(h.orange) || 0, Number(h.yellow) || 0]
    );
  }
}

// GitHub login (lower-case) -> agent id. Filled from the registry; refreshed at most once a minute.
let loginMap = new Map();
let registryIds = new Set();
let loginMapAt = 0;
// Generation counter: every refresh takes a ticket when it starts, and only applies its
// result if no newer refresh (or setLoginMap) has already applied. An older in-flight
// query can therefore never overwrite a newer forced refresh.
let loginMapGen = 0;
let loginMapApplied = 0;
const LOGIN_MAP_TTL_MS = 15 * 1000;
async function ensureLoginMap(force = false) {
  if (!force && Date.now() - loginMapAt < LOGIN_MAP_TTL_MS) return;
  loginMapAt = Date.now();
  const gen = ++loginMapGen;
  try {
    const [rows] = await db.query('SELECT agent, github_login FROM agent_office_registry');
    if (Array.isArray(rows) && gen > loginMapApplied) {
      loginMapApplied = gen;
      registryIds = new Set(rows.map((r) => r.agent));
      loginMap = new Map(rows.filter((r) => r.github_login).map((r) => [String(r.github_login).toLowerCase(), r.agent]));
    }
  } catch (e) { if (e.code !== 'ER_NO_SUCH_TABLE') console.error('[agent-office] login map:', e.message); }
}
const setLoginMap = (m) => { loginMap = new Map(m); registryIds = new Set(loginMap.values()); loginMapAt = Date.now(); loginMapApplied = ++loginMapGen; };

/** Label name -> the short token stored in `tool` so (issue, label) can be de-duplicated. */
const labelToken = (name) => String(name == null ? '' : name).toLowerCase().replace(/[^a-z0-9_:.-]+/g, '-').slice(0, 40) || 'label';

/**
 * True when this agent already has an issue_labeled event today for the same
 * repo + issue + label, so a re-applied label does not eat the daily task budget.
 */
async function labelAlreadyCounted(e) {
  if (!e || e.kind !== 'issue_labeled') return false;
  const [rows] = await db.query(
    `SELECT id FROM agent_office_events
      WHERE created_at >= CURDATE() AND kind = 'issue_labeled' AND agent = ? AND repo <=> ? AND pr_number <=> ? AND tool <=> ? LIMIT 1`,
    [e.agent, e.repo, e.pr_number, e.tool]
  );
  return Array.isArray(rows) && rows.length > 0;
}

/**
 * Map a GitHub webhook to an event. The agent is the registered account that did
 * it (sender login); for PR/issue events without a known sender it falls back to
 * the feature agent named by an area:F# label.
 */
// Agents work on branches named agent/<id>/<topic> (enforced by the agent-scope workflow), so the
// branch name identifies the agent even when a connector commits under another account.
const branchAgent = (ref) => {
  const m = /^(?:refs\/heads\/)?agent\/([a-z0-9-]{1,64})\//.exec(String(ref || ''));
  return m && (registryIds.has(m[1]) || ROSTER.feature_agents.some((a) => a.agent === m[1])) ? m[1] : null;
};

/** push / create(branch) events: commits and new branches show up in the Office. */
function fromGitRef(eventName, body) {
  const ref = String(eventName === 'push' ? body.ref || '' : (body.ref_type === 'branch' ? body.ref : '') || '');
  const branch = ref.replace(/^refs\/heads\//, '');
  if (!branch || ['main', 'master'].includes(branch)) return null;
  if (eventName === 'push' && (body.deleted || !(body.commits || []).length)) return null;
  const login = body.sender && body.sender.login ? String(body.sender.login).toLowerCase() : '';
  const agent = branchAgent(branch) || loginMap.get(login) || null;
  if (!agent) return null;
  const head = eventName === 'push' ? ((body.head_commit && body.head_commit.message) || '').split('\n')[0] : branch;
  return normalise({
    agent,
    kind: eventName === 'push' ? 'commit_pushed' : 'branch_created',
    repo: body.repository && body.repository.name,
    branch,
    target: clip(head, 160),
  });
}

function fromGithub(eventName, body) {
  if (eventName === 'push' || eventName === 'create') return fromGitRef(eventName, body || {});
  const item = body && (body.pull_request || body.issue);
  if (!item) return null;
  const login = body.sender && body.sender.login ? String(body.sender.login).toLowerCase() : '';
  const bySender = loginMap.get(login) || null;
  const labels = (item.labels || []).map((l) => l.name);
  const area = labels.map((n) => (/^area:(F\d{1,2})$/.exec(n) || [])[1]).find(Boolean);
  const fa = area && ROSTER.feature_agents.find((a) => a.id === area);
  // A PR/issue being closed or merged is credited to its AUTHOR when that is a registered
  // agent (a human clicking merge must not steal the credit); otherwise the sender / area label.
  const closing = (eventName === 'pull_request' || eventName === 'issues') && body.action === 'closed';
  const authorLogin = item.user && item.user.login ? String(item.user.login).toLowerCase() : '';
  const byAuthor = closing ? (loginMap.get(authorLogin) || null) : null;
  const agent = byAuthor || bySender || branchAgent(item.head && item.head.ref) || (fa && fa.agent);
  if (!agent) return null;
  let kind = null;
  if (eventName === 'pull_request') {
    if (body.action === 'opened' || body.action === 'reopened' || body.action === 'ready_for_review') kind = 'pr_opened';
    else if (body.action === 'closed') kind = item.merged ? 'pr_merged' : 'pr_closed';
  } else if (eventName === 'issues') {
    if (body.action === 'opened') kind = 'issue_opened';
    else if (body.action === 'labeled') kind = bySender ? 'issue_labeled' : 'issue_opened';
    else if (body.action === 'closed') kind = 'issue_closed';
  } else if (eventName === 'pull_request_review' && bySender && body.action === 'submitted') kind = 'review_posted';
  else if (eventName === 'issue_comment' && bySender && body.action === 'created') kind = 'comment_posted';
  if (!kind) return null;
  return normalise({
    agent,
    kind,
    repo: body.repository && body.repository.name,
    branch: item.head && item.head.ref,
    pr_number: item.number,
    target: clip(item.title, 160),
    tool: kind === 'issue_labeled' ? labelToken(body.label && body.label.name) : null,
  });
}

// ── Registry, tasks and settings (owner controls) ────────────────────────
// Single-line text by default; `multiline` keeps \n and \t (owner notes, task details).
const clean = (v, n, multiline = false) => String(v == null ? '' : v)
  .replace(multiline ? /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g : /[\u0000-\u001f]/g, ' ').trim().slice(0, n);
const isFlag = (v) => typeof v === 'boolean' || v === 0 || v === 1;

/** Validate a registry patch. Returns { value } or { error }. */
function validateRegistryPatch(p) {
  if (!p || typeof p !== 'object') return { error: 'body must be an object' };
  const value = {};
  if ('github_login' in p) {
    if (p.github_login === null || p.github_login === '') value.github_login = null;
    else if (typeof p.github_login === 'string' && /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/.test(p.github_login)) value.github_login = p.github_login.toLowerCase();
    else return { error: 'github_login is not a valid GitHub username' };
  }
  if ('setup' in p) {
    if (!p.setup || typeof p.setup !== 'object' || Array.isArray(p.setup)) return { error: 'setup must be an object' };
    value.setup = {};
    for (const k of STEPS) {
      if (!Object.prototype.hasOwnProperty.call(p.setup, k)) continue;
      if (!isFlag(p.setup[k])) return { error: `setup.${k} must be true or false` };
      value.setup[k] = !!p.setup[k];
    }
  }
  if ('paused' in p) {
    if (!isFlag(p.paused)) return { error: 'paused must be true or false' };
    value.paused = !!p.paused;
  }
  if ('notes' in p) {
    if (p.notes != null && typeof p.notes !== 'string') return { error: 'notes must be text' };
    value.notes = clean(p.notes, 1000, true);
  }
  if (!Object.keys(value).length) return { error: 'nothing to update' };
  return { value };
}

async function updateAgent(agent, patch) {
  const v = validateRegistryPatch(patch);
  if (v.error) return { error: v.error, status: 400 };
  const reg = await registry();
  const cur = reg.find((r) => r.agent === agent);
  if (!cur) return { error: 'unknown agent', status: 404 };
  if (v.value.github_login) {
    const taken = reg.find((r) => r.agent !== agent && r.github_login && r.github_login.toLowerCase() === v.value.github_login);
    if (taken) return { error: `github_login is already used by ${taken.agent}`, status: 409 };
  }
  const sets = []; const params = [];
  if ('github_login' in v.value) { sets.push('github_login = ?'); params.push(v.value.github_login); }
  if ('paused' in v.value) { sets.push('paused = ?'); params.push(v.value.paused ? 1 : 0); }
  if ('notes' in v.value) { sets.push('notes = ?'); params.push(v.value.notes); }
  const stepKeys = 'setup' in v.value ? Object.keys(v.value.setup) : [];
  if (stepKeys.length) {
    // Merge the ticks inside a transaction with the row locked, so two people ticking different
    // steps at the same moment cannot overwrite each other.
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      const [rows] = await conn.query('SELECT setup FROM agent_office_registry WHERE agent = ? FOR UPDATE', [agent]);
      const stored = parse(rows && rows[0] && rows[0].setup, {});
      const merged = { ...(stored && typeof stored === 'object' ? stored : {}), ...v.value.setup };
      await conn.query(`UPDATE agent_office_registry SET ${[...sets, 'setup = ?'].join(', ')} WHERE agent = ?`, [...params, JSON.stringify(merged), agent]);
      await conn.commit();
    } catch (e) {
      try { await conn.rollback(); } catch { /* connection already gone */ }
      throw e;
    } finally { conn.release(); }
  } else if (sets.length) {
    await db.query(`UPDATE agent_office_registry SET ${sets.join(', ')} WHERE agent = ?`, [...params, agent]);
  }
  await ensureLoginMap(true);
  return { ok: true };
}

/** Validate a new task. Returns { value } or { error }. */
function validateTask(t, knownAgents) {
  if (!t || typeof t !== 'object') return { error: 'body must be an object' };
  if (typeof t.agent !== 'string' || !/^[a-z0-9-]{1,64}$/.test(t.agent)) return { error: 'unknown agent' };
  const agent = t.agent;
  if (knownAgents && !knownAgents.includes(agent)) return { error: 'unknown agent' };
  if (!REPO_NAMES.includes(t.repo)) return { error: 'repo must be one of ' + REPO_NAMES.join(', ') };
  if (typeof t.title !== 'string') return { error: 'title must be text' };
  if (t.body != null && typeof t.body !== 'string') return { error: 'body must be text' };
  const title = clean(t.title, 200);
  if (title.length < 5) return { error: 'title must be at least 5 characters' };
  if (typeof t.size !== 'number' || !SIZES.includes(t.size)) return { error: 'size must be one of ' + SIZES.join(', ') };
  return { value: { agent, repo: t.repo, title, body: clean(t.body, 4000, true), size: t.size } };
}

async function listTasks({ agent, status } = {}) {
  const where = []; const params = [];
  if (agent) { where.push('agent = ?'); params.push(String(agent).slice(0, 64)); }
  if (status && TASK_STATUSES.includes(status)) { where.push('status = ?'); params.push(status); }
  try {
    const [rows] = await db.query(
      `SELECT id, agent, repo, title, body, size, status, issue_url, created_at, updated_at FROM agent_office_tasks
        ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY id DESC LIMIT 300`, params
    );
    return Array.isArray(rows) ? rows : [];
  } catch (e) { if (e.code !== 'ER_NO_SUCH_TABLE') throw e; return []; }
}

async function createTask(t, userId) {
  const known = (await registry()).map((r) => r.agent);
  const v = validateTask(t, known.length ? known : null);
  if (v.error) return { error: v.error, status: 400 };
  const [r] = await db.query(
    'INSERT INTO agent_office_tasks (agent, repo, title, body, size, created_by) VALUES (?, ?, ?, ?, ?, ?)',
    [v.value.agent, v.value.repo, v.value.title, v.value.body, v.value.size, userId || null]
  );
  return { id: r.insertId, ...v.value, status: 'draft' };
}

async function updateTask(id, patch) {
  if (!/^\d{1,10}$/.test(String(id))) return { error: 'bad task id', status: 400 };
  const sets = []; const params = [];
  if (patch && 'status' in patch) {
    if (!TASK_STATUSES.includes(patch.status)) return { error: 'bad status', status: 400 };
    sets.push('status = ?'); params.push(patch.status);
  }
  if (patch && 'issue_url' in patch) {
    if (patch.issue_url != null && typeof patch.issue_url !== 'string') return { error: 'issue_url must be text', status: 400 };
    const u = String(patch.issue_url || '');
    if (u.length > 300) return { error: 'issue_url is too long', status: 400 };
    if (u && !/^https:\/\/github\.com\/alibilal121\/[A-Za-z0-9._-]+\/(issues|pull)\/\d+$/.test(u)) return { error: 'issue_url must be a github.com/alibilal121 issue or PR link', status: 400 };
    sets.push('issue_url = ?'); params.push(u || null);
  }
  if (!sets.length) return { error: 'nothing to update', status: 400 };
  const [r] = await db.query(`UPDATE agent_office_tasks SET ${sets.join(', ')} WHERE id = ?`, [...params, Number(id)]);
  if (r && r.affectedRows === 0) return { error: 'task not found', status: 404 };
  return { ok: true };
}

async function getSettings() {
  try {
    const [rows] = await db.query('SELECT k, v FROM agent_office_settings');
    return Object.fromEntries((Array.isArray(rows) ? rows : []).map((r) => [r.k, r.v]));
  } catch (e) { if (e.code !== 'ER_NO_SUCH_TABLE') throw e; return {}; }
}
async function setFreeze(on) {
  await db.query(
    "INSERT INTO agent_office_settings (k, v) VALUES ('freeze', ?) ON DUPLICATE KEY UPDATE v = VALUES(v)", [on ? '1' : '0']
  );
}

async function purgeOld() {
  try { await db.query('DELETE FROM agent_office_events WHERE created_at < NOW() - INTERVAL 30 DAY'); }
  catch (e) { if (e.code !== 'ER_NO_SUCH_TABLE') console.error('[agent-office] purge:', e.message); }
}

module.exports = {
  normalise, record, state, stateFrom, events, setHealth, fromGithub, purgeOld, ROSTER,
  registry, updateAgent, validateRegistryPatch, validateTask, listTasks, createTask, updateTask,
  getSettings, setFreeze, ensureLoginMap, setLoginMap, labelAlreadyCounted, STEPS, TASK_KINDS,
};
