const svc = require('../services/assignmentService');

/**
 * Gate: allow admins/devs through. For teachers, require a matching
 * content_assignment on the node or any ancestor.
 *
 *   getContent(req) → { type, id } | null
 *   If getContent returns null, the route decides — we let it through
 *   (use this only for routes that sometimes have no content ref).
 */
function requireContentAccess(getContent) {
  return async (req, res, next) => {
    const role = req.user?.role;
    if (role === 'admin' || role === 'developer') return next();

    if (role !== 'teacher') {
      return res.status(403).json({ error: 'insufficient role' });
    }

    let ref;
    try {
      ref = await getContent(req);
    } catch (e) {
      return res.status(400).json({ error: 'could not resolve content: ' + e.message });
    }

    if (!ref || !ref.type || !ref.id) {
      // No content ref → this route is not content-scoped; allow for now.
      return next();
    }

    try {
      const hit = await svc.resolveAccess(req.user.userId, ref.type, String(ref.id));
      if (!hit) {
        return res.status(403).json({
          error: 'You do not have access to this content',
          content_type: ref.type,
          content_id: String(ref.id),
        });
      }
      req.contentAccess = hit;
      next();
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  };
}

// Convenience: pull { type, id } straight from req.body / params
function fromBody(typeField = 'content_type', idField = 'content_id') {
  return (req) => ({
    type: req.body?.[typeField] || req.query?.[typeField],
    id:   req.body?.[idField]   || req.query?.[idField],
  });
}

module.exports = { requireContentAccess, fromBody };
