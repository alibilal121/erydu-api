require('dotenv').config();
const fs = require('fs');
const db = require('./config/database');

(async () => {
  try {
    const sql = fs.readFileSync('seed/chat/01_chat_social_i18n.sql', 'utf8');
    const stmts = sql.split(';').map(x => x.trim()).filter(Boolean);
    console.log('  Statements to run:', stmts.length);

    for (const stmt of stmts) {
      await db.query(stmt);
    }
    console.log('  ✓ applied');

    const [r] = await db.query(
      "SELECT context, COUNT(DISTINCT trans_key) AS num_keys " +
      "FROM translations " +
      "WHERE context IN ('chat','social','compare','feed') " +
      "GROUP BY context"
    );
    r.forEach(x => console.log('    ' + x.context + ': ' + x.num_keys + ' keys'));

    const [tot] = await db.query("SELECT COUNT(*) AS r FROM translations");
    console.log('  total rows now:', tot[0].r);
  } catch (e) {
    console.log('  ERR:', e.message);
  }
  process.exit(0);
})();
