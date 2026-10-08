// services/manualPaymentService.js
// ───────────────────────────────────────────────────────────
// Pay by transfer: Iraqi wallets (ZainCash, Asia Hawala, Qi Card / SuperQi, FastPay, Nass …),
// bank, cash agent or WhatsApp. The owner lists the methods in the admin panel; the learner picks one,
// sees the account number, amount and an order reference, sends the money, submits the transfer
// reference, and an admin approves it. Approval pays the order (or starts Pro) through the same
// code the card payments use, so access, receipts and creator earnings all behave the same.
// ───────────────────────────────────────────────────────────
const crypto = require('crypto');
const db = require('../config/database');

const rid = () => 'mp_' + crypto.randomBytes(10).toString('hex');

/** wa.me wants digits only, with the country code. Iraqi local numbers (07xx…) become 9647xx…. */
function whatsappDigits(raw) {
  let d = String(raw || '').replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('0') && d.length === 11) d = '964' + d.slice(1);
  return d.length >= 8 && d.length <= 15 ? d : null;
}

function whatsappUrl(number, text) {
  const d = whatsappDigits(number);
  if (!d) return null;
  return 'https://wa.me/' + d + (text ? '?text=' + encodeURIComponent(text) : '');
}

function isNoTable(e) { return e && (e.code === 'ER_NO_SUCH_TABLE' || e.errno === 1146); }

async function listMethods({ onlyActive = true } = {}) {
  try {
    const [rows] = await db.query(
      `SELECT * FROM payment_methods ${onlyActive ? 'WHERE is_active = 1' : ''} ORDER BY sort_order, name_en`
    );
    return rows.map((m) => ({ ...m, whatsapp_digits: whatsappDigits(m.whatsapp_number) }));
  } catch (e) {
    if (isNoTable(e)) return [];
    throw e;
  }
}

async function getMethod(code) {
  const [[m]] = await db.query('SELECT * FROM payment_methods WHERE code = ? LIMIT 1', [code]);
  return m || null;
}

/** First active WhatsApp number, for "talk to us" buttons. */
async function contactWhatsApp() {
  const methods = await listMethods();
  const m = methods.find((x) => x.whatsapp_digits);
  return m ? { number: m.whatsapp_digits, label_en: m.name_en, label_ar: m.name_ar } : null;
}

function describe(method, payment, itemLabel) {
  const text =
    `Hello, I want to pay for ${itemLabel}.\n` +
    `Payment ref: ${payment.id}\nAmount: ${payment.amount} ${payment.currency}\nMethod: ${method.name_en}`;
  const waNumber = method.whatsapp_number || null;
  return {
    payment_id: payment.id,
    order_id: payment.order_id || null,
    amount: Number(payment.amount),
    currency: payment.currency,
    status: payment.status,
    method: {
      code: method.code, kind: method.kind, name_en: method.name_en, name_ar: method.name_ar,
      account_number: method.account_number, account_name: method.account_name,
      instructions_en: method.instructions_en, instructions_ar: method.instructions_ar,
    },
    // Opens WhatsApp with the order details filled in; the learner only presses send.
    whatsapp_url: waNumber ? whatsappUrl(waNumber, text) : null,
  };
}

/**
 * Start a manual payment. `item` is { course_id } | { book_id, coupon_code } | { bundle_id, coupon_code } | { plan_code }.
 * Returns what the learner needs to see. Repeats for the same unpaid item return the open request.
 */
async function start(userId, item, methodCode) {
  const method = await getMethod(methodCode);
  if (!method || !method.is_active) throw new Error('This payment method is not available');

  const PaymentService = require('./paymentService');
  let amount; let currency; let orderId = null; let kind = 'order'; let planCode = null; let label = 'my order';

  if (item.plan_code) {
    const Subs = require('./subscriptionService');
    const plan = await Subs.getPlan(item.plan_code);
    if (!plan || !plan.is_active) throw new Error('Plan not available');
    if (await Subs.isPro(userId)) throw new Error('You already have Pro');
    kind = 'subscription'; planCode = plan.code; amount = Number(plan.price); currency = plan.currency; label = plan.name_en;
    const [[open]] = await db.query(
      "SELECT * FROM manual_payments WHERE user_id = ? AND kind = 'subscription' AND plan_code = ? AND method_code = ? AND status = 'pending' LIMIT 1",
      [userId, planCode, methodCode]
    );
    if (open) return describe(method, open, label);
  } else {
    // Same unpaid item again: show the open request instead of creating another order.
    const col = item.course_id ? 'course_id' : item.book_id ? 'book_id' : item.bundle_id ? 'bundle_id' : null;
    if (col) {
      const [[openReq]] = await db.query(
        `SELECT mp.* FROM manual_payments mp JOIN orders o ON o.id = mp.order_id
         WHERE mp.user_id = ? AND mp.status = 'pending' AND mp.method_code = ? AND o.${col} = ? LIMIT 1`,
        [userId, methodCode, item.course_id || item.book_id || item.bundle_id]
      );
      if (openReq) return describe(method, openReq, 'my order');
    }
    let out;
    if (item.course_id) out = await PaymentService.createCheckout(userId, item.course_id, { forceManual: true });
    else if (item.book_id) out = await PaymentService.createBookCheckout(userId, item.book_id, { couponCode: item.coupon_code || null, forceManual: true });
    else if (item.bundle_id) out = await PaymentService.createBundleCheckout(userId, item.bundle_id, { couponCode: item.coupon_code || null, forceManual: true });
    else throw new Error('Nothing to pay for');
    if (!out || !out.order_id) throw new Error(out && out.message ? out.message : 'Nothing to pay for');
    orderId = out.order_id;
    const [[order]] = await db.query('SELECT amount, currency FROM orders WHERE id = ?', [orderId]);
    amount = Number(order.amount); currency = order.currency;
    label = out.course_name || out.book_title || out.bundle_title || label;
    const [[open]] = await db.query(
      "SELECT * FROM manual_payments WHERE user_id = ? AND order_id = ? AND status = 'pending' LIMIT 1",
      [userId, orderId]
    );
    if (open) return describe(method, open, label);
  }

  const id = rid();
  await db.query(
    `INSERT INTO manual_payments (id, user_id, kind, order_id, plan_code, method_code, amount, currency)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, userId, kind, orderId, planCode, methodCode, amount, currency]
  );
  return describe(method, { id, order_id: orderId, amount, currency, status: 'pending' }, label);
}

async function submitReference(userId, id, { reference, note } = {}) {
  const ref = String(reference || '').trim().slice(0, 160);
  if (ref.length < 3) throw new Error('Enter the transfer number or the name of the sender');
  const [res] = await db.query(
    "UPDATE manual_payments SET reference = ?, note = ? WHERE id = ? AND user_id = ? AND status = 'pending'",
    [ref, note ? String(note).slice(0, 500) : null, id, userId]
  );
  if (!res.affectedRows) throw new Error('Payment request not found or already reviewed');
  return { ok: true };
}

async function listMine(userId) {
  const [rows] = await db.query(
    `SELECT id, kind, order_id, plan_code, method_code, amount, currency, reference, status, admin_note, created_at
     FROM manual_payments WHERE user_id = ? ORDER BY created_at DESC LIMIT 50`,
    [userId]
  );
  return rows;
}

async function listAdmin(status = 'pending', limit = 200) {
  const params = [];
  let q = `SELECT m.*, u.username, u.email, pm.name_en AS method_name
           FROM manual_payments m
           JOIN users u ON u.id = m.user_id
           LEFT JOIN payment_methods pm ON pm.code = m.method_code WHERE 1=1`;
  if (status && status !== 'all') { q += ' AND m.status = ?'; params.push(status); }
  q += ' ORDER BY m.created_at DESC LIMIT ?';
  params.push(Math.min(Math.max(Number(limit) || 200, 1), 500));
  const [rows] = await db.query(q, params);
  return rows;
}

async function approve(id, adminId) {
  // One reviewer wins: the status flips once, then access is granted.
  const [res] = await db.query(
    "UPDATE manual_payments SET status = 'approved', reviewed_by = ?, reviewed_at = NOW() WHERE id = ? AND status = 'pending'",
    [adminId, id]
  );
  if (!res.affectedRows) throw new Error('Already reviewed or not found');
  const [[p]] = await db.query('SELECT * FROM manual_payments WHERE id = ?', [id]);
  try {
    if (p.kind === 'subscription') {
      const Subs = require('./subscriptionService');
      const plan = await Subs.getPlan(p.plan_code);
      const days = plan && plan.billing_interval === 'year' ? 365 : 30;
      await Subs.grantManual(p.user_id, { planCode: p.plan_code, days, adminId });
    } else {
      await require('./paymentService').markOrderPaid(p.order_id, { method: 'manual' });
    }
  } catch (e) {
    // Put it back so the admin can retry; never leave a learner approved but without access.
    await db.query("UPDATE manual_payments SET status = 'pending', reviewed_by = NULL, reviewed_at = NULL WHERE id = ?", [id]);
    throw e;
  }
  return { ok: true };
}

async function reject(id, adminId, adminNote) {
  const [res] = await db.query(
    "UPDATE manual_payments SET status = 'rejected', reviewed_by = ?, reviewed_at = NOW(), admin_note = ? WHERE id = ? AND status = 'pending'",
    [adminId, adminNote ? String(adminNote).slice(0, 500) : null, id]
  );
  if (!res.affectedRows) throw new Error('Already reviewed or not found');
  return { ok: true };
}

module.exports = {
  whatsappDigits, whatsappUrl, listMethods, getMethod, contactWhatsApp,
  start, submitReference, listMine, listAdmin, approve, reject,
};
