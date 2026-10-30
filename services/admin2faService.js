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
        name: `Erydu Admin (${username})`,
        issuer: 'Erydu',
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
      label: `Erydu Admin:${username}`,
      issuer: 'Erydu',
      encoding: 'base32',
    });
    const qrDataUrl = await QRCode.toDataURL(otpauth);
    return { secret, qrDataUrl };
  }

  static async enable(userId, code) {
    const [rows] = await db.query(
      'SELECT secret,enabled FROM admin_2fa WHERE user_id = ?',
      [userId]
    );
    if (rows.length === 0) throw new Error('2FA not initialized');
    if(rows[0].enabled===1)throw Object.assign(new Error('2FA already enabled'),{status:409});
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
      codes.push(crypto.randomBytes(8).toString('hex').toUpperCase());
    }
    const [enabled]=await db.query(
      'UPDATE admin_2fa SET enabled = TRUE, backup_codes = ?,last_totp_step=? WHERE user_id = ? AND enabled=0',
      [JSON.stringify(await Promise.all(codes.map(c=>require('bcryptjs').hash(c,10)))),Math.floor(Date.now()/30000), userId]
    );
    if(!enabled.affectedRows)throw Object.assign(new Error('2FA already enabled'),{status:409});
    return { backupCodes: codes };
  }

  static async verify(userId, code) {
    return require('./totpReplay')('admin_2fa',userId,String(code).trim(),true);
  }

  static async disable(userId) {
    await db.query('DELETE FROM admin_2fa WHERE user_id = ?', [userId]);
  }
}

module.exports = Admin2FAService;
