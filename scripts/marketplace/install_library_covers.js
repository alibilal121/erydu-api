#!/usr/bin/env node
// Copies covers/library/lib-<bookId>.jpg to the public images folder and sets cover_url for books that have none.
//   node scripts/marketplace/install_library_covers.js [--dry-run]     (MARKET_MEDIA_DIR defaults to ~/realtime.erydu.com/media/images)
require('dotenv').config();
const fs = require('fs');
const os = require('os');
const path = require('path');
const db = require('../../config/database');
const DRY = process.argv.includes('--dry-run');
const SRC = path.join(__dirname, 'covers', 'library');
const DEST = process.env.MARKET_MEDIA_DIR || path.join(os.homedir(), 'realtime.erydu.com', 'media', 'images');
(async () => {
  let n = 0;
  for (const f of fs.readdirSync(SRC).filter((x) => /^lib-mb_[a-f0-9]+\.jpg$/.test(x))) {
    const id = f.slice(4, -4);
    const [[b]] = await db.query('SELECT cover_url FROM marketplace_books WHERE id = ?', [id]);
    if (!b || b.cover_url) continue;
    console.log(`${DRY ? 'would set' : 'set'} cover: ${id}`);
    if (!DRY) {
      fs.mkdirSync(DEST, { recursive: true });
      fs.copyFileSync(path.join(SRC, f), path.join(DEST, f));
      await db.query('UPDATE marketplace_books SET cover_url = ? WHERE id = ?', ['/media/images/' + f, id]);
    }
    n++;
  }
  console.log('done', n);
  process.exit(0);
})().catch((e) => { console.error('FAILED', e.message); process.exit(1); });
