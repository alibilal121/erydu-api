const PointService = require('../services/pointService');

exports.syncPoints = async (req, res, next) => {
  try {
    const { date, points, details } = req.body;
    await PointService.syncPoints(req.user.userId, date, points, details);
    res.json({ message: 'Points synced' });
  } catch (err) {
    next(err);
  }
};

exports.getPoints = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const points = await PointService.getPoints(req.user.userId, startDate, endDate);
    res.json(points);
  } catch (err) {
    next(err);
  }
};

exports.getTotalPoints = async (req, res, next) => {
  try {
    const total = await PointService.getTotalPoints(req.user.userId);
    res.json({ total });
  } catch (err) {
    next(err);
  }
};
