#!/usr/bin/env node
/**
 * Restructure `chinese-basics` into the HSK 2.0 Level 1 syllabus (HSK1 pilot).
 *
 *   node scripts/seed-hsk1.js --print     offline: validate data, print the content (no DB)
 *   node scripts/seed-hsk1.js             DRY RUN (default): read the DB, print every row
 *                                         that would be inserted, changed or deleted
 *   node scripts/seed-hsk1.js --apply     do it, in one transaction
 *
 * Content: 150 words (asserted equal to the official list in scripts/data/hsk1.js),
 * 11 units, teaching lessons + one checkpoint per unit. Exercise schema is unchanged;
 * the only new type is `speak`. Every exercise carries `metadata.vocab_ids` so the
 * review queue (services/vocabReviewService.js) knows which words it practises.
 *
 * Existing learners: completed old lessons are mapped to the HSK1 lessons that cover
 * the same words (OLD_LESSON_MAP); checkpoints are never granted by mapping; XP is
 * not touched. Old units/lessons/exercises, their partial attempts, legendary runs and
 * open mistakes are deleted. learning_events history is kept.
 *
 * DO NOT run with --apply against production without sign-off on the dry-run output.
 */
const { CANONICAL, W, UNITS, OLD_LESSON_MAP } = require('./data/hsk1');

const COURSE_ID = 'chinese-basics';
const args = new Set(process.argv.slice(2));
const MODE = args.has('--print') ? 'print' : args.has('--apply') ? 'apply' : 'dry-run';

// ── helpers ──────────────────────────────────────────────
const pad = (n, w = 2) => String(n).padStart(w, '0');
const vocabId = (zh) => `hsk1-v${pad(CANONICAL.indexOf(zh) + 1, 3)}`;
const unitId = (n) => `hsk1-u${pad(n)}`;
const lessonId = (n, i) => `${unitId(n)}-l${i}`;
const checkpointId = (n) => `${unitId(n)}-cp`;

// One place to change when native recordings replace TTS (P4).
const audioFor = (zh) =>
  `https://api.streamelements.com/kappa/v2/speech?voice=Zhiyu&text=${encodeURIComponent(zh)}`;

// Deterministic shuffle so a dry run and the real run produce identical rows.
function rng(seedStr) {
  let h = 2166136261;
  for (const c of seedStr) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1e6) / 1e6; };
}
function shuffle(arr, rand) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ── validation ───────────────────────────────────────────
function validate() {
  const errors = [];
  if (CANONICAL.length !== 150) errors.push(`CANONICAL has ${CANONICAL.length} words, expected 150`);
  if (new Set(CANONICAL).size !== CANONICAL.length) errors.push('CANONICAL has duplicates');

  const taught = [];
  for (const u of UNITS) for (const l of u.lessons) taught.push(...l.words);
  const seen = new Set();
  for (const w of taught) {
    if (seen.has(w)) errors.push(`"${w}" is taught twice`);
    seen.add(w);
    if (!CANONICAL.includes(w)) errors.push(`"${w}" is not an HSK1 word`);
    if (!W[w]) errors.push(`"${w}" has no pinyin/meaning`);
  }
  for (const w of CANONICAL) if (!seen.has(w)) errors.push(`HSK1 word "${w}" is not taught`);

  // Sentences may only use words taught up to and including their unit.
  const known = new Set();
  for (const u of UNITS) {
    for (const l of u.lessons) l.words.forEach((w) => known.add(w));
    for (const s of u.sentences) {
      for (const t of s.zh.split(' ')) {
        if (!known.has(t)) errors.push(`Unit ${u.n} sentence "${s.zh}" uses "${t}" before it is taught`);
      }
    }
  }
  for (const [oldId, targets] of Object.entries(OLD_LESSON_MAP)) {
    for (const t of targets) {
      const [, un, li] = t.match(/^hsk1-u(\d+)-l(\d+)$/) || [];
      const u = UNITS.find((x) => x.n === Number(un));
      if (!u || !u.lessons[Number(li) - 1]) errors.push(`OLD_LESSON_MAP ${oldId} → unknown ${t}`);
    }
  }
  return errors;
}

// ── content builders ─────────────────────────────────────
function mc(ids, zh, pool, rand, reverse) {
  const [py, en] = W[zh];
  const others = shuffle(pool.filter((w) => w !== zh), rand).slice(0, 3);
  return reverse
    ? { type: 'multiple-choice', question: `How do you say "${en}" in Chinese?`,
        options: shuffle([zh, ...others], rand), correct_answer: zh,
        hint: `Pinyin: ${py}`, difficulty: 1, xp_reward: 5 }
    : { type: 'multiple-choice', question: `What does "${zh}" mean?`,
        options: shuffle([en, ...others.map((o) => W[o][1])], rand), correct_answer: en,
        hint: `Pinyin: ${py}`, difficulty: 1, xp_reward: 5 };
}

function listening(zh, pool, rand) {
  const [py, en] = W[zh];
  const others = shuffle(pool.filter((w) => w !== zh), rand).slice(0, 3).map((o) => W[o][1]);
  return { type: 'listening', question: 'Listen and choose the correct meaning',
    options: shuffle([en, ...others], rand), correct_answer: en,
    hint: `First sound: ${py.split(' ')[0]}`, difficulty: 2, xp_reward: 6 };
}

// Flat [left, right, left, right…] — the format Flutter's MatchingExercise reads.
// The exercises.type column only accepts the names in its ENUM ('match', 'speaking', …);
// the web and Flutter apps translate them to their 'matching' / 'speak' screens.
function matching(words, by, rand) {
  // Up to 5 words whose answer is different: two words with the same pinyin or meaning (他 / 她 are both
  // "tā") would put two identical cards in the answer column and make the pairing ambiguous.
  const pick = [];
  const used = new Set();
  for (const w of shuffle(words, rand)) {
    const right = by === 'pinyin' ? W[w][0] : W[w][1];
    if (used.has(right)) continue;
    used.add(right);
    pick.push(w);
    if (pick.length === 5) break;
  }
  const flat = [];
  for (const w of pick) flat.push(w, by === 'pinyin' ? W[w][0] : W[w][1]);
  return { type: 'match', _words: pick,
    question: by === 'pinyin' ? 'Match each character to its pinyin' : 'Match each character to its meaning',
    options: flat, correct_answer: 'all-pairs', difficulty: 2, xp_reward: 8 };
}

function trueFalse(zh, pool, rand) {
  const other = shuffle(pool.filter((w) => w !== zh), rand)[0];
  const isTrue = rand() < 0.5 || !other;
  return { type: 'true-false', question: `"${zh}" means "${isTrue ? W[zh][1] : W[other][1]}"`,
    options: ['true', 'false'], correct_answer: isTrue ? 'true' : 'false',
    hint: `Pinyin: ${W[zh][0]}`, difficulty: 1, xp_reward: 5 };
}

function speak(zh) {
  const [py, en] = W[zh];
  return { type: 'speaking', _words: [zh], _zh: zh, question: `Say "${en}" in Chinese`, options: null,
    correct_answer: zh, hint: `Pinyin: ${py}`, difficulty: 3, xp_reward: 8, _meta: { pinyin: py, lang: 'zh-CN' } };
}

function speakSentence(sentence) {
  const tokens = sentence.zh.split(' ');
  const py = tokens.map((t) => W[t][0]).join(' ');
  return { type: 'speaking', _words: tokens, _zh: tokens.join(''), question: `Say "${sentence.en}" in Chinese`,
    options: null, correct_answer: tokens.join(''), hint: `Pinyin: ${py}`, difficulty: 3, xp_reward: 10,
    _meta: { pinyin: py, lang: 'zh-CN' } };
}

// Speech recognition is unreliable on bare particles (的, 吗, 了…) and
// single syllables, so prefer content words, longest first.
function speakable(words) {
  return words
    .filter((w) => !W[w][1].startsWith('('))
    .sort((x, y) => y.length - x.length);
}

function wordOrder(sentence, rand) {
  const tokens = sentence.zh.split(' ');
  let opts = shuffle(tokens, rand);
  if (opts.join('') === tokens.join('') && tokens.length > 1) opts = [...opts.slice(1), opts[0]];
  return { type: 'word-order', _words: tokens, question: `Arrange to say "${sentence.en}"`,
    options: opts, correct_answer: tokens.join(''), hint: `Starts with: ${tokens[0]}`,
    difficulty: 3, xp_reward: 8 };
}

// `_words`: the HSK1 words an exercise practises (→ metadata.vocab_ids).
// `_zh`: the word whose audio plays with it, if any.
function finish(lid, list) {
  return list.map((ex, i) => {
    const { _words = [], _zh = null, _meta = {}, ...row } = ex;
    return {
      id: `${lid}-e${pad(i + 1)}`, lesson_id: lid, order_number: i + 1,
      ...row,
      audio_url: _zh ? audioFor(_zh) : null,
      metadata: {
        vocab_ids: [...new Set(_words.filter((w) => W[w]).map(vocabId))],
        // Shown as "Hear it" chips after answering (real-speech clips).
        words: [...new Set(_words.filter((w) => W[w]))],
        ..._meta,
      },
    };
  });
}

function buildContent() {
  const vocabulary = CANONICAL.map((zh, i) => ({
    id: vocabId(zh), course_id: COURSE_ID, word: zh, translation: W[zh][1], pronunciation: W[zh][0],
    audio_url: audioFor(zh), order_number: i + 1,
  }));
  const units = [], lessons = [], exercises = [];
  const known = [];

  for (const u of UNITS) {
    const uid = unitId(u.n);
    const unitWords = u.lessons.flatMap((l) => l.words);
    units.push({ id: uid, course_id: COURSE_ID, title: u.title, description: `${u.desc}. Grammar: ${u.grammar}`,
      order_number: u.n, vocab_count: unitWords.length });

    const sentencesLeft = [...u.sentences];
    u.lessons.forEach((l, li) => {
      const lid = lessonId(u.n, li + 1);
      const rand = rng(lid);
      known.push(...l.words);
      const pool = known.length >= 4 ? known : CANONICAL.slice(0, 8);
      const tag = (ex, zh) => ({ ...ex, _zh: zh, _words: ex._words || [zh] });
      const list = [];
      l.words.forEach((zh, i) => {
        list.push(tag(mc(null, zh, pool, rand, false), zh));
        if (i % 2 === 1) list.push(tag(mc(null, zh, pool, rand, true), zh));
        if (i % 2 === 0) list.push(tag(listening(zh, pool, rand), zh));
      });
      list.push(matching(l.words.length >= 3 ? l.words : known.slice(-4), 'meaning', rand));
      if (l.words.length >= 4) list.push(matching(l.words, 'pinyin', rand));
      list.push(tag(trueFalse(l.words[l.words.length - 1], pool, rand), l.words[l.words.length - 1]));
      const knownSet = new Set(known);
      const ready = [];
      for (let k = sentencesLeft.length - 1; k >= 0; k--) {
        if (sentencesLeft[k].zh.split(' ').every((t) => knownSet.has(t))) {
          ready.unshift(sentencesLeft[k]);
          sentencesLeft.splice(k, 1);
        }
      }
      for (const s of ready) list.push(wordOrder(s, rand));
      // Two speaking drills: the best content word, then a sentence if one
      // is unlocked here, else the next content word.
      const sp = speakable(l.words);
      if (sp[0]) list.push(speak(sp[0]));
      if (ready[0]) list.push(speakSentence(ready[0]));
      else if (sp[1]) list.push(speak(sp[1]));
      const rows = finish(lid, list);
      lessons.push({ id: lid, unit_id: uid, title: l.title, description: l.words.join(' · '),
        order_number: li + 1, type: 'regular', xp_reward: 10, estimated_time: Math.max(3, Math.ceil(rows.length / 2)) });
      exercises.push(...rows);
    });

    // Checkpoint: every unit word once, a matching round, all sentences, two speaking.
    const cid = checkpointId(u.n);
    const rand = rng(cid);
    const list = unitWords.map((zh, i) => ({ ...mc(null, zh, known, rand, i % 2 === 1), _zh: zh, _words: [zh] }));
    list.push(matching(unitWords, 'meaning', rand));
    for (const s of u.sentences) list.push(wordOrder(s, rand));
    const spk = shuffle(u.sentences, rand).slice(0, 2).map(speakSentence);
    for (const zh of speakable(unitWords)) { if (spk.length >= 2) break; spk.push(speak(zh)); }
    list.push(...spk);
    const rows = finish(cid, list);
    lessons.push({ id: cid, unit_id: uid, title: `${u.title} — Checkpoint`, description: 'Mixed review of the whole unit',
      order_number: u.lessons.length + 1, type: 'checkpoint', xp_reward: 20, estimated_time: Math.ceil(rows.length / 2) });
    exercises.push(...rows);
  }
  return { vocabulary, units, lessons, exercises };
}

// ── progress mapping (pure, unit-tested) ─────────────────
function parseList(raw) {
  if (Array.isArray(raw)) return raw;
  try { const v = JSON.parse(raw || '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
}

function mapProgressRow(row, oldLessonIds, oldUnitIds) {
  const oldL = new Set(oldLessonIds), oldU = new Set(oldUnitIds);
  const lessons = parseList(row.completed_lessons);
  const units = parseList(row.completed_units);
  const kept = lessons.filter((id) => !oldL.has(id));
  const granted = [];
  for (const id of lessons) {
    for (const t of OLD_LESSON_MAP[id] || []) if (!kept.includes(t) && !granted.includes(t)) granted.push(t);
  }
  const nextLessons = [...kept, ...granted];
  const nextUnits = units.filter((id) => !oldU.has(id));
  const out = {
    completed_lessons: JSON.stringify(nextLessons),
    completed_units: JSON.stringify(nextUnits),
    current_unit_id: row.current_unit_id,
    current_lesson_id: row.current_lesson_id,
  };
  if (oldL.has(row.current_lesson_id) || oldU.has(row.current_unit_id)) {
    const target = (OLD_LESSON_MAP[row.current_lesson_id] || [])[0] || 'hsk1-u01-l1';
    out.current_lesson_id = target;
    out.current_unit_id = target.replace(/-l\d+$/, '');
  }
  const changed = out.completed_lessons !== JSON.stringify(lessons)
    || out.completed_units !== JSON.stringify(units)
    || out.current_lesson_id !== row.current_lesson_id;
  return { changed, removed: lessons.filter((id) => oldL.has(id)), granted, ...out };
}

// ── DB run ───────────────────────────────────────────────
async function run() {
  const db = require('../config/database');
  const content = buildContent();
  const conn = await db.getConnection();
  const log = (...a) => console.log(...a);
  try {
    const [[course]] = await conn.query('SELECT id, name FROM courses WHERE id = ?', [COURSE_ID]);
    if (!course) throw new Error(`Course ${COURSE_ID} not found`);

    const [oldUnits] = await conn.query(
      "SELECT id, title FROM units WHERE course_id = ? AND id NOT LIKE 'hsk1-%' ORDER BY order_number", [COURSE_ID]);
    const oldUnitIds = oldUnits.map((u) => u.id);
    const [oldLessons] = oldUnitIds.length
      ? await conn.query('SELECT id, unit_id, title FROM lessons WHERE unit_id IN (?) ORDER BY unit_id, order_number', [oldUnitIds])
      : [[]];
    const oldLessonIds = oldLessons.map((l) => l.id);
    const [[{ n: oldExCount }]] = oldLessonIds.length
      ? await conn.query('SELECT COUNT(*) AS n FROM exercises WHERE lesson_id IN (?)', [oldLessonIds])
      : [[{ n: 0 }]];
    const hsk1VocabIds = content.vocabulary.map((v) => v.id);
    const [oldVocab] = await conn.query(
      'SELECT id, word, translation FROM vocabulary WHERE course_id = ? AND id NOT IN (?)', [COURSE_ID, hsk1VocabIds]);

    const count = async (sql, p) => (oldLessonIds.length ? (await conn.query(sql, p))[0][0].n : 0);
    const attempts = await count('SELECT COUNT(*) AS n FROM lesson_attempts WHERE lesson_id IN (?)', [oldLessonIds]);
    const legendary = await count('SELECT COUNT(*) AS n FROM legendary_progress WHERE lesson_id IN (?)', [oldLessonIds]);
    const mistakes = await count('SELECT COUNT(*) AS n FROM practice_mistakes WHERE lesson_id IN (?)', [oldLessonIds]);

    const [progress] = await conn.query(
      'SELECT user_id, completed_lessons, completed_units, current_unit_id, current_lesson_id FROM learning_progress');
    const progressChanges = progress
      .map((r) => ({ user_id: r.user_id, ...mapProgressRow(r, oldLessonIds, oldUnitIds) }))
      .filter((r) => r.changed);

    log(`\n=== HSK1 restructure of ${COURSE_ID} (${course.name}) — ${MODE.toUpperCase()} ===\n`);
    log('INSERT/UPDATE');
    log(`  vocabulary  ${content.vocabulary.length} rows (hsk1-v001 … hsk1-v150)`);
    log(`  units       ${content.units.length}: ${content.units.map((u) => `${u.id} "${u.title}"`).join(', ')}`);
    log(`  lessons     ${content.lessons.length}`);
    log(`  exercises   ${content.exercises.length} (replaced wholesale for hsk1 lessons)`);
    log('\nDELETE');
    log(`  units       ${oldUnits.length}: ${oldUnits.map((u) => `${u.id} "${u.title}"`).join(', ') || '—'}`);
    log(`  lessons     ${oldLessons.length}: ${oldLessonIds.join(', ') || '—'}`);
    log(`  exercises   ${oldExCount} (of the lessons above)`);
    log(`  vocabulary  ${oldVocab.length}: ${oldVocab.map((v) => `${v.id}=${v.word}`).join(', ') || '—'}`);
    log(`  lesson_attempts ${attempts}, legendary_progress ${legendary}, practice_mistakes ${mistakes} (old lessons only)`);
    log('\nUPDATE learning_progress (XP untouched)');
    log(`  ${progressChanges.length} user(s):`);
    for (const c of progressChanges) {
      log(`   user ${c.user_id}: -[${c.removed.join(', ')}] +[${c.granted.join(', ')}] current → ${c.current_lesson_id}`);
    }
    log('\nKEPT: learning_events history, XP totals, streaks, achievements.\n');

    if (MODE !== 'apply') {
      log('Dry run only — nothing was written. Re-run with --apply after sign-off.');
      return;
    }

    await conn.beginTransaction();
    for (const v of content.vocabulary) {
      await conn.query(
        `INSERT INTO vocabulary (id, course_id, word, translation, pronunciation, audio_url, order_number)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE word = VALUES(word), translation = VALUES(translation),
           pronunciation = VALUES(pronunciation), audio_url = VALUES(audio_url), order_number = VALUES(order_number)`,
        [v.id, v.course_id, v.word, v.translation, v.pronunciation, v.audio_url, v.order_number]);
    }
    for (const u of content.units) {
      await conn.query(
        `INSERT INTO units (id, course_id, title, description, order_number, vocab_count)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE title = VALUES(title), description = VALUES(description),
           order_number = VALUES(order_number), vocab_count = VALUES(vocab_count)`,
        [u.id, u.course_id, u.title, u.description, u.order_number, u.vocab_count]);
    }
    for (const l of content.lessons) {
      await conn.query(
        `INSERT INTO lessons (id, unit_id, title, description, order_number, type, xp_reward, estimated_time)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE title = VALUES(title), description = VALUES(description),
           order_number = VALUES(order_number), type = VALUES(type), xp_reward = VALUES(xp_reward),
           estimated_time = VALUES(estimated_time)`,
        [l.id, l.unit_id, l.title, l.description, l.order_number, l.type, l.xp_reward, l.estimated_time]);
    }
    await conn.query('DELETE FROM exercises WHERE lesson_id IN (?)', [content.lessons.map((l) => l.id)]);
    for (const e of content.exercises) {
      await conn.query(
        `INSERT INTO exercises (id, lesson_id, type, question, options, correct_answer, audio_url, hint,
           difficulty, xp_reward, order_number, metadata)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [e.id, e.lesson_id, e.type, e.question, e.options ? JSON.stringify(e.options) : null, e.correct_answer,
         e.audio_url, e.hint || null, e.difficulty, e.xp_reward, e.order_number, JSON.stringify(e.metadata)]);
    }
    for (const c of progressChanges) {
      await conn.query(
        `UPDATE learning_progress SET completed_lessons = ?, completed_units = ?,
           current_unit_id = ?, current_lesson_id = ? WHERE user_id = ?`,
        [c.completed_lessons, c.completed_units, c.current_unit_id, c.current_lesson_id, c.user_id]);
    }
    if (oldLessonIds.length) {
      await conn.query('DELETE FROM lesson_attempts WHERE lesson_id IN (?)', [oldLessonIds]);
      await conn.query('DELETE FROM legendary_progress WHERE lesson_id IN (?)', [oldLessonIds]);
      await conn.query('DELETE FROM practice_mistakes WHERE lesson_id IN (?)', [oldLessonIds]);
      await conn.query('DELETE FROM exercises WHERE lesson_id IN (?)', [oldLessonIds]);
      await conn.query('DELETE FROM lessons WHERE id IN (?)', [oldLessonIds]);
    }
    if (oldUnitIds.length) await conn.query('DELETE FROM units WHERE id IN (?)', [oldUnitIds]);
    if (oldVocab.length) await conn.query('DELETE FROM vocabulary WHERE id IN (?)', [oldVocab.map((v) => v.id)]);
    await conn.commit();
    log('✅ Applied.');
  } catch (e) {
    if (MODE === 'apply') await conn.rollback().catch(() => {});
    throw e;
  } finally {
    conn.release();
  }
}

// ── entry ────────────────────────────────────────────────
if (require.main === module) {
  const errors = validate();
  if (errors.length) {
    console.error('❌ HSK1 data is invalid:\n  ' + errors.join('\n  '));
    process.exit(1);
  }
  if (MODE === 'print') {
    const c = buildContent();
    const byType = {};
    for (const e of c.exercises) byType[e.type] = (byType[e.type] || 0) + 1;
    console.log(`✅ Data valid: ${c.vocabulary.length} words, ${c.units.length} units, ${c.lessons.length} lessons, ${c.exercises.length} exercises`);
    console.log('   exercise types:', JSON.stringify(byType));
    for (const u of c.units) {
      console.log(`\n${u.id}  ${u.title}  (${u.vocab_count} words)`);
      for (const l of c.lessons.filter((x) => x.unit_id === u.id)) {
        console.log(`   ${l.id.padEnd(14)} ${l.type.padEnd(10)} ${l.title}  — ${c.exercises.filter((e) => e.lesson_id === l.id).length} ex`);
      }
    }
    if (args.has('--json')) console.log(JSON.stringify(c, null, 2));
    process.exit(0);
  }
  run().then(() => process.exit(0)).catch((e) => { console.error('❌', e.message); process.exit(1); });
}

module.exports = { validate, buildContent, mapProgressRow };
