#!/usr/bin/env node
// Adds a free, human-read audiobook (LibriVox, public domain recordings) as an "Audiobook" chapter to library books.
//
//   node scripts/marketplace/import_audio.js [--dry-run] [--limit 20] [--book BOOK_ID]
//
// For every book of the library account that has no audio chapter yet, looks the title up on LibriVox, accepts a
// recording only when the title matches exactly and the author's surname matches too, and stores the list of
// recordings (streamed from archive.org, nothing is copied to our server). Safe to run again.
require('dotenv').config();
const crypto = require('crypto');

const args = process.argv.slice(2);
const flag = (n) => args.includes('--' + n);
const opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const DRY = flag('dry-run');
const LIMIT = Number(opt('limit', 20));
const rid = (p) => p + crypto.randomBytes(12).toString('hex');
const UA = { 'User-Agent': 'ErydouLibraryImporter/1.0 (library@erydu.com)' };
const norm = (t) => (t || '').toLowerCase().replace(/&amp;/g, '&').replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const surname = (a) => norm((a || '').split(',')[0].split(' ').pop()).split(' ').pop();

const mainTitle = (t) => (t || '').split(/[;:(]/)[0].trim();
const stripArticle = (t) => t.replace(/^(the|a|an)\s+/i, '');

async function search(q) {
  const r = await fetch(`https://librivox.org/api/feed/audiobooks/?title=${encodeURIComponent('^' + q)}&extended=1&format=json&limit=25`, { headers: UA });
  if (!r.ok) return []; // LibriVox answers 404 when nothing matches
  const d = await r.json().catch(() => ({}));
  return d.books || [];
}

async function find(title, authors) {
  // LibriVox matches titles from the start: try the main title, then without a leading "The"
  const main = mainTitle(title).replace(/[^\w\s'’]/g, ' ').replace(/\s+/g, ' ').trim();
  const tries = [...new Set([main, stripArticle(main)])].filter((x) => x.length > 2);
  const want = norm(mainTitle(title));
  const sn = surname(authors);
  for (const q of tries) {
    const books = await search(q);
    for (const b of books) {
      if (b.language !== 'English') continue;
      const got = norm(mainTitle(b.title));
      if (got !== want && stripArticle(got) !== stripArticle(want)) continue;
      const bookAuthors = (b.authors || []).map((a) => norm(`${a.first_name} ${a.last_name}`));
      if (!sn || !bookAuthors.some((a) => a.includes(sn))) continue;
      const tracks = (b.sections || []).filter((s) => s.listen_url).map((s) => ({ title: (s.title || '').trim() || `Part ${s.section_number}`, url: s.listen_url.replace(/^http:/, 'https:'), seconds: Number(s.playtime) || 0 }));
      if (!tracks.length) continue;
      return { url: b.url_librivox, tracks, readers: [...new Set((b.sections || []).flatMap((s) => (s.readers || []).map((x) => x.display_name)))].slice(0, 6) };
    }
    await new Promise((r) => setTimeout(r, 700));
  }
  return null;
}

(async () => {
  const db = DRY ? null : require('../../config/database');
  if (DRY && !opt('title')) { console.error('dry run needs --title "Exact Title" --author "Surname" (it does not read the database)'); process.exit(1); }
  const books = DRY ? [{ id: 'dry', title_en: opt('title'), description_en: `by ${opt('author', '')}.` }]
    : (await db.query(
      `SELECT b.id, b.title_en, b.description_en FROM marketplace_books b JOIN users u ON u.id = b.creator_id
       WHERE u.username = 'erydu-library' AND b.status = 'published' ${opt('book') ? 'AND b.id = ?' : ''}
         AND NOT EXISTS (SELECT 1 FROM marketplace_book_lessons l WHERE l.book_id = b.id AND l.title_en = 'Audiobook') LIMIT ?`,
      opt('book') ? [opt('book'), LIMIT] : [LIMIT]))[0];
  let added = 0, none = 0;
  for (const b of books) {
    const authors = (/License: .*?\. (.*?)\.\s*$/.exec(b.description_en || '') || [])[1] || (/by (.*?)\./.exec(b.description_en || '') || [])[1] || opt('author', '');
    let hit = null;
    try { hit = await find(b.title_en, authors); } catch (e) { console.log('lookup failed:', b.title_en, e.message); }
    await new Promise((r) => setTimeout(r, 1000));
    if (!hit) { console.log('no matching recording:', b.title_en); none++; continue; }
    const mins = Math.round(hit.tracks.reduce((n, t) => n + t.seconds, 0) / 60);
    console.log(`${DRY ? 'would add' : 'adding'} audiobook: ${b.title_en} — ${hit.tracks.length} recordings, ${mins} min, readers: ${hit.readers.join(', ')}`);
    if (DRY) { added++; continue; }
    const [units] = await db.query('SELECT id FROM marketplace_book_units WHERE book_id = ? ORDER BY rank_order LIMIT 1', [b.id]);
    if (!units.length) continue;
    const content = JSON.stringify({ version: 1, blocks: [{ id: 'au1', type: 'audio', props: { source: 'LibriVox', url: hit.url, readers: hit.readers, tracks: hit.tracks } }] });
    // after the file chapter, before the licence chapter
    await db.query("UPDATE marketplace_book_lessons SET rank_order = rank_order + 1 WHERE book_id = ? AND title_en = 'License and attribution'", [b.id]);
    const [[{ r }]] = await db.query("SELECT COALESCE(MAX(rank_order), 0) + 1 AS r FROM marketplace_book_lessons WHERE book_id = ? AND title_en <> 'License and attribution'", [b.id]);
    await db.query(
      `INSERT INTO marketplace_book_lessons (id, unit_id, book_id, title_ar, title_en, content_json, content_json_published, published_at, estimated_minutes, rank_order, status, is_preview)
       VALUES (?, ?, ?, 'الكتاب المسموع', 'Audiobook', ?, ?, NOW(), ?, ?, 'published', 1)`,
      [rid('ml_'), units[0].id, b.id, content, content, Math.max(1, mins), r]);
    await db.query('UPDATE marketplace_books SET total_lessons = (SELECT COUNT(*) FROM marketplace_book_lessons WHERE book_id = ?) WHERE id = ?', [b.id, b.id]);
    added++;
  }
  console.log(DRY ? 'dry run' : 'done', JSON.stringify({ added, none }));
  process.exit(0);
})().catch((e) => { console.error('FAILED', e.message); process.exit(1); });
