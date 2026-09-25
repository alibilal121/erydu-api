const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const PaymentService = require('../services/paymentService');

// ============================================================================
// PUBLIC (authenticated user) — checkout
// ============================================================================

router.post('/checkout', auth, async (req, res) => {
  try {
    const { course_id } = req.body;
    if (!course_id) return res.status(400).json({ error: 'course_id required' });
    const result = await PaymentService.createCheckout(req.user.userId, course_id);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/my-orders', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT o.*, c.name AS course_name, c.icon AS course_icon
       FROM orders o
       JOIN courses c ON o.course_id = c.id
       WHERE o.user_id = ?
       ORDER BY o.created_at DESC`,
      [req.user.userId]
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/access/:courseId', auth, async (req, res) => {
  try {
    const hasAccess = await PaymentService.userHasAccess(req.user.userId, req.params.courseId);
    res.json({ has_access: hasAccess });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ============================================================================
// ADMIN
// ============================================================================

router.use('/admin', auth, admin);

// Settings
router.get('/admin/settings', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT id, provider, stripe_publishable_key,
        LENGTH(stripe_secret_key) AS secret_key_length,
        LENGTH(stripe_webhook_secret) AS webhook_length,
        success_url, cancel_url, is_live_mode, updated_at
       FROM payment_settings WHERE id = 1`
    );
    res.json(rows[0] || {});
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/admin/settings', async (req, res) => {
  try {
    const { provider, publishable_key, secret_key, webhook_secret, success_url, cancel_url, is_live_mode } = req.body;
    // Only overwrite keys if non-empty
    const updates = [];
    const params = [];
    if (provider) { updates.push('provider = ?'); params.push(provider); }
    if (publishable_key) { updates.push('stripe_publishable_key = ?'); params.push(publishable_key); }
    if (secret_key) { updates.push('stripe_secret_key = ?'); params.push(secret_key); }
    if (webhook_secret) { updates.push('stripe_webhook_secret = ?'); params.push(webhook_secret); }
    if (success_url) { updates.push('success_url = ?'); params.push(success_url); }
    if (cancel_url) { updates.push('cancel_url = ?'); params.push(cancel_url); }
    if (is_live_mode !== undefined) { updates.push('is_live_mode = ?'); params.push(is_live_mode); }

    if (updates.length > 0) {
      await db.query(`UPDATE payment_settings SET ${updates.join(', ')} WHERE id = 1`, params);
    }
    const [rows] = await db.query('SELECT * FROM payment_settings WHERE id = 1');
    res.json({ ...rows[0], stripe_secret_key: rows[0].stripe_secret_key ? '***' : null });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Revenue dashboard
router.get('/admin/revenue', async (req, res) => {
  try {
    const stats = await PaymentService.getRevenueStats();
    res.json(stats);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Orders list
router.get('/admin/orders', async (req, res) => {
  try {
    const { status, course_id, search, limit = 100 } = req.query;
    let q = `
      SELECT o.*, u.username, u.email, c.name AS course_name, c.icon AS course_icon
      FROM orders o
      JOIN users u ON o.user_id = u.id
      JOIN courses c ON o.course_id = c.id
      WHERE 1=1
    `;
    const params = [];
    if (status && status !== 'all') { q += ' AND o.status = ?'; params.push(status); }
    if (course_id) { q += ' AND o.course_id = ?'; params.push(course_id); }
    if (search) {
      q += ' AND (u.username LIKE ? OR u.email LIKE ? OR o.id LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    q += ' ORDER BY o.created_at DESC LIMIT ?';
    params.push(parseInt(limit));
    const [rows] = await db.query(q, params);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Manually mark an order as paid
router.post('/admin/orders/:id/mark-paid', async (req, res) => {
  try {
    const result = await PaymentService.markOrderPaid(req.params.id, { method: 'manual' });
    res.json(result);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

// Refund an order
router.post('/admin/orders/:id/refund', async (req, res) => {
  try {
    const { reason } = req.body;
    const result = await PaymentService.refundOrder(req.params.id, reason, req.user.userId);
    res.json(result);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

// Manually grant access (no payment)
router.post('/admin/grant-access', async (req, res) => {
  try {
    const { user_id, course_id, access_type } = req.body;
    if (!user_id || !course_id) return res.status(400).json({ error: 'user_id and course_id required' });
    await db.query(
      `INSERT INTO course_access (user_id, course_id, access_type, granted_at)
       VALUES (?, ?, ?, NOW())
       ON DUPLICATE KEY UPDATE access_type = VALUES(access_type), granted_at = NOW()`,
      [user_id, course_id, access_type || 'granted']
    );
    res.json({ message: 'Access granted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Revoke access
router.post('/admin/revoke-access', async (req, res) => {
  try {
    const { user_id, course_id } = req.body;
    if (!user_id || !course_id) return res.status(400).json({ error: 'user_id and course_id required' });
    await db.query(
      'DELETE FROM course_access WHERE user_id = ? AND course_id = ?',
      [user_id, course_id]
    );
    res.json({ message: 'Access revoked' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Access list
router.get('/admin/access', async (req, res) => {
  try {
    const { course_id, search, limit = 200 } = req.query;
    let q = `
      SELECT ca.*, u.username, u.email, c.name AS course_name, c.icon AS course_icon
      FROM course_access ca
      JOIN users u ON ca.user_id = u.id
      JOIN courses c ON ca.course_id = c.id
      WHERE 1=1
    `;
    const params = [];
    if (course_id) { q += ' AND ca.course_id = ?'; params.push(course_id); }
    if (search) {
      q += ' AND (u.username LIKE ? OR u.email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    q += ' ORDER BY ca.granted_at DESC LIMIT ?';
    params.push(parseInt(limit));
    const [rows] = await db.query(q, params);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ============================================================================
// STRIPE WEBHOOK
// ============================================================================

router.post('/webhook/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const config = await PaymentService.getConfig();
    if (config.provider !== 'stripe' || !config.stripe_webhook_secret) {
      return res.status(400).send('Webhook not configured');
    }
    const stripe = require('stripe')(config.stripe_secret_key);
    const sig = req.headers['stripe-signature'];

    let event;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, config.stripe_webhook_secret);
    } catch (err) {
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const orderId = session.client_reference_id || session.metadata?.order_id;
      if (orderId) {
        await PaymentService.markOrderPaid(orderId, {
          stripePaymentIntent: session.payment_intent,
          method: 'stripe',
        });
      }
    }

    res.json({ received: true });
  } catch (err) {
    console.error('Webhook error:', err);
    res.status(500).json({ error: err.message });
  }
});


// ═══════════════════════════════════════════════════════════════════
//  STRIPE CONNECT WEBHOOK — account.updated events
// ═══════════════════════════════════════════════════════════════════
router.post('/webhook/connect', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const config = await PaymentService.getConfig();
    if (config.provider !== 'stripe' || !config.stripe_webhook_secret) {
      return res.status(400).send('Webhook not configured');
    }
    const stripe = require('stripe')(config.stripe_secret_key);
    const sig = req.headers['stripe-signature'];
    let event;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, config.stripe_webhook_secret);
    } catch (err) {
      return res.status(400).send('Webhook Error: ' + err.message);
    }

    if (event.type === 'account.updated') {
      const acc = event.data.object;
      const ConnectService = require('../services/connectService');
      try {
        await ConnectService.syncAccount(acc.id);
        console.log('[connect webhook] account.updated', acc.id,
          '· payouts:', acc.payouts_enabled, '· charges:', acc.charges_enabled);
      } catch (e) { console.error('connect webhook sync failed:', e.message); }
    }

    res.json({ received: true });
  } catch (err) {
    console.error('connect webhook error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
