/**
 * blockService.js
 * ----------------
 * User-level block list. Separate from admin chat bans.
 */

const db = require('../config/database');

class BlockService {
  /** Block another user. Idempotent. */
  static async block(blockerId, blockedId) {
    if (blockerId === blockedId) throw new Error('Cannot block yourself');
    const [u] = await db.query('SELECT id FROM users WHERE id = ?', [blockedId]);
    if (u.length === 0) throw new Error('User not found');
    await db.query(
      'INSERT IGNORE INTO user_blocks (blocker_id, blocked_id) VALUES (?, ?)',
      [blockerId, blockedId]
    );
    return true;
  }

  /** Unblock. */
  static async unblock(blockerId, blockedId) {
    await db.query(
      'DELETE FROM user_blocks WHERE blocker_id = ? AND blocked_id = ?',
      [blockerId, blockedId]
    );
    return true;
  }

  /** List of users I blocked. */
  static async list(blockerId) {
    const [rows] = await db.query(
      `SELECT u.id, u.username, u.email, u.avatar, b.created_at AS blocked_at
         FROM user_blocks b
         JOIN users u ON u.id = b.blocked_id
         WHERE b.blocker_id = ?
         ORDER BY b.created_at DESC`,
      [blockerId]
    );
    return rows.map((r) => ({
      id: r.id,
      username: r.username,
      email: r.email,
      avatar: r.avatar,
      blockedAt: r.blocked_at,
    }));
  }

  /** Is `blockerId` blocking `blockedId`? */
  static async isBlocking(blockerId, blockedId) {
    const [r] = await db.query(
      'SELECT 1 FROM user_blocks WHERE blocker_id = ? AND blocked_id = ? LIMIT 1',
      [blockerId, blockedId]
    );
    return r.length > 0;
  }

  /** Either direction blocked? */
  static async isBlockedBetween(aId, bId) {
    const [r] = await db.query(
      `SELECT 1 FROM user_blocks
         WHERE (blocker_id = ? AND blocked_id = ?)
            OR (blocker_id = ? AND blocked_id = ?)
         LIMIT 1`,
      [aId, bId, bId, aId]
    );
    return r.length > 0;
  }
}

module.exports = BlockService;
