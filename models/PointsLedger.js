const db = require('../config/database');

// points_ledger is shared: the economy writes typed rows (type/currency =
// xp, gems, ...) and the daily Daybook points are the rows with type NULL.
// Every query here stays on the type-NULL rows so a sync never rewrites
// XP or gem history.
class PointsLedger {
  static async upsert(userId, date, points, details = {}) {
    const [existing] = await db.query(
      'SELECT id FROM points_ledger WHERE user_id = ? AND date = ? AND type IS NULL LIMIT 1',
      [userId, date]
    );
    if (existing.length > 0) {
      await db.query(
        'UPDATE points_ledger SET points = ?, details = ? WHERE id = ?',
        [points, JSON.stringify(details), existing[0].id]
      );
    } else {
      await db.query(
        'INSERT INTO points_ledger (user_id, date, points, details) VALUES (?, ?, ?, ?)',
        [userId, date, points, JSON.stringify(details)]
      );
    }
  }

  static async findByUser(userId, startDate, endDate) {
    let query = 'SELECT * FROM points_ledger WHERE user_id = ? AND type IS NULL';
    const params = [userId];
    if (startDate && endDate) {
      query += ' AND date BETWEEN ? AND ? ORDER BY date ASC';
      params.push(startDate, endDate);
    } else {
      query += ' ORDER BY date DESC LIMIT 30';
    }
    const [rows] = await db.query(query, params);
    return rows;
  }

  static async getTotalPoints(userId) {
    const [rows] = await db.query('SELECT SUM(points) as total FROM points_ledger WHERE user_id = ? AND type IS NULL', [userId]);
    return rows[0]?.total || 0;
  }
}

module.exports = PointsLedger;
