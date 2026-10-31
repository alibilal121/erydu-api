const db = require('../config/database');

const LEAGUES = [
  'Bronze',
  'Silver',
  'Gold',
  'Sapphire',
  'Ruby',
  'Emerald',
  'Diamond',
];

const COHORT_SIZE = 30;
const PROMOTION_COUNT = 10;
const DEMOTION_COUNT = 5;

class LeagueService {
  static get allLeagues() {
    return LEAGUES;
  }

  static nextLeague(current) {
    const i = LEAGUES.indexOf(current);
    if (i < 0 || i === LEAGUES.length - 1) return current;
    return LEAGUES[i + 1];
  }

  static prevLeague(current) {
    const i = LEAGUES.indexOf(current);
    if (i <= 0) return LEAGUES[0];
    return LEAGUES[i - 1];
  }

  /** Returns Monday of the current week as YYYY-MM-DD */
  static currentWeekStart() {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Monday
    const monday = new Date(now.setDate(diff));
    return monday.toISOString().split('T')[0];
  }

  /** Ensure user has a league row (create if missing) */
  static async ensure(userId) {
    const weekStart = LeagueService.currentWeekStart();

    const [rows] = await db.query(
      'SELECT * FROM user_leagues WHERE user_id = ?',
      [userId]
    );

    if (rows.length === 0) {
      await db.query(
        `INSERT INTO user_leagues
         (user_id, league_name, weekly_xp, week_start)
         VALUES (?, 'Bronze', 0, ?)`,
        [userId, weekStart]
      );
      return (await db.query(
        'SELECT * FROM user_leagues WHERE user_id = ?',
        [userId]
      ))[0][0];
    }

    // If week has changed, reset weekly XP and roll over promotion
    const row = rows[0];
    if (row.week_start.toISOString?.().split('T')[0] !== weekStart) {
      await LeagueService.rollover(userId);
      return (await db.query(
        'SELECT * FROM user_leagues WHERE user_id = ?',
        [userId]
      ))[0][0];
    }

    return row;
  }

  /** Called when the week has ended: evaluate rank, promote/demote, reset XP */
  static async rollover(userId) {
    const [rows] = await db.query(
      'SELECT * FROM user_leagues WHERE user_id = ?',
      [userId]
    );
    if (rows.length === 0) return;
    const row = rows[0];

    const oldWeekStart = row.week_start.toISOString?.().split('T')[0] ||
      row.week_start;

    // Compute user's rank in their cohort for that week
    const cohortId = row.cohort_id;
    let rank = 1;
    if (cohortId) {
      const [cohort] = await db.query(
        `SELECT user_id FROM user_leagues
         WHERE cohort_id = ? AND week_start = ?
         ORDER BY weekly_xp DESC`,
        [cohortId, oldWeekStart]
      );
      rank = cohort.findIndex((r) => r.user_id === userId) + 1;
      if (rank === 0) rank = cohort.length + 1;
    }

    let newLeague = row.league_name;
    let promoted = false;
    let demoted = false;

    if (rank > 0 && rank <= PROMOTION_COUNT) {
      newLeague = LeagueService.nextLeague(row.league_name);
      promoted = newLeague !== row.league_name;
    } else if (rank > COHORT_SIZE - DEMOTION_COUNT) {
      newLeague = LeagueService.prevLeague(row.league_name);
      demoted = newLeague !== row.league_name;
    }

    await db.query(
      `UPDATE user_leagues
       SET league_name = ?, weekly_xp = 0, week_start = ?,
           cohort_id = NULL,
           promoted_at = IF(?, NOW(), promoted_at),
           demoted_at = IF(?, NOW(), demoted_at)
       WHERE user_id = ?`,
      [
        newLeague,
        LeagueService.currentWeekStart(),
        promoted,
        demoted,
        userId,
      ]
    );

    // Log to history
    await db.query(
      `INSERT INTO league_history
       (user_id, from_league, to_league, weekly_xp, rank, week_start)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, row.league_name, newLeague, row.weekly_xp, rank, oldWeekStart]
    );
  }

  /** Add XP to the user's weekly total */
  static async addXp(userId, xp) {
    await LeagueService.ensure(userId);
    await db.query(
      'UPDATE user_leagues SET weekly_xp = weekly_xp + ? WHERE user_id = ?',
      [xp, userId]
    );
  }

  /** Assign cohorts to users who don't have one yet */
  static async assignCohort(userId) {
    const row = await LeagueService.ensure(userId);
    if (row.cohort_id) return row.cohort_id;

    // Try to find an existing cohort of the same league that has < 30 members
    const weekStart = LeagueService.currentWeekStart();
    const [candidates] = await db.query(
      `SELECT cohort_id, COUNT(*) AS n
       FROM user_leagues
       WHERE league_name = ? AND week_start = ?
         AND cohort_id IS NOT NULL
       GROUP BY cohort_id
       HAVING n < ?
       LIMIT 1`,
      [row.league_name, weekStart, COHORT_SIZE]
    );

    let cohortId;
    if (candidates.length > 0) {
      cohortId = candidates[0].cohort_id;
    } else {
      cohortId = `${row.league_name.toLowerCase()}_${Date.now()}_${Math.random()
        .toString(36)
        .slice(2, 8)}`;
    }

    await db.query(
      'UPDATE user_leagues SET cohort_id = ? WHERE user_id = ?',
      [cohortId, userId]
    );
    return cohortId;
  }

  /** Get the user's league + cohort standings */
  static async getStandings(userId) {
    const row = await LeagueService.ensure(userId);
    const cohortId = await LeagueService.assignCohort(userId);

    const [rows] = await db.query(
      `SELECT ul.user_id, u.username, ul.weekly_xp
       FROM user_leagues ul
       JOIN users u ON u.id = ul.user_id
       WHERE ul.cohort_id = ?
       ORDER BY ul.weekly_xp DESC, u.username ASC`,
      [cohortId]
    );

    const standings = rows.map((r, i) => ({
      rank: i + 1,
      userId: r.user_id,
      username: r.username,
      weeklyXp: r.weekly_xp || 0,
      isMe: r.user_id === userId,
    }));

    const myRank = standings.find((s) => s.isMe)?.rank || standings.length;

    return {
      league: row.league_name,
      weeklyXp: row.weekly_xp,
      cohortId,
      weekStart: row.week_start,
      standings,
      myRank,
      promotionCutoff: PROMOTION_COUNT,
      demotionCutoff: COHORT_SIZE - DEMOTION_COUNT,
      leagues: LEAGUES,
    };
  }

  /** Get user's promotion history */
  static async getHistory(userId) {
    const [rows] = await db.query(
      `SELECT * FROM league_history
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT 20`,
      [userId]
    );
    return rows;
  }
}

module.exports = LeagueService;
