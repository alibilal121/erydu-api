const express = require('express');
const Economy = require('../services/economy/economyService');
const RewardsConfig = require('../services/economy/rewardsConfig');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const LeagueService = require('../services/leagueService');

router.use(auth);

// ── LIST episodes for active course ──────────────
router.get('/radio/episodes', async (req, res) => {
  try {
    const userId = req.user.userId;

    const [active] = await db.query(
      `SELECT course_id FROM user_courses
       WHERE user_id = ? AND is_active = TRUE LIMIT 1`,
      [userId]
    );
    const courseId = active[0]?.course_id || 'chinese-basics';

    const [rows] = await db.query(
      `SELECT re.id, re.title, re.title_ar, re.description, re.description_ar,
              re.cover_image_url, re.duration_seconds, re.difficulty, re.xp_reward,
              re.order_number,
              (SELECT COUNT(*) FROM radio_lines rl WHERE rl.episode_id = re.id) AS lines_count,
              COALESCE(urp.completed, FALSE) AS completed,
              urp.last_line_index
       FROM radio_episodes re
       LEFT JOIN user_radio_progress urp
         ON urp.episode_id = re.id AND urp.user_id = ?
       WHERE re.course_id = ? AND re.is_published = TRUE
       ORDER BY re.order_number ASC`,
      [userId, courseId]
    );

    const __defaultRadioXp = await RewardsConfig.get('radio_episode_complete', 25);
    res.json(rows.map(r => ({
      id: r.id,
      title: r.title,
      titleAr: r.title_ar || null,
      description: r.description || '',
      descriptionAr: r.description_ar || null,
      linesCount: Number(r.lines_count) || 0,
      coverImageUrl: r.cover_image_url,
      durationSeconds: r.duration_seconds || 0,
      difficulty: r.difficulty || 1,
      xpReward: __defaultRadioXp,  // master wins
      completed: r.completed === 1 || r.completed === true,
      lastLineIndex: r.last_line_index || 0,
    })));
  } catch (e) {
    console.error('radio list:', e);
    res.status(500).json({ error: e.message });
  }
});

// ── GET one episode with lines ──────────────────
router.get('/radio/episodes/:id', async (req, res) => {
  try {
    const userId = req.user.userId;
    const episodeId = req.params.id;

    const [eps] = await db.query(
      `SELECT * FROM radio_episodes WHERE id = ?`,
      [episodeId]
    );
    if (eps.length === 0) {
      return res.status(404).json({ error: 'Episode not found' });
    }
    const ep = eps[0];

    const [lines] = await db.query(
      `SELECT * FROM radio_lines
       WHERE episode_id = ?
       ORDER BY order_number ASC`,
      [episodeId]
    );

    const [progress] = await db.query(
      `SELECT * FROM user_radio_progress
       WHERE user_id = ? AND episode_id = ?`,
      [userId, episodeId]
    );

    const __defaultRadioXp2 = await RewardsConfig.get('radio_episode_complete', 25);
    res.json({
      id: ep.id,
      title: ep.title,
      titleAr: ep.title_ar || null,
      description: ep.description || '',
      descriptionAr: ep.description_ar || null,
      coverImageUrl: ep.cover_image_url,
      durationSeconds: ep.duration_seconds || 0,
      difficulty: ep.difficulty || 1,
      xpReward: __defaultRadioXp2,  // master wins
      completed: progress[0]?.completed === 1 || progress[0]?.completed === true,
      lastLineIndex: progress[0]?.last_line_index || 0,
      lines: lines.map(l => ({
        id: l.id,
        speaker: l.speaker,
        speakerAvatar: l.speaker_avatar,
        text: l.text,
        translation: l.translation,
        translationAr: l.translation_ar || null,
        transliteration: l.transliteration || null,
        audioUrl: l.audio_url,
        orderNumber: l.order_number,
      })),
    });
  } catch (e) {
    console.error('radio detail:', e);
    res.status(500).json({ error: e.message });
  }
});

// ── UPDATE progress on a line ───────────────────
router.post('/radio/episodes/:id/progress', async (req, res) => {
  try {
    const userId = req.user.userId;
    const episodeId = req.params.id;
    const { lastLineIndex } = req.body;
    if (typeof lastLineIndex !== 'number') {
      return res.status(400).json({ error: 'lastLineIndex required' });
    }

    await db.query(
      `INSERT INTO user_radio_progress
       (user_id, episode_id, last_line_index, completed)
       VALUES (?, ?, ?, FALSE)
       ON DUPLICATE KEY UPDATE last_line_index = VALUES(last_line_index)`,
      [userId, episodeId, lastLineIndex]
    );

    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── COMPLETE episode — awards XP ────────────────
router.post('/radio/episodes/:id/complete', async (req, res) => {
  try {
    const userId = req.user.userId;
    const episodeId = req.params.id;

    const [eps] = await db.query(
      'SELECT xp_reward FROM radio_episodes WHERE id = ?',
      [episodeId]
    );
    if (eps.length === 0) {
      return res.status(404).json({ error: 'Episode not found' });
    }

    const [existing] = await db.query(
      `SELECT completed FROM user_radio_progress
       WHERE user_id = ? AND episode_id = ?`,
      [userId, episodeId]
    );
    const alreadyDone = existing[0]?.completed === 1 ||
      existing[0]?.completed === true;

    const xp = alreadyDone ? 0 : await RewardsConfig.get('radio_episode_complete', eps[0].xp_reward || 25);  // master wins

    await db.query(
      `INSERT INTO user_radio_progress
       (user_id, episode_id, completed, completed_at)
       VALUES (?, ?, TRUE, NOW())
       ON DUPLICATE KEY UPDATE completed = TRUE,
         completed_at = IF(completed = 0, NOW(), completed_at)`,
      [userId, episodeId]
    );

    if (xp > 0) {
      await Economy.awardXP(userId, xp, 'radio.episode.complete', {
        source: 'radio', ref_id: episodeId,
      });
      try {
        await LeagueService.addXp(userId, xp);
      } catch (e) {
        console.warn('radio league xp:', e.message);
      }
    }

    res.json({ success: true, xpGained: xp });
  } catch (e) {
    console.error('radio complete:', e);
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
