const express = require('express');
const router = express.Router();
const widgetController = require('../controllers/widgetController');
const auth = require('../middleware/auth');

// Public routes
router.get('/', widgetController.getApprovedWidgets);
router.get('/:id', widgetController.getWidgetById);

// Protected routes (user must be logged in)
router.post('/:id/install', auth, widgetController.installWidget);
router.delete('/:id/uninstall', auth, widgetController.uninstallWidget);
router.get('/user/installed', auth, widgetController.getUserInstalled);

module.exports = router;
