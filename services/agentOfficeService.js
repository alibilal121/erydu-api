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
]);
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
    default: break;
  }
  if (age > 8 * 60 * 60 * 1000) return 'offline';
  if (age > IDLE_MS || last.kind === 'stop' || last.kind === 'session_start') return 'idle';
  if (last.tool && EDIT_TOOLS.has(last.tool)) return 'typing';
  if (last.tool === 'Bash') return 'running';
  if (last.tool && READ_TOOLS.has(last.tool)) return 'reading';
  return 'idle';
}

async function agents() {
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

/** Map a GitHub webhook to an event for the feature agent named by its area:F# label. */
function fromGithub(eventName, body) {
  const item = body && (body.pull_request || body.issue);
  if (!item) return null;
  const labels = (item.labels || []).map((l) => l.name);
  const area = labels.map((n) => (/^area:(F\d{1,2})$/.exec(n) || [])[1]).find(Boolean);
  const fa = area && ROSTER.feature_agents.find((a) => a.id === area);
  if (!fa) return null;
  let kind = null;
  if (eventName === 'pull_request') {
    if (body.action === 'opened' || body.action === 'reopened' || body.action === 'ready_for_review') kind = 'pr_opened';
    else if (body.action === 'closed') kind = item.merged ? 'pr_merged' : 'pr_closed';
  } else if (eventName === 'issues') {
    if (body.action === 'opened' || body.action === 'labeled') kind = 'issue_opened';
    else if (body.action === 'closed') kind = 'issue_closed';
  }
  if (!kind) return null;
  return normalise({
    agent: fa.agent,
    kind,
    repo: body.repository && body.repository.name,
    branch: item.head && item.head.ref,
    pr_number: item.number,
    target: clip(item.title, 160),
  });
}

async function purgeOld() {
  try { await db.query('DELETE FROM agent_office_events WHERE created_at < NOW() - INTERVAL 30 DAY'); }
  catch (e) { if (e.code !== 'ER_NO_SUCH_TABLE') console.error('[agent-office] purge:', e.message); }
}

module.exports = { normalise, record, state, stateFrom, events, setHealth, fromGithub, purgeOld, ROSTER };
