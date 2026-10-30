/**
 * notificationService.js
 * ----------------------
 * Single entry point for all notifications.
 *   - Renders from notification_templates (with i18n)
 *   - Respects per-user notification_preferences
 *   - Writes to notifications table (in-app inbox)
 *   - Sends FCM push via existing PushService
 *   - Never throws — errors are logged, callers keep working
 */

const db = require('../config/database');
const PushService = require('./pushService');

/**
 * Substitute {var} placeholders in a string.
 */

// ── Socket.IO bridge (set by server.js) ──
let _io = null;
function setIo(io) { _io = io; }

function render(str, data = {}) {
  if (!str) return '';
  return String(str).replace(/\{(\w+)\}/g, (_, key) => {
    return data[key] !== undefined && data[key] !== null ? String(data[key]) : `{${key}}`;
  });
}

/**
 * Fetch a user's language preference.
 * Tries users.language, users.locale, then falls back to 'en'.
 */
async function getUserLanguage(userId) {
  try {
    const [rows] = await db.query(
      'SELECT * FROM users WHERE id = ? LIMIT 1',
      [userId]
    );
    if (rows.length === 0) return 'en';
    const u = rows[0];
    return u.language || u.locale || u.lang || 'en';
  } catch {
    return 'en';
  }
}

/**
 * Fetch preferences for a user + category.
 * Defaults to push=1, in_app=1, email=0 when no row exists.
 */
async function getPreferences(userId, category) {
  try {
    const [rows] = await db.query(
      'SELECT * FROM notification_preferences WHERE user_id = ? AND category = ?',
      [userId, category]
    );
    if (rows.length === 0) {
      return { push_enabled: 1, in_app_enabled: 1, email_enabled: 0 };
    }
    return rows[0];
  } catch {
    return { push_enabled: 1, in_app_enabled: 1, email_enabled: 0 };
  }
}

/**
 * Main entry point.
 *
 * notify(userId, {
 *   type: 'achievement_unlocked',           // required
 *   category: 'learning',                   // required (used for prefs)
 *   templateKey: 'achievement_unlocked',    // optional
 *   data: { name: 'First 100 XP' },         // substitution vars
 *   channels: ['push', 'in_app'],           // optional override
 *   override: {                             // optional — bypasses template
 *     title: 'Custom',
 *     body: 'Custom body',
 *     icon: '🎁',
 *     action_url: '/some/path',
 *     image_url: null,
 *   },
 * })
 */
async function notify(userId, opts = {}) {
  try {
    const {
      type = 'generic',
      category = 'system',
      templateKey = null,
      data = {},
      channels = null,
      override = null,
    } = opts;

    if (!userId) return { ok: false, reason: 'no_user' };

    // 1. Load template if provided
    let template = null;
    if (templateKey) {
      const [rows] = await db.query(
        'SELECT * FROM notification_templates WHERE key_name = ? LIMIT 1',
        [templateKey]
      );
      if (rows.length > 0) template = rows[0];
    }

    // 2. Choose language
    const lang = await getUserLanguage(userId);
    const isAr = lang === 'ar';

    const title = render(
      override?.title ??
        (isAr ? template?.title_ar || template?.title_en : template?.title_en) ??
        'Notification',
      data
    );
    const body = render(
      override?.body ??
        (isAr ? template?.body_ar || template?.body_en : template?.body_en) ??
        '',
      data
    );
    const icon = override?.icon ?? template?.icon ?? null;
    const actionUrl = render(
      override?.action_url ?? template?.action_url ?? null,
      data
    );
    const imageUrl = override?.image_url ?? null;

    // 3. Resolve channels (explicit override > template > default)
    let useChannels = channels;
    if (!useChannels && template?.default_channels) {
      useChannels = template.default_channels.split(',').map((s) => s.trim());
    }
    if (!useChannels) useChannels = ['push', 'in_app'];

    // 4. Check user preferences
    const prefs = await getPreferences(userId, category);
    const allowInApp = prefs.in_app_enabled === 1 || prefs.in_app_enabled === true;
    const allowPush = prefs.push_enabled === 1 || prefs.push_enabled === true;

    const results = { in_app: false, push: null };

    // 5. Write to inbox (in-app)
    if (useChannels.includes('in_app') && allowInApp) {
      try {
        const [ins] = await db.query(
          `INSERT INTO notifications
             (user_id, type, category, title, body, icon, image_url, action_url)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [userId, type, category, title, body, icon, imageUrl, actionUrl]
        );
        results.in_app = true;

        // Real-time push to the bell badge
        if (_io) {
          try {
            _io.to(`user:${userId}`).emit('notifications:new', {
              id: ins.insertId,
              user_id: userId,
              type, category, title, body, icon,
              image_url: imageUrl,
              action_url: actionUrl,
              read_at: null,
              created_at: new Date().toISOString(),
            });
          } catch (e) {
            console.error('notify: socket emit failed:', e.message);
          }
        }
      } catch (e) {
        console.error('notify: in_app insert failed:', e.message);
      }
    }

    // 6. Send push
    if (useChannels.includes('push') && allowPush) {
      try {
        // Only include fields that have values — FCM rejects null/undefined URLs
        const pushPayload = { title, body };
        if (icon && typeof icon === 'string' && icon.startsWith('http')) {
          pushPayload.icon = icon;
        }
        if (actionUrl && typeof actionUrl === 'string') {
          pushPayload.clickUrl = actionUrl;
        }
        if (imageUrl && typeof imageUrl === 'string' && imageUrl.startsWith('http')) {
          pushPayload.imageUrl = imageUrl;
        }

        const pushResult = await PushService.sendToUser(
          userId,
          pushPayload,
          { ...data, type, category, action_url: actionUrl || '' },
          null
        );
        results.push = pushResult;
      } catch (e) {
        console.error('notify: push failed:', e.message);
        results.push = { error: e.message };
      }
    }

    return { ok: true, ...results };
  } catch (e) {
    console.error('notify: unexpected failure:', e);
    return { ok: false, error: e.message };
  }
}

module.exports = { notify, render, setIo };
