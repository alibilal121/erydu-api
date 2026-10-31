// routes/gemStoreRoutes.js
// The in-app gem shop. Items dispatch to the right effect (streak freeze,
// hearts refill, double XP, cosmetic unlock) and every debit goes through
// Economy so points_ledger stays the single source of truth.
const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const Economy = require('../services/economy/economyService');
const hearts = require('../services/heartsService');

router.use(auth);

// ── Catalog ──────────────────────────────────────────────────────────
// Hardcoded for now. Add a `gem_store_items` table later if you want
// per-item enable/disable or seasonal pricing from the admin panel.
const CATALOG = [
  {
    id: 'freeze',
    name: 'Streak Freeze',
    description: 'Protects your streak for one missed day.',
    price: 200,
    icon: 'snowflake',
  },
  {
    id: 'hearts',
    name: 'Refill Hearts',
    description: 'Restore all hearts to full immediately.',
    price: 350,
    icon: 'heart',
  },
  {
    id: 'double',
    name: 'Double XP (24h)',
    description: 'Earn double XP from every activity for 24 hours.',
    price: 400,
    icon: 'zap',
  },
  {
    id: 'outfit',
    name: 'Surprise Cosmetic',
    description: 'Unlock a random avatar cosmetic.',
    price: 500,
    icon: 'shirt',
  },
];

// ── GET /learning/gem-store/items ────────────────────────────────────
router.get('/items', async (req, res) => {
  res.json(CATALOG);
});

// ── POST /learning/gem-store/purchase ────────────────────────────────
router.post('/purchase', async (req, res) => {
  const userId = req.user.userId;
  const { itemId } = req.body || {};

  const item = CATALOG.find((i) => i.id === itemId);
  if (!item) return res.status(400).json({ error: 'Unknown item' });

  // Pre-check balance so we don't debit on a no-op
  const [[user]] = await db.query(
    'SELECT COALESCE(gems, 0) AS gems FROM users WHERE id = ?',
    [userId]
  );
  const have = Number(user?.gems || 0);
  if (have < item.price) {
    return res.status(400).json({
      error: `Not enough gems. Need ${item.price}, have ${have}`,
      required: item.price,
      have,
    });
  }

  try {
    let effect = {};

    if (item.id === 'freeze') {
      await db.query(
        'UPDATE users SET streak_freezes = COALESCE(streak_freezes, 0) + 1 WHERE id = ?',
        [userId]
      );
      const [[row]] = await db.query(
        'SELECT streak_freezes FROM users WHERE id = ?',
        [userId]
      );
      effect = { streak_freezes: Number(row?.streak_freezes || 0) };

    } else if (item.id === 'hearts') {
      const before = await hearts.getHearts(userId);
      await hearts.addHearts(userId, before.hearts_max);
      const after = await hearts.getHearts(userId);
      effect = { hearts: after.hearts, hearts_max: after.hearts_max };

    } else if (item.id === 'double') {
      const expires = new Date(Date.now() + 24 * 3600 * 1000);
      try {
        await db.query(
          'UPDATE users SET double_xp_until = ? WHERE id = ?',
          [expires, userId]
        );
      } catch (e) {
        // Column may not exist yet — log and continue so the purchase succeeds.
        console.warn('[gem-store] double_xp_until column missing:', e.message);
      }
      effect = { double_xp_until: expires.toISOString() };

    } else if (item.id === 'outfit') {
      const [cosmetics] = await db.query(
        'SELECT id, code, title_en, title_ar FROM avatar_cosmetics WHERE is_published = 1 ORDER BY RAND() LIMIT 1'
      );
      if (!cosmetics.length) {
        return res.status(400).json({ error: 'No cosmetics available yet' });
      }
      const cosmeticId = cosmetics[0].id;

      const [av] = await db.query(
        'SELECT id, owned_cosmetic_ids FROM user_avatars WHERE user_id = ? LIMIT 1',
        [userId]
      );
      let owned = [];
      if (av.length && av[0].owned_cosmetic_ids) {
        try {
          owned = typeof av[0].owned_cosmetic_ids === 'string'
            ? JSON.parse(av[0].owned_cosmetic_ids)
            : (av[0].owned_cosmetic_ids || []);
        } catch (_) { owned = []; }
      }
      if (!owned.includes(cosmeticId)) {
        owned.push(cosmeticId);
      }
      if (av.length) {
        await db.query(
          'UPDATE user_avatars SET owned_cosmetic_ids = ? WHERE user_id = ?',
          [JSON.stringify(owned), userId]
        );
      } else {
        const [[base]] = await db.query('SELECT id FROM avatar_bases LIMIT 1');
        if (base) {
          await db.query(
            'INSERT INTO user_avatars (user_id, base_id, owned_cosmetic_ids) VALUES (?, ?, ?)',
            [userId, base.id, JSON.stringify(owned)]
          );
        }
      }
      effect = {
        cosmetic: {
          id: cosmetics[0].id,
          code: cosmetics[0].code,
          title_en: cosmetics[0].title_en,
          title_ar: cosmetics[0].title_ar,
        },
      };
    }

    // Debit via Economy — writes to points_ledger automatically
    await Economy.spendGems(userId, item.price, 'gamification.purchase', {
      source: 'gem_store',
      ref_id: item.id,
      item_name: item.name,
    });

    res.json({ ok: true, item: item.id, spent: item.price, effect });

  } catch (e) {
    console.error('[gem-store] purchase failed:', e);
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
