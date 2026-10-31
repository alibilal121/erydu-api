/**
 * recaptchaService.js
 * -------------------
 * Verify reCAPTCHA v3 tokens with Google's siteverify API.
 */

const db = require('../config/database');

class RecaptchaService {
  static async get() {
    const [rows] = await db.query('SELECT * FROM recaptcha_settings WHERE id = 1');
    const r = rows[0] || {};
    return {
      enabled: !!r.enabled,
      siteKey: r.site_key || '',
      secretKey: r.secret_key || '',
      minScore: Number(r.min_score) || 0.5,
      protectRegister: !!r.protect_register,
      protectLogin: !!r.protect_login,
    };
  }

  static async getSafe() {
    const s = await this.get();
    return {
      ...s,
      secretKey: s.secretKey ? '••••••••' : '',
      secretKeySet: !!s.secretKey,
    };
  }

  static async update(patch, updatedBy) {
    const fields = [];
    const params = [];
    const map = {
      enabled: 'enabled',
      siteKey: 'site_key',
      minScore: 'min_score',
      protectRegister: 'protect_register',
      protectLogin: 'protect_login',
    };
    for (const [key, col] of Object.entries(map)) {
      if (patch[key] !== undefined) {
        fields.push(col + ' = ?');
        const v = patch[key];
        params.push(typeof v === 'boolean' ? (v ? 1 : 0) : v);
      }
    }
    if (patch.secretKey !== undefined && patch.secretKey !== '' && patch.secretKey !== '••••••••') {
      fields.push('secret_key = ?');
      params.push(patch.secretKey);
    }
    if (fields.length === 0) return true;
    fields.push('updated_by = ?');
    params.push(updatedBy || null);
    await db.query('UPDATE recaptcha_settings SET ' + fields.join(', ') + ' WHERE id = 1', params);
    return true;
  }

  /** Verify a token from the client. Returns { ok, score, error }. */
  static async verify(token, remoteIp) {
    const s = await this.get();
    if (!s.enabled) return { ok: true, skipped: true };
    if (!s.secretKey) return { ok: true, skipped: true, error: 'no_secret' };
    if (!token) return { ok: false, error: 'missing_token' };

    try {
      const params = new URLSearchParams();
      params.append('secret', s.secretKey);
      params.append('response', token);
      if (remoteIp) params.append('remoteip', remoteIp);

      const r = await fetch('https://www.google.com/recaptcha/api/siteverify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params,
      });
      const data = await r.json();
      if (!data.success) return { ok: false, error: data['error-codes']?.join(',') || 'failed' };
      if (typeof data.score === 'number' && data.score < s.minScore) {
        return { ok: false, error: 'low_score', score: data.score };
      }
      return { ok: true, score: data.score };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  }
}

module.exports = RecaptchaService;
