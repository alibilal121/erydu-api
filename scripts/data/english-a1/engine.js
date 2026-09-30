/**
 * English A1 content engine: parses the hand-written lesson data, VALIDATES it, and builds the
 * database rows (vocabulary, units, lessons, exercises).
 *
 * The data files (unit01.js ... unit10.js) are written by hand. The engine only turns that data into
 * exercises, and it refuses data that breaks the curriculum rules:
 *   - a word is introduced (new) exactly once in the whole course;
 *   - every sentence, example and fill-blank uses only words taught up to that lesson;
 *   - every sentence practises at least one word of its own lesson;
 *   - every lesson ends with 9-16 exercises, each question is unique, every choice list has one
 *     correct answer and no duplicate options; synonyms never appear together as distractors.
 */
const COURSE_ID = 'english-essentials';

// Proper names that need no teaching.
const NAMES = new Set(['sam', 'sara', 'ali', 'omar', 'emma', 'tom', 'laila', 'ahmed', 'john', 'mary',
  'nour', 'adam', 'lina', 'yusuf', 'mia', 'ben', 'kate', 'zaid', 'huda', 'noah', 'anna', 'hassan',
  // cities
  // single letters (spelling lesson)
  'b', 'c', 'd', 'e', 'f', 'g', 'h', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z',
  'baghdad', 'basra', 'mosul', 'erbil', 'cairo', 'amman', 'london', 'istanbul', 'damascus', 'beirut', 'dubai', 'paris']);

// Words with (almost) the same meaning: never offered together in one question.
const SYNONYMS = require('./synonyms');

const OBJECTIVES_AR = require('./objectives-ar');
const pad = (n, w = 2) => String(n).padStart(w, '0');

// ── parsing ──────────────────────────────────────────────
function parseWord(s, where) {
  const p = s.split('|').map((x) => x.trim());
  if (p.length !== 5 || p.some((x) => !x)) throw new Error(`${where}: word needs "en|ar|pos|example|example_ar": ${s}`);
  const [en, ar, pos, example, exampleAr] = p;
  return { en, ar, pos, example, exampleAr };
}
function parseSentence(s, where) {
  const p = s.split('|').map((x) => x.trim());
  if (p.length !== 2 || p.some((x) => !x)) throw new Error(`${where}: sentence needs "en|ar": ${s}`);
  return { en: p[0], ar: p[1] };
}
function parseFill(s, where) {
  const p = s.split('|').map((x) => x.trim());
  if (p.length !== 4 || p.some((x) => !x)) throw new Error(`${where}: fill needs "sentence with ___|answer|d1,d2,d3|arabic": ${s}`);
  const [text, answer, ds, ar] = p;
  return { text, answer, distractors: ds.split(',').map((x) => x.trim()).filter(Boolean), ar };
}

const tokenize = (text) => text.toLowerCase().replace(/[.,!?;:"]/g, ' ').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
const cleanSentence = (text) => text.replace(/[.,!?;:"]/g, '').replace(/\s+/g, ' ').trim();

function load(unitModules) {
  return unitModules.map((u, ui) => ({
    n: ui + 1, title: u.title, title_ar: u.title_ar, desc: u.desc, desc_ar: u.desc_ar,
    lessons: u.lessons.map((l, li) => {
      const where = `Unit ${ui + 1} lesson ${li + 1} "${l.title}"`;
      return {
        ...l, where, no: `${ui + 1}.${li + 1}`,
        words: (l.words || []).map((w) => parseWord(w, where)),
        sentences: (l.sentences || []).map((s) => parseSentence(s, where)),
        fills: (l.fills || []).map((f) => parseFill(f, where)),
      };
    }),
    extraSentences: (u.extraSentences || []).map((s) => parseSentence(s, `Unit ${ui + 1}`)),
    extraFills: (u.extraFills || []).map((f) => parseFill(f, `Unit ${ui + 1}`)),
  }));
}

// ── validation ───────────────────────────────────────────
const PROFILES = require('./profiles');
const OVERRIDES = PROFILES.OVERRIDES || {};
delete PROFILES.OVERRIDES;

function validate(units) {
  const errors = [];
  const seen = new Map();          // word -> lesson no
  const known = new Set(NAMES);
  const err = (m) => errors.push(m);

  for (const u of units) {
    if (!u.title || !u.title_ar || !u.desc || !u.desc_ar) err(`Unit ${u.n}: title/desc (en+ar) missing`);
    const unitWords = new Set();
    for (const l of u.lessons) {
      if (!l.title || !l.title_ar || !l.objective || !l.grammar) err(`${l.where}: title, title_ar, objective, grammar are required`);
      if (!OBJECTIVES_AR[l.no] && !l.objective_ar) err(`${l.where}: needs an Arabic objective (objectives-ar.js)`);
      if (!/^I can [a-z]/.test(l.objective || '')) err(`${l.where}: objective must read "I can <verb> ..." (got "${l.objective}")`);
      if (!PROFILES[l.profile]) err(`${l.where}: unknown profile "${l.profile}"`);
      if (l.words.length < 4 || l.words.length > 12) err(`${l.where}: ${l.words.length} new words (need 4-12)`);
      // words of this lesson become known first (the lesson teaches them)
      for (const w of l.words) {
        const key = w.en.toLowerCase();
        if (seen.has(key)) err(`${l.where}: "${w.en}" is already new in lesson ${seen.get(key)}`);
        seen.set(key, l.no);
        tokenize(w.en).forEach((t) => known.add(t));
        unitWords.add(key);
      }
      const check = (text, what) => {
        for (const t of tokenize(text)) if (!known.has(t)) err(`${l.where}: ${what} "${text}" uses "${t}" before it is taught`);
      };
      l.words.forEach((w) => { check(w.example, 'example'); if (!tokenize(w.example).some((t) => tokenize(w.en).includes(t))) err(`${l.where}: example for "${w.en}" does not contain it`); });
      const own = new Set(l.words.flatMap((w) => tokenize(w.en)));
      l.sentences.forEach((s) => {
        check(s.en, 'sentence');
        if (!tokenize(s.en).some((t) => own.has(t))) err(`${l.where}: sentence "${s.en}" uses none of this lesson's new words`);
      });
      if (l.sentences.length < 3) err(`${l.where}: needs at least 3 sentences`);
      l.fills.forEach((f) => {
        if (!f.text.includes('___')) err(`${l.where}: fill "${f.text}" has no ___`);
        check(f.text.replace('___', f.answer), 'fill');
        if (f.distractors.length !== 3) err(`${l.where}: fill "${f.text}" needs exactly 3 distractors`);
        for (const d of f.distractors) {
          if (!known.has(d.toLowerCase())) err(`${l.where}: fill distractor "${d}" is not taught yet`);
          if (d.toLowerCase() === f.answer.toLowerCase()) err(`${l.where}: fill distractor equals the answer in "${f.text}"`);
        }
        if (new Set([f.answer, ...f.distractors].map((x) => x.toLowerCase())).size !== 4) err(`${l.where}: fill "${f.text}" has duplicate options`);
        if (!/[؀-ۿ]/.test(f.ar)) err(`${l.where}: fill "${f.text}" needs an Arabic sentence`);
      });
      if (l.fills.length < 2) err(`${l.where}: needs at least 2 fill-blank items`);
      for (const x of [...l.words.map((w) => w.ar), ...l.sentences.map((s) => s.ar)]) {
        if (!/[؀-ۿ]/.test(x)) err(`${l.where}: "${x}" is not Arabic`);
      }
    }
    // extra unit material (checkpoint) may use anything taught in the unit
    u.extraSentences.forEach((s) => { for (const t of tokenize(s.en)) if (!known.has(t)) err(`Unit ${u.n}: checkpoint sentence "${s.en}" uses "${t}" before it is taught`); });
    u.extraFills.forEach((f) => {
      for (const t of tokenize(f.text.replace('___', f.answer))) if (!known.has(t)) err(`Unit ${u.n}: checkpoint fill "${f.text}" uses "${t}" before it is taught`);
      for (const d of f.distractors) if (!known.has(d.toLowerCase())) err(`Unit ${u.n}: checkpoint fill distractor "${d}" unknown`);
    });
  }
  // built content sanity
  if (!errors.length) {
    const c = build(units);
    for (const [lid, list] of Object.entries(c.byLesson)) {
      const isCp = lid.endsWith('-cp');
      if (!isCp && (list.length < 9 || list.length > 22)) err(`${lid}: ${list.length} exercises (need 9-22)`);
      const qs = new Set();
      for (const e of list) {
        const q = `${e.type}|${e.question}|${e.audio_text || ''}|${e.type === 'match' ? JSON.stringify(e.options) : ''}`;
        if (qs.has(q)) err(`${lid}: duplicate question "${e.question}"`);
        qs.add(q);
        if (e.options && Array.isArray(e.options) && e.type !== 'match' && e.type !== 'word-order') {
          if (new Set(e.options).size !== e.options.length) err(`${lid}: duplicate options in "${e.question}"`);
          if (!e.options.includes(e.correct_answer)) err(`${lid}: answer not in options for "${e.question}"`);
        }
      }
    }
  }
  return errors;
}

// ── builders ─────────────────────────────────────────────
function rng(seedStr) {
  let h = 2166136261;
  for (const c of seedStr) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1e6) / 1e6; };
}
function shuffle(arr, rand) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const synOf = (en) => { const g = SYNONYMS.find((x) => x.includes(en.toLowerCase())); return g || [en.toLowerCase()]; };

// One place for every audio link. With ENGLISH_AUDIO_BASE set (e.g. https://realtime.erydu.com/media/english-a1) the
// exercises point at recorded MP3 files named by a hash of the text; without it they use the old text-to-speech link
// (the web app then speaks it with the browser voice). See scripts/english-audio.js.
const crypto = require('crypto');
const audioFileFor = (text) => `en-${crypto.createHash('sha1').update(String(text).trim()).digest('hex').slice(0, 16)}.mp3`;
const audioFor = (text) => {
  const base = process.env.ENGLISH_AUDIO_BASE;
  if (base) return `${base.replace(/\/$/, '')}/${audioFileFor(text)}`;
  return `https://api.streamelements.com/kappa/v2/speech?voice=Brian&text=${encodeURIComponent(text)}`;
};

// `pool.near` = how many leading items belong to the current lesson: they are preferred as distractors
// (numbers next to numbers, greetings next to greetings), the rest of what was taught fills the gap.
function pickDistractors(target, pool, rand, n, keyOf) {
  const bad = new Set([keyOf(target), ...('en' in target ? synOf(target.en) : [])]);
  const out = [];
  const near = pool.near || 0;
  const ordered = [...shuffle(pool.slice(0, near), rand), ...shuffle(pool.slice(near), rand)];
  for (const c of ordered) {
    const k = keyOf(c);
    if (bad.has(k) || out.some((o) => keyOf(o) === k)) continue;
    if ('en' in c && 'en' in target && synOf(c.en).some((x) => synOf(target.en).includes(x))) continue;
    out.push(c);
    if (out.length === n) break;
  }
  return out;
}

function build(units) {
  const vocabulary = [], outUnits = [], lessons = [], exercises = [], byLesson = {};
  const wordId = new Map();
  let vno = 0;
  const knownWords = [];       // {en, ar, id} taught so far
  const knownSentences = [];   // {en, ar} taught so far
  const uses = new Map();      // word id -> how many LATER exercises practise it (spiral bookkeeping)

  for (const u of units) {
    const uid = `eng-a1-u${pad(u.n)}`;
    const unitWords = [];
    const unitSentences = [];
    const unitFills = [];
    let unitVocab = 0;

    u.lessons.forEach((l, li) => {
      const lid = `${uid}-l${li + 1}`;
      const rand = rng(lid);
      const mine = l.words.map((w) => {
        const id = `eng-a1-v${pad(++vno, 3)}`;
        wordId.set(w.en.toLowerCase(), id);
        const row = { ...w, id };
        vocabulary.push({ id, course_id: COURSE_ID, word: w.en, translation: w.ar, pronunciation: null,
          part_of_speech: w.pos, example_sentence: w.example, example_translation: w.exampleAr,
          audio_url: audioFor(w.en), tags: JSON.stringify(['a1', `unit${pad(u.n)}`]), order_number: vno });
        return row;
      });
      unitVocab += mine.length;
      knownWords.push(...mine); unitWords.push(...mine);
      knownSentences.push(...l.sentences); unitSentences.push(...l.sentences);
      unitFills.push(...l.fills);

      const raw = makeExercises({ id: lid, lesson: l, mine, knownWords, knownSentences, rand });
      const prior = knownWords.filter((w) => !mine.includes(w));
      spiral(raw, prior, rand, uses, { matches: 4, listens: 0 });
      const list = finish(lid, raw, wordId);
      byLesson[lid] = list;
      lessons.push({ id: lid, unit_id: uid, title: l.title, title_ar: l.title_ar,
        description: l.objective, description_ar: l.objective_ar || OBJECTIVES_AR[l.no] || null,
        order_number: li + 1, type: 'regular', xp_reward: 10, estimated_time: Math.max(4, Math.ceil(list.length / 2)) });
      exercises.push(...list);
    });

    // Checkpoint: the whole unit once more.
    const cid = `${uid}-cp`;
    const rawCp = makeCheckpoint({ unitWords, unitSentences: [...unitSentences, ...u.extraSentences],
      unitFills: [...unitFills, ...u.extraFills], knownWords, knownSentences, rand: rng(cid), uses });
    const list = finish(cid, rawCp, wordId);
    byLesson[cid] = list;
    lessons.push({ id: cid, unit_id: uid, title: `${u.title} — Checkpoint`, title_ar: `${u.title_ar} — مراجعة`,
      description: 'Mixed review of the whole unit', description_ar: 'مراجعة شاملة للوحدة',
      order_number: u.lessons.length + 1, type: 'checkpoint', xp_reward: 20, estimated_time: Math.ceil(list.length / 2) });
    exercises.push(...list);
    outUnits.push({ id: uid, course_id: COURSE_ID, title: u.title, title_ar: u.title_ar,
      description: u.desc, description_ar: u.desc_ar, order_number: u.n, vocab_count: unitVocab });
  }
  return { vocabulary, units: outUnits, lessons, exercises, byLesson };
}

// Individual exercise makers. Each returns a row without id/lesson_id/order.
function ex(type, question, o = {}) {
  return { type, question, options: null, correct_answer: '', hint: null, difficulty: 1, xp_reward: 5,
    audio_text: null, vocab: [], meta: {}, ...o };
}

const M = {
  mcm(w, pool, rand) {
    const ds = pickDistractors(w, pool, rand, 3, (x) => x.ar);
    return ex('multiple-choice', `What does "${w.en}" mean?`, {
      options: shuffle([w.ar, ...ds.map((d) => d.ar)], rand), correct_answer: w.ar,
      hint: w.example, difficulty: 1, xp_reward: 5, vocab: [w.en], audio_text: w.en });
  },
  mcr(w, pool, rand) {
    const ds = pickDistractors(w, pool, rand, 3, (x) => x.en.toLowerCase());
    return ex('multiple-choice', `How do you say "${w.ar}" in English?`, {
      options: shuffle([w.en, ...ds.map((d) => d.en)], rand), correct_answer: w.en,
      hint: `Starts with: ${w.en[0].toUpperCase()}`, difficulty: 2, xp_reward: 5, vocab: [w.en] });
  },
  lw(w, pool, rand) {
    const ds = pickDistractors(w, pool, rand, 3, (x) => x.ar);
    return ex('listening', 'Listen and choose the meaning', {
      options: shuffle([w.ar, ...ds.map((d) => d.ar)], rand), correct_answer: w.ar,
      audio_text: w.en, difficulty: 2, xp_reward: 6, vocab: [w.en] });
  },
  ls(s, pool, rand, vocab) {
    const ds = pickDistractors(s, pool, rand, 3, (x) => x.ar);
    return ex('listening', 'Listen and choose the meaning', {
      options: shuffle([s.ar, ...ds.map((d) => d.ar)], rand), correct_answer: s.ar,
      audio_text: s.en, difficulty: 3, xp_reward: 6, vocab });
  },
  match(words, rand) {
    const pick = []; const used = new Set();
    for (const w of shuffle(words, rand)) {
      if (used.has(w.ar) || synOf(w.en).some((x) => pick.some((p) => synOf(p.en).includes(x)))) continue;
      used.add(w.ar); pick.push(w); if (pick.length === 5) break;
    }
    const flat = []; pick.forEach((w) => flat.push(w.en, w.ar));
    return ex('match', 'Match each English word to its meaning', {
      options: flat, correct_answer: 'all-pairs', difficulty: 2, xp_reward: 8, vocab: pick.map((w) => w.en) });
  },
  tf(s, pool, rand, vocab) {
    const other = pickDistractors(s, pool, rand, 1, (x) => x.ar)[0];
    const isTrue = rand() < 0.5 || !other;
    return ex('true-false', `"${s.en}" means "${isTrue ? s.ar : other.ar}"`, {
      options: ['true', 'false'], correct_answer: isTrue ? 'true' : 'false', audio_text: s.en,
      difficulty: 1, xp_reward: 5, vocab });
  },
  wo(s, rand, vocab) {
    const tokens = cleanSentence(s.en).split(' ');
    let opts = shuffle(tokens, rand);
    if (opts.join(' ') === tokens.join(' ') && tokens.length > 1) opts = [...opts.slice(1), opts[0]];
    return ex('word-order', `Arrange to say "${s.ar}"`, {
      options: opts, correct_answer: tokens.join(' '), hint: `Starts with: ${tokens[0]}`,
      difficulty: 3, xp_reward: 8, vocab });
  },
  fill(f, rand, vocab) {
    return ex('fill-blank', `Complete: ${f.text}  (${f.ar})`, {
      options: shuffle([f.answer, ...f.distractors], rand), correct_answer: f.answer,
      difficulty: 2, xp_reward: 6, vocab });
  },
  sp(text, ar, vocab) {
    return ex('speaking', `Say "${text}" in English`, {
      correct_answer: text, hint: ar, difficulty: 3, xp_reward: 8, audio_text: null, vocab,
      meta: { lang: 'en-US', translation_ar: ar } });
  },
};

const tokensIn = (text, mine) => mine.filter((w) => tokenize(w.en).some((t) => tokenize(text).includes(t))).map((w) => w.en);
const sentenceVocab = (s, pool) => pool.filter((w) => tokenize(s.en).includes(w.en.toLowerCase())).map((w) => w.en);

// A lesson stays short: when a profile plus a lesson's changes asks for too many exercises, the least
// important kinds are trimmed first (true/false and single words before sentences and fill-blank).
const TRIM_ORDER = ['tf', 'spw', 'mcr', 'lw', 'match', 'mcm', 'ls', 'wo', 'fill', 'sps'];
function capMix(mix, cap) {
  const m = { ...mix };
  const total = () => Object.values(m).reduce((a, b) => a + (typeof b === 'number' ? b : 0), 0);
  let guard = 0;
  while (total() > cap && guard++ < 100) {
    for (const k of TRIM_ORDER) { if ((m[k] || 0) > 1) { m[k]--; break; } if (k === TRIM_ORDER[TRIM_ORDER.length - 1]) return m; }
  }
  return m;
}

function makeExercises({ id, lesson: l, mine, knownWords, knownSentences, rand }) {
  const prof = capMix({ ...PROFILES[l.profile], ...(OVERRIDES[l.no] || {}) }, 15);
  const wordPool = [...mine, ...knownWords.filter((w) => !mine.includes(w))];
  wordPool.near = mine.length;
  const sentPool = [...l.sentences, ...knownSentences.filter((s) => !l.sentences.includes(s))];
  sentPool.near = l.sentences.length;
  const list = [];
  const push = (e) => { if (e) list.push(e); };
  const n = (k, total) => (prof[k] === 'all' ? Math.min(total, 6) : prof[k] || 0);
  const cyc = (arr, k, fn) => { for (let i = 0; i < k && arr.length; i++) push(fn(arr[i % arr.length], i)); };
  const multi = mine.filter((w) => w.en.split(' ').length === 1);
  const sentWO = l.sentences.filter((s) => cleanSentence(s.en).split(' ').length >= 3);
  const rot = (arr, by) => arr.length ? [...arr.slice(by % arr.length), ...arr.slice(0, by % arr.length)] : arr;

  cyc(rot(mine, 0), n('mcm', mine.length), (w) => M.mcm(w, wordPool, rand));
  cyc(rot(mine, 2), n('lw', mine.length), (w) => M.lw(w, wordPool, rand));
  if (n('match', 1)) push(M.match(mine.length >= 4 ? mine : wordPool.slice(0, 5), rand));
  cyc(rot(mine, 1), n('mcr', mine.length), (w) => M.mcr(w, wordPool, rand));
  cyc(l.fills, prof.fill === 'all' ? l.fills.length : prof.fill || 0, (f) => M.fill(f, rand, tokensIn(f.text.replace('___', f.answer), mine)));
  cyc(rot(l.sentences, 1), n('ls', l.sentences.length), (s) => M.ls(s, sentPool, rand, sentenceVocab(s, wordPool)));
  cyc(rot(l.sentences, 2), n('tf', l.sentences.length), (s) => M.tf(s, sentPool, rand, sentenceVocab(s, wordPool)));
  cyc(sentWO, n('wo', sentWO.length), (s) => M.wo(s, rand, sentenceVocab(s, wordPool)));
  if (prof.spw) cyc(rot(multi, 0), prof.spw, (w) => M.sp(w.en, w.ar, [w.en]));
  if (prof.sps) cyc(rot(l.sentences, 0), prof.sps, (s) => M.sp(s.en, s.ar, sentenceVocab(s, wordPool)));

  // drop exact duplicates, keep order
  const seenQ = new Set();
  return list.filter((e) => { const k = `${e.type}|${e.question}|${e.audio_text}`; if (seenQ.has(k)) return false; seenQ.add(k); return true; });
}

// Spaced review inside the course: bring back the older words that have been practised the least.
function bump(uses, wordId) { uses.set(wordId, (uses.get(wordId) || 0) + 1); }
function leastPractised(words, uses) {
  return words.map((w, i) => ({ w, i })).sort((a, b) => ((uses.get(a.w.id) || 0) - (uses.get(b.w.id) || 0)) || (a.i - b.i)).map((x) => x.w);
}
function spiral(list, prior, rand, uses, { matches, listens }) {
  // natural reuse: older words that already appear in this lesson's exercises
  for (const e of list) for (const w of prior) if ((e.vocab || []).includes(w.en)) bump(uses, w.id);
  if (prior.length < 5) return;
  const order = leastPractised(prior, uses);
  let at = 0;
  for (let m = 0; m < matches && at + 5 <= order.length; m++) {
    const group = order.slice(at, at + 5); at += 5;
    const ex1 = M.match(group, rand);
    ex1.question = 'Review: match each English word to its meaning';
    list.push(ex1);
    for (const en of ex1.vocab) { const w = prior.find((x) => x.en === en); if (w) bump(uses, w.id); }
  }
  for (let k = 0; k < listens && at < order.length; k++) {
    const w = order[at++];
    const ex1 = M.lw(w, prior, rand);
    ex1.question = 'Review: listen and choose the meaning';
    list.push(ex1);
    bump(uses, w.id);
  }
}

function makeCheckpoint({ unitWords, unitSentences, unitFills, knownWords, knownSentences, rand, uses }) {
  const list = [];
  const wp = [...unitWords, ...knownWords.filter((w) => !unitWords.includes(w))];
  wp.near = unitWords.length;
  const sp = [...unitSentences, ...knownSentences.filter((x) => !unitSentences.includes(x))];
  sp.near = unitSentences.length;
  const ws = leastPractised(unitWords, uses);
  ws.slice(0, 6).forEach((w, i) => { list.push(i % 3 === 2 ? M.mcr(w, wp, rand) : M.mcm(w, wp, rand)); bump(uses, w.id); });
  for (let m = 0; m < 7 && 6 + m * 5 + 5 <= ws.length; m++) {
    const g = M.match(ws.slice(6 + m * 5, 11 + m * 5), rand); list.push(g);
    for (const en of g.vocab) { const w = ws.find((x) => x.en === en); if (w) bump(uses, w.id); }
  }
  // a last pass over whatever is still the least practised (matters most for the final unit)
  for (let m = 0; m < 2; m++) {
    const g = M.match(leastPractised(unitWords, uses).slice(0, 5), rand); list.push(g);
    for (const en of g.vocab) { const w = unitWords.find((x) => x.en === en); if (w) bump(uses, w.id); }
  }
  // sentences that carry the least practised words come first
  const chosen = new Set();
  const pickSentence = (needLong) => {
    const cands = unitSentences.filter((x) => !chosen.has(x) && (!needLong || cleanSentence(x.en).split(' ').length >= 3));
    const score = (x) => {
      const ids = sentenceVocab(x, unitWords).map((en) => unitWords.find((w) => w.en === en).id);
      return ids.length ? Math.min(...ids.map((id) => uses.get(id) || 0)) : 99;
    };
    cands.sort((a, b) => score(a) - score(b));
    const x = cands[0];
    if (x) {
      chosen.add(x);
      for (const en of sentenceVocab(x, unitWords)) { const w = unitWords.find((y) => y.en === en); if (w) bump(uses, w.id); }
    }
    return x;
  };
  for (let i = 0; i < 3; i++) { const x = pickSentence(true); if (x) list.push(M.wo(x, rand, sentenceVocab(x, wp))); }
  for (let i = 0; i < 2; i++) { const x = pickSentence(false); if (x) list.push(M.ls(x, sp, rand, sentenceVocab(x, wp))); }
  shuffle(unitFills, rand).slice(0, 3).forEach((f) => list.push(M.fill(f, rand, [])));
  for (let i = 0; i < 2; i++) { const x = pickSentence(false); if (x) list.push(M.tf(x, sp, rand, sentenceVocab(x, wp))); }
  for (let i = 0; i < 2; i++) { const x = pickSentence(false); if (x) list.push(M.sp(x.en, x.ar, sentenceVocab(x, wp))); }
  const seenQ = new Set();
  return list.filter((e) => { const k = `${e.type}|${e.question}|${e.audio_text}|${e.type === 'match' ? JSON.stringify(e.options) : ''}`; if (seenQ.has(k)) return false; seenQ.add(k); return true; });
}

function finish(lid, list, wordId) {
  return list.map((e, i) => {
    const { audio_text, vocab, meta, ...row } = e;
    const ids = [...new Set((vocab || []).map((w) => wordId.get(String(w).toLowerCase())).filter(Boolean))];
    return {
      id: `${lid}-e${pad(i + 1, 2)}`, lesson_id: lid, order_number: i + 1, ...row,
      audio_url: audio_text ? audioFor(audio_text) : null, audio_text,
      metadata: { vocab_ids: ids, ...(audio_text ? { audio_text } : {}), ...meta },
    };
  });
}

module.exports = { COURSE_ID, load, validate, build, tokenize, cleanSentence, audioFor, audioFileFor, NAMES };
