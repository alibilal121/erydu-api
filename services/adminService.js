const User = require('../models/User');
const Widget = require('../models/Widget');
const WidgetSubmission = require('../models/WidgetSubmission');
const ActivityLog = require('../models/ActivityLog');

class AdminService {
  static async getAllUsers(limit, offset) {
    return await User.getAll(limit, offset);
  }

  static async updateUserRoleAndContent(userId, role, content_role, feature_access) {
    const db = require('../config/database');
    const fields = ['role = ?'];
    const values = [role];
    if (content_role) { fields.push('content_role = ?'); values.push(content_role); }
    if (feature_access !== undefined) {
      fields.push('feature_access = ?');
      values.push(feature_access === null ? null : JSON.stringify(feature_access));
    }
    values.push(userId);
    await db.query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values);
  }

  static async setFeatureAccess(userId, features) {
    const db = require('../config/database');
    await db.query(
      'UPDATE users SET feature_access = ? WHERE id = ?',
      [features === null ? null : JSON.stringify(features), userId]
    );
  }

  static async getFeatureAccess(userId) {
    const db = require('../config/database');
    const [rows] = await db.query('SELECT role, feature_access FROM users WHERE id = ?', [userId]);
    if (!rows.length) return null;
    const row = rows[0];
    if (row.role === 'admin' || row.role === 'developer') return 'all';
    const DEFAULT_TEACHER_FEATURES = ['dashboard', 'learning', 'learners', 'ai', 'content-studio', 'curriculum', 'docs'];
    if (!row.feature_access) return DEFAULT_TEACHER_FEATURES;
    return typeof row.feature_access === 'string' ? JSON.parse(row.feature_access) : row.feature_access;
  }

  static async createUser({ username, email, password, role, content_role, feature_access }) {
    const db = require('../config/database');
    const bcrypt = require('bcrypt');
    const hash = await bcrypt.hash(password, 10);
    const finalRole = role || 'teacher';
    const finalContentRole = content_role || 'author';
    const defaultFeatures = ['dashboard', 'learning', 'learners', 'ai', 'content-studio', 'curriculum', 'docs'];
    const finalFeatures = feature_access === undefined
      ? (finalRole === 'teacher' ? defaultFeatures : null)
      : feature_access;
    const [r] = await db.query(
      'INSERT INTO users (username, email, password_hash, role, content_role, feature_access) VALUES (?, ?, ?, ?, ?, ?)',
      [username, email, hash, finalRole, finalContentRole,
       finalFeatures === null ? null : JSON.stringify(finalFeatures)]
    );
    return {
      id: r.insertId, username, email, role: finalRole,
      content_role: finalContentRole, feature_access: finalFeatures,
    };
  }

  static async updateUserRole(userId, role) {
    await User.updateRole(userId, role);
  }

  static async getAllWidgets(limit, offset) {
    return await Widget.getAll(limit, offset);
  }

  static async getAllSubmissions(limit, offset) {
    return await WidgetSubmission.getAll(limit, offset);
  }

  static async getRecentActivity(limit = 50) {
    const db = require('../config/database');
    const safeLimit = Math.min(Math.max(parseInt(limit) || 50, 1), 500);
    const [rows] = await db.query(
      `SELECT al.id, al.user_id, al.action, al.details, al.created_at,
              u.username, u.email
         FROM activity_logs al
         LEFT JOIN users u ON u.id = al.user_id
         ORDER BY al.id DESC
         LIMIT ?`,
      [safeLimit]
    );
    return rows;
  }
}

module.exports = AdminService;
