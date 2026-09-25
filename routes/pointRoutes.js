const express = require('express');
const router = express.Router();
const pointController = require('../controllers/pointController');
const auth = require('../middleware/auth');

router.post('/sync', auth, pointController.syncPoints);
router.get('/', auth, pointController.getPoints);
router.get('/total', auth, pointController.getTotalPoints);

module.exports = router;
