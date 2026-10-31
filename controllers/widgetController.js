const WidgetService = require('../services/widgetService');

exports.getApprovedWidgets = async (req, res, next) => {
  try {
    const widgets = await WidgetService.getApprovedWidgets();
    res.json(widgets);
  } catch (err) {
    next(err);
  }
};

exports.getWidgetById = async (req, res, next) => {
  try {
    const widget = await WidgetService.getWidgetById(req.params.id);
    if (!widget) return res.status(404).json({ error: 'Widget not found' });
    res.json(widget);
  } catch (err) {
    next(err);
  }
};

exports.installWidget = async (req, res, next) => {
  try {
    await WidgetService.installWidget(req.user.userId, req.params.id);
    res.json({ message: 'Widget installed successfully' });
  } catch (err) {
    next(err);
  }
};

exports.uninstallWidget = async (req, res, next) => {
  try {
    await WidgetService.uninstallWidget(req.user.userId, req.params.id);
    res.json({ message: 'Widget uninstalled' });
  } catch (err) {
    next(err);
  }
};

exports.getUserInstalled = async (req, res, next) => {
  try {
    const widgets = await WidgetService.getUserInstalledWidgets(req.user.userId);
    res.json(widgets);
  } catch (err) {
    next(err);
  }
};
