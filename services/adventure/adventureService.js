const db = require('../../config/database');
const { pickColumns, setClause } = require('../../utils/safeColumns');
const Economy = require('../economy/economyService');
const questSvc = require('./questService');
const crypto = require('crypto');
const uuid = () => crypto.randomUUID();

// ─────────────────────────────────────────────────────────────
//  LOCATIONS
// ─────────────────────────────────────────────────────────────
const Locations = {
  list: async (onlyPublished = false, gradeId = null, branchId = null) => {
    // SHOW-EMPTY-SUBJECTS-MARKER
    // One book per subject for the student's grade. Subjects with zero
    // lessons are still returned so the map shows the full curriculum.
    if (gradeId) {
      const [rows] = await db.query(`
        SELECT
          s.id                       AS id,
          s.name_ar                  AS title_ar,
          s.name_en                  AS title_en,
          s.name_ar                  AS name_ar,
          s.name_en                  AS name_en,
          s.color                    AS accent_color,
          s.code                     AS subject_code,
          t.grade_id                 AS grade_id,
          s.id                       AS subject_id,
          NULL                       AS term_id,
          (SELECT COUNT(*) FROM school_lessons l
             JOIN school_terms t2 ON t2.id = l.term_id
            WHERE t2.subject_id = s.id
              AND t2.grade_id   = t.grade_id
              AND l.status      = 'published') AS lesson_count,
          1                          AS is_subject_group
        FROM school_subjects s
        JOIN school_terms t ON t.subject_id = s.id
        WHERE t.grade_id = ? AND (t.branch_id IS NULL OR t.branch_id = ?)
        GROUP BY s.id, s.name_ar, s.name_en, s.code, s.color, t.grade_id
        ORDER BY
          CASE WHEN EXISTS (
            SELECT 1 FROM school_lessons l3
             JOIN school_terms t3 ON t3.id = l3.term_id
            WHERE t3.subject_id = s.id
              AND t3.grade_id   = t.grade_id
              AND l3.status     = 'published'
          ) THEN 0 ELSE 1 END,
          s.code
      `, [gradeId, branchId]);
      return rows;
    }

    const conds = [];
    const params = [];
    if (onlyPublished) conds.push("l.status = 'published'");
    const where = conds.length ? 'WHERE ' + conds.join(' AND ') : '';
    const [rows] = await db.query(`
      SELECT l.*,
             (SELECT COUNT(*) FROM adventure_location_hotspots h WHERE h.location_id = l.id) AS hotspot_count,
             (SELECT COUNT(*) FROM adventure_unlocks u WHERE u.location_id = l.id) AS unlock_count,
             g.code AS grade_code, g.name_en AS grade_name_en, g.name_ar AS grade_name_ar,
             sub.code AS subject_code, sub.color AS subject_color,
             sub.name_ar AS subject_name_ar, sub.name_en AS subject_name_en,
             t.code AS term_code, t.name_en AS term_name_en, t.name_ar AS term_name_ar
      FROM adventure_locations l
      LEFT JOIN school_grades   g   ON g.id   = l.grade_id
      LEFT JOIN school_subjects sub ON sub.id = l.subject_id
      LEFT JOIN school_terms    t   ON t.id   = l.term_id
      ${where}
      ORDER BY l.book_order ASC, l.unlock_order ASC, l.created_at ASC
    `, params);
    return rows;
  },
  get: async (id) => {
    const [rows] = await db.query(`SELECT * FROM adventure_locations WHERE id = ? LIMIT 1`, [id]);
    if (!rows.length) return null;
    const [hotspots] = await db.query(
      `SELECT * FROM adventure_location_hotspots WHERE location_id = ? ORDER BY created_at`,
      [id]
    );
    return { ...rows[0], hotspots };
  },
  create: async (d) => {
    const id = d.id || uuid();
    await db.query(`
      INSERT INTO adventure_locations
        (id, code, title_ar, title_en, title_ku, description_ar, description_en,
         background_url, thumbnail_url, fact_text_ar, fact_text_en,
         unlock_order, unlock_requirement_json, reward_xp, reward_gems, status,
         grade_id, subject_id, term_id, accent_color, cover_url, book_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      id, d.code, d.title_ar || d.code, d.title_en, d.title_ku,
      d.description_ar, d.description_en,
      d.background_url, d.thumbnail_url, d.fact_text_ar, d.fact_text_en,
      d.unlock_order ?? 0,
      d.unlock_requirement_json ? JSON.stringify(d.unlock_requirement_json) : null,
      d.reward_xp ?? 0, d.reward_gems ?? 0,
      d.status || 'draft',
      d.grade_id   || null,
      d.subject_id || null,
      d.term_id    || null,
      d.accent_color || null,
      d.cover_url    || null,
      d.book_order ?? 0,
    ]);
    return Locations.get(id);
  },
  update: async (id, d) => {
    const cols = await pickColumns('adventure_locations', d, ['hotspots']);
    if (!cols.length) return Locations.get(id);
    const sets = setClause(cols);
    const vals = cols.map(c =>
      c === 'unlock_requirement_json' && d[c] != null ? JSON.stringify(d[c]) : d[c]
    );
    await db.query(`UPDATE adventure_locations SET ${sets} WHERE id = ?`, [...vals, id]);
    return Locations.get(id);
  },
  remove: async (id) => {
    const [r] = await db.query(`DELETE FROM adventure_locations WHERE id = ?`, [id]);
    return r.affectedRows > 0;
  },
  addHotspot: async (locationId, d) => {
    const id = d.id || uuid();
    await db.query(`
      INSERT INTO adventure_location_hotspots
        (id, location_id, title_ar, title_en, description_ar,
         x_ratio, y_ratio, icon_url, action_type, action_payload_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      id, locationId, d.title_ar, d.title_en, d.description_ar,
      d.x_ratio, d.y_ratio, d.icon_url,
      d.action_type || 'fact',
      d.action_payload_json ? JSON.stringify(d.action_payload_json) : null,
    ]);
    return { id, ...d };
  },
  removeHotspot: async (hotspotId) => {
    const [r] = await db.query(`DELETE FROM adventure_location_hotspots WHERE id = ?`, [hotspotId]);
    return r.affectedRows > 0;
  },
};

// ─────────────────────────────────────────────────────────────
//  AVATARS
// ─────────────────────────────────────────────────────────────
const Avatars = {
  listBases: async () => {
    const [rows] = await db.query(`SELECT * FROM avatar_bases ORDER BY created_at`);
    return rows;
  },
  listCosmetics: async () => {
    const [rows] = await db.query(`SELECT * FROM avatar_cosmetics ORDER BY layer_type, created_at`);
    return rows;
  },
  getUserAvatar: async (userId) => {
    const [rows] = await db.query(`
      SELECT ua.*, ab.code AS base_code, ab.sprite_url AS base_sprite, ab.animations_json AS base_animations
      FROM user_avatars ua
      JOIN avatar_bases ab ON ab.id = ua.base_id
      WHERE ua.user_id = ? LIMIT 1
    `, [userId]);
    return rows[0] || null;
  },
  selectBase: async (userId, baseId) => {
    await db.query(`
      INSERT INTO user_avatars (user_id, base_id, owned_cosmetic_ids)
      VALUES (?, ?, JSON_ARRAY())
      ON DUPLICATE KEY UPDATE base_id = VALUES(base_id)
    `, [userId, baseId]);
    return Avatars.getUserAvatar(userId);
  },
  equip: async (userId, { hairId, topId, bottomId, accessoryId, itemId }) => {
    await db.query(`
      UPDATE user_avatars
      SET equipped_hair_id = ?, equipped_top_id = ?, equipped_bottom_id = ?,
          equipped_accessory_id = ?, equipped_item_id = ?
      WHERE user_id = ?
    `, [hairId || null, topId || null, bottomId || null, accessoryId || null, itemId || null, userId]);
    return Avatars.getUserAvatar(userId);
  },

  buyCosmetic: async (userId, cosmeticId) => {
    // Load cosmetic
    const [cosRows] = await db.query(
      `SELECT * FROM avatar_cosmetics WHERE id = ? LIMIT 1`, [cosmeticId]
    );
    if (!cosRows.length) throw new Error('Cosmetic not found');
    const cos = cosRows[0];

    // Load user avatar
    const av = await Avatars.getUserAvatar(userId);
    if (!av) throw new Error('User has no avatar — pick a base first');

    // Owned?
    let owned = [];
    try { owned = typeof av.owned_cosmetic_ids === 'string'
            ? JSON.parse(av.owned_cosmetic_ids) : (av.owned_cosmetic_ids || []); }
    catch { owned = []; }

    if (owned.includes(cosmeticId)) {
      return { ok: true, already_owned: true, gems_spent: 0, avatar: av };
    }

    // ── Price: XP or gems ──────────────────────────────────────────
    // Cosmetics priced in XP are THE sink for gate XP (see
    // gateRewardService.js — winning gates is the only way to mint it).
    // Items still priced in gems keep working so nobody's existing balance
    // is stranded. An item that sets both is treated as XP-priced.
    const xpPrice  = Number(cos.unlock_xp || 0);
    const gemPrice = Number(cos.unlock_price_gems || 0);

    let xpSpent = 0;
    let gemsSpent = 0;

    if (xpPrice > 0) {
      await Economy.spendXP(userId, xpPrice, 'adventure.cosmetic.purchase', {
        source: 'adventure.avatar', ref_id: cosmeticId, code: cos.code,
      });
      xpSpent = xpPrice;
    } else if (gemPrice > 0) {
      await Economy.spendGems(userId, gemPrice, 'adventure.cosmetic.purchase', {
        source: 'adventure.avatar', ref_id: cosmeticId, code: cos.code,
      });
      gemsSpent = gemPrice;
    }

    // Add to owned
    owned.push(cosmeticId);
    await db.query(
      `UPDATE user_avatars SET owned_cosmetic_ids = ? WHERE user_id = ?`,
      [JSON.stringify(owned), userId]
    );



    return {
      ok: true,
      currency: xpSpent > 0 ? 'xp' : 'gems',
      xp_spent: xpSpent,
      gems_spent: gemsSpent,
      avatar: await Avatars.getUserAvatar(userId),
    };
  },

  // ═══ ADMIN — full list (including unpublished) ═══
  listBasesAdmin: async () => {
    const [rows] = await db.query(`SELECT * FROM avatar_bases ORDER BY sort_order ASC, created_at ASC`);
    return rows;
  },
  listCosmeticsAdmin: async () => {
    const [rows] = await db.query(`SELECT * FROM avatar_cosmetics ORDER BY layer_type ASC, sort_order ASC, created_at ASC`);
    return rows;
  },
  getBaseAdmin: async (id) => {
    const [[row]] = await db.query('SELECT * FROM avatar_bases WHERE id = ? LIMIT 1', [id]);
    return row || null;
  },
  getCosmeticAdmin: async (id) => {
    const [[row]] = await db.query('SELECT * FROM avatar_cosmetics WHERE id = ? LIMIT 1', [id]);
    return row || null;
  },

  // ═══ BASES CRUD ═══
  createBase: async (d) => {
    const id = d.id || uuid();
    await db.query(`
      INSERT INTO avatar_bases
        (id, code, title_ar, title_en, sprite_url, preview_url,
         frame_count, animations_json, is_free, is_published, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      id, d.code, d.title_ar || d.code, d.title_en || null,
      d.sprite_url || '', d.preview_url || null,
      d.frame_count ?? 4,
      d.animations_json ? JSON.stringify(d.animations_json) : null,
      d.is_free !== false ? 1 : 0,
      d.is_published !== false ? 1 : 0,
      d.sort_order ?? 0,
    ]);
    return Avatars.getBaseAdmin(id);
  },
  updateBase: async (id, d) => {
    const allowed = ['code','title_ar','title_en','sprite_url','preview_url',
                     'frame_count','animations_json','is_free','is_published','sort_order'];
    const cols = Object.keys(d).filter(k => allowed.includes(k));
    if (!cols.length) return Avatars.getBaseAdmin(id);
    const sets = cols.map(c => `${c} = ?`).join(', ');
    const vals = cols.map(c => c === 'animations_json' && d[c] != null ? JSON.stringify(d[c]) : d[c]);
    await db.query(`UPDATE avatar_bases SET ${sets} WHERE id = ?`, [...vals, id]);
    return Avatars.getBaseAdmin(id);
  },
  deleteBase: async (id) => {
    const [r] = await db.query('DELETE FROM avatar_bases WHERE id = ?', [id]);
    return r.affectedRows > 0;
  },
  togglePublishBase: async (id) => {
    await db.query('UPDATE avatar_bases SET is_published = NOT is_published WHERE id = ?', [id]);
    return Avatars.getBaseAdmin(id);
  },
  reorderBases: async (order) => {
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      for (const item of order) {
        await conn.query('UPDATE avatar_bases SET sort_order = ? WHERE id = ?', [item.sort_order, item.id]);
      }
      await conn.commit();
      return { ok: true, count: order.length };
    } catch (e) { await conn.rollback(); throw e; }
    finally { conn.release(); }
  },

  // ═══ COSMETICS CRUD ═══
  createCosmetic: async (d) => {
    const id = d.id || uuid();
    await db.query(`
      INSERT INTO avatar_cosmetics
        (id, code, layer_type, title_ar, title_en, sprite_url, preview_url,
         unlock_price_gems, unlock_xp, is_default, is_published, sort_order,
         season_from, season_to, description_ar, description_en)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      id, d.code, d.layer_type, d.title_ar || d.code, d.title_en || null,
      d.sprite_url || '', d.preview_url || null,
      d.unlock_price_gems ?? 0, d.unlock_xp ?? 0,
      d.is_default ? 1 : 0,
      d.is_published !== false ? 1 : 0,
      d.sort_order ?? 0,
      d.season_from || null, d.season_to || null,
      d.description_ar || null, d.description_en || null,
    ]);
    return Avatars.getCosmeticAdmin(id);
  },
  updateCosmetic: async (id, d) => {
    const allowed = ['code','layer_type','title_ar','title_en','sprite_url','preview_url',
                     'unlock_price_gems','unlock_xp','is_default','is_published','sort_order',
                     'season_from','season_to','description_ar','description_en'];
    const cols = Object.keys(d).filter(k => allowed.includes(k));
    if (!cols.length) return Avatars.getCosmeticAdmin(id);
    const sets = cols.map(c => `${c} = ?`).join(', ');
    const vals = cols.map(c => d[c]);
    await db.query(`UPDATE avatar_cosmetics SET ${sets} WHERE id = ?`, [...vals, id]);
    return Avatars.getCosmeticAdmin(id);
  },
  deleteCosmetic: async (id) => {
    const [r] = await db.query('DELETE FROM avatar_cosmetics WHERE id = ?', [id]);
    return r.affectedRows > 0;
  },
  togglePublishCosmetic: async (id) => {
    await db.query('UPDATE avatar_cosmetics SET is_published = NOT is_published WHERE id = ?', [id]);
    return Avatars.getCosmeticAdmin(id);
  },
  reorderCosmetics: async (order) => {
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      for (const item of order) {
        await conn.query('UPDATE avatar_cosmetics SET sort_order = ? WHERE id = ?', [item.sort_order, item.id]);
      }
      await conn.commit();
      return { ok: true, count: order.length };
    } catch (e) { await conn.rollback(); throw e; }
    finally { conn.release(); }
  },
};

// ─────────────────────────────────────────────────────────────
//  PROGRESS
// ─────────────────────────────────────────────────────────────
const Progress = {
  getOrCreate: async (userId) => {
    const [rows] = await db.query(`SELECT * FROM adventure_progress WHERE user_id = ? LIMIT 1`, [userId]);
    if (rows.length) return rows[0];

    // First-ever fetch — start at first location
    const [first] = await db.query(
      `SELECT id FROM adventure_locations WHERE status = 'published' ORDER BY unlock_order ASC LIMIT 1`
    );
    const firstId = first[0]?.id || null;
    await db.query(`
      INSERT INTO adventure_progress (user_id, current_location_id, steps_within_segment, unlocked_location_ids)
      VALUES (?, ?, 0, ?)
    `, [userId, firstId, JSON.stringify(firstId ? [firstId] : [])]);

    if (firstId) {
      await db.query(`
        INSERT INTO adventure_unlocks (id, user_id, location_id)
        VALUES (?, ?, ?)
        ON DUPLICATE KEY UPDATE unlocked_at = unlocked_at
      `, [uuid(), userId, firstId]);
    }

    const [created] = await db.query(`SELECT * FROM adventure_progress WHERE user_id = ? LIMIT 1`, [userId]);
    return created[0];
  },

  advance: async (userId, lessonId = null, score = null) => {
    const p = await Progress.getOrCreate(userId);

    // ── GATE WIN → school_lesson_completions ──────────────────────────
    // This table IS the gate state. Nothing about unlocking is stored
    // anywhere else, so this upsert is the whole write path for a gate win.
    // score and passed are derived from the SUBMITTED score, never assumed.
    let gateResult = null;
    if (lessonId) {
      try {
        const { PASS_THRESHOLD } = require('./gateService');
        const { xpForGateResult } = require('./gateRewardService');

        // Clamp the submitted score into 0..1. A missing/garbage score is
        // treated as 0 — a gate win must be earned, never defaulted into.
        const raw = Number(score);
        const s = Number.isFinite(raw) ? Math.min(1, Math.max(0, raw)) : 0;
        const passed = s >= PASS_THRESHOLD ? 1 : 0;

        // Was this gate already cleared? Decides first-pass vs replay XP.
        const [[prev]] = await db.query(
          'SELECT passed, score FROM school_lesson_completions WHERE user_id = ? AND lesson_id = ? LIMIT 1',
          [userId, lessonId]
        );
        const alreadyPassed = !!(prev && prev.passed);

        const xpAward = xpForGateResult({ score: s, passed: !!passed, alreadyPassed });

        const crypto = require('crypto');
        const cid = crypto.randomUUID();
        await db.query(
          `INSERT INTO school_lesson_completions
             (id, user_id, lesson_id, completed_at, updated_at, score, passed,
              xp_earned, gems_earned, interactive_blocks_total, interactive_blocks_correct)
           VALUES (?, ?, ?, NOW(), NOW(), ?, ?, ?, 0, 0, 0)
           ON DUPLICATE KEY UPDATE
             score        = GREATEST(score, VALUES(score)),
             passed       = GREATEST(passed, VALUES(passed)),
             xp_earned    = xp_earned + VALUES(xp_earned),
             completed_at = COALESCE(completed_at, NOW()),
             updated_at   = NOW()`,
          [cid, userId, lessonId, s, passed, xpAward]
        );

        // XP is minted here and only here for a gate. It buys avatar bases
        // and cosmetics — it can never skip a gate. See gateRewardService.js.
        if (xpAward > 0) await grantReward(userId, xpAward, 0);

        gateResult = {
          lesson_id: lessonId,
          score: s,
          passed: !!passed,
          first_pass: !!passed && !alreadyPassed,
          replay: alreadyPassed,
          xp_awarded: xpAward,
          pass_threshold: PASS_THRESHOLD,
        };
      } catch (e) {
        console.error('advance: gate completion write failed:', e.message);
        throw e;   // the caller must know the gate was NOT recorded
      }
    }
    const newSteps = (p.steps_within_segment || 0) + 1;

    // Check if next location should unlock (every 3 steps)
    let unlockedIds = p.unlocked_location_ids;
    try { unlockedIds = typeof unlockedIds === 'string' ? JSON.parse(unlockedIds) : (unlockedIds || []); }
    catch { unlockedIds = []; }

    let currentId = p.current_location_id;
    let reward = null;

    if (newSteps >= 3) {
      // Try to unlock next location
      const [next] = await db.query(`
        SELECT id, reward_xp, reward_gems FROM adventure_locations
        WHERE status = 'published' AND unlock_order > COALESCE(
          (SELECT unlock_order FROM adventure_locations WHERE id = ?), 0
        )
        ORDER BY unlock_order ASC LIMIT 1
      `, [currentId]);

      if (next.length && !unlockedIds.includes(next[0].id)) {
        const nextId = next[0].id;
        unlockedIds.push(nextId);
        currentId = nextId;
        reward = { xp: next[0].reward_xp || 0, gems: next[0].reward_gems || 0 };

        await db.query(`
          INSERT INTO adventure_unlocks (id, user_id, location_id)
          VALUES (?, ?, ?)
          ON DUPLICATE KEY UPDATE unlocked_at = NOW()
        `, [uuid(), userId, nextId]);
      }
    }

    await db.query(`
      UPDATE adventure_progress
      SET current_location_id = ?, steps_within_segment = ?, unlocked_location_ids = ?,
          last_advanced_at = NOW()
      WHERE user_id = ?
    `, [currentId, newSteps >= 3 ? 0 : newSteps, JSON.stringify(unlockedIds), userId]);

    return { current_location_id: currentId, steps_within_segment: newSteps >= 3 ? 0 : newSteps,
             unlocked: unlockedIds, reward, just_unlocked: !!reward,
             gate: gateResult };
  },

  passport: async (userId) => {
    const p = await Progress.getOrCreate(userId);
    let unlocked = [];
    try { unlocked = typeof p.unlocked_location_ids === 'string'
              ? JSON.parse(p.unlocked_location_ids) : (p.unlocked_location_ids || []); }
    catch { unlocked = []; }

    const [locs] = await db.query(`
      SELECT id, code, title_ar, title_en, thumbnail_url, unlock_order, fact_text_ar, fact_text_en
      FROM adventure_locations WHERE status = 'published' ORDER BY unlock_order
    `);

    return locs.map(l => ({
      ...l,
      unlocked: unlocked.includes(l.id),
    }));
  },
};

// ─────────────────────────────────────────────────────────────
//  Reward granting — writes to shared learning_progress table
//  so XP/gems are the SAME currency as the language app.
// ─────────────────────────────────────────────────────────────
async function grantReward(userId, xp = 0, gems = 0, opts = {}) {
  const reason = opts.reason || 'adventure.reward';
  const source = opts.source || 'adventure';
  const ref_id = opts.ref_id || null;
  if (xp > 0) {
    await Economy.awardXP(userId, xp, reason, { source, ref_id });
  }
  if (gems > 0) {
    await Economy.awardGems(userId, gems, reason, { source, ref_id });
  }
}

// ─────────────────────────────────────────────────────────────
//  finishSession — called by school lesson finish OR any track
//  Returns: { advanced, current_location, just_unlocked, reward,
//             xp_granted, gems_granted }
// ─────────────────────────────────────────────────────────────
async function finishSession(userId, opts = {}) {
  const { xp = 0, gems = 0, source = 'unknown', lessonId = null } = opts;

  // 1. Grant base XP/gems from the completed activity
  if (xp || gems) await grantReward(userId, xp, gems, { reason: 'adventure.finish', source, ref_id: lessonId });

  // 2. Advance one step
  const result = await Progress.advance(userId, lessonId);

  // 3. If a location was unlocked, grant its reward too
  let locationReward = { xp: 0, gems: 0 };
  if (result.just_unlocked && result.reward) {
    locationReward = result.reward;
    await grantReward(userId, locationReward.xp || 0, locationReward.gems || 0, { reason: 'adventure.location.unlock', source: 'adventure', ref_id: result.current_location_id || null });
  }

  // 4. Log for analytics (best-effort)
  try {
    await db.query(`
      INSERT INTO activity_logs (user_id, action, details, created_at)
      VALUES (?, 'adventure.finish', ?, NOW())
    `, [userId, JSON.stringify({ source, lesson_id: lessonId, xp, gems, advanced: result })]);
  } catch {}

  // 5. Auto-claim any newly completed quests
  let questsClaimed = [];
  try {
    questsClaimed = await questSvc.autoClaimAll(userId);
  } catch (e) {
    console.error('[adventure] auto-claim failed:', e.message);
  }

  // Sum up quest rewards so the client can show them
  const questXp = questsClaimed.reduce((a, q) => a + (q.reward_xp || 0), 0);
  const questGems = questsClaimed.reduce((a, q) => a + (q.reward_gems || 0), 0);

  return {
    advanced: true,
    current_location_id: result.current_location_id,
    steps_within_segment: result.steps_within_segment,
    unlocked: result.unlocked,
    just_unlocked: result.just_unlocked,
    location_reward: locationReward,
    xp_granted: (xp || 0) + (locationReward.xp || 0) + questXp,
    gems_granted: (gems || 0) + (locationReward.gems || 0) + questGems,
    quests_claimed: questsClaimed,
  };
}

module.exports = { Locations, Avatars, Progress, finishSession, grantReward, quests: questSvc };
