/**
 * googleOAuthService.js
 * ---------------------
 * Verify Google ID tokens + find/create/link users.
 */

const db = require('../config/database');
const jwt = require('jsonwebtoken');

class GoogleOAuthService {
  static async get() {
    const [rows] = await db.query('SELECT * FROM google_oauth_settings WHERE id = 1');
    const r = rows[0] || {};
    return {
      enabled: !!r.enabled,
      clientId: r.client_id || process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: r.client_secret || process.env.GOOGLE_CLIENT_SECRET || '',
      redirectUri: r.redirect_uri || process.env.GOOGLE_REDIRECT_URI || '',
      autoCreateUsers: !!r.auto_create_users,
    };
  }

  static async getSafe() {
    const s = await this.get();
    return {
      ...s,
      clientSecret: s.clientSecret ? '••••••••' : '',
      clientSecretSet: !!s.clientSecret,
    };
  }

  static async update(patch, updatedBy) {
    const fields = [];
    const params = [];
    const map = {
      enabled: 'enabled',
      clientId: 'client_id',
      redirectUri: 'redirect_uri',
      autoCreateUsers: 'auto_create_users',
    };
    for (const [key, col] of Object.entries(map)) {
      if (patch[key] !== undefined) {
        fields.push(col + ' = ?');
        const v = patch[key];
        params.push(typeof v === 'boolean' ? (v ? 1 : 0) : v);
      }
    }
    if (patch.clientSecret !== undefined && patch.clientSecret !== '' && patch.clientSecret !== '••••••••') {
      fields.push('client_secret = ?');
      params.push(patch.clientSecret);
    }
    if (fields.length === 0) return true;
    fields.push('updated_by = ?');
    params.push(updatedBy || null);
    await db.query('UPDATE google_oauth_settings SET ' + fields.join(', ') + ' WHERE id = 1', params);
    return true;
  }

  /** Verify a Google ID token from the client. Returns payload or throws. */
  static async verifyIdToken(idToken) {
    const s = await this.get();
    if (!s.enabled) throw new Error('Google sign-in is disabled');
    if (!s.clientId) throw new Error('Google Client ID not configured');

    try {
      const { OAuth2Client } = require('google-auth-library');
      const client = new OAuth2Client(s.clientId);
      const ticket = await client.verifyIdToken({
        idToken,
        audience: s.clientId,
      });
      return ticket.getPayload();
    } catch (e) {
      throw new Error('Invalid Google token: ' + e.message);
    }
  }

  /** Find or create user by Google payload. Returns the user record. */
  static async upsertUser(payload) {
    const s = await this.get();
    const { sub: googleId, email, name, picture, email_verified } = payload;
    if (!email) throw new Error('Google account has no email');
    // Only a Google-verified email may claim (or link to) an account with that email.
    if (!(email_verified === true || email_verified === 'true')) throw new Error('Google email not verified');

    // Already linked?
    const [linked] = await db.query('SELECT * FROM users WHERE google_id = ? LIMIT 1', [googleId]);
    if (linked.length > 0) return linked[0];

    // Existing account by email?
    const [byEmail] = await db.query('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
    if (byEmail.length > 0) {
      await db.query('UPDATE users SET google_id = ?, avatar = COALESCE(avatar, ?) WHERE id = ?',
        [googleId, picture || null, byEmail[0].id]);
      const [updated] = await db.query('SELECT * FROM users WHERE id = ?', [byEmail[0].id]);
      return updated[0];
    }

    if (!s.autoCreateUsers) throw new Error('No account with that email — sign up first');

    // Create a new account (no password — user must use Google)
    const crypto = require('crypto');
    const randomPassword = crypto.randomBytes(32).toString('hex');
    const bcrypt = require('bcryptjs');
    const hash = await bcrypt.hash(randomPassword, 10);

    let username = (name || email.split('@')[0]).replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 40);
    // Ensure unique
    const [exists] = await db.query('SELECT id FROM users WHERE username = ?', [username]);
    if (exists.length > 0) username = username + '_' + Math.floor(Math.random() * 9999);

    const [res] = await db.query(
      `INSERT INTO users (username, email, password_hash, google_id, avatar)
       VALUES (?, ?, ?, ?, ?)`,
      [username, email, hash, googleId, picture || null]
    );
    const [created] = await db.query('SELECT * FROM users WHERE id = ?', [res.insertId]);
    return created[0];
  }

  /** Issue a JWT for a user record. */
  static async issueToken(user) {
    return await require('./sessionTokens').issue(
      { userId: user.id, username: user.username, role: user.role },
      
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
  }
}

module.exports = GoogleOAuthService;
