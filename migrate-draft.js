require('dotenv').config();
const db = require('./config/database');
(async () => {
  try {
    // Add scheduled_publish_at column if it doesn't exist
    const [cols] = await db.query("SHOW COLUMNS FROM school_lessons LIKE 'scheduled_publish_at'");
    if (cols.length === 0) {
      await db.query(`
        ALTER TABLE school_lessons
        ADD COLUMN scheduled_publish_at DATETIME NULL DEFAULT NULL
      `);
      console.log('  ✓ added column scheduled_publish_at');
    } else {
      console.log('  · column already exists');
    }

    // Add index for the auto-publisher query
    try {
      await db.query(`
        CREATE INDEX idx_scheduled_publish
        ON school_lessons (status, scheduled_publish_at)
      `);
      console.log('  ✓ added index idx_scheduled_publish');
    } catch (e) {
      if (e.code === 'ER_DUP_KEYNAME') console.log('  · index already exists');
      else console.log('  ⚠ index:', e.message);
    }

    const [schema] = await db.query('SHOW COLUMNS FROM school_lessons');
    console.log('');
    console.log('  ── school_lessons columns ──');
    schema.forEach(c => {
      if (['status', 'scheduled_publish_at', 'updated_at', 'published_at'].includes(c.Field)) {
        console.log('   ', c.Field.padEnd(24), '|', c.Type);
      }
    });
  } catch (e) {
    console.log('  ERR:', e.message);
  }
  process.exit(0);
})();
