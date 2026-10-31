const db = require('../config/database');

class User {
  static async create({ username, email, passwordHash, role = 'user' }) {
    const [result] = await db.query(
      'INSERT INTO users (username, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, NOW())',
      [username, email, passwordHash, role]
    );
    return result.insertId;
  }

  static async findByEmail(email) {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0];
  }

  static async findById(id) {
    const [rows] = await db.query('SELECT id, username, email, role, content_role, feature_access, created_at FROM users WHERE id = ?', [id]);
    return rows[0];
  }

  static async updateRole(id, role) {
    await db.query('UPDATE users SET role = ? WHERE id = ?', [role, id]);
  }

  static async getAll(limit = 100, offset = 0) {
    const [rows] = await db.query(
      'SELECT id, username, email, role, content_role, feature_access, created_at FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );
    return rows;
  }
}

module.exports = User;
