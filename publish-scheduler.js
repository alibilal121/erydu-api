// Runs every 5 min — publishes any lessons whose scheduled_publish_at is due
require('dotenv').config();
const db = require('./config/database');
async function run() {
  try {
    const [rows] = await db.query(`
      SELECT id FROM school_lessons
       WHERE status = 'draft'
         AND scheduled_publish_at IS NOT NULL
         AND scheduled_publish_at <= NOW()
    `);
    if (rows.length === 0) return;
    const ids = rows.map(r => r.id);
    await db.query(`
      UPDATE school_lessons
         SET status = 'published',
             scheduled_publish_at = NULL,
             updated_at = NOW()
       WHERE id IN (?)
    `, [ids]);
    console.log(new Date().toISOString(), 'published:', ids.join(', '));
  } catch (e) {
    console.error('scheduler err:', e.message);
  }
}
run().then(() => process.exit(0));
