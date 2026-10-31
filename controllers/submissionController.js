const WidgetService = require('../services/widgetService');

exports.submitWidget = async (req, res, next) => {
  try {
    const submissionId = await WidgetService.submitWidget(req.body, req.user.userId);
    res.status(201).json({ message: 'Widget submitted for review', id: submissionId });
  } catch (err) {
    next(err);
  }
};

// Admin endpoints
exports.getPendingSubmissions = async (req, res, next) => {
  try {
    const submissions = await WidgetService.getPendingSubmissions();
    res.json(submissions);
  } catch (err) {
    next(err);
  }
};

exports.approveSubmission = async (req, res, next) => {
  try {
    await WidgetService.approveSubmission(req.params.id, req.user.userId);
    res.json({ message: 'Submission approved' });
  } catch (err) {
    next(err);
  }
};

exports.rejectSubmission = async (req, res, next) => {
  try {
    await WidgetService.rejectSubmission(req.params.id, req.user.userId);
    res.json({ message: 'Submission rejected' });
  } catch (err) {
    next(err);
  }
};
