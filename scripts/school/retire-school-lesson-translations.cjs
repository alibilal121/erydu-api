#!/usr/bin/env node
'use strict';

/**
 * Retire duplicate language bodies embedded in school_lessons.content_json
 * and school_lessons.content_json_published.
 *
 * Usage (in the backend application checkout, with DB credentials loaded):
 *   node scripts/school/retire-school-lesson-translations.cjs --check
 *   node scripts/school/retire-school-lesson-translations.cjs --publish
 *
 * - Only school_lessons. NEVER touches the independent language-learning
 *   course tables, lessons, exercises or student progress.
 * - Keep a single Arabic body at the top level; remove legacy i18n variants.
 * - Back up entire original rows (including all language variants) before
 *   any database modification.
 * - All updates are transactional and guarded against concurrent edits.
 * - If a non-Arabic translation is the ONLY authored content, refuse to
 *   publish rather than silently destroying it.
 */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
require('dotenv').config();
const db = require('../../config/database');

const publish = process.argv.includes('--publish');
if (process.argv.includes('--check') === publish) {
  console.error('Pass exactly one of --check or --publish.');
  process.exit(2);
}

const isRecord = x => x && typeof x === 'object' && !Array.isArray(x);
const parse = x => {
  if (x == null) return null;
  const v = typeof x === 'string' ? JSON.parse(x) : x;
  if (!isRecord(v)) throw Error('Lesson JSON is not an object.');
  return v;
};
const hasBody = content =>
  isRecord(content) &&
  ((Array.isArray(content.blocks) && content.blocks.length > 0) ||
   (isRecord(content.layout) &&
    typeof content.layout.html === 'string' &&
    content.layout.html.trim().length > 0));

function canonicalize(raw, id, column, counts) {
  const doc = parse(raw);
  if (!doc || !isRecord(doc.i18n)) return { changed: false, value: raw };
  const variants = doc.i18n;
  for (const key of Object.keys(variants)) {
    counts[key] = (counts[key] || 0) + 1;
  }
  const arabic = isRecord(variants.ar) ? variants.ar : null;
  const topBody = hasBody(doc);
  const arabicBody = hasBody(arabic);
  const foreignOnly = Object.entries(variants).some(([key, item]) =>
    key !== 'ar' && hasBody(item));
  if (!topBody && !arabicBody && foreignOnly) {
    throw Error(id + '/' + column +
      ': only a non-Arabic variant contains authored content. Manual review required.');
  }

  // Arabic is the authored canonical variant when available.
  // Preserve any existing unrelated metadata (including source references).
  const next = { ...doc };
  if (arabicBody) {
    next.blocks = arabic.blocks;
    next.layout = arabic.layout == null ? (doc.layout || null) : arabic.layout;
  }
  // Empty draft content is fine: it is not a published authored lesson.
  delete next.i18n;
  return { changed: true, value: JSON.stringify(next) };
}
function same(a, b) {
  return JSON.stringify(parse(a)) === JSON.stringify(parse(b));
}

async function main() {
  const [rows] = await db.query(
    "SELECT id, title_ar, status, content_json, content_json_published " +
    "FROM school_lessons WHERE " +
    "JSON_CONTAINS_PATH(content_json, 'one', '$.i18n') OR " +
    "JSON_CONTAINS_PATH(content_json_published, 'one', '$.i18n') " +
    "ORDER BY id"
  );

  const count = {};
  const planned = [];
  let published = 0;
  const blocked = [];
  for (const row of rows) {
    try {
      const draft = canonicalize(row.content_json, row.id, 'content_json', count);
      const live = canonicalize(row.content_json_published, row.id, 'content_json_published', count);
      if (draft.changed || live.changed) {
        planned.push({ id: row.id, before: row, draft, live });
        if (row.status === 'published') published++;
      }
    } catch (e) {
      blocked.push({ id: row.id, reason: e.message });
    }
  }

  console.log(JSON.stringify({
    mode: publish ? 'PUBLISH' : 'CHECK ONLY',
    totalWithLegacyI18n: rows.length,
    readyToClean: planned.length,
    publishedAffected: published,
    variantsSeenByLanguageAndSnapshot: count,
    blocked,
    note: 'No lessons, student progress or learning-language courses will be deleted.',
  }, null, 2));

  if (blocked.length) throw Error(
    'Blocked ambiguous records detected. Database is unchanged; review records first.'
  );
  if (!publish) return;
  if (planned.length === 0) {
    console.log('Nothing to clean. No changes made.');
    return;
  }

  const directory = path.join(process.env.HOME || process.cwd(),
    'backups', 'school-lessons-single-language');
  fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backup = path.join(directory, 'before-' + timestamp + '.json');
  const snapshot = JSON.stringify({
    purpose: 'Restore original school_lessons language variants',
    takenAt: new Date().toISOString(),
    records: planned.map(p => p.before),
  }, null, 2) + '\n';
  fs.writeFileSync(backup, snapshot, { encoding: 'utf8', mode: 0o600, flag: 'wx' });
  const digest = crypto.createHash('sha256').update(snapshot).digest('hex');
  console.log('BACKUP: ' + backup + ' sha256=' + digest);

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    for (const p of planned) {
      const [locked] = await conn.query(
        'SELECT content_json, content_json_published FROM school_lessons WHERE id=? FOR UPDATE',
        [p.id]
      );
      if (locked.length !== 1 ||
          !same(locked[0].content_json, p.before.content_json) ||
          !same(locked[0].content_json_published, p.before.content_json_published)) {
        throw Error('Concurrent change detected for ' + p.id + '. No updates committed.');
      }
      const [res] = await conn.query(
        'UPDATE school_lessons SET content_json=?, content_json_published=? WHERE id=?',
        [p.draft.changed ? p.draft.value : p.before.content_json,
         p.live.changed ? p.live.value : p.before.content_json_published,
         p.id]
      );
      if (res.affectedRows !== 1) {
        throw Error('Unexpected update count at ' + p.id + '. No updates committed.');
      }
    }
    // Verify none of the targeted IDs retains a translated JSON body.
    for (const p of planned) {
      const [after] = await conn.query(
        "SELECT JSON_CONTAINS_PATH(content_json,'one','$.i18n') AS draft_translation, " +
        "JSON_CONTAINS_PATH(content_json_published,'one','$.i18n') AS published_translation " +
        "FROM school_lessons WHERE id=?", [p.id]);
      if (Number(after[0].draft_translation) || Number(after[0].published_translation)) {
        throw Error('Cleanup verification failed for ' + p.id);
      }
    }
    await conn.commit();
    console.log('COMMITTED: ' + planned.length +
      ' school lessons now have only canonical Arabic content.');
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

main().catch(e => {
  console.error('ERROR:', e.message);
  process.exitCode = 1;
}).finally(async () => {
  await db.end();
});
