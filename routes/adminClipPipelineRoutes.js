const express = require('express');
const { spawn, execFile } = require('child_process');
const fs = require('fs');
const path = require('path');
const db = require('../config/database');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

const router = express.Router();
router.use(auth, admin);

const HOME = '/path/to/local/workspace';
const PATHS = new Map([
  ['youtube:candidates', `${HOME}/clip_candidates.txt`],
  ['youtube:verified', `${HOME}/clip_verified.txt`],
  ['archive:candidates', `${HOME}/clip_ia_candidates.txt`],
  ['archive:verified', `${HOME}/clip_ia_verified.txt`],
  ['youtube:log', `${HOME}/.clip_pipeline.log`],
  ['archive:log', `${HOME}/.clip_sources.log`],
  ['config', `${HOME}/clip_pipeline.conf`],
]);

const SCRIPTS = new Map([
  ['youtube', `${HOME}/clip_pipeline.sh`],
  ['archive', `${HOME}/clip_pipeline_sources.sh`],
]);

const ALLOWED = new Set([
  'youtube:discover', 'youtube:verify', 'youtube:add',
  'archive:discover', 'archive:verify', 'archive:add',
]);
const running = new Map();
const MAX_RUNTIME_MS = 30 * 60 * 1000;

async function readText(path) {
  return fs.promises.readFile(path, 'utf8');
}

function countLines(text) {
  const normalized = String(text).replace(/\r\n/g, '\n');
  return normalized.split('\n').filter((line) => line.trim() !== '').length;
}async function fileCount(key) {
  const path = PATHS.get(key);
  if (!path) throw new Error(`Unknown data path: ${key}`);
  try {
    return countLines(await readText(path));
  } catch (e) {
    if (e.code === 'ENOENT') return 0;
    throw e;
  }
}

const DEFAULT_CONFIG = {
  youtube: false,
  archive: false,
  media_cap_mb: 51200,
  max_video_mb: 500,
  host_reserve_mb: 5000,
};

async function readConfig() {
  const text = await readText(PATHS.get('config'));
  const config = { ...DEFAULT_CONFIG };
  for (const line of text.split(/\r?\n/)) {
    let m = line.match(/^\s*ENABLE_YOUTUBE\s*=\s*([01])\s*$/);
    if (m) config.youtube = m[1] === '1';
    m = line.match(/^\s*ENABLE_INTERNET_ARCHIVE\s*=\s*([01])\s*$/);
    if (m) config.archive = m[1] === '1';
    m = line.match(/^\s*MEDIA_CAP_MB\s*=\s*(\d+)\s*$/);
    if (m) config.media_cap_mb = Number(m[1]);
    m = line.match(/^\s*MAX_VIDEO_MB\s*=\s*(\d+)\s*$/);
    if (m) config.max_video_mb = Number(m[1]);
    m = line.match(/^\s*HOST_FREE_RESERVE_MB\s*=\s*(\d+)\s*$/);
    if (m) config.host_reserve_mb = Number(m[1]);
  }
  return config;
}

async function writeConfig(partial) {
  let text = await readText(PATHS.get('config'));
  const newline = text.includes('\r\n') ? '\r\n' : '\n';
  const hasTrailingNewline = /(?:\r\n|\n)$/.test(text);
  const lines = text.split(/\r?\n/);
  const seen = new Set();
  const replacements = {
    youtube: `ENABLE_YOUTUBE=${partial.youtube ? '1' : '0'}`,
    archive: `ENABLE_INTERNET_ARCHIVE=${partial.archive ? '1' : '0'}`,
    media_cap_mb: `MEDIA_CAP_MB=${partial.media_cap_mb}`,
    max_video_mb: `MAX_VIDEO_MB=${partial.max_video_mb}`,
    host_reserve_mb: `HOST_FREE_RESERVE_MB=${partial.host_reserve_mb}`,
  };
  const keys = [
    ['youtube', /^\s*ENABLE_YOUTUBE\s*=/, 'youtube'],
    ['archive', /^\s*ENABLE_INTERNET_ARCHIVE\s*=/, 'archive'],
    ['media_cap_mb', /^\s*MEDIA_CAP_MB\s*=/, 'media_cap_mb'],
    ['max_video_mb', /^\s*MAX_VIDEO_MB\s*=/, 'max_video_mb'],
    ['host_reserve_mb', /^\s*HOST_FREE_RESERVE_MB\s*=/, 'host_reserve_mb'],
  ];
  const out = lines.map((line) => {
    for (const [key, re, replacementKey] of keys) {
      if (re.test(line)) {
        seen.add(key);
        return Object.prototype.hasOwnProperty.call(partial, key) ? replacements[replacementKey] : line;
      }
    }
    return line;
  });
  const append = keys
    .filter(([key]) => Object.prototype.hasOwnProperty.call(partial, key) && !seen.has(key))
    .map(([, , replacementKey]) => replacements[replacementKey]);
  if (append.length) {
    const insertAt = out.length && out[out.length - 1] === '' ? out.length - 1 : out.length;
    out.splice(insertAt, 0, ...append);
  }
  let result = out.join(newline);
  if (!hasTrailingNewline) result = result.replace(new RegExp(`(${newline})$`), '');
  await fs.promises.writeFile(PATHS.get('config'), result, 'utf8');
  return readConfig();
}

async function execFileText(command, args) {
  return new Promise((resolve, reject) => {
    execFile(command, args, { maxBuffer: 1024 * 1024 }, (error, stdout, stderr) => {
      if (error) return reject(error);
      resolve({ stdout: String(stdout), stderr: String(stderr) });
    });
  });
}

const MEDIA_DIR = path.join(HOME, 'realtime.erydu.com/media/video');

async function storageSnapshot(config) {
  let used_kb = 0;
  let host_free_kb = 0;
  try {
    const result = await execFileText('/usr/bin/du', ['-sk', MEDIA_DIR]);
    used_kb = Number(String(result.stdout).trim().split(/\s+/)[0]) || 0;
  } catch (e) {}
  try {
    const result = await execFileText('/bin/df', ['--output=avail', '-k', '/']);
    host_free_kb = Number(String(result.stdout).trim().split(/\s+/).pop()) || 0;
  } catch (e) {}
  const [rows] = await db.query("SELECT COUNT(*) AS count FROM clip_videos WHERE source = 'upload'");
  const media_used_mb = Math.round((used_kb / 1024) * 10) / 10;
  const host_free_mb = Math.floor(host_free_kb / 1024);
  const media_cap_mb = Number(config.media_cap_mb);
  return {
    media_used_mb,
    media_cap_mb,
    media_free_mb: Math.max(0, Math.round((media_cap_mb - media_used_mb) * 10) / 10),
    max_video_mb: Number(config.max_video_mb),
    host_free_mb,
    host_reserve_mb: Number(config.host_reserve_mb),
    video_count: Number(rows[0]?.count || 0),
  };
}

async function orphanVideoFiles() {
  const [rows] = await db.query('SELECT media_url FROM clip_videos WHERE media_url IS NOT NULL');
  const referenced = new Set();
  for (const row of rows) {
    const value = String(row.media_url || '').split('?')[0];
    if (value.includes('/media/video/')) referenced.add(path.posix.basename(value));
  }
  let entries = [];
  try {
    entries = await fs.promises.readdir(MEDIA_DIR, { withFileTypes: true });
  } catch (e) {
    if (e.code === 'ENOENT') return [];
    throw e;
  }
  return entries
    .filter((entry) => entry.isFile() && /\.mp4$/i.test(entry.name) && !referenced.has(entry.name))
    .map((entry) => entry.name);
}
async function publishedCounts() {
  const [rows] = await db.query(
    "SELECT source, COUNT(*) AS count FROM clip_videos WHERE status = 'published' GROUP BY source"
  );
  const published = { youtube: 0, archive: 0 };
  for (const row of rows) {
    if (row.source === 'youtube') published.youtube = Number(row.count);
    if (row.source === 'upload') published.archive = Number(row.count);
  }
  return published;
}

function runningList() {
  return Array.from(running.values()).map(({ branch, phase, pid, started_at }) => ({
    branch, phase, pid, started_at,
  }));
}function appendLog(branch, line) {
  return fs.promises.appendFile(PATHS.get(`${branch}:log`), `[clip-pipeline-admin] ${line}\n`, 'utf8').catch(() => {});
}

function startRun(branch, phase) {
  const key = `${branch}:${phase}`;
  if (running.has(key)) return { conflict: true };

  const script = SCRIPTS.get(branch);
  const child = spawn('/bin/bash', [script, phase], {
    shell: false,
    stdio: 'ignore',
    env: process.env,
  });
  const started_at = new Date().toISOString();
  const timer = setTimeout(() => {
    const entry = running.get(key);
    if (!entry || entry.pid !== child.pid) return;
    appendLog(branch, `TIMEOUT: ${phase} exceeded 30 minutes; sending SIGTERM to PID ${child.pid}`);
    child.kill('SIGTERM');
  }, MAX_RUNTIME_MS);

  const entry = { branch, phase, pid: child.pid, started_at, child, timer };
  running.set(key, entry);

  const cleanup = () => {
    const current = running.get(key);
    if (current && current.pid === child.pid) {
      clearTimeout(current.timer);
      running.delete(key);
    }
  };
  child.once('error', (error) => {
    appendLog(branch, `PROCESS ERROR: ${phase}: ${error.message}`);
    cleanup();
  });
  child.once('exit', (code, signal) => {
    appendLog(branch, `PROCESS EXIT: ${phase}: code=${code ?? 'null'} signal=${signal ?? 'null'}`);
    cleanup();
  });

  return { conflict: false, pid: child.pid, started_at };
}router.get('/status', async (req, res) => {
  try {
    const [config, counts, published, run] = await Promise.all([
      readConfig(),
      Promise.all([
        fileCount('youtube:candidates'), fileCount('youtube:verified'),
        fileCount('archive:candidates'), fileCount('archive:verified'),
      ]),
      publishedCounts(),
      Promise.resolve(runningList()),
    ]);
    const storage = await storageSnapshot(config);

    res.json({
      config,
      storage,
      counts: {
        youtube: { candidates: counts[0], verified: counts[1], published: published.youtube },
        archive: { candidates: counts[2], verified: counts[3], published: published.archive },
      },
      running: run,
    });
  } catch (e) {
    console.error('[admin/clips/pipeline/status]', e);
    res.status(500).json({ error: 'Could not read pipeline status' });
  }
});

router.put('/config', async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    for (const key of ['youtube', 'archive']) {
      if (Object.prototype.hasOwnProperty.call(body, key) && typeof body[key] !== 'boolean') {
        return res.status(400).json({ error: key + ' must be boolean' });
      }
    }
    for (const key of ['media_cap_mb', 'max_video_mb', 'host_reserve_mb']) {
      if (Object.prototype.hasOwnProperty.call(body, key)
        && (!Number.isInteger(body[key]) || body[key] <= 0)) {
        return res.status(400).json({ error: key + ' must be a positive integer' });
      }
    }
    const allowedKeys = ['youtube', 'archive', 'media_cap_mb', 'max_video_mb', 'host_reserve_mb'];
    if (!allowedKeys.some((key) => Object.prototype.hasOwnProperty.call(body, key))) {
      return res.status(400).json({ error: 'at least one config key is required' });
    }
    res.json(await writeConfig(body));
  } catch (e) {
    console.error('[admin/clips/pipeline/config]', e);
    res.status(500).json({ error: 'Could not update pipeline config' });
  }
});

router.post('/prune', async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const dryRun = body.dry_run !== false;
    if (body.keep_videos !== undefined && typeof body.keep_videos !== 'boolean') {
      return res.status(400).json({ error: 'keep_videos must be boolean' });
    }
    const files = await orphanVideoFiles();
    if (!dryRun) {
      for (const name of files) {
        await fs.promises.unlink(path.join(MEDIA_DIR, path.basename(name)));
      }
    }
    return res.json({ dry_run: dryRun, files, count: files.length });
  } catch (e) {
    console.error('[admin/clips/pipeline/prune]', e);
    return res.status(500).json({ error: 'Could not prune orphan videos' });
  }
});
router.post('/run', (req, res) => {
  const branch = req.body?.branch;
  const phase = req.body?.phase;
  const key = `${branch}:${phase}`;
  if (!ALLOWED.has(key)) {
    return res.status(400).json({ error: 'invalid branch/phase' });
  }

  const result = startRun(branch, phase);
  if (result.conflict) {
    return res.status(409).json({ error: 'already running' });
  }
  return res.status(200).json({
    pid: result.pid,
    started_at: result.started_at,
  });
});

router.post('/stop', (req, res) => {
  const key = `${req.body?.branch}:${req.body?.phase}`;
  const entry = running.get(key);
  if (!entry) return res.status(404).json({ error: 'not running' });

  try {
    const stopped = entry.child.kill('SIGTERM');
    if (!stopped) {
      clearTimeout(entry.timer);
      running.delete(key);
      return res.status(404).json({ error: 'not running' });
    }
    return res.json({ stopped: true });
  } catch (e) {
    if (e.code === 'ESRCH') {
      clearTimeout(entry.timer);
      running.delete(key);
      return res.status(404).json({ error: 'not running' });
    }
    console.error('[admin/clips/pipeline/stop]', e);
    return res.status(500).json({ error: 'Could not stop process' });
  }
});router.get('/logs', async (req, res) => {
  try {
    const branch = req.query?.branch;
    if (!['youtube', 'archive'].includes(branch)) {
      return res.status(400).json({ error: 'branch must be youtube or archive' });
    }
    const requested = req.query?.lines === undefined ? 200 : Number(req.query.lines);
    if (!Number.isInteger(requested) || requested <= 0) {
      return res.status(400).json({ error: 'lines must be a positive integer' });
    }
    const lines = Math.min(2000, requested);
    const text = await readText(PATHS.get(`${branch}:log`)).catch((e) => {
      if (e.code === 'ENOENT') return '';
      throw e;
    });
    const all = text.split(/\r?\n/);
    if (all.length && all[all.length - 1] === '') all.pop();
    res.json({ lines: all.slice(-lines) });
  } catch (e) {
    console.error('[admin/clips/pipeline/logs]', e);
    res.status(500).json({ error: 'Could not read pipeline log' });
  }
});

module.exports = router;