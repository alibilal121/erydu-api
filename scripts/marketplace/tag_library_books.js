#!/usr/bin/env node
// One-time: sets language and stage on the library books that were imported before those fields existed.
//   node scripts/marketplace/tag_library_books.js [--dry-run]
// Only touches books of the library account whose language is still empty. Safe to run again.
require('dotenv').config();
const db = require('../../config/database');
const DRY = process.argv.includes('--dry-run');
// title prefix -> [language, stage]
const TAGS = [
  ['HTML:', 'en', 'secondary'], ['CSS:', 'en', 'secondary'], ['Open Data Structures', 'en', 'adult'], ['Algorithms', 'en', 'adult'],
  ['Pride and Prejudice', 'en', 'secondary'], ['Frankenstein', 'en', 'secondary'], ['Alice', 'en', 'primary'], ['The Adventures of Sherlock Holmes', 'en', 'secondary'],
  ['The Picture of Dorian Gray', 'en', 'adult'], ['Meditations', 'en', 'adult'], ['The Art of War', 'en', 'adult'], ['Relativity', 'en', 'adult'],
  ['The Elements of Style', 'en', 'secondary'],
];
(async () => {
  const [rows] = await db.query("SELECT b.id, b.title_en FROM marketplace_books b JOIN users u ON u.id = b.creator_id WHERE u.username = 'erydu-library' AND b.language IS NULL");
  let n = 0;
  for (const b of rows) {
    const t = TAGS.find(([p]) => b.title_en.startsWith(p));
    if (!t) { console.log('no tag for:', b.title_en); continue; }
    console.log(`${DRY ? 'would tag' : 'tag'}: ${b.title_en} -> ${t[1]} / ${t[2]}`);
    if (!DRY) await db.query('UPDATE marketplace_books SET `language` = ?, `stage` = ? WHERE id = ?', [t[1], t[2], b.id]);
    n++;
  }
  console.log('done', n);
  process.exit(0);
})().catch((e) => { console.error('FAILED', e.message); process.exit(1); });
