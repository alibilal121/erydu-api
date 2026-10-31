// routes/rewardsRoutes.js
// Public read-only view of the unified reward rules.
// User apps (Flutter, web) fetch this once at boot and cache.
const express = require('express');
const router = express.Router();
const RewardsConfig = require('../services/economy/rewardsConfig');

// GET /api/rewards/config — public, cached
router.get('/config', async (req, res) => {
  try {
    const all = await RewardsConfig.all();
    // Return only the essential fields to keep the payload small
    const slim = {};
    for (const [k, v] of Object.entries(all)) {
      if (v.active) slim[k] = v.xp;
    }
    res.set('Cache-Control', 'public, max-age=60');
    res.json(slim);
  } catch (e) {
    console.error('[rewards/config]', e);
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
