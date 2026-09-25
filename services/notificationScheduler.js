/**
 * notificationScheduler.js
 * ------------------------
 * Runs periodic checks and sends automated notifications:
 *   - Daily streak reminders (at user's preferred hour)
 *   - Re-engagement for inactive users (3+ days away)
 *   - Invalid token cleanup (weekly)
 */

const db = require('../config/database');
const PushService = require('./pushService');

let started = false;

function start() {
  if (started) return;
  started = true;

  console.log('📅 Notification scheduler started');

  // Every 15 minutes — check for reminders to send
  setInterval(runStreakReminders, 15 * 60 * 1000);

  // Purge eligible deleted accounts once at startup + every 24h
  purgeDeletedUsers();
  setInterval(purgeDeletedUsers, 24 * 60 * 60 * 1000);

  // Once a day at 10 AM server time — re-engagement
  scheduleDaily(10, runReEngagement);

  // Once a day at 3 AM — cleanup old tokens
  scheduleDaily(3, runCleanup);

  // Run once at start
  setTimeout(runStreakReminders, 30 * 1000);
}

/**
 * Send streak reminders to users who haven't practiced today.
 * Respects user's streak_reminder_hour setting.
 */
async function runStreakReminders() {
  try {
    const [[settings]] = await db.query(
      'SELECT * FROM notification_settings WHERE id = 1'
    );
    if (!settings || !settings.enabled || !settings.streak_reminders_enabled) return;

    const hour = settings.streak_reminder_hour || 20;
    const now = new Date();
    if (now.getHours() !== hour) return;

    // Users with active streaks who haven't practiced today
    const [users] = await db.query(
      `SELECT DISTINCT pt.user_id, u.username,
              COALESCE(lp.streak, 0) AS streak
       FROM push_tokens pt
       JOIN users u ON u.id = pt.user_id
       LEFT JOIN learning_progress lp ON lp.user_id = pt.user_id
       WHERE pt.is_active = TRUE
         AND COALESCE(lp.streak, 0) >= 1
         AND pt.user_id NOT IN (
           SELECT DISTINCT user_id FROM learning_events
           WHERE DATE(created_at) = CURDATE()
         )
         AND NOT EXISTS (
           SELECT 1 FROM push_log pl
           WHERE pl.user_id = pt.user_id
             AND pl.title LIKE '🔥%'
             AND DATE(pl.sent_at) = CURDATE()
         )
       LIMIT 500`
    );

    console.log(`📅 Sending ${users.length} streak reminders`);

    for (const u of users) {
      await PushService.sendToUser(u.user_id, {
        title: `🔥 Your ${u.streak}-day streak!`,
        body: `Don't break it — practice ${u.username} today`,
        icon: '🔥',
        clickUrl: '/#/learn',
      });
    }
  } catch (e) {
    console.error('runStreakReminders error:', e.message);
  }
}

/**
 * Re-engage users who haven't been active for N days.
 */
async function runReEngagement() {
  try {
    const [[settings]] = await db.query(
      'SELECT * FROM notification_settings WHERE id = 1'
    );
    if (!settings || !settings.enabled || !settings.re_engagement_enabled) return;

    const days = settings.re_engagement_days || 3;

    const [users] = await db.query(
      `SELECT DISTINCT pt.user_id, u.username
       FROM push_tokens pt
       JOIN users u ON u.id = pt.user_id
       WHERE pt.is_active = TRUE
         AND pt.user_id NOT IN (
           SELECT DISTINCT user_id FROM learning_events
           WHERE created_at > DATE_SUB(NOW(), INTERVAL ? DAY)
         )
         AND pt.user_id NOT IN (
           SELECT DISTINCT user_id FROM push_log
           WHERE title LIKE '👋%' AND sent_at > DATE_SUB(NOW(), INTERVAL 7 DAY)
         )
       LIMIT 500`,
      [days]
    );

    console.log(`👋 Sending ${users.length} re-engagement reminders`);

    for (const u of users) {
      await PushService.sendToUser(u.user_id, {
        title: '👋 We miss you!',
        body: 'Come back and keep your progress going',
        clickUrl: '/#/learn',
      });
    }
  } catch (e) {
    console.error('runReEngagement error:', e.message);
  }
}

/**
 * Clean up stale tokens.
 */
async function runCleanup() {
  try {
    const count = await PushService.cleanupInvalidTokens();
    if (count > 0) console.log(`🧹 Cleaned ${count} stale tokens`);
  } catch (e) {
    console.error('cleanup error:', e.message);
  }
}

/**
 * Helper: run a function every day at a specific hour.
 */
function scheduleDaily(hour, fn) {
  const now = new Date();
  const next = new Date();
  next.setHours(hour, 0, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);

  const delay = next - now;
  setTimeout(() => {
    fn();
    setInterval(fn, 24 * 60 * 60 * 1000);
  }, delay);
}


// ═══════════════════════════════════════════════════════════════════════
//  PURGE ACCOUNTS past their 30-day deletion grace period
//  Cascades through all FK-linked tables automatically.
// ═══════════════════════════════════════════════════════════════════════
async function purgeDeletedUsers() {
  const db = require('../config/database');
  try {
    const [eligible] = await db.query(
      `SELECT id, email, username, deletion_scheduled_at
       FROM users
       WHERE deletion_scheduled_at IS NOT NULL
         AND deletion_scheduled_at <= NOW()`
    );
    if (eligible.length === 0) return;

    console.log(`[purge] ${eligible.length} account(s) past grace period`);

    for (const user of eligible) {
      try {
        // Soft markers in activity log before the FK wipe
        await db.query(
          `INSERT INTO activity_logs (user_id, action, details, created_at)
           VALUES (NULL, 'ACCOUNT_PURGED', ?, NOW())`,
          [JSON.stringify({
            purged_user_id: user.id,
            email: user.email,
            username: user.username,
            scheduled_at: user.deletion_scheduled_at,
          })]
        ).catch(() => {});

        // Hard delete — FKs cascade or set null
        await db.query('DELETE FROM users WHERE id = ?', [user.id]);
        console.log(`[purge] deleted user ${user.id} (${user.email})`);
      } catch (e) {
        console.error(`[purge] failed for user ${user.id}:`, e.message);
      }
    }
  } catch (e) {
    console.error('[purge] scheduler error:', e.message);
  }
}

module.exports = { start };

