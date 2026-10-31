const Widget = require('../models/Widget');
const WidgetSubmission = require('../models/WidgetSubmission');
const UserWidgetInstall = require('../models/UserWidgetInstall');
const ActivityLog = require('../models/ActivityLog');

class WidgetService {
  static async getApprovedWidgets() {
    return await Widget.findApproved();
  }

  static async getWidgetById(widgetId) {
    return await Widget.findById(widgetId);
  }

  static async submitWidget(widgetData, userId) {
    const submissionId = await WidgetSubmission.create({
      ...widgetData,
      submitted_by: userId
    });
    await ActivityLog.log(userId, 'SUBMIT_WIDGET', { widget_id: widgetData.widget_id });
    return submissionId;
  }

  static async approveSubmission(submissionId, adminUserId) {
    const submission = await WidgetSubmission.findById(submissionId);
    if (!submission) throw new Error('Submission not found');
    
    // Create the widget
    const widgetId = await Widget.create({
      widget_id: submission.widget_id,
      name: submission.name,
      category: submission.category,
      description: submission.description,
      author: submission.author,
      version: '1.0.0',
      icon: '📦',
      bundle_url: submission.bundle_url,
      config_schema: submission.config_schema,
      status: 'approved'
    });
    
    await WidgetSubmission.updateStatus(submissionId, 'approved');
    await ActivityLog.log(adminUserId, 'APPROVE_WIDGET', { widget_id: submission.widget_id });
    return widgetId;
  }

  static async rejectSubmission(submissionId, adminUserId) {
    await WidgetSubmission.updateStatus(submissionId, 'rejected');
    await ActivityLog.log(adminUserId, 'REJECT_WIDGET', { submission_id: submissionId });
  }

  static async installWidget(userId, widgetId) {
    await UserWidgetInstall.create(userId, widgetId);
    await Widget.incrementInstallCount(widgetId);
    await ActivityLog.log(userId, 'INSTALL_WIDGET', { widget_id: widgetId });
  }

  static async uninstallWidget(userId, widgetId) {
    await UserWidgetInstall.remove(userId, widgetId);
    await ActivityLog.log(userId, 'UNINSTALL_WIDGET', { widget_id: widgetId });
  }

  static async getUserInstalledWidgets(userId) {
    return await UserWidgetInstall.findByUser(userId);
  }
}

module.exports = WidgetService;
