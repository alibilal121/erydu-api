const express = require('express');
const router = express.Router();
const db = require('../config/database');
const jwt = require('jsonwebtoken');
const adminController = require('../controllers/adminController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

// All admin routes require authentication and admin role
router.use(auth, admin);

// ── System health ─────────────────────────────────────────────────
router.get('/health', async (req, res) => {
  const startedAt = process.uptime();
  let database = false;
  try {
    const db = require('../config/database');
    await db.query('SELECT 1');
    database = true;
  } catch (e) { /* database=false already */ }
  const memBytes = process.memoryUsage().rss;
  const memory = Math.round(memBytes / 1024 / 1024);
  let version = '1.0.0';
  try { version = require('../package.json').version || '1.0.0'; } catch {}
  res.json({
    api: true,
    database,
    uptime: Math.floor(startedAt),
    memory,
    version,
    pid: process.pid,
    node: process.version,
    timestamp: new Date().toISOString(),
  });
});


// ====== Existing Routes ======
router.get('/users', adminController.getAllUsers);
router.post('/users', adminController.createUser);
router.put('/users/role', adminController.updateUserRole);
router.put('/users/:userId/features', adminController.setFeatureAccess);
router.get('/me/features', adminController.getMyFeatureAccess);
router.get('/widgets', adminController.getAllWidgets);
router.get('/submissions', adminController.getAllSubmissions);
router.get('/activity', adminController.getActivity);

// ====== Backup Routes ======
router.get('/backup', async (req, res) => {
  try {
    const tables = ['users', 'widgets', 'widget_submissions', 'points_ledger', 'user_widget_installs', 'user_settings', 'activity_logs'];
    const backup = {};
    for (const table of tables) {
      const [rows] = await db.query(`SELECT * FROM ${table}`);
      backup[table] = rows;
    }
    backup._meta = {
      exportedAt: new Date().toISOString(),
      version: '1.0.0',
      exportedBy: req.user.userId
    };
    res.setHeader('Content-Disposition', `attachment; filename=daybook_backup_${new Date().toISOString().slice(0,10)}.json`);
    res.setHeader('Content-Type', 'application/json');
    res.json(backup);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/backup/restore', async (req, res) => {
  try {
    const { data } = req.body;
    if (!data || typeof data !== 'object') {
      return res.status(400).json({ error: 'Invalid backup data' });
    }
    const required = ['users', 'widgets', 'widget_submissions'];
    for (const table of required) {
      if (!data[table]) {
        return res.status(400).json({ error: `Missing table: ${table}` });
      }
    }
    await db.query('START TRANSACTION');
    try {
      await db.query('SET FOREIGN_KEY_CHECKS = 0');
      const tables = ['activity_logs', 'user_settings', 'user_widget_installs', 'points_ledger', 'widget_submissions', 'widgets', 'users'];
      for (const table of tables) {
        await db.query(`DELETE FROM ${table}`);
      }
      await db.query('SET FOREIGN_KEY_CHECKS = 1');
      for (const table of tables) {
        if (data[table] && data[table].length > 0) {
          const columns = Object.keys(data[table][0]).join(', ');
          const placeholders = data[table].map(() => `(${Object.keys(data[table][0]).map(() => '?').join(', ')})`).join(', ');
          const values = data[table].flatMap(row => Object.values(row));
          await db.query(`INSERT INTO ${table} (${columns}) VALUES ${placeholders}`, values);
        }
      }
      await db.query('COMMIT');
      res.json({ message: 'Backup restored successfully' });
    } catch (err) {
      await db.query('ROLLBACK');
      throw err;
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ====== Impersonation ======
router.post('/impersonate/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;
    const [users] = await db.query('SELECT id, username, email, role FROM users WHERE id = ?', [userId]);
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    const user = users[0];
    const token = jwt.sign(
      { userId: user.id, username: user.username, role: user.role, impersonated: true, adminId: req.user.userId },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    await db.query(
      'INSERT INTO activity_logs (user_id, action, details, created_at) VALUES (?, ?, ?, NOW())',
      [req.user.userId, 'IMPERSONATE', JSON.stringify({ target_user: user.id, target_email: user.email })]
    );
    res.json({ token, user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/impersonate/stop', async (req, res) => {
  res.json({ message: 'Impersonation ended' });
});

// ====== Admin Activity Log ======
router.get('/admin-activity', async (req, res) => {
  try {
    const { action } = req.query;
    let query = 'SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 100';
    const params = [];
    if (action && action !== 'all') {
      query = 'SELECT * FROM activity_logs WHERE action = ? ORDER BY created_at DESC LIMIT 100';
      params.push(action);
    }
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ====== Analytics Charts ======
router.get('/analytics/charts', async (req, res) => {
  try {
    const { period = 'week' } = req.query;
    let dateRange;
    switch (period) {
      case 'week':
        dateRange = 'DATE_SUB(CURDATE(), INTERVAL 7 DAY)';
        break;
      case 'month':
        dateRange = 'DATE_SUB(CURDATE(), INTERVAL 30 DAY)';
        break;
      case 'year':
        dateRange = 'DATE_SUB(CURDATE(), INTERVAL 365 DAY)';
        break;
      default:
        dateRange = 'DATE_SUB(CURDATE(), INTERVAL 7 DAY)';
    }

    // New users per day
    const [users] = await db.query(`
      SELECT DATE(created_at) as date, COUNT(*) as value
      FROM users
      WHERE created_at >= ${dateRange}
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `);

    // Widget installs per day
    const [widgets] = await db.query(`
      SELECT DATE(installed_at) as date, COUNT(*) as value
      FROM user_widget_installs
      WHERE installed_at >= ${dateRange}
      GROUP BY DATE(installed_at)
      ORDER BY date ASC
    `);

    // Points earned per day
    const [points] = await db.query(`
      SELECT DATE(date) as date, SUM(points) as value
      FROM points_ledger
      WHERE date >= ${dateRange}
      GROUP BY DATE(date)
      ORDER BY date ASC
    `);

    res.json({ users, widgets, points });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ====== Content Manager - Prompts ======
router.get('/content/prompts', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM prompts ORDER BY id ASC');
    if (rows.length === 0) {
      const defaultPrompts = [
        "What's one idea outside your field that surprised you this week?",
        "If you had one free afternoon for pure curiosity, what would you read?",
        "What's a question a student asked recently that you didn't fully answer?",
        "What part of your work would you still do even if no one graded or funded it?",
        "What's one paper or talk you've been meaning to get to?",
        "Who in your field do you actually enjoy reading, and why?",
        "What's a small experiment or proof you could try just to see what happens?",
        "What did you believe five years ago about your field that you don't anymore?",
        "What's the most interesting wrong answer you've seen a student give?",
        "If you taught a one-off guest lecture tomorrow, what would you want to say?",
        "What's a tool or method from a totally different field that might apply to yours?",
        "What's one thing about your subject that still genuinely surprises you?",
        "What conversation with a colleague are you overdue for?",
        "What's the smallest possible version of a project you've been putting off?"
      ];
      return res.json(defaultPrompts);
    }
    res.json(rows.map(row => row.text));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/content/prompts', async (req, res) => {
  try {
    const { prompts } = req.body;
    if (!Array.isArray(prompts)) {
      return res.status(400).json({ error: 'Prompts must be an array' });
    }
    await db.query('DELETE FROM prompts');
    for (const text of prompts) {
      if (text.trim()) {
        await db.query('INSERT INTO prompts (text, created_at) VALUES (?, NOW())', [text.trim()]);
      }
    }
    res.json({ message: 'Prompts saved successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});


// ═══════════════════════════════════════════════════════════════════
//  DASHBOARD — general + school + curriculum stats
// ═══════════════════════════════════════════════════════════════════
// /dashboard/stats handler moved to dashboardRoutes.js (mounted at /admin/dashboard)

router.get('/dashboard/signups-trend', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT DATE(created_at) AS date, COUNT(*) AS signups
      FROM users
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `);
    res.json(rows.map(r => ({
      date: (r.date instanceof Date ? r.date.toISOString().slice(0,10) : String(r.date)).slice(0,10),
      signups: Number(r.signups) || 0,
    })));
  } catch (e) {
    console.error('[dash.signups-trend]', e.message);
    res.json([]);
  }
});

router.get('/dashboard/recent-activity', async (req, res) => {
  const safe = async (fn, fb) => {
    try { return await fn(); } catch (e) { console.warn('[dash.activity]', e.message); return fb; }
  };

  const signups = await safe(async () => {
    const [r] = await db.query(
      `SELECT username, email, created_at FROM users ORDER BY created_at DESC LIMIT 8`
    );
    return r;
  }, []);

  const orders = await safe(async () => {
    const [r] = await db.query(`
      SELECT o.id, o.amount, o.status, o.created_at, u.username,
             COALESCE(c.name, mb.title, '') AS course_name
      FROM orders o
      LEFT JOIN users u ON u.id = o.user_id
      LEFT JOIN courses c ON c.id = o.course_id
      LEFT JOIN marketplace_books mb ON mb.id = o.book_id
      WHERE o.status = 'paid'
      ORDER BY o.created_at DESC LIMIT 8
    `);
    return r;
  }, []);

  const completions = await safe(async () => {
    const [r] = await db.query(`
      SELECT le.user_id, u.username, le.lesson_id,
             l.title AS lesson_title, le.created_at
      FROM learning_events le
      LEFT JOIN users u ON u.id = le.user_id
      LEFT JOIN lessons l ON l.id = le.lesson_id
      WHERE le.event_type = 'lesson_complete'
      ORDER BY le.created_at DESC LIMIT 8
    `);
    return r;
  }, []);

  res.json({ signups, orders, completions });
});

module.exports = router;
