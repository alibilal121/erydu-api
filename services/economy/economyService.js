// services/economy/economyService.js
// ─────────────────────────────────────────────────────────────
// Single write path for the shared wallet: XP, gems, hearts.
// Every award/spend writes a row to points_ledger.
// Used by: language learning, school lessons, adventure, quests.
// ─────────────────────────────────────────────────────────────
const db = require('../../config/database');
const hearts = require('../heartsService');

const CURRENCY_XP     = 'xp';
const CURRENCY_GEMS   = 'gems';
const CURRENCY_HEARTS = 'hearts';

class InsufficientFundsError extends Error {
  constructor(currency, needed, have) {
    super(`Not enough ${currency}. Need ${needed}, have ${have}`);
    this.code = 'INSUFFICIENT_FUNDS';
    this.currency = currency;
    this.needed = needed;
    this.have = have;
  }
}

async function _ledger(userId, points, type, currency, meta = {}, conn = null) {
  const exec = conn || db;
  try {
    await exec.query(
      `INSERT INTO points_ledger
        (user_id, date, points, details, type, currency, source, ref_id, meta)
       VALUES (?, CURDATE(), ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        points,
        JSON.stringify({ type, currency, source: meta.source || type, ref_id: meta.ref_id || null, ...meta }),
        type,
        currency,
        meta.source || type,
        meta.ref_id || null,
        meta ? JSON.stringify(meta) : null,
      ]
    );
  } catch (e) {
    console.warn('[economy] ledger write failed:', e.message);
  }
}

async function _ensureProgressRow(userId, courseId = 'general', conn = null) {
  const exec = conn || db;
  const [rows] = await exec.query(
    'SELECT id FROM learning_progress WHERE user_id = ? LIMIT 1',
    [userId]
  );
  if (rows.length === 0) {
    await exec.query(
      `INSERT INTO learning_progress
        (user_id, course_id, completed_lessons, completed_units, total_xp, streak, longest_streak, hearts, last_activity, created_at)
       VALUES (?, ?, '[]', '[]', 0, 0, 0, 5, NOW(), NOW())`,
      [userId, courseId]
    );
  }
}

const Economy = {
  CURRENCY_XP,
  CURRENCY_GEMS,
  CURRENCY_HEARTS,
  InsufficientFundsError,

  async getWallet(userId) {
    const [[user]] = await db.query('SELECT gems FROM users WHERE id = ? LIMIT 1', [userId]);
    const [[progress]] = await db.query(
      'SELECT total_xp, streak, longest_streak FROM learning_progress WHERE user_id = ? LIMIT 1',
      [userId]
    );
    const heartState = await hearts.getHearts(userId);
    return {
      user_id: userId,
      xp: Number(progress?.total_xp || 0),
      gems: Number(user?.gems || 0),
      streak: Number(progress?.streak || 0),
      longest_streak: Number(progress?.longest_streak || 0),
      hearts: heartState.hearts,
      hearts_max: heartState.hearts_max,
      hearts_refill_minutes: heartState.hearts_refill_minutes,
      hearts_refill_amount: heartState.hearts_refill_amount,
      hearts_refill_cost_xp: heartState.hearts_refill_cost_xp,
      next_heart_at: heartState.next_heart_at,
      full: heartState.full,
    };
  },

  async awardXP(userId, amount, reason, meta = {}, conn = null) {
    const n = Math.max(0, Number(amount) || 0);
    if (n === 0) return { ok: true, awarded: 0, currency: CURRENCY_XP };
    const exec = conn || db;
    await _ensureProgressRow(userId, meta.course_id || 'general', conn);
    await exec.query(
      `UPDATE learning_progress
       SET total_xp = COALESCE(total_xp, 0) + ?, last_activity = NOW()
       WHERE user_id = ?`,
      [n, userId]
    );
    await _ledger(userId, n, reason, CURRENCY_XP, meta, conn);
    return { ok: true, awarded: n, currency: CURRENCY_XP };
  },

  async spendXP(userId, amount, reason, meta = {}) {
    const n = Math.max(0, Number(amount) || 0);
    if (n === 0) return { ok: true, spent: 0, currency: CURRENCY_XP };
    const [r] = await db.query(
      `UPDATE learning_progress SET total_xp = total_xp - ?
       WHERE user_id = ? AND COALESCE(total_xp, 0) >= ?`,
      [n, userId, n]
    );
    if (r.affectedRows === 0) {
      const [[row]] = await db.query(
        'SELECT COALESCE(total_xp, 0) AS xp FROM learning_progress WHERE user_id = ?',
        [userId]
      );
      throw new InsufficientFundsError(CURRENCY_XP, n, Number(row?.xp || 0));
    }
    await _ledger(userId, -n, reason, CURRENCY_XP, meta);
    return { ok: true, spent: n, currency: CURRENCY_XP };
  },

  async awardGems(userId, amount, reason, meta = {}, conn = null) {
    const n = Math.max(0, Number(amount) || 0);
    if (n === 0) return { ok: true, awarded: 0, currency: CURRENCY_GEMS };
    const exec = conn || db;
    const [r] = await exec.query(
      'UPDATE users SET gems = COALESCE(gems, 0) + ? WHERE id = ?',
      [n, userId]
    );
    if (r.affectedRows === 0) throw new Error(`No users row for user ${userId}`);
    await _ledger(userId, n, reason, CURRENCY_GEMS, meta, conn);
    return { ok: true, awarded: n, currency: CURRENCY_GEMS };
  },

  async spendGems(userId, amount, reason, meta = {}) {
    const n = Math.max(0, Number(amount) || 0);
    if (n === 0) return { ok: true, spent: 0, currency: CURRENCY_GEMS };
    const [r] = await db.query(
      `UPDATE users SET gems = gems - ?
       WHERE id = ? AND COALESCE(gems, 0) >= ?`,
      [n, userId, n]
    );
    if (r.affectedRows === 0) {
      const [[row]] = await db.query(
        'SELECT COALESCE(gems, 0) AS gems FROM users WHERE id = ?',
        [userId]
      );
      throw new InsufficientFundsError(CURRENCY_GEMS, n, Number(row?.gems || 0));
    }
    await _ledger(userId, -n, reason, CURRENCY_GEMS, meta);
    return { ok: true, spent: n, currency: CURRENCY_GEMS };
  },

  async awardHearts(userId, amount, reason, meta = {}, conn = null) {
    const n = Math.max(0, Number(amount) || 0);
    if (n === 0) return { ok: true, awarded: 0, currency: CURRENCY_HEARTS };
    // hearts.addHearts uses its own pool — keep that. Ledger can use conn.
    const before = await hearts.getHearts(userId);
    const after = await hearts.addHearts(userId, n);
    const gained = after.hearts - before.hearts;
    if (gained > 0) await _ledger(userId, gained, reason, CURRENCY_HEARTS, meta, conn);
    return { ok: true, awarded: gained, currency: CURRENCY_HEARTS };
  },

  async spendHearts(userId, amount, reason, meta = {}) {
    const n = Math.max(0, Number(amount) || 0);
    if (n === 0) return { ok: true, spent: 0, currency: CURRENCY_HEARTS };
    const state = await hearts.loseHeart(userId, n);
    await _ledger(userId, -n, reason, CURRENCY_HEARTS, meta);
    return { ok: true, spent: n, currency: CURRENCY_HEARTS, state };
  },
};

module.exports = Economy;
