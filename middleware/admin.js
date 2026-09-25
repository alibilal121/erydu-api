const db = require('../config/database');

// In-memory cache: { userId: { enabled: bool, ts: number } }
const cache = new Map();
const CACHE_MS = 60_000;
const VERIFY_WINDOW_S = 12 * 60 * 60; // 12 hours

async function adminHas2FA(userId) {
  const hit = cache.get(userId);
  if (hit && Date.now() - hit.ts < CACHE_MS) return hit.enabled;

  try {
    const [rows] = await db.query(
      'SELECT enabled FROM admin_2fa WHERE user_id = ?',
      [userId]
    );
    const enabled = rows[0]?.enabled === 1;
    cache.set(userId, { enabled, ts: Date.now() });
    return enabled;
  } catch (e) {
    console.error('admin2fa cache:', e.message);
    return false;
  }
}

module.exports = async function (req, res, next) {
  const ALLOWED_ROLES = ['admin', 'developer', 'teacher'];
  if (!req.user || !ALLOWED_ROLES.includes(req.user.role)) {
    return res.status(403).json({ error: 'Admin access required' });
  }

  // The /admin/2fa/* routes must remain reachable so admin can enroll / verify
  const path = req.baseUrl + (req.path || '');
  if (path.startsWith('/api/admin/2fa')) return next();

  // Does this admin have 2FA enabled?
  const has2FA = await adminHas2FA(req.user.userId);
  if (!has2FA) return next(); // soft mode — no lockout

  // Has this session verified 2FA recently?
  const verifiedAt = Number(req.user.twofa_verified_at) || 0;
  const now = Math.floor(Date.now() / 1000);
  if (verifiedAt && now - verifiedAt < VERIFY_WINDOW_S) return next();

  return res.status(403).json({
    error: '2FA verification required',
    requires_2fa: true,
  });
};
