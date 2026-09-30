#!/usr/bin/env node
/**
 * HSK1 audio clips: one MP3 per unique Chinese text, served from realtime.erydu.com/media/audio/hsk1/.
 *
 * The first HSK1 seed pointed every exercise at api.streamelements.com, which now answers 401.
 * These clips replace it. File names come from the text itself, so the same text always maps to the
 * same file and the seed, the generator and the database update agree without a lookup table.
 *
 *   node scripts/hsk1-audio.js --list                      JSON [{text, file, url}] of every clip the seed needs
 *   node scripts/hsk1-audio.js --urls --dir <folder>       dry run: which database links would change
 *   node scripts/hsk1-audio.js --urls --dir <folder> --apply   change them (one transaction; back up first)
 *
 * --urls only rewrites a link when its MP3 already exists (and is not empty) in <folder>, so nothing
 * is ever pointed at a missing file. Only HSK1 rows (lessons 'hsk1-%', vocabulary 'hsk1-v%') are touched.
 * Safe to run twice.
 */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://realtime.erydu.com/media/audio/hsk1/';
const OLD_TTS = /^https:\/\/api\.streamelements\.com\/kappa\/v2\/speech\b/i;
const MIN_BYTES = 1000; // a real spoken clip is always bigger than this

const clipFile = (text) => `${crypto.createHash('sha1').update(String(text), 'utf8').digest('hex').slice(0, 12)}.mp3`;
const clipUrl = (text) => BASE_URL + clipFile(text);
const textOfOldUrl = (url) => {
  if (typeof url !== 'string' || !OLD_TTS.test(url)) return null;
  try { return new URL(url).searchParams.get('text') || null; } catch { return null; }
};

/** Every unique text the seed needs audio for (rows carry it as `audio_text`). */
function clips() {
  const { buildContent } = require('./seed-hsk1');
  const c = buildContent();
  const texts = new Set();
  for (const row of [...c.vocabulary, ...c.exercises]) if (row.audio_text) texts.add(row.audio_text);
  return [...texts].sort().map((text) => ({ text, file: clipFile(text), url: clipUrl(text) }));
}

async function updateUrls({ dir, apply }) {
  const db = require('../config/database');
  const conn = await db.getConnection();
  const exists = (text) => {
    try { return fs.statSync(path.join(dir, clipFile(text))).size >= MIN_BYTES; } catch { return false; }
  };
  const targets = [
    { table: 'exercises', where: "lesson_id LIKE 'hsk1-%'" },
    { table: 'vocabulary', where: "id LIKE 'hsk1-v%'" },
  ];
  try {
    await conn.beginTransaction();
    let changed = 0;
    const missing = new Set();
    for (const t of targets) {
      const [rows] = await conn.query(`SELECT id, audio_url FROM ${t.table} WHERE ${t.where} AND audio_url LIKE 'https://api.streamelements.com/%'`);
      let will = 0;
      let none = 0;
      for (const r of rows) {
        const text = textOfOldUrl(r.audio_url);
        if (!text) { none += 1; continue; }
        if (!exists(text)) { missing.add(text); continue; }
        will += 1;
        if (apply) {
          const [res] = await conn.query(`UPDATE ${t.table} SET audio_url = ? WHERE id = ? AND audio_url = ?`, [clipUrl(text), r.id, r.audio_url]);
          changed += res.affectedRows;
        }
      }
      console.log(`${t.table}: ${rows.length} old link(s); ${apply ? 'updating' : 'would update'} ${will}; unreadable links: ${none}`);
    }
    console.log(`clips still missing from ${dir}: ${missing.size}${missing.size ? ' -> ' + [...missing].slice(0, 10).join(' ') : ''}`);
    if (apply) { await conn.commit(); console.log(`Done: ${changed} row(s) updated.`); }
    else { await conn.rollback(); console.log('Dry run only: nothing changed.'); }
  } catch (e) {
    await conn.rollback().catch(() => {});
    console.error('Failed, nothing was changed:', e.message);
    process.exitCode = 1;
  } finally {
    conn.release();
    if (typeof db.end === 'function') await db.end().catch(() => {});
  }
}

module.exports = { BASE_URL, clipFile, clipUrl, textOfOldUrl, clips };

if (require.main === module) {
  const args = process.argv.slice(2);
  const flag = (n) => args.includes(n);
  const val = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
  if (flag('--list')) {
    console.log(JSON.stringify(clips(), null, 1));
  } else if (flag('--urls')) {
    const dir = val('--dir');
    if (!dir) { console.error('--urls needs --dir <folder with the mp3 files>'); process.exit(1); }
    updateUrls({ dir: path.resolve(dir), apply: flag('--apply') });
  } else {
    console.error('Use --list, or --urls --dir <folder> [--apply]');
    process.exit(1);
  }
}
