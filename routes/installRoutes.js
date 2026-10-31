const express = require('express');
const router = express.Router();
const widgetController = require('../controllers/widgetController');
const auth = require('../middleware/auth');

// Already defined in widgetRoutes, but we can keep this for consistency
// This route is just a placeholder; we use widgetRoutes for install/uninstall
router.get('/', auth, widgetController.getUserInstalled);

module.exports = router;
