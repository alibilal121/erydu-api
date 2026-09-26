// services/clips/clipService.js
// ─────────────────────────────────────────────────────────────
// "Hear it" clip library: videos + timed subtitle lines, searched by
// word/phrase in any language (see ./text.js for the matching rules).
// ─────────────────────────────────────────────────────────────
const db = require('../../config/database');
const text = require('./text');
const { parseSubtitles } = require('./subtitles');

const SOURCES = new Set(['youtube', 'upload']);
const RIGHTS = new Set(['own', 'permission', 'cc', 'other']);
const STATUSES = new Set(['draft', 'published']);
const MAX_SEGMENTS_PER_VIDEO = 5000;
const CANDIDATE_LIMIT = 1000; // max results reachable by paging

class ClipError extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}

/** Accepts any YouTube URL form (watch, youtu.be, shorts, embed, live) or a bare 11-char id. */
function youtubeId(input) {
  const s = String(input || '').trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  try {
    const u = new URL(s);
    const host = u.hostname.replace(/^www\.|^m\./, '');
    if (host === 'youtu.be') return u.pathname.slice(1, 12) || null;
    if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
      if (u.searchParams.get('v')) return u.searchParams.get('v').slice(0, 11);
      const m = u.pathname.match(/^\/(?:embed|shorts|live|v)\/([\w-]{11})/);
      if (m) return m[1];
    }
  } catch { /* not a URL */ }
  return null;
}

const str = (v, max) => (v === undefined || v === null ? null : String(v).trim().slice(0, max) || null);

/** Validate + normalise a video payload. `partial` for updates. */
function cleanVideo(body = {}, { partial = false } = {}) {
  const out = {};
  const has = (k) => Object.prototype.hasOwnProperty.call(body, k);

  if (!partial || has('lang')) {
    const lang = text.langCode(body.lang);
    if (lang === 'und') throw new ClipError('lang is required (e.g. "zh", "ar", "en" or a course language name)');
    out.lang = lang;
  }
  if (!partial || has('source')) {
    if (!SOURCES.has(body.source)) throw new ClipError('source must be "youtube" or "upload"');
    out.source = body.source;
  }
  if (!partial || has('youtube_url') || has('youtube_id') || has('media_url')) {
    const source = out.source || body.source;
    if (source === 'youtube') {
      const id = youtubeId(body.youtube_url || body.youtube_id);
      if (!id) throw new ClipError('A valid YouTube link is required');
      out.youtube_id = id;
      out.media_url = null;
    } else if (source === 'upload') {
      const url = str(body.media_url, 500);
      if (!url || !/^(\/media\/|https:\/\/)/.test(url)) throw new ClipError('media_url must be an uploaded /media/… file or https URL');
      out.media_url = url;
      out.youtube_id = null;
    }
  }
  if (!partial || has('title')) {
    out.title = str(body.title, 255);
    if (!out.title) throw new ClipError('title is required');
  }
  if (!partial || has('rights')) {
    if (!RIGHTS.has(body.rights)) {
      throw new ClipError('rights is required: "own", "permission", "cc" or "other" — only add videos you are allowed to use');
    }
    out.rights = body.rights;
  }
  for (const [k, max] of [['speaker', 120], ['accent', 60], ['level', 20], ['rights_note', 500]]) {
    if (!partial || has(k)) out[k] = str(body[k], max);
  }
  if (!partial || has('duration_ms')) {
    const d = Number(body.duration_ms);
    out.duration_ms = Number.isFinite(d) && d > 0 ? Math.round(d) : null;
  }
  if (has('status')) {
    if (!STATUSES.has(body.status)) throw new ClipError('status must be "draft" or "published"');
    out.status = body.status;
  }
  return out;
}

function cleanSegment(seg, lang) {
  const start = Math.round(Number(seg.start_ms));
  const end = Math.round(Number(seg.end_ms));
  const t = str(seg.text, 1000);
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end <= start) {
    throw new ClipError(`Invalid timing on line "${(t || '').slice(0, 40)}"`);
  }
  if (end - start > 60000) throw new ClipError(`Line "${(t || '').slice(0, 40)}" is longer than 60 seconds — split it`);
  if (!t) throw new ClipError('Every line needs text');
  return {
    start_ms: start,
    end_ms: end,
    text: t,
    translation: str(seg.translation, 1000),
    romanization: str(seg.romanization, 1000),
    ...text.indexColumns(t, lang),
  };
}

// ── Public ───────────────────────────────────────────────────

const VIDEO_COLS = 'v.id AS video_id, v.lang, v.source, v.youtube_id, v.media_url, v.title, v.speaker, v.accent, v.level';

function shapeHit(r, query) {
  return {
    id: Number(r.id),
    start_ms: r.start_ms,
    end_ms: r.end_ms,
    text: r.text,
    translation: r.translation,
    romanization: r.romanization,
    highlight: query ? text.highlightRanges(r.text, query, r.lang) : [],
    video: {
      id: r.video_id, lang: r.lang, source: r.source, youtube_id: r.youtube_id,
      media_url: r.media_url, title: r.title, speaker: r.speaker, accent: r.accent, level: r.level,
    },
  };
}

/**
 * Search lines containing `q`. Short lines first (cleaner examples),
 * at most `perVideo` hits per video so one long video can't flood results.
 */
async function search({ q, lang, limit = 20, offset = 0, includeDrafts = false, perVideo = 3 }) {
  const code = text.langCode(lang);
  const plan = text.queryPlan(q, code);
  if (!plan) return { query: q || '', lang: code, total: 0, items: [], next_offset: null };
  const lim = Math.min(50, Math.max(1, Number(limit) || 20));
  const off = Math.min(CANDIDATE_LIMIT, Math.max(0, Number(offset) || 0));

  const where = [`s.${plan.column} LIKE ?`];
  const params = [`%${text.likeEscape(plan.needle)}%`];
  if (code !== 'und') { where.push('v.lang = ?'); params.push(code); }
  if (!includeDrafts) where.push("v.status = 'published'");
  const whereSql = where.join(' AND ');

  const [[{ total }]] = await db.query(
    `SELECT COUNT(*) AS total FROM clip_segments s JOIN clip_videos v ON v.id = s.video_id WHERE ${whereSql}`,
    params
  );
  // Portable across MySQL 5.7 / MariaDB (no window functions): take a
  // bounded candidate set, shortest lines first, then cap per video in JS.
  const [rows] = await db.query(
    `SELECT s.id, s.start_ms, s.end_ms, s.text, s.translation, s.romanization, ${VIDEO_COLS}
       FROM clip_segments s JOIN clip_videos v ON v.id = s.video_id
      WHERE ${whereSql}
      ORDER BY CHAR_LENGTH(s.text), s.id
      LIMIT ?`,
    [...params, CANDIDATE_LIMIT]
  );
  const cap = Math.max(1, Number(perVideo) || 3);
  const perVid = new Map();
  const capped = [];
  const overflow = [];
  for (const r of rows) {
    const n = perVid.get(r.video_id) || 0;
    perVid.set(r.video_id, n + 1);
    (n < cap ? capped : overflow).push(r);
  }
  // Variety first, then the rest so paging never loses results.
  const page = capped.concat(overflow).slice(off, off + lim);
  const items = page.map((r) => shapeHit(r, q));
  return {
    query: q, lang: code, total: Number(total), items,
    next_offset: off + lim < Math.min(Number(total), rows.length) ? off + lim : null,
  };
}

/** One line + `context` lines either side (for "show more context"). */
async function getSegment(id, { context = 0, includeDrafts = false } = {}) {
  const [[row]] = await db.query(
    `SELECT s.id, s.start_ms, s.end_ms, s.text, s.translation, s.romanization, v.status, ${VIDEO_COLS}
       FROM clip_segments s JOIN clip_videos v ON v.id = s.video_id WHERE s.id = ?`,
    [id]
  );
  if (!row || (!includeDrafts && row.status !== 'published')) return null;
  const out = shapeHit(row, null);
  const n = Math.min(5, Math.max(0, Number(context) || 0));
  if (n) {
    const [before] = await db.query(
      `SELECT id, start_ms, end_ms, text, translation, romanization FROM clip_segments
        WHERE video_id = ? AND start_ms < ? ORDER BY start_ms DESC LIMIT ?`,
      [row.video_id, row.start_ms, n]
    );
    const [after] = await db.query(
      `SELECT id, start_ms, end_ms, text, translation, romanization FROM clip_segments
        WHERE video_id = ? AND start_ms > ? ORDER BY start_ms ASC LIMIT ?`,
      [row.video_id, row.start_ms, n]
    );
    out.context = { before: before.reverse(), after };
  }
  return out;
}

/** Languages that have published clips, with line counts. */
async function languages() {
  const [rows] = await db.query(
    `SELECT v.lang, COUNT(DISTINCT v.id) AS videos, COUNT(s.id) AS line_count
       FROM clip_videos v LEFT JOIN clip_segments s ON s.video_id = v.id
      WHERE v.status = 'published' GROUP BY v.lang ORDER BY line_count DESC`
  );
  return rows.map((r) => ({ lang: r.lang, videos: Number(r.videos), lines: Number(r.line_count) }));
}

/** How many published lines contain each word — for vocabulary/studio badges. */
async function coverage(words, lang, { includeDrafts = false } = {}) {
  const out = {};
  for (const w of words.slice(0, 100)) {
    // eslint-disable-next-line no-await-in-loop
    const r = await search({ q: w, lang, limit: 1, includeDrafts });
    out[w] = r.total;
  }
  return out;
}

// ── Admin ────────────────────────────────────────────────────

async function listVideos({ lang, status, q, limit = 50, offset = 0 } = {}) {
  const where = ['1=1'];
  const params = [];
  if (lang) { where.push('v.lang = ?'); params.push(text.langCode(lang)); }
  if (status && STATUSES.has(status)) { where.push('v.status = ?'); params.push(status); }
  if (q) { where.push('v.title LIKE ?'); params.push(`%${text.likeEscape(String(q).slice(0, 100))}%`); }
  const [rows] = await db.query(
    `SELECT v.*, (SELECT COUNT(*) FROM clip_segments s WHERE s.video_id = v.id) AS line_count
       FROM clip_videos v WHERE ${where.join(' AND ')}
      ORDER BY v.updated_at DESC LIMIT ? OFFSET ?`,
    [...params, Math.min(200, Number(limit) || 50), Math.max(0, Number(offset) || 0)]
  );
  return rows.map((r) => ({ ...r, line_count: Number(r.line_count) }));
}

async function getVideo(id) {
  const [[video]] = await db.query('SELECT * FROM clip_videos WHERE id = ?', [id]);
  if (!video) return null;
  const [segments] = await db.query(
    `SELECT id, start_ms, end_ms, text, translation, romanization FROM clip_segments
      WHERE video_id = ? ORDER BY start_ms, id`,
    [id]
  );
  return { ...video, segments };
}

async function createVideo(body, userId) {
  const v = cleanVideo(body);
  if (v.status === 'published') v.status = 'draft'; // publish only once it has lines
  const [r] = await db.query('INSERT INTO clip_videos SET ?', [{ ...v, created_by: userId || null }]);
  return getVideo(r.insertId);
}

async function updateVideo(id, body) {
  const [[existing]] = await db.query('SELECT source FROM clip_videos WHERE id = ?', [id]);
  if (!existing) throw new ClipError('Video not found', 404);
  const v = cleanVideo({ source: existing.source, ...body }, { partial: true });
  if (!Object.prototype.hasOwnProperty.call(body, 'source')) delete v.source;
  if (v.status === 'published') {
    const [[{ n }]] = await db.query('SELECT COUNT(*) AS n FROM clip_segments WHERE video_id = ?', [id]);
    if (!n) throw new ClipError('Add subtitle lines before publishing');
  }
  if (v.lang) {
    // Search columns depend on the language — rebuild them.
    await reindex(id, v.lang);
  }
  if (Object.keys(v).length) await db.query('UPDATE clip_videos SET ? WHERE id = ?', [v, id]);
  return getVideo(id);
}

async function reindex(videoId, lang) {
  const [segs] = await db.query('SELECT id, text FROM clip_segments WHERE video_id = ?', [videoId]);
  for (const s of segs) {
    const cols = text.indexColumns(s.text, lang);
    // eslint-disable-next-line no-await-in-loop
    await db.query('UPDATE clip_segments SET text_norm = ?, text_compact = ? WHERE id = ?', [cols.text_norm, cols.text_compact, s.id]);
  }
}

async function deleteVideo(id) {
  const [r] = await db.query('DELETE FROM clip_videos WHERE id = ?', [id]);
  return r.affectedRows > 0;
}

/** Import an SRT/VTT file. mode 'replace' swaps all lines, 'append' adds. */
async function importSubtitles(videoId, { content, mode = 'replace', offset_ms = 0 }) {
  const [[video]] = await db.query('SELECT id, lang FROM clip_videos WHERE id = ?', [videoId]);
  if (!video) throw new ClipError('Video not found', 404);
  const cues = parseSubtitles(content, { offsetMs: Number(offset_ms) || 0 });
  if (!cues.length) throw new ClipError('No subtitle lines found — is this an .srt or .vtt file?');
  if (cues.length > MAX_SEGMENTS_PER_VIDEO) throw new ClipError(`Too many lines (max ${MAX_SEGMENTS_PER_VIDEO})`);
  const rows = cues.map((c) => cleanSegmentLenient(c, video.lang)).filter(Boolean);
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    if (mode === 'replace') await conn.query('DELETE FROM clip_segments WHERE video_id = ?', [videoId]);
    await insertSegments(conn, videoId, rows);
    await conn.commit();
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
  return { imported: rows.length, skipped: cues.length - rows.length };
}

// Imported files can contain the odd over-long cue — skip it rather than fail the file.
function cleanSegmentLenient(c, lang) {
  try { return cleanSegment(c, lang); } catch { return null; }
}

async function insertSegments(conn, videoId, rows) {
  for (let i = 0; i < rows.length; i += 500) {
    const chunk = rows.slice(i, i + 500).map((r) => [
      videoId, r.start_ms, r.end_ms, r.text, r.translation, r.romanization, r.text_norm, r.text_compact,
    ]);
    // eslint-disable-next-line no-await-in-loop
    await conn.query(
      `INSERT INTO clip_segments (video_id, start_ms, end_ms, text, translation, romanization, text_norm, text_compact)
       VALUES ?`,
      [chunk]
    );
  }
}

/**
 * Save the editor's lines: rows with an id are updated, rows without are
 * inserted, ids not sent are deleted. Lesson exercises keep a snapshot of
 * the line they use, so editing/deleting here never breaks a lesson.
 */
async function saveSegments(videoId, segments) {
  const [[video]] = await db.query('SELECT id, lang FROM clip_videos WHERE id = ?', [videoId]);
  if (!video) throw new ClipError('Video not found', 404);
  if (!Array.isArray(segments)) throw new ClipError('segments must be an array');
  if (segments.length > MAX_SEGMENTS_PER_VIDEO) throw new ClipError(`Too many lines (max ${MAX_SEGMENTS_PER_VIDEO})`);
  const cleaned = segments.map((s) => ({ id: s.id ? Number(s.id) : null, ...cleanSegment(s, video.lang) }));
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const keep = cleaned.filter((s) => s.id).map((s) => s.id);
    if (keep.length) {
      await conn.query('DELETE FROM clip_segments WHERE video_id = ? AND id NOT IN (?)', [videoId, keep]);
    } else {
      await conn.query('DELETE FROM clip_segments WHERE video_id = ?', [videoId]);
    }
    for (const s of cleaned.filter((x) => x.id)) {
      // eslint-disable-next-line no-await-in-loop
      await conn.query(
        `UPDATE clip_segments SET start_ms = ?, end_ms = ?, text = ?, translation = ?, romanization = ?,
                text_norm = ?, text_compact = ? WHERE id = ? AND video_id = ?`,
        [s.start_ms, s.end_ms, s.text, s.translation, s.romanization, s.text_norm, s.text_compact, s.id, videoId]
      );
    }
    const fresh = cleaned.filter((x) => !x.id);
    if (fresh.length) await insertSegments(conn, videoId, fresh);
    await conn.query('UPDATE clip_videos SET updated_at = NOW() WHERE id = ?', [videoId]);
    await conn.commit();
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
  return getVideo(videoId);
}

module.exports = {
  ClipError, youtubeId, cleanVideo, cleanSegment,
  search, getSegment, languages, coverage,
  listVideos, getVideo, createVideo, updateVideo, deleteVideo, importSubtitles, saveSegments,
};
