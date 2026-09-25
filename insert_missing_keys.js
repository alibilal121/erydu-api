#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mysql = require('mysql2/promise');

const DRY_RUN = process.argv.includes('--dry-run');

const SOURCE = path.resolve(__dirname, '..', 'no_key_found_unique.txt');
const MAPPING_OUT = path.resolve(__dirname, '..', 'i18n_mapping.json');
const TEMPLATES_OUT = path.resolve(__dirname, '..', 'i18n_templates.json');
const SKIPPED_OUT = path.resolve(__dirname, '..', 'i18n_skipped.json');

const SKIP_PATTERNS = [
  /Google Authenticator/, /^Authy/, /^1Password/, /^TOTP/,
  /^Answer Cannon/, /^Answer Catcher/, /^Balloon Pop/, /^Match Madness/,
  /^Daybook$/, /^ERYDU/i, /^https?:\/\//,
];
const MONTHS = /^(January|February|March|April|May|June|July|August|September|October|November|December|Mon|Tue|Wed|Thu|Fri|Sat|Sun)$/;

function classify(s) {
  if (!s || s.length < 2) return 'skip';
  if (/^\(.*\)$/.test(s)) return 'skip';
  if (/^[\d\s\.\,%+\\\/-]+$/.test(s)) return 'skip';
  if (MONTHS.test(s)) return 'skip';
  if (/^[A-Z][A-Z\s]+$/.test(s)) return 'skip';
  if (SKIP_PATTERNS.some(p => p.test(s))) return 'skip';
  if (/\$/.test(s)) return 'skip';
  if (/\{[^}]+\}/.test(s)) return 'template';
  return 'plain';
}

function toKey(s) {
  const k = s.toLowerCase()
    .replace(/[\u2018\u2019'`]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .replace(/_+/g, '_')
    .slice(0, 60);
  return 'auto.' + k;
}

async function main() {
  if (!fs.existsSync(SOURCE)) { console.error('Missing:', SOURCE); process.exit(1); }
  const lines = fs.readFileSync(SOURCE, 'utf8').split('\n').map(l => l.trim()).filter(Boolean);
  console.log('Lines read:', lines.length);

  const plain = [], templates = [], skipped = [];
  for (const s of lines) {
    const c = classify(s);
    if (c === 'plain') plain.push(s);
    else if (c === 'template') templates.push(s);
    else skipped.push(s);
  }
  console.log('Plain:', plain.length, '| Templates:', templates.length, '| Skipped:', skipped.length);

  const map = new Map();
  for (const s of plain) {
    let key = toKey(s);
    if (!key || key === 'auto.') continue;
    let i = 2;
    while (map.has(key)) { key = toKey(s) + '_' + i; i++; }
    map.set(key, s);
  }
  console.log('Unique keys to insert:', map.size);

  if (DRY_RUN) {
    console.log('\n--- Sample 30 proposed inserts ---');
    [...map.entries()].slice(0, 30).forEach(([k, v]) => console.log(k, '=>', v));
    console.log('\nDry run only. Nothing written. Remove --dry-run to insert.');
    return;
  }

  const conn = await mysql.createConnection({
    host: process.env.DB_HOST, user: process.env.DB_USER,
    password: process.env.DB_PASSWORD, database: process.env.DB_NAME,
  });

  const [before] = await conn.execute("SELECT COUNT(*) AS c FROM translations WHERE lang_code='en'");
  console.log('EN rows before:', before[0].c);

  await conn.beginTransaction();
  let inserted = 0, existed = 0;
  try {
    for (const [key, value] of map) {
      const [r] = await conn.execute(
        "INSERT INTO translations (lang_code, trans_key, trans_value) VALUES ('en', ?, ?) ON DUPLICATE KEY UPDATE trans_value = trans_value",
        [key, value]
      );
      if (r.affectedRows === 1) inserted++; else existed++;
    }
    await conn.commit();
  } catch (e) {
    await conn.rollback();
    console.error('Rolled back:', e.message);
    await conn.end();
    process.exit(1);
  }

  const [after] = await conn.execute("SELECT COUNT(*) AS c FROM translations WHERE lang_code='en'");
  console.log('EN rows after:', after[0].c);
  console.log('Inserted:', inserted, '| Already existed:', existed);

  const mapping = {};
  for (const [key, value] of map) mapping[value] = key;
  fs.writeFileSync(MAPPING_OUT, JSON.stringify(mapping, null, 2));
  fs.writeFileSync(TEMPLATES_OUT, JSON.stringify(templates, null, 2));
  fs.writeFileSync(SKIPPED_OUT, JSON.stringify(skipped, null, 2));
  console.log('Mapping written:', MAPPING_OUT);
  console.log('Templates written:', TEMPLATES_OUT);
  console.log('Skipped written:', SKIPPED_OUT);

  await conn.end();
}

main().catch(e => { console.error(e); process.exit(1); });
