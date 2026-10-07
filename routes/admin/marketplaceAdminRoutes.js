const express = require('express');
const router = express.Router();
const auth = require('../../middleware/auth');
const admin = require('../../middleware/adminOnly');
const db = require('../../config/database');
const svc = require('../../services/marketplaceService');

const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
router.use(auth, admin);

router.get('/pending', wrap(async (req, res) => {
  const [rows] = await db.query(
    'SELECT b.*, u.username AS creator_name, u.email AS creator_email, g.name_en AS grade_name, s.name_en AS subject_name ' +
    'FROM marketplace_books b JOIN users u ON u.id = b.creator_id ' +
    'LEFT JOIN school_grades g ON g.id = b.grade_id LEFT JOIN school_subjects s ON s.id = b.subject_id ' +
    'WHERE b.status = "pending" ORDER BY b.submitted_at ASC'
  );
  res.json(rows);
}));

router.get('/books', wrap(async (req, res) => {
  const { status } = req.query; const where = []; const params = [];
  if (status) { where.push('b.status = ?'); params.push(status); }
  const [rows] = await db.query(
    'SELECT b.*, u.username AS creator_name, g.name_en AS grade_name, s.name_en AS subject_name, ' +
    '(SELECT COUNT(*) FROM marketplace_book_lessons WHERE book_id = b.id) AS lesson_count ' +
    'FROM marketplace_books b JOIN users u ON u.id = b.creator_id ' +
    'LEFT JOIN school_grades g ON g.id = b.grade_id LEFT JOIN school_subjects s ON s.id = b.subject_id ' +
    (where.length ? 'WHERE ' + where.join(' AND ') + ' ' : '') + 'ORDER BY b.updated_at DESC LIMIT 500', params
  );
  res.json(rows);
}));

router.get('/books/:id/verify', wrap(async (req, res) => {
  const id = req.params.id;
  const [[book]] = await db.query('SELECT * FROM marketplace_books WHERE id = ?', [id]);
  if (!book) return res.status(404).json({ error: 'Book not found' });
  const [lessons] = await db.query(
    'SELECT id, title_ar, title_en, game_type, status, LENGTH(content_json) AS draft_size, LENGTH(content_json_published) AS pub_size, exercise_block_count ' +
    'FROM marketplace_book_lessons WHERE book_id = ? ORDER BY rank_order', [id]
  );
  const problems = [];
  if (lessons.length === 0) problems.push('No lessons');
  lessons.forEach((l, i) => {
    if (!l.game_type) problems.push('Lesson #' + (i+1) + ' has no game_type');
    if (!l.draft_size && !l.pub_size) problems.push('Lesson #' + (i+1) + ' has no content');
    if ((l.exercise_block_count || 0) < 1) problems.push('Lesson #' + (i+1) + ' has 0 exercise blocks');
  });
  res.json({ book: { id: book.id, title_ar: book.title_ar, title_en: book.title_en, status: book.status, price: book.price },
    lesson_count: lessons.length, lessons, problems, ready: problems.length === 0 });
}));

router.post('/books/:id/approve', wrap(async (req, res) => {
  const id = req.params.id; const { commission_pct } = req.body || {};
  const [[book]] = await db.query(
    'SELECT b.*, u.email AS creator_email, u.username AS creator_username FROM marketplace_books b JOIN users u ON u.id = b.creator_id WHERE b.id = ?',
    [id]
  );
  if (!book) return res.status(404).json({ error: 'Book not found' });
  await db.query('UPDATE marketplace_book_lessons SET content_json_published = content_json, status = "published", published_at = NOW() WHERE book_id = ? AND content_json IS NOT NULL AND status != "published"', [id]);
  await db.query('UPDATE marketplace_books SET status = "published", approved_at = NOW(), approved_by = ?, rejection_reason = NULL, commission_pct = COALESCE(?, commission_pct) WHERE id = ?',
    [req.user.userId, commission_pct != null ? commission_pct : null, id]);

  // Fire notification to the creator
  try {
    const notify = require('../../services/notificationService').notify;
    await notify(book.creator_id, {
      type: 'marketplace_book_approved',
      category: 'marketplace',
      override: {
        title: 'Your book is live',
        body: `"${book.title_ar || book.title_en}" was approved and is now for sale.`,
        icon: '✅',
        action_url: `/marketplace/books/${id}/edit`,
      },
      channels: ['push', 'in_app'],
    });
  } catch (e) { console.error('notify approve failed:', e.message); }

  // Email to creator
  try {
    const MailService = require('../../services/mailService');
    const base = process.env.APP_URL || 'https://realtime.erydu.com';
    await MailService.sendBookApproved(book.creator_email, {
      username: book.creator_username,
      bookTitle: book.title_ar || book.title_en,
      bookUrl: base + '/admin/marketplace/books/' + id + '/edit',
      userId: book.creator_id,
    });
  } catch (e) { console.error('approve email:', e.message); }

  res.json({ ok: true, status: 'published' });
}));

router.post('/books/:id/reject', wrap(async (req, res) => {
  const { reason } = req.body || {};
  if (!reason) return res.status(400).json({ error: 'reason required' });
  const [[book]] = await db.query(
    'SELECT b.id, b.creator_id, b.title_ar, b.title_en, u.email AS creator_email, u.username AS creator_username FROM marketplace_books b JOIN users u ON u.id = b.creator_id WHERE b.id = ?',
    [req.params.id]
  );
  if (!book) return res.status(404).json({ error: 'Book not found' });
  await db.query('UPDATE marketplace_books SET status = "rejected", rejection_reason = ? WHERE id = ?', [reason, req.params.id]);

  try {
    const notify = require('../../services/notificationService').notify;
    await notify(book.creator_id, {
      type: 'marketplace_book_rejected',
      category: 'marketplace',
      override: {
        title: 'Your book needs changes',
        body: `"${book.title_ar || book.title_en}" was not approved: ${reason}`,
        icon: '⚠️',
        action_url: `/marketplace/books/${req.params.id}/edit`,
      },
      channels: ['push', 'in_app'],
    });
  } catch (e) { console.error('notify reject failed:', e.message); }

  // Email to creator
  try {
    const MailService = require('../../services/mailService');
    const base = process.env.APP_URL || 'https://realtime.erydu.com';
    await MailService.sendBookRejected(book.creator_email, {
      username: book.creator_username,
      bookTitle: book.title_ar || book.title_en,
      reason,
      bookUrl: base + '/admin/marketplace/books/' + req.params.id + '/edit',
      userId: book.creator_id,
    });
  } catch (e) { console.error('reject email:', e.message); }

  res.json({ ok: true, status: 'rejected' });
}));

router.get('/creators', wrap(async (req, res) => {
  const [rows] = await db.query(
    'SELECT u.id, u.username, u.email, u.role, u.created_at, u.suspended_at, u.suspended_reason, cp.verified, cp.verified_at, cp.payout_method, ' +
    '(SELECT COUNT(*) FROM marketplace_books WHERE creator_id = u.id) AS book_count, ' +
    '(SELECT COUNT(*) FROM marketplace_books WHERE creator_id = u.id AND status = "published") AS published_count ' +
    'FROM users u LEFT JOIN creator_profiles cp ON cp.user_id = u.id ' +
    'WHERE u.role IN ("teacher","developer","admin") ORDER BY u.created_at DESC'
  );
  res.json(rows);
}));

router.post('/creators/:id/verify', wrap(async (req, res) => {
  const userId = parseInt(req.params.id);
  await db.query('INSERT INTO creator_profiles (user_id, verified, verified_at, verified_by) VALUES (?, 1, NOW(), ?) ' +
    'ON DUPLICATE KEY UPDATE verified = 1, verified_at = NOW(), verified_by = VALUES(verified_by)', [userId, req.user.userId]);
  res.json({ ok: true });
}));

router.get('/earnings', wrap(async (req, res) => {
  const [rows] = await db.query(
    'SELECT ce.*, u.username AS creator_name, b.title_ar AS book_title_ar, b.title_en AS book_title_en ' +
    'FROM creator_earnings ce JOIN users u ON u.id = ce.creator_id JOIN marketplace_books b ON b.id = ce.book_id ' +
    'ORDER BY ce.created_at DESC LIMIT 1000'
  );
  res.json(rows);
}));

router.post('/payouts/mark-paid', wrap(async (req, res) => {
  const { earning_ids, reference } = req.body || {};
  if (!Array.isArray(earning_ids) || !earning_ids.length) return res.status(400).json({ error: 'earning_ids required' });
  const ph = earning_ids.map(() => '?').join(',');
  await db.query('UPDATE creator_earnings SET paid_at = NOW(), paid_by = ?, payout_reference = ? WHERE id IN (' + ph + ') AND paid_at IS NULL',
    [req.user.userId, reference || null, ...earning_ids]);
  res.json({ ok: true });
}));

router.get('/settings', wrap(async (req, res) => {
  const [[row]] = await db.query('SELECT * FROM marketplace_settings WHERE id = 1');
  res.json(row || {});
}));

router.put('/settings', wrap(async (req, res) => {
  const d = req.body || {}; const fields = []; const params = [];
  const map = { default_commission_pct: d.default_commission_pct, min_price: d.min_price, max_price: d.max_price,
    currency: d.currency, allow_free: d.allow_free != null ? (d.allow_free ? 1 : 0) : undefined,
    require_verification: d.require_verification != null ? (d.require_verification ? 1 : 0) : undefined };
  for (const [k, v] of Object.entries(map)) if (v !== undefined) { fields.push(k + ' = ?'); params.push(v); }
  if (fields.length) await db.query('UPDATE marketplace_settings SET ' + fields.join(', ') + ' WHERE id = 1', params);
  const [[row]] = await db.query('SELECT * FROM marketplace_settings WHERE id = 1');
  res.json(row);
}));


// ═══════════════════════════════════════════════════════════════════
//  M5 — Admin ops
// ═══════════════════════════════════════════════════════════════════

// ── Featured curator ────────────────────────────────────────────────
router.get('/featured', wrap(async (req, res) => {
  const [rows] = await db.query(
    `SELECT b.id, b.title_ar, b.title_en, b.cover_url, b.is_featured, b.featured_rank,
            b.status, u.username AS creator_name
     FROM marketplace_books b JOIN users u ON u.id = b.creator_id
     WHERE b.is_featured = 1
     ORDER BY COALESCE(b.featured_rank, 999), b.updated_at DESC`
  );
  res.json(rows);
}));

router.post('/books/:id/feature', wrap(async (req, res) => {
  const { is_featured, featured_rank } = req.body || {};
  await db.query(
    'UPDATE marketplace_books SET is_featured = ?, featured_rank = ? WHERE id = ?',
    [is_featured ? 1 : 0, featured_rank != null ? featured_rank : null, req.params.id]
  );
  res.json({ ok: true });
}));

router.post('/featured/reorder', wrap(async (req, res) => {
  const { order } = req.body || {}; // array of book ids
  if (!Array.isArray(order)) return res.status(400).json({ error: 'order[] required' });
  for (let i = 0; i < order.length; i++) {
    await db.query('UPDATE marketplace_books SET is_featured = 1, featured_rank = ? WHERE id = ?', [i + 1, order[i]]);
  }
  res.json({ ok: true, count: order.length });
}));

// ── Refunds ─────────────────────────────────────────────────────────
router.get('/refunds', wrap(async (req, res) => {
  const { limit = 100 } = req.query;
  const [rows] = await db.query(
    `SELECT r.*, b.title_ar AS book_title_ar, b.title_en AS book_title_en,
            ub.username AS buyer_name, uc.username AS creator_name, ua.username AS refunded_by_name
     FROM marketplace_refunds r
     JOIN marketplace_books b ON b.id = r.book_id
     JOIN users ub ON ub.id = r.buyer_id
     JOIN users uc ON uc.id = r.creator_id
     JOIN users ua ON ua.id = r.refunded_by
     ORDER BY r.refunded_at DESC LIMIT ?`,
    [Math.min(parseInt(limit) || 100, 500)]
  );
  res.json(rows);
}));

router.post('/orders/:orderId/refund', wrap(async (req, res) => {
  const { reason } = req.body || {};
  const [[order]] = await db.query('SELECT * FROM orders WHERE id = ?', [req.params.orderId]);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  if (!order.book_id) return res.status(400).json({ error: 'Order is not a marketplace book' });
  if (order.status === 'refunded') return res.status(400).json({ error: 'Already refunded' });

  const [[book]] = await db.query('SELECT id, creator_id FROM marketplace_books WHERE id = ?', [order.book_id]);
  if (!book) return res.status(404).json({ error: 'Book not found' });

  const id = 'rf_' + require('crypto').randomBytes(10).toString('hex');
  await db.query(
    `INSERT INTO marketplace_refunds (id, order_id, book_id, buyer_id, creator_id, amount, currency, reason, refunded_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, order.id, order.book_id, order.user_id, book.creator_id, order.amount, order.currency, reason || null, req.user.userId]
  );
  await db.query('UPDATE orders SET status = "refunded" WHERE id = ?', [order.id]);
  await db.query('DELETE FROM marketplace_purchases WHERE user_id = ? AND book_id = ?', [order.user_id, order.book_id]);

  // Notify buyer + creator
  try {
    const notify = require('../../services/notificationService').notify;
    const [[buyer]] = await db.query('SELECT id, username FROM users WHERE id = ?', [order.user_id]);
    await notify(buyer.id, {
      type: 'marketplace_refund',
      category: 'marketplace',
      override: { title: 'Refund issued', body: `Your purchase of "${(await db.query('SELECT title_ar FROM marketplace_books WHERE id = ?', [order.book_id]))[0][0]?.title_ar || 'book'}" was refunded.`, icon: '💸', action_url: '/marketplace' },
      channels: ['push', 'in_app'],
    });
  } catch (e) { console.error('refund notify:', e.message); }

  // Email buyer
  try {
    const MailService = require('../../services/mailService');
    const [[buyer]] = await db.query('SELECT email, username FROM users WHERE id = ?', [order.user_id]);
    const [[b]] = await db.query('SELECT title_ar, title_en FROM marketplace_books WHERE id = ?', [order.book_id]);
    if (buyer && buyer.email) {
      await MailService.sendRefundIssued(buyer.email, {
        username: buyer.username,
        bookTitle: (b && (b.title_ar || b.title_en)) || 'Book',
        amount: order.amount,
        currency: order.currency,
        userId: order.user_id,
      });
    }
  } catch (e) { console.error('refund email:', e.message); }

  res.json({ ok: true, refund_id: id });
}));

// ── Revenue reports ─────────────────────────────────────────────────
router.get('/reports/revenue', wrap(async (req, res) => {
  const { from, to, group = 'day' } = req.query;
  const fromDate = from || new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
  const toDate = to || new Date().toISOString().slice(0, 10);
  const fmt = group === 'month' ? '%Y-%m' : group === 'week' ? '%x-%v' : '%Y-%m-%d';

  const [rows] = await db.query(
    `SELECT DATE_FORMAT(ce.created_at, ?) AS bucket,
            COUNT(*) AS orders,
            COALESCE(SUM(ce.gross), 0) AS gross,
            COALESCE(SUM(ce.commission), 0) AS commission,
            COALESCE(SUM(ce.net), 0) AS net
     FROM creator_earnings ce
     WHERE ce.created_at >= ? AND ce.created_at <= DATE_ADD(?, INTERVAL 1 DAY)
     GROUP BY bucket ORDER BY bucket`,
    [fmt, fromDate, toDate]
  );

  const [[totals]] = await db.query(
    `SELECT COUNT(*) AS orders,
            COALESCE(SUM(gross), 0) AS gross,
            COALESCE(SUM(commission), 0) AS commission,
            COALESCE(SUM(net), 0) AS net
     FROM creator_earnings
     WHERE created_at >= ? AND created_at <= DATE_ADD(?, INTERVAL 1 DAY)`,
    [fromDate, toDate]
  );

  res.json({ range: { from: fromDate, to: toDate, group }, totals, series: rows });
}));

router.get('/reports/top-creators', wrap(async (req, res) => {
  const { limit = 20, days = 30 } = req.query;
  const [rows] = await db.query(
    `SELECT u.id, u.username, u.email,
            COUNT(DISTINCT ce.book_id) AS book_count,
            COUNT(*) AS orders,
            COALESCE(SUM(ce.gross), 0) AS gross,
            COALESCE(SUM(ce.net), 0) AS net,
            COALESCE(SUM(ce.commission), 0) AS commission
     FROM creator_earnings ce
     JOIN users u ON u.id = ce.creator_id
     WHERE ce.created_at > DATE_SUB(NOW(), INTERVAL ? DAY)
     GROUP BY u.id
     ORDER BY gross DESC
     LIMIT ?`,
    [parseInt(days), Math.min(parseInt(limit) || 20, 100)]
  );
  res.json(rows);
}));

// ── Suspend / unsuspend creator ─────────────────────────────────────
router.post('/creators/:id/suspend', wrap(async (req, res) => {
  const { reason } = req.body || {};
  const userId = parseInt(req.params.id);
  if (userId === req.user.userId) return res.status(400).json({ error: 'Cannot suspend yourself' });
  const [[target]] = await db.query('SELECT id, role FROM users WHERE id = ?', [userId]);
  if (!target) return res.status(404).json({ error: 'User not found' });
  if (target.role === 'admin') return res.status(400).json({ error: 'Cannot suspend an admin' });

  await db.query('UPDATE users SET suspended_at = NOW(), suspended_reason = ? WHERE id = ?', [reason || null, userId]);
  // Hide their published books
  await db.query("UPDATE marketplace_books SET status = 'archived' WHERE creator_id = ? AND status = 'published'", [userId]);

  try {
    const notify = require('../../services/notificationService').notify;
    await notify(userId, {
      type: 'marketplace_suspended',
      category: 'marketplace',
      override: { title: 'Account suspended', body: reason || 'Your creator account has been suspended.', icon: '⚠️', action_url: '/marketplace' },
      channels: ['push', 'in_app'],
    });
  } catch (e) {}

  res.json({ ok: true, suspended: true });
}));

router.post('/creators/:id/unsuspend', wrap(async (req, res) => {
  const userId = parseInt(req.params.id);
  await db.query('UPDATE users SET suspended_at = NULL, suspended_reason = NULL WHERE id = ?', [userId]);
  res.json({ ok: true, suspended: false });
}));


// ── Orders list (marketplace books only) ────────────────────────────
router.get('/orders', wrap(async (req, res) => {
  const { status, limit = 200 } = req.query;
  const where = ["o.book_id IS NOT NULL"]; const params = [];
  if (status && status !== 'all') { where.push('o.status = ?'); params.push(status); }
  params.push(Math.min(parseInt(limit) || 200, 500));
  const [rows] = await db.query(
    `SELECT o.id, o.user_id, o.book_id, o.amount, o.currency, o.status, o.payment_method,
            o.paid_at, o.created_at,
            b.title_ar AS book_title_ar, b.title_en AS book_title_en,
            ub.username AS buyer_name, ub.email AS buyer_email,
            uc.username AS creator_name
     FROM orders o
     LEFT JOIN marketplace_books b ON b.id = o.book_id
     LEFT JOIN users ub ON ub.id = o.user_id
     LEFT JOIN users uc ON uc.id = b.creator_id
     WHERE ${where.join(' AND ')}
     ORDER BY o.created_at DESC LIMIT ?`,
    params
  );
  res.json(rows);
}));


// ═══════════════════════════════════════════════════════════════════
//  Teacher applications review
// ═══════════════════════════════════════════════════════════════════

router.get('/applications', wrap(async (req, res) => {
  const { status = 'pending', limit = 100 } = req.query;
  const where = []; const params = [];
  if (status && status !== 'all') { where.push('a.status = ?'); params.push(status); }
  params.push(Math.min(parseInt(limit) || 100, 500));
  const [rows] = await db.query(
    `SELECT a.*, u.username, u.email, u.role, u.created_at AS user_since
     FROM teacher_applications a
     JOIN users u ON u.id = a.user_id
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
     ORDER BY a.submitted_at DESC LIMIT ?`,
    params
  );
  res.json(rows);
}));

router.get('/applications/:id', wrap(async (req, res) => {
  const [[row]] = await db.query(
    `SELECT a.*, u.username, u.email, u.role, u.created_at AS user_since,
            (SELECT COUNT(*) FROM marketplace_books WHERE creator_id = a.user_id) AS existing_books
     FROM teacher_applications a
     JOIN users u ON u.id = a.user_id
     WHERE a.id = ?`,
    [req.params.id]
  );
  if (!row) return res.status(404).json({ error: 'Application not found' });
  res.json(row);
}));

router.post('/applications/:id/approve', wrap(async (req, res) => {
  const db2 = require('../../config/database');
  const [[app]] = await db2.query('SELECT * FROM teacher_applications WHERE id = ?', [req.params.id]);
  if (!app) return res.status(404).json({ error: 'Application not found' });
  if (app.status !== 'pending') return res.status(400).json({ error: 'Application already ' + app.status });

  // Get current feature_access
  const [[u]] = await db2.query('SELECT feature_access, role FROM users WHERE id = ?', [app.user_id]);
  let feats = [];
  try { feats = u.feature_access ? JSON.parse(u.feature_access) : []; } catch { feats = []; }
  if (!Array.isArray(feats)) feats = [];
  if (!feats.includes('marketplace')) feats.push('marketplace');
  if (!feats.includes('dashboard')) feats.push('dashboard');

  // Promote role → teacher (don't downgrade admin/developer)
  const newRole = (u.role === 'admin' || u.role === 'developer') ? u.role : 'teacher';

  // Store bios into creator_profiles
  await db2.query(
    `INSERT INTO creator_profiles (user_id, bio_ar, bio_en, payout_method, payout_details, tax_id)
     VALUES (?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE bio_ar = VALUES(bio_ar), bio_en = VALUES(bio_en),
       payout_method = VALUES(payout_method), payout_details = VALUES(payout_details), tax_id = VALUES(tax_id)`,
    [app.user_id, app.bio_ar || null, app.bio_en || null, app.payout_method || null, app.payout_details || null, app.tax_id || null]
  );

  await db2.query('UPDATE users SET role = ?, feature_access = ? WHERE id = ?', [newRole, JSON.stringify(feats), app.user_id]);
  await db2.query(
    'UPDATE teacher_applications SET status = "approved", reviewed_at = NOW(), reviewed_by = ? WHERE id = ?',
    [req.user.userId, app.id]
  );

  // Notify + email applicant
  try {
    const notify = require('../../services/notificationService').notify;
    await notify(app.user_id, {
      type: 'marketplace_teacher_approved',
      category: 'marketplace',
      override: {
        title: "You're approved! 🎉",
        body: 'Welcome to Erydu Marketplace. Start publishing your first book today.',
        icon: '✅',
        action_url: '/marketplace',
      },
      channels: ['push', 'in_app'],
    });
  } catch (e) { console.error('approve notify:', e.message); }

  try {
    const MailService = require('../../services/mailService');
    const [[applicant]] = await db2.query('SELECT email, username FROM users WHERE id = ?', [app.user_id]);
    if (applicant && applicant.email) {
      await MailService.sendTemplate(applicant.email, 'marketplace_teacher_approved', {
        username: applicant.username || 'there',
        dashboard_url: (process.env.APP_URL || 'https://realtime.erydu.com') + '/admin/marketplace',
        year: new Date().getFullYear(),
      }, app.user_id);
    }
  } catch (e) { console.error('approve email:', e.message); }

  res.json({ ok: true, role: newRole });
}));

router.post('/applications/:id/reject', wrap(async (req, res) => {
  const db2 = require('../../config/database');
  const { reason } = req.body || {};
  if (!reason) return res.status(400).json({ error: 'reason required' });
  const [[app]] = await db2.query('SELECT * FROM teacher_applications WHERE id = ?', [req.params.id]);
  if (!app) return res.status(404).json({ error: 'Application not found' });
  if (app.status !== 'pending') return res.status(400).json({ error: 'Application already ' + app.status });

  await db2.query(
    'UPDATE teacher_applications SET status = "rejected", rejection_reason = ?, reviewed_at = NOW(), reviewed_by = ? WHERE id = ?',
    [reason, req.user.userId, app.id]
  );

  try {
    const notify = require('../../services/notificationService').notify;
    await notify(app.user_id, {
      type: 'marketplace_teacher_rejected',
      category: 'marketplace',
      override: {
        title: 'Application needs more work',
        body: reason.slice(0, 200),
        icon: '⚠️',
        action_url: '/teach',
      },
      channels: ['push', 'in_app'],
    });
  } catch (e) { console.error('reject notify:', e.message); }

  try {
    const MailService = require('../../services/mailService');
    const [[applicant]] = await db2.query('SELECT email, username FROM users WHERE id = ?', [app.user_id]);
    if (applicant && applicant.email) {
      await MailService.sendTemplate(applicant.email, 'marketplace_teacher_rejected', {
        username: applicant.username || 'there',
        reason,
        apply_url: 'https://marketplace.erydu.com/teach',
        year: new Date().getFullYear(),
      }, app.user_id);
    }
  } catch (e) { console.error('reject email:', e.message); }

  res.json({ ok: true });
}));

router.get('/applications/stats', wrap(async (req, res) => {
  const db2 = require('../../config/database');
  const [rows] = await db2.query('SELECT status, COUNT(*) AS n FROM teacher_applications GROUP BY status');
  const out = { pending: 0, approved: 0, rejected: 0, withdrawn: 0 };
  for (const r of rows) out[r.status] = r.n;
  res.json(out);
}));


// ── Storefront hero settings ────────────────────────────────────────
router.get('/settings/storefront', wrap(async (req, res) => {
  const [[s]] = await db.query('SELECT * FROM marketplace_settings WHERE id = 1');
  res.json(s || {});
}));

router.put('/settings/storefront', wrap(async (req, res) => {
  const d = req.body || {};
  const fields = []; const params = [];
  const cols = ['hero_headline_ar','hero_headline_en','hero_subtitle_ar','hero_subtitle_en',
                'hero_cta_label_ar','hero_cta_label_en','hero_cta_url','hero_cover_url'];
  for (const k of cols) {
    if (d[k] !== undefined) {
      fields.push(k + ' = ?');
      const v = d[k];
      params.push(v === '' ? null : v);
    }
  }
  if (fields.length) {
    await db.query('UPDATE marketplace_settings SET ' + fields.join(', ') + ' WHERE id = 1', params);
  }
  const [[s]] = await db.query('SELECT * FROM marketplace_settings WHERE id = 1');
  res.json(s);
}));

// ── Free-book library tool (library account books, Gutenberg search, background importers) ──
const libAdmin = require('../../services/libraryAdminService');
const libWrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch((e) => (e.status ? res.status(e.status).json({ error: e.message }) : next(e)));
router.get('/library/books', libWrap(async (req, res) => { res.json(await libAdmin.listBooks()); }));
router.patch('/library/books/:id', libWrap(async (req, res) => { res.json(await libAdmin.updateBook(req.params.id, req.body || {})); }));
router.get('/library/search', libWrap(async (req, res) => { res.json(await libAdmin.searchGutenberg({ topic: req.query.topic, language: req.query.language || 'en', page: req.query.page })); }));
router.get('/library/audio-lookup', libWrap(async (req, res) => { res.json({ match: await libAdmin.findAudio(req.query.title, req.query.author) }); }));
router.post('/library/import', libWrap(async (req, res) => { res.json(libAdmin.startJob('books', req.body || {})); }));
router.post('/library/audio', libWrap(async (req, res) => { res.json(libAdmin.startJob('audio', req.body || {})); }));
router.get('/library/jobs/:id', libWrap(async (req, res) => { res.json(libAdmin.jobStatus(req.params.id)); }));

module.exports = router;
