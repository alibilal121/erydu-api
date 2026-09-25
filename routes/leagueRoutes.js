const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const LeagueService = require('../services/leagueService');

router.use(auth);

// Get my league + standings
router.get('/league', async (req, res) => {
  try {
    const data = await LeagueService.getStandings(req.user.userId);
    res.json(data);
  } catch (e) {
    console.error('league:', e);
    res.status(500).json({ error: e.message });
  }
});

// Get my league history
router.get('/league/history', async (req, res) => {
  try {
    const rows = await LeagueService.getHistory(req.user.userId);
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
