const db = require('../config/database');

class WidgetSubmission {
  static async create({ widget_id, name, author, description, bundle_url, config_schema, submitted_by }) {
    const [result] = await db.query(
      `INSERT INTO widget_submissions 
       (widget_id, name, author, description, bundle_url, config_schema, status, submitted_by, submitted_at) 
       VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, NOW())`,
      [widget_id, name, author, description, bundle_url, JSON.stringify(config_schema || {}), submitted_by]
    );
    return result.insertId;
  }

  static async findPending() {
    const [rows] = await db.query('SELECT * FROM widget_submissions WHERE status = "pending" ORDER BY submitted_at ASC');
    return rows;
  }

  static async findById(id) {
    const [rows] = await db.query('SELECT * FROM widget_submissions WHERE id = ?', [id]);
    return rows[0];
  }

  static async updateStatus(id, status) {
    await db.query('UPDATE widget_submissions SET status = ? WHERE id = ?', [status, id]);
  }

  static async getAll(limit = 100, offset = 0) {
    const [rows] = await db.query(
      'SELECT * FROM widget_submissions ORDER BY submitted_at DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );
    return rows;
  }
}

module.exports = WidgetSubmission;
