const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const PushService = require('../services/pushService');

router.use(auth, admin);

// ── Settings ───────────────────────────────────────────
router.get('/settings', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM notification_settings WHERE id = 1');
    const s = rows[0] || {};
    res.json({
      enabled: s.enabled === 1 || s.enabled === true,
      streakRemindersEnabled: s.streak_reminders_enabled === 1,
      streakReminderHour: s.streak_reminder_hour || 20,
      questRemindersEnabled: s.quest_reminders_enabled === 1,
      newContentEnabled: s.new_content_enabled === 1,
      reEngagementEnabled: s.re_engagement_enabled === 1,
      reEngagementDays: s.re_engagement_days || 3,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.put('/settings', async (req, res) => {
  try {
    const b = req.body;
    await db.query(
      `UPDATE notification_settings SET
        enabled = COALESCE(?, enabled),
        streak_reminders_enabled = COALESCE(?, streak_reminders_enabled),
        streak_reminder_hour = COALESCE(?, streak_reminder_hour),
        quest_reminders_enabled = COALESCE(?, quest_reminders_enabled),
        new_content_enabled = COALESCE(?, new_content_enabled),
        re_engagement_enabled = COALESCE(?, re_engagement_enabled),
        re_engagement_days = COALESCE(?, re_engagement_days),
        updated_by = ?
       WHERE id = 1`,
      [
        typeof b.enabled === 'boolean' ? (b.enabled ? 1 : 0) : null,
        typeof b.streakRemindersEnabled === 'boolean' ? (b.streakRemindersEnabled ? 1 : 0) : null,
        b.streakReminderHour || null,
        typeof b.questRemindersEnabled === 'boolean' ? (b.questRemindersEnabled ? 1 : 0) : null,
        typeof b.newContentEnabled === 'boolean' ? (b.newContentEnabled ? 1 : 0) : null,
        typeof b.reEngagementEnabled === 'boolean' ? (b.reEngagementEnabled ? 1 : 0) : null,
        b.reEngagementDays || null,
        req.user.userId,
      ]
    );
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Send a test notification ──────────────────────────
router.post('/test', async (req, res) => {
  try {
    const { title, body, clickUrl, segment } = req.body;
    if (!title || !body) {
      return res.status(400).json({ error: 'title and body required' });
    }
    // Send the test ONLY to the calling admin — via notify() so it also
    // writes an in-app notification and bumps the live badge.
    const { notify } = require('../services/notificationService');
    const r = await notify(req.user.userId, {
      type: 'admin_test',
      category: 'system',
      override: {
        title,
        body,
        icon: '🧪',
        action_url: clickUrl || '/',
      },
    });
    res.json({ success: true, sent: r?.ok ? 1 : 0, failed: r?.ok ? 0 : 1 });
  } catch (e) {
    console.error('admin test push:', e);
    res.status(500).json({ error: e.message });
  }
});

// ── Broadcast to a segment (in-app + push via notify service) ──
router.post('/broadcast', async (req, res) => {
  try {
    const {
      title, body, icon = '📢', imageUrl = null,
      actionUrl = '/',
      audience = 'all',
      customUserIds = [],
    } = req.body;

    if (!title || !body) {
      return res.status(400).json({ error: 'title and body required' });
    }

    // ── Resolve audience → user IDs ──
    let userIds = [];

    if (audience === 'all') {
      // No is_active column on users — send to everyone
      const [rows] = await db.query('SELECT id FROM users');
      userIds = rows.map(r => r.id);
    } else if (audience === 'active_streak') {
      const [rows] = await db.query(
        `SELECT lp.user_id FROM learning_progress lp
         WHERE lp.streak >= 3`
      );
      userIds = rows.map(r => r.user_id);
    } else if (audience === 'inactive') {
      // Fall back to "not seen in 3 days" via users.last_seen
      const [rows] = await db.query(
        `SELECT id FROM users
         WHERE last_seen IS NULL OR last_seen < DATE_SUB(NOW(), INTERVAL 3 DAY)`
      );
      userIds = rows.map(r => r.id);
    } else if (audience === 'high_xp') {
      const [rows] = await db.query(
        'SELECT user_id FROM learning_progress WHERE total_xp >= 500'
      );
      userIds = rows.map(r => r.user_id);
    } else if (audience === 'custom') {
      userIds = Array.isArray(customUserIds) ? customUserIds : [];
    }

    if (userIds.length === 0) {
      return res.status(400).json({ error: 'No users match this audience' });
    }

    // ── Record in admin_notifications ──
    await db.query(
      `INSERT INTO admin_notifications (title, body, target_audience, target_id, created_by)
       VALUES (?, ?, ?, ?, ?)`,
      [
        title,
        body,
        audience === 'custom' ? 'group' : 'all',
        null,
        req.user.userId,
      ]
    );

    // ── Send via notify() for each user (in-app + push) ──
    const { notify } = require('../services/notificationService');

    let sent = 0;
    let failed = 0;

    for (const uid of userIds) {
      try {
        const r = await notify(uid, {
          type: 'admin_broadcast',
          category: 'system',
          override: {
            title,
            body,
            icon,
            image_url: imageUrl,
            action_url: actionUrl,
          },
        });
        if (r?.ok) sent++; else failed++;
      } catch (e) {
        failed++;
        console.error('broadcast to', uid, ':', e.message);
      }
    }

    res.json({
      success: true,
      targetCount: userIds.length,
      sent,
      failed,
    });
  } catch (e) {
    console.error('broadcast:', e);
    res.status(500).json({ error: e.message });
  }
});

// ── Create a campaign ─────────────────────────────────
router.post('/campaigns', async (req, res) => {
  try {
    const {
      title, body, icon, imageUrl, clickUrl,
      segment, customUserIds, scheduledAt,
    } = req.body;

    if (!title || !body) {
      return res.status(400).json({ error: 'title and body required' });
    }

    const [result] = await db.query(
      `INSERT INTO push_campaigns
       (title, body, icon, image_url, click_url, segment, custom_user_ids,
        scheduled_at, status, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title, body, icon || null, imageUrl || null, clickUrl || null,
        segment || 'all',
        customUserIds ? JSON.stringify(customUserIds) : null,
        scheduledAt || null,
        scheduledAt ? 'scheduled' : 'draft',
        req.user.userId,
      ]
    );

    res.status(201).json({ success: true, id: result.insertId });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── List campaigns ────────────────────────────────────
router.get('/campaigns', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT * FROM push_campaigns ORDER BY created_at DESC LIMIT 100`
    );
    res.json(rows.map(r => ({
      id: r.id,
      title: r.title,
      body: r.body,
      icon: r.icon,
      segment: r.segment,
      status: r.status,
      scheduledAt: r.scheduled_at,
      sentAt: r.sent_at,
      totalTargets: r.total_targets,
      successCount: r.success_count,
      failureCount: r.failure_count,
      createdAt: r.created_at,
    })));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Send a campaign immediately ───────────────────────
router.post('/campaigns/:id/send', async (req, res) => {
  try {
    const campaignId = req.params.id;

    const [rows] = await db.query(
      'SELECT * FROM push_campaigns WHERE id = ?',
      [campaignId]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Not found' });
    const c = rows[0];

    if (c.status === 'sent') {
      return res.status(400).json({ error: 'Campaign already sent' });
    }

    await db.query(
      'UPDATE push_campaigns SET status = ? WHERE id = ?',
      ['sending', campaignId]
    );

    const customIds = c.custom_user_ids
      ? (typeof c.custom_user_ids === 'string' ? JSON.parse(c.custom_user_ids) : c.custom_user_ids)
      : [];

    // Resolve audience → user IDs (same logic as broadcast)
    let userIds = [];
    if (c.segment === 'all' || !c.segment) {
      const [rows] = await db.query('SELECT id FROM users');
      userIds = rows.map(r => r.id);
    } else if (c.segment === 'active_streak') {
      const [rows] = await db.query('SELECT user_id FROM learning_progress WHERE streak >= 3');
      userIds = rows.map(r => r.user_id);
    } else if (c.segment === 'inactive') {
      const [rows] = await db.query(
        `SELECT id FROM users
         WHERE last_seen IS NULL OR last_seen < DATE_SUB(NOW(), INTERVAL 3 DAY)`
      );
      userIds = rows.map(r => r.id);
    } else if (c.segment === 'high_xp') {
      const [rows] = await db.query('SELECT user_id FROM learning_progress WHERE total_xp >= 500');
      userIds = rows.map(r => r.user_id);
    } else if (c.segment === 'custom') {
      userIds = Array.isArray(customIds) ? customIds : [];
    }

    // Send via notify() so each user gets: in-app row + FCM + live socket badge
    const { notify } = require('../services/notificationService');
    let sent = 0;
    let failed = 0;
    for (const uid of userIds) {
      try {
        const r = await notify(uid, {
          type: 'admin_broadcast',
          category: 'system',
          override: {
            title: c.title,
            body: c.body,
            icon: c.icon || null,
            image_url: c.image_url || null,
            action_url: c.click_url || '/',
          },
        });
        if (r?.ok) sent++; else failed++;
      } catch (e) {
        failed++;
        console.error('campaign send to', uid, ':', e.message);
      }
    }

    await db.query(
      `UPDATE push_campaigns
       SET status = 'sent', sent_at = NOW(),
           total_targets = ?, success_count = ?, failure_count = ?
       WHERE id = ?`,
      [userIds.length, sent, failed, campaignId]
    );

    res.json({
      success: true,
      sent,
      failed,
      targets: userIds.length,
    });
  } catch (e) {
    await db.query(
      'UPDATE push_campaigns SET status = ? WHERE id = ?',
      ['failed', req.params.id]
    );
    console.error('send campaign:', e);
    res.status(500).json({ error: e.message });
  }
});

// ── Delete a campaign ─────────────────────────────────
router.delete('/campaigns/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM push_campaigns WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Stats ─────────────────────────────────────────────
router.get('/stats', async (req, res) => {
  try {
    const [[{ total_tokens }]] = await db.query(
      'SELECT COUNT(*) AS total_tokens FROM push_tokens WHERE is_active = TRUE'
    );
    const [[{ unique_users }]] = await db.query(
      'SELECT COUNT(DISTINCT user_id) AS unique_users FROM push_tokens WHERE is_active = TRUE'
    );
    const [[{ campaigns_sent }]] = await db.query(
      "SELECT COUNT(*) AS campaigns_sent FROM push_campaigns WHERE status = 'sent'"
    );
    const [[{ total_pushes }]] = await db.query(
      'SELECT COUNT(*) AS total_pushes FROM push_log'
    );

    res.json({
      activeTokens: Number(total_tokens) || 0,
      uniqueUsers: Number(unique_users) || 0,
      campaignsSent: Number(campaigns_sent) || 0,
      totalPushes: Number(total_pushes) || 0,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Recent delivery log ───────────────────────────────
router.get('/log', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT pl.*, u.username FROM push_log pl
       LEFT JOIN users u ON u.id = pl.user_id
       ORDER BY pl.sent_at DESC LIMIT 100`
    );
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
