// ═══════════════════════════════════════════════════════════
//  Game settings (hearts economy) — single source of truth.
//
//  Every consumer (admin settings page, the learner app, the
//  gem shop) must read hearts limits through here so that a
//  value saved in /admin/#/settings/game is the value the
//  React app actually sees.
//
//  The old code coerced with `Number(v) || fallback`, which
//  silently rewrites a legitimate 0 into the default — saving
//  "0" in the admin UI and reading back "30" was exactly that
//  bug. `num()` below only falls back when the value is
//  genuinely missing or unparseable.
// ═══════════════════════════════════════════════════════════

const db = require('../config/database');

// Bounds mirror the min/max on the admin GameSettings form.
const FIELDS = {
  hearts_max:            { def: 5,  min: 1, max: 99 },
  hearts_refill_minutes: { def: 30, min: 0, max: 1440 },
  hearts_refill_amount:  { def: 1,  min: 1, max: 10 },
  hearts_refill_cost_xp: { def: 0,  min: 0, max: 10000 },
  // After every N gates passed in one subject, the next gate stays locked
  // until the student passes N gates in another subject. 0 disables.
  adventure_cross_book_wave: { def: 5, min: 0, max: 20 },
  // 1 = paid language courses require a course_access row server-side
  // (services/entitlementService.js). 0 = not enforced (legacy behaviour).
  enforce_paid_courses: { def: 0, min: 0, max: 1 },
  // One NEW lesson per day across School + language courses for Free.
  // A learner may reopen their selected lesson; Pro and staff are unlimited.
  // 0 is an intentional admin override to disable the cap.
  free_daily_lessons: { def: 1, min: 0, max: 50 },
  // Extra lessons earned from verified suggestions. OFF until end-to-end QA is approved.
  feedback_unlock_enabled: { def: 0, min: 0, max: 1 },
  feedback_bonus_lessons_per_day: { def: 9, min: 0, max: 9 },
  feedback_min_score: { def: 7, min: 5, max: 10 },
  // Days a Pro member keeps access after a failed renewal while the card is retried.
  pro_grace_days: { def: 3, min: 0, max: 30 },
  // The learner's "day" starts at midnight at this UTC offset (hours). 3 = Baghdad.
  daily_reset_utc_offset: { def: 3, min: -12, max: 14 },
};

const KEYS = Object.keys(FIELDS);

function num(value, { def, min, max }) {
  if (value === null || value === undefined || value === '') return def;
  const n = Number(value);
  if (!Number.isFinite(n)) return def;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function defaults() {
  const out = {};
  for (const k of KEYS) out[k] = FIELDS[k].def;
  return out;
}

// Normalise a raw {key: value} bag into a clean, fully-populated object.
function normalize(raw = {}) {
  const out = {};
  for (const k of KEYS) out[k] = num(raw[k], FIELDS[k]);
  return out;
}

async function getGameSettings() {
  try {
    const [rows] = await db.query(
      'SELECT setting_key, setting_value FROM game_settings'
    );
    const raw = {};
    for (const r of rows) raw[r.setting_key] = r.setting_value;
    return normalize(raw);
  } catch (e) {
    console.error('gameSettings read:', e.message);
    return defaults();
  }
}

// Max hearts only — the common case for the many endpoints that
// used to hardcode `?? 5`.
async function getMaxHearts() {
  const s = await getGameSettings();
  return s.hearts_max;
}

module.exports = { getGameSettings, getMaxHearts, normalize, defaults, FIELDS, KEYS };
