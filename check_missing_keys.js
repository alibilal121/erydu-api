const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mysql = require('mysql2/promise');
(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST, user: process.env.DB_USER,
    password: process.env.DB_PASSWORD, database: process.env.DB_NAME,
  });
  const codeKeys = fs.readFileSync('/tmp/code_keys.txt', 'utf8')
    .split('\n').map(l => l.trim()).filter(Boolean);

  const placeholders = codeKeys.map(() => '?').join(',');
  const [rows] = await conn.execute(
    `SELECT trans_key, lang_code FROM translations WHERE trans_key IN (${placeholders})`,
    codeKeys
  );
  const dbKeys = {};
  for (const r of rows) (dbKeys[r.trans_key] = dbKeys[r.trans_key] || []).push(r.lang_code);

  const missing = [];
  const onlyEn = [];
  const onlyAr = [];
  for (const k of codeKeys) {
    const langs = dbKeys[k] || [];
    if (langs.length === 0) missing.push(k);
    else if (!langs.includes('ar')) onlyEn.push(k);
    else if (!langs.includes('en')) onlyAr.push(k);
  }

  console.log('=== Total keys used in code:', codeKeys.length);
  console.log('=== MISSING entirely:', missing.length);
  for (const m of missing) console.log('  ', m);
  console.log();
  console.log('=== ONLY in EN (missing AR):', onlyEn.length);
  for (const m of onlyEn.slice(0, 30)) console.log('  ', m);
  console.log();
  console.log('=== ONLY in AR (missing EN):', onlyAr.length);
  for (const m of onlyAr.slice(0, 30)) console.log('  ', m);

  // Write the missing list to a file for the batch insert
  fs.writeFileSync('/tmp/missing_keys.json', JSON.stringify(missing, null, 2));
  fs.writeFileSync('/tmp/only_en_keys.json', JSON.stringify(onlyEn, null, 2));
  console.log();
  console.log('Full lists written to /tmp/missing_keys.json and /tmp/only_en_keys.json');
  await conn.end();
})().catch(e => { console.error(e); process.exit(1); });
