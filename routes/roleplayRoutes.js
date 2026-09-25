const express = require('express');
const Economy = require('../services/economy/economyService');
const RewardsConfig = require('../services/economy/rewardsConfig');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const AIConfig = require('../services/aiConfig');
const LeagueService = require('../services/leagueService');

router.use(auth);

// ═══════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════
async function getAccessRules() {
  const [rows] = await db.query('SELECT * FROM roleplay_access_rules WHERE id = 1');
  return rows[0] || {
    enabled: true,
    require_subscription: false,
    min_total_xp: 500,
    min_streak: 7,
    daily_session_limit: 3,
    unlock_message: '',
    subscribe_message: '',
  };
}

async function checkUserAccess(userId) {
  const rules = await getAccessRules();

  // Feature disabled globally
  if (!rules.enabled) {
    return {
      hasAccess: false,
      reason: 'disabled',
      rules,
      userState: null,
    };
  }

  // Fetch user state
  const [[user]] = await db.query(
    'SELECT id, gems FROM users WHERE id = ?',
    [userId]
  );
  const [[progress]] = await db.query(
    'SELECT total_xp, streak FROM learning_progress WHERE user_id = ?',
    [userId]
  );

  // Check subscription
  let hasSubscription = false;
  try {
    const [subs] = await db.query(
      `SELECT stripe_current_period_end FROM user_subscription
       WHERE user_id = ? LIMIT 1`,
      [userId]
    );
    if (subs[0]?.stripe_current_period_end) {
      const end = new Date(subs[0].stripe_current_period_end);
      hasSubscription = end > new Date();
    }
  } catch {}

  const userState = {
    totalXp: Number(progress?.total_xp) || 0,
    streak: Number(progress?.streak) || 0,
    hasSubscription,
  };

  // Access granted if ANY condition passes
  const meetsXp = userState.totalXp >= rules.min_total_xp;
  const meetsStreak = userState.streak >= rules.min_streak;
  const meetsSub = hasSubscription && rules.require_subscription;

  const hasAccess = meetsXp || meetsStreak || meetsSub;

  // Sessions used today
  const [[{ sessions_today }]] = await db.query(
    `SELECT COUNT(*) AS sessions_today FROM roleplay_sessions
     WHERE user_id = ? AND DATE(created_at) = CURDATE()`,
    [userId]
  );

  const sessionLimitReached =
    rules.daily_session_limit > 0 &&
    Number(sessions_today) >= rules.daily_session_limit;

  return {
    hasAccess,
    sessionLimitReached,
    sessionsToday: Number(sessions_today),
    reason: hasAccess
      ? (sessionLimitReached ? 'daily_limit' : 'granted')
      : 'locked',
    rules,
    userState,
    unlockPath: {
      needsXp: Math.max(0, rules.min_total_xp - userState.totalXp),
      needsStreak: Math.max(0, rules.min_streak - userState.streak),
    },
  };
}

// ═══════════════════════════════════════════════════════
// AI dispatcher (same as before)
// ═══════════════════════════════════════════════════════
async function callAI(messages) {
  const cfg = await AIConfig.getFirstWorkingProvider();
  if (!cfg) throw new Error('No AI provider configured');
  const { provider, model, key } = cfg;

  if (provider === 'deepseek') {
    const res = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: model || 'deepseek-chat',
        messages,
        temperature: 0.7,
        max_tokens: 300,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'DeepSeek error');
    return data.choices?.[0]?.message?.content?.trim() || '';
  }
  if (provider === 'gemini') {
    const m = model || 'gemini-2.0-flash';
    const contents = messages.filter(x => x.role !== 'system').map(x => ({
      role: x.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: x.content }],
    }));
    const sys = messages.find(x => x.role === 'system');
    const body = { contents };
    if (sys) body.systemInstruction = { parts: [{ text: sys.content }] };
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${key}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }
    );
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Gemini error');
    return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
  }
  if (provider === 'claude') {
    const system = messages.filter(x => x.role === 'system').map(x => x.content).join('\n');
    const rest = messages.filter(x => x.role !== 'system');
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: model || 'claude-sonnet-4-5',
        max_tokens: 300,
        system: system || undefined,
        messages: rest,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Claude error');
    return data.content?.[0]?.text?.trim() || '';
  }
  throw new Error('Unknown AI provider');
}

// ═══════════════════════════════════════════════════════
// GET /roleplay/access — check if user can access
// ═══════════════════════════════════════════════════════
router.get('/roleplay/access', async (req, res) => {
  try {
    const result = await checkUserAccess(req.user.userId);
    res.json({
      hasAccess: result.hasAccess,
      reason: result.reason,
      sessionLimitReached: result.sessionLimitReached || false,
      sessionsToday: result.sessionsToday || 0,
      dailySessionLimit: result.rules.daily_session_limit,
      unlockMessage: result.rules.unlock_message,
      subscribeMessage: result.rules.subscribe_message,
      unlockPath: result.unlockPath,
      userState: result.userState,
      criteria: {
        minTotalXp: result.rules.min_total_xp,
        minStreak: result.rules.min_streak,
        requireSubscription: result.rules.require_subscription,
      },
    });
  } catch (e) {
    console.error('roleplay access:', e);
    res.status(500).json({ error: e.message });
  }
});

// ═══════════════════════════════════════════════════════
// GET /roleplay/xp-tiers — get configurable reward tiers
// ═══════════════════════════════════════════════════════
router.get('/roleplay/xp-tiers', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT * FROM roleplay_xp_tiers WHERE is_active = TRUE
       ORDER BY order_number ASC`
    );
    res.json(rows.map(r => ({
      id: r.id,
      tierName: r.tier_name,
      minMessages: r.min_messages,
      xpReward: r.xp_reward,
      icon: r.icon || '⭐',
      description: r.description || '',
    })));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ═══════════════════════════════════════════════════════
// LIST SCENARIOS
// ═══════════════════════════════════════════════════════
router.get('/roleplay/scenarios', async (req, res) => {
  try {
    const userId = req.user.userId;
    const [active] = await db.query(
      `SELECT course_id FROM user_courses
       WHERE user_id = ? AND is_active = TRUE LIMIT 1`,
      [userId]
    );
    const courseId = active[0]?.course_id || 'chinese-basics';

    const [rows] = await db.query(
      `SELECT rs.*,
              (SELECT COUNT(*) FROM roleplay_sessions
               WHERE user_id = ? AND scenario_id = rs.id AND completed = TRUE) AS times_completed,
              (SELECT MAX(xp_earned) FROM roleplay_sessions
               WHERE user_id = ? AND scenario_id = rs.id) AS best_xp
       FROM roleplay_scenarios rs
       WHERE rs.course_id = ? AND rs.is_published = TRUE
       ORDER BY rs.order_number ASC`,
      [userId, userId, courseId]
    );

    res.json(rows.map(r => ({
      id: r.id,
      title: r.title,
      description: r.description || '',
      characterName: r.character_name,
      characterAvatar: r.character_avatar,
      settingDescription: r.setting_description || '',
      xpReward: r.xp_reward || 30,
      difficulty: r.difficulty || 1,
      timesCompleted: Number(r.times_completed) || 0,
      bestXp: Number(r.best_xp) || 0,
    })));
  } catch (e) {
    console.error('roleplay list:', e);
    res.status(500).json({ error: e.message });
  }
});

// ═══════════════════════════════════════════════════════
// START A SESSION — gated
// ═══════════════════════════════════════════════════════
router.post('/roleplay/scenarios/:id/start', async (req, res) => {
  const conn = await db.getConnection();
  try {
    const access = await checkUserAccess(req.user.userId);
    if (!access.hasAccess) {
      return res.status(403).json({
        error: 'access_denied',
        reason: access.reason,
        message: access.rules.unlock_message,
        unlockPath: access.unlockPath,
      });
    }
    if (access.sessionLimitReached) {
      return res.status(429).json({
        error: 'daily_limit',
        message: `Daily limit of ${access.rules.daily_session_limit} roleplay sessions reached. Come back tomorrow.`,
      });
    }

    await conn.beginTransaction();
    const userId = req.user.userId;
    const scenarioId = req.params.id;

    const [scenarios] = await conn.query(
      'SELECT * FROM roleplay_scenarios WHERE id = ? AND is_published = TRUE',
      [scenarioId]
    );
    if (scenarios.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Scenario not found' });
    }
    const sc = scenarios[0];

    const [result] = await conn.query(
      `INSERT INTO roleplay_sessions (user_id, scenario_id, message_count)
       VALUES (?, ?, 1)`,
      [userId, scenarioId]
    );
    const sessionId = result.insertId;

    await conn.query(
      `INSERT INTO roleplay_messages (session_id, role, content, hint)
       VALUES (?, 'assistant', ?, ?)`,
      [sessionId, sc.starter_message, sc.starter_hint]
    );

    await conn.commit();

    res.json({
      sessionId,
      scenario: {
        id: sc.id,
        title: sc.title,
        characterName: sc.character_name,
        characterAvatar: sc.character_avatar,
        settingDescription: sc.setting_description || '',
        xpReward: sc.xp_reward || 30,
      },
      messages: [{
        role: 'assistant',
        content: sc.starter_message,
        hint: sc.starter_hint,
      }],
    });
  } catch (e) {
    await conn.rollback();
    console.error('roleplay start:', e);
    res.status(500).json({ error: e.message });
  } finally {
    conn.release();
  }
});

// ═══════════════════════════════════════════════════════
// LOAD SESSION
// ═══════════════════════════════════════════════════════
router.get('/roleplay/sessions/:id', async (req, res) => {
  try {
    const userId = req.user.userId;
    const [sessions] = await db.query(
      `SELECT rs.*, rsc.title, rsc.character_name, rsc.character_avatar,
              rsc.setting_description, rsc.xp_reward
       FROM roleplay_sessions rs
       JOIN roleplay_scenarios rsc ON rsc.id = rs.scenario_id
       WHERE rs.id = ? AND rs.user_id = ?`,
      [req.params.id, userId]
    );
    if (sessions.length === 0) return res.status(404).json({ error: 'Not found' });
    const s = sessions[0];

    const [messages] = await db.query(
      `SELECT role, content, hint FROM roleplay_messages
       WHERE session_id = ? ORDER BY id ASC`,
      [req.params.id]
    );

    res.json({
      sessionId: s.id,
      scenario: {
        id: s.scenario_id,
        title: s.title,
        characterName: s.character_name,
        characterAvatar: s.character_avatar,
        settingDescription: s.setting_description || '',
        xpReward: s.xp_reward || 30,
      },
      completed: s.completed === 1,
      messageCount: s.message_count || 0,
      messages: messages.map(m => ({ role: m.role, content: m.content, hint: m.hint })),
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ═══════════════════════════════════════════════════════
// SEND MESSAGE
// ═══════════════════════════════════════════════════════
router.post('/roleplay/sessions/:id/message', async (req, res) => {
  try {
    const userId = req.user.userId;
    const sessionId = req.params.id;
    const { message } = req.body;
    if (!message || !message.trim()) return res.status(400).json({ error: 'message required' });
    if (message.length > 500) return res.status(400).json({ error: 'message too long' });

    const [sessions] = await db.query(
      `SELECT rs.*, rsc.system_prompt FROM roleplay_sessions rs
       JOIN roleplay_scenarios rsc ON rsc.id = rs.scenario_id
       WHERE rs.id = ? AND rs.user_id = ?`,
      [sessionId, userId]
    );
    if (sessions.length === 0) return res.status(404).json({ error: 'Not found' });
    const s = sessions[0];

    if (s.message_count >= 20) {
      return res.status(400).json({
        error: 'session_complete',
        message: 'Session limit reached. Tap FINISH to claim your reward.',
      });
    }

    await db.query(
      `INSERT INTO roleplay_messages (session_id, role, content)
       VALUES (?, 'user', ?)`,
      [sessionId, message.trim()]
    );

    const [history] = await db.query(
      `SELECT role, content FROM roleplay_messages
       WHERE session_id = ? ORDER BY id ASC LIMIT 20`,
      [sessionId]
    );

    const aiMessages = [
      { role: 'system', content: s.system_prompt },
      ...history.map(h => ({ role: h.role, content: h.content })),
    ];

    let aiResponse = '';
    try {
      aiResponse = await callAI(aiMessages);
    } catch (err) {
      console.error('AI error:', err);
      aiResponse = '（网络错误 — 请再试一次）\n(Network error — please try again.)';
    }
    if (!aiResponse) aiResponse = '（没有回应）\n(No response.)';

    await db.query(
      `INSERT INTO roleplay_messages (session_id, role, content)
       VALUES (?, 'assistant', ?)`,
      [sessionId, aiResponse]
    );

    await db.query(
      'UPDATE roleplay_sessions SET message_count = message_count + 2 WHERE id = ?',
      [sessionId]
    );

    res.json({ role: 'assistant', content: aiResponse });
  } catch (e) {
    console.error('roleplay message:', e);
    res.status(500).json({ error: e.message });
  }
});

// ═══════════════════════════════════════════════════════
// COMPLETE — tiered XP reward based on message count
// ═══════════════════════════════════════════════════════
router.post('/roleplay/sessions/:id/complete', async (req, res) => {
  try {
    const userId = req.user.userId;
    const sessionId = req.params.id;

    const [sessions] = await db.query(
      'SELECT * FROM roleplay_sessions WHERE id = ? AND user_id = ?',
      [sessionId, userId]
    );
    if (sessions.length === 0) return res.status(404).json({ error: 'Not found' });
    const s = sessions[0];

    if (s.completed) {
      return res.json({ success: true, xpEarned: 0, alreadyCompleted: true });
    }

    const msgCount = s.message_count || 0;
    if (msgCount < 2) {
      return res.status(400).json({
        error: 'too_short',
        message: 'Say a few things before finishing.',
      });
    }

    // Find the highest tier the user qualified for
    const [tiers] = await db.query(
      `SELECT * FROM roleplay_xp_tiers
       WHERE is_active = TRUE AND min_messages <= ?
       ORDER BY min_messages DESC LIMIT 1`,
      [msgCount]
    );

    const earnedXp = await RewardsConfig.get('roleplay_session_base', tiers[0]?.xp_reward || 20);  // master wins
    const earnedTier = tiers[0]?.tier_name || 'Quick Chat';

    await db.query(
      `UPDATE roleplay_sessions
       SET completed = TRUE, completed_at = NOW(), xp_earned = ?
       WHERE id = ?`,
      [earnedXp, sessionId]
    );

    if (earnedXp > 0) {
      await Economy.awardXP(userId, earnedXp, 'roleplay.session.complete', {
        source: 'roleplay', ref_id: sessionId,
      });
      try {
        await LeagueService.addXp(userId, earnedXp);
      } catch (e) {
        console.warn('league xp roleplay:', e.message);
      }
    }

    // Get the next tier (as a goal for the user)
    const [nextTier] = await db.query(
      `SELECT * FROM roleplay_xp_tiers
       WHERE is_active = TRUE AND min_messages > ?
       ORDER BY min_messages ASC LIMIT 1`,
      [msgCount]
    );

    res.json({
      success: true,
      xpEarned: earnedXp,
      tierName: earnedTier,
      messageCount: msgCount,
      nextTier: nextTier[0] ? {
        tierName: nextTier[0].tier_name,
        minMessages: nextTier[0].min_messages,
        xpReward: nextTier[0].xp_reward,
        icon: nextTier[0].icon,
      } : null,
    });
  } catch (e) {
    console.error('roleplay complete:', e);
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
