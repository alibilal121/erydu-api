const db = require('../config/database');

class ActivityLog {
  static async log(userId, action, details = {}) {
    await db.query(
      'INSERT INTO activity_logs (user_id, action, details, created_at) VALUES (?, ?, ?, NOW())',
      [userId, action, JSON.stringify(details)]
    );
  }

  static async findByUser(userId, limit = 50) {
    const [rows] = await db.query(
      'SELECT * FROM activity_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT ?',
      [userId, limit]
    );
    return rows;
  }
}

module.exports = ActivityLog;
