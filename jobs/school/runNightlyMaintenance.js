// Called from cron. Marks overdue mastered skills as needs_review.
const srs = require('../../services/school/srsService');
const db = require('../../config/database');

(async () => {
  console.log(`[srs] nightly run ${new Date().toISOString()}`);
  const result = await srs.runNightlyMaintenance();
  console.log(`[srs] marked ${result.updated} skills as needs_review`);

  // Stats
  const [stats] = await db.query(`
    SELECT
      COUNT(*) AS total_scheduled,
      SUM(CASE WHEN due_at <= NOW() THEN 1 ELSE 0 END) AS due_now,
      SUM(CASE WHEN due_at > NOW() THEN 1 ELSE 0 END) AS upcoming
    FROM school_review_schedules
  `);
  console.log('[srs] stats:', stats[0]);

  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
