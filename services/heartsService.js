// ═══════════════════════════════════════════════════════════
//  Hearts — server-side source of truth.
//
//  Hearts used to live purely in the browser's localStorage, which
//  is why the admin's refill settings appeared to do nothing: the
//  React app rendered a countdown from hearts_refill_minutes but
//  nothing ever granted a heart when it hit zero, and the 5-heart
//  cap was hardcoded in the client.
//
//  Regeneration is lazy: rather than a cron job ticking every user,
//  we stamp hearts_updated_at on every change and, on read, grant
//  hearts_refill_amount for each whole interval that has elapsed.
// ═══════════════════════════════════════════════════════════

const db = require('../config/database');
const { getGameSettings } = require('../utils/gameSettings');

async function loadRow(userId) {
  const [rows] = await db.query(
    'SELECT hearts, hearts_updated_at FROM learning_progress WHERE user_id = ? LIMIT 1',
    [userId]
  );
  return rows[0] || null;
}

function shape(hearts, settings, updatedAt) {
  const {
    hearts_max,
    hearts_refill_minutes,
    hearts_refill_amount,
    hearts_refill_cost_xp,
  } = settings;

  // No wait configured, or already full → nothing to count down to.
  const regenOn = hearts_refill_minutes > 0 && hearts < hearts_max;
  const nextRefillAt =
    regenOn && updatedAt
      ? new Date(updatedAt).getTime() + hearts_refill_minutes * 60000
      : null;

  return {
    hearts,
    hearts_max,
    hearts_refill_minutes,
    hearts_refill_amount,
    hearts_refill_cost_xp,
    nextRefillAt,
    full: hearts >= hearts_max,
  };
}

// Apply any refills owed since hearts_updated_at, persisting the result.
async function getHearts(userId) {
  const settings = await getGameSettings();
  const row = await loadRow(userId);

  if (!row) {
    // No progress row yet — the learner starts full.
    return shape(settings.hearts_max, settings, null);
  }

  let hearts = Math.min(settings.hearts_max, Math.max(0, Number(row.hearts) || 0));
  let updatedAt = row.hearts_updated_at;

  const interval = settings.hearts_refill_minutes;
  if (interval > 0 && hearts < settings.hearts_max && updatedAt) {
    const elapsedMs = Date.now() - new Date(updatedAt).getTime();
    const ticks = Math.floor(elapsedMs / (interval * 60000));
    if (ticks > 0) {
      const granted = ticks * settings.hearts_refill_amount;
      const next = Math.min(settings.hearts_max, hearts + granted);
      if (next !== hearts) {
        // Advance the clock by the intervals we consumed, not to now,
        // so partial progress toward the next heart is not thrown away.
        const consumed = new Date(
          new Date(updatedAt).getTime() + ticks * interval * 60000
        );
        await db.query(
          'UPDATE learning_progress SET hearts = ?, hearts_updated_at = ? WHERE user_id = ?',
          [next, consumed, userId]
        );
        hearts = next;
        updatedAt = consumed;
      }
    }
  } else if (interval === 0 && hearts < settings.hearts_max) {
    // Interval 0 means "no waiting" — hearts are effectively unlimited.
    await db.query(
      'UPDATE learning_progress SET hearts = ?, hearts_updated_at = NOW() WHERE user_id = ?',
      [settings.hearts_max, userId]
    );
    hearts = settings.hearts_max;
  }

  return shape(hearts, settings, updatedAt);
}

// Spend one heart. Returns the same shape as getHearts().
async function loseHeart(userId, amount = 1) {
  const current = await getHearts(userId);
  const settings = await getGameSettings();

  // Interval 0 = hearts disabled; never let the learner get locked out.
  if (settings.hearts_refill_minutes === 0) return current;

  // Pro perk: unlimited hearts.
  try {
    if (await require('./subscriptionService').isPro(userId)) return current;
  } catch (_) { /* never block a learner because of the Pro lookup */ }

  const next = Math.max(0, current.hearts - Math.max(1, Number(amount) || 1));

  const [result] = await db.query(
    'UPDATE learning_progress SET hearts = ?, hearts_updated_at = NOW() WHERE user_id = ?',
    [next, userId]
  );

  // No progress row yet (adventure-only students have none until the
  // first heart loss). Create one so the decrement persists.
  if (result.affectedRows === 0) {
    await db.query(
      'INSERT INTO learning_progress (user_id, course_id, hearts, hearts_updated_at, last_activity) VALUES (?, ?, ?, NOW(), NOW())',
      [userId, 'school', next]
    );
  }

  const row = await loadRow(userId);
  return shape(next, settings, row?.hearts_updated_at);
}

// Refill to full. Charges hearts_refill_cost_xp.
// When cost is 0, instant refill is DISABLED — users must wait for the
// timer (hearts_refill_minutes) to regenerate hearts naturally.
async function refillHearts(userId) {
  const settings = await getGameSettings();
  const cost = settings.hearts_refill_cost_xp;

  // 🔒 Instant refill is disabled — hearts regen only via timer.
  // Return 200 with a clear flag instead of 400 so the frontend can
  // show a countdown rather than logging an error.
  if (!cost || cost <= 0) {
    const current = await getHearts(userId);
    return {
      ...current,
      disabled: true,
      reason: 'timer_only',
      message: 'Hearts refill automatically over time.',
    };
  }

  const [progressRows] = await db.query(
    'SELECT total_xp FROM learning_progress WHERE user_id = ?',
    [userId]
  );
  const totalXp = Number(progressRows[0]?.total_xp || 0);

  if (totalXp < cost) {
    // User error, not server error — but still a clean 200 with a flag
    const current = await getHearts(userId);
    return {
      ...current,
      insufficientXp: true,
      cost,
      totalXp,
      message: `Not enough XP. Need ${cost}, have ${totalXp}.`,
    };
  }

  await db.query(
    'UPDATE learning_progress SET total_xp = total_xp - ?, hearts = ?, hearts_updated_at = NOW() WHERE id IS NOT NULL AND user_id = ?',
    [cost, settings.hearts_max, userId]
  );

  return {
    ...shape(settings.hearts_max, settings, new Date()),
    xpSpent: cost,
    totalXp: Math.max(0, totalXp - cost),
    ok: true,
  };
}


// Grant hearts (used by economy awards, admin gifts, promos).
// Capped at hearts_max. Stamps hearts_updated_at so the regen timer restarts.
async function addHearts(userId, amount) {
  const current = await getHearts(userId);
  const n = Math.max(0, Number(amount) || 0);
  if (n === 0) return current;
  const next = Math.min(current.hearts_max, current.hearts + n);
  await db.query(
    'UPDATE learning_progress SET hearts = ?, hearts_updated_at = NOW() WHERE user_id = ?',
    [next, userId]
  );
  return getHearts(userId);
}

module.exports = { getHearts, loseHeart, refillHearts, addHearts };
