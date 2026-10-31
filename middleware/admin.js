const db = require('../config/database');

/**
 * Staff gate for /admin/* style routes.
 *
 *  - admin / developer: full access (plus the admin 2FA check below).
 *  - teacher: only the admin API areas that match a feature the teacher was
 *    granted (users.feature_access, the same list the admin panel's sidebar
 *    uses). Anything not listed in TEACHER_AREAS is denied, so a new admin
 *    router is admin-only unless it is added here on purpose. Users, roles,
 *    backups, impersonation, payments, secrets/integrations, chat moderation,
 *    broadcasts, legal pages and global settings are never teacher areas.
 *  - anyone else: 403.
 *
 * The role is read from the database (cached briefly), not trusted from the
 * token, so a demotion takes effect without waiting for the token to expire.
 */

// Same default as services/adminService.js getFeatureAccess().
const DEFAULT_TEACHER_FEATURES = ['dashboard', 'learning', 'learners', 'ai', 'content-studio', 'curriculum', 'docs'];

// [path prefix under /api, features that open it (any of), optional path test]
const TEACHER_AREAS = [
  ['/admin/2fa', null],                       // own admin 2FA: any staff
  ['/admin/me/notifications', null],         // own inbox only; queries are scoped to req.user.userId
  ['/admin/me/profile', null],                // own profile only; no role/email changes
  ['/admin/me/features', null],               // sidebar feature list: any staff
  ['/admin/dashboard', ['dashboard']],
  ['/admin/learning', ['learning']],
  ['/admin/radio', ['learning']],
  ['/admin/roleplay', ['learning']],
  ['/admin/guidebooks', ['learning']],
  ['/admin/ai', ['ai', 'learning'], (rest) => /^\/(generate|apply|history)(\/|$)/.test(rest)], // never /settings or /keys
  ['/admin/insights/achievements', ['gamification']],
  ['/admin/insights', ['learners', 'learning']],
  ['/admin/i18n', ['content-studio']],
  ['/admin/curriculum', ['curriculum']],
  ['/admin/gamification', ['gamification']],
  ['/admin/game-settings', ['gamification']],
  ['/admin/gamification-config', ['gamification']],
  ['/admin/adventure', ['gamification']],
  ['/admin/upload', ['learning', 'content-studio', 'curriculum', 'gamification']],
  ['/media/list', ['learning', 'content-studio', 'curriculum', 'gamification'], (rest, method) => method === 'GET'],
];

const CACHE_MS = 30_000;
const staffCache = new Map(); // userId -> { row, ts }
const twofaCache = new Map(); // userId -> { enabled, ts }
const VERIFY_WINDOW_S = 12 * 60 * 60; // 12 hours

async function loadStaff(userId) {
  const hit = staffCache.get(userId);
  // Privileged permissions are read fresh; worker-local caches cannot delay demotion.
  const [rows] = await db.query('SELECT role, feature_access FROM users WHERE id = ? LIMIT 1', [userId]);
  let row = null;
  if (rows.length) {
    let features = rows[0].feature_access;
    if (typeof features === 'string') {
      try { features = JSON.parse(features); } catch { features = null; }
    }
    row = { role: rows[0].role, features: Array.isArray(features) ? features : DEFAULT_TEACHER_FEATURES };
  }
  staffCache.set(userId, { row, ts: Date.now() });
  return row;
}

async function adminHas2FA(userId) {
  const hit = twofaCache.get(userId);
  // Enrollment and recovery changes must be visible across API workers immediately.
  const [rows] = await db.query('SELECT enabled FROM admin_2fa WHERE user_id = ?', [userId]);
  const enabled = rows[0]?.enabled === 1;
  twofaCache.set(userId, { enabled, ts: Date.now() });
  return enabled;
}

/** Path of the request under /api, e.g. "/admin/learning/units/3". */
function apiPath(req) {
  const p = String(req.originalUrl || req.url || '').split('?')[0];
  return p.startsWith('/api/') ? p.slice(4) : p;
}

function teacherMayUse(path, method, features) {
  for (const [prefix, need, test] of TEACHER_AREAS) {
    if (path !== prefix && !path.startsWith(prefix + '/')) continue;
    if (need && !need.some((f) => features.includes(f))) return false;
    if (test && !test(path.slice(prefix.length), method)) return false;
    return true;
  }
  return false;
}

async function admin(req, res, next) {
  if (!req.user || !req.user.userId) {
    return res.status(403).json({ error: 'Admin access required' });
  }

  if (req.user.authMethod === 'qr' || req.user.browserScope === 'web') return res.status(403).json({ error: 'Use direct sign-in for the admin panel' });
  let staff;
  try {
    staff = await loadStaff(req.user.userId);
  } catch (e) {
    console.error('admin gate:', e.message);
    return res.status(503).json({ error: 'Service unavailable' });
  }
  if (!staff || !['admin', 'developer', 'teacher'].includes(staff.role)) {
    return res.status(403).json({ error: 'Admin access required' });
  }
  req.user.role = staff.role;

  const path = apiPath(req);

  if (staff.role === 'teacher') {
    if (!teacherMayUse(path, req.method, staff.features)) {
      return res.status(403).json({ error: 'Admin access required' });
    }
    return next();
  }

  // admin / developer. The /admin/2fa/* routes must stay reachable so an
  // admin can enroll / verify.
  if (path === '/admin/2fa' || path.startsWith('/admin/2fa/')) return next();

  let has2FA;
  try {
    has2FA = await adminHas2FA(req.user.userId);
  } catch (e) {
    console.error('admin2fa lookup:', e.message);
    return res.status(503).json({ error: 'Service unavailable' });
  }
  if (!has2FA) return res.status(403).json({error:'Set up two-factor authentication to continue',requires_2fa_setup:true});

  // Has this session verified 2FA recently?
  const verifiedAt = Number(req.user.twofa_verified_at) || 0;
  const now = Math.floor(Date.now() / 1000);
  if (verifiedAt && now - verifiedAt < VERIFY_WINDOW_S) return next();

  return res.status(403).json({
    error: '2FA verification required',
    requires_2fa: true,
  });
}

module.exports = admin;
module.exports.teacherMayUse = teacherMayUse;
module.exports.forget = (userId) => { staffCache.delete(Number(userId)); twofaCache.delete(Number(userId)); };
module.exports._caches = { staffCache, twofaCache };
