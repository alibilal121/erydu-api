#!/usr/bin/env node
// One-time: gives the library books imported from Gutenberg / LibriVox an Arabic title and description.
//   node scripts/marketplace/translate_library_books.js [--dry-run]
// Only books whose Arabic title is still the Latin original are changed. Titles come from arabic_titles.json.
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const db = require('../../config/database');
const DRY = process.argv.includes('--dry-run');
const MAP = JSON.parse(fs.readFileSync(path.join(__dirname, 'arabic_titles.json'), 'utf8'));
const hasArabic = (s) => /[؀-ۿ]/.test(s || '');

(async () => {
  const [rows] = await db.query(
    `SELECT b.id, b.title_en, b.title_ar, b.description_ar, b.language,
            EXISTS(SELECT 1 FROM marketplace_book_lessons l WHERE l.book_id = b.id AND l.content_json_published LIKE '%"type":"audio"%') AS audio,
            EXISTS(SELECT 1 FROM marketplace_book_lessons l WHERE l.book_id = b.id AND l.content_json_published LIKE '%"type":"file"%') AS file
     FROM marketplace_books b JOIN users u ON u.id = b.creator_id WHERE u.username = 'erydu-library'`);
  let n = 0;
  for (const b of rows) {
    if (hasArabic(b.title_ar)) continue;
    const key = Object.keys(MAP).find((k) => b.title_en.startsWith(k));
    if (!key) { console.log('no Arabic title for:', b.title_en); continue; }
    const titleAr = MAP[key];
    const credit = (b.description_ar || '').includes('\n\nالمصدر') ? b.description_ar.slice(b.description_ar.indexOf('\n\nالمصدر')) : '';
    const what = b.audio && b.file ? 'كتاب مسموع مع النص الكامل' : b.audio ? 'كتاب مسموع' : 'كتاب';
    const intro = b.audio ? `${what} «${titleAr}» بصوت قارئ متطوع من مشروع LibriVox (تسجيل في الملك العام).` : `${what} «${titleAr}» من الملك العام.`;
    console.log(`${DRY ? 'would set' : 'set'}: ${b.title_en} -> ${titleAr}`);
    if (!DRY) {
      await db.query('UPDATE marketplace_books SET title_ar = ?, description_ar = ? WHERE id = ?', [titleAr, intro + credit, b.id]);
      // the chapter titles that repeated the Latin title: "<title> (EPUB)"
      await db.query("UPDATE marketplace_book_lessons SET title_ar = REPLACE(title_ar, ?, ?) WHERE book_id = ? AND title_ar LIKE '%(%)'", [b.title_ar, titleAr, b.id]);
    }
    n++;
  }
  console.log('done', n);
  process.exit(0);
})().catch((e) => { console.error('FAILED', e.message); process.exit(1); });
