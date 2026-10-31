// A learner's own books (PDF / EPUB / text they upload) — private to them, read in the same reader.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const db = require('../config/database');
const { kindOf } = require('../utils/bookFiles');
const { cleanPosition } = require('./marketplaceService');

const ROOT = process.env.MARKET_FILES_DIR || path.join(__dirname, '..', 'private-books');
const MAX_FILE = 60 * 1024 * 1024;
const MAX_BOOKS = 25;
const MAX_TOTAL = 300 * 1024 * 1024;
const KEY_RE = /^[a-f0-9]{32}\.(pdf|epub|txt)$/;
const fail = (status, message, code) => Object.assign(new Error(message), { status, code });
const dirOf = (userId) => path.join(ROOT, 'users', String(Number(userId)));
const parseJson = (v) => { try { return v ? JSON.parse(v) : null; } catch { return null; } };
const shape = (r) => ({ id: r.id, title: r.title, kind: r.kind, size_bytes: Number(r.size_bytes), progress_pct: r.progress_pct, position: parseJson(r.position), created_at: r.created_at, last_read_at: r.last_read_at });

module.exports = {
  MAX_FILE, MAX_BOOKS, MAX_TOTAL, KEY_RE,

  async list(userId) {
    const [rows] = await db.query('SELECT * FROM user_books WHERE user_id = ? ORDER BY COALESCE(last_read_at, created_at) DESC', [userId]);
    return rows.map(shape);
  },

  async get(userId, id) {
    const [[r]] = await db.query('SELECT * FROM user_books WHERE id = ? AND user_id = ?', [id, userId]);
    return r ? shape(r) : null;
  },

  // tmpPath: the uploaded file on disk (moved on success, removed on failure)
  async add(userId, { title, tmpPath, originalName }) {
    const cleanup = () => { try { fs.unlinkSync(tmpPath); } catch { /* already gone */ } };
    try {
      const buf = fs.readFileSync(tmpPath);
      if (buf.length > MAX_FILE) throw fail(413, 'File is larger than 60 MB', 'FILE_TOO_LARGE');
      const kind = kindOf(buf, originalName);
      if (!kind) throw fail(400, 'Only valid PDF, EPUB and TXT files can be added', 'BAD_FILE');
      const [[tot]] = await db.query('SELECT COUNT(*) AS n, COALESCE(SUM(size_bytes), 0) AS bytes FROM user_books WHERE user_id = ?', [userId]);
      if (tot.n >= MAX_BOOKS) throw fail(409, `You can keep up to ${MAX_BOOKS} books`, 'TOO_MANY_BOOKS');
      if (Number(tot.bytes) + buf.length > MAX_TOTAL) throw fail(409, 'Your upload space is full', 'QUOTA');
      const key = crypto.randomBytes(16).toString('hex') + '.' + kind;
      fs.mkdirSync(dirOf(userId), { recursive: true, mode: 0o750 });
      fs.writeFileSync(path.join(dirOf(userId), key), buf, { mode: 0o640 });
      const id = 'ub_' + crypto.randomBytes(12).toString('hex');
      const name = String(title || originalName || 'Book').replace(/\.(pdf|epub|txt)$/i, '').replace(/\s+/g, ' ').trim().slice(0, 200) || 'Book';
      await db.query('INSERT INTO user_books (id, user_id, title, kind, file_key, size_bytes) VALUES (?, ?, ?, ?, ?, ?)', [id, userId, name, kind, key, buf.length]);
      return this.get(userId, id);
    } finally { cleanup(); }
  },

  async filePath(userId, id) {
    const [[r]] = await db.query('SELECT kind, file_key, title FROM user_books WHERE id = ? AND user_id = ?', [id, userId]);
    if (!r || !KEY_RE.test(r.file_key)) return null;
    return { path: path.join(dirOf(userId), r.file_key), kind: r.kind, title: r.title };
  },

  async saveProgress(userId, id, pct, position) {
    const pos = cleanPosition(position);
    const [res] = await db.query(
      'UPDATE user_books SET progress_pct = GREATEST(progress_pct, ?), position = COALESCE(?, position), last_read_at = NOW() WHERE id = ? AND user_id = ?',
      [Math.max(0, Math.min(100, pct | 0)), pos ? JSON.stringify(pos) : null, id, userId]
    );
    return { ok: res.affectedRows > 0 };
  },

  async rename(userId, id, title) {
    const t = String(title || '').replace(/\s+/g, ' ').trim().slice(0, 200);
    if (!t) throw fail(400, 'Title required');
    await db.query('UPDATE user_books SET title = ? WHERE id = ? AND user_id = ?', [t, id, userId]);
    return this.get(userId, id);
  },

  async remove(userId, id) {
    const f = await this.filePath(userId, id);
    if (!f) return { ok: false };
    await db.query('DELETE FROM user_books WHERE id = ? AND user_id = ?', [id, userId]);
    try { fs.unlinkSync(f.path); } catch { /* file already removed */ }
    return { ok: true };
  },
};
