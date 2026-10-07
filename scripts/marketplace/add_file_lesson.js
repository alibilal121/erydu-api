// Adds a PDF / EPUB / text file to a marketplace book as a chapter the reader opens in its own viewer.
// Usage: node scripts/marketplace/add_file_lesson.js BOOK_ID FILE "Title" ["Arabic title"] [--preview]
// The file is copied outside the web root (MARKET_FILES_DIR, default ./private-books) under a random name and is
// only served through the API after the ownership check.
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const db = require('../../config/database');

const FILES_DIR = process.env.MARKET_FILES_DIR || path.join(__dirname, '..', '..', 'private-books');
const rid = (p) => p + crypto.randomBytes(12).toString('hex');

function kindOf(buf, name) {
  const ext = path.extname(name).toLowerCase().slice(1);
  if (ext === 'pdf' && buf.slice(0, 5).toString() === '%PDF-') return 'pdf';
  if (ext === 'epub' && buf.slice(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04])) && buf.slice(0, 120).toString('latin1').includes('mimetype')) return 'epub';
  if (ext === 'txt' && !buf.includes(0)) return 'txt';
  return null;
}

(async () => {
  const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  const [bookId, file, title, titleAr] = args;
  const preview = process.argv.includes('--preview');
  if (!bookId || !file || !title) { console.error('usage: add_file_lesson.js BOOK_ID FILE "Title" ["Arabic title"] [--preview]'); process.exit(1); }
  const buf = fs.readFileSync(file);
  const kind = kindOf(buf, file);
  if (!kind) throw new Error('Not a valid pdf / epub / txt file');
  if (buf.length > 80 * 1024 * 1024) throw new Error('File is larger than 80 MB');

  const [[book]] = await db.query('SELECT id FROM marketplace_books WHERE id = ?', [bookId]);
  if (!book) throw new Error('Book not found');
  const [units] = await db.query('SELECT id FROM marketplace_book_units WHERE book_id = ? ORDER BY rank_order DESC LIMIT 1', [bookId]);
  if (!units.length) throw new Error('Book has no unit');
  const [[{ n }]] = await db.query('SELECT COUNT(*) AS n FROM marketplace_book_lessons WHERE book_id = ?', [bookId]);

  const key = crypto.randomBytes(16).toString('hex') + '.' + kind;
  fs.mkdirSync(FILES_DIR, { recursive: true, mode: 0o750 });
  fs.writeFileSync(path.join(FILES_DIR, key), buf, { mode: 0o640 });

  const content = JSON.stringify({ version: 1, blocks: [{ id: 'f1', type: 'file', props: { file: key, kind, name: path.basename(file), size: buf.length } }] });
  const [[{ r }]] = await db.query('SELECT COALESCE(MAX(rank_order), 0) + 1 AS r FROM marketplace_book_lessons WHERE unit_id = ?', [units[0].id]);
  await db.query(
    `INSERT INTO marketplace_book_lessons (id, unit_id, book_id, title_ar, title_en, content_json, content_json_published, published_at, estimated_minutes, rank_order, status, is_preview)
     VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), ?, ?, 'published', ?)`,
    [rid('ml_'), units[0].id, bookId, titleAr || title, title, content, content, Math.max(1, Math.round(buf.length / 20000)), r, preview ? 1 : 0]
  );
  // the licence chapter stays last
  await db.query("UPDATE marketplace_book_lessons SET rank_order = ? WHERE unit_id = ? AND title_en = 'License and attribution'", [r + 1, units[0].id]);
  await db.query('UPDATE marketplace_books SET total_lessons = ? WHERE id = ?', [n + 1, bookId]);
  console.log('added', kind, key, 'as chapter', r);
  process.exit(0);
})().catch((e) => { console.error('FAILED', e.message); process.exit(1); });
