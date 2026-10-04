#!/usr/bin/env node
/**
 * Audit a language course draft (the JSON from a course export or an agent report).
 * Read-only: no database, no network. Prints problems per lesson and exits 1 if any.
 *
 *   node scripts/audit-course-draft.js path/to/file.md|file.json
 *
 * Rules (see docs/agents/specs/language-course-quality-gate.md):
 *   R1 multiple-choice / listening / fill-blank / true-false: correct_answer is one of the options
 *   R2 no duplicate options
 *   R3 word-order / sentence-builder: the tiles are exactly the words of the answer
 *   R4 match: an even number of options (pairs)
 *   R5 listening has an audio_url; speaking has an answer to say
 *   R6 the hint does not contain the answer (except speaking)
 *   R7 10-12 exercises per lesson, ids unique
 *   R9 true-false answers are balanced (not almost all true)
 *   R10 hints are not the same sentence repeated 10+ times
 *   R8 only types the app can play (APP_TYPES); other types are reported as WARN
 */
const fs = require('fs');

const APP_TYPES = new Set(['multiple-choice', 'listening', 'fill-blank', 'true-false', 'word-order', 'match', 'matching', 'speaking', 'speak', 'clip']);
const WEB_ONLY = new Set(['sentence-builder', 'unscramble', 'word-guess', 'word-search', 'crossword', 'spin-wheel']);

const norm = (s) => String(s == null ? '' : s).toLowerCase().normalize('NFC').replace(/[¿¡?!.,;:"“”«»()]/g, ' ').replace(/\s+/g, ' ').trim();
const words = (s) => norm(s).split(' ').filter(Boolean).sort().join('|');

function load(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const m = /```json\n([\s\S]*?)\n```/.exec(raw);
  return JSON.parse(m ? m[1] : raw);
}
const opts = (e) => {
  let o = e.options;
  if (typeof o === 'string') { try { o = JSON.parse(o); } catch { return null; } }
  return Array.isArray(o) ? o : null;
};

function validWordTiles(e, options) {
  if (!Array.isArray(options) || options.length < 2 ||
      !options.every(t => typeof t === 'string' && t.trim())) return false;
  let metadata = e.metadata;
  if (typeof metadata === 'string') { try { metadata = JSON.parse(metadata); } catch { return false; } }
  const tokens = metadata?.word_order_tokens;
  if (tokens !== undefined) {
    if (!Array.isArray(tokens) || tokens.length < 2 ||
        !tokens.every(t => typeof t === 'string' && t.trim())) return false;
    const multiset = values => values.map(norm).sort();
    if (JSON.stringify(multiset(options)) !== JSON.stringify(multiset(tokens))) return false;
    const answer = String(e.correct_answer ?? '');
    // Explicit Japanese/Chinese tiles supply word boundaries absent from the written answer.
    // Spaced languages retain their spaces: metadata must not silently merge words.
    if (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(answer) && !/\s/.test(answer)) {
      const compact = value => norm(value).replace(/\s+/g, '');
      return compact(tokens.join('')) === compact(answer);
    }
    return norm(tokens.join(' ')) === norm(answer);
  }
  // Chinese has no word spaces. Validate a complete arrangement of the supplied tiles,
  // rather than pretending every sentence is a single word.
  if (/\p{Script=Han}/u.test(String(e.correct_answer)) && !/\s/.test(String(e.correct_answer))) {
    if (options.length > 20 || !options.every(t => typeof t === 'string' && t.trim())) return false;
    const compact = value => norm(value).replace(/\s+/g, '');
    const target = compact(e.correct_answer), tiles = options.map(compact);
    if (tiles.some(t => !t) || tiles.reduce((n,t) => n+t.length,0) !== target.length) return false;
    const failed = new Set();
    function visit(position, used) {
      if (position === target.length) return used === (1 << tiles.length) - 1;
      const key = position + ':' + used;
      if (failed.has(key)) return false;
      for (let i=0;i<tiles.length;i++) if (!(used & (1 << i)) && target.startsWith(tiles[i],position) &&
          visit(position+tiles[i].length,used | (1 << i))) return true;
      failed.add(key); return false;
    }
    return visit(0,0);
  }
  return words(options.join(' ')) === words(e.correct_answer);
}

function auditExercise(e) {
  const out = [];
  const t = e.type; const o = opts(e); const a = e.correct_answer;
  if (['multiple-choice', 'listening', 'fill-blank'].includes(t)) {
    if (!o || o.length < 2) out.push(['FAIL', 'R1', 'needs at least 2 options']);
    else if (!o.map(norm).includes(norm(a))) out.push(['FAIL', 'R1', `answer "${a}" is not among the options`]);
  }
  if (t === 'true-false' && !['true', 'false', 'verdadero', 'falso'].includes(norm(a)) && !(o && o.map(norm).includes(norm(a)))) out.push(['FAIL', 'R1', `true-false answer "${a}" not true/false`]);
  if (o && ['match','matching'].includes(t)) {
    const left = o.filter((_,i) => i%2===0), right = o.filter((_,i) => i%2===1);
    if (new Set(left.map(norm)).size !== left.length || new Set(right.map(norm)).size !== right.length)
      out.push(['FAIL','R2','duplicate labels within a matching column']);
  } else if (o && !['word-order','sentence-builder'].includes(t) && new Set(o.map(norm)).size !== o.length)
    out.push(['FAIL', 'R2', 'duplicate options']);
  if (['word-order', 'sentence-builder'].includes(t) && !validWordTiles(e, o)) out.push(['FAIL', 'R3', 'tiles are not exactly the words of the answer']);
  if (['match', 'matching'].includes(t) && (!o || o.length % 2 || o.length < 4)) out.push(['FAIL', 'R4', 'match needs an even number of options (at least 2 pairs)']);
  if (t === 'listening' && !e.audio_url) out.push(['FAIL', 'R5', 'listening without audio_url']);
  if (['speaking', 'speak'].includes(t) && !String(a || '').trim()) out.push(['FAIL', 'R5', 'speaking without a target sentence']);
  if (!['speaking', 'speak'].includes(t) && e.hint && norm(a).length >= 4 && norm(e.hint).includes(norm(a)) && t !== 'match') out.push(['WARN', 'R6', 'hint contains the answer']);
  let metadata = e.metadata;
  if (typeof metadata === 'string') { try { metadata = JSON.parse(metadata); } catch { metadata = null; } }
  const arabicHint = metadata?.ar?.hint;
  if (!['speaking','speak','match','matching'].includes(t) && typeof arabicHint === 'string' &&
      norm(a).length >= 4 && norm(arabicHint).includes(norm(a))) out.push(['WARN','R6','Arabic hint contains the answer']);
  if (WEB_ONLY.has(t)) out.push(['WARN', 'R8', `type "${t}" is not played by the Flutter app (falls back to a multiple-choice view)`]);
  else if (!APP_TYPES.has(t)) out.push(['WARN', 'R8', `unknown type "${t}"`]);
  return out;
}

function main() {
  const file = process.argv[2];
  if (!file) { console.error('usage: node scripts/audit-course-draft.js <file>'); process.exit(2); }
  const d = load(file);
  const units = d.units || (d.course && d.course.units) || [];
  const seen = new Set(); let fails = 0; let warns = 0; let lessons = 0; const bad = [];
  for (const u of units) for (const l of (u.lessons || [])) {
    lessons++;
    const ex = l.exercises || []; const issues = [];
    if (ex.length < 10 || ex.length > 12) issues.push(['WARN', 'R7', `${ex.length} exercises (expected 10-12)`]);
    for (const e of ex) {
      if (seen.has(e.id)) issues.push(['FAIL', 'R7', `duplicate id ${e.id}`]); seen.add(e.id);
      for (const [lvl, rule, msg] of auditExercise(e)) issues.push([lvl, rule, `${e.id}: ${msg}`]);
    }
    const f = issues.filter((i) => i[0] === 'FAIL').length; const w = issues.length - f;
    fails += f; warns += w;
    if (issues.length) bad.push({ lesson: `${u.title} / ${l.title} (${l.id})`, f, w, issues });
  }
  console.log(`Audited ${units.length} units, ${lessons} lessons.`);
  for (const b of bad) {
    console.log(`\n${b.f ? 'FAIL' : 'WARN'}  ${b.lesson}  [${b.f} fail, ${b.w} warn]`);
    b.issues.filter((i) => i[0] === 'FAIL').slice(0, 6).forEach((i) => console.log(`   ${i[1]} ${i[2]}`));
  }
  // Course-level checks (R9, R10)
  const all = units.flatMap((u) => (u.lessons || []).flatMap((l) => l.exercises || []));
  const tf = all.filter((e) => e.type === 'true-false');
  const tfTrue = tf.filter((e) => norm(e.correct_answer) === 'true').length;
  if (tf.length >= 6 && (tfTrue / tf.length > 0.7 || tfTrue / tf.length < 0.3)) { warns++; console.log(`\nWARN  R9 true-false answers are unbalanced: ${tfTrue} true of ${tf.length}`); }
  const hints = {}; all.forEach((e) => { if (e.hint) hints[e.hint] = (hints[e.hint] || 0) + 1; });
  Object.entries(hints).filter(([, n]) => n >= 10).forEach(([h, n]) => { warns++; console.log(`WARN  R10 the same hint is used ${n} times: "${h}"`); });
  const cleanLessons = lessons - bad.filter((b) => b.f).length;
  console.log(`\nSUMMARY: ${fails} failures, ${warns} warnings. Lessons with no failure: ${cleanLessons}/${lessons}.`);
  process.exit(fails ? 1 : 0);
}
if (require.main === module) main();
module.exports = { auditExercise, validWordTiles };
