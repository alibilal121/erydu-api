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
  const [rows]=await db.query('SELECT id,role,tokens_valid_after,auth_version FROM users WHERE id=? LIMIT 1',[userId]);
  return rows[0]?{role:rows[0].role,validAfter:Number(rows[0].tokens_valid_after)||0,authVersion:Number(rows[0].auth_version)||0}:null;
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
async function check(user, { allowUnverified = false } = {}) {
  if (!user || user.pending2FA) throw new TokenError('Two-factor verification required');

  let row;
  try {
    row = await loadUser(user.userId);
  } catch (e) {
    console.error('tokenGuard lookup:', e.message);
    throw new TokenError('Service unavailable', 503);
  }
  if (!row) throw new TokenError('User no longer exists');
  if ((Number(user.av)||0)!==row.authVersion) throw new TokenError('Session expired — log in again');
  if (row.validAfter && (Number(user.iat) || 0) < row.validAfter) {
    throw new TokenError('Session expired — log in again');
  }
  if (['qr','browser'].includes(user.authMethod)) {
    if (!/^[a-f0-9]{32}$/.test(String(user.sid || ''))) throw new TokenError('Invalid linked session');
    try {
      const [sessions] = await db.query('SELECT s.id FROM auth_web_sessions s JOIN auth_login_settings c ON c.id=1 WHERE s.id=? AND s.user_id=? AND s.revoked_at IS NULL AND s.expires_at>NOW(3) AND (c.qr_enabled=1 OR ?=\'browser\')', [user.sid,user.userId,user.authMethod]);
      if (!sessions.length) throw new TokenError('Linked session expired or disconnected');
    } catch (e) { if (e instanceof TokenError) throw e; throw new TokenError('Service unavailable',503); }
  }
  if (!allowUnverified) {
    let verified;
    try { verified = await require('./emailVerificationService').isVerified(user.userId); }
    catch { throw new TokenError('Service unavailable', 503); }
    if (!verified) {
      const e = new TokenError('Confirm your email before continuing', 403);
      e.code = 'EMAIL_NOT_VERIFIED'; throw e;
    }
  }
  return { ...user, role: row.role };
}

/** Invalidate every token issued to this user so far. */
async function revokeAll(userId) {
  cache.delete(Number(userId));
  try {
    await db.query('UPDATE users SET tokens_valid_after = UNIX_TIMESTAMP(), auth_version=auth_version+1 WHERE id = ?', [userId]);
    require('./socketSessions').user(userId);
    await db.query('UPDATE auth_web_sessions SET revoked_at=NOW(3) WHERE user_id=? AND revoked_at IS NULL', [userId]);
    return true;
  } catch (e) {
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
