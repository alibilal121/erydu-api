#!/usr/bin/env node
// Swaps an audiobook that has several readers for a single-reader recording of the same book, when discover_audio.js found one.
//   node scripts/marketplace/upgrade_audio.js DIR_WITH_DISCOVER_JSON [--dry-run]
// A single narrator keeps the voice consistent. Only library books whose audio chapter lists more than one reader are touched.
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const DRY = process.argv.includes('--dry-run');
const dir = process.argv[2];
if (!dir) { console.error('usage: upgrade_audio.js DIR [--dry-run]'); process.exit(1); }
const norm = (t) => (t || '').toLowerCase().replace(/\(.*?\)/g, '').split(/[;:]/)[0].replace(/^(the|a|an)\s+/, '').replace(/[^a-z0-9]+/g, ' ').trim();

(async () => {
  const db = require('../../config/database');
  const rows = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).flatMap((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
  const [lessons] = await db.query(
    `SELECT l.id, l.book_id, l.content_json_published AS c, b.title_en FROM marketplace_book_lessons l
     JOIN marketplace_books b ON b.id = l.book_id JOIN users u ON u.id = b.creator_id
     WHERE u.username = 'erydu-library' AND l.title_en = 'Audiobook'`);
  let n = 0;
  for (const l of lessons) {
    const doc = JSON.parse(l.c); const blk = (doc.blocks || []).find((b) => b.type === 'audio');
    if (!blk || (blk.props.readers || []).length <= 1) continue;
    const better = rows.filter((r) => r.readers === 1 && r.minutes >= 20 && norm(r.title) === norm(l.title_en)).sort((a, b) => b.score - a.score)[0];
    if (!better) { console.log('no single-reader version found:', l.title_en); continue; }
    console.log(`${DRY ? 'would swap' : 'swap'}: ${l.title_en} -> "${better.title}" read by ${(better.readerNames || [])[0]} (${better.minutes} min, ${better.downloads} downloads)`);
    if (!DRY) {
      blk.props = { source: 'LibriVox', url: better.url, readers: better.readerNames || [], tracks: better.tracks };
      const json = JSON.stringify(doc);
      await db.query('UPDATE marketplace_book_lessons SET content_json = ?, content_json_published = ?, estimated_minutes = ? WHERE id = ?', [json, json, Math.max(1, better.minutes), l.id]);
    }
    n++;
  }
  console.log('done', n);
  process.exit(0);
})().catch((e) => { console.error('FAILED', e.message); process.exit(1); });
