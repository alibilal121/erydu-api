/**
 * mailService.js
 * ---------------
 * Sends email via nodemailer. SMTP config comes from email_settings
 * (admin-editable). Templates come from email_templates (admin-editable).
 * Every send is logged to email_log.
 */

const nodemailer = require('nodemailer');
const { renderEmail } = require('./emailDesign');
const db = require('../config/database');
const EmailSettingsService = require('./emailSettingsService');
const EmailTemplateService = require('./emailTemplateService');

let cachedTransport = null;
let cachedConfigKey = null;

async function getTransport() {
  const s = await EmailSettingsService.get();
  if (!s.enabled) return null;
  if (!s.smtpHost || !s.smtpUser) return null;

  const key = `${s.smtpHost}|${s.smtpPort}|${s.smtpSecure}|${s.smtpUser}`;
  if (cachedTransport && cachedConfigKey === key) return cachedTransport;

  cachedTransport = nodemailer.createTransport({
    host: s.smtpHost,
    port: s.smtpPort,
    secure: s.smtpSecure,
    auth: { user: s.smtpUser, pass: s.smtpPass },
  });
  cachedConfigKey = key;
  return cachedTransport;
}

async function logSend(userId, to, subject, type, result) {
  try {
    await db.query(
      `INSERT INTO email_log (user_id, to_email, subject, type, status, error, message_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        userId || null,
        to,
        String(subject || '').slice(0, 300),
        type,
        result.sent ? 'sent' : (result.skipped ? 'skipped' : 'failed'),
        result.error || null,
        result.messageId || null,
      ]
    );
  } catch (e) {
    console.error('email_log insert failed:', e.message);
  }
}

class MailService {
  static async send(to, subject, html, opts = {}) {
    const { type = 'generic', userId = null } = opts;

    const s = await EmailSettingsService.get();
    if (!s.enabled) {
      await logSend(userId, to, subject, type, { skipped: true, error: 'Email disabled' });
      console.log(`📧 [SKIP - disabled] ${subject} → ${to}`);
      return { skipped: true, reason: 'disabled' };
    }

    const transport = await getTransport();
    if (!transport) {
      await logSend(userId, to, subject, type, { skipped: true, error: 'No SMTP config' });
      console.log(`📧 [SKIP - no SMTP] ${subject} → ${to}`);
      return { skipped: true, reason: 'no_smtp' };
    }

    try {
      const info = await transport.sendMail({
        from: s.smtpFrom,
        to,
        subject,
        html: renderEmail(html),
      });
      console.log(`📧 Sent: ${subject} → ${to} (${info.messageId})`);
      await logSend(userId, to, subject, type, { sent: true, messageId: info.messageId });
      return { sent: true, messageId: info.messageId };
    } catch (e) {
      console.error('MailService error:', e.message);
      await logSend(userId, to, subject, type, { sent: false, error: e.message });
      return { sent: false, error: e.message };
    }
  }

  /** Internal helper: render a template by type and send it. */
  static async sendTemplate(to, type, vars, userId = null) {
    const rendered = await EmailTemplateService.renderTemplate(type, vars);
    if (!rendered) return { skipped: true, reason: 'template_missing' };
    if (rendered.skipped) return rendered;
    return this.send(to, rendered.subject, rendered.html, { type, userId });
  }

  static async test(to) {
    const s = await EmailSettingsService.get();
    if (!s.smtpHost || !s.smtpUser) {
      return { sent: false, error: 'SMTP host/user not configured' };
    }
    return this.sendTemplate(to, 'test', {
      smtp_host: s.smtpHost,
      smtp_port: s.smtpPort,
      smtp_from: s.smtpFrom,
    });
  }

  static async sendWelcome(to, username, userId = null) {
    const s = await EmailSettingsService.get();
    if (!s.welcomeEnabled) return { skipped: true, reason: 'welcome_disabled' };
    return this.sendTemplate(to, 'welcome', {
      username,
      app_url: process.env.APP_URL || '',
    }, userId);
  }

  static async sendPasswordReset(to, username, token, userId = null) {
    const s = await EmailSettingsService.get();
    if (!s.passwordResetEnabled) return { skipped: true, reason: 'reset_disabled' };
    const link = `${process.env.APP_URL}/reset-password?token=${token}`;
    return this.sendTemplate(to, 'password_reset', { username, link }, userId);
  }

  static async sendPasswordChanged(to, username, userId = null) {
    const s = await EmailSettingsService.get();
    if (!s.passwordChangedEnabled) return { skipped: true, reason: 'changed_disabled' };
    const link = `${process.env.APP_URL}/forgot-password`;
    return this.sendTemplate(to, 'password_changed', { username, link }, userId);
  }

  static async sendStreakReminder(to, username, streak, userId = null) {
    const s = await EmailSettingsService.get();
    if (!s.streakReminderEnabled) return { skipped: true, reason: 'streak_disabled' };
    const link = `${process.env.APP_URL}/learn`;
    return this.sendTemplate(to, 'streak_reminder', { username, streak, link }, userId);
  }

  static async sendPurchaseReceipt(to, {
    username,
    courseTitle,
    amount,
    orderId,
    courseUrl,
    userId = null,
  }) {
    const settings = await EmailSettingsService.get();
    if (!settings.enabled) return { skipped: true, reason: 'email_disabled' };

    const tpl = await EmailTemplateService.renderTemplate('purchase_receipt', {
      username: username || 'there',
      course_title: courseTitle || 'Course',
      amount: amount || '—',
      order_id: orderId || '',
      date: new Date().toLocaleDateString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric',
      }),
      course_url: courseUrl || (process.env.APP_URL + '/learn'),
    });
    if (!tpl || tpl.skipped) return { skipped: true, reason: 'template_missing' };

    return this.send(to, tpl.subject, tpl.html, { type: 'purchase_receipt', userId });
  }


  // ── Marketplace emails ────────────────────────────────────────────
  static async sendBookApproved(to, { username, bookTitle, bookUrl, userId = null } = {}) {
    const s = await EmailSettingsService.get();
    if (!s.enabled) return { skipped: true, reason: 'email_disabled' };
    return this.sendTemplate(to, 'marketplace_book_approved', {
      username: username || 'there',
      book_title: bookTitle || 'your book',
      book_url: bookUrl || (process.env.APP_URL || '') + '/admin/marketplace',
      date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
      year: new Date().getFullYear(),
    }, userId);
  }

  static async sendBookRejected(to, { username, bookTitle, reason, bookUrl, userId = null } = {}) {
    const s = await EmailSettingsService.get();
    if (!s.enabled) return { skipped: true, reason: 'email_disabled' };
    return this.sendTemplate(to, 'marketplace_book_rejected', {
      username: username || 'there',
      book_title: bookTitle || 'your book',
      reason: reason || 'Please review the content and try again.',
      book_url: bookUrl || (process.env.APP_URL || '') + '/admin/marketplace',
      date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
      year: new Date().getFullYear(),
    }, userId);
  }

  static async sendNewReview(to, { username, bookTitle, rating, reviewTitle, reviewBody, reviewUrl, userId = null } = {}) {
    const s = await EmailSettingsService.get();
    if (!s.enabled) return { skipped: true, reason: 'email_disabled' };
    return this.sendTemplate(to, 'marketplace_new_review', {
      username: username || 'there',
      book_title: bookTitle || 'your book',
      rating: String(rating || 0),
      review_title: reviewTitle || '(no title)',
      review_body: reviewBody || '(no comment)',
      review_url: reviewUrl || (process.env.APP_URL || '') + '/admin/marketplace/analytics',
      year: new Date().getFullYear(),
    }, userId);
  }

  static async sendRefundIssued(to, { username, bookTitle, amount, currency, userId = null } = {}) {
    const s = await EmailSettingsService.get();
    if (!s.enabled) return { skipped: true, reason: 'email_disabled' };
    return this.sendTemplate(to, 'marketplace_refund', {
      username: username || 'there',
      book_title: bookTitle || 'your purchase',
      amount: String(amount || 0),
      currency: currency || 'IQD',
      year: new Date().getFullYear(),
    }, userId);
  }

  // ── Marketplace purchase emails ───────────────────────────────────
  static async sendMarketplaceReceipt(to, { username, bookTitle, amount, currency, orderId, libraryUrl, userId = null } = {}) {
    const s = await EmailSettingsService.get();
    if (!s.enabled) return { skipped: true, reason: 'email_disabled' };
    return this.sendTemplate(to, 'marketplace_purchase_receipt', {
      username: username || 'there',
      book_title: bookTitle || 'your book',
      amount: amount != null ? String(amount) : '—',
      currency: currency || 'IQD',
      order_id: orderId || '—',
      library_url: libraryUrl || 'https://marketplace.erydu.com/library',
      date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
      year: new Date().getFullYear(),
    }, userId);
  }

  static async sendNewSale(to, { username, bookTitle, buyerName, amount, currency, netAmount, dashboardUrl, userId = null } = {}) {
    const s = await EmailSettingsService.get();
    if (!s.enabled) return { skipped: true, reason: 'email_disabled' };
    return this.sendTemplate(to, 'marketplace_new_sale', {
      username: username || 'there',
      book_title: bookTitle || 'your book',
      buyer_name: buyerName || 'A student',
      amount: amount != null ? String(amount) : '—',
      currency: currency || 'IQD',
      net_amount: netAmount != null ? String(netAmount) : '—',
      dashboard_url: dashboardUrl || 'https://realtime.erydu.com/admin/marketplace/analytics',
      year: new Date().getFullYear(),
    }, userId);
  }
}

module.exports = MailService;
