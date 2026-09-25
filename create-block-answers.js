require('dotenv').config();
const db = require('./config/database');
(async () => {
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS lesson_block_answers (
        user_id VARCHAR(36) NOT NULL,
        lesson_id VARCHAR(50) NOT NULL,
        block_id VARCHAR(64) NOT NULL,
        is_correct TINYINT(1) NOT NULL DEFAULT 0,
        answer_json LONGTEXT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (user_id, lesson_id, block_id),
        INDEX idx_user_lesson (user_id, lesson_id)
      )
    `);
    console.log('  ✓ table ready');

    const [cols] = await db.query('SHOW COLUMNS FROM lesson_block_answers');
    cols.forEach(c => console.log('   ', c.Field.padEnd(14), '|', c.Type));
  } catch (e) {
    console.log('  ERR:', e.message);
  }
  process.exit(0);
})();
