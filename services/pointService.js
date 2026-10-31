const PointsLedger = require('../models/PointsLedger');
const ActivityLog = require('../models/ActivityLog');

class PointService {
  static async syncPoints(userId, date, points, details) {
    await PointsLedger.upsert(userId, date, points, details);
    await ActivityLog.log(userId, 'SYNC_POINTS', { date, points });
  }

  static async getPoints(userId, startDate, endDate) {
    return await PointsLedger.findByUser(userId, startDate, endDate);
  }

  static async getTotalPoints(userId) {
    return await PointsLedger.getTotalPoints(userId);
  }
}

module.exports = PointService;
