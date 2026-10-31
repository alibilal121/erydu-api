const AdminService = require('../services/adminService');

exports.getAllUsers = async (req, res, next) => {
  try {
    const { limit = 100, offset = 0 } = req.query;
    const users = await AdminService.getAllUsers(parseInt(limit), parseInt(offset));
    res.json(users);
  } catch (err) {
    next(err);
  }
};

// One user for the admin "User detail" page. Only safe columns - never the password hash or tokens.
exports.getUser = async (req, res, next) => {
  try {
    const [rows] = await require('../config/database').query(
      `SELECT id, username, email, role, content_role, feature_access, created_at
         FROM users WHERE id = ? LIMIT 1`,
      [req.params.userId]
    );
    if (!rows.length) return res.status(404).json({ error: 'User not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

const ROLES = ['user', 'teacher', 'developer', 'admin'];
const CONTENT_ROLES = ['none', 'author', 'reviewer', 'publisher'];

exports.updateUserRole = async (req, res, next) => {
  try {
    const { userId, role, content_role, feature_access } = req.body || {};
    if (!userId || !ROLES.includes(role)) {
      return res.status(400).json({ error: 'userId and a valid role (' + ROLES.join(', ') + ') are required' });
    }
    if (content_role && !CONTENT_ROLES.includes(content_role)) {
      return res.status(400).json({ error: 'invalid content_role' });
    }
    if (Number(userId) === Number(req.user.userId)) {
      return res.status(403).json({ error: 'You cannot change your own role' });
    }
    // Only a master admin can create or remove admins/developers.
    const [[target]] = await require('../config/database').query('SELECT role FROM users WHERE id = ?', [userId]);
    if (!target) return res.status(404).json({ error: 'User not found' });
    const privileged = (r) => r === 'admin' || r === 'developer';
    if ((privileged(role) || privileged(target.role)) && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only master admins can change admin or developer roles' });
    }
    if (content_role || feature_access !== undefined) {
      await AdminService.updateUserRoleAndContent(userId, role, content_role, feature_access);
    } else {
      await AdminService.updateUserRole(userId, role);
    }
    require('../middleware/admin').forget(userId);
    await require('../services/tokenGuard').revokeAll(userId);
    res.json({ message: 'User role updated' });
  } catch (err) {
    next(err);
  }
};

exports.setFeatureAccess = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { features } = req.body || {};
    if (!Array.isArray(features) && features !== null) {
      return res.status(400).json({ error: 'features must be an array or null' });
    }
    await AdminService.setFeatureAccess(userId, features);
    res.json({ message: 'Feature access updated', features });
  } catch (err) {
    next(err);
  }
};

exports.getMyFeatureAccess = async (req, res, next) => {
  try {
    const access = await AdminService.getFeatureAccess(req.user.userId);
    res.json({ access });
  } catch (err) {
    next(err);
  }
};

exports.createUser = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only master admins can create staff' });
    }
    const { username, email, password, role, content_role } = req.body || {};
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'username, email, and password are required' });
    }
    if ((role && !ROLES.includes(role)) || (content_role && !CONTENT_ROLES.includes(content_role))) {
      return res.status(400).json({ error: 'invalid role or content_role' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'password must be at least 6 characters' });
    }
    const user = await AdminService.createUser({ username, email, password, role, content_role });
    res.status(201).json(user);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Username or email already in use' });
    }
    next(err);
  }
};

exports.getAllWidgets = async (req, res, next) => {
  try {
    const { limit = 100, offset = 0 } = req.query;
    const widgets = await AdminService.getAllWidgets(parseInt(limit), parseInt(offset));
    res.json(widgets);
  } catch (err) {
    next(err);
  }
};

exports.getAllSubmissions = async (req, res, next) => {
  try {
    const { limit = 100, offset = 0 } = req.query;
    const submissions = await AdminService.getAllSubmissions(parseInt(limit), parseInt(offset));
    res.json(submissions);
  } catch (err) {
    next(err);
  }
};

exports.getActivity = async (req, res, next) => {
  try {
    const { limit = 50 } = req.query;
    const logs = await AdminService.getRecentActivity(parseInt(limit));
    res.json(logs);
  } catch (err) {
    next(err);
  }
};
