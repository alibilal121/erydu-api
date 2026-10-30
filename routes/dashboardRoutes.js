const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

router.use(auth, admin);

// ═══════════════════════════════════════════════════════
//  MAIN STATS — one call returns everything
// ═══════════════════════════════════════════════════════
router.get('/stats', async (req, res) => {
  const one = async (sql, fallback = 0) => {
    try {
      const [[r]] = await db.query(sql);
      return Number(r?.c ?? r?.v ?? r?.total ?? fallback) || 0;
    } catch (e) {
      console.error('[dash.stats] FAILED:', sql.slice(0, 80), '→', e.message);
      return fallback;
    }
  };

  const result = {
    // ── Platform ──────────────────────────────────────────────
    users:          await one('SELECT COUNT(*) AS c FROM users'),
    courses:        await one('SELECT COUNT(*) AS c FROM courses'),
    units:          await one('SELECT COUNT(*) AS c FROM units'),
    lessons:        await one('SELECT COUNT(*) AS c FROM lessons'),
    exercises:      await one('SELECT COUNT(*) AS c FROM exercises'),
    activeUsers7d:  await one(`SELECT COUNT(DISTINCT user_id) AS c FROM learning_events
                               WHERE created_at > DATE_SUB(NOW(), INTERVAL 7 DAY)`),
    paidOrders:     await one(`SELECT COUNT(*) AS c FROM orders WHERE status = 'paid'`),
    totalRevenue:   await one(`SELECT COALESCE(SUM(amount), 0) AS total FROM orders WHERE status = 'paid'`),
    conversations:  await one('SELECT COUNT(*) AS c FROM conversations'),
    messages:       await one('SELECT COUNT(*) AS c FROM messages WHERE deleted_at IS NULL'),

    // ── School (physical schools as tenants) ──────────────────
    schools:           await one('SELECT COUNT(*) AS c FROM school_schools'),
    classes:           await one('SELECT COUNT(*) AS c FROM school_classes'),
    enrollments:       await one('SELECT COUNT(*) AS c FROM school_enrollments'),
    schoolCompletions: await one('SELECT COUNT(*) AS c FROM school_lesson_completions'),
    schoolActive7d:    await one(`SELECT COUNT(DISTINCT user_id) AS c FROM school_lesson_completions
                                   WHERE completed_at > DATE_SUB(NOW(), INTERVAL 7 DAY)`),

    // ── Curriculum (stages / grades / branches / etc.) ────────
    booksStages:    await one('SELECT COUNT(*) AS c FROM school_stages'),
    booksGrades:    await one('SELECT COUNT(*) AS c FROM school_grades'),
    booksBranches:  await one('SELECT COUNT(*) AS c FROM school_branches'),
    booksSubjects:  await one('SELECT COUNT(*) AS c FROM school_subjects'),
    booksTerms:     await one('SELECT COUNT(*) AS c FROM school_terms'),
    booksUnits:     await one('SELECT COUNT(*) AS c FROM school_units'),
    booksLessons:   await one('SELECT COUNT(*) AS c FROM school_lessons'),
  };

  console.log('[dash.stats] result:', JSON.stringify(result));
  res.json(result);
});

// ═══════════════════════════════════════════════════════
//  30-DAY SIGNUP TREND
// ═══════════════════════════════════════════════════════
router.get('/signups-trend', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT DATE(created_at) AS date, COUNT(*) AS signups
      FROM users
      WHERE created_at > DATE_SUB(NOW(), INTERVAL 30 DAY)
      GROUP BY DATE(created_at)
      ORDER BY date
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════
//  RECENT ACTIVITY — signups, orders, lessons completed
// ═══════════════════════════════════════════════════════
router.get('/recent-activity', async (req, res) => {
  try {
    const [signups] = await db.query(`
      SELECT id, username, email, created_at
      FROM users
      ORDER BY created_at DESC
      LIMIT 5
    `);

    const [orders] = await db.query(`
      SELECT o.id, o.amount, o.status, o.created_at,
             u.username, c.name AS course_name
      FROM orders o
      LEFT JOIN users u ON u.id = o.user_id
      LEFT JOIN courses c ON c.id = o.course_id
      ORDER BY o.created_at DESC
      LIMIT 5
    `);

    const [completions] = await db.query(`
      SELECT le.user_id, le.lesson_id, le.created_at,
             u.username, l.title AS lesson_title
      FROM learning_events le
      LEFT JOIN users u ON u.id = le.user_id
      LEFT JOIN lessons l ON l.id = le.lesson_id
      WHERE le.event_type = 'lesson_complete'
      ORDER BY le.created_at DESC
      LIMIT 5
    `);

    res.json({ signups, orders, completions });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ═══════════════════════════════════════════════════════
//  SCHOOL OVERVIEW — real school dashboard for the home
// ═══════════════════════════════════════════════════════
router.get('/school-overview', async (req, res) => {
  try {
    const [[counts]] = await db.query(`
      SELECT
        (SELECT COUNT(*) FROM school_schools WHERE status='active') AS schools,
        (SELECT COUNT(*) FROM school_classes) AS classes,
        (SELECT COUNT(DISTINCT teacher_id) FROM school_classes WHERE teacher_id IS NOT NULL) AS teachers,
        (SELECT COUNT(*) FROM school_enrollments WHERE status='active') AS enrollments,
        (SELECT COUNT(DISTINCT user_id) FROM school_enrollments WHERE status='active') AS students,
        (SELECT COUNT(*) FROM school_lesson_completions) AS total_completions,
        (SELECT COUNT(*) FROM school_lesson_completions WHERE passed=1) AS passed_completions,
        (SELECT COUNT(*) FROM school_lesson_completions
           WHERE completed_at > DATE_SUB(NOW(), INTERVAL 7 DAY)) AS completions_7d,
        (SELECT COUNT(*) FROM school_lesson_completions
           WHERE completed_at > DATE_SUB(NOW(), INTERVAL 30 DAY)) AS completions_30d,
        (SELECT COUNT(DISTINCT user_id) FROM school_lesson_completions
           WHERE completed_at > DATE_SUB(NOW(), INTERVAL 7 DAY)) AS active_students_7d,
        (SELECT COUNT(DISTINCT user_id) FROM school_lesson_completions
           WHERE completed_at > DATE_SUB(NOW(), INTERVAL 30 DAY)) AS active_students_30d,
        (SELECT ROUND(AVG(score)*100, 1) FROM school_lesson_completions
           WHERE score > 0) AS avg_accuracy,
        (SELECT COALESCE(SUM(xp_earned),0) FROM school_lesson_completions) AS total_xp_earned,
        (SELECT COALESCE(SUM(gems_earned),0) FROM school_lesson_completions) AS total_gems_earned
    `);

    const [schools] = await db.query(`
      SELECT s.id, s.name_ar, s.name_en, s.city, s.governorate, s.status,
        (SELECT COUNT(*) FROM school_classes c WHERE c.school_id = s.id) AS classes,
        (SELECT COUNT(*) FROM school_enrollments e
           JOIN school_classes c ON c.id = e.class_id
           WHERE c.school_id = s.id AND e.status='active') AS students,
        (SELECT COUNT(*) FROM school_lesson_completions lc
           JOIN school_enrollments e ON e.user_id = lc.user_id
           JOIN school_classes c ON c.id = e.class_id
           WHERE c.school_id = s.id) AS completions
      FROM school_schools s
      ORDER BY completions DESC, s.created_at DESC
      LIMIT 10
    `);

    const [trend] = await db.query(`
      SELECT DATE(completed_at) AS date, COUNT(*) AS completions
      FROM school_lesson_completions
      WHERE completed_at > DATE_SUB(NOW(), INTERVAL 30 DAY)
      GROUP BY DATE(completed_at)
      ORDER BY date
    `);

    const [recent] = await db.query(`
      SELECT lc.id, lc.completed_at, lc.score, lc.passed, lc.xp_earned, lc.gems_earned,
             u.username,
             COALESCE(l.title_ar, l.title_en, lc.lesson_id) AS lesson_title,
             COALESCE(s.name_ar, s.name_en) AS school_name
      FROM school_lesson_completions lc
      LEFT JOIN users u ON u.id = lc.user_id
      LEFT JOIN school_lessons l ON l.id = lc.lesson_id
      LEFT JOIN school_enrollments e ON e.user_id = lc.user_id
      LEFT JOIN school_classes c ON c.id = e.class_id
      LEFT JOIN school_schools s ON s.id = c.school_id
      ORDER BY lc.completed_at DESC
      LIMIT 10
    `);

    const [topLessons] = await db.query(`
      SELECT lesson_id, COUNT(*) AS attempts,
             ROUND(AVG(score)*100, 1) AS avg_score,
             SUM(passed) AS passed_count
      FROM school_lesson_completions
      GROUP BY lesson_id
      ORDER BY attempts DESC
      LIMIT 5
    `);

    res.json({ counts, schools, trend, recent, topLessons });
  } catch (err) {
    console.error('[dash.school-overview]', err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════
//  ECONOMY — XP + gems circulating, by source, top lists
// ═══════════════════════════════════════════════════════
router.get('/economy', async (req, res) => {
  try {
    const [[totals]] = await db.query(`
      SELECT
        (SELECT COALESCE(SUM(total_xp),0) FROM learning_progress) AS xp_circulating,
        (SELECT COALESCE(SUM(gems),0)     FROM users)             AS gems_circulating,
        (SELECT COALESCE(SUM(points),0)   FROM points_ledger WHERE currency='xp'   AND points>0) AS xp_awarded_all,
        (SELECT COALESCE(SUM(-points),0)  FROM points_ledger WHERE currency='xp'   AND points<0) AS xp_spent_all,
        (SELECT COALESCE(SUM(points),0)   FROM points_ledger WHERE currency='gems' AND points>0) AS gems_awarded_all,
        (SELECT COALESCE(SUM(-points),0)  FROM points_ledger WHERE currency='gems' AND points<0) AS gems_spent_all,
        (SELECT COUNT(*) FROM points_ledger) AS ledger_rows
    `);

    const [bySource] = await db.query(`
      SELECT COALESCE(source, type, 'unknown') AS source,
             currency,
             COUNT(*) AS transactions,
             COALESCE(SUM(CASE WHEN points>0 THEN points ELSE 0 END),0)  AS awarded,
             COALESCE(SUM(CASE WHEN points<0 THEN -points ELSE 0 END),0) AS spent
      FROM points_ledger
      WHERE date > DATE_SUB(CURDATE(), INTERVAL 30 DAY)
      GROUP BY source, currency
      ORDER BY awarded DESC
      LIMIT 40
    `);

    const [topEarners] = await db.query(`
      SELECT u.id, u.username, COALESCE(lp.total_xp,0) AS xp, COALESCE(u.gems,0) AS gems
      FROM users u
      LEFT JOIN learning_progress lp ON lp.user_id = u.id
      ORDER BY xp DESC
      LIMIT 10
    `);

    const [topSpenders] = await db.query(`
      SELECT pl.user_id, u.username, COALESCE(SUM(-pl.points),0) AS spent
      FROM points_ledger pl
      LEFT JOIN users u ON u.id = pl.user_id
      WHERE pl.points < 0 AND pl.currency='gems'
      GROUP BY pl.user_id, u.username
      ORDER BY spent DESC
      LIMIT 10
    `);

    const [recent] = await db.query(`
      SELECT pl.id, pl.type, pl.currency, pl.points, pl.source, pl.ref_id,
             pl.date, u.username
      FROM points_ledger pl
      LEFT JOIN users u ON u.id = pl.user_id
      WHERE pl.type IS NOT NULL
      ORDER BY pl.id DESC
      LIMIT 20
    `);

    res.json({ totals, bySource, topEarners, topSpenders, recent });
  } catch (err) {
    console.error('[dash.economy]', err);
    res.status(500).json({ error: err.message });
  }
});

router.get('/readiness', require('../middleware/adminOnly'), async(req,res)=>{try{res.json(await require('../services/dashboardReadinessService').readiness())}catch(e){console.error('[dashboard.readiness]',e.message);res.status(503).json({error:'Could not load system readiness'})}});

module.exports = router;
