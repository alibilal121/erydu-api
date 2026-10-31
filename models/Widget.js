const db = require('../config/database');

class Widget {
  static async create({ widget_id, name, category, description, author, version, icon, bundle_url, config_schema, status = 'draft' }) {
    const [result] = await db.query(
      `INSERT INTO widgets 
       (widget_id, name, category, description, author, version, icon, bundle_url, config_schema, status, created_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [widget_id, name, category, description, author, version, icon, bundle_url, JSON.stringify(config_schema || {}), status]
    );
    return result.insertId;
  }

  static async findApproved() {
    const [rows] = await db.query('SELECT * FROM widgets WHERE status = "approved" ORDER BY installed_count DESC');
    return rows;
  }

  static async findById(widgetId) {
    const [rows] = await db.query('SELECT * FROM widgets WHERE widget_id = ?', [widgetId]);
    return rows[0];
  }

  static async updateStatus(widgetId, status) {
    await db.query('UPDATE widgets SET status = ? WHERE widget_id = ?', [status, widgetId]);
  }

  static async incrementInstallCount(widgetId) {
    await db.query('UPDATE widgets SET installed_count = installed_count + 1 WHERE widget_id = ?', [widgetId]);
  }

  static async getAll(limit = 100, offset = 0) {
    const [rows] = await db.query(
      'SELECT * FROM widgets ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );
    return rows;
  }
}

module.exports = Widget;
