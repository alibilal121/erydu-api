const db = require('../config/database');

/**
 * Payment service — uses Stripe if keys are set, otherwise manual mode.
 */
class PaymentService {
  static async getConfig() {
    const [rows] = await db.query('SELECT * FROM payment_settings WHERE id = 1');
    return rows[0] || { provider: 'disabled' };
  }

  /**
   * Create an order and (if Stripe enabled) a checkout session.
   */
  static async createCheckout(userId, courseId, opts = {}) {
    // Verify course
    const [cRows] = await db.query(
      'SELECT id, name, price, currency, is_free FROM courses WHERE id = ?',
      [courseId]
    );
    if (cRows.length === 0) throw new Error('Course not found');
    const course = cRows[0];

    // Check if user already has access
    const [aRows] = await db.query(
      'SELECT id FROM course_access WHERE user_id = ? AND course_id = ?',
      [userId, courseId]
    );
    if (aRows.length > 0) throw new Error('You already have access to this course');

    // Free course → grant immediately
    if (course.is_free || course.price <= 0) {
      return PaymentService._grantAccess(userId, courseId, 'free', null);
    }

    // Create order record
    const orderId = 'ord_' + Date.now() + '_' + Math.round(Math.random() * 1e5);
    const config = await PaymentService.getConfig();

    await db.query(
      `INSERT INTO orders (id, user_id, course_id, amount, currency, status, payment_method)
       VALUES (?, ?, ?, ?, ?, 'pending', ?)`,
      [orderId, userId, courseId, course.price, course.currency,
       config.provider === 'stripe' ? 'stripe' : 'manual']
    );

    // If Stripe is disabled → return manual URL
    if (opts.forceManual || config.provider !== 'stripe' || !config.stripe_secret_key) {
      return {
        order_id: orderId,
        method: 'manual',
        message: 'Stripe not configured. Ask admin to grant access manually.',
        amount: course.price,
        currency: course.currency,
        course_name: course.name,
      };
    }

    // Real Stripe checkout
    try {
      const stripe = require('stripe')(config.stripe_secret_key);

      const session = await stripe.checkout.sessions.create({
        mode: 'payment',
        payment_method_types: ['card'],
        line_items: [{
          price_data: {
            currency: course.currency.toLowerCase(),
            product_data: { name: course.name },
            unit_amount: Math.round(course.price * 100),
          },
          quantity: 1,
        }],
        success_url: config.success_url + `&order=${orderId}`,
        cancel_url: config.cancel_url + `&order=${orderId}`,
        client_reference_id: orderId,
        metadata: {
          user_id: String(userId),
          course_id: courseId,
          order_id: orderId,
        },
      });

      await db.query(
        'UPDATE orders SET stripe_session_id = ? WHERE id = ?',
        [session.id, orderId]
      );

      return {
        order_id: orderId,
        method: 'stripe',
        checkout_url: session.url,
        session_id: session.id,
        amount: course.price,
        currency: course.currency,
        course_name: course.name,
      };
    } catch (err) {
      console.error('Stripe error:', err);
      await db.query(
        "UPDATE orders SET status = 'failed' WHERE id = ?",
        [orderId]
      );
      throw new Error('Stripe checkout failed: ' + err.message);
    }
  }

  /**
   * Mark order as paid + grant access.
   */
  /**
   * Marketplace book checkout — parallel to createCheckout but for
   * marketplace_books instead of courses.
   */
  static async createBookCheckout(userId, bookId, opts = {}) {
    const { couponCode = null } = opts;
    const [[book]] = await db.query(
      'SELECT id, creator_id, title_ar, title_en, price, currency, is_free, status FROM marketplace_books WHERE id = ?',
      [bookId]
    );
    if (!book) throw new Error('Book not found');
    if (book.status !== 'published') throw new Error('Book is not available');

    const [[existing]] = await db.query(
      'SELECT id FROM marketplace_purchases WHERE user_id = ? AND book_id = ?',
      [userId, bookId]
    );
    if (existing) return { method: 'owned', owned: true };

    // Validate coupon if provided (for paid books only)
    let coupon = null;
    let discountedPrice = Number(book.price);
    if (couponCode) {
      try {
        const MarketplaceService = require('./marketplaceService');
        coupon = await MarketplaceService.validateCoupon(couponCode, bookId, userId, Number(book.price));
        discountedPrice = coupon.final_total;
      } catch (e) {
        throw new Error('Coupon: ' + e.message);
      }
    }

    // Free → grant immediately
    if (book.is_free) {
      const mkt = require('./marketplaceService');
      await mkt.grantPurchase(userId, bookId, { amount: 0, currency: book.currency || 'IQD' });
      return { order_id: null, method: 'free', message: 'Book added to your library' };
    }

    // A catalog book with no individual price is Pro-only, NOT free.
    // Avoid creating zero-value orders or representing Pro access as a sale.
    if (Number(book.price) <= 0) {
      const Subs = require('./subscriptionService');
      if (!(await Subs.isPro(userId))) {
        return { method: 'pro', requires_pro: true, message: 'Erydu Pro membership required' };
      }
      const mkt = require('./marketplaceService');
      return mkt.addProBook(userId, bookId);
    }

    // Pro subscribers add premium books to a revocable personal shelf;
    // legacy individual purchases continue through this same PaymentService
    // (web/manual where permitted), retaining permanent ownership.
    const MarketplaceService = require('./marketplaceService');
    const Subs = require('./subscriptionService');
    if (await Subs.isPro(userId)) return MarketplaceService.addProBook(userId, bookId);

    const orderId = 'ord_bk_' + Date.now() + '_' + Math.round(Math.random() * 1e5);
    const config = await PaymentService.getConfig();
    await db.query(
      "INSERT INTO orders (id, user_id, course_id, book_id, amount, currency, coupon_id, discount_amount, status, payment_method) " +
      "VALUES (?, ?, NULL, ?, ?, ?, ?, ?, 'pending', ?)",
      [orderId, userId, bookId, discountedPrice, book.currency, coupon ? coupon.coupon_id : null, coupon ? coupon.discount : null, config.provider === 'stripe' ? 'stripe' : 'manual']
    );

    if (opts.forceManual || config.provider !== 'stripe' || !config.stripe_secret_key) {
      return {
        order_id: orderId,
        method: 'manual',
        amount: discountedPrice,
        currency: book.currency,
        book_title: book.title_ar || book.title_en,
        coupon: coupon ? { code: coupon.code, discount: coupon.discount } : null,
        message: 'Stripe not configured. Ask admin to grant access manually.',
      };
    }

    try {
      const ConnectService = require('./connectService');
      const stripe = require('stripe')(config.stripe_secret_key);
      const successBase = config.success_url || 'https://marketplace.erydu.com/?paid=1';
      const cancelBase  = config.cancel_url  || 'https://marketplace.erydu.com/';

      // Get book + creator for Connect-aware routing
      const [[bookRow]] = await db.query(
        'SELECT id, creator_id, title_ar, title_en, price, currency FROM marketplace_books WHERE id = ?',
        [bookId]
      );
      const [[settings]] = await db.query('SELECT * FROM marketplace_settings WHERE id = 1');
      const commissionPct = Number(settings?.default_commission_pct || 20);

      const sessionParams = {
        mode: 'payment',
        payment_method_types: ['card'],
        line_items: [{
          price_data: {
            currency: (book.currency || 'usd').toLowerCase(),
            product_data: { name: book.title_ar || book.title_en || 'Book' },
            unit_amount: Math.round(discountedPrice * 100),
          },
          quantity: 1,
        }],
        client_reference_id: orderId,
        metadata: { order_id: orderId, book_id: bookId, user_id: String(userId), coupon_code: coupon ? coupon.code : '', discount: coupon ? String(coupon.discount) : '' },
        success_url: successBase + (successBase.indexOf('?') !== -1 ? '&' : '?') + 'order=' + orderId,
        cancel_url: cancelBase,
      };

      // If teacher has a Connect account → destination charge
      const connectReady = bookRow ? await ConnectService.isPayoutReady(bookRow.creator_id) : false;
      if (connectReady) {
        const acct = await ConnectService.getAccountForUser(bookRow.creator_id);
        const feeMinor = Math.round(Number(book.price) * commissionPct / 100 * 100);
        sessionParams.payment_intent_data = {
          application_fee_amount: feeMinor,
          transfer_data: { destination: acct.stripe_account_id },
          metadata: { order_id: orderId, book_id: bookId, commission_pct: String(commissionPct) },
        };
        console.log('[connect] destination charge →', acct.stripe_account_id, '· fee', feeMinor, 'minor');
      } else {
        console.log('[connect] manual mode — teacher not connected yet');
      }

      const session = await stripe.checkout.sessions.create(sessionParams);
      await db.query('UPDATE orders SET stripe_session_id = ? WHERE id = ?', [session.id, orderId]);
      return { order_id: orderId, method: 'stripe', url: session.url, connect: connectReady, coupon: coupon ? { code: coupon.code, discount: coupon.discount } : null };
    } catch (e) {
      throw new Error('Stripe error: ' + e.message);
    }
  }

  /**
   * Bundle checkout — mirrors createBookCheckout but for a bundle of books.
   */
  static async createBundleCheckout(userId, bundleId, opts = {}) {
    const { couponCode = null } = opts;
    const MarketplaceService = require('./marketplaceService');

    const bundle = await MarketplaceService.getBundleFull(bundleId);
    if (!bundle) throw new Error('Bundle not found');
    if (bundle.status !== 'published') throw new Error('Bundle is not available');

    // Already own it?
    const alreadyOwns = await MarketplaceService.hasPurchasedBundle(userId, bundleId);
    if (alreadyOwns) throw new Error('You already own this bundle');

    let coupon = null;
    let discountedPrice = Number(bundle.price);
    if (couponCode) {
      try {
        // Coupon valid on the bundle's total books? We validate against bundle price
        coupon = await MarketplaceService.validateCoupon(couponCode, bundle.books[0]?.id || null, userId, Number(bundle.price));
        discountedPrice = coupon.final_total;
      } catch (e) {
        throw new Error('Coupon: ' + e.message);
      }
    }

    // Free → grant immediately
    if (discountedPrice <= 0) {
      await MarketplaceService.grantBundlePurchase(userId, bundleId, { amount: 0, currency: bundle.currency });
      return { order_id: null, method: 'free', message: 'Bundle added to your library' };
    }

    const orderId = 'ord_bd_' + Date.now() + '_' + Math.round(Math.random() * 1e5);
    const config = await PaymentService.getConfig();
    await db.query(
      `INSERT INTO orders (id, user_id, course_id, book_id, bundle_id, amount, currency, coupon_id, discount_amount, status, payment_method)
       VALUES (?, ?, NULL, NULL, ?, ?, ?, ?, ?, 'pending', ?)`,
      [orderId, userId, bundleId, discountedPrice, bundle.currency,
       coupon ? coupon.coupon_id : null, coupon ? coupon.discount : null,
       config.provider === 'stripe' ? 'stripe' : 'manual']
    );

    if (opts.forceManual || config.provider !== 'stripe' || !config.stripe_secret_key) {
      return {
        order_id: orderId,
        method: 'manual',
        amount: discountedPrice,
        currency: bundle.currency,
        bundle_title: bundle.title_ar || bundle.title_en,
        coupon: coupon ? { code: coupon.code, discount: coupon.discount } : null,
        message: 'Stripe not configured. Ask admin to confirm payment.',
      };
    }

    try {
      const ConnectService = require('./connectService');
      const stripe = require('stripe')(config.stripe_secret_key);
      const base = config.success_url || 'https://marketplace.erydu.com/?paid=1';
      const cancel = config.cancel_url || 'https://marketplace.erydu.com/';

      const sessionParams = {
        mode: 'payment',
        payment_method_types: ['card'],
        line_items: [{
          price_data: {
            currency: (bundle.currency || 'usd').toLowerCase(),
            product_data: { name: bundle.title_ar || bundle.title_en || 'Bundle' },
            unit_amount: Math.round(discountedPrice * 100),
          },
          quantity: 1,
        }],
        client_reference_id: orderId,
        metadata: { order_id: orderId, bundle_id: bundleId, user_id: String(userId) },
        success_url: base + (base.indexOf('?') !== -1 ? '&' : '?') + 'order=' + orderId,
        cancel_url: cancel,
      };

      const connectReady = await ConnectService.isPayoutReady(bundle.creator_id);
      if (connectReady) {
        const acct = await ConnectService.getAccountForUser(bundle.creator_id);
        const [[settings]] = await db.query('SELECT default_commission_pct FROM marketplace_settings WHERE id = 1');
        const pct = Number(settings?.default_commission_pct || 20);
        sessionParams.payment_intent_data = {
          application_fee_amount: Math.round(discountedPrice * pct / 100 * 100),
          transfer_data: { destination: acct.stripe_account_id },
          metadata: { order_id: orderId, bundle_id: bundleId, commission_pct: String(pct) },
        };
      }

      const session = await stripe.checkout.sessions.create(sessionParams);
      await db.query('UPDATE orders SET stripe_session_id = ? WHERE id = ?', [session.id, orderId]);
      return { order_id: orderId, method: 'stripe', url: session.url };
    } catch (e) {
      throw new Error('Stripe error: ' + e.message);
    }
  }

  static async markOrderPaid(orderId, { stripePaymentIntent = null, method = 'manual' } = {}) {
    const [oRows] = await db.query('SELECT * FROM orders WHERE id = ?', [orderId]);
    if (oRows.length === 0) throw new Error('Order not found');
    const order = oRows[0];

    if (order.status === 'paid') return { message: 'Already paid' };
    if (order.status === 'refunded') throw new Error('Order was refunded');

    // One winner: only the call that flips the status goes on to grant access,
    // so two webhook deliveries at the same moment cannot both pay it out.
    const [upd] = await db.query(
      `UPDATE orders SET status = 'paid', paid_at = NOW(),
        stripe_payment_intent = COALESCE(?, stripe_payment_intent),
        payment_method = COALESCE(?, payment_method)
       WHERE id = ? AND status IN ('pending','failed','cancelled')`,
      [stripePaymentIntent, method, orderId]
    );
    if (!upd || upd.affectedRows === 0) return { message: 'Already paid' };

    await PaymentService._grantAccess(order.user_id, order.course_id, 'paid', orderId);

    // Fire-and-forget receipt email (never blocks the order)
    setImmediate(() => {
      PaymentService._sendReceiptEmail(order).catch((e) =>
        console.error('receipt email:', e.message));
    });

    return { message: 'Order marked paid', order_id: orderId };
  }

  /** Send the receipt email for a paid order. */
  static async _sendReceiptEmail(order) {
    try {
      const db = require('../config/database');
      const MailService = require('./mailService');

      // Look up the buyer + course
      const [[user]] = await db.query(
        'SELECT id, email, username FROM users WHERE id = ?',
        [order.user_id]
      );
      if (!user || !user.email) return;

      const [[course]] = await db.query(
        'SELECT id, name AS title FROM courses WHERE id = ?',
        [order.course_id]
      );

      const amountCents = Number(order.amount_cents || order.amount || 0);
      const currency = order.currency || 'USD';
      const amountLabel =
        (amountCents / 100).toFixed(2) + ' ' + currency;

      await MailService.sendPurchaseReceipt(user.email, {
        username: user.username,
        courseTitle: course?.title || ('Course #' + order.course_id),
        amount: amountLabel,
        orderId: order.id,
        courseUrl:
          (process.env.APP_URL || 'https://realtime.erydu.com') +
          '/learn/course/' + order.course_id,
        userId: user.id,
      });
    } catch (e) {
      console.error('_sendReceiptEmail:', e.message);
    }
    // ── Marketplace hook ──
    try {
      const [[_mktOrder]] = await db.query('SELECT * FROM orders WHERE id = ?', [order.id]);
      if (_mktOrder && _mktOrder.book_id) {
        const _mkt = require('./marketplaceService');
        await _mkt.onOrderPaid(_mktOrder);
      }
    } catch (_e) { console.error('marketplace onOrderPaid failed:', _e); }
  }

  static async refundOrder(orderId, reason, adminUserId) {
    const [oRows] = await db.query('SELECT * FROM orders WHERE id = ?', [orderId]);
    if (oRows.length === 0) throw new Error('Order not found');
    const order = oRows[0];

    if (order.status !== 'paid') throw new Error('Only paid orders can be refunded');

    const config = await PaymentService.getConfig();
    // Real Stripe money goes back first. If that fails the order stays paid,
    // so the database never says "refunded" while the customer still has paid.
    if (config.provider === 'stripe' && order.stripe_payment_intent && config.stripe_secret_key) {
      try {
        const stripe = require('stripe')(config.stripe_secret_key);
        await stripe.refunds.create(
          { payment_intent: order.stripe_payment_intent },
          { idempotencyKey: 'refund_' + orderId }
        );
      } catch (err) {
        console.error('Stripe refund failed:', err.message);
        throw new Error('Stripe refund failed: ' + err.message);
      }
    }

    return PaymentService._applyRefund(order, reason, adminUserId);
  }

  /** Local side of a refund (status, refunds row, access). Runs once per order. */
  static async _applyRefund(order, reason, adminUserId) {
    const [upd] = await db.query(
      "UPDATE orders SET status = 'refunded' WHERE id = ? AND status = 'paid'",
      [order.id]
    );
    if (!upd || upd.affectedRows === 0) return { message: 'Already refunded' };

    await db.query(
      'INSERT INTO refunds (order_id, amount, reason, refunded_by) VALUES (?, ?, ?, ?)',
      [order.id, order.amount, reason || null, adminUserId || null]
    );

    let refundId = null;
    if (order.course_id) {
      // Revoke access
      await db.query(
        'DELETE FROM course_access WHERE user_id = ? AND course_id = ? AND access_type != "admin"',
        [order.user_id, order.course_id]
      );
    }

    // Marketplace book / bundle: take the book back and stop the creator's earning.
    if (order.book_id || order.bundle_id) {
      try {
        if (order.book_id) {
          const [[book]] = await db.query('SELECT creator_id FROM marketplace_books WHERE id = ?', [order.book_id]);
          refundId = 'rf_' + require('crypto').randomBytes(10).toString('hex');
          await db.query(
            `INSERT INTO marketplace_refunds (id, order_id, book_id, buyer_id, creator_id, amount, currency, reason, refunded_by)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [refundId, order.id, order.book_id, order.user_id, book ? book.creator_id : 0, order.amount,
             order.currency || 'USD', reason || null, adminUserId || 0]
          );
          await db.query('DELETE FROM marketplace_purchases WHERE user_id = ? AND book_id = ?', [order.user_id, order.book_id]);
        }
        if (order.bundle_id) {
          await db.query('DELETE FROM marketplace_bundle_purchases WHERE order_id = ?', [order.id]);
          await db.query('DELETE FROM marketplace_purchases WHERE order_id = ?', [order.id]);
        }
        // An earning that was not paid out yet is cancelled; a paid-out one stays and needs a manual clawback.
        const [del] = await db.query('DELETE FROM creator_earnings WHERE order_id = ? AND paid_at IS NULL', [order.id]);
        const [[paid]] = await db.query('SELECT COUNT(*) AS n FROM creator_earnings WHERE order_id = ? AND paid_at IS NOT NULL', [order.id]);
        if (paid && Number(paid.n) > 0) console.warn('[refund] order', order.id, 'was already paid out to the creator: manual clawback needed');
        void del;
      } catch (e) {
        console.error('[refund] marketplace cleanup failed for', order.id, e.message);
      }
    }

    return { message: 'Refund processed', refund_id: refundId };
  }

  /**
   * Stripe webhook events, de-duplicated by event id. Returns a short status
   * string for logs / tests. Safe to call twice with the same event.
   */
  static async handleStripeEvent(event) {
    const fresh = await PaymentService._recordEvent(event);
    if (!fresh) return 'duplicate';
    const finish = (status, detail) => PaymentService._finishEvent(event.id, status, detail);
    try {
      const obj = event.data && event.data.object;
      if (!obj) { await finish('rejected', 'no object'); return 'rejected'; }

      // Pro memberships: the subscription object is the source of truth.
      if (/^customer\.subscription\.(created|updated|deleted)$/.test(event.type)) {
        const r = await require('./subscriptionService').syncFromStripe(obj, event.created);
        await finish('done', r.skipped || r.status);
        return 'subscription';
      }
      if (event.type.startsWith('checkout.session.') && obj.mode === 'subscription') {
        // Nothing to grant here: access follows customer.subscription.* events.
        // An expired / unfinished subscription checkout has no order to close.
        await finish('done', 'subscription checkout');
        return 'subscription';
      }

      if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
        const orderId = obj.client_reference_id || (obj.metadata && obj.metadata.order_id);
        if (!orderId) { await finish('rejected', 'no order id'); return 'rejected'; }
        // Delayed payment methods complete the session before the money arrives.
        if (obj.payment_status && obj.payment_status !== 'paid') { await finish('done', 'waiting: ' + obj.payment_status); return 'waiting'; }
        const [[order]] = await db.query('SELECT id, amount, currency FROM orders WHERE id = ?', [orderId]);
        if (!order) { await finish('rejected', 'order not found'); return 'rejected'; }
        if (obj.amount_total != null &&
            (obj.amount_total !== Math.round(Number(order.amount) * 100) ||
             String(obj.currency || '').toLowerCase() !== String(order.currency || '').toLowerCase())) {
          console.error('[stripe webhook] amount mismatch for', orderId, obj.amount_total, obj.currency);
          await finish('rejected', 'amount or currency mismatch');
          return 'rejected';
        }
        await PaymentService.markOrderPaid(orderId, { stripePaymentIntent: obj.payment_intent, method: 'stripe' });
        await finish('done');
        return 'paid';
      }

      if (event.type === 'checkout.session.async_payment_failed' || event.type === 'checkout.session.expired') {
        const orderId = obj.client_reference_id || (obj.metadata && obj.metadata.order_id);
        if (orderId) {
          const next = event.type === 'checkout.session.expired' ? 'cancelled' : 'failed';
          await db.query("UPDATE orders SET status = ? WHERE id = ? AND status = 'pending'", [next, orderId]);
        }
        await finish('done');
        return 'closed';
      }

      if (event.type === 'charge.refunded') {
        // Refund made in the Stripe dashboard: mirror it here (full refunds only).
        const full = obj.amount_refunded != null && obj.amount != null && obj.amount_refunded >= obj.amount;
        if (obj.payment_intent && full) {
          const [[order]] = await db.query('SELECT * FROM orders WHERE stripe_payment_intent = ? LIMIT 1', [obj.payment_intent]);
          if (order) await PaymentService._applyRefund(order, 'Refunded in Stripe', null);
        }
        await finish('done', full ? null : 'partial refund ignored');
        return 'refunded';
      }

      await finish('done', 'ignored');
      return 'ignored';
    } catch (err) {
      // Forget the event so Stripe's retry is processed instead of skipped.
      try { await db.query('DELETE FROM payment_events WHERE event_id = ?', [event.id]); } catch (_) { /* table missing */ }
      throw err;
    }
  }

  // payment_events may not exist until the migration is applied: then behave as before.
  static async _recordEvent(event) {
    if (!event || !event.id) return true;
    try {
      const [res] = await db.query(
        'INSERT IGNORE INTO payment_events (event_id, type) VALUES (?, ?)',
        [event.id, String(event.type || '').slice(0, 100)]
      );
      return !res || res.affectedRows > 0;
    } catch (e) {
      if (e && (e.code === 'ER_NO_SUCH_TABLE' || e.errno === 1146)) return true;
      throw e;
    }
  }

  static async _finishEvent(eventId, status, detail) {
    if (!eventId) return;
    try {
      await db.query(
        'UPDATE payment_events SET status = ?, detail = ?, processed_at = NOW() WHERE event_id = ?',
        [status, detail || null, eventId]
      );
    } catch (_) { /* table missing or transient: the order state is already correct */ }
  }

  static async _grantAccess(userId, courseId, accessType, orderId) {
    if (!courseId) {
      return { order_id: orderId, method: accessType === 'free' ? 'free' : 'paid', granted: true };
    }
    await db.query(
      `INSERT INTO course_access (user_id, course_id, access_type, granted_at)
       VALUES (?, ?, ?, NOW())
       ON DUPLICATE KEY UPDATE access_type = VALUES(access_type), granted_at = NOW()`,
      [userId, courseId, accessType]
    );
    return {
      order_id: orderId,
      method: accessType === 'free' ? 'free' : 'paid',
      granted: true,
    };
  }

  static async userHasAccess(userId, courseId) {
    const [rows] = await db.query(
      `SELECT 1 FROM course_access WHERE user_id = ? AND course_id = ?
       AND (expires_at IS NULL OR expires_at > NOW())`,
      [userId, courseId]
    );
    return rows.length > 0;
  }

  /**
   * Revenue dashboard stats.
   */
  static async getRevenueStats() {
    const [[{ total_revenue }]] = await db.query(
      "SELECT COALESCE(SUM(amount), 0) AS total_revenue FROM orders WHERE status = 'paid'"
    );
    const [[{ total_refunded }]] = await db.query(
      'SELECT COALESCE(SUM(amount), 0) AS total_refunded FROM refunds'
    );
    const [[{ paid_orders }]] = await db.query(
      "SELECT COUNT(*) AS paid_orders FROM orders WHERE status = 'paid'"
    );
    const [[{ pending_orders }]] = await db.query(
      "SELECT COUNT(*) AS pending_orders FROM orders WHERE status = 'pending'"
    );
    const [[{ active_grants }]] = await db.query(
      'SELECT COUNT(*) AS active_grants FROM course_access'
    );

    // Last 30 days daily revenue
    const [daily] = await db.query(`
      SELECT DATE(paid_at) AS date, COUNT(*) AS orders, SUM(amount) AS revenue
      FROM orders
      WHERE status = 'paid' AND paid_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
      GROUP BY DATE(paid_at)
      ORDER BY date ASC
    `);

    // Top selling courses
    const [top_courses] = await db.query(`
      SELECT c.id, c.name, c.icon, c.price,
        COUNT(o.id) AS sales,
        COALESCE(SUM(o.amount), 0) AS revenue
      FROM courses c
      LEFT JOIN orders o ON o.course_id = c.id AND o.status = 'paid'
      WHERE c.is_free = FALSE AND c.price > 0
      GROUP BY c.id
      ORDER BY revenue DESC
      LIMIT 10
    `);

    return {
      total_revenue: parseFloat(total_revenue),
      total_refunded: parseFloat(total_refunded),
      net_revenue: parseFloat(total_revenue) - parseFloat(total_refunded),
      paid_orders,
      pending_orders,
      active_grants,
      daily,
      top_courses,
    };
  }
}

module.exports = PaymentService;
