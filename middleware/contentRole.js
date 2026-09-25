// Content workflow permission middleware.
//
// Roles (from users.content_role):
//   none       — no content access
//   author     — can create drafts + submit for review
//   reviewer   — can approve/reject pending items
//   publisher  — can publish approved items
//
// Users with role='admin' or role='developer' bypass the check (full access).
//
// Usage:
//   router.post('/items', requireContentRole(['author']), handler);
//   router.post('/items/:id/approve', requireContentRole(['reviewer']), handler);

const RANK = { none: 0, author: 1, reviewer: 2, publisher: 3, admin: 4 };

function requireContentRole(allowedRoles) {
  return async (req, res, next) => {
    try {
      if (!req.user || !req.user.userId) {
        return res.status(401).json({ error: 'auth required' });
      }
      const db = require('../config/database');
      const [rows] = await db.query(
        'SELECT role, content_role FROM users WHERE id = ? LIMIT 1',
        [req.user.userId]
      );
      if (!rows.length) return res.status(401).json({ error: 'user not found' });

      const isFullAdmin = ['admin', 'developer'].includes(rows[0].role);
      const role = isFullAdmin ? 'admin' : (rows[0].content_role || 'none');
      req.contentRole = role;

      // admin bypasses everything
      if (role === 'admin') return next();

      if (!allowedRoles.includes(role)) {
        return res.status(403).json({
          error: 'content role "' + role + '" not permitted (need one of: ' + allowedRoles.join(', ') + ')',
        });
      }
      next();
    } catch (e) {
      console.error('[contentRole]', e.message);
      res.status(500).json({ error: e.message });
    }
  };
}

module.exports = { requireContentRole, RANK };
