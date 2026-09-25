const express = require('express');
const Economy = require('../services/economy/economyService');
const RewardsConfig = require('../services/economy/rewardsConfig');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const LeagueService = require('../services/leagueService');

router.use(auth, admin);

// ── Pending queue ──────────────────────────────────
router.get('/pending', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT ss.*, u.username, u.email,
              sp.target_text, sp.translation, sp.xp_reward
       FROM speaking_submissions ss
       JOIN users u ON u.id = ss.user_id
       JOIN speaking_prompts sp ON sp.id = ss.prompt_id
       WHERE ss.status = 'pending'
       ORDER BY ss.submitted_at ASC
       LIMIT 100`
    );
    const __defaultXp = await RewardsConfig.get('speaking_grade_base', 15);
    res.json(rows.map(r => ({
      id: r.id,
      userId: r.user_id,
      username: r.username,
      email: r.email,
      promptId: r.prompt_id,
      targetText: r.target_text,
      translation: r.translation || '',
      audioUrl: r.audio_url,
      durationMs: r.duration_ms || 0,
      xpReward: __defaultXp,  // master wins
      submittedAt: r.submitted_at,
    })));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── All submissions (with filter) ──────────────────
router.get('/all', async (req, res) => {
  try {
    const status = req.query.status;
    let sql = `SELECT ss.*, u.username, sp.target_text
               FROM speaking_submissions ss
               JOIN users u ON u.id = ss.user_id
               JOIN speaking_prompts sp ON sp.id = ss.prompt_id`;
    const params = [];
    if (status && status !== 'all') {
      sql += ' WHERE ss.status = ?';
      params.push(status);
    }
    sql += ' ORDER BY ss.submitted_at DESC LIMIT 200';

    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Grade a submission ─────────────────────────────
router.post('/:id/grade', async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const subId = req.params.id;
    const { score, feedback, status } = req.body;

    if (typeof score !== 'number' || score < 1 || score > 5) {
      await conn.rollback();
      return res.status(400).json({ error: 'score must be 1–5' });
    }

    const [rows] = await conn.query(
      `SELECT ss.*, sp.xp_reward, sp.target_text
       FROM speaking_submissions ss
       JOIN speaking_prompts sp ON sp.id = ss.prompt_id
       WHERE ss.id = ?`,
      [subId]
    );
    if (rows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Submission not found' });
    }
    const sub = rows[0];

    const wasAlreadyGraded = sub.status === 'graded';
    const finalStatus = status || 'graded';

    await conn.query(
      `UPDATE speaking_submissions
       SET status = ?, score = ?, feedback = ?, graded_by = ?, graded_at = NOW()
       WHERE id = ?`,
      [finalStatus, score, feedback || null, req.user.userId, subId]
    );

    // Award XP once (proportional to score)
    if (finalStatus === 'graded' && !wasAlreadyGraded) {
      const baseXp = await RewardsConfig.get('speaking_grade_base', sub.xp_reward || 15);  // master wins
      const xpEarned = Math.round((score / 5) * baseXp);

      if (xpEarned > 0) {
        await Economy.awardXP(sub.user_id, xpEarned, 'speaking.grade.reward', {
          source: 'speaking.grade', ref_id: subId,
        }, conn);
      }
    }

    await conn.commit();

    // League XP outside transaction
    if (finalStatus === 'graded' && !wasAlreadyGraded) {
      try {
        const baseXp = await RewardsConfig.get('speaking_grade_base', sub.xp_reward || 15);  // master wins
        const xpEarned = Math.round((score / 5) * baseXp);
        if (xpEarned > 0) await LeagueService.addXp(sub.user_id, xpEarned);
      } catch (err) {
        console.warn('league xp for speaking:', err.message);
      }
    }

    res.json({ success: true });
  } catch (e) {
    await conn.rollback();
    console.error('grade:', e);
    res.status(500).json({ error: e.message });
  } finally {
    conn.release();
  }
});

module.exports = router;
