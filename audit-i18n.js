require('dotenv').config();
const db = require('./config/database');
const fs = require('fs');

(async () => {
  console.log('═══ PART 1: DB TRANSLATIONS ═══\n');
  const [rows] = await db.query(`
    SELECT context,
           COUNT(DISTINCT trans_key) AS num_keys,
           COUNT(DISTINCT CASE WHEN lang_code='en' THEN trans_key END) AS en,
           COUNT(DISTINCT CASE WHEN lang_code='ar' THEN trans_key END) AS ar,
           COUNT(DISTINCT CASE WHEN lang_code='ku' THEN trans_key END) AS ku
    FROM translations
    GROUP BY context
    ORDER BY context
  `);
  console.log('  context          keys    en    ar    ku');
  console.log('  ────────────────────────────────────────');
  rows.forEach(r => {
    console.log('  ' + String(r.context || '(none)').padEnd(16) +
      String(r.num_keys).padEnd(7) +
      String(r.en).padEnd(5) +
      String(r.ar).padEnd(5) +
      String(r.ku));
  });
  const [tot] = await db.query('SELECT COUNT(DISTINCT trans_key) AS k, COUNT(*) AS r FROM translations');
  console.log('  ────────────────────────────────────────');
  console.log('  TOTAL keys:', tot[0].k, '| rows:', tot[0].r);

  console.log('\n═══ PART 1b: KEYS WITH EN BUT NO AR ═══\n');
  const [missingAR] = await db.query(`
    SELECT en.trans_key
    FROM translations en
    LEFT JOIN translations ar ON ar.trans_key = en.trans_key AND ar.lang_code='ar'
    WHERE en.lang_code='en' AND ar.id IS NULL
    ORDER BY en.trans_key
  `);
  if (missingAR.length === 0) console.log('  ✓ none — full EN/AR coverage');
  else {
    console.log('  ' + missingAR.length + ' keys missing AR:');
    missingAR.slice(0, 40).forEach(r => console.log('    ' + r.trans_key));
    if (missingAR.length > 40) console.log('    ... and ' + (missingAR.length - 40) + ' more');
  }

  console.log('\n═══ PART 3: CODE KEYS NOT IN DB ═══\n');
  let codeKeys = [];
  try {
    codeKeys = fs.readFileSync('/tmp/keys_in_code.txt', 'utf8').split('\n').filter(Boolean);
  } catch (e) { console.log('  (no /tmp/keys_in_code.txt — skip Part 3)'); }
  if (codeKeys.length > 0) {
    const [allKeys] = await db.query('SELECT DISTINCT trans_key FROM translations');
    const dbKeySet = new Set(allKeys.map(r => r.trans_key));
    const missing = codeKeys.filter(k => dbKeySet.has(k) === false);
    console.log('  Code uses: ' + codeKeys.length + ' keys');
    console.log('  DB has:    ' + dbKeySet.size + ' keys');
    console.log('  Missing:   ' + missing.length + ' keys used in code but not in DB');
    if (missing.length > 0) {
      console.log('\n  Missing keys (first 60):');
      missing.slice(0, 60).forEach(k => console.log('    ' + k));
      if (missing.length > 60) console.log('    ... and ' + (missing.length - 60) + ' more');
    }
  }

  console.log('\n═══ PART 4: DB KEYS NOT USED IN CODE ═══\n');
  if (codeKeys.length > 0) {
    const codeSet = new Set(codeKeys);
    const [allKeys2] = await db.query('SELECT DISTINCT trans_key FROM translations');
    const unused = allKeys2.map(r => r.trans_key).filter(k => codeSet.has(k) === false && !k.startsWith('school.'));
    console.log('  DB keys not used in code (excluding school.*):', unused.length);
    unused.slice(0, 30).forEach(k => console.log('    ' + k));
  }

  process.exit(0);
})().catch(e => { console.error('FATAL:', e.message); process.exit(1); });
