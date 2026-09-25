const db = require('../config/database');

class UserSetting {
  static async set(userId, key, value) {
    const [existing] = await db.query(
      'SELECT id FROM user_settings WHERE user_id = ? AND setting_key = ?',
      [userId, key]
    );
    if (existing.length > 0) {
      await db.query(
        'UPDATE user_settings SET setting_value = ? WHERE user_id = ? AND setting_key = ?',
        [JSON.stringify(value), userId, key]
      );
    } else {
      await db.query(
        'INSERT INTO user_settings (user_id, setting_key, setting_value) VALUES (?, ?, ?)',
        [userId, key, JSON.stringify(value)]
      );
    }
  }

  static async get(userId, key) {
    const [rows] = await db.query(
      'SELECT setting_value FROM user_settings WHERE user_id = ? AND setting_key = ?',
      [userId, key]
    );
    return rows[0] ? JSON.parse(rows[0].setting_value) : null;
  }

  static async getAll(userId) {
    const [rows] = await db.query(
      'SELECT setting_key, setting_value FROM user_settings WHERE user_id = ?',
      [userId]
    );
    const settings = {};
    rows.forEach(row => {
      settings[row.setting_key] = JSON.parse(row.setting_value);
    });
    return settings;
  }
}

module.exports = UserSetting;
