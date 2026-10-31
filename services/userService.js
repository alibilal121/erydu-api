const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');
const db = require('../config/database');

// The client caches this object as "the signed-in user"; omitting a column here
// means the UI loses it until the next /users/me fetch.
function publicUser(u) {
  return {
    id: u.id,
    username: u.username,
    email: u.email,
    role: u.role,
    avatar: u.avatar ?? null,
    cover_url: u.cover_url ?? null,
    deletion_requested_at: u.deletion_requested_at || null,
    deletion_scheduled_at: u.deletion_scheduled_at || null,
  };
}

class UserService {
  static async register(username, email, password) {
    require('./passwordPolicy').validateNewPassword(password);
    username = typeof username === 'string' ? username.normalize('NFKC').trim() : '';
    if ([...username].length < 3 || [...username].length > 50 || /[\p{Cc}\p{Cf}]/u.test(username)) {
      const e = new Error('Username must be 3–50 visible characters'); e.status=400; throw e;
    }
    const [names] = await db.query('SELECT id FROM users WHERE username=? LIMIT 1',[username]);
    if (names.length) { const e=new Error('Username already taken');e.status=409;e.code='USERNAME_TAKEN';throw e; }
    email = typeof email === 'string' ? email.trim().toLowerCase() : email;
    const existing = await User.findByEmail(email);
    if (existing) {
      const error = new Error('Email already registered');
      error.status = 409;
      throw error;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userId = await User.create({ username, email, passwordHash });

    const token = await require('./sessionTokens').issue(
      { userId, username, role: 'user' },
      
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    try {
      await ActivityLog.log(userId, 'REGISTER', { username, email });
    } catch (logErr) {
      console.warn('Failed to log activity:', logErr.message);
    }

    return { token, user: { id: userId, username, email, role: 'user', avatar: null, cover_url: null } };
  }

  static async login(email, password) {
    const user = await User.findByEmail(email);
    if (!user) {
      const error = new Error('Invalid credentials');
      error.status = 401;
      throw error;
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      const error = new Error('Invalid credentials');
      error.status = 401;
      throw error;
    }

    const token = await require('./sessionTokens').issue(
      { userId: user.id, username: user.username, role: user.role },
      
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    try {
      await ActivityLog.log(user.id, 'LOGIN', { email });
    } catch (logErr) {
      console.warn('Failed to log activity:', logErr.message);
    }

    return { token, user: publicUser(user) };
  }

  static async findByEmail(email) {
    const [rows] = await db.query(
      'SELECT * FROM users WHERE email = ? LIMIT 1',
      [email]
    );
    return rows[0] || null;
  }

  static async findById(id) {
    const [rows] = await db.query(
      'SELECT * FROM users WHERE id = ? LIMIT 1',
      [id]
    );
    return rows[0] || null;
  }

}

module.exports = UserService;
module.exports.publicUser = publicUser;
