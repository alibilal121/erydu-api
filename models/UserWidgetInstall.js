const db = require('../config/database');

class UserWidgetInstall {
  static async create(userId, widgetId) {
    const [result] = await db.query(
      'INSERT INTO user_widget_installs (user_id, widget_id, installed_at) VALUES (?, ?, NOW())',
      [userId, widgetId]
    );
    return result.insertId;
  }

  static async findByUser(userId) {
    const [rows] = await db.query(
      `SELECT w.* FROM user_widget_installs uwi
       JOIN widgets w ON uwi.widget_id = w.widget_id
       WHERE uwi.user_id = ? AND w.status = 'approved'`,
      [userId]
    );
    return rows;
  }

  static async remove(userId, widgetId) {
    await db.query('DELETE FROM user_widget_installs WHERE user_id = ? AND widget_id = ?', [userId, widgetId]);
  }
}

module.exports = UserWidgetInstall;
