// services/subscriptionService.js
// ───────────────────────────────────────────────────────────
// Pro memberships. One row per user in `user_subscriptions`, written ONLY from
// Stripe webhooks (or by an admin for manual grants), so the database is the
// single answer to "is this learner Pro?" for the API, web, Flutter and admin.
//
// Access rule (see docs/payments-pro-plan.md):
//   active / trialing          → Pro until current_period_end (null = no end, manual)
//   past_due                   → still Pro for `pro_grace_days` after period end
//   canceled / unpaid / expired / incomplete → not Pro
// A learner who cancels keeps Pro until the period they paid for ends.
// ───────────────────────────────────────────────────────────
const db = require('../config/database');
const { getGameSettings } = require('../utils/gameSettings');

const DAY_MS = 24 * 3600 * 1000;
const STRIPE_STATUS = {
  active: 'active', trialing: 'trialing', past_due: 'past_due', canceled: 'canceled',
  unpaid: 'unpaid', incomplete: 'incomplete', incomplete_expired: 'expired', paused: 'canceled',
};

// Stripe cannot charge Iraqi dinar, so those plans are paid by Iraqi methods only (one payment, 365 days).
const STRIPE_UNSUPPORTED = new Set(['IQD']);
function stripeOk(plan) { return !STRIPE_UNSUPPORTED.has(String(plan.currency || 'USD').toUpperCase()); }

function isNoTable(e) { return e && (e.code === 'ER_NO_SUCH_TABLE' || e.errno === 1146); }

/** Pure rule: does this membership row give Pro right now? */
function rowIsPro(row, graceDays = 3, now = Date.now()) {
  if (!row) return false;
  const end = row.current_period_end ? new Date(row.current_period_end).getTime() : null;
  if (row.status === 'active' || row.status === 'trialing') return end === null || end > now;
  if (row.status === 'past_due') return end !== null && end + graceDays * DAY_MS > now;
  return false;
}

async function getRow(userId) {
  try {
    const [[row]] = await db.query('SELECT * FROM user_subscriptions WHERE user_id = ? LIMIT 1', [userId]);
    return row || null;
  } catch (e) {
    if (isNoTable(e)) return null; // migration not applied yet: nobody is Pro
    throw e;
  }
}

async function isPro(userId) {
  if (!userId) return false;
  const [row, settings] = await Promise.all([getRow(userId), getGameSettings()]);
  if (rowIsPro(row, settings.pro_grace_days)) return true;
  const bonus = await require('./contributionBonusService').status(userId, false, r => rowIsPro(r, settings.pro_grace_days));
  return bonus.active;
}

async function getPlan(code) {
  const [[plan]] = await db.query('SELECT * FROM subscription_plans WHERE code = ? LIMIT 1', [code]);
  return plan || null;
}

function parseFeatures(f) {
  if (Array.isArray(f)) return f;
  try { const v = JSON.parse(f || '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
}

async function listPlans({ onlyActive = true } = {}) {
  try {
    const [rows] = await db.query(
      `SELECT * FROM subscription_plans ${onlyActive ? 'WHERE is_active = 1' : ''} ORDER BY sort_order, price`
    );
    return rows.map((p) => ({ ...p, features: parseFeatures(p.features), stripe_ok: stripeOk(p) }));
  } catch (e) {
    if (isNoTable(e)) return [];
    throw e;
  }
}

/** What every client needs to draw "Pro" UI. */
async function describe(userId) {
  const [row, settings] = await Promise.all([getRow(userId), getGameSettings()]);
  const basePro = rowIsPro(row, settings.pro_grace_days);
  const bonus = await require('./contributionBonusService').status(userId, basePro, r => rowIsPro(r, settings.pro_grace_days));
  const pro = basePro || bonus.active;
  let plan = null;
  if (row && row.plan_code) {
    try { plan = await getPlan(row.plan_code); } catch (_) { /* table missing */ }
  }
  return {
    is_pro: pro,
    reward_days_pending: bonus.pending_days,
    reward_expires_at: bonus.expires_at,
    status: !basePro && bonus.active ? 'active' : row ? row.status : 'none',
    source: !basePro && bonus.active ? 'contribution_reward' : row ? row.source : null,
    plan_code: row ? row.plan_code : null,
    plan_name_en: plan ? plan.name_en : null,
    plan_name_ar: plan ? plan.name_ar : null,
    current_period_end: !basePro && bonus.active ? bonus.expires_at : row && row.current_period_end ? new Date(row.current_period_end).toISOString() : null,
    cancel_at_period_end: !!(row && row.cancel_at_period_end),
    past_due: basePro && !!(row && row.status === 'past_due'),
    features: plan ? parseFeatures(plan.features) : [],
  };
}

// ── Stripe → database ───────────────────────────────────────

function periodEnd(sub) {
  const t = sub.current_period_end != null
    ? sub.current_period_end
    : (sub.items && sub.items.data && sub.items.data[0] && sub.items.data[0].current_period_end);
  return t ? new Date(t * 1000) : null;
}

/** Insert / update a membership from a Stripe subscription object. Ignores older events. */
async function syncFromStripe(sub, eventCreated) {
  let userId = sub.metadata && sub.metadata.user_id ? Number(sub.metadata.user_id) : null;
  if (!userId && sub.customer) {
    const [[r]] = await db.query('SELECT user_id FROM user_subscriptions WHERE stripe_customer_id = ? LIMIT 1', [sub.customer]);
    userId = r ? r.user_id : null;
  }
  if (!userId) return { skipped: 'no user' };

  const eventAt = new Date((eventCreated || Math.floor(Date.now() / 1000)) * 1000);
  const status = STRIPE_STATUS[sub.status] || 'incomplete';
  const planCode = (sub.metadata && sub.metadata.plan_code) || null;

  // Events can arrive out of order: only apply one that is not older than what we hold.
  const [res] = await db.query(
    `INSERT INTO user_subscriptions
       (user_id, plan_code, status, source, stripe_customer_id, stripe_subscription_id,
        current_period_end, cancel_at_period_end, last_event_at)
     VALUES (?, ?, ?, 'stripe', ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       plan_code = IF(last_event_at IS NULL OR last_event_at <= VALUES(last_event_at), COALESCE(VALUES(plan_code), plan_code), plan_code),
       status = IF(last_event_at IS NULL OR last_event_at <= VALUES(last_event_at), VALUES(status), status),
       source = IF(last_event_at IS NULL OR last_event_at <= VALUES(last_event_at), 'stripe', source),
       stripe_customer_id = COALESCE(VALUES(stripe_customer_id), stripe_customer_id),
       stripe_subscription_id = IF(last_event_at IS NULL OR last_event_at <= VALUES(last_event_at), VALUES(stripe_subscription_id), stripe_subscription_id),
       current_period_end = IF(last_event_at IS NULL OR last_event_at <= VALUES(last_event_at), VALUES(current_period_end), current_period_end),
       cancel_at_period_end = IF(last_event_at IS NULL OR last_event_at <= VALUES(last_event_at), VALUES(cancel_at_period_end), cancel_at_period_end),
       last_event_at = GREATEST(COALESCE(last_event_at, VALUES(last_event_at)), VALUES(last_event_at))`,
    [userId, planCode, status, sub.customer || null, sub.id, periodEnd(sub),
     sub.cancel_at_period_end ? 1 : 0, eventAt]
  );
  return { userId, status, applied: !!res };
}

// ── Checkout and portal ──────────────────────────────────────

async function stripeClient() {
  const PaymentService = require('./paymentService');
  const config = await PaymentService.getConfig();
  if (config.provider !== 'stripe' || !config.stripe_secret_key) throw new Error('Online payments are not set up yet');
  return { stripe: require('stripe')(config.stripe_secret_key), config };
}

async function createCheckout(userId, planCode, { successUrl, cancelUrl } = {}) {
  const plan = await getPlan(planCode);
  if (!plan || !plan.is_active) throw new Error('Plan not available');
  if (!stripeOk(plan)) throw new Error('This plan is paid with an Iraqi payment method');
  if (await isPro(userId)) throw new Error('You already have Pro');

  const { stripe } = await stripeClient();
  const [[user]] = await db.query('SELECT id, email FROM users WHERE id = ?', [userId]);
  if (!user) throw new Error('User not found');
  const row = await getRow(userId);

  const lineItem = plan.stripe_price_id
    ? { price: plan.stripe_price_id, quantity: 1 }
    : {
        price_data: {
          currency: String(plan.currency || 'USD').toLowerCase(),
          product_data: { name: plan.name_en },
          unit_amount: Math.round(Number(plan.price) * 100),
          recurring: { interval: plan.billing_interval },
        },
        quantity: 1,
      };
  const meta = { user_id: String(userId), plan_code: plan.code };
  const site = process.env.WEB_APP_URL || 'https://erydu.com';
  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    line_items: [lineItem],
    ...(row && row.stripe_customer_id ? { customer: row.stripe_customer_id } : { customer_email: user.email }),
    client_reference_id: 'sub_' + userId,
    metadata: meta,
    subscription_data: { metadata: meta },
    success_url: successUrl || (site + '/pro?pro=1'),
    cancel_url: cancelUrl || (site + '/pro'),
  }, { idempotencyKey: `subco_${userId}_${plan.code}_${Math.floor(Date.now() / 60000)}` });
  return { url: session.url, session_id: session.id };
}

async function createPortal(userId, returnUrl) {
  const row = await getRow(userId);
  if (!row || !row.stripe_customer_id) throw new Error('No billing account yet');
  const { stripe } = await stripeClient();
  const portal = await stripe.billingPortal.sessions.create({
    customer: row.stripe_customer_id,
    return_url: returnUrl || 'https://erydu.com/pro',
  });
  return { url: portal.url };
}

// ── Admin ────────────────────────────────────────────────────

async function grantManual(userId, { planCode = null, days = 30, adminId = null } = {}) {
  const end = new Date(Date.now() + Math.max(1, Number(days) || 30) * DAY_MS);
  await db.query(
    `INSERT INTO user_subscriptions (user_id, plan_code, status, source, current_period_end, cancel_at_period_end, last_event_at)
     VALUES (?, ?, 'active', 'manual', ?, 0, NOW())
     ON DUPLICATE KEY UPDATE plan_code = VALUES(plan_code), status = 'active', source = 'manual',
       current_period_end = VALUES(current_period_end), cancel_at_period_end = 0, last_event_at = NOW()`,
    [userId, planCode, end]
  );
  console.log('[subscription] manual grant user', userId, 'until', end.toISOString(), 'by admin', adminId);
  return { user_id: userId, current_period_end: end.toISOString() };
}

async function revokeManual(userId) {
  const [res] = await db.query(
    "UPDATE user_subscriptions SET status = 'expired', current_period_end = NOW() WHERE user_id = ? AND source = 'manual'",
    [userId]
  );
  return { revoked: res.affectedRows > 0 };
}

module.exports = {
  stripeOk, rowIsPro, isPro, getRow, getPlan, listPlans, describe,
  syncFromStripe, createCheckout, createPortal, grantManual, revokeManual, parseFeatures,
};
