/**
 * appleOAuthService.js
 * --------------------
 * Verify Apple identity tokens + find/create/link users.
 * Uses Apple's public keys (JWKS) for verification.
 */

const db = require('../config/database');
const jwt = require('jsonwebtoken');
const { createPublicKey } = require('node:crypto');

// Simple JWKS cache
let appleKeysCache = null;
let appleKeysCacheTime = 0;
const APPLE_KEYS_TTL = 60 * 60 * 1000; // 1h

async function getAppleKeys() {
  if (appleKeysCache && Date.now() - appleKeysCacheTime < APPLE_KEYS_TTL) {
    return appleKeysCache;
  }
  const r = await fetch('https://appleid.apple.com/auth/keys');
  const data = await r.json();
  appleKeysCache = data.keys;
  appleKeysCacheTime = Date.now();
  return data.keys;
}

class AppleOAuthService {
  static async get() {
    const [rows] = await db.query('SELECT * FROM apple_oauth_settings WHERE id = 1');
    const r = rows[0] || {};
    return {
      enabled: !!r.enabled,
      serviceId: r.service_id || process.env.APPLE_SERVICE_ID || '',
      teamId: r.team_id || process.env.APPLE_TEAM_ID || '',
      keyId: r.key_id || process.env.APPLE_KEY_ID || '',
      privateKey: r.private_key || process.env.APPLE_PRIVATE_KEY || '',
      redirectUri: r.redirect_uri || process.env.APPLE_REDIRECT_URI || '',
      autoCreateUsers: !!r.auto_create_users,
    };
  }

  static async getSafe() {
    const s = await this.get();
    return {
      ...s,
      privateKey: s.privateKey ? '••••••••' : '',
      privateKeySet: !!s.privateKey,
    };
  }

  static async update(patch, updatedBy) {
    if (patch.enabled === true || patch.enabled === 1) {
      const current = await this.get();
      const serviceId = String(patch.serviceId ?? current.serviceId).trim();
      const redirectUri = String(patch.redirectUri ?? current.redirectUri).trim();
      if (!serviceId || !redirectUri) throw new Error('Apple Services ID and HTTPS return URL are required before enabling');
      let url;
      try { url = new URL(redirectUri); } catch (_) { throw new Error('Invalid Apple return URL'); }
      if (url.protocol !== 'https:') throw new Error('Apple return URL must use HTTPS');
    }
    const fields = [];
    const params = [];
    const map = {
      enabled: 'enabled',
      serviceId: 'service_id',
      teamId: 'team_id',
      keyId: 'key_id',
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
    if (patch.privateKey !== undefined && patch.privateKey !== '' && patch.privateKey !== '••••••••') {
      fields.push('private_key = ?');
      params.push(patch.privateKey);
    }
    if (fields.length === 0) return true;
    fields.push('updated_by = ?');
    params.push(updatedBy || null);
    await db.query('UPDATE apple_oauth_settings SET ' + fields.join(', ') + ' WHERE id = 1', params);
    return true;
  }

  /** Verify an Apple identity token from the client. */
  static async verifyIdentityToken(identityToken) {
    const s = await this.get();
    if (!s.enabled) throw new Error('Apple sign-in is disabled');
    if (!s.serviceId) throw new Error('Apple Service ID not configured');

    // Decode header to find kid
    const decoded = jwt.decode(identityToken, { complete: true });
    if (!decoded || !decoded.header || !decoded.header.kid) {
      throw new Error('Malformed Apple token');
    }

    const keys = await getAppleKeys();
    const key = keys.find((k) => k.kid === decoded.header.kid);
    if (!key) throw new Error('Apple signing key not found');

    const cert = { kty: key.kty, n: key.n, e: key.e, alg: key.alg, kid: key.kid };
    const payload = jwt.verify(identityToken, createPublicKey({ key: cert, format: 'jwk' }), {
      algorithms: ['RS256'],
      audience: [s.serviceId, 'com.erydu.book'],
      issuer: 'https://appleid.apple.com',
    });
    return payload;
  }

  /** Find or create user by Apple payload. */
  static async upsertUser(payload, firstName, lastName) {
    const s = await this.get();
    const { sub: appleId, email } = payload;

    const [linked] = await db.query('SELECT * FROM users WHERE apple_id = ? LIMIT 1', [appleId]);
    if (linked.length > 0) return this.confirmEmail(linked[0], payload);

    // Link to an existing password account only when Apple says the email is verified.
    const emailVerified = payload.email_verified === true || payload.email_verified === 'true';
    if (email && emailVerified) {
      const [byEmail] = await db.query('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
      if (byEmail.length > 0) {
        await db.query('UPDATE users SET apple_id = ? WHERE id = ?', [appleId, byEmail[0].id]);
        const [updated] = await db.query('SELECT * FROM users WHERE id = ?', [byEmail[0].id]);
        return this.confirmEmail(updated[0], payload);
      }
    }

    if (!s.autoCreateUsers) throw new Error('No account found — sign up first');
    if (!email) throw new Error('Apple did not share an email — cannot create account');

    const crypto = require('crypto');
    const bcrypt = require('bcryptjs');
    const hash = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10);

    const base = [firstName, lastName].filter(Boolean).join('_') || email.split('@')[0];
    let username = base.replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 40);
    const [exists] = await db.query('SELECT id FROM users WHERE username = ?', [username]);
    if (exists.length > 0) username = username + '_' + Math.floor(Math.random() * 9999);

    const [res] = await db.query(
      'INSERT INTO users (username, email, password_hash, apple_id) VALUES (?, ?, ?, ?)',
      [username, email, hash, appleId]
    );
    const [created] = await db.query('SELECT * FROM users WHERE id = ?', [res.insertId]);
    return this.confirmEmail(created[0], payload);
  }

  static async confirmEmail(user, payload) {
    if (payload.email && String(payload.email).toLowerCase() === String(user.email).toLowerCase() &&
        (payload.email_verified === true || payload.email_verified === 'true')) {
      await db.query('INSERT INTO email_verifications (user_id,token_hash,expires_at,sent_at,verified_at) VALUES (?,?,NOW(),NOW(),NOW()) ON DUPLICATE KEY UPDATE verified_at=NOW()', [user.id, require('crypto').randomBytes(32).toString('hex')]);
    }
    return user;
  }

  static async issueToken(user) {
    return await require('./sessionTokens').issue(
      { userId: user.id, username: user.username, role: user.role },
      
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
  }
}

module.exports = AppleOAuthService;
