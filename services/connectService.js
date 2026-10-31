/**
 * connectService.js
 * -----------------
 * Stripe Connect (Express) helpers.
 * Manages teacher onboarding + platform destination charges.
 *
 * Flow:
 *   1. Teacher hits /marketplace/creator/stripe/onboard
 *   2. createAccount() — creates a Stripe Express account if missing
 *   3. createAccountLink() — returns a Stripe-hosted onboarding URL
 *   4. Teacher completes onboarding on Stripe
 *   5. Stripe redirects back, webhook fires account.updated
 *   6. syncAccount() pulls current status from Stripe
 *   7. Teacher is now "payouts_enabled" — sales auto-split
 */

const db = require('../config/database');

class ConnectService {
  static async getConfig() {
    const [[row]] = await db.query('SELECT * FROM payment_settings WHERE id = 1');
    return row || {};
  }

  static async stripe() {
    const cfg = await this.getConfig();
    if (!cfg.stripe_secret_key) throw new Error('Stripe not configured');
    return require('stripe')(cfg.stripe_secret_key);
  }

  /**
   * Create a Stripe Express account for a teacher, or return the existing one.
   * Stores the account id on creator_profiles.
   */
  static async createAccount(userId, { email, country = 'IQ', businessType = 'individual' } = {}) {
    const [[existing]] = await db.query(
      'SELECT stripe_account_id FROM creator_profiles WHERE user_id = ?',
      [userId]
    );
    if (existing && existing.stripe_account_id) return existing.stripe_account_id;

    const stripe = await this.stripe();
    const account = await stripe.accounts.create({
      type: 'express',
      country,
      email,
      business_type: businessType,
      capabilities: {
        card_payments: { requested: true },
        transfers: { requested: true },
      },
      settings: {
        payouts: {
          schedule: { interval: 'monthly', monthly_anchor: 1 },
        },
      },
    });

    // Ensure profile row exists
    await db.query(
      'INSERT INTO creator_profiles (user_id, stripe_account_id, stripe_account_type, stripe_country) VALUES (?, ?, ?, ?) ' +
      'ON DUPLICATE KEY UPDATE stripe_account_id = VALUES(stripe_account_id), stripe_account_type = VALUES(stripe_account_type), stripe_country = VALUES(stripe_country)',
      [userId, account.id, 'express', country]
    );

    return account.id;
  }

  /**
   * Return a one-time Stripe-hosted onboarding URL.
   */
  static async createAccountLink(accountId, { refreshUrl, returnUrl }) {
    const stripe = await this.stripe();
    const link = await stripe.accountLinks.create({
      account: accountId,
      refresh_url: refreshUrl,
      return_url: returnUrl,
      type: 'account_onboarding',
    });
    return link.url;
  }

  /**
   * Return a one-time Stripe-hosted dashboard login link (for payouts/balance view).
   */
  static async createDashboardLink(accountId) {
    const stripe = await this.stripe();
    const link = await stripe.accounts.createLoginLink(accountId);
    return link.url;
  }

  /**
   * Pull current state from Stripe and update the DB. Safe to call anytime.
   */
  static async syncAccount(accountId) {
    const stripe = await this.stripe();
    const acc = await stripe.accounts.retrieve(accountId);

    const payouts = !!(acc.payouts_enabled);
    const charges = !!(acc.charges_enabled);
    const details = !!(acc.details_submitted);

    await db.query(
      `UPDATE creator_profiles
         SET stripe_payouts_enabled = ?,
             stripe_charges_enabled = ?,
             stripe_details_submitted = ?,
             stripe_onboarded_at = CASE WHEN ? THEN COALESCE(stripe_onboarded_at, NOW()) ELSE stripe_onboarded_at END,
             stripe_last_synced_at = NOW(),
             stripe_country = COALESCE(stripe_country, ?)
       WHERE stripe_account_id = ?`,
      [payouts ? 1 : 0, charges ? 1 : 0, details ? 1 : 0, payouts ? 1 : 0, acc.country || null, accountId]
    );

    return {
      id: acc.id,
      country: acc.country,
      payouts_enabled: payouts,
      charges_enabled: charges,
      details_submitted: details,
      requirements: acc.requirements || {},
    };
  }

  static async getAccountForUser(userId) {
    const [[row]] = await db.query(
      `SELECT stripe_account_id, stripe_account_type, stripe_country,
              stripe_payouts_enabled, stripe_charges_enabled, stripe_details_submitted,
              stripe_onboarded_at, stripe_last_synced_at
       FROM creator_profiles WHERE user_id = ?`,
      [userId]
    );
    return row || null;
  }

  /**
   * True if teacher can receive Connect destination charges.
   */
  static async isPayoutReady(userId) {
    const a = await this.getAccountForUser(userId);
    return !!(a && a.stripe_account_id && a.stripe_payouts_enabled && a.stripe_charges_enabled);
  }
}

module.exports = ConnectService;
