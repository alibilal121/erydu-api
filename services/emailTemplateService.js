const { renderEmail } = require('./emailDesign');
/**
 * emailTemplateService.js
 * -----------------------
 * Manages admin-editable email templates stored in DB.
 * Falls back to hardcoded defaults if DB row missing.
 */

const db = require('../config/database');

// Variables each template supports
const VARS = {
  welcome: [
    { name: 'username', desc: 'User display name' },
    { name: 'app_url', desc: 'Base app URL' },
    { name: 'year',     desc: 'Current year' },
  ],
  password_reset: [
    { name: 'username', desc: 'User display name' },
    { name: 'link',     desc: 'Reset password URL' },
    { name: 'year',     desc: 'Current year' },
  ],
  password_changed: [
    { name: 'username', desc: 'User display name' },
    { name: 'link',     desc: 'Secure account URL' },
    { name: 'year',     desc: 'Current year' },
  ],
  streak_reminder: [
    { name: 'username', desc: 'User display name' },
    { name: 'streak',   desc: 'Day streak number' },
    { name: 'link',     desc: 'Continue learning URL' },
    { name: 'year',     desc: 'Current year' },
  ],
  test: [
    { name: 'smtp_host', desc: 'SMTP host' },
    { name: 'smtp_port', desc: 'SMTP port' },
    { name: 'smtp_from', desc: 'From address' },
    { name: 'year',      desc: 'Current year' },
  ],
};

// Default HTML templates (used to seed DB and reset)
const DEFAULTS = {
  welcome: {
    subject: 'Welcome to Erydu 🎉',
    description: 'Sent when a new user registers',
    html: `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<style>
  body { font-family: -apple-system, Segoe UI, Roboto, sans-serif; background:#f7f7f7; margin:0; padding:24px; }
  .card { max-width:560px; margin:0 auto; background:#fff; border-radius:16px; overflow:hidden; box-shadow:0 4px 20px rgba(0,0,0,0.06); }
  .header { background:#58cc02; color:#fff; padding:24px; text-align:center; }
  .header h1 { margin:0; font-size:22px; letter-spacing:-0.3px; }
  .body { padding:28px 24px; color:#333; font-size:15px; line-height:1.55; }
  .btn { display:inline-block; background:#58cc02; color:#fff !important; text-decoration:none; padding:14px 24px; border-radius:12px; font-weight:700; margin:16px 0; }
  .footer { padding:16px 24px; background:#fafafa; color:#999; font-size:12px; text-align:center; }
</style></head>
<body>
  <div class="card">
    <div class="header"><h1>Welcome to Erydu 🎉</h1></div>
    <div class="body">
      <p>Hi <strong>{username}</strong>,</p>
      <p>You're all set. Start your first lesson and build your streak:</p>
      <p style="text-align:center">
        <a class="btn" href="{app_url}/app/">Start learning →</a>
      </p>
      <p>— The Erydu team</p>
    </div>
    <div class="footer">© {year} Erydu · erydu.com</div>
  </div>
</body></html>`,
  },

  password_reset: {
    subject: 'Reset your password',
    description: 'Sent when a user requests a password reset',
    html: `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<style>
  body { font-family: -apple-system, Segoe UI, Roboto, sans-serif; background:#f7f7f7; margin:0; padding:24px; }
  .card { max-width:560px; margin:0 auto; background:#fff; border-radius:16px; overflow:hidden; box-shadow:0 4px 20px rgba(0,0,0,0.06); }
  .header { background:#58cc02; color:#fff; padding:24px; text-align:center; }
  .header h1 { margin:0; font-size:22px; letter-spacing:-0.3px; }
  .body { padding:28px 24px; color:#333; font-size:15px; line-height:1.55; }
  .btn { display:inline-block; background:#58cc02; color:#fff !important; text-decoration:none; padding:14px 24px; border-radius:12px; font-weight:700; margin:16px 0; }
  .footer { padding:16px 24px; background:#fafafa; color:#999; font-size:12px; text-align:center; }
</style></head>
<body>
  <div class="card">
    <div class="header"><h1>Reset your password</h1></div>
    <div class="body">
      <p>Hi <strong>{username}</strong>,</p>
      <p>Click the button below to reset your password. This link expires in <strong>1 hour</strong>.</p>
      <p style="text-align:center">
        <a class="btn" href="{link}">Reset password →</a>
      </p>
      <p style="font-size:12px;color:#888;word-break:break-all">{link}</p>
      <p>If you didn't request this, you can safely ignore this email.</p>
    </div>
    <div class="footer">© {year} Erydu · erydu.com</div>
  </div>
</body></html>`,
  },

  password_changed: {
    subject: 'Your Erydu password was changed',
    description: 'Sent after a password reset completes',
    html: `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<style>
  body { font-family: -apple-system, Segoe UI, Roboto, sans-serif; background:#f7f7f7; margin:0; padding:24px; }
  .card { max-width:560px; margin:0 auto; background:#fff; border-radius:16px; overflow:hidden; box-shadow:0 4px 20px rgba(0,0,0,0.06); }
  .header { background:#58cc02; color:#fff; padding:24px; text-align:center; }
  .header h1 { margin:0; font-size:22px; letter-spacing:-0.3px; }
  .body { padding:28px 24px; color:#333; font-size:15px; line-height:1.55; }
  .btn { display:inline-block; background:#58cc02; color:#fff !important; text-decoration:none; padding:14px 24px; border-radius:12px; font-weight:700; margin:16px 0; }
  .footer { padding:16px 24px; background:#fafafa; color:#999; font-size:12px; text-align:center; }
</style></head>
<body>
  <div class="card">
    <div class="header"><h1>Password changed</h1></div>
    <div class="body">
      <p>Hi <strong>{username}</strong>,</p>
      <p>Your Erydu password was just changed.</p>
      <p>If this wasn't you, reset your password immediately:</p>
      <p style="text-align:center">
        <a class="btn" href="{link}">Secure my account →</a>
      </p>
    </div>
    <div class="footer">© {year} Erydu · erydu.com</div>
  </div>
</body></html>`,
  },

  streak_reminder: {
    subject: '🔥 Keep your {streak}-day streak alive',
    description: 'Nudge users to keep their streak',
    html: `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<style>
  body { font-family: -apple-system, Segoe UI, Roboto, sans-serif; background:#f7f7f7; margin:0; padding:24px; }
  .card { max-width:560px; margin:0 auto; background:#fff; border-radius:16px; overflow:hidden; box-shadow:0 4px 20px rgba(0,0,0,0.06); }
  .header { background:#58cc02; color:#fff; padding:24px; text-align:center; }
  .header h1 { margin:0; font-size:22px; letter-spacing:-0.3px; }
  .body { padding:28px 24px; color:#333; font-size:15px; line-height:1.55; }
  .btn { display:inline-block; background:#58cc02; color:#fff !important; text-decoration:none; padding:14px 24px; border-radius:12px; font-weight:700; margin:16px 0; }
  .footer { padding:16px 24px; background:#fafafa; color:#999; font-size:12px; text-align:center; }
</style></head>
<body>
  <div class="card">
    <div class="header"><h1>🔥 {streak}-day streak!</h1></div>
    <div class="body">
      <p>Hi <strong>{username}</strong>,</p>
      <p>You're on a <strong>{streak}-day streak</strong>. Keep it alive!</p>
      <p style="text-align:center">
        <a class="btn" href="{link}">Continue learning →</a>
      </p>
    </div>
    <div class="footer">© {year} Erydu · erydu.com</div>
  </div>
</body></html>`,
  },

  test: {
    subject: 'Erydu SMTP test ✅',
    description: 'Sent when admin clicks "Send test"',
    html: `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<style>
  body { font-family: -apple-system, Segoe UI, Roboto, sans-serif; background:#f7f7f7; margin:0; padding:24px; }
  .card { max-width:560px; margin:0 auto; background:#fff; border-radius:16px; overflow:hidden; box-shadow:0 4px 20px rgba(0,0,0,0.06); }
  .header { background:#58cc02; color:#fff; padding:24px; text-align:center; }
  .header h1 { margin:0; font-size:22px; letter-spacing:-0.3px; }
  .body { padding:28px 24px; color:#333; font-size:15px; line-height:1.55; }
  .footer { padding:16px 24px; background:#fafafa; color:#999; font-size:12px; text-align:center; }
</style></head>
<body>
  <div class="card">
    <div class="header"><h1>Erydu SMTP test ✅</h1></div>
    <div class="body">
      <p>If you're reading this, your SMTP settings are working.</p>
      <p><strong>Host:</strong> {smtp_host}:{smtp_port}</p>
      <p><strong>From:</strong> {smtp_from}</p>
      <p>— Sent from the Erydu admin panel</p>
    </div>
    <div class="footer">© {year} Erydu · erydu.com</div>
  </div>
</body></html>`,
  },
};

class EmailTemplateService {
  /** Seed DB with defaults if table empty. */
  static async seed() {
    for (const [type, def] of Object.entries(DEFAULTS)) {
      const [rows] = await db.query('SELECT id FROM email_templates WHERE type = ?', [type]);
      if (rows.length === 0) {
        await db.query(
          `INSERT INTO email_templates (type, subject, html_body, description, available_vars)
           VALUES (?, ?, ?, ?, ?)`,
          [type, def.subject, def.html, def.description, JSON.stringify(VARS[type] || [])]
        );
        console.log(`🌱 Seeded email template: ${type}`);
      }
    }
  }

  static async list() {
    const [rows] = await db.query('SELECT * FROM email_templates ORDER BY type ASC');
    return rows.map((r) => ({
      id: r.id,
      type: r.type,
      subject: r.subject,
      description: r.description,
      enabled: r.enabled === 1,
      updatedAt: r.updated_at,
      availableVars: r.available_vars ? JSON.parse(r.available_vars) : [],
    }));
  }

  static async get(type) {
    const [rows] = await db.query('SELECT * FROM email_templates WHERE type = ?', [type]);
    if (rows.length === 0) return null;
    const r = rows[0];
    return {
      id: r.id,
      type: r.type,
      subject: r.subject,
      htmlBody: r.html_body,
      description: r.description,
      enabled: r.enabled === 1,
      updatedAt: r.updated_at,
      availableVars: r.available_vars ? JSON.parse(r.available_vars) : [],
    };
  }

  static async update(type, patch, updatedBy) {
    const fields = [];
    const params = [];
    if (patch.subject !== undefined)  { fields.push('subject = ?');   params.push(patch.subject); }
    if (patch.htmlBody !== undefined) { fields.push('html_body = ?'); params.push(patch.htmlBody); }
    if (patch.enabled !== undefined)  { fields.push('enabled = ?');   params.push(patch.enabled ? 1 : 0); }
    if (fields.length === 0) return false;
    fields.push('updated_by = ?');
    params.push(updatedBy || null);
    params.push(type);
    await db.query(`UPDATE email_templates SET ${fields.join(', ')} WHERE type = ?`, params);
    return true;
  }

  static async reset(type, updatedBy) {
    const def = DEFAULTS[type];
    if (!def) throw new Error('Unknown template type');
    await db.query(
      `UPDATE email_templates
       SET subject = ?, html_body = ?, enabled = 1, updated_by = ?
       WHERE type = ?`,
      [def.subject, def.html, updatedBy || null, type]
    );
    return true;
  }

  /** Replace {var} placeholders in a string. */
  static render(str, vars) {
    return String(str || '').replace(/\bDaybook\b/gi, 'Erydu').replace(/دايبوك|داي بوك|إيريدو|إريدو/g, 'اريدو').replace(/\{(\w+)\}/g, (m, key) => {
      return vars[key] !== undefined ? String(vars[key]) : m;
    });
  }

  /** Load a template, render it with vars. */
  static async renderTemplate(type, vars = {}) {
    const tpl = await this.get(type);
    if (!tpl) return null;
    if (!tpl.enabled) return { skipped: true, reason: 'template_disabled' };
    const fullVars = { year: new Date().getFullYear(), ...vars };
    return {
      subject: this.render(tpl.subject, fullVars),
      html: renderEmail(this.render(tpl.htmlBody, fullVars)),
    };
  }
}

module.exports = EmailTemplateService;
