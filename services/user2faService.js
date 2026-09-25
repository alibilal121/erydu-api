/**
 * user2faService.js
 * -----------------
 * Regular-user 2FA (TOTP). Mirrors admin2faService but for end users.
 */

const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const db = require('../config/database');

function generateBackupCodes(count = 8) {
  const codes = [];
  for (let i = 0; i < count; i++) {
    codes.push(crypto.randomBytes(5).toString('hex').toUpperCase());
  }
  return codes;
}

class User2FAService {
  static async status(userId) {
    const [rows] = await db.query(
      'SELECT enabled FROM user_2fa WHERE user_id = ?',
      [userId]
    );
    return { enabled: rows.length > 0 && rows[0].enabled === 1 };
  }

  static async setup(userId, username) {
    const [existing] = await db.query(
      'SELECT enabled FROM user_2fa WHERE user_id = ?',
      [userId]
    );
    if (existing.length && existing[0].enabled === 1) {
      throw new Error('2FA already enabled');
    }

    const secret = speakeasy.generateSecret({
      name: `Daybook (${username || 'user'})`,
      issuer: 'Daybook',
      length: 20,
    });

    await db.query(
      `INSERT INTO user_2fa (user_id, secret, enabled)
       VALUES (?, ?, 0)
       ON DUPLICATE KEY UPDATE secret = VALUES(secret), enabled = 0, backup_codes = NULL`,
      [userId, secret.base32]
    );

    const qrDataUrl = await QRCode.toDataURL(secret.otpauth_url);
    return { secret: secret.base32, qrDataUrl };
  }

  static async enable(userId, code) {
    const [rows] = await db.query(
      'SELECT secret FROM user_2fa WHERE user_id = ? AND enabled = 0',
      [userId]
    );
    if (rows.length === 0) throw new Error('Start setup first');

    const verified = speakeasy.totp.verify({
      secret: rows[0].secret,
      encoding: 'base32',
      token: String(code).trim(),
      window: 1,
    });
    if (!verified) throw new Error('Invalid code');

    const codes = generateBackupCodes();
    const hashes = await Promise.all(codes.map((c) => bcrypt.hash(c, 10)));

    await db.query(
      'UPDATE user_2fa SET enabled = 1, backup_codes = ? WHERE user_id = ?',
      [JSON.stringify(hashes), userId]
    );

    return { backupCodes: codes };
  }

  static async verify(userId, code) {
    const [rows] = await db.query(
      'SELECT secret, enabled FROM user_2fa WHERE user_id = ?',
      [userId]
    );
    if (rows.length === 0 || rows[0].enabled !== 1) {
      throw new Error('2FA not enabled');
    }

    const verified = speakeasy.totp.verify({
      secret: rows[0].secret,
      encoding: 'base32',
      token: String(code).trim(),
      window: 1,
    });
    if (!verified) throw new Error('Invalid code');

    await db.query('UPDATE user_2fa SET last_used = NOW() WHERE user_id = ?', [userId]);
    return true;
  }

  static async verifyBackup(userId, code) {
    const [rows] = await db.query(
      'SELECT backup_codes, enabled FROM user_2fa WHERE user_id = ?',
      [userId]
    );
    if (rows.length === 0 || rows[0].enabled !== 1) throw new Error('2FA not enabled');

    const hashes = JSON.parse(rows[0].backup_codes || '[]');
    const normalized = String(code).trim().toUpperCase();
    for (let i = 0; i < hashes.length; i++) {
      if (await bcrypt.compare(normalized, hashes[i])) {
        hashes.splice(i, 1);
        await db.query('UPDATE user_2fa SET backup_codes = ? WHERE user_id = ?',
          [JSON.stringify(hashes), userId]);
        return true;
      }
    }
    throw new Error('Invalid backup code');
  }

  static async disable(userId) {
    await db.query('DELETE FROM user_2fa WHERE user_id = ?', [userId]);
    return true;
  }
}

module.exports = User2FAService;
