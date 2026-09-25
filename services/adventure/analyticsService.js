const db = require('../../config/database');

// ─────────────────────────────────────────────────────────────
//  Overview — top-line numbers
// ─────────────────────────────────────────────────────────────
async function getOverview() {
  const [rows] = await db.query(`
    SELECT
      (SELECT COUNT(*) FROM users) AS total_users,
      (SELECT COUNT(*) FROM user_avatars) AS enrolled_users,
      (SELECT COUNT(DISTINCT user_id) FROM adventure_progress) AS active_users,
      (SELECT COUNT(*) FROM adventure_unlocks) AS total_unlocks,
      (SELECT COUNT(*) FROM user_adventure_quests WHERE status = 'claimed') AS quests_claimed,
      (SELECT COUNT(*) FROM user_adventure_inventory) AS items_owned,
      (SELECT COUNT(*) FROM user_adventure_inventory ui
        JOIN adventure_items i ON i.id = ui.item_id
        WHERE i.rarity = 'legendary') AS legendary_owned,
      (SELECT COALESCE(SUM(gems), 0) FROM users) AS gems_in_circulation,
      (SELECT COUNT(*) FROM adventure_locations WHERE status = 'published') AS published_locations,
      (SELECT COUNT(*) FROM activity_logs WHERE action = 'adventure.finish') AS total_finishes
  `);
  return rows[0];
}

// ─────────────────────────────────────────────────────────────
//  Funnel — user counts at each stage
// ─────────────────────────────────────────────────────────────
async function getFunnel() {
  const [rows] = await db.query(`
    SELECT
      (SELECT COUNT(*) FROM users) AS registered,
      (SELECT COUNT(*) FROM user_avatars) AS chose_avatar,
      (SELECT COUNT(DISTINCT user_id) FROM adventure_progress WHERE steps_within_segment > 0) AS took_first_step,
      (SELECT COUNT(*) FROM user_avatars WHERE equipped_hair_id IS NOT NULL OR equipped_top_id IS NOT NULL) AS equipped_cosmetic
  `);
  return rows[0];
}

// ─────────────────────────────────────────────────────────────
//  Location unlock funnel — how many users have each location
// ─────────────────────────────────────────────────────────────
async function getLocationFunnel() {
  const [rows] = await db.query(`
    SELECT
      l.id, l.code, l.title_en, l.title_ar, l.unlock_order,
      (SELECT COUNT(*) FROM adventure_unlocks u WHERE u.location_id = l.id) AS unlock_count
    FROM adventure_locations l
    WHERE l.status = 'published'
    ORDER BY l.unlock_order ASC
  `);
  return rows;
}

// ─────────────────────────────────────────────────────────────
//  Quest completion rates
// ─────────────────────────────────────────────────────────────
async function getQuestStats() {
  const [rows] = await db.query(`
    SELECT
      q.id, q.code, q.title_en, q.title_ar, q.chain_group,
      (SELECT COUNT(*) FROM user_adventure_quests uq
        WHERE uq.quest_id = q.id AND uq.status = 'claimed') AS claimed_count,
      (SELECT COUNT(*) FROM user_adventure_quests uq
        WHERE uq.quest_id = q.id) AS started_count
    FROM adventure_quests q
    WHERE q.status = 'published'
    ORDER BY q.chain_group, q.chain_order
  `);
  return rows;
}

// ─────────────────────────────────────────────────────────────
//  Gem economy — earned vs spent, plus per-day activity
// ─────────────────────────────────────────────────────────────
async function getGemEconomy() {
  const [rows] = await db.query(`
    SELECT
      COALESCE(SUM(CASE WHEN points > 0 THEN points ELSE 0 END), 0) AS total_earned,
      COALESCE(SUM(CASE WHEN points < 0 THEN -points ELSE 0 END), 0) AS total_spent,
      COUNT(DISTINCT user_id) AS users_affected
    FROM points_ledger
  `);
  const eco = rows[0];

  // Cosmetic purchases specifically
  const [cosm] = await db.query(`
    SELECT COUNT(*) AS count, COALESCE(SUM(-points), 0) AS gems_spent
    FROM points_ledger
    WHERE details LIKE '%cosmetic_purchase%'
  `);
  eco.cosmetic_purchases = cosm[0].count;
  eco.cosmetic_gems_spent = cosm[0].gems_spent;

  return eco;
}

// ─────────────────────────────────────────────────────────────
//  Daily activity — last 30 days of "adventure.finish" events
// ─────────────────────────────────────────────────────────────
async function getDailyActivity(days = 30) {
  const [rows] = await db.query(`
    SELECT
      DATE(created_at) AS day,
      COUNT(*) AS finishes,
      COUNT(DISTINCT user_id) AS unique_users
    FROM activity_logs
    WHERE action = 'adventure.finish'
      AND created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
    GROUP BY DATE(created_at)
    ORDER BY day ASC
  `, [days]);

  // Fill gaps with zero
  const out = [];
  const byDay = new Map(rows.map(r => [String(r.day).slice(0, 10), r]));
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const row = byDay.get(key);
    out.push({
      day: key,
      finishes: Number(row?.finishes || 0),
      unique_users: Number(row?.unique_users || 0),
    });
  }
  return out;
}

// ─────────────────────────────────────────────────────────────
//  Top players — by XP earned via adventure (last 30 days)
// ─────────────────────────────────────────────────────────────
async function getTopPlayers(limit = 20) {
  const [rows] = await db.query(`
    SELECT
      u.id, u.username,
      COUNT(al.id) AS finishes,
      (SELECT COUNT(*) FROM adventure_unlocks a WHERE a.user_id = u.id) AS locations_unlocked,
      (SELECT COUNT(*) FROM user_adventure_quests uq
        WHERE uq.user_id = u.id AND uq.status = 'claimed') AS quests_claimed,
      (SELECT COUNT(*) FROM user_adventure_inventory ui WHERE ui.user_id = u.id) AS items
    FROM users u
    JOIN activity_logs al ON al.user_id = u.id AND al.action = 'adventure.finish'
    WHERE al.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    GROUP BY u.id
    ORDER BY finishes DESC
    LIMIT ?
  `, [limit]);
  return rows;
}

module.exports = {
  getOverview, getFunnel, getLocationFunnel,
  getQuestStats, getGemEconomy, getDailyActivity, getTopPlayers,
};
