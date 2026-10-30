const path = require('path');
const db = require('../config/database');
const Subs = require('./subscriptionService');
// Book files (PDF / EPUB / text) live outside the web root; they are only served through the API after an ownership check.
const FILES_DIR = process.env.MARKET_FILES_DIR || path.join(__dirname, '..', 'private-books');
const FILE_KEY_RE = /^[a-f0-9]{8,64}\.(pdf|epub|txt)$/;
const FILE_TYPES = { pdf: 'application/pdf', epub: 'application/epub+zip', txt: 'text/plain; charset=utf-8' };
function parseJson(v) { try { return v ? JSON.parse(v) : null; } catch { return null; } }
const crypto = require('crypto');
const rid = (p) => p + crypto.randomBytes(12).toString('hex');

const STAGES = ['kg', 'primary', 'middle', 'secondary', 'adult'];
// what a book offers: a LibriVox-style audio chapter and/or readable text (a PDF/EPUB/TXT file or written chapters)
const HAS_AUDIO_SQL = "EXISTS(SELECT 1 FROM marketplace_book_lessons al WHERE al.book_id = b.id AND al.status = 'published' AND al.content_json_published LIKE '%\"type\":\"audio\"%')";
const HAS_TEXT_SQL = "(EXISTS(SELECT 1 FROM marketplace_book_lessons tl WHERE tl.book_id = b.id AND tl.status = 'published' AND tl.content_json_published LIKE '%\"type\":\"file\"%') OR (SELECT COUNT(*) FROM marketplace_book_lessons pl WHERE pl.book_id = b.id AND pl.status = 'published' AND pl.content_json_published LIKE '%\"type\":\"paragraph\"%') > 2)";

const MarketplaceService = {
  async listPublished(opts = {}) {
    const { gradeId, subjectId, language, stage, format, search, sort = 'recent', minPrice, maxPrice, freeOnly, page = 1, limit = 20 } = opts;
    const where = ["b.status = 'published'"]; const params = [];
    // 'general' = books for every age (no school grade), e.g. free open-licence books
    if (gradeId === 'general') where.push('b.grade_id IS NULL');
    else if (gradeId) { where.push('b.grade_id = ?'); params.push(gradeId); }
    if (subjectId) { where.push('b.subject_id = ?'); params.push(subjectId); }
    // language: 'ar', 'en', 'fr'...; stage: kg | primary | middle | secondary | adult
    if (language && /^[a-z]{2,3}$/.test(language)) { where.push('b.language = ?'); params.push(language); }
    if (stage && STAGES.includes(stage)) { where.push('b.stage = ?'); params.push(stage); }
    if (format === 'audio') where.push(HAS_AUDIO_SQL);
    else if (format === 'text') where.push(HAS_TEXT_SQL);
    if (search) { where.push('(b.title_ar LIKE ? OR b.title_en LIKE ? OR b.title_ku LIKE ? OR b.description_ar LIKE ? OR b.description_en LIKE ?)'); const q='%'+search+'%'; params.push(q,q,q,q,q); }
    if (freeOnly) where.push('b.is_free = 1');
    else if (minPrice != null || maxPrice != null) {
      if (minPrice != null) { where.push('b.price >= ?'); params.push(minPrice); }
      if (maxPrice != null) { where.push('b.price <= ?'); params.push(maxPrice); }
    }

    let order = 'b.approved_at DESC';
    if (sort === 'popular')    order = '(SELECT COUNT(*) FROM marketplace_book_views v WHERE v.book_id = b.id AND v.created_at > DATE_SUB(NOW(), INTERVAL 30 DAY)) DESC, b.approved_at DESC';
    if (sort === 'price_asc')  order = 'b.price ASC, b.approved_at DESC';
    if (sort === 'price_desc') order = 'b.price DESC, b.approved_at DESC';
    if (sort === 'title')      order = 'b.title_ar ASC';
    if (sort === 'rating')     order = 'b.rating_avg DESC, b.rating_count DESC, b.approved_at DESC';

    const off = (page - 1) * limit;
    const [rows] = await db.query(
      'SELECT b.id, b.title_ar, b.title_en, b.title_ku, b.description_ar, b.description_en, b.cover_url, b.price, b.currency, b.is_free, b.grade_id, b.subject_id, b.language, b.stage, b.is_featured, b.rating_avg, b.rating_count, b.wishlist_count, b.approved_at, b.created_at, ' +
      'u.username AS creator_name, g.name_en AS grade_name, g.name_ar AS grade_name_ar, s.name_en AS subject_name, s.name_ar AS subject_name_ar, ' +
      '(SELECT COUNT(*) FROM marketplace_book_views WHERE book_id = b.id) AS view_count, b.total_lessons, b.total_units, b.purchase_count, ' +
      '(SELECT ' + HAS_AUDIO_SQL + ') AS has_audio, (SELECT ' + HAS_TEXT_SQL + ') AS has_text ' +
      'FROM marketplace_books b JOIN users u ON u.id = b.creator_id ' +
      'LEFT JOIN school_grades g ON g.id = b.grade_id LEFT JOIN school_subjects s ON s.id = b.subject_id ' +
      'WHERE ' + where.join(' AND ') + ' ORDER BY ' + order + ' LIMIT ? OFFSET ?',
      [...params, limit, off]
    );
    const [[{ total }]] = await db.query('SELECT COUNT(*) AS total FROM marketplace_books b WHERE ' + where.join(' AND '), params);
    return { books: rows, total, page, limit, sort };
  },

  async getCategories() {
    const [grades] = await db.query(
      `SELECT g.id, g.name_ar, g.name_en, g.rank_order,
              (SELECT COUNT(*) FROM marketplace_books WHERE grade_id = g.id AND status = 'published') AS book_count
       FROM school_grades g
       WHERE EXISTS (SELECT 1 FROM marketplace_books WHERE grade_id = g.id AND status = 'published')
       ORDER BY g.rank_order`
    );
    for (const g of grades) {
      const [subjects] = await db.query(
        `SELECT s.id, s.name_ar, s.name_en, s.color, s.icon_url,
                (SELECT COUNT(*) FROM marketplace_books WHERE grade_id = ? AND subject_id = s.id AND status = 'published') AS book_count
         FROM school_subjects s
         WHERE EXISTS (SELECT 1 FROM marketplace_books WHERE grade_id = ? AND subject_id = s.id AND status = 'published')
         ORDER BY s.name_en`,
        [g.id, g.id]
      );
      g.subjects = subjects;
    }
    // Books with no school grade (open-licence library, adult learning) get their own "General" shelf.
    const [[{ n: generalCount }]] = await db.query(
      "SELECT COUNT(*) AS n FROM marketplace_books WHERE grade_id IS NULL AND status = 'published'"
    );
    if (generalCount > 0) {
      const [subjects] = await db.query(
        `SELECT s.id, s.name_ar, s.name_en, s.color, s.icon_url,
                (SELECT COUNT(*) FROM marketplace_books WHERE grade_id IS NULL AND subject_id = s.id AND status = 'published') AS book_count
         FROM school_subjects s
         WHERE EXISTS (SELECT 1 FROM marketplace_books WHERE grade_id IS NULL AND subject_id = s.id AND status = 'published')
         ORDER BY s.name_en`
      );
      grades.push({ id: 'general', name_ar: 'عام (لجميع الأعمار)', name_en: 'General (all ages)', rank_order: 999, book_count: generalCount, subjects });
    }
    return grades;
  },

  async getFeatured(limit = 6) {
    const [rows] = await db.query(
      `SELECT b.id, b.title_ar, b.title_en, b.cover_url, b.price, b.currency, b.is_free, b.is_featured, b.featured_rank,
              u.username AS creator_name, g.name_en AS grade_name, s.name_en AS subject_name
       FROM marketplace_books b JOIN users u ON u.id = b.creator_id
       LEFT JOIN school_grades g ON g.id = b.grade_id
       LEFT JOIN school_subjects s ON s.id = b.subject_id
       WHERE b.status = 'published' AND b.is_featured = 1
       ORDER BY COALESCE(b.featured_rank, 999), b.approved_at DESC
       LIMIT ?`,
      [limit]
    );
    return rows;
  },

  async getTrending(limit = 8) {
    const [rows] = await db.query(
      `SELECT b.id, b.title_ar, b.title_en, b.cover_url, b.price, b.currency, b.is_free,
              u.username AS creator_name, g.name_en AS grade_name, s.name_en AS subject_name,
              (SELECT COUNT(*) FROM marketplace_book_views v WHERE v.book_id = b.id AND v.created_at > DATE_SUB(NOW(), INTERVAL 7 DAY)) AS week_views
       FROM marketplace_books b JOIN users u ON u.id = b.creator_id
       LEFT JOIN school_grades g ON g.id = b.grade_id
       LEFT JOIN school_subjects s ON s.id = b.subject_id
       WHERE b.status = 'published'
       HAVING week_views > 0
       ORDER BY week_views DESC, b.approved_at DESC
       LIMIT ?`,
      [limit]
    );
    return rows;
  },

  async recordView(bookId, userId, ipHash) {
    // Dedup: one view per user (or IP) per book per 24h
    if (userId) {
      const [[hit]] = await db.query(
        `SELECT id FROM marketplace_book_views WHERE book_id = ? AND user_id = ? AND created_at > DATE_SUB(NOW(), INTERVAL 24 HOUR) LIMIT 1`,
        [bookId, userId]
      );
      if (hit) return { ok: true, deduped: true };
    } else if (ipHash) {
      const [[hit]] = await db.query(
        `SELECT id FROM marketplace_book_views WHERE book_id = ? AND ip_hash = ? AND created_at > DATE_SUB(NOW(), INTERVAL 24 HOUR) LIMIT 1`,
        [bookId, ipHash]
      );
      if (hit) return { ok: true, deduped: true };
    }
    await db.query(
      'INSERT INTO marketplace_book_views (book_id, user_id, ip_hash) VALUES (?, ?, ?)',
      [bookId, userId || null, ipHash || null]
    );
    return { ok: true };
  },

  async getBook(id) {
    const [[book]] = await db.query(
      'SELECT b.*, u.username AS creator_name, g.name_en AS grade_name, g.name_ar AS grade_name_ar, s.name_en AS subject_name, s.name_ar AS subject_name_ar, ' +
      '(SELECT ' + HAS_AUDIO_SQL + ') AS has_audio, (SELECT ' + HAS_TEXT_SQL + ') AS has_text ' +
      'FROM marketplace_books b JOIN users u ON u.id = b.creator_id ' +
      'LEFT JOIN school_grades g ON g.id = b.grade_id LEFT JOIN school_subjects s ON s.id = b.subject_id WHERE b.id = ?', [id]
    );
    if (!book) throw new Error('Book not found');
    const [units] = await db.query('SELECT * FROM marketplace_book_units WHERE book_id = ? ORDER BY rank_order', [id]);
    for (const u of units) {
      const [lessons] = await db.query(
        'SELECT id, unit_id, book_id, code, title_ar, title_en, title_ku, summary_ar, estimated_minutes, game_type, rank_order, status, is_preview, ' +
        'LENGTH(content_json_published) AS content_size FROM marketplace_book_lessons WHERE unit_id = ? ORDER BY rank_order', [u.id]
      );
      u.lessons = lessons;
    }
    book.units = units;
    return book;
  },

  async createBook(creatorId, data) {
    const id = rid('mb_');
    await db.query(
      'INSERT INTO marketplace_books (id, creator_id, grade_id, subject_id, title_ar, title_en, title_ku, description_ar, description_en, cover_url, price, currency, is_free, status) ' +
      'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, "draft")',
      [id, creatorId, data.grade_id || null, data.subject_id || null, data.title_ar, data.title_en || null, data.title_ku || null,
       data.description_ar || null, data.description_en || null, data.cover_url || null, data.price || 0, data.currency || 'IQD', data.is_free ? 1 : 0]
    );
    return id;
  },

  async updateBook(creatorId, bookId, data) {
    const [[book]] = await db.query('SELECT * FROM marketplace_books WHERE id = ?', [bookId]);
    if (!book) throw new Error('Book not found');
    if (book.creator_id !== creatorId) throw new Error('Not your book');
    if (book.status === 'published') throw new Error('Cannot edit a published book');
    const fields = []; const params = [];
    for (const k of ['grade_id','subject_id','title_ar','title_en','title_ku','description_ar','description_en','cover_url','price','currency','is_free']) {
      if (data[k] !== undefined) { fields.push(k + ' = ?'); params.push(k === 'is_free' ? (data[k] ? 1 : 0) : data[k]); }
    }
    if (!fields.length) return;
    params.push(bookId);
    await db.query('UPDATE marketplace_books SET ' + fields.join(', ') + ' WHERE id = ?', params);
  },

  async listMyBooks(creatorId) {
    const [rows] = await db.query(
      'SELECT b.*, ' +
      '(SELECT COUNT(*) FROM marketplace_book_units WHERE book_id = b.id) AS unit_count, ' +
      '(SELECT COUNT(*) FROM marketplace_book_lessons WHERE book_id = b.id) AS lesson_count, ' +
      '(SELECT COUNT(*) FROM marketplace_book_lessons WHERE book_id = b.id AND status = "published") AS published_lesson_count ' +
      'FROM marketplace_books b WHERE b.creator_id = ? ORDER BY b.created_at DESC', [creatorId]
    );
    return rows;
  },

  async submitForReview(creatorId, bookId) {
    const [[book]] = await db.query('SELECT * FROM marketplace_books WHERE id = ?', [bookId]);
    if (!book) throw new Error('Book not found');
    if (book.creator_id !== creatorId) throw new Error('Not your book');
    if (!['draft', 'rejected'].includes(book.status)) throw new Error('Cannot submit in status: ' + book.status);
    const [[{ n: lessonCount }]] = await db.query('SELECT COUNT(*) AS n FROM marketplace_book_lessons WHERE book_id = ?', [bookId]);
    if (lessonCount === 0) throw new Error('Add at least one lesson before submitting');
    const [[{ n: incomplete }]] = await db.query(
      'SELECT COUNT(*) AS n FROM marketplace_book_lessons WHERE book_id = ? AND (content_json IS NULL OR game_type IS NULL)', [bookId]
    );
    if (incomplete > 0) throw new Error(incomplete + ' lessons need content and a game type');
    await db.query('UPDATE marketplace_books SET status = "pending", submitted_at = NOW(), rejection_reason = NULL WHERE id = ?', [bookId]);
    return { status: 'pending' };
  },

  async getProfile(userId) {
    const [[p]] = await db.query('SELECT * FROM creator_profiles WHERE user_id = ?', [userId]);
    return p || { user_id: userId, verified: 0 };
  },

  async upsertProfile(userId, d) {
    await db.query(
      'INSERT INTO creator_profiles (user_id, avatar_url, bio_ar, bio_en, payout_method, payout_details, tax_id) VALUES (?, ?, ?, ?, ?, ?, ?) ' +
      'ON DUPLICATE KEY UPDATE avatar_url=COALESCE(VALUES(avatar_url), avatar_url), bio_ar=VALUES(bio_ar), bio_en=VALUES(bio_en), payout_method=VALUES(payout_method), payout_details=VALUES(payout_details), tax_id=VALUES(tax_id)',
      [userId, d.avatar_url || null, d.bio_ar || null, d.bio_en || null, d.payout_method || null, d.payout_details || null, d.tax_id || null]
    );
  },

  async creatorEarnings(creatorId) {
    const [rows] = await db.query(
      'SELECT ce.*, b.title_ar AS book_title_ar, b.title_en AS book_title_en FROM creator_earnings ce ' +
      'JOIN marketplace_books b ON b.id = ce.book_id WHERE ce.creator_id = ? ORDER BY ce.created_at DESC', [creatorId]
    );
    const [[totals]] = await db.query(
      'SELECT COALESCE(SUM(gross),0) AS total_gross, COALESCE(SUM(net),0) AS total_net, ' +
      'COALESCE(SUM(CASE WHEN paid_at IS NULL THEN net ELSE 0 END),0) AS unpaid_net, ' +
      'COALESCE(SUM(CASE WHEN paid_at IS NOT NULL THEN net ELSE 0 END),0) AS paid_net ' +
      'FROM creator_earnings WHERE creator_id = ?', [creatorId]
    );
    return { entries: rows, totals };
  },

  async hasPurchased(userId, bookId) {
    const [[row]] = await db.query('SELECT id FROM marketplace_purchases WHERE user_id = ? AND book_id = ?', [userId, bookId]);
    return !!row;
  },

  // Paid membership does not create a perpetual book purchase.
  // Existing purchased books remain permanent; Pro-only books require
  // the live server-side subscription entitlement at every protected read.
  async canReadBook(userId, bookId) {
    if (!userId) return false;
    if (await this.hasPurchased(userId, bookId)) return true;
    return Subs.isPro(userId);
  },

  async addProBook(userId, bookId) {
    const [[book]] = await db.query(
      'SELECT id, is_free, price, status FROM marketplace_books WHERE id = ?',
      [bookId]
    );
    if (!book || book.status !== 'published') throw new Error('Book not available');
    // A zero-priced premium catalog entry is Pro-only (no book price).
    // The explicit is_free flag controls access, not a numeric price of 0.
    if (book.is_free) throw new Error('Use free checkout for this book');
    if (!(await Subs.isPro(userId))) {
      return { method: 'pro', requires_pro: true, message: 'Upgrade to Erydu Pro for premium books' };
    }
    if (await this.hasPurchased(userId, bookId)) {
      return { method: 'owned', owned: true };
    }
    await db.query(
      `INSERT INTO marketplace_pro_library (user_id, book_id, hidden_at)
       VALUES (?, ?, NULL)
       ON DUPLICATE KEY UPDATE hidden_at = NULL`,
      [userId, bookId]
    );
    return { method: 'pro_library', in_library: true, access_type: 'pro' };
  },

  async grantPurchase(userId, bookId, { orderId = null, amount = 0, currency = 'IQD' } = {}) {
    const id = rid('mp_');
    await db.query('INSERT IGNORE INTO marketplace_purchases (id, user_id, book_id, order_id, amount, currency) VALUES (?, ?, ?, ?, ?, ?)',
      [id, userId, bookId, orderId, amount, currency]);
    try { await this.bumpPurchaseCount(bookId); } catch {}
    // Fire-and-forget: buyer receipt + teacher sale alert
    this.notifyPurchase(userId, bookId, { orderId, amount, currency }).catch(e => console.error('notifyPurchase:', e.message));
    return id;
  },

  // One visible library, two fundamentally different entitlements:
  // purchases remain permanent; Pro shelf items disappear while Pro lapses
  // and reappear if the learner renews.
  async listPurchasedForUser(userId, hidden = false) {
    const [purchases] = await db.query(
      'SELECT b.*, p.purchased_at, u.username AS creator_name, (SELECT ' + HAS_AUDIO_SQL + ') AS has_audio, (SELECT ' + HAS_TEXT_SQL + `) AS has_text,
        'purchased' AS access_type
       FROM marketplace_purchases p
       JOIN marketplace_books b ON b.id = p.book_id
       JOIN users u ON u.id = b.creator_id
       WHERE p.user_id = ? AND b.status = 'published' AND p.hidden_at IS ` + (hidden ? 'NOT NULL' : 'NULL') +
      ' ORDER BY p.purchased_at DESC',
      [userId]
    );
    if (!(await Subs.isPro(userId))) return purchases;
    const [proBooks] = await db.query(
      'SELECT b.*, pl.added_at AS purchased_at, u.username AS creator_name, (SELECT ' + HAS_AUDIO_SQL + ') AS has_audio, (SELECT ' + HAS_TEXT_SQL + `) AS has_text,
        'pro' AS access_type
       FROM marketplace_pro_library pl
       JOIN marketplace_books b ON b.id = pl.book_id
       JOIN users u ON u.id = b.creator_id
       WHERE pl.user_id = ? AND b.status = 'published' AND pl.hidden_at IS ` + (hidden ? 'NOT NULL' : 'NULL') +
      ` AND NOT EXISTS (SELECT 1 FROM marketplace_purchases p
                       WHERE p.user_id = pl.user_id AND p.book_id = pl.book_id)
       ORDER BY pl.added_at DESC`,
      [userId]
    );
    return [...purchases, ...proBooks].sort(
      (a, b) => new Date(b.purchased_at) - new Date(a.purchased_at)
    );
  },

  async setPurchaseHidden(userId, bookId, hidden) {
    const [r] = await db.query(
      'UPDATE marketplace_purchases SET hidden_at = ' + (hidden ? 'NOW()' : 'NULL') +
      ' WHERE user_id = ? AND book_id = ?', [userId, bookId]
    );
    if (r.affectedRows) return { ok: true, hidden: !!hidden };
    // Only an active subscriber may manage a Pro-only shelf entry.
    if (!(await Subs.isPro(userId))) throw new Error('You do not have this book');
    const [pro] = await db.query(
      'UPDATE marketplace_pro_library SET hidden_at = ' + (hidden ? 'NOW()' : 'NULL') +
      ' WHERE user_id = ? AND book_id = ?', [userId, bookId]
    );
    if (!pro.affectedRows) throw new Error('You do not have this book');
    return { ok: true, hidden: !!hidden };
  },

  async onOrderPaid(order) {
    if (!order) return;

    // Bundle purchase branch
    if (order.bundle_id && !order.book_id) {
      try {
        const [[bundle]] = await db.query('SELECT * FROM marketplace_bundles WHERE id = ?', [order.bundle_id]);
        if (bundle) {
          await this.grantBundlePurchase(order.user_id, order.bundle_id, { orderId: order.id, amount: order.amount, currency: order.currency });
          if (order.coupon_id) {
            try { await this.recordCouponRedemption(order.coupon_id, order.user_id, order.id, Number(order.discount_amount) || 0); } catch {}
          }
        }
      } catch (e) { console.error('bundle onOrderPaid:', e.message); }
      return;
    }

    if (!order.book_id) return;
    const [[book]] = await db.query('SELECT * FROM marketplace_books WHERE id = ?', [order.book_id]);
    if (!book) return;
    await this.grantPurchase(order.user_id, order.book_id, { orderId: order.id, amount: order.amount, currency: order.currency });
    const [[settings]] = await db.query('SELECT * FROM marketplace_settings WHERE id = 1');
    const pct = book.commission_pct != null ? Number(book.commission_pct) : Number((settings && settings.default_commission_pct) || 20);
    const gross = Number(order.amount) || 0;
    const commission = +(gross * pct / 100).toFixed(2);
    const net = +(gross - commission).toFixed(2);
    const id = rid('ce_');
    await db.query(
      'INSERT INTO creator_earnings (id, creator_id, order_id, book_id, gross, commission, net, currency) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [id, book.creator_id, order.id, order.book_id, gross, commission, net, order.currency || 'IQD']
    );

    // Record coupon redemption if the order used one
    if (order.coupon_id) {
      try { await this.recordCouponRedemption(order.coupon_id, order.user_id, order.id, Number(order.discount_amount) || 0); } catch (e) { console.error('coupon redemption:', e.message); }
    }
  },

  // ── Reviews ────────────────────────────────────────────────────────
  async canReview(userId, bookId) {
    const [[own]] = await db.query('SELECT id FROM marketplace_purchases WHERE user_id = ? AND book_id = ? LIMIT 1', [userId, bookId]);
    return !!own;
  },

  async createReview(userId, bookId, { rating, title, body }) {
    if (!rating || rating < 1 || rating > 5) throw new Error('Rating must be 1-5');
    if (!await this.canReview(userId, bookId)) throw new Error('Purchase this book before reviewing');

    const id = rid('mrv_');
    await db.query(
      `INSERT INTO marketplace_reviews (id, book_id, user_id, rating, title, body)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE rating = VALUES(rating), title = VALUES(title), body = VALUES(body), updated_at = NOW()`,
      [id, bookId, userId, rating, title || null, body || null]
    );
    await this.recalcBookRating(bookId);
    return { ok: true };
  },

  async listReviews(bookId, opts = {}) {
    const { sort = 'recent', page = 1, limit = 10 } = opts;
    const off = (page - 1) * limit;
    const order = sort === 'helpful' ? 'helpful_count DESC, created_at DESC'
                : sort === 'rating_high' ? 'rating DESC, created_at DESC'
                : sort === 'rating_low'  ? 'rating ASC, created_at DESC'
                : 'created_at DESC';
    const [rows] = await db.query(
      `SELECT r.id, r.rating, r.title, r.body, r.helpful_count, r.created_at, r.updated_at, r.user_id,
              u.username AS user_name,
              (SELECT COUNT(*) FROM marketplace_purchases WHERE user_id = r.user_id AND book_id = r.book_id) AS verified_purchase
       FROM marketplace_reviews r JOIN users u ON u.id = r.user_id
       WHERE r.book_id = ? ORDER BY ` + order + ` LIMIT ? OFFSET ?`,
      [bookId, limit, off]
    );
    const [[{ total }]] = await db.query('SELECT COUNT(*) AS total FROM marketplace_reviews WHERE book_id = ?', [bookId]);
    return { reviews: rows, total, page, limit, sort };
  },

  async deleteReview(userId, reviewId) {
    const [[r]] = await db.query('SELECT id, book_id, user_id FROM marketplace_reviews WHERE id = ?', [reviewId]);
    if (!r) throw new Error('Review not found');
    if (r.user_id !== userId) throw new Error('Not your review');
    await db.query('DELETE FROM marketplace_reviews WHERE id = ?', [reviewId]);
    await db.query('DELETE FROM marketplace_review_votes WHERE review_id = ?', [reviewId]);
    await this.recalcBookRating(r.book_id);
    return { ok: true };
  },

  async voteHelpful(userId, reviewId) {
    const [[existing]] = await db.query('SELECT review_id FROM marketplace_review_votes WHERE review_id = ? AND user_id = ?', [reviewId, userId]);
    if (existing) {
      await db.query('DELETE FROM marketplace_review_votes WHERE review_id = ? AND user_id = ?', [reviewId, userId]);
      await db.query('UPDATE marketplace_reviews SET helpful_count = GREATEST(helpful_count - 1, 0) WHERE id = ?', [reviewId]);
      return { ok: true, voted: false };
    }
    await db.query('INSERT INTO marketplace_review_votes (review_id, user_id) VALUES (?, ?)', [reviewId, userId]);
    await db.query('UPDATE marketplace_reviews SET helpful_count = helpful_count + 1 WHERE id = ?', [reviewId]);
    return { ok: true, voted: true };
  },

  async recalcBookRating(bookId) {
    const [[agg]] = await db.query('SELECT COUNT(*) AS cnt, COALESCE(AVG(rating), 0) AS avg FROM marketplace_reviews WHERE book_id = ?', [bookId]);
    await db.query('UPDATE marketplace_books SET rating_avg = ?, rating_count = ? WHERE id = ?',
      [Number(agg.avg).toFixed(2), agg.cnt, bookId]);
  },

  // ── Wishlist ────────────────────────────────────────────────────────
  async listWishlist(userId) {
    const [rows] = await db.query(
      `SELECT b.id, b.title_ar, b.title_en, b.cover_url, b.price, b.currency, b.is_free, b.rating_avg, b.rating_count,
              u.username AS creator_name, g.name_en AS grade_name, s.name_en AS subject_name, w.created_at AS wishlisted_at
       FROM marketplace_wishlist w
       JOIN marketplace_books b ON b.id = w.book_id
       JOIN users u ON u.id = b.creator_id
       LEFT JOIN school_grades g ON g.id = b.grade_id
       LEFT JOIN school_subjects s ON s.id = b.subject_id
       WHERE w.user_id = ? AND b.status = 'published'
       ORDER BY w.created_at DESC`,
      [userId]
    );
    return rows;
  },

  async addWishlist(userId, bookId) {
    await db.query('INSERT IGNORE INTO marketplace_wishlist (user_id, book_id) VALUES (?, ?)', [userId, bookId]);
    await db.query('UPDATE marketplace_books SET wishlist_count = (SELECT COUNT(*) FROM marketplace_wishlist WHERE book_id = ?) WHERE id = ?', [bookId, bookId]);
    return { ok: true, wishlisted: true };
  },

  async removeWishlist(userId, bookId) {
    await db.query('DELETE FROM marketplace_wishlist WHERE user_id = ? AND book_id = ?', [userId, bookId]);
    await db.query('UPDATE marketplace_books SET wishlist_count = (SELECT COUNT(*) FROM marketplace_wishlist WHERE book_id = ?) WHERE id = ?', [bookId, bookId]);
    return { ok: true, wishlisted: false };
  },

  async isWishlisted(userId, bookId) {
    const [[r]] = await db.query('SELECT 1 AS x FROM marketplace_wishlist WHERE user_id = ? AND book_id = ? LIMIT 1', [userId, bookId]);
    return !!r;
  },

  // ── Preview (free sample) ───────────────────────────────────────────
  async getPreview(bookId, lessonId = null) {
    // All lessons the creator marked as preview (the reader can switch between them)
    const [previewList] = await db.query(
      `SELECT id, title_ar, title_en, rank_order FROM marketplace_book_lessons
       WHERE book_id = ? AND status = 'published' AND is_preview = 1 ORDER BY rank_order`,
      [bookId]
    );
    // A specific preview lesson was asked for: only if it really is a preview lesson of this book
    let [[lesson]] = lessonId && previewList.some((l) => l.id === lessonId)
      ? await db.query(
          `SELECT id, title_ar, title_en, content_json_published, game_type, rank_order, unit_id
           FROM marketplace_book_lessons WHERE id = ? AND book_id = ?`, [lessonId, bookId])
      : [[null]];
    // Otherwise prefer an explicitly marked preview lesson; else the first published
    if (!lesson) [[lesson]] = await db.query(
      `SELECT id, title_ar, title_en, content_json_published, game_type, rank_order, unit_id
       FROM marketplace_book_lessons
       WHERE book_id = ? AND status = 'published' AND is_preview = 1
       ORDER BY rank_order LIMIT 1`,
      [bookId]
    );
    if (!lesson) {
      [[lesson]] = await db.query(
        `SELECT id, title_ar, title_en, content_json_published, game_type, rank_order, unit_id
         FROM marketplace_book_lessons
         WHERE book_id = ? AND status = 'published'
         ORDER BY rank_order LIMIT 1`,
        [bookId]
      );
    }
    if (!lesson) return null;

    // Unit title
    let unit = null;
    if (lesson.unit_id) {
      const [[u]] = await db.query('SELECT id, title_ar, title_en FROM marketplace_book_units WHERE id = ?', [lesson.unit_id]);
      unit = u || null;
    }

    let content = null;
    if (lesson.content_json_published) {
      try { content = typeof lesson.content_json_published === 'string' ? JSON.parse(lesson.content_json_published) : lesson.content_json_published; } catch {}
    }
    return {
      lesson: { id: lesson.id, title_ar: lesson.title_ar, title_en: lesson.title_en, game_type: lesson.game_type, rank_order: lesson.rank_order },
      unit,
      content,
      lessons: previewList.map((l) => ({ id: l.id, title_ar: l.title_ar, title_en: l.title_en, rank_order: l.rank_order })),
      is_sample: true,
    };
  },

  // A lesson for reading: the owner sees every published lesson, anyone else only the preview lessons.
  async getReadableLesson(userId, bookId, lessonId) {
    const [[lesson]] = await db.query(
      `SELECT l.id, l.unit_id, l.title_ar, l.title_en, l.estimated_minutes, l.rank_order, l.is_preview, l.content_json_published
       FROM marketplace_book_lessons l JOIN marketplace_books b ON b.id = l.book_id
       WHERE l.id = ? AND l.book_id = ? AND l.status = 'published' AND b.status = 'published'`,
      [lessonId, bookId]
    );
    if (!lesson) return { error: 'not_found' };
    const owned = userId ? await this.canReadBook(userId, bookId) : false;
    if (!owned && !lesson.is_preview) return { error: 'locked' };
    // reading order = unit order, then lesson order
    const [order] = await db.query(
      `SELECT l.id, l.title_ar, l.title_en, l.is_preview FROM marketplace_book_lessons l
       JOIN marketplace_book_units u ON u.id = l.unit_id
       WHERE l.book_id = ? AND l.status = 'published' ORDER BY u.rank_order, l.rank_order`,
      [bookId]
    );
    const i = order.findIndex((x) => x.id === lessonId);
    const open = (x) => x && (owned || x.is_preview);
    const nav = (x) => (x ? { id: x.id, title_ar: x.title_ar, title_en: x.title_en, locked: !open(x) } : null);
    let content = null;
    try { content = typeof lesson.content_json_published === 'string' ? JSON.parse(lesson.content_json_published) : lesson.content_json_published; } catch { content = null; }
    let position = null;
    let progressPct = 0;
    if (owned && userId) {
      const [[p]] = await db.query('SELECT position, progress_pct FROM marketplace_book_progress WHERE user_id = ? AND book_id = ? AND lesson_id = ?', [userId, bookId, lessonId]);
      if (p) { position = parseJson(p.position); progressPct = p.progress_pct; }
    }
    return {
      owned,
      saved: { position, progress_pct: progressPct },
      lesson: { id: lesson.id, unit_id: lesson.unit_id, title_ar: lesson.title_ar, title_en: lesson.title_en, estimated_minutes: lesson.estimated_minutes },
      content,
      position: { index: i + 1, total: order.length },
      prev: nav(order[i - 1]),
      next: nav(order[i + 1]),
    };
  },

  // The file behind a lesson's `file` block, if the reader may open this lesson.
  async getLessonFile(userId, bookId, lessonId) {
    const r = await this.getReadableLesson(userId, bookId, lessonId);
    if (r.error) return r;
    const block = (r.content?.blocks || []).find((b) => b.type === 'file');
    const key = block?.props?.file;
    if (!key || !FILE_KEY_RE.test(key)) return { error: 'not_found' };
    const ext = key.split('.').pop();
    return { path: path.join(FILES_DIR, key), type: FILE_TYPES[ext], name: String(block.props.name || key).slice(0, 120) };
  },

  async setPreviewFlag(userId, lessonId, isPreview) {
    // Only the creator can flag a lesson as preview
    const [[row]] = await db.query(
      `SELECT l.id, b.creator_id FROM marketplace_book_lessons l
       JOIN marketplace_books b ON b.id = l.book_id WHERE l.id = ?`,
      [lessonId]
    );
    if (!row) throw new Error('Lesson not found');
    if (row.creator_id !== userId) throw new Error('Not your book');
    await db.query('UPDATE marketplace_book_lessons SET is_preview = ? WHERE id = ?', [isPreview ? 1 : 0, lessonId]);
    return { ok: true, is_preview: !!isPreview };
  },

  // ── Progress ────────────────────────────────────────────────────────
  // Only these keys are stored, with bounded values: scroll ratio, PDF page / zoom, EPUB location
  cleanPosition(pos) {
    if (!pos || typeof pos !== 'object') return null;
    const out = {};
    if (Number.isFinite(pos.scroll)) out.scroll = Math.max(0, Math.min(1, Number(pos.scroll.toFixed(4))));
    if (Number.isInteger(pos.page) && pos.page >= 1 && pos.page <= 100000) out.page = pos.page;
    if (Number.isFinite(pos.zoom)) out.zoom = Math.max(0.25, Math.min(5, Number(pos.zoom.toFixed(2))));
    if (typeof pos.cfi === 'string' && pos.cfi.length <= 300) out.cfi = pos.cfi;
    // audiobooks: which recording and how many seconds in
    if (Number.isInteger(pos.track) && pos.track >= 0 && pos.track <= 9999) out.track = pos.track;
    if (Number.isFinite(pos.time)) out.time = Math.max(0, Math.min(1000000, Math.floor(pos.time)));
    return Object.keys(out).length ? out : null;
  },

  async recordProgress(userId, bookId, lessonId, progressPct, position = null) {
    // Purchases remain permanent; a Pro membership grants revocable access.
    if (!(await this.canReadBook(userId, bookId))) {
      throw new Error('Get this book or upgrade to Pro first');
    }
    // the lesson must belong to this book
    const [[les]] = await db.query('SELECT id FROM marketplace_book_lessons WHERE id = ? AND book_id = ?', [lessonId, bookId]);
    if (!les) throw new Error('Lesson not found');
    const pos = this.cleanPosition(position);

    await db.query(
      `INSERT INTO marketplace_book_progress (user_id, book_id, lesson_id, progress_pct, position)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE progress_pct = GREATEST(progress_pct, VALUES(progress_pct)),
         position = COALESCE(VALUES(position), position), last_read_at = NOW()`,
      [userId, bookId, lessonId, Math.max(0, Math.min(100, progressPct | 0)), pos ? JSON.stringify(pos) : null]
    );
    return { ok: true };
  },

  async getProgress(userId, bookId) {
    if (!(await this.canReadBook(userId, bookId))) return null;

    const [[last]] = await db.query(
      `SELECT p.lesson_id, p.progress_pct, p.last_read_at, p.position, l.title_ar, l.title_en, l.rank_order
       FROM marketplace_book_progress p
       LEFT JOIN marketplace_book_lessons l ON l.id = p.lesson_id
       WHERE p.user_id = ? AND p.book_id = ?
       ORDER BY p.last_read_at DESC LIMIT 1`,
      [userId, bookId]
    );
    const [[stats]] = await db.query(
      `SELECT COUNT(*) AS lessons_started,
              SUM(CASE WHEN progress_pct >= 100 THEN 1 ELSE 0 END) AS lessons_completed,
              COALESCE(AVG(progress_pct), 0) AS avg_pct
       FROM marketplace_book_progress WHERE user_id = ? AND book_id = ?`,
      [userId, bookId]
    );
    const [perLesson] = await db.query('SELECT lesson_id, progress_pct FROM marketplace_book_progress WHERE user_id = ? AND book_id = ?', [userId, bookId]);
    const [[totals]] = await db.query('SELECT total_lessons FROM marketplace_books WHERE id = ?', [bookId]);
    const totalLessons = totals ? totals.total_lessons : 0;
    const overallPct = totalLessons > 0 ? Math.round((stats.lessons_completed / totalLessons) * 100) : 0;

    return {
      last_lesson_id: last ? last.lesson_id : null,
      last_position: last ? parseJson(last.position) : null,
      per_lesson: perLesson,
      last_lesson_title: last ? (last.title_ar || last.title_en) : null,
      last_pct: last ? last.progress_pct : 0,
      last_read_at: last ? last.last_read_at : null,
      lessons_started: stats.lessons_started || 0,
      lessons_completed: stats.lessons_completed || 0,
      total_lessons: totalLessons,
      overall_pct: overallPct,
    };
  },

  async listInProgress(userId, limit = 5) {
    const [rows] = await db.query(
      `SELECT b.id, b.title_ar, b.title_en, b.cover_url, b.is_free, b.price, b.currency,
              u.username AS creator_name, b.total_lessons,
              MAX(p.last_read_at) AS last_read_at,
              SUM(CASE WHEN p.progress_pct >= 100 THEN 1 ELSE 0 END) AS lessons_completed,
              (SELECT lesson_id FROM marketplace_book_progress WHERE user_id = ? AND book_id = b.id ORDER BY last_read_at DESC LIMIT 1) AS last_lesson_id,
              (SELECT l.title_ar FROM marketplace_book_progress pg JOIN marketplace_book_lessons l ON l.id = pg.lesson_id WHERE pg.user_id = ? AND pg.book_id = b.id ORDER BY pg.last_read_at DESC LIMIT 1) AS last_lesson_title
       FROM marketplace_book_progress p
       JOIN marketplace_books b ON b.id = p.book_id
       JOIN users u ON u.id = b.creator_id
       WHERE p.user_id = ? AND b.status = 'published'
         AND NOT EXISTS (SELECT 1 FROM marketplace_purchases hp WHERE hp.user_id = p.user_id AND hp.book_id = b.id AND hp.hidden_at IS NOT NULL)
         AND NOT EXISTS (SELECT 1 FROM marketplace_pro_library ph WHERE ph.user_id = p.user_id AND ph.book_id = b.id AND ph.hidden_at IS NOT NULL)
         AND (? = 1 OR EXISTS (SELECT 1 FROM marketplace_purchases own WHERE own.user_id = p.user_id AND own.book_id = b.id))
       GROUP BY b.id
       ORDER BY MAX(p.last_read_at) DESC
       LIMIT ?`,
      [userId, userId, userId, (await Subs.isPro(userId)) ? 1 : 0, limit]
    );
    for (const r of rows) {
      r.overall_pct = r.total_lessons > 0 ? Math.round((r.lessons_completed / r.total_lessons) * 100) : 0;
    }
    return rows;
  },

  // Called when a purchase completes — updates cached purchase_count
  async bumpPurchaseCount(bookId) {
    await db.query('UPDATE marketplace_books SET purchase_count = (SELECT COUNT(*) FROM marketplace_purchases WHERE book_id = ?) WHERE id = ?', [bookId, bookId]);
  },

  // ── Creator analytics ───────────────────────────────────────────────
  async getCreatorOverview(creatorId) {
    // Totals across all books
    const [[totals]] = await db.query(
      `SELECT
         COUNT(DISTINCT b.id) AS book_count,
         COALESCE(SUM(b.rating_avg * b.rating_count) / NULLIF(SUM(b.rating_count), 0), 0) AS avg_rating,
         COALESCE(SUM(b.rating_count), 0) AS rating_count,
         COALESCE(SUM(b.purchase_count), 0) AS purchase_count,
         COALESCE(SUM(b.wishlist_count), 0) AS wishlist_count
       FROM marketplace_books b
       WHERE b.creator_id = ?`,
      [creatorId]
    );

    const [[views]] = await db.query(
      `SELECT COUNT(*) AS n FROM marketplace_book_views v
       JOIN marketplace_books b ON b.id = v.book_id WHERE b.creator_id = ?`,
      [creatorId]
    );

    const [[earnings]] = await db.query(
      `SELECT COALESCE(SUM(gross),0) AS total_gross, COALESCE(SUM(net),0) AS total_net,
              COALESCE(SUM(commission),0) AS total_commission,
              COALESCE(SUM(CASE WHEN paid_at IS NULL THEN net ELSE 0 END),0) AS unpaid_net,
              COALESCE(SUM(CASE WHEN paid_at IS NOT NULL THEN net ELSE 0 END),0) AS paid_net
       FROM creator_earnings WHERE creator_id = ?`,
      [creatorId]
    );

    const [[last30]] = await db.query(
      `SELECT COALESCE(SUM(gross),0) AS gross_30d, COALESCE(SUM(net),0) AS net_30d,
              COUNT(*) AS orders_30d
       FROM creator_earnings WHERE creator_id = ? AND created_at > DATE_SUB(NOW(), INTERVAL 30 DAY)`,
      [creatorId]
    );

    return {
      book_count: totals.book_count,
      avg_rating: Number(totals.avg_rating).toFixed(2),
      rating_count: totals.rating_count,
      purchase_count: totals.purchase_count,
      wishlist_count: totals.wishlist_count,
      views: views.n,
      earnings: {
        gross: Number(earnings.total_gross),
        net: Number(earnings.total_net),
        commission: Number(earnings.total_commission),
        unpaid_net: Number(earnings.unpaid_net),
        paid_net: Number(earnings.paid_net),
      },
      last_30d: {
        gross: Number(last30.gross_30d),
        net: Number(last30.net_30d),
        orders: last30.orders_30d,
      },
    };
  },

  async getCreatorTimeseries(creatorId, days = 30) {
    const [rows] = await db.query(
      `SELECT DATE(ce.created_at) AS day,
              COUNT(*) AS orders,
              COALESCE(SUM(ce.gross), 0) AS gross,
              COALESCE(SUM(ce.net), 0) AS net
       FROM creator_earnings ce
       WHERE ce.creator_id = ? AND ce.created_at > DATE_SUB(NOW(), INTERVAL ? DAY)
       GROUP BY DATE(ce.created_at)
       ORDER BY day`,
      [creatorId, days]
    );
    return rows;
  },

  async listCreatorBooks(creatorId) {
    const [rows] = await db.query(
      `SELECT b.id, b.title_ar, b.title_en, b.cover_url, b.price, b.currency, b.is_free, b.status, b.is_featured,
              b.rating_avg, b.rating_count, b.purchase_count, b.wishlist_count, b.total_lessons, b.approved_at,
              (SELECT COUNT(*) FROM marketplace_book_views WHERE book_id = b.id) AS view_count,
              (SELECT COALESCE(SUM(net), 0) FROM creator_earnings WHERE book_id = b.id) AS net_earned,
              (SELECT COALESCE(SUM(gross), 0) FROM creator_earnings WHERE book_id = b.id) AS gross_earned
       FROM marketplace_books b
       WHERE b.creator_id = ?
       ORDER BY b.updated_at DESC`,
      [creatorId]
    );
    return rows;
  },

  async getBookAnalytics(creatorId, bookId, days = 30) {
    const [[book]] = await db.query(
      'SELECT * FROM marketplace_books WHERE id = ? AND creator_id = ?',
      [bookId, creatorId]
    );
    if (!book) throw new Error('Book not found or not yours');

    const [[views]] = await db.query('SELECT COUNT(*) AS n FROM marketplace_book_views WHERE book_id = ?', [bookId]);
    const [viewSeries] = await db.query(
      `SELECT DATE(created_at) AS day, COUNT(*) AS views FROM marketplace_book_views
       WHERE book_id = ? AND created_at > DATE_SUB(NOW(), INTERVAL ? DAY)
       GROUP BY DATE(created_at) ORDER BY day`,
      [bookId, days]
    );
    const [salesSeries] = await db.query(
      `SELECT DATE(created_at) AS day, COUNT(*) AS orders,
              COALESCE(SUM(gross), 0) AS gross, COALESCE(SUM(net), 0) AS net
       FROM creator_earnings WHERE book_id = ? AND created_at > DATE_SUB(NOW(), INTERVAL ? DAY)
       GROUP BY DATE(created_at) ORDER BY day`,
      [bookId, days]
    );
    const [[earn]] = await db.query(
      'SELECT COALESCE(SUM(gross),0) AS gross, COALESCE(SUM(net),0) AS net FROM creator_earnings WHERE book_id = ?',
      [bookId]
    );
    const [reviews] = await db.query(
      `SELECT rating, COUNT(*) AS n FROM marketplace_reviews WHERE book_id = ? GROUP BY rating`,
      [bookId]
    );

    return {
      book: { id: book.id, title_ar: book.title_ar, title_en: book.title_en, cover_url: book.cover_url, status: book.status, price: book.price, currency: book.currency, is_free: book.is_free },
      views_total: views.n,
      purchase_count: book.purchase_count,
      wishlist_count: book.wishlist_count,
      rating_avg: book.rating_avg,
      rating_count: book.rating_count,
      earned: { gross: Number(earn.gross), net: Number(earn.net) },
      view_series: viewSeries,
      sales_series: salesSeries,
      rating_breakdown: reviews.reduce((acc, r) => ({ ...acc, [r.rating]: r.n }), {}),
    };
  },

  // ── Post-purchase notification fan-out ─────────────────────────────
  async notifyPurchase(userId, bookId, { orderId = null, amount = 0, currency = 'IQD' } = {}) {
    try {
      const [[book]] = await db.query(
        `SELECT b.id, b.title_ar, b.title_en, b.creator_id, b.commission_pct, b.price, b.is_free,
                u.email AS creator_email, u.username AS creator_username
         FROM marketplace_books b JOIN users u ON u.id = b.creator_id WHERE b.id = ?`,
        [bookId]
      );
      if (!book) return;

      const [[buyer]] = await db.query('SELECT id, username, email FROM users WHERE id = ?', [userId]);
      const title = book.title_ar || book.title_en;
      const base = process.env.APP_URL || 'https://realtime.erydu.com';
      const mktBase = process.env.MARKETPLACE_URL || 'https://marketplace.erydu.com';

      const notify = require('./notificationService').notify;
      const MailService = require('./mailService');

      // 1. Buyer — in-app + email receipt
      await notify(buyer.id, {
        type: 'marketplace_purchase_confirmed',
        category: 'marketplace',
        override: {
          title: 'Purchase confirmed',
          body: `"${title}" is now in your library.`,
          icon: '📚',
          action_url: '/school',
        },
        channels: ['push', 'in_app'],
      }).catch(() => {});

      if (buyer.email) {
        MailService.sendMarketplaceReceipt(buyer.email, {
          username: buyer.username,
          bookTitle: title,
          amount, currency, orderId,
          libraryUrl: mktBase + '/library',
          userId: buyer.id,
        }).catch(e => console.error('receipt email:', e.message));
      }

      // 2. Teacher — in-app + email "you made a sale"
      const settings = await db.query('SELECT default_commission_pct FROM marketplace_settings WHERE id = 1').catch(() => [[{ default_commission_pct: 20 }]]);
      const pct = book.commission_pct != null ? Number(book.commission_pct) : Number(settings[0][0]?.default_commission_pct || 20);
      const gross = Number(amount) || 0;
      const net = +(gross * (1 - pct / 100)).toFixed(2);

      await notify(book.creator_id, {
        type: 'marketplace_new_sale',
        category: 'marketplace',
        override: {
          title: 'You made a sale! 🎉',
          body: `${buyer.username || 'A student'} bought "${title}" — you earned ${net} ${currency}.`,
          icon: '💰',
          action_url: '/marketplace/analytics',
        },
        channels: ['push', 'in_app'],
      }).catch(() => {});

      if (book.creator_email) {
        MailService.sendNewSale(book.creator_email, {
          username: book.creator_username,
          bookTitle: title,
          buyerName: buyer.username,
          amount: gross, currency,
          netAmount: net,
          dashboardUrl: base + '/admin/marketplace/analytics',
          userId: book.creator_id,
        }).catch(e => console.error('sale email:', e.message));
      }
    } catch (e) {
      console.error('notifyPurchase failed:', e.message);
    }
  },

  // ── Public teacher profile ──────────────────────────────────────────
  async getTeacherProfile(username) {
    const [[user]] = await db.query(
      `SELECT u.id, u.username, u.created_at,
              cp.bio_ar, cp.bio_en, cp.avatar_url, cp.verified, cp.verified_at,
              (SELECT COUNT(*) FROM marketplace_books WHERE creator_id = u.id AND status = 'published') AS book_count,
              (SELECT COALESCE(SUM(purchase_count), 0) FROM marketplace_books WHERE creator_id = u.id) AS total_sales,
              (SELECT COALESCE(AVG(rating_avg), 0) FROM marketplace_books WHERE creator_id = u.id AND rating_count > 0) AS avg_rating,
              (SELECT COALESCE(SUM(rating_count), 0) FROM marketplace_books WHERE creator_id = u.id) AS total_ratings
       FROM users u
       LEFT JOIN creator_profiles cp ON cp.user_id = u.id
       WHERE u.username = ? AND u.role IN ('teacher','developer','admin') LIMIT 1`,
      [username]
    );
    if (!user) return null;

    const [books] = await db.query(
      `SELECT b.id, b.title_ar, b.title_en, b.description_ar, b.description_en, b.cover_url,
              b.price, b.currency, b.is_free, b.is_featured, b.rating_avg, b.rating_count,
              b.purchase_count, b.total_lessons, b.approved_at, b.created_at,
              g.name_en AS grade_name, g.name_ar AS grade_name_ar,
              s.name_en AS subject_name, s.name_ar AS subject_name_ar
       FROM marketplace_books b
       LEFT JOIN school_grades g ON g.id = b.grade_id
       LEFT JOIN school_subjects s ON s.id = b.subject_id
       WHERE b.creator_id = ? AND b.status = 'published'
       ORDER BY b.is_featured DESC, b.approved_at DESC`,
      [user.id]
    );

    return {
      id: user.id,
      username: user.username,
      bio_ar: user.bio_ar,
      bio_en: user.bio_en,
      avatar_url: user.avatar_url,
      verified: !!user.verified,
      verified_at: user.verified_at,
      member_since: user.created_at,
      book_count: user.book_count,
      total_sales: user.total_sales,
      avg_rating: Number(user.avg_rating).toFixed(2),
      total_ratings: user.total_ratings,
      books,
    };
  },

  async getTopTeachers(limit = 12) {
    const [rows] = await db.query(
      `SELECT u.id, u.username,
              cp.bio_ar, cp.bio_en, cp.avatar_url, cp.verified,
              COUNT(b.id) AS book_count,
              COALESCE(SUM(b.purchase_count), 0) AS total_sales,
              COALESCE(AVG(NULLIF(b.rating_avg, 0)), 0) AS avg_rating,
              COALESCE(SUM(b.rating_count), 0) AS total_ratings
       FROM users u
       JOIN creator_profiles cp ON cp.user_id = u.id
       JOIN marketplace_books b ON b.creator_id = u.id AND b.status = 'published'
       WHERE u.role IN ('teacher','developer','admin') AND u.suspended_at IS NULL
       GROUP BY u.id
       HAVING book_count > 0
       ORDER BY total_sales DESC, avg_rating DESC
       LIMIT ?`,
      [limit]
    );
    return rows;
  },

  // ── Coupons ──────────────────────────────────────────────────────────
  async createCoupon(creatorId, data) {
    const { code, book_id, discount_type, discount_value, max_uses, min_purchase, starts_at, expires_at } = data || {};
    if (!code) throw new Error('Code required');
    const cleanCode = String(code).trim().toUpperCase();
    if (!/^[A-Z0-9_-]{3,50}$/.test(cleanCode)) throw new Error('Code must be 3-50 chars: A-Z, 0-9, _, -');
    if (!['percent', 'fixed'].includes(discount_type)) throw new Error('discount_type must be percent or fixed');
    const val = Number(discount_value);
    if (!Number.isFinite(val) || val <= 0) throw new Error('discount_value must be > 0');
    if (discount_type === 'percent' && val > 100) throw new Error('Percent cannot exceed 100');

    if (book_id) {
      const [[b]] = await db.query('SELECT creator_id FROM marketplace_books WHERE id = ?', [book_id]);
      if (!b || b.creator_id !== creatorId) throw new Error('Not your book');
    }

    const id = rid('cp_');
    await db.query(
      `INSERT INTO marketplace_coupons (id, code, creator_id, book_id, discount_type, discount_value, max_uses, min_purchase, starts_at, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, cleanCode, creatorId, book_id || null, discount_type, val,
       max_uses != null && max_uses !== '' ? parseInt(max_uses) : null,
       min_purchase != null && min_purchase !== '' ? Number(min_purchase) : null,
       starts_at || null, expires_at || null]
    );
    return { id, code: cleanCode };
  },

  async listCreatorCoupons(creatorId) {
    const [rows] = await db.query(
      `SELECT c.*, b.title_ar AS book_title_ar, b.title_en AS book_title_en
       FROM marketplace_coupons c
       LEFT JOIN marketplace_books b ON b.id = c.book_id
       WHERE c.creator_id = ?
       ORDER BY c.created_at DESC`,
      [creatorId]
    );
    return rows;
  },

  async updateCoupon(creatorId, couponId, d) {
    const [[c]] = await db.query('SELECT * FROM marketplace_coupons WHERE id = ?', [couponId]);
    if (!c) throw new Error('Coupon not found');
    if (c.creator_id !== creatorId) throw new Error('Not your coupon');

    const fields = []; const params = [];
    if (d.is_active !== undefined) { fields.push('is_active = ?'); params.push(d.is_active ? 1 : 0); }
    if (d.max_uses !== undefined) { fields.push('max_uses = ?'); params.push(d.max_uses === '' || d.max_uses == null ? null : parseInt(d.max_uses)); }
    if (d.expires_at !== undefined) { fields.push('expires_at = ?'); params.push(d.expires_at || null); }
    if (d.discount_value !== undefined) { fields.push('discount_value = ?'); params.push(Number(d.discount_value)); }
    if (!fields.length) return { ok: true };
    params.push(couponId);
    await db.query('UPDATE marketplace_coupons SET ' + fields.join(', ') + ' WHERE id = ?', params);
    return { ok: true };
  },

  async deleteCoupon(creatorId, couponId) {
    const [[c]] = await db.query('SELECT creator_id FROM marketplace_coupons WHERE id = ?', [couponId]);
    if (!c) throw new Error('Coupon not found');
    if (c.creator_id !== creatorId) throw new Error('Not your coupon');
    await db.query('DELETE FROM marketplace_coupons WHERE id = ?', [couponId]);
    return { ok: true };
  },

  async validateCoupon(code, bookId, userId, cartTotal) {
    const cleanCode = String(code || '').trim().toUpperCase();
    if (!cleanCode) throw new Error('Code required');

    const [[c]] = await db.query('SELECT * FROM marketplace_coupons WHERE code = ? AND is_active = 1', [cleanCode]);
    if (!c) throw new Error('Invalid or inactive coupon');

    const now = new Date();
    if (c.starts_at && new Date(c.starts_at) > now) throw new Error('Coupon not yet active');
    if (c.expires_at && new Date(c.expires_at) < now) throw new Error('Coupon expired');
    if (c.max_uses && c.uses_count >= c.max_uses) throw new Error('Coupon usage limit reached');
    if (c.min_purchase && cartTotal < Number(c.min_purchase)) throw new Error('Minimum purchase ' + c.min_purchase + ' required');
    if (c.book_id && c.book_id !== bookId) throw new Error('Coupon not valid for this book');

    if (userId) {
      const [[used]] = await db.query(
        'SELECT id FROM marketplace_coupon_redemptions WHERE coupon_id = ? AND user_id = ? LIMIT 1',
        [c.id, userId]
      );
      if (used) throw new Error('You already used this coupon');
    }

    let discount = 0;
    if (c.discount_type === 'percent') {
      discount = +(cartTotal * Number(c.discount_value) / 100).toFixed(2);
    } else {
      discount = Math.min(cartTotal, Number(c.discount_value));
    }
    const finalTotal = Math.max(0, +(cartTotal - discount).toFixed(2));

    return {
      valid: true,
      coupon_id: c.id,
      code: c.code,
      discount_type: c.discount_type,
      discount_value: Number(c.discount_value),
      discount,
      original_total: cartTotal,
      final_total: finalTotal,
    };
  },

  async recordCouponRedemption(couponId, userId, orderId, discountAmount) {
    if (!couponId) return;
    const id = rid('cr_');
    await db.query(
      `INSERT IGNORE INTO marketplace_coupon_redemptions (id, coupon_id, user_id, order_id, discount_amount)
       VALUES (?, ?, ?, ?, ?)`,
      [id, couponId, userId, orderId, discountAmount]
    );
    await db.query('UPDATE marketplace_coupons SET uses_count = uses_count + 1 WHERE id = ?', [couponId]);
  },

  // ── Bundles ──────────────────────────────────────────────────────────
  async createBundle(creatorId, data) {
    const { title_ar, title_en, description_ar, description_en, cover_url, price, currency = 'IQD', book_ids = [] } = data || {};
    if (!title_ar) throw new Error('Arabic title required');
    if (!Array.isArray(book_ids) || book_ids.length < 2) throw new Error('Bundle needs at least 2 books');
    if (book_ids.length > 20) throw new Error('Bundle cannot exceed 20 books');
    const p = Number(price);
    if (!Number.isFinite(p) || p < 0) throw new Error('Price must be >= 0');

    // Verify all books belong to the creator and are published
    const placeholders = book_ids.map(() => '?').join(',');
    const [books] = await db.query(
      `SELECT id, creator_id, status, price FROM marketplace_books WHERE id IN (${placeholders})`,
      book_ids
    );
    if (books.length !== book_ids.length) throw new Error('One or more books not found');
    for (const b of books) {
      if (b.creator_id !== creatorId) throw new Error('You don\'t own all selected books');
      if (b.status !== 'published') throw new Error('All books must be published: ' + b.id);
    }

    const id = rid('bd_');
    await db.query(
      `INSERT INTO marketplace_bundles (id, creator_id, title_ar, title_en, description_ar, description_en, cover_url, price, currency, total_books)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, creatorId, title_ar, title_en || null, description_ar || null, description_en || null,
       cover_url || null, p, currency, book_ids.length]
    );
    for (let i = 0; i < book_ids.length; i++) {
      await db.query('INSERT INTO marketplace_bundle_items (bundle_id, book_id, rank_order) VALUES (?, ?, ?)', [id, book_ids[i], i + 1]);
    }
    return { id, total_books: book_ids.length };
  },

  async updateBundle(creatorId, bundleId, d) {
    const [[b]] = await db.query('SELECT * FROM marketplace_bundles WHERE id = ?', [bundleId]);
    if (!b) throw new Error('Bundle not found');
    if (b.creator_id !== creatorId) throw new Error('Not your bundle');

    const fields = []; const params = [];
    for (const k of ['title_ar','title_en','description_ar','description_en','cover_url','price','currency','status']) {
      if (d[k] !== undefined) { fields.push(k + ' = ?'); params.push(k === 'price' ? Number(d[k]) : d[k]); }
    }
    if (fields.length) {
      params.push(bundleId);
      await db.query('UPDATE marketplace_bundles SET ' + fields.join(', ') + ' WHERE id = ?', params);
    }

    if (Array.isArray(d.book_ids)) {
      if (d.book_ids.length < 2) throw new Error('Bundle needs at least 2 books');
      const placeholders = d.book_ids.map(() => '?').join(',');
      const [books] = await db.query(
        `SELECT id, creator_id, status FROM marketplace_books WHERE id IN (${placeholders})`,
        d.book_ids
      );
      if (books.length !== d.book_ids.length) throw new Error('Some books not found');
      for (const bk of books) {
        if (bk.creator_id !== creatorId) throw new Error('Not your book');
        if (bk.status !== 'published') throw new Error('All books must be published');
      }
      await db.query('DELETE FROM marketplace_bundle_items WHERE bundle_id = ?', [bundleId]);
      for (let i = 0; i < d.book_ids.length; i++) {
        await db.query('INSERT INTO marketplace_bundle_items (bundle_id, book_id, rank_order) VALUES (?, ?, ?)', [bundleId, d.book_ids[i], i + 1]);
      }
      await db.query('UPDATE marketplace_bundles SET total_books = ? WHERE id = ?', [d.book_ids.length, bundleId]);
    }
    return { ok: true };
  },

  async deleteBundle(creatorId, bundleId) {
    const [[b]] = await db.query('SELECT creator_id FROM marketplace_bundles WHERE id = ?', [bundleId]);
    if (!b) throw new Error('Bundle not found');
    if (b.creator_id !== creatorId) throw new Error('Not your bundle');
    await db.query('DELETE FROM marketplace_bundle_items WHERE bundle_id = ?', [bundleId]);
    await db.query('DELETE FROM marketplace_bundles WHERE id = ?', [bundleId]);
    return { ok: true };
  },

  async listCreatorBundles(creatorId) {
    const [rows] = await db.query(
      `SELECT b.*,
              (SELECT COUNT(*) FROM marketplace_bundle_purchases WHERE bundle_id = b.id) AS sales_count
       FROM marketplace_bundles b
       WHERE b.creator_id = ?
       ORDER BY b.updated_at DESC`,
      [creatorId]
    );
    return rows;
  },

  async getBundleFull(bundleId) {
    const [[bundle]] = await db.query(
      `SELECT b.*, u.username AS creator_name, cp.avatar_url AS creator_avatar, cp.verified AS creator_verified
       FROM marketplace_bundles b
       JOIN users u ON u.id = b.creator_id
       LEFT JOIN creator_profiles cp ON cp.user_id = b.creator_id
       WHERE b.id = ?`,
      [bundleId]
    );
    if (!bundle) return null;

    const [items] = await db.query(
      `SELECT bi.rank_order, mb.id, mb.title_ar, mb.title_en, mb.cover_url, mb.price, mb.currency,
              mb.rating_avg, mb.rating_count, mb.purchase_count, mb.total_lessons, mb.is_free
       FROM marketplace_bundle_items bi
       JOIN marketplace_books mb ON mb.id = bi.book_id
       WHERE bi.bundle_id = ? AND mb.status = 'published'
       ORDER BY bi.rank_order`,
      [bundleId]
    );
    bundle.books = items;
    bundle.original_total = items.reduce((s, b) => s + Number(b.price || 0), 0);
    bundle.savings = Math.max(0, +(bundle.original_total - Number(bundle.price)).toFixed(2));
    bundle.savings_pct = bundle.original_total > 0 ? Math.round((bundle.savings / bundle.original_total) * 100) : 0;
    return bundle;
  },

  async listPublishedBundles({ creatorId, limit = 20, page = 1 } = {}) {
    const where = ["b.status = 'published'"]; const params = [];
    if (creatorId) { where.push('b.creator_id = ?'); params.push(creatorId); }
    const off = (page - 1) * limit;
    const [rows] = await db.query(
      `SELECT b.id, b.title_ar, b.title_en, b.description_ar, b.description_en, b.cover_url, b.price, b.currency,
              b.total_books, b.purchase_count, b.rating_avg, b.rating_count, b.created_at,
              u.username AS creator_name, cp.avatar_url AS creator_avatar
       FROM marketplace_bundles b
       JOIN users u ON u.id = b.creator_id
       LEFT JOIN creator_profiles cp ON cp.user_id = b.creator_id
       WHERE ${where.join(' AND ')}
       ORDER BY b.created_at DESC LIMIT ? OFFSET ?`,
      [...params, limit, off]
    );
    for (const r of rows) {
      const [items] = await db.query(
        `SELECT mb.id, mb.title_ar, mb.cover_url, mb.price FROM marketplace_bundle_items bi
         JOIN marketplace_books mb ON mb.id = bi.book_id
         WHERE bi.bundle_id = ? ORDER BY bi.rank_order LIMIT 6`,
        [r.id]
      );
      r.books = items;
      r.original_total = items.reduce((s, b) => s + Number(b.price || 0), 0);
    }
    return rows;
  },

  async hasPurchasedBundle(userId, bundleId) {
    const [[row]] = await db.query('SELECT id FROM marketplace_bundle_purchases WHERE user_id = ? AND bundle_id = ?', [userId, bundleId]);
    return !!row;
  },

  async grantBundlePurchase(userId, bundleId, { orderId = null, amount = 0, currency = 'IQD' } = {}) {
    const id = rid('bp_');
    await db.query(
      'INSERT IGNORE INTO marketplace_bundle_purchases (id, user_id, bundle_id, order_id, amount, currency) VALUES (?, ?, ?, ?, ?, ?)',
      [id, userId, bundleId, orderId, amount, currency]
    );

    // Grant access to every book in the bundle (as if bought individually)
    const [items] = await db.query('SELECT book_id FROM marketplace_bundle_items WHERE bundle_id = ?', [bundleId]);
    for (const it of items) {
      await this.grantPurchase(userId, it.book_id, { orderId, amount: 0, currency });
    }
    try { await db.query('UPDATE marketplace_bundles SET purchase_count = purchase_count + 1 WHERE id = ?', [bundleId]); } catch {}
    return id;
  },

  // ── Admin alerts ─────────────────────────────────────────────────────
  // Fans out an in-app notification + email to every admin/developer.
  // Fire-and-forget; never throws.
  async notifyAdmins({ event_label, who, details = '', link = '', template_vars_extra = {} } = {}) {
    try {
      const [admins] = await db.query(
        "SELECT id, username, email FROM users WHERE role IN ('admin','developer') AND email IS NOT NULL AND suspended_at IS NULL"
      );
      if (!admins.length) return;

      const notify = require('./notificationService').notify;
      const MailService = require('./mailService');
      const base = process.env.APP_URL || 'https://realtime.erydu.com';

      for (const a of admins) {
        // In-app bell
        await notify(a.id, {
          type: 'marketplace_admin_alert',
          category: 'marketplace',
          override: {
            title: event_label,
            body: who + (details ? ' — ' + details : ''),
            icon: '🔔',
            action_url: link || '/marketplace',
          },
          channels: ['push', 'in_app'],
        }).catch(() => {});

        // Email
        try { await MailService.sendTemplate(a.email, 'marketplace_admin_alert', { event_label, who, details: details || 'No additional details.', link: base + '/admin' + (link || '/marketplace'), ...template_vars_extra }, a.id); } catch (e) { console.error('admin alert email:', e.message); }
      }
    } catch (e) {
      console.error('notifyAdmins failed:', e.message);
    }
  },

};

module.exports = MarketplaceService;
