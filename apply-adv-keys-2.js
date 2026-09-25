require('dotenv').config();
const fs = require('fs');
const db = require('./config/database');
(async () => {
  const sql = fs.readFileSync('seed/adventure/02_adventure_more_i18n.sql', 'utf8');
  for (const stmt of sql.split(';').map(x => x.trim()).filter(Boolean)) await db.query(stmt);
  const [r] = await db.query("SELECT COUNT(*) AS n FROM translations WHERE context='adv'");
  console.log('  ✓ adv rows now:', r[0].n);
  process.exit(0);
})();
