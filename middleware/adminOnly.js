/**
 * Strict admin gate: only `admin` and `developer` pass.
 * Use this on routes that should never be reachable by teachers
 * (approvals, payouts, settings, revenue) even if they're inside
 * the /admin/* namespace that the soft `admin` middleware allows.
 */
const db = require('../config/database');
const cache = new Map();
const CACHE_MS = 60_000;
const VERIFY_WINDOW_S = 12 * 60 * 60;

async function adminHas2FA(userId) {
  const hit = cache.get(userId);
  if (hit && Date.now() - hit.ts < CACHE_MS) return hit.enabled;
  try {
    const [rows] = await db.query('SELECT enabled FROM admin_2fa WHERE user_id = ?', [userId]);
    const enabled = rows[0]?.enabled === 1;
    cache.set(userId, { enabled, ts: Date.now() });
    return enabled;
  } catch { return false; }
}

module.exports = async function requireAdmin(req, res, next) {
  if (!req.user || !['admin', 'developer'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Admin access required' });
  }
  const path = req.baseUrl + (req.path || '');
  if (path.startsWith('/api/admin/2fa')) return next();
  const has2FA = await adminHas2FA(req.user.userId);
  if (!has2FA) return next();
  const verifiedAt = Number(req.user.twofa_verified_at) || 0;
  const now = Math.floor(Date.now() / 1000);
  if (verifiedAt && now - verifiedAt < VERIFY_WINDOW_S) return next();
  return res.status(403).json({ error: '2FA verification required', requires_2fa: true });
};
