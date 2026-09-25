const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const fs = require('fs');
const mysql = require('mysql2/promise');

(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  const [before] = await conn.execute("SELECT COUNT(*) c FROM translations WHERE lang_code='ar'");
  console.log('AR rows before:', before[0].c);

  const base = '/home/eryducom/realtime.erydu.com';
  const files = ['ar_batch_00.txt','ar_batch_01.txt','ar_batch_02.txt','ar_batch_03.txt'];
  let inserted = 0, updated = 0, skipped = 0;

  await conn.beginTransaction();
  try {
    for (const f of files) {
      const full = path.join(base, f);
      const lines = fs.readFileSync(full, 'utf8').split('\n').filter(l => l.trim());
      console.log('Processing', f, '->', lines.length, 'lines');
      for (const line of lines) {
        const idx = line.indexOf('|');
        if (idx === -1) { skipped++; continue; }
        const key = line.slice(0, idx).trim();
        const value = line.slice(idx + 1).trim();
        if (key.length === 0 || value.length === 0) { skipped++; continue; }
        const [r] = await conn.execute(
          "INSERT INTO translations (lang_code, trans_key, trans_value) VALUES ('ar', ?, ?) ON DUPLICATE KEY UPDATE trans_value = VALUES(trans_value)",
          [key, value]
        );
        if (r.affectedRows === 1) inserted++; else updated++;
      }
    }
    await conn.commit();
  } catch (e) {
    await conn.rollback();
    console.error('Rolled back:', e.message);
    await conn.end();
    process.exit(1);
  }

  const [after] = await conn.execute("SELECT COUNT(*) c FROM translations WHERE lang_code='ar'");
  console.log('AR rows after:', after[0].c);
  console.log('Inserted:', inserted, '| Updated:', updated, '| Skipped:', skipped);
  await conn.end();
})().catch(e => { console.error(e); process.exit(1); });
