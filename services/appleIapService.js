// services/appleIapService.js
// ───────────────────────────────────────────────────────────
// Apple in-app purchase for Erydu Pro. The iPhone app sends the signed transaction (JWS) from
// StoreKit 2; we verify it against Apple's root certificate, link it to the learner and write
// the membership into `user_subscriptions` (source 'apple'). Apple's server notifications
// (renewals, expiry, refunds) arrive at POST /api/subscriptions/apple/notifications.
// A learner who already paid on the website keeps Pro from our database: Apple is not involved.
// ───────────────────────────────────────────────────────────
const db = require('../config/database');
const Subs = require('./subscriptionService');

const DAY_MS = 24 * 3600 * 1000;

function isNoTable(e) { return e && (e.code === 'ER_NO_SUCH_TABLE' || e.errno === 1146); }

async function getSettings() {
  try {
    const [[s]] = await db.query('SELECT * FROM apple_iap_settings WHERE id = 1');
    return s || null;
  } catch (e) { if (isNoTable(e)) return null; throw e; }
}

async function listProducts() {
  try { const [rows] = await db.query('SELECT product_id, plan_code FROM apple_products'); return rows; }
  catch (e) { if (isNoTable(e)) return []; throw e; }
}

let rootCerts = null;
function loadRoots() {
  if (!rootCerts) {
    rootCerts = [Buffer.from(require('../certs/appleRootCaG3'), 'base64')];
  }
  return rootCerts;
}

/** Returns the library's verifier for an environment (Production needs the numeric app id). */
function makeVerifier(settings, envName) {
  const { SignedDataVerifier, Environment } = require('@apple/app-store-server-library');
  const env = envName === 'Sandbox' ? Environment.SANDBOX : Environment.PRODUCTION;
  return new SignedDataVerifier(loadRoots(), false, env, settings.bundle_id, settings.app_apple_id ? Number(settings.app_apple_id) : undefined);
}

/** Verify a signed payload with Production first, then Sandbox (TestFlight / App Review). */
async function verifySigned(settings, fn) {
  const tries = settings.app_apple_id ? ['Production', 'Sandbox'] : ['Sandbox'];
  let last;
  for (const envName of tries) {
    try { return await fn(makeVerifier(settings, envName)); } catch (e) { last = e; }
  }
  throw new Error('Apple could not verify this purchase' + (last && last.message ? ` (${last.message})` : ''));
}

/** Pure: what a decoded transaction means for the membership. */
function interpret(tx, planCode, planInterval, now = Date.now()) {
  const revoked = !!tx.revocationDate;
  let expires = tx.expiresDate ? Number(tx.expiresDate) : null;
  if (!expires) expires = Number(tx.purchaseDate || now) + (planInterval === 'year' ? 365 : 30) * DAY_MS;
  const status = revoked ? 'revoked' : (expires > now ? 'active' : 'expired');
  return { status, expires: new Date(expires), planCode };
}

async function writeMembership(userId, planCode, status, expires, eventAt) {
  if (status === 'active') {
    // Never shorten a membership the learner already has from another source.
    const row = await Subs.getRow(userId);
    // A no-expiry manual grant is indefinite: do not replace it with a time-limited Apple plan.
    // Null is not a zero-length membership; preserving it also avoids accidental downgrades.
    const cur = row && row.current_period_end ? new Date(row.current_period_end).getTime() : Infinity;
    if (row && row.source !== 'apple' && Subs.rowIsPro(row) && cur > expires.getTime()) return { kept: row.source };
    await db.query(
      `INSERT INTO user_subscriptions (user_id, plan_code, status, source, current_period_end, cancel_at_period_end, last_event_at)
       VALUES (?, ?, 'active', 'apple', ?, 0, ?)
       ON DUPLICATE KEY UPDATE plan_code = VALUES(plan_code), status = 'active', source = 'apple',
         current_period_end = VALUES(current_period_end), cancel_at_period_end = 0, last_event_at = VALUES(last_event_at)`,
      [userId, planCode, expires, eventAt]
    );
  } else {
    await db.query(
      "UPDATE user_subscriptions SET status = 'expired', current_period_end = LEAST(COALESCE(current_period_end, NOW()), NOW()), last_event_at = ? WHERE user_id = ? AND source = 'apple'",
      [eventAt, userId]
    );
  }
  return { applied: true };
}

/** App → server: the learner bought or restored. [signedTransaction] is the StoreKit 2 JWS. */
async function claimTransaction(userId, signedTransaction) {
  const s = await getSettings();
  if (!s || !s.is_enabled || !s.bundle_id) throw new Error('Apple purchases are not set up yet');
  const tx = await verifySigned(s, (v) => v.verifyAndDecodeTransaction(String(signedTransaction)));
  const products = await listProducts();
  const prod = products.find((p) => p.product_id === tx.productId);
  if (!prod) throw new Error('This product is not part of Erydu Pro');
  const plan = await Subs.getPlan(prod.plan_code);
  if (!plan) throw new Error('Plan not found');

  const orig = String(tx.originalTransactionId || tx.transactionId);
  const [[owner]] = await db.query('SELECT user_id FROM apple_transactions WHERE original_transaction_id = ?', [orig]);
  if (owner && Number(owner.user_id) !== Number(userId)) {
    throw new Error('This Apple purchase already belongs to another Erydu account');
  }
  const { status, expires } = interpret(tx, plan.code, plan.billing_interval);
  const eventAt = new Date();
  await db.query(
    `INSERT INTO apple_transactions (original_transaction_id, user_id, product_id, plan_code, environment, status, expires_at, last_event_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE product_id = VALUES(product_id), plan_code = VALUES(plan_code), status = VALUES(status),
       expires_at = VALUES(expires_at), last_event_at = VALUES(last_event_at)`,
    [orig, userId, tx.productId, plan.code, tx.environment || null, status, expires, eventAt]
  );
  await writeMembership(userId, plan.code, status, expires, eventAt);
  return { ok: true, status, current_period_end: expires.toISOString() };
}

/** Apple → server (App Store Server Notifications V2). */
async function handleNotification(signedPayload) {
  const s = await getSettings();
  if (!s || !s.bundle_id) throw new Error('Apple purchases are not set up yet');
  const note = await verifySigned(s, (v) => v.verifyAndDecodeNotification(String(signedPayload)));
  const signedTx = note.data && note.data.signedTransactionInfo;
  if (!signedTx) return { ignored: note.notificationType };
  const tx = await verifySigned(s, (v) => v.verifyAndDecodeTransaction(signedTx));
  const orig = String(tx.originalTransactionId || tx.transactionId);
  const [[row]] = await db.query('SELECT user_id, plan_code FROM apple_transactions WHERE original_transaction_id = ?', [orig]);
  if (!row) return { ignored: 'unknown transaction' };
  const plan = await Subs.getPlan(row.plan_code);
  let { status, expires } = interpret(tx, row.plan_code, plan ? plan.billing_interval : 'year');
  if (['REFUND', 'REVOKE'].includes(note.notificationType)) status = 'revoked';
  const eventAt = new Date(Number(note.signedDate || Date.now()));
  await db.query('UPDATE apple_transactions SET status = ?, expires_at = ?, last_event_at = ? WHERE original_transaction_id = ?', [status, expires, eventAt, orig]);
  await writeMembership(row.user_id, row.plan_code, status, expires, eventAt);
  return { ok: true, type: note.notificationType, status };
}

module.exports = { getSettings, listProducts, interpret, claimTransaction, handleNotification, writeMembership };
