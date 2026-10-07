// Admin tools for the free-book library: list and edit the library books, search Project Gutenberg, run the importers.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');
const db = require('../config/database');
const librivox = require('./librivoxService');

const STAGES = ['kg', 'primary', 'middle', 'secondary', 'adult'];
const LANGS = /^[a-z]{2,3}$/;
const JOBS_DIR = path.join(__dirname, '..', 'tmp', 'jobs');
const SCRIPTS = path.join(__dirname, '..', 'scripts', 'marketplace');
const UA = { 'User-Agent': 'ErydouLibrary/1.0 (library@erydu.com)' };

const LibraryAdminService = {
  async listBooks() {
    const [rows] = await db.query(
      `SELECT b.id, b.title_en, b.title_ar, b.cover_url, b.status, b.language, b.stage, b.subject_id, s.name_en AS subject_name, b.total_lessons,
              EXISTS(SELECT 1 FROM marketplace_book_lessons l WHERE l.book_id = b.id AND l.content_json_published LIKE '%"type":"audio"%') AS has_audio,
              (EXISTS(SELECT 1 FROM marketplace_book_lessons l WHERE l.book_id = b.id AND l.content_json_published LIKE '%"type":"file"%') OR (SELECT COUNT(*) FROM marketplace_book_lessons l WHERE l.book_id = b.id AND l.content_json_published LIKE '%"type":"paragraph"%') > 2) AS has_text
       FROM marketplace_books b JOIN users u ON u.id = b.creator_id LEFT JOIN school_subjects s ON s.id = b.subject_id
       WHERE u.username = 'erydu-library' ORDER BY b.created_at DESC`
    );
    return rows;
  },

  // language / stage / subject, and unpublish (archived) or publish again. Only books of the library account.
  async updateBook(id, d = {}) {
    const sets = []; const params = [];
    if (d.language !== undefined) {
      if (d.language !== null && d.language !== '' && !LANGS.test(d.language)) throw Object.assign(new Error('Invalid language code'), { status: 400 });
      sets.push('language = ?'); params.push(d.language || null);
    }
    if (d.stage !== undefined) {
      if (d.stage && !STAGES.includes(d.stage)) throw Object.assign(new Error('Invalid stage'), { status: 400 });
      sets.push('stage = ?'); params.push(d.stage || null);
    }
    if (d.subject_id !== undefined) { sets.push('subject_id = ?'); params.push(d.subject_id || null); }
    if (d.status !== undefined) {
      if (!['published', 'archived'].includes(d.status)) throw Object.assign(new Error('Status must be published or archived'), { status: 400 });
      sets.push('status = ?'); params.push(d.status);
    }
    if (!sets.length) throw Object.assign(new Error('Nothing to update'), { status: 400 });
    const [r] = await db.query(
      `UPDATE marketplace_books b JOIN users u ON u.id = b.creator_id SET ${sets.map((x) => 'b.' + x).join(', ')} WHERE b.id = ? AND u.username = 'erydu-library'`,
      [...params, id]
    );
    if (!r.affectedRows) throw Object.assign(new Error('Library book not found'), { status: 404 });
    return { ok: true };
  },

  // Project Gutenberg candidates (public domain). Marks the ones already in the marketplace.
  async searchGutenberg({ topic = '', language = 'en', page = 1 } = {}) {
    if (!LANGS.test(language)) throw Object.assign(new Error('Invalid language code'), { status: 400 });
    const url = `https://gutendex.com/books/?languages=${language}&copyright=false&sort=popular&page=${Math.max(1, parseInt(page) || 1)}${topic ? '&topic=' + encodeURIComponent(String(topic).slice(0, 60)) : ''}`;
    const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(60000) });
    if (!r.ok) throw Object.assign(new Error('Gutenberg answered ' + r.status), { status: 502 });
    const d = await r.json();
    const items = (d.results || []).filter((b) => b.copyright === false && b.formats && b.formats['application/epub+zip']).map((b) => ({
      id: b.id, title: b.title, authors: (b.authors || []).map((a) => a.name), languages: b.languages, subjects: (b.subjects || []).slice(0, 4), downloads: b.download_count, cover: (b.formats || {})['image/jpeg'] || null,
    }));
    const titles = items.map((i) => i.title.replace(/\s+/g, ' ').trim());
    let have = [];
    if (titles.length) [have] = await db.query('SELECT title_en FROM marketplace_books WHERE title_en IN (?)', [titles]);
    const haveSet = new Set(have.map((h) => h.title_en));
    return { items: items.map((i) => ({ ...i, imported: haveSet.has(i.title.replace(/\s+/g, ' ').trim()) })), next: !!d.next };
  },

  async findAudio(title, author) {
    if (!title) throw Object.assign(new Error('title is required'), { status: 400 });
    return librivox.find(String(title).slice(0, 200), String(author || '').slice(0, 120));
  },

  // Runs one of the importer scripts in the background and returns a job id. Arguments are validated, never passed through a shell.
  startJob(kind, d = {}) {
    let args;
    if (kind === 'books') {
      const ids = (Array.isArray(d.ids) ? d.ids : []).map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, 30);
      if (!ids.length) throw Object.assign(new Error('Choose at least one book'), { status: 400 });
      args = [path.join(SCRIPTS, 'import_library.js'), '--gutenberg', '--ids', ids.join(','), '--lang', LANGS.test(d.language || '') ? d.language : 'en'];
    } else if (kind === 'audio') {
      if (!/^mb_[a-f0-9]{8,40}$/.test(d.bookId || '')) throw Object.assign(new Error('Invalid book'), { status: 400 });
      args = [path.join(SCRIPTS, 'import_audio.js'), '--book', d.bookId, '--limit', '1'];
    } else throw Object.assign(new Error('Unknown job'), { status: 400 });
    fs.mkdirSync(JOBS_DIR, { recursive: true });
    const id = crypto.randomBytes(6).toString('hex');
    const log = path.join(JOBS_DIR, id + '.log');
    const out = fs.openSync(log, 'a');
    const child = spawn(process.execPath, args, { cwd: path.join(__dirname, '..'), detached: true, stdio: ['ignore', out, out] });
    fs.writeFileSync(path.join(JOBS_DIR, id + '.json'), JSON.stringify({ id, kind, pid: child.pid, startedAt: new Date().toISOString() }));
    child.unref();
    return { id };
  },

  jobStatus(id) {
    if (!/^[a-f0-9]{12}$/.test(id || '')) throw Object.assign(new Error('Invalid job'), { status: 400 });
    const meta = path.join(JOBS_DIR, id + '.json');
    if (!fs.existsSync(meta)) throw Object.assign(new Error('Job not found'), { status: 404 });
    const info = JSON.parse(fs.readFileSync(meta, 'utf8'));
    let running = true;
    try { process.kill(info.pid, 0); } catch { running = false; }
    let log = '';
    try { log = fs.readFileSync(path.join(JOBS_DIR, id + '.log'), 'utf8').slice(-4000); } catch { /* no output yet */ }
    return { ...info, running, log };
  },
};

module.exports = LibraryAdminService;
