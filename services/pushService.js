/**
 * pushService.js
 * ---------------
 * Firebase Cloud Messaging wrapper (firebase-admin v14).
 */

const {
  initializeApp,
  cert,
  getApps,
} = require('firebase-admin/app');
const { getMessaging } = require('firebase-admin/messaging');
const db = require('../config/database');

// ── Initialize once ────────────────────────────────────
if (getApps().length === 0) {
  const sa = require(process.env.FIREBASE_SERVICE_ACCOUNT_PATH);
  initializeApp({
    credential: cert(sa),
    projectId: process.env.FIREBASE_PROJECT_ID,
  });
  console.log('🔔 Firebase Admin initialized');
}

class PushService {
  /**
   * Register a device token for a user.
   */
  static async registerToken(userId, token, platform = 'web', deviceInfo = null) {
    if (!token || typeof token !== 'string') return false;

    // Deactivate any duplicate tokens for other users
    await db.query(
      'UPDATE push_tokens SET is_active = FALSE WHERE token = ? AND user_id != ?',
      [token, userId]
    );

    const [existing] = await db.query(
      'SELECT id FROM push_tokens WHERE user_id = ? AND token = ?',
      [userId, token]
    );

    if (existing.length > 0) {
      await db.query(
        `UPDATE push_tokens SET is_active = TRUE, platform = ?,
         device_info = ?, last_seen = NOW() WHERE id = ?`,
        [platform, deviceInfo, existing[0].id]
      );
    } else {
      await db.query(
        `INSERT INTO push_tokens (user_id, token, platform, device_info)
         VALUES (?, ?, ?, ?)`,
        [userId, token, platform, deviceInfo]
      );
    }

    return true;
  }

  /**
   * Remove a token (used on logout or unsubscribe).
   */
  static async removeToken(userId, token) {
    await db.query(
      'UPDATE push_tokens SET is_active = FALSE WHERE user_id = ? AND token = ?',
      [userId, token]
    );
  }

  /**
   * Send a push to a single token.
   */
  static async sendToToken(token, notification, data = {}) {
    const message = {
      token,
      notification: {
        title: notification.title,
        body: notification.body,
        imageUrl: notification.imageUrl,
      },
      webpush: {
        notification: {
          icon: notification.icon || undefined,
          badge: '/badge.png',
          click_action: notification.clickUrl || '/',
        },
        fcmOptions: {
          link: notification.clickUrl || '/',
        },
      },
      data: Object.fromEntries(
        Object.entries(data).map(([k, v]) => [k, String(v)])
      ),
    };

    try {
      const response = await getMessaging().send(message);
      return { success: true, messageId: response };
    } catch (err) {
      return { success: false, error: err.message, code: err.code };
    }
  }

  /**
   * Send to multiple tokens at once (batch).
   */
  static async sendToTokens(tokens, notification, data = {}) {
    if (!tokens || tokens.length === 0) return { sent: 0, failed: 0 };

    const messages = tokens.map(token => ({
      token,
      notification: {
        title: notification.title,
        body: notification.body,
        imageUrl: notification.imageUrl,
      },
      webpush: {
        notification: {
          icon: notification.icon || undefined,
          click_action: notification.clickUrl || '/',
        },
        fcmOptions: {
          link: notification.clickUrl || '/',
        },
      },
      data: Object.fromEntries(
        Object.entries(data).map(([k, v]) => [k, String(v)])
      ),
    }));

    try {
      const response = await getMessaging().sendEach(messages);
      return {
        sent: response.successCount,
        failed: response.failureCount,
        responses: response.responses,
      };
    } catch (err) {
      return { sent: 0, failed: tokens.length, error: err.message };
    }
  }

  /**
   * Send to a specific user (all their active tokens).
   */
  static async sendToUser(userId, notification, data = {}, campaignId = null) {
    const [rows] = await db.query(
      'SELECT token FROM push_tokens WHERE user_id = ? AND is_active = TRUE',
      [userId]
    );

    if (rows.length === 0) return { sent: 0, failed: 0, reason: 'no_tokens' };

    const tokens = rows.map(r => r.token);
    const result = await this.sendToTokens(tokens, notification, data);

    // Log the attempt
    for (let i = 0; i < tokens.length; i++) {
      const ok = result.responses?.[i]?.success;
      await db.query(
        `INSERT INTO push_log
         (campaign_id, user_id, token_used, title, body, status, error_message)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          campaignId,
          userId,
          tokens[i],
          notification.title,
          notification.body,
          ok ? 'sent' : 'failed',
          result.responses?.[i]?.error?.message || null,
        ]
      );
    }

    return result;
  }

  /**
   * Send to a segment of users.
   * Segments: all, active_streak, inactive, high_xp, custom
   */
  static async sendToSegment(segment, notification, data = {}, customIds = [], campaignId = null) {
    let userIds = [];

    if (segment === 'all') {
      const [rows] = await db.query(
        `SELECT DISTINCT user_id FROM push_tokens WHERE is_active = TRUE`
      );
      userIds = rows.map(r => r.user_id);
    } else if (segment === 'active_streak') {
      const [rows] = await db.query(
        `SELECT DISTINCT pt.user_id FROM push_tokens pt
         JOIN learning_progress lp ON lp.user_id = pt.user_id
         WHERE pt.is_active = TRUE AND lp.streak >= 3`
      );
      userIds = rows.map(r => r.user_id);
    } else if (segment === 'inactive') {
      const [rows] = await db.query(
        `SELECT DISTINCT pt.user_id FROM push_tokens pt
         WHERE pt.is_active = TRUE
           AND pt.user_id NOT IN (
             SELECT DISTINCT user_id FROM learning_events
             WHERE created_at > DATE_SUB(NOW(), INTERVAL 3 DAY)
           )`
      );
      userIds = rows.map(r => r.user_id);
    } else if (segment === 'high_xp') {
      const [rows] = await db.query(
        `SELECT DISTINCT pt.user_id FROM push_tokens pt
         JOIN learning_progress lp ON lp.user_id = pt.user_id
         WHERE pt.is_active = TRUE AND lp.total_xp >= 500`
      );
      userIds = rows.map(r => r.user_id);
    } else if (segment === 'custom') {
      userIds = customIds;
    }

    let totalSent = 0;
    let totalFailed = 0;

    for (const uid of userIds) {
      const r = await this.sendToUser(uid, notification, data, campaignId);
      totalSent += r.sent || 0;
      totalFailed += r.failed || 0;
    }

    return { sent: totalSent, failed: totalFailed, targetCount: userIds.length };
  }

  /**
   * Broadcast to everyone (for admin test).
   */
  static async broadcast(notification, data = {}) {
    return this.sendToSegment('all', notification, data, [], null);
  }

  /**
   * Clean up invalid tokens (called periodically).
   */
  static async cleanupInvalidTokens() {
    const [rows] = await db.query(
      `SELECT id, token FROM push_tokens
       WHERE is_active = TRUE AND last_seen < DATE_SUB(NOW(), INTERVAL 90 DAY)`
    );
    for (const r of rows) {
      await db.query('UPDATE push_tokens SET is_active = FALSE WHERE id = ?', [r.id]);
    }
    return rows.length;
  }
}

module.exports = PushService;
