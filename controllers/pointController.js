const PointService = require('../services/pointService');

const MAX_DAILY_POINTS = 10000;

exports.syncPoints = async (req, res, next) => {
  try {
    const { date, points, details } = req.body || {};
    // Daily points from the app: a whole number in a sane range, for the
    // current day only (the app sends its local date, which can be a day
    // either side of UTC), so old days can't be rewritten.
    const n = Number(points);
    if (!Number.isInteger(n) || n < 0 || n > MAX_DAILY_POINTS) {
      return res.status(400).json({ error: `points must be a whole number from 0 to ${MAX_DAILY_POINTS}` });
    }
    const day = String(date || '');
    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    if (![yesterday, today, tomorrow].includes(day)) {
      return res.status(400).json({ error: 'date must be the current day (YYYY-MM-DD)' });
    }
    await PointService.syncPoints(req.user.userId, day, n, details);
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
