#!/usr/bin/env node
// One command that fills the marketplace with free, openly licensed books: download -> check -> cover -> book -> reader file.
//
//   node scripts/marketplace/import_library.js --catalog scripts/marketplace/catalog.json          # direct PDF/EPUB links you list
//   node scripts/marketplace/import_library.js --gutenberg --topic "computer science" --limit 20     # public-domain books from Project Gutenberg
//   node scripts/marketplace/import_library.js --gutenberg --ids 1342,2680,132                       # exact Gutenberg ids
// Add --dry-run to see what would be imported without downloading or writing anything.
//
// Safe to run again and again: a book whose English title already exists under the library account is skipped.
// Only these licences are accepted: public domain, CC0, CC BY, CC BY-SA. NonCommercial / NoDerivatives are refused.
// Each book gets: the file as one reader chapter, an intro chapter and a "License and attribution" chapter.
// Environment: MARKET_FILES_DIR (private files, default ./private-books), MARKET_MEDIA_DIR (public images, default ~/realtime.erydu.com/media/images).
require('dotenv').config();
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const args = process.argv.slice(2);
const flag = (n) => args.includes('--' + n);
const opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : d; };
const DRY = flag('dry-run');
const LIMIT = Number(opt('limit', 20));
const LANG = opt('lang', 'en');
const MAX_BYTES = 80 * 1024 * 1024;
const FILES_DIR = process.env.MARKET_FILES_DIR || path.join(__dirname, '..', '..', 'private-books');
const MEDIA_DIR = process.env.MARKET_MEDIA_DIR || path.join(os.homedir(), 'realtime.erydu.com', 'media', 'images');
const rid = (p) => p + crypto.randomBytes(12).toString('hex');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const UA = { 'User-Agent': 'ErydouLibraryImporter/1.0 (library@erydu.com)' };

const OK_LICENSE = /^(public domain|cc0|cc[ -]by([ -]sa)?\b|creative commons attribution( 4\.0| 3\.0| 2\.5)?( international)?( \(cc by(-sa)?[^)]*\))?$|creative commons attribution[- ]share ?alike)/i;
const BAD_LICENSE = /(non-?commercial|\bnc\b|no-?deriv|\bnd\b)/i;
const licenseOk = (l) => !!l && OK_LICENSE.test(l.trim()) && !BAD_LICENSE.test(l);

// words in a book's subjects -> school_subjects.code fragments
const SUBJECT_HINTS = [
  [/fiction|novel|stories|romance|horror|gothic|detective|fairy|children|poetry|drama/i, ['english']], // classic literature goes under English Language
  [/comput|program|software|algorithm|data struct/i, ['cs', 'comput']], [/math|algebra|geometr|calculus|statistic/i, ['math']],
  [/physic|relativ|mechanic/i, ['phys']], [/chemi/i, ['chem']], [/biolog|natur|botan|zoolog/i, ['bio']],
  [/philosoph|ethic|stoic/i, ['philos']], [/histor|war|empire/i, ['hist']], [/geograph|travel/i, ['geo']],
  [/english|grammar|style|rhetoric|essay/i, ['english']], [/arabic/i, ['arabic']],
];

(async () => {
  const db = DRY ? null : require('../../config/database');
  const subjects = db ? (await db.query('SELECT id, code, name_en FROM school_subjects'))[0] : [];
  const pickSubject = (text, fallback) => {
    if (fallback && subjects.some((s) => s.id === fallback)) return fallback;
    for (const [re, frags] of SUBJECT_HINTS) {
      if (!re.test(text || '')) continue;
      const s = subjects.find((x) => frags.some((f) => (x.code || '').toLowerCase().includes(f) || (x.name_en || '').toLowerCase().includes(f)));
      if (s) return s.id;
    }
    return null; // shows on the General shelf
  };

  const entries = [];
  if (opt('catalog')) {
    for (const b of JSON.parse(fs.readFileSync(opt('catalog'), 'utf8'))) entries.push({ ...b, fileUrl: b.file_url, kind: b.kind || (/\.epub/i.test(b.file_url) ? 'epub' : 'pdf') });
  }
  if (flag('gutenberg')) entries.push(...(await gutenberg()));
  if (opt('discover')) entries.push(...(await fromDiscover()));
  if (!entries.length) { console.error('Nothing to import. Use --catalog FILE or --gutenberg (--topic WORDS | --ids 1,2,3).'); process.exit(1); }

  const stats = { imported: 0, skipped: 0, refused: 0, failed: 0 };
  const creatorId = DRY ? 0 : await libraryUser(db);
  // books that exist under a slightly different title ("... (version 2)", a subtitle, a leading "The") count as already there
  const sameBook = (t) => t.toLowerCase().replace(/\(.*?\)/g, '').split(/[;:]/)[0].replace(/^(the|a|an)\s+/, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const haveTitles = DRY ? new Set() : new Set((await db.query('SELECT title_en FROM marketplace_books WHERE creator_id = ?', [creatorId]))[0].map((r) => sameBook(r.title_en)));
  for (const e of entries) {
    const label = `${e.title_en} (${e.license})`;
    try {
      if (!licenseOk(e.license)) { console.log('REFUSED licence:', label); stats.refused++; continue; }
      if (!DRY) {
        const [ex] = await db.query('SELECT id FROM marketplace_books WHERE creator_id = ? AND title_en = ?', [creatorId, e.title_en]);
        if (ex.length || haveTitles.has(sameBook(e.title_en))) { console.log('skip (exists):', e.title_en); stats.skipped++; continue; }
      }
      if (DRY) { console.log('would import:', label, '<-', e.fileUrl || '(audio only)', e.audio ? `+ audio ${e.audio.tracks.length} recordings` : ''); stats.imported++; continue; }
      let buf = null; let kind = null;
      if (e.fileUrl) {
        buf = await download(e.fileUrl);
        kind = kindOf(buf, e.kind);
        if (!kind) throw new Error('downloaded file is not a valid ' + e.kind);
      }
      const key = e.key || slug(e.title_en);
      const cover = await getCover(e, key);
      await createBook(db, creatorId, { ...e, key, kind }, buf, cover ? `/media/images/lib-${key}.jpg` : null, pickSubject(`${e.subjects || ''} ${e.title_en}`, e.subject));
      console.log('imported:', label, buf ? `${(buf.length / 1048576).toFixed(1)} MB text` : 'audio only', e.audio ? `+ ${e.audio.tracks.length} recordings` : '');
      stats.imported++; haveTitles.add(sameBook(e.title_en));
      await sleep(1000); // be polite to the source
    } catch (err) { console.log('FAILED:', e.title_en, '-', err.message); stats.failed++; }
  }
  console.log(DRY ? 'dry run' : 'done', JSON.stringify(stats));
  process.exit(stats.failed && !stats.imported ? 1 : 0);

  // ---------------------------------------------------------------- sources
  // Rows written by discover_audio.js: one narrator, long enough, author out of copyright. Pairs each with its Gutenberg text when there is one.
  async function fromDiscover() {
    const rows = JSON.parse(fs.readFileSync(opt('discover'), 'utf8'));
    const iso = opt('lang', 'en');
    const minMinutes = Number(opt('min-minutes', 20));
    const out = [];
    for (const r of rows) {
      if (out.length >= LIMIT) break;
      if (r.readers !== 1 || r.minutes < minMinutes || !r.authorDied || r.authorDied > 1954) continue; // quality + safe-rights gate
      const authors = (r.authors || []).join(', ') || 'Unknown';
      const text = await pairText(r.title, authors, iso);
      out.push({
        key: `lv${r.id}`, title_en: r.title.replace(/\s*\(version \d+\)/i, '').replace(/\s+/g, ' ').trim(), title_ar: null, authors, license: 'Public domain (US); recording: public domain (LibriVox)',
        source_url: r.url, language: iso, stage: text ? stageFor(text.subjects) : 'secondary', subjects: text ? text.subjects : '',
        audio: { url: r.url, readers: r.readerNames || [], tracks: r.tracks },
        fileUrl: text ? text.epub : null, kind: 'epub', coverUrl: text ? text.cover : null,
        desc_en: `Audiobook (${Math.round(r.minutes / 60 * 10) / 10} h, read by ${(r.readerNames || ['a LibriVox volunteer'])[0]})${text ? ' with the full text.' : '.'}`,
      });
    }
    return out;
  }

  // the matching Project Gutenberg edition: same language, title agrees, author surname agrees
  async function pairText(title, authors, iso) {
    const norm = (t) => (t || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    const sn = norm((authors.split(',')[0] || '').split(' ').pop());
    try {
      const r = await fetch(`https://gutendex.com/books/?languages=${iso}&search=${encodeURIComponent(title.split(/[;:(]/)[0].trim().slice(0, 60))}`, { headers: UA, signal: AbortSignal.timeout(60000) });
      if (!r.ok) return null;
      const d = await r.json();
      const want = norm(title.split(/[;:(]/)[0]);
      for (const b of d.results || []) {
        if (b.copyright !== false || !(b.formats || {})['application/epub+zip']) continue;
        if (norm(b.title.split(/[;:(]/)[0]) !== want) continue;
        if (sn && !(b.authors || []).some((a) => norm(a.name).includes(sn))) continue;
        return { epub: b.formats['application/epub+zip'], cover: b.formats['image/jpeg'] || null, subjects: [...(b.subjects || []), ...(b.bookshelves || [])].join('; ') };
      }
    } catch { /* no text edition found */ }
    return null;
  }

  async function gutenberg() {
    const out = [];
    let url = null;
    if (opt('ids')) url = `https://gutendex.com/books/?ids=${opt('ids')}`;
    else url = `https://gutendex.com/books/?languages=${LANG}&copyright=false&sort=popular${opt('topic') ? '&topic=' + encodeURIComponent(opt('topic')) : ''}`;
    while (url && out.length < LIMIT) {
      const r = await fetch(url, { headers: UA });
      if (!r.ok) throw new Error('Gutendex HTTP ' + r.status);
      const d = await r.json();
      for (const b of d.results) {
        if (out.length >= LIMIT) break;
        if (b.copyright !== false) continue; // only books known to be out of copyright
        const f = b.formats || {};
        const epub = f['application/epub+zip'];
        if (!epub) continue;
        const authors = (b.authors || []).map((a) => a.name.replace(/^(.*), (.*)$/, '$2 $1')).join(', ') || 'Unknown';
        out.push({
          key: `pg${b.id}`, title_en: b.title.replace(/\s+/g, ' ').trim(), title_ar: null, authors,
          license: 'Public domain (US)', source_url: `https://www.gutenberg.org/ebooks/${b.id}`, fileUrl: epub, kind: 'epub',
          coverUrl: f['image/jpeg'] || null, subjects: [...(b.subjects || []), ...(b.bookshelves || [])].join('; '),
          desc_en: (b.subjects || []).slice(0, 4).join(' · '),
          language: (b.languages && b.languages[0]) || LANG,
          stage: stageFor([...(b.subjects || []), ...(b.bookshelves || [])].join(' ')),
        });
      }
      url = d.next;
    }
    return out;
  }
})().catch((e) => { console.error('FAILED', e.message); process.exit(1); });

// ---------------------------------------------------------------- helpers
// learner stage from a book's subjects: children's books -> primary, fiction -> secondary, everything else -> adult
function stageFor(text) {
  if (/juvenile|children|fairy|nursery/i.test(text)) return 'primary';
  if (/fiction|novel|stories|poetry|drama|romance|gothic|detective/i.test(text)) return 'secondary';
  return 'adult';
}
const STAGES = ['kg', 'primary', 'middle', 'secondary', 'adult'];
function slug(t) { return t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || rid('b'); }

function kindOf(buf, want) {
  if (want === 'pdf' && buf.slice(0, 5).toString() === '%PDF-') return 'pdf';
  if (want === 'epub' && buf.slice(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04])) && buf.slice(0, 120).toString('latin1').includes('mimetype')) return 'epub';
  if (want === 'txt' && !buf.includes(0)) return 'txt';
  return null;
}

async function download(url) {
  const r = await fetch(url, { headers: UA, redirect: 'follow' });
  if (!r.ok) throw new Error('download HTTP ' + r.status);
  const len = Number(r.headers.get('content-length') || 0);
  if (len > MAX_BYTES) throw new Error('file larger than 80 MB');
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length > MAX_BYTES) throw new Error('file larger than 80 MB');
  return buf;
}

// the source's own cover when it gives one, else none (the marketplace shows its placeholder)
async function getCover(e, key) {
  if (!e.coverUrl) return false;
  try {
    const r = await fetch(e.coverUrl, { headers: UA });
    const b = Buffer.from(await r.arrayBuffer());
    if (!r.ok || b.length < 500 || b[0] !== 0xff || b[1] !== 0xd8) return false; // JPEG only
    fs.mkdirSync(MEDIA_DIR, { recursive: true });
    fs.writeFileSync(path.join(MEDIA_DIR, `lib-${key}.jpg`), b);
    return true;
  } catch { return false; }
}

async function libraryUser(db) {
  const [u] = await db.query('SELECT id FROM users WHERE username = ?', ['erydu-library']);
  if (u.length) return u[0].id;
  const [r] = await db.query("INSERT INTO users (username, email, password_hash, role) VALUES ('erydu-library', 'library@erydu.com', '!', 'teacher')");
  await db.query('INSERT INTO creator_profiles (user_id, bio_ar, bio_en, verified, verified_at) VALUES (?, ?, ?, 1, NOW())',
    [r.insertId, 'مكتبة إريدو: كتب حرة ومفتوحة الترخيص من مصادر موثوقة.', 'Erydu Library: free, openly licensed books from trusted sources.']);
  return r.insertId;
}

async function createBook(db, creatorId, b, buf, coverUrl, subjectId) {
  const credit = `\n\nSource: ${b.source_url}\nLicense: ${b.license}. ${b.authors}.`;
  const creditAr = `\n\nالمصدر: ${b.source_url}\nالترخيص: ${b.license}. ${b.authors}.`;
  const titleAr = b.title_ar || b.title_en;
  const descEn = (b.desc_en || `${b.title_en} by ${b.authors}.`) + credit;
  const descAr = (b.desc_ar || `${titleAr} — ${b.authors}.`) + creditAr;
  const bookId = rid('mb_');
  const unitId = rid('mu_');
  const fileKey = buf ? crypto.randomBytes(16).toString('hex') + '.' + b.kind : null;
  if (buf) {
    fs.mkdirSync(FILES_DIR, { recursive: true, mode: 0o750 });
    fs.writeFileSync(path.join(FILES_DIR, fileKey), buf, { mode: 0o640 });
  }
  const lessonCount = 2 + (buf ? 1 : 0) + (b.audio ? 1 : 0);
  try {
    await db.query(
      `INSERT INTO marketplace_books (id, creator_id, grade_id, subject_id, title_ar, title_en, description_ar, description_en, cover_url,
         price, currency, is_free, status, submitted_at, approved_at, approved_by, total_units, total_lessons, language, stage)
       VALUES (?, ?, NULL, ?, ?, ?, ?, ?, ?, 0, 'IQD', 1, 'published', NOW(), NOW(), 1, 1, ${lessonCount}, ?, ?)`,
      [bookId, creatorId, subjectId, titleAr, b.title_en, descAr, descEn, coverUrl, /^[a-z]{2,3}$/.test(b.language || '') ? b.language : null, STAGES.includes(b.stage) ? b.stage : null]
    );
    await db.query('INSERT INTO marketplace_book_units (id, book_id, title_ar, title_en, rank_order) VALUES (?, ?, ?, ?, 1)', [unitId, bookId, 'المحتويات', 'Contents']);
    const P = (t) => ({ type: 'paragraph', content: [{ text: t }] });
    const H = (t) => ({ type: 'heading', props: { level: 2 }, content: [{ text: t }] });
    const what = buf && b.audio ? 'The full text and the audiobook are in the next chapters' : b.audio ? 'The audiobook is in the next chapter' : 'The full book is in the next chapter';
    const chapters = [
      ['About this book', 'عن هذا الكتاب', [H('About this book'), P(`${b.title_en} by ${b.authors}. ${what}; your place is saved automatically.`)], 1],
    ];
    if (buf) chapters.push([`${b.title_en} (${b.kind.toUpperCase()})`, `${titleAr} (${b.kind.toUpperCase()})`,
      [{ id: 'f1', type: 'file', props: { file: fileKey, kind: b.kind, name: path.basename(new URL(b.fileUrl || 'x://x/book').pathname) || 'book.' + b.kind, size: buf.length } }], Math.max(1, Math.round(buf.length / 20000))]);
    if (b.audio) chapters.push(['Audiobook', 'الكتاب المسموع',
      [{ id: 'au1', type: 'audio', props: { source: 'LibriVox', url: b.audio.url, readers: b.audio.readers, tracks: b.audio.tracks } }], Math.max(1, Math.round(b.audio.tracks.reduce((n, t) => n + (t.seconds || 0), 0) / 60))]);
    chapters.push(['License and attribution', 'الترخيص والمصدر', [H('License and attribution'), P(`${b.title_en} by ${b.authors}.`), P(`License: ${b.license}.`), P(`Source: ${b.source_url}`),
      P('This copy is the unmodified original, shared under the licence above. Credit the author if you share or adapt it.')], 1]);
    chapters.forEach((c, i) => c.splice(3, 0, i + 1)); // [en, ar, blocks, rank, minutes]
    for (const [en, ar, blocks, rank, mins] of chapters) {
      const json = JSON.stringify({ version: 1, blocks });
      await db.query(
        `INSERT INTO marketplace_book_lessons (id, unit_id, book_id, title_ar, title_en, content_json, content_json_published, published_at, estimated_minutes, rank_order, status, is_preview)
         VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), ?, ?, 'published', 1)`,
        [rid('ml_'), unitId, bookId, ar, en, json, json, mins, rank]
      );
    }
  } catch (err) {
    // leave nothing half-made behind
    await db.query('DELETE FROM marketplace_book_lessons WHERE book_id = ?', [bookId]).catch(() => {});
    await db.query('DELETE FROM marketplace_book_units WHERE book_id = ?', [bookId]).catch(() => {});
    await db.query('DELETE FROM marketplace_books WHERE id = ?', [bookId]).catch(() => {});
    if (fileKey) { try { fs.unlinkSync(path.join(FILES_DIR, fileKey)); } catch { /* not written */ } }
    throw err;
  }
}
