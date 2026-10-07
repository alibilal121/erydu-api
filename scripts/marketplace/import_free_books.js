// Loads the JSON written by fetch_free_books.py into the marketplace as free, published books.
// Usage: node scripts/marketplace/import_free_books.js DIR [--replace]
// Safe to run twice: a book with the same English title by the library account is skipped (or rebuilt with --replace).
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const db = require('../../config/database');

const rid = (p) => p + crypto.randomBytes(12).toString('hex');
const LIB_USER = { username: 'erydu-library', email: 'library@erydu.com' };

const textLen = (blocks) => blocks.reduce((n, b) =>
  n + (b.content || []).reduce((m, c) => m + (c.text || '').length, 0) + (b.items || []).reduce((m, i) => m + i.length, 0), 0);

async function libraryUser() {
  const [u] = await db.query('SELECT id FROM users WHERE username = ?', [LIB_USER.username]);
  if (u.length) return u[0].id;
  // '!' is not a valid bcrypt hash, so nobody can sign in as this account
  const [r] = await db.query("INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, '!', 'teacher')", [LIB_USER.username, LIB_USER.email]);
  await db.query(
    "INSERT INTO creator_profiles (user_id, bio_ar, bio_en, verified, verified_at) VALUES (?, ?, ?, 1, NOW())",
    [r.insertId, 'مكتبة إريدو: كتب حرة ومفتوحة الترخيص من مصادر موثوقة.', 'Erydu Library: free, openly licensed books from trusted sources.']
  );
  return r.insertId;
}

async function removeBook(id) {
  await db.query('DELETE FROM marketplace_book_lessons WHERE book_id = ?', [id]);
  await db.query('DELETE FROM marketplace_book_units WHERE book_id = ?', [id]);
  await db.query('DELETE FROM marketplace_books WHERE id = ?', [id]);
}

async function importBook(creatorId, b, replace) {
  const [ex] = await db.query('SELECT id FROM marketplace_books WHERE creator_id = ? AND title_en = ?', [creatorId, b.title_en]);
  if (ex.length) {
    if (!replace) { console.log('skip (exists):', b.title_en); return null; }
    await removeBook(ex[0].id);
  }
  const bookId = rid('mb_');
  const credit = `\n\nSource: ${b.source_url}\nLicense: ${b.license}. ${b.authors}.`;
  const creditAr = `\n\nالمصدر: ${b.source_url}\nالترخيص: ${b.license}. ${b.authors}.`;
  await db.query(
    `INSERT INTO marketplace_books (id, creator_id, grade_id, subject_id, title_ar, title_en, description_ar, description_en, cover_url,
       price, currency, is_free, status, submitted_at, approved_at, approved_by, total_units, total_lessons)
     VALUES (?, ?, NULL, ?, ?, ?, ?, ?, ?, 0, 'IQD', 1, 'published', NOW(), NOW(), 1, 1, ?)`,
    [bookId, creatorId, b.subject, b.title_ar, b.title_en, b.desc_ar + creditAr, b.desc_en + credit, `/media/images/lib-${b.key}.jpg`, b.lessons.length]
  );
  const unitId = rid('mu_');
  await db.query(
    'INSERT INTO marketplace_book_units (id, book_id, title_ar, title_en, rank_order) VALUES (?, ?, ?, ?, 1)',
    [unitId, bookId, 'المحتويات', 'Contents']
  );
  let rank = 1;
  for (const l of b.lessons) {
    const isLicense = l.title === 'License and attribution';
    const json = JSON.stringify({ version: 1, blocks: l.blocks });
    const mins = Math.max(1, Math.round(textLen(l.blocks) / 1000));
    await db.query(
      `INSERT INTO marketplace_book_lessons (id, unit_id, book_id, title_ar, title_en, content_json, content_json_published, published_at,
         estimated_minutes, rank_order, status, is_preview)
       VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), ?, ?, 'published', ?)`,
      [rid('ml_'), unitId, bookId, isLicense ? 'الترخيص والمصدر' : l.title, isLicense ? 'License and attribution' : l.title,
       json, json, mins, rank, rank <= 2 || isLicense ? 1 : 0]
    );
    rank++;
  }
  console.log('imported:', b.title_en, '-', b.lessons.length, 'lessons');
  return bookId;
}

(async () => {
  const dir = process.argv[2];
  const replace = process.argv.includes('--replace');
  if (!dir) { console.error('usage: node import_free_books.js DIR [--replace]'); process.exit(1); }
  const creatorId = await libraryUser();
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
    const b = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    if (!b.lessons || b.lessons.length < 2) { console.log('skip (too small):', f); continue; }
    await importBook(creatorId, b, replace);
  }
  process.exit(0);
})().catch((e) => { console.error('FAILED', e.message); process.exit(1); });
