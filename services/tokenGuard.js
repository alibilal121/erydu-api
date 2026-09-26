/**
 * tokenGuard.js
 * -------------
 * Server-side checks every access token must pass after its signature is
 * verified. A JWT alone can't be revoked, so each request also looks the
 * user up (cached briefly):
 *
 *  - `pending2FA` tokens (issued between password and TOTP) are never a
 *    session; they are only accepted by POST /users/login/verify-2fa.
 *  - the user must still exist.
 *  - tokens issued before `users.tokens_valid_after` are revoked
 *    (bumped on password reset, 2FA changes and "log out everywhere").
 *  - the role comes from the database, not the token, so a demotion
 *    takes effect without waiting for the token to expire.
 */
const db = require('../config/database');

const CACHE_MS = 30_000;
const cache = new Map(); // userId -> { row, ts }
let columnMissing = false;

async function loadUser(userId) {
  const hit = cache.get(userId);
  if (hit && Date.now() - hit.ts < CACHE_MS) return hit.row;

  let rows;
  if (!columnMissing) {
    try {
      [rows] = await db.query(
        'SELECT id, role, tokens_valid_after FROM users WHERE id = ? LIMIT 1',
        [userId]
      );
    } catch (e) {
      if (e && e.code !== 'ER_BAD_FIELD_ERROR') throw e;
      // Migration 2026-09-26-users-tokens-valid-after.sql not applied yet:
      // keep working (pending-2FA and role checks still apply) and say so once.
      columnMissing = true;
      console.warn('tokenGuard: users.tokens_valid_after missing; run the 2026-09-26 migration to enable token revocation');
    }
  }
  if (columnMissing) {
    [rows] = await db.query('SELECT id, role FROM users WHERE id = ? LIMIT 1', [userId]);
  }

  const row = rows && rows[0]
    ? { role: rows[0].role, validAfter: Number(rows[0].tokens_valid_after) || 0 }
    : null;
  cache.set(userId, { row, ts: Date.now() });
  return row;
}

class TokenError extends Error {
  constructor(message, status = 401) {
    super(message);
    this.status = status;
  }
}

/**
 * Check a verified, normalised token payload. Resolves to the payload with
 * the current role, or throws TokenError.
 */
async function check(user) {
  if (!user || user.pending2FA) throw new TokenError('Two-factor verification required');

  let row;
  try {
    row = await loadUser(user.userId);
  } catch (e) {
    console.error('tokenGuard lookup:', e.message);
    throw new TokenError('Service unavailable', 503);
  }
  if (!row) throw new TokenError('User no longer exists');
  if (row.validAfter && (Number(user.iat) || 0) < row.validAfter) {
    throw new TokenError('Session expired — log in again');
  }
  return { ...user, role: row.role };
}

/** Invalidate every token issued to this user so far. */
async function revokeAll(userId) {
  cache.delete(Number(userId));
  if (columnMissing) return false;
  try {
    await db.query('UPDATE users SET tokens_valid_after = UNIX_TIMESTAMP() WHERE id = ?', [userId]);
    return true;
  } catch (e) {
    if (e && e.code === 'ER_BAD_FIELD_ERROR') { columnMissing = true; return false; }
    throw e;
  } finally {
    cache.delete(Number(userId));
  }
}

function forget(userId) { cache.delete(Number(userId)); }

/**
 * Verify a raw bearer token (signature + the checks above).
 * Resolves to the user, or null when the token is missing or not acceptable.
 * For routes that also serve anonymous callers.
 */
async function userFromToken(token) {
  if (!token) return null;
  const jwt = require('jsonwebtoken');
  const { normaliseIdentity } = require('../middleware/auth');
  let user;
  try {
    user = normaliseIdentity(jwt.verify(token, process.env.JWT_SECRET));
  } catch {
    return null;
  }
  if (!user) return null;
  try {
    return await check(user);
  } catch {
    return null;
  }
}

function bearer(req) {
  const h = (req && req.headers && req.headers.authorization) || '';
  return h.startsWith('Bearer ') ? h.slice(7) : null;
}

const optionalUser = (req) => (req && req.user) ? Promise.resolve(req.user) : userFromToken(bearer(req));

module.exports = { check, revokeAll, forget, userFromToken, optionalUser, bearer, TokenError, _cache: cache };
