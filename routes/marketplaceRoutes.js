const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const svc = require('../services/marketplaceService');
const db = require('../config/database');

const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const requireCreator = (req, res, next) => {
  const role = req.user && req.user.role;
  if (!['teacher', 'developer', 'admin'].includes(role)) return res.status(403).json({ error: 'Creator role required' });
  next();
};

router.get('/books', wrap(async (req, res) => {
  const { gradeId, subjectId, language, stage, format, search, sort, minPrice, maxPrice, freeOnly, page, limit } = req.query;
  res.json(await svc.listPublished({
    gradeId, subjectId, language, stage, format, search, sort,
    minPrice: minPrice != null && minPrice !== '' ? Number(minPrice) : undefined,
    maxPrice: maxPrice != null && maxPrice !== '' ? Number(maxPrice) : undefined,
    freeOnly: freeOnly === '1' || freeOnly === 'true',
    page: parseInt(page) || 1,
    limit: Math.min(parseInt(limit) || 20, 100),
  }));
}));

router.get('/categories', wrap(async (req, res) => {
  res.json(await svc.getCategories());
}));

router.get('/books/featured', wrap(async (req, res) => {
  res.json(await svc.getFeatured(Math.min(parseInt(req.query.limit) || 6, 24)));
}));

router.get('/books/trending', wrap(async (req, res) => {
  res.json(await svc.getTrending(Math.min(parseInt(req.query.limit) || 8, 24)));
}));

router.post('/books/:id/view', wrap(async (req, res) => {
  const crypto = require('crypto');
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  const ipHash = ip ? crypto.createHash('sha256').update(ip).digest('hex').slice(0, 32) : null;
  const userId = req.user ? req.user.userId : null;
  res.json(await svc.recordView(req.params.id, userId, ipHash));
}));

router.get('/books/:id', wrap(async (req, res) => {
  let b;
  try { b = await svc.getBook(req.params.id); }
  catch (e) {
    if (/not found/i.test(e.message)) return res.status(404).json({ error: e.message });
    throw e;
  }
  const wishlisted = req.user ? await svc.isWishlisted(req.user.userId, req.params.id) : false;
  let progress = null;
  if (req.user) progress = await svc.getProgress(req.user.userId, req.params.id);
  res.json({ ...b, wishlisted, progress });
}));

router.get('/creator/profile', auth, requireCreator, wrap(async (req, res) => { res.json(await svc.getProfile(req.user.userId)); }));
router.put('/creator/profile', auth, requireCreator, wrap(async (req, res) => { await svc.upsertProfile(req.user.userId, req.body); res.json({ ok: true }); }));
router.get('/creator/books', auth, requireCreator, wrap(async (req, res) => { res.json(await svc.listMyBooks(req.user.userId)); }));
router.post('/creator/books', auth, requireCreator, wrap(async (req, res) => { res.json({ id: await svc.createBook(req.user.userId, req.body) }); }));
router.put('/creator/books/:id', auth, requireCreator, wrap(async (req, res) => { await svc.updateBook(req.user.userId, req.params.id, req.body); res.json({ ok: true }); }));
router.post('/creator/books/:id/submit', auth, requireCreator, wrap(async (req, res) => { res.json(await svc.submitForReview(req.user.userId, req.params.id)); }));
router.get('/creator/earnings', auth, requireCreator, wrap(async (req, res) => { res.json(await svc.creatorEarnings(req.user.userId)); }));

router.post('/books/:id/checkout', auth, wrap(async (req, res) => {
  const PaymentService = require('../services/paymentService');
  const out = await PaymentService.createBookCheckout(req.user.userId, req.params.id, {
    couponCode: (req.body && req.body.coupon_code) || null,
  });
  res.json(out);
}));

// ── Reviews (public read, auth write) ──────────────────────────────
router.get('/books/:id/reviews', wrap(async (req, res) => {
  const { sort, page, limit } = req.query;
  res.json(await svc.listReviews(req.params.id, {
    sort,
    page: parseInt(page) || 1,
    limit: Math.min(parseInt(limit) || 10, 50),
  }));
}));

router.post('/books/:id/reviews', auth, wrap(async (req, res) => {
  const { rating, title, body } = req.body || {};
  const out = await svc.createReview(req.user.userId, req.params.id, { rating, title, body });

  // Email the teacher
  try {
    const db = require('../config/database');
    const [[b]] = await db.query(
      'SELECT b.title_ar, b.title_en, b.creator_id, u.email, u.username FROM marketplace_books b JOIN users u ON u.id = b.creator_id WHERE b.id = ?',
      [req.params.id]
    );
    if (b && b.email) {
      const MailService = require('../services/mailService');
      const base = process.env.APP_URL || 'https://realtime.erydu.com';
      await MailService.sendNewReview(b.email, {
        username: b.username,
        bookTitle: b.title_ar || b.title_en,
        rating,
        reviewTitle: title,
        reviewBody: body,
        reviewUrl: base + '/admin/marketplace/analytics/books/' + req.params.id,
        userId: b.creator_id,
      });
    }
  } catch (e) { console.error('review email:', e.message); }

  res.json(out);
}));

router.delete('/reviews/:id', auth, wrap(async (req, res) => {
  res.json(await svc.deleteReview(req.user.userId, req.params.id));
}));

router.post('/reviews/:id/helpful', auth, wrap(async (req, res) => {
  res.json(await svc.voteHelpful(req.user.userId, req.params.id));
}));

// ── Wishlist (auth) ────────────────────────────────────────────────
router.get('/wishlist', auth, wrap(async (req, res) => {
  res.json(await svc.listWishlist(req.user.userId));
}));

router.post('/books/:id/wishlist', auth, wrap(async (req, res) => {
  res.json(await svc.addWishlist(req.user.userId, req.params.id));
}));

router.delete('/books/:id/wishlist', auth, wrap(async (req, res) => {
  res.json(await svc.removeWishlist(req.user.userId, req.params.id));
}));

// ── Preview (public) ────────────────────────────────────────────────
router.get('/books/:id/preview', wrap(async (req, res) => {
  const p = await svc.getPreview(req.params.id, typeof req.query.lesson === 'string' ? req.query.lesson.slice(0, 40) : null);
  if (!p) return res.status(404).json({ error: 'No preview available' });
  res.json(p);
}));

// ── Reader: one lesson's content (owner: any published lesson; others: preview lessons only) ──
router.get('/books/:id/lessons/:lessonId', auth, wrap(async (req, res) => {
  const r = await svc.getReadableLesson(req.user.userId, req.params.id, req.params.lessonId);
  if (r.error === 'not_found') return res.status(404).json({ error: 'Lesson not found' });
  if (r.error === 'locked') return res.status(403).json({ error: 'Add this book or upgrade to Pro to read this lesson', code: 'BOOK_NOT_OWNED' });
  res.json(r);
}));

// ── Reader: the file behind a PDF / EPUB / text lesson (same access rule as the lesson; Range requests work) ──
router.get('/books/:id/lessons/:lessonId/file', auth, wrap(async (req, res) => {
  const f = await svc.getLessonFile(req.user.userId, req.params.id, req.params.lessonId);
  if (f.error === 'locked') return res.status(403).json({ error: 'Add this book or upgrade to Pro to read this lesson', code: 'BOOK_NOT_OWNED' });
  if (f.error) return res.status(404).json({ error: 'File not found' });
  res.setHeader('Content-Type', f.type);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  // Files behind Pro should be reauthorized on every new request.
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Content-Disposition', 'inline');
  res.sendFile(f.path, { dotfiles: 'deny' }, (err) => {
    if (err && !res.headersSent) res.status(err.statusCode === 404 || err.code === 'ENOENT' ? 404 : 500).json({ error: 'File not available' });
  });
}));

// ── Progress (auth, must own) ──────────────────────────────────────
router.get('/books/:id/progress', auth, wrap(async (req, res) => {
  res.json(await svc.getProgress(req.user.userId, req.params.id) || { ok: false });
}));

router.post('/books/:id/progress', auth, wrap(async (req, res) => {
  const { lesson_id, progress_pct, position } = req.body || {};
  if (!lesson_id) return res.status(400).json({ error: 'lesson_id required' });
  res.json(await svc.recordProgress(req.user.userId, req.params.id, lesson_id, Number(progress_pct) || 0, position));
}));

router.get('/in-progress', auth, wrap(async (req, res) => {
  res.json(await svc.listInProgress(req.user.userId, Math.min(parseInt(req.query.limit) || 5, 20)));
}));

// ── Creator: flag a lesson as preview ────────────────────────────────
router.post('/creator/lessons/:id/preview', auth, requireCreator, wrap(async (req, res) => {
  const { is_preview } = req.body || {};
  res.json(await svc.setPreviewFlag(req.user.userId, req.params.id, !!is_preview));
}));

// ── Creator analytics ─────────────────────────────────────────────
router.get('/creator/analytics/overview', auth, requireCreator, wrap(async (req, res) => {
  res.json(await svc.getCreatorOverview(req.user.userId));
}));

router.get('/creator/analytics/timeseries', auth, requireCreator, wrap(async (req, res) => {
  const days = Math.min(parseInt(req.query.days) || 30, 90);
  res.json(await svc.getCreatorTimeseries(req.user.userId, days));
}));

router.get('/creator/analytics/books', auth, requireCreator, wrap(async (req, res) => {
  res.json(await svc.listCreatorBooks(req.user.userId));
}));

router.get('/creator/analytics/books/:id', auth, requireCreator, wrap(async (req, res) => {
  const days = Math.min(parseInt(req.query.days) || 30, 90);
  res.json(await svc.getBookAnalytics(req.user.userId, req.params.id, days));
}));

// ── Teacher application (public — any authenticated user) ─────────
router.post('/teacher/apply', auth, wrap(async (req, res) => {
  const db = require('../config/database');
  const crypto = require('crypto');
  const { bio_ar, bio_en, subject_expertise, grade_levels, sample_link, payout_method, payout_details, tax_id } = req.body || {};

  if (!bio_ar && !bio_en) return res.status(400).json({ error: 'Bio required (Arabic or English)' });
  if (!payout_method) return res.status(400).json({ error: 'Payout method required' });

  // Only one pending application per user
  const [[existing]] = await db.query(
    "SELECT id, status FROM teacher_applications WHERE user_id = ? AND status = 'pending' LIMIT 1",
    [req.user.userId]
  );
  if (existing) return res.status(400).json({ error: 'You already have a pending application' });

  // If already teacher, reject
  const [[u]] = await db.query('SELECT role FROM users WHERE id = ?', [req.user.userId]);
  if (u && u.role === 'teacher') return res.status(400).json({ error: 'You are already a teacher' });
  if (u && (u.role === 'admin' || u.role === 'developer')) return res.status(400).json({ error: 'Admin/developer accounts do not need to apply' });

  const id = 'ta_' + crypto.randomBytes(12).toString('hex');
  await db.query(
    `INSERT INTO teacher_applications
       (id, user_id, bio_ar, bio_en, subject_expertise, grade_levels, sample_link, payout_method, payout_details, tax_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, req.user.userId, bio_ar || null, bio_en || null, subject_expertise || null, grade_levels || null,
     sample_link || null, payout_method || null, payout_details || null, tax_id || null]
  );

  // Notify applicant (in-app confirmation)
  try {
    const notify = require('../services/notificationService').notify;
    await notify(req.user.userId, {
      type: 'marketplace_teacher_application_received',
      category: 'marketplace',
      override: {
        title: 'Application received',
        body: 'We received your teacher application. Our team will review it within 2–3 business days.',
        icon: '📝',
        action_url: '/teach',
      },
      channels: ['push', 'in_app'],
    });
  } catch (e) { console.error('apply notify:', e.message); }

  // Alert all admins
  try {
    const [[applicant]] = await db.query('SELECT username FROM users WHERE id = ?', [req.user.userId]);
    await svc.notifyAdmins({
      event_label: 'New teacher application',
      who: (applicant && applicant.username) || 'A user',
      details: 'Subject: ' + (subject_expertise || 'not specified') + ' · Payout: ' + (payout_method || 'not specified'),
      link: '/marketplace/applications',
    });
  } catch (e) { console.error('admin apply alert:', e.message); }

  res.json({ id, status: 'pending' });
}));

router.get('/teacher/application', auth, wrap(async (req, res) => {
  const db = require('../config/database');
  const [[row]] = await db.query(
    `SELECT id, status, rejection_reason, submitted_at, reviewed_at
     FROM teacher_applications WHERE user_id = ?
     ORDER BY submitted_at DESC LIMIT 1`,
    [req.user.userId]
  );
  res.json(row || null);
}));

// ── Public teacher profiles ────────────────────────────────────────
router.get('/teachers', wrap(async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 12, 60);
  res.json(await svc.getTopTeachers(limit));
}));

router.get('/teachers/:username', wrap(async (req, res) => {
  const profile = await svc.getTeacherProfile(req.params.username);
  if (!profile) return res.status(404).json({ error: 'Teacher not found' });
  res.json(profile);
}));

// ── Avatar upload (thin wrapper that delegates to /media/upload result) ──
// Frontend calls /media/upload first (existing), then POSTs the returned URL here.
router.post('/creator/avatar', auth, requireCreator, wrap(async (req, res) => {
  const { url } = req.body || {};
  if (!url || typeof url !== 'string') return res.status(400).json({ error: 'url required' });
  if (!/^https?:\/\//i.test(url) && !url.startsWith('/')) return res.status(400).json({ error: 'invalid url' });
  await svc.upsertProfile(req.user.userId, { avatar_url: url });
  res.json({ ok: true, avatar_url: url });
}));

// ── Stripe Connect onboarding (teacher only) ───────────────────────
const ConnectService = require('../services/connectService');

router.get('/creator/stripe/status', auth, requireCreator, wrap(async (req, res) => {
  const acct = await ConnectService.getAccountForUser(req.user.userId);
  if (!acct || !acct.stripe_account_id) return res.json({ connected: false });
  // Best-effort refresh from Stripe
  try { await ConnectService.syncAccount(acct.stripe_account_id); } catch (e) { console.error('connect sync:', e.message); }
  const fresh = await ConnectService.getAccountForUser(req.user.userId);
  res.json({
    connected: true,
    account_id: fresh.stripe_account_id,
    country: fresh.stripe_country,
    payouts_enabled: !!fresh.stripe_payouts_enabled,
    charges_enabled: !!fresh.stripe_charges_enabled,
    details_submitted: !!fresh.stripe_details_submitted,
    onboarded_at: fresh.stripe_onboarded_at,
    ready: !!(fresh.stripe_payouts_enabled && fresh.stripe_charges_enabled),
  });
}));

router.post('/creator/stripe/onboard', auth, requireCreator, wrap(async (req, res) => {
  const [[user]] = await db.query('SELECT id, username, email FROM users WHERE id = ?', [req.user.userId]);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const cfg = await ConnectService.getConfig();
  if (cfg.provider !== 'stripe' || !cfg.stripe_secret_key) {
    return res.status(400).json({ error: 'Stripe is not configured on this platform yet' });
  }

  const country = req.body.country || 'IQ';
  const accountId = await ConnectService.createAccount(req.user.userId, { email: user.email, country });

  const base = process.env.APP_URL || 'https://realtime.erydu.com';
  const refreshUrl = base + '/admin/marketplace/profile?stripe=refresh';
  const returnUrl  = base + '/admin/marketplace/profile?stripe=done';

  const url = await ConnectService.createAccountLink(accountId, { refreshUrl, returnUrl });
  res.json({ url, account_id: accountId });
}));

router.post('/creator/stripe/dashboard-link', auth, requireCreator, wrap(async (req, res) => {
  const acct = await ConnectService.getAccountForUser(req.user.userId);
  if (!acct || !acct.stripe_account_id) return res.status(400).json({ error: 'No Connect account' });
  const url = await ConnectService.createDashboardLink(acct.stripe_account_id);
  res.json({ url });
}));

// ── Coupons (public validate, creator CRUD) ─────────────────────────
router.post('/coupons/validate', auth, wrap(async (req, res) => {
  const { code, book_id } = req.body || {};
  if (!code || !book_id) return res.status(400).json({ error: 'code and book_id required' });
  const [[book]] = await db.query('SELECT price FROM marketplace_books WHERE id = ?', [book_id]);
  if (!book) return res.status(404).json({ error: 'Book not found' });
  try {
    const result = await svc.validateCoupon(code, book_id, req.user.userId, Number(book.price));
    res.json(result);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}));

router.get('/creator/coupons', auth, requireCreator, wrap(async (req, res) => {
  res.json(await svc.listCreatorCoupons(req.user.userId));
}));

router.post('/creator/coupons', auth, requireCreator, wrap(async (req, res) => {
  res.json(await svc.createCoupon(req.user.userId, req.body || {}));
}));

router.put('/creator/coupons/:id', auth, requireCreator, wrap(async (req, res) => {
  res.json(await svc.updateCoupon(req.user.userId, req.params.id, req.body || {}));
}));

router.delete('/creator/coupons/:id', auth, requireCreator, wrap(async (req, res) => {
  res.json(await svc.deleteCoupon(req.user.userId, req.params.id));
}));

// ── Bundles (public browse, creator CRUD, checkout) ────────────────
router.get('/bundles', wrap(async (req, res) => {
  const { creatorId, limit, page } = req.query;
  res.json(await svc.listPublishedBundles({
    creatorId,
    limit: Math.min(parseInt(limit) || 20, 60),
    page: parseInt(page) || 1,
  }));
}));

router.get('/bundles/:id', wrap(async (req, res) => {
  const b = await svc.getBundleFull(req.params.id);
  if (!b || b.status !== 'published') return res.status(404).json({ error: 'Bundle not found' });
  let owned = false;
  if (req.user) owned = await svc.hasPurchasedBundle(req.user.userId, req.params.id);
  res.json({ ...b, owned });
}));

router.post('/bundles/:id/checkout', auth, wrap(async (req, res) => {
  const PaymentService = require('../services/paymentService');
  const out = await PaymentService.createBundleCheckout(req.user.userId, req.params.id, {
    couponCode: (req.body && req.body.coupon_code) || null,
  });
  res.json(out);
}));

router.get('/creator/bundles', auth, requireCreator, wrap(async (req, res) => {
  res.json(await svc.listCreatorBundles(req.user.userId));
}));

router.post('/creator/bundles', auth, requireCreator, wrap(async (req, res) => {
  res.json(await svc.createBundle(req.user.userId, req.body || {}));
}));

router.put('/creator/bundles/:id', auth, requireCreator, wrap(async (req, res) => {
  res.json(await svc.updateBundle(req.user.userId, req.params.id, req.body || {}));
}));

router.delete('/creator/bundles/:id', auth, requireCreator, wrap(async (req, res) => {
  res.json(await svc.deleteBundle(req.user.userId, req.params.id));
}));

// ── Public settings (storefront reads hero overrides) ────────────────
router.get('/settings/public', wrap(async (req, res) => {
  const [[s]] = await db.query(
    'SELECT hero_headline_ar, hero_headline_en, hero_subtitle_ar, hero_subtitle_en, hero_cta_label_ar, hero_cta_label_en, hero_cta_url, hero_cover_url, currency FROM marketplace_settings WHERE id = 1'
  );
  res.json(s || {});
}));

router.get('/my-purchases', auth, wrap(async (req, res) => { res.json(await svc.listPurchasedForUser(req.user.userId, req.query.hidden === '1')); }));
// remove a book from the library shelf (keeps ownership and reading progress) / bring it back
router.post('/my-purchases/:bookId/hide', auth, wrap(async (req, res) => { res.json(await svc.setPurchaseHidden(req.user.userId, req.params.bookId, true)); }));
router.post('/my-purchases/:bookId/unhide', auth, wrap(async (req, res) => { res.json(await svc.setPurchaseHidden(req.user.userId, req.params.bookId, false)); }));

module.exports = router;
