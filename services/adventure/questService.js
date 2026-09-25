const db = require('../../config/database');
const Economy = require('../economy/economyService');
const crypto = require('crypto');
const uuid = () => crypto.randomUUID();

// ─────────────────────────────────────────────────────────────
//  Evaluate a single quest's current progress for a user
//  Returns { progress, target, complete }
// ─────────────────────────────────────────────────────────────
async function evaluateQuest(userId, quest) {
  let req = quest.requirement_json;
  try { req = typeof req === 'string' ? JSON.parse(req) : req; }
  catch { req = {}; }

  const type = req?.type;

  if (type === 'complete_lessons') {
    const target = Number(req.count || 1);
    const [r] = await db.query(`
      SELECT COUNT(DISTINCT al.details) AS c
      FROM activity_logs al
      WHERE al.user_id = ? AND al.action = 'adventure.finish'
    `, [userId]);
    // Simpler: count total finishes
    const [r2] = await db.query(`
      SELECT COUNT(*) AS c FROM activity_logs
      WHERE user_id = ? AND action = 'adventure.finish'
    `, [userId]);
    const progress = Number(r2[0]?.c || 0);
    return { progress: Math.min(progress, target), target, complete: progress >= target };
  }

  if (type === 'unlock_location') {
    const [r] = await db.query(`
      SELECT 1 FROM adventure_unlocks
      WHERE user_id = ? AND location_id = ?
      LIMIT 1
    `, [userId, req.location_id]);
    return { progress: r.length ? 1 : 0, target: 1, complete: r.length > 0 };
  }

  if (type === 'unlock_count') {
    const target = Number(req.count || 1);
    const [r] = await db.query(`
      SELECT COUNT(*) AS c FROM adventure_unlocks WHERE user_id = ?
    `, [userId]);
    const progress = Number(r[0]?.c || 0);
    return { progress: Math.min(progress, target), target, complete: progress >= target };
  }

  if (type === 'complete_lessons_in_location') {
    const target = Number(req.count || 1);
    // Count finishes since the location was unlocked
    const [r] = await db.query(`
      SELECT COUNT(*) AS c
      FROM activity_logs al
      WHERE al.user_id = ?
        AND al.action = 'adventure.finish'
        AND al.created_at >= (
          SELECT unlocked_at FROM adventure_unlocks
          WHERE user_id = ? AND location_id = ?
          LIMIT 1
        )
    `, [userId, userId, req.location_id]);
    const progress = Number(r[0]?.c || 0);
    return { progress: Math.min(progress, target), target, complete: progress >= target };
  }

    if (type === 'complete_gates_in_book') {
    const target = Number(req.count || 1);
    const bookId = req.book_id;
    if (!bookId) return { progress: 0, target, complete: false };
    const [r] = await db.query(`
      SELECT COUNT(DISTINCT JSON_UNQUOTE(JSON_EXTRACT(al.details, '$.lesson_id'))) AS c
      FROM activity_logs al
      WHERE al.user_id = ?
        AND al.action = 'adventure.finish'
        AND JSON_UNQUOTE(JSON_EXTRACT(al.details, '$.lesson_id')) IN (
          SELECT l.id FROM school_lessons l
          WHERE l.term_id = (SELECT term_id FROM adventure_locations WHERE id = ?)
        )
    `, [userId, bookId]);
    const progress = Number(r[0]?.c || 0);
    return { progress: Math.min(progress, target), target, complete: progress >= target };
  }

  if (type === 'complete_gates') {
    const target = Number(req.count || 1);
    const [r] = await db.query(`
      SELECT COUNT(DISTINCT JSON_UNQUOTE(JSON_EXTRACT(al.details, '$.lesson_id'))) AS c
      FROM activity_logs al
      WHERE al.user_id = ?
        AND al.action = 'adventure.finish'
        AND JSON_UNQUOTE(JSON_EXTRACT(al.details, '$.lesson_id')) IS NOT NULL
    `, [userId]);
    const progress = Number(r[0]?.c || 0);
    return { progress: Math.min(progress, target), target, complete: progress >= target };
  }

return { progress: 0, target: 1, complete: false };
}

// ─────────────────────────────────────────────────────────────
//  List all quests for a user with progress
// ─────────────────────────────────────────────────────────────
async function listForUser(userId) {
  const [quests] = await db.query(`
    SELECT * FROM adventure_quests
    WHERE status = 'published'
    ORDER BY chain_group, chain_order
  `);

  const [userQuests] = await db.query(
    `SELECT * FROM user_adventure_quests WHERE user_id = ?`,
    [userId]
  );
  const userMap = new Map(userQuests.map(u => [u.quest_id, u]));

  const out = [];
  for (const q of quests) {
    const state = userMap.get(q.id);
    if (state?.status === 'claimed') {
      out.push({ ...q, progress: state.progress, target: 0, complete: true,
                 claimed: true, started_at: state.started_at, claimed_at: state.claimed_at });
      continue;
    }

    const ev = await evaluateQuest(userId, q);
    out.push({
      ...q,
      progress: ev.progress,
      target: ev.target,
      complete: ev.complete,
      claimed: false,
    });
  }
  return out;
}

// ─────────────────────────────────────────────────────────────
//  Claim a quest — grants reward and creates user_adventure_quests row
// ─────────────────────────────────────────────────────────────
async function claimQuest(userId, questId) {
  const [rows] = await db.query(`SELECT * FROM adventure_quests WHERE id = ? LIMIT 1`, [questId]);
  if (!rows.length) throw new Error('Quest not found');
  const q = rows[0];

  // Already claimed?
  const [existing] = await db.query(
    `SELECT * FROM user_adventure_quests WHERE user_id = ? AND quest_id = ?`,
    [userId, questId]
  );
  if (existing.length && existing[0].status === 'claimed') {
    return { already_claimed: true, quest_id: questId };
  }

  // Evaluate
  const ev = await evaluateQuest(userId, q);
  if (!ev.complete) throw new Error(`Quest not complete (${ev.progress}/${ev.target})`);

  // Grant XP
  if (q.reward_xp) {
    await Economy.awardXP(userId, q.reward_xp, 'adventure.quest.reward', {
      source: 'adventure.quest', ref_id: questId,
    });
  }
  // Grant gems
  if (q.reward_gems) {
    await Economy.awardGems(userId, q.reward_gems, 'adventure.quest.reward', {
      source: 'adventure.quest', ref_id: questId,
    });
  }
  // Grant item
  if (q.reward_item_id) {
    await db.query(`
      INSERT INTO user_adventure_inventory (id, user_id, item_id, quantity)
      VALUES (?, ?, ?, 1)
      ON DUPLICATE KEY UPDATE quantity = quantity + 1
    `, [uuid(), userId, q.reward_item_id]);
  }

  // Persist claim
  if (existing.length) {
    await db.query(`
      UPDATE user_adventure_quests SET status = 'claimed', claimed_at = NOW(), progress = ?
      WHERE user_id = ? AND quest_id = ?
    `, [ev.progress, userId, questId]);
  } else {
    await db.query(`
      INSERT INTO user_adventure_quests
        (id, user_id, quest_id, status, progress, completed_at, claimed_at)
      VALUES (?, ?, ?, 'claimed', ?, NOW(), NOW())
    `, [uuid(), userId, questId, ev.progress]);
  }

  return {
    ok: true,
    quest_id: questId,
    reward_xp: q.reward_xp || 0,
    reward_gems: q.reward_gems || 0,
    reward_item_id: q.reward_item_id || null,
  };
}

// ─────────────────────────────────────────────────────────────
//  Auto-claim any newly completed quests (called from finishSession)
// ─────────────────────────────────────────────────────────────
async function autoClaimAll(userId) {
  const quests = await listForUser(userId);
  const newlyClaimed = [];
  for (const q of quests) {
    if (q.complete && !q.claimed) {
      try {
        const r = await claimQuest(userId, q.id);
        newlyClaimed.push({ ...r, title_en: q.title_en, title_ar: q.title_ar });
      } catch (e) {
        console.error(`[quest] auto-claim failed for ${q.id}:`, e.message);
      }
    }
  }
  return newlyClaimed;
}

// ─────────────────────────────────────────────────────────────
//  Inventory
// ─────────────────────────────────────────────────────────────
async function getInventory(userId) {
  const [rows] = await db.query(`
    SELECT i.*, ui.quantity, ui.acquired_at
    FROM user_adventure_inventory ui
    JOIN adventure_items i ON i.id = ui.item_id
    WHERE ui.user_id = ?
    ORDER BY ui.acquired_at DESC
  `, [userId]);
  return rows;
}

module.exports = { listForUser, claimQuest, autoClaimAll, getInventory };
