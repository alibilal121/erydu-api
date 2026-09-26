const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const crypto = require('crypto');
const db = require('../config/database');

class Admin2FAService {
  static async status(userId) {
    const [rows] = await db.query(
      'SELECT enabled FROM admin_2fa WHERE user_id = ?',
      [userId]
    );
    return { enabled: rows[0]?.enabled === 1 };
  }

  static async setup(userId, username) {
    let [rows] = await db.query(
      'SELECT secret, enabled FROM admin_2fa WHERE user_id = ?',
      [userId]
    );

    let secret;
    if (rows.length === 0 || !rows[0].enabled) {
      const s = speakeasy.generateSecret({
        name: `Daybook Admin (${username})`,
        issuer: 'Daybook',
        length: 32,
      });
      secret = s.base32;
      await db.query(
        `INSERT INTO admin_2fa (user_id, secret, enabled)
         VALUES (?, ?, FALSE)
         ON DUPLICATE KEY UPDATE secret = VALUES(secret)`,
        [userId, secret]
      );
    } else {
      // Never hand out the secret of an active 2FA: anyone holding only the
      // password could then generate valid codes. Disable (with a code) first.
      const err = new Error('2FA already enabled');
      err.status = 409;
      throw err;
    }

    const otpauth = speakeasy.otpauthURL({
      secret,
      label: `Daybook Admin:${username}`,
      issuer: 'Daybook',
      encoding: 'base32',
    });
    const qrDataUrl = await QRCode.toDataURL(otpauth);
    return { secret, qrDataUrl };
  }

  static async enable(userId, code) {
    const [rows] = await db.query(
      'SELECT secret FROM admin_2fa WHERE user_id = ?',
      [userId]
    );
    if (rows.length === 0) throw new Error('2FA not initialized');
    const verified = speakeasy.totp.verify({
      secret: rows[0].secret,
      encoding: 'base32',
      token: code,
      window: 1,
    });
    if (!verified) throw new Error('Invalid code');

    // Generate backup codes
    const codes = [];
    for (let i = 0; i < 8; i++) {
      codes.push(crypto.randomBytes(5).toString('hex').toUpperCase());
    }
    await db.query(
      'UPDATE admin_2fa SET enabled = TRUE, backup_codes = ? WHERE user_id = ?',
      [JSON.stringify(codes), userId]
    );
    return { backupCodes: codes };
  }

  static async verify(userId, code) {
    const [rows] = await db.query(
      'SELECT secret, enabled, backup_codes FROM admin_2fa WHERE user_id = ?',
      [userId]
    );
    if (rows.length === 0 || !rows[0].enabled) return true; // not enabled

    // Try TOTP
    const verified = speakeasy.totp.verify({
      secret: rows[0].secret,
      encoding: 'base32',
      token: code,
      window: 1,
    });
    if (verified) {
      await db.query(
        'UPDATE admin_2fa SET last_used = NOW() WHERE user_id = ?',
        [userId]
      );
      return true;
    }

    // Try backup code
    // backup_codes is a JSON column in production; the driver may hand it
    // back already parsed (an array) or as text.
    const raw = rows[0].backup_codes;
    let backup = [];
    try { backup = Array.isArray(raw) ? raw : (raw ? JSON.parse(raw) : []); } catch { backup = []; }
    const idx = backup.indexOf(String(code).toUpperCase());
    if (idx >= 0) {
      backup.splice(idx, 1);
      await db.query(
        'UPDATE admin_2fa SET backup_codes = ? WHERE user_id = ?',
        [JSON.stringify(backup), userId]
      );
      return true;
    }

    return false;
  }

  static async disable(userId) {
    await db.query('DELETE FROM admin_2fa WHERE user_id = ?', [userId]);
  }
}

module.exports = Admin2FAService;
