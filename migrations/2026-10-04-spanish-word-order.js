'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const IDS = new Set(Array.from({length:12}, (_, u) => Array.from({length:4}, (_, l) => `spa-a1-u${String(u+1).padStart(2,'0')}-l${String(l+1).padStart(2,'0')}-ex09`)).flat());
const parseOptions = (value) => typeof value === 'string' ? JSON.parse(value) : value;
const normalize = (value) => String(value).normalize('NFC').toLowerCase().replace(/[¿¡?!.,;:"“”«»()]/g, ' ').replace(/\s+/g, ' ').trim();

function repair(row) {
  if (!IDS.has(row.id) || row.type !== 'sentence-builder') return null;
  const old = parseOptions(row.options);
  if (!Array.isArray(old) || !old.every((word) => typeof word === 'string' && word.trim())) throw Error('Unsupported tile format: ' + row.id);
  const answer = row.correct_answer;
  if (typeof answer !== 'string') throw Error('Missing answer: ' + row.id);
  const tokens = answer.split(' ');
  if (tokens.length < 2 || tokens.some((token) => !token) || tokens.join(' ') !== answer) throw Error('Manual segmentation needed: ' + row.id);
  // Existing tiles must represent the same authored content. The previous
  // email repair is accepted, but arbitrary additions/removals are not.
  const comparable = (words) => words.map(normalize).sort().join('|');
  if (comparable(old) !== comparable(tokens)) throw Error('Tile/answer meaning guard mismatch: ' + row.id);
  let after = [...tokens].sort((a,b) => crypto.createHash('sha256').update(row.id+'|'+a).digest('hex').localeCompare(crypto.createHash('sha256').update(row.id+'|'+b).digest('hex')));
  if (after.join(' ') === answer) after = [...after.slice(1), after[0]];
  return {id:row.id, before_type:row.type, before_options:typeof row.options === 'string' ? row.options : JSON.stringify(old), after_type:'word-order', after_options:JSON.stringify(after), correct_answer:answer};
}

function inspect(rows) {
  if (rows.length !== 504 || new Set(rows.map((row) => row.id)).size !== 504) throw Error('Unexpected Spanish course size/IDs');
  if ([...IDS].some((id) => !rows.some((row) => row.id === id))) throw Error('Missing expected construction exercise');
  if (rows.some((row) => IDS.has(row.id) && !['word-order','sentence-builder'].includes(row.type))) throw Error('Unexpected construction exercise type');
  if (rows.some((row) => row.type === 'sentence-builder' && !IDS.has(row.id))) throw Error('Unlisted sentence-builder exercise');
  return rows.map(repair).filter(Boolean);
}

async function run(db, mode = '--check', backupDir) {
  if (!['--check','--apply','--restore'].includes(mode)) throw Error('Unknown mode');
  const conn = await db.getConnection();
  const writing = mode !== '--check';
  try {
    if (writing) await conn.beginTransaction();
    const [rows] = await conn.query('SELECT e.id,e.type,e.options,e.correct_answer FROM exercises e JOIN lessons l ON l.id=e.lesson_id JOIN units u ON u.id=l.unit_id WHERE u.course_id=?' + (writing ? ' FOR UPDATE' : ''), ['spanish-explorer']);
    const changes = mode === '--restore' ? JSON.parse(fs.readFileSync(path.join(backupDir || '', 'spanish-word-order-before.json'),'utf8')).changes : inspect(rows);
    if (!Array.isArray(changes) || changes.some((change) => !IDS.has(change.id))) throw Error('Invalid backup change list');
    if (mode === '--apply' && changes.length) {
      if (!backupDir || !fs.statSync(backupDir).isDirectory()) throw Error('Existing backup directory required');
      fs.writeFileSync(path.join(backupDir,'spanish-word-order-before.json'), JSON.stringify({course:'spanish-explorer',changes},null,2), {flag:'wx',mode:0o600});
    }
    if (writing) {
      for (const change of changes) {
        const restoring = mode === '--restore';
        const row = rows.find((item) => item.id === change.id);
        const expectedType = restoring ? change.after_type : change.before_type;
        const expectedOptions = restoring ? change.after_options : change.before_options;
        if (!row || row.type !== expectedType || JSON.stringify(parseOptions(row.options)) !== JSON.stringify(parseOptions(expectedOptions)) || row.correct_answer !== change.correct_answer) throw Error('Concurrent change guard: '+change.id);
        const [result] = await conn.query('UPDATE exercises SET type=?,options=? WHERE id=?', [restoring ? change.before_type : change.after_type, restoring ? change.before_options : change.after_options, change.id]);
        if (result.affectedRows !== 1) throw Error('Unexpected update count: '+change.id);
      }
      await conn.commit();
    }
    return {course:'spanish-explorer',mode,changed:changes.length,applied:writing,backup: mode === '--apply' && changes.length ? path.join(backupDir,'spanish-word-order-before.json') : null};
  } catch (error) { if (writing) await conn.rollback(); throw error; }
  finally { conn.release(); }
}

if (require.main === module) {
  const [dbModule, mode, backupDir] = process.argv.slice(2);
  if (!dbModule || !['--check','--apply','--restore'].includes(mode)) throw Error('Usage: DB_MODULE --check|--apply|--restore [BACKUP_DIRECTORY]');
  const db = require(path.resolve(dbModule));
  run(db,mode,backupDir).then((report) => console.log(JSON.stringify(report))).catch((error) => {console.error(error.code || error.message);process.exitCode=1;}).finally(() => db.end());
}
module.exports = {repair,inspect,run,IDS};
