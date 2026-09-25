const express = require('express');
const router = express.Router();
const auth = require('../../middleware/auth');
const admin = require('../../middleware/admin');
const svc = require('../../services/adventure/adventureService');

router.use(auth, admin);
const wrap = (fn) => (req, res) => fn(req, res).catch(e => {
  console.error('[adventure/admin]', e.message);
  res.status(400).json({ error: e.message });
});

// Locations CRUD
router.get('/locations', wrap(async (req, res) => res.json(await svc.Locations.list(false))));
router.get('/locations/:id', wrap(async (req, res) => {
  const l = await svc.Locations.get(req.params.id);
  if (!l) return res.status(404).json({ error: 'not found' });
  res.json(l);
}));
router.post('/locations', wrap(async (req, res) => res.status(201).json(await svc.Locations.create(req.body))));
router.put('/locations/:id', wrap(async (req, res) => res.json(await svc.Locations.update(req.params.id, req.body))));
router.delete('/locations/:id', wrap(async (req, res) => {
  const ok = await svc.Locations.remove(req.params.id);
  res.status(ok ? 200 : 404).json({ ok });
}));

// Hotspots
router.post('/locations/:id/hotspots', wrap(async (req, res) =>
  res.status(201).json(await svc.Locations.addHotspot(req.params.id, req.body))));
router.delete('/hotspots/:id', wrap(async (req, res) => {
  const ok = await svc.Locations.removeHotspot(req.params.id);
  res.status(ok ? 200 : 404).json({ ok });
}));

// Avatars (read-only for now — extend later for full CRUD)
// ── Bases CRUD ──
router.get('/avatar-bases',        wrap(async (req, res) => res.json(await svc.Avatars.listBasesAdmin())));
router.get('/avatar-bases/:id',    wrap(async (req, res) => {
  const r = await svc.Avatars.getBaseAdmin(req.params.id);
  if (!r) return res.status(404).json({ error: 'not found' });
  res.json(r);
}));
router.post('/avatar-bases',       wrap(async (req, res) => res.status(201).json(await svc.Avatars.createBase(req.body))));
router.put('/avatar-bases/:id',    wrap(async (req, res) => res.json(await svc.Avatars.updateBase(req.params.id, req.body))));
router.delete('/avatar-bases/:id', wrap(async (req, res) => {
  const ok = await svc.Avatars.deleteBase(req.params.id);
  res.status(ok ? 200 : 404).json({ ok });
}));
router.post('/avatar-bases/:id/toggle-publish', wrap(async (req, res) =>
  res.json(await svc.Avatars.togglePublishBase(req.params.id))));
router.post('/avatar-bases/reorder', wrap(async (req, res) =>
  res.json(await svc.Avatars.reorderBases(req.body.order || []))));

// ── Cosmetics CRUD ──
router.get('/avatar-cosmetics',        wrap(async (req, res) => res.json(await svc.Avatars.listCosmeticsAdmin())));
router.get('/avatar-cosmetics/:id',    wrap(async (req, res) => {
  const r = await svc.Avatars.getCosmeticAdmin(req.params.id);
  if (!r) return res.status(404).json({ error: 'not found' });
  res.json(r);
}));
router.post('/avatar-cosmetics',       wrap(async (req, res) => res.status(201).json(await svc.Avatars.createCosmetic(req.body))));
router.put('/avatar-cosmetics/:id',    wrap(async (req, res) => res.json(await svc.Avatars.updateCosmetic(req.params.id, req.body))));
router.delete('/avatar-cosmetics/:id', wrap(async (req, res) => {
  const ok = await svc.Avatars.deleteCosmetic(req.params.id);
  res.status(ok ? 200 : 404).json({ ok });
}));
router.post('/avatar-cosmetics/:id/toggle-publish', wrap(async (req, res) =>
  res.json(await svc.Avatars.togglePublishCosmetic(req.params.id))));
router.post('/avatar-cosmetics/reorder', wrap(async (req, res) =>
  res.json(await svc.Avatars.reorderCosmetics(req.body.order || []))));


// ── Quests CRUD ──
const questSvc = require('../../services/adventure/questAdminService');

router.get('/quests', wrap(async (req, res) => res.json(await questSvc.Quests.list())));
router.get('/quests/:id', wrap(async (req, res) => {
  const q = await questSvc.Quests.get(req.params.id);
  if (!q) return res.status(404).json({ error: 'not found' });
  res.json(q);
}));
router.post('/quests', wrap(async (req, res) =>
  res.status(201).json(await questSvc.Quests.create(req.body))));
router.put('/quests/:id', wrap(async (req, res) =>
  res.json(await questSvc.Quests.update(req.params.id, req.body))));
router.delete('/quests/:id', wrap(async (req, res) => {
  const ok = await questSvc.Quests.remove(req.params.id);
  res.status(ok ? 200 : 404).json({ ok });
}));

// ── Analytics ──
const analytics = require('../../services/adventure/analyticsService');

router.get('/analytics/overview', wrap(async (req, res) => res.json(await analytics.getOverview())));
router.get('/analytics/funnel', wrap(async (req, res) => res.json(await analytics.getFunnel())));
router.get('/analytics/locations', wrap(async (req, res) => res.json(await analytics.getLocationFunnel())));
router.get('/analytics/quests', wrap(async (req, res) => res.json(await analytics.getQuestStats())));
router.get('/analytics/gems', wrap(async (req, res) => res.json(await analytics.getGemEconomy())));
router.get('/analytics/daily', wrap(async (req, res) => {
  const days = Math.min(parseInt(req.query.days) || 30, 90);
  res.json(await analytics.getDailyActivity(days));
}));
router.get('/analytics/top-players', wrap(async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 20, 100);
  res.json(await analytics.getTopPlayers(limit));
}));

module.exports = router;
