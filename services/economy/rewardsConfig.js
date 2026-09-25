// services/economy/rewardsConfig.js
// ─────────────────────────────────────────────────────────────
// Single source of truth for XP / gem values across ALL systems.
// Reads xp_rules table, caches in memory, invalidates on admin save.
// ─────────────────────────────────────────────────────────────
const db = require('../../config/database');

let CACHE = null;
let CACHE_AT = 0;
const TTL_MS = 60 * 1000;   // 1 minute fallback

async function load() {
  const [rows] = await db.query(
    'SELECT action_type, xp_value, is_active, category FROM xp_rules'
  );
  const map = {};
  for (const r of rows) {
    map[r.action_type] = {
      xp: Number(r.xp_value) || 0,
      active: !!r.is_active,
      category: r.category || 'lesson',
    };
  }
  CACHE = map;
  CACHE_AT = Date.now();
  return map;
}

async function ensureLoaded() {
  if (!CACHE || Date.now() - CACHE_AT > TTL_MS) {
    await load();
  }
}

const RewardsConfig = {
  /**
   * Get the configured XP for an action type.
   * @param {string} actionType
   * @param {number} fallback  used if the rule is missing or disabled
   * @returns {Promise<number>}
   */
  async get(actionType, fallback = 0) {
    await ensureLoaded();
    const r = CACHE[actionType];
    if (!r || !r.active) return fallback;
    return r.xp;
  },

  /** Get full rule map for a category. */
  async byCategory(category) {
    await ensureLoaded();
    return Object.entries(CACHE)
      .filter(([, v]) => v.category === category)
      .reduce((acc, [k, v]) => ({ ...acc, [k]: v }), {});
  },

  /** Get everything. */
  async all() {
    await ensureLoaded();
    return { ...CACHE };
  },

  /** Force reload — call from admin routes after a rule changes. */
  async reload() {
    await load();
    return { ok: true, count: Object.keys(CACHE).length };
  },

  /** Sync read (throws if cache empty — only use after an awaited call). */
  getSync(actionType, fallback = 0) {
    if (!CACHE) return fallback;
    const r = CACHE[actionType];
    return r && r.active ? r.xp : fallback;
  },
};

module.exports = RewardsConfig;
