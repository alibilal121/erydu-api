/**
 * emailSettingsService.js
 * ------------------------
 * Reads/writes the single-row email_settings table.
 * Falls back to .env values when DB fields are empty.
 */

const db = require('../config/database');

class EmailSettingsService {
  static async get() {
    const [rows] = await db.query('SELECT * FROM email_settings WHERE id = 1');
    const r = rows[0] || {};
    // DB first, then .env fallback
    return {
      enabled:             r.enabled === 1 || r.enabled === true,
      smtpHost:            r.smtp_host     || process.env.SMTP_HOST || '',
      smtpPort:            r.smtp_port     || parseInt(process.env.SMTP_PORT || '587', 10),
      smtpSecure:          r.smtp_secure === 1 || process.env.SMTP_SECURE === 'true',
      smtpUser:            r.smtp_user     || process.env.SMTP_USER || '',
      smtpPass:            r.smtp_pass     || process.env.SMTP_PASS || '',
      smtpFrom:            r.smtp_from     || process.env.SMTP_FROM || 'Daybook <noreply@erydu.com>',
      welcomeEnabled:      r.welcome_enabled === 1,
      passwordResetEnabled: r.password_reset_enabled === 1,
      streakReminderEnabled: r.streak_reminder_enabled === 1,
      passwordChangedEnabled: r.password_changed_enabled === 1,
    };
  }

  /** Safe version — masks password for API responses. */
  static async getSafe() {
    const s = await this.get();
    return {
      ...s,
      smtpPass: s.smtpPass ? '••••••••' : '',
      smtpPassSet: !!s.smtpPass,
    };
  }

  static async update(patch, updatedBy) {
    const fields = [];
    const params = [];

    const map = {
      enabled: 'enabled',
      smtpHost: 'smtp_host',
      smtpPort: 'smtp_port',
      smtpSecure: 'smtp_secure',
      smtpUser: 'smtp_user',
      smtpFrom: 'smtp_from',
      welcomeEnabled: 'welcome_enabled',
      passwordResetEnabled: 'password_reset_enabled',
      streakReminderEnabled: 'streak_reminder_enabled',
      passwordChangedEnabled: 'password_changed_enabled',
    };

    for (const [key, col] of Object.entries(map)) {
      if (patch[key] !== undefined) {
        fields.push(`${col} = ?`);
        const v = patch[key];
        if (typeof v === 'boolean') params.push(v ? 1 : 0);
        else params.push(v);
      }
    }

    // Password is special — only update if non-empty and not the mask
    if (patch.smtpPass !== undefined && patch.smtpPass !== '' && patch.smtpPass !== '••••••••') {
      fields.push('smtp_pass = ?');
      params.push(patch.smtpPass);
    }

    if (fields.length === 0) return true;
    fields.push('updated_by = ?');
    params.push(updatedBy || null);

    await db.query(`UPDATE email_settings SET ${fields.join(', ')} WHERE id = 1`, params);
    return true;
  }
}

module.exports = EmailSettingsService;
