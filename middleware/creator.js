/**
 * Allow admin, developer, or teacher — the marketplace authoring trio.
 * (Admin 2FA is separately enforced on admin-only routes.)
 */
module.exports = function requireCreator(req, res, next) {
  const role = req.user && req.user.role;
  if (!role || !['admin', 'developer', 'teacher'].includes(role)) {
    return res.status(403).json({ error: 'Creator access required' });
  }
  next();
};
