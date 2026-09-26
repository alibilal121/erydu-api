const jwt = require('jsonwebtoken');
const tokenGuard = require('../services/tokenGuard');

/**
 * Normalise the JWT payload so that `req.user.userId` is THE canonical
 * identity on every authenticated route.
 *
 * Every token issuer in this codebase signs `{ userId, username, role }`
 * (userService.login/register, userController 2FA, adminRoutes impersonation,
 * googleOAuthService.issueToken, appleOAuthService.issueToken). Older tokens
 * or any future issuer that used `id`/`sub` are folded in here so that a
 * route reading `req.user.userId` can never silently get `undefined` and
 * credit progress to the wrong row (or to no row at all).
 *
 * `req.user.id` is kept as a mirror of the same value for legacy readers,
 * so the two can never disagree.
 */
function normaliseIdentity(decoded) {
  const raw = decoded.userId ?? decoded.id ?? decoded.sub ?? null;
  if (raw === null || raw === undefined || raw === '') return null;

  // user ids are INT in the users table — keep them numeric so that
  // `WHERE user_id = ?` hits the index and never string-compares.
  const n = Number(raw);
  const userId = Number.isFinite(n) ? n : raw;

  return { ...decoded, userId, id: userId };
}

module.exports = async function (req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: 'Authorization header missing' });
  }
  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'Authorization header malformed' });
  }
  let user;
  try {
    user = normaliseIdentity(jwt.verify(token, process.env.JWT_SECRET));
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
  if (!user) {
    return res.status(401).json({ error: 'Token carries no user identity' });
  }
  try {
    req.user = await tokenGuard.check(user);
  } catch (err) {
    return res.status(err.status || 401).json({ error: err.message });
  }
  next();
};

module.exports.normaliseIdentity = normaliseIdentity;
