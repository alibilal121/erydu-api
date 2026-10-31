const express = require('express');
const router = express.Router();
const submissionController = require('../controllers/submissionController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

// Submit a new widget (authenticated)
router.post('/', auth, submissionController.submitWidget);

// Admin only: manage submissions
router.get('/pending', auth, admin, submissionController.getPendingSubmissions);
router.put('/:id/approve', auth, admin, submissionController.approveSubmission);
router.put('/:id/reject', auth, admin, submissionController.rejectSubmission);

module.exports = router;
