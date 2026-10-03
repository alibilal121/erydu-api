#!/usr/bin/env node
'use strict';
// Run from the live API root. Default is a read-only database/content preflight.
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { isDeepStrictEqual } = require('util');

const norm = value => String(value || '').normalize('NFKC')
  .replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/\s+/g, ' ').trim();

function loadBundle(root = __dirname) {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
  if (manifest.lessons.length !== 1 || manifest.lessons[0].id !== 'lesson-g12-bio-1-1-12' || manifest.lessons[0].title_ar !== 'الفجوات')
    throw new Error('Expected only the vacuoles lesson.');
  return manifest.lessons.map(entry => {
    if (path.basename(entry.filename) !== entry.filename) throw new Error('Invalid manifest filename');
    const bytes = fs.readFileSync(path.join(root, entry.filename));
    if (crypto.createHash('sha256').update(bytes).digest('hex') !== entry.sha256)
      throw new Error('Content hash mismatch: ' + entry.filename);
    const content = JSON.parse(bytes.toString('utf8'));
    if (content.blocks.some(b => !['paragraph','heading','custom.callout','custom.video','custom.image','divider'].includes(b.type)))
      throw new Error('This lesson must contain explanations and media only.');
    return { ...entry, content };
  });
}

function resolveTargets(entries, rows) {
  return entries.map(entry => {
    const aliases = [entry.title_ar];
    const candidates = rows.filter(row => aliases.some(title => norm(row.title_ar) === norm(title)));
    if (candidates.length !== 1)
      throw new Error(`Expected exactly one lesson titled "${entry.title_ar}" in ${entry.unit_id}; found ${candidates.length}. No changes made.`);
    const row = candidates[0];
    if (row.id !== entry.id) throw new Error('Unexpected lesson ID; nothing imported.');
    if (row.unit_id !== entry.unit_id || row.grade_id !== 'grade-12' || row.subject_id !== 'sub-biology')
      throw new Error('Unexpected curriculum path: ' + row.id);
    if (row.status === 'archived') throw new Error('Refusing to overwrite archived lesson: ' + row.id);
    // Require the verified live ID, Arabic title, and curriculum path.
    return { ...entry, target_id: row.id };
  });
}

function currentValidators(apiRoot) {
  const src = fs.readFileSync(path.join(apiRoot, 'services/school/curriculumService.js'), 'utf8');
  const begin = src.indexOf('const ALLOWED_BLOCK_TYPES');
  const end = src.indexOf('const uuid');
  const flagsBegin = src.indexOf('const _EX_BLOCKS');
  const flagsEnd = src.indexOf('// ── Computed lesson status');
  if (begin < 0 || end <= begin || flagsBegin < 0 || flagsEnd <= flagsBegin)
    throw new Error('Cannot extract current server validators; nothing imported.');
  return {
    validate: new Function(src.slice(begin, end) + ';return validateLessonContent;')(),
    flags: new Function(src.slice(flagsBegin, flagsEnd) + ';return computeLessonFlags;')(),
  };
}

async function runImport({ db, entries, validate, flags, mode = 'check', backupRoot, log = console.log }) {
  if (!['check', 'draft', 'publish'].includes(mode)) throw new Error('Unknown import mode');
  for (const entry of entries) {
    const errors = validate(entry.content);
    if (errors.length) throw new Error(entry.filename + ': ' + errors.join('; '));
    if (JSON.stringify(entry.content).length > 1024 * 1024) throw new Error('Lesson too large');
  }
  const [locations] = await db.query(`
    SELECT l.id, l.unit_id, l.status, t.grade_id, t.subject_id,
           COALESCE(NULLIF(TRIM(l.title_ar), ''), tr.trans_value) AS title_ar
    FROM school_lessons l
    JOIN school_units u ON u.id = l.unit_id
    JOIN school_terms t ON t.id = u.term_id
    LEFT JOIN translations tr
      ON tr.trans_key = CONCAT('school.lesson.', l.id, '.title') AND tr.lang_code = 'ar'
    WHERE l.unit_id = ? ORDER BY l.rank_order, l.id`, ['unit-g12-bio-1-1']);
  let targets;
  try { targets = resolveTargets(entries, locations); }
  catch (e) {
    log('Available lessons: ' + JSON.stringify(locations.map(r => ({id:r.id,title_ar:r.title_ar,status:r.status}))));
    throw e;
  }
  targets.forEach(t => log(`${t.title_ar}: ${t.target_id} (${t.blocks} blocks)`));
  if (mode === 'check') {
    log('CHECK PASS. Read-only; no database changes.');
    return { mode, targets };
  }
  const connection = await db.getConnection();
  let transaction = false;
  try {
    await connection.beginTransaction(); transaction = true;
    const ids = targets.map(t => t.target_id);
    const [before] = await connection.query('SELECT * FROM school_lessons WHERE id IN (?) FOR UPDATE', [ids]);
    if (before.length !== targets.length || before.some(r => r.unit_id !== 'unit-g12-bio-1-1' || r.status === 'archived'))
      throw new Error('Targets changed after preflight; transaction stopped.');
    const dir = backupRoot || path.join(os.homedir(), 'backups');
    fs.mkdirSync(dir, {recursive:true, mode:0o700});
    const backup = path.join(dir, `biology-vacuoles-before-${mode}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}.json`);
    fs.writeFileSync(backup, JSON.stringify({created_at:new Date().toISOString(),mode,rows:before},null,2), {mode:0o600,flag:'wx'});
    log('Backup: ' + backup);
    for (const target of targets) {
      const text = JSON.stringify(target.content);
      let query, args;
      if (mode === 'publish') {
        const f = flags(target.content);
        query = `UPDATE school_lessons SET content_json = ?, content_json_published = ?,
          status = 'published', published_at = NOW(), exercise_block_count = ?,
          has_custom_layout = ?, updated_at = NOW() WHERE id = ?`;
        args = [text, text, f.exercise_block_count, f.has_custom_layout, target.target_id];
      } else {
        query = 'UPDATE school_lessons SET content_json = ?, updated_at = NOW() WHERE id = ?';
        args = [text, target.target_id];
      }
      await connection.query(query, args);
    }
    const [after] = await connection.query('SELECT id, content_json, content_json_published, status FROM school_lessons WHERE id IN (?)', [ids]);
    const parsed = value => typeof value === 'string' ? JSON.parse(value) : value;
    for (const t of targets) {
      const row = after.find(r => r.id === t.target_id);
      if (!row || !isDeepStrictEqual(parsed(row.content_json), t.content))
        throw new Error('Draft readback mismatch: ' + t.target_id);
      if (mode === 'publish' && (row.status !== 'published' || !isDeepStrictEqual(parsed(row.content_json_published), t.content)))
        throw new Error('Published readback mismatch: ' + t.target_id);
    }
    await connection.commit(); transaction = false;
    log(`SUCCESS: ${targets.length} lesson ${mode === 'publish' ? 'published' : 'saved as draft'}.`);
    targets.forEach(t => log(`${t.target_id}: ${t.blocks} ${mode === 'publish' ? 'published' : 'draft'} blocks`));
    return { mode, targets, backup };
  } catch (e) {
    if (transaction) await connection.rollback();
    throw e;
  } finally { connection.release(); }
}

function installMedia(apiRoot, write) {
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname,'manifest.json'),'utf8'));
  if (manifest.media_path !== '/api/uploads/school/biology-vacuoles-v1/') throw new Error('Unexpected media path');
  const mediaRoot = path.join(apiRoot,'public/uploads/school/biology-vacuoles-v1');
  const digest = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
  const videos = ['contractile-vacuole.mp4','food-vacuole.mp4'];
  if (!videos.every(name => manifest.media.some(a => a.filename === name))) throw new Error('Required video missing');
  for (const asset of manifest.media) {
    if (path.basename(asset.filename) !== asset.filename || !/\.(mp4|jpg)$/.test(asset.filename)) throw new Error('Invalid media filename');
    const source = path.join(__dirname,'media',asset.filename);
    if (digest(fs.readFileSync(source)) !== asset.sha256) throw new Error('Media hash mismatch: '+asset.filename);
    const destination = path.join(mediaRoot,asset.filename);
    if (fs.existsSync(destination) && digest(fs.readFileSync(destination)) !== asset.sha256)
      throw new Error('Existing media differs; nothing overwritten: '+destination);
  }
  if (write) {
    fs.mkdirSync(mediaRoot,{recursive:true,mode:0o755});
    for (const asset of manifest.media) {
      const destination=path.join(mediaRoot,asset.filename);
      if (!fs.existsSync(destination)) {
        fs.copyFileSync(path.join(__dirname,'media',asset.filename),destination,fs.constants.COPYFILE_EXCL);
        fs.chmodSync(destination,0o644);
      }
    }
    console.log('Media installed: '+mediaRoot);
  } else console.log('Media hashes verified. Read-only.');
}

async function main() {
  const args = process.argv.slice(2);
  if (args.some(a => !['--check','--draft','--publish'].includes(a)) || args.length > 1)
    throw new Error('Usage: node import-lessons.cjs [--check | --draft | --publish]');
  const mode = args[0] === '--publish' ? 'publish' : args[0] === '--draft' ? 'draft' : 'check';
  const apiRoot = process.cwd();
  require(path.join(apiRoot, 'node_modules/dotenv')).config();
  const db = require(path.join(apiRoot, 'config/database.js'));
  try {
    const [database] = await db.query('SELECT DATABASE() AS database_name');
    console.log('Database:', database[0].database_name);
    const entries = loadBundle();
    installMedia(apiRoot, mode !== 'check');
    await runImport({db,entries,...currentValidators(apiRoot),mode});
  } finally { await db.end(); }
}

module.exports = {loadBundle, resolveTargets, currentValidators, runImport, installMedia};
if (require.main === module) main().catch(e => { console.error(e.message); process.exitCode = 1; });
