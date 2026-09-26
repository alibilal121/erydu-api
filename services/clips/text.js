// services/clips/text.js
// ─────────────────────────────────────────────────────────────
// Language-aware text normalisation + matching for the "Hear it"
// clip search. Works for every language the courses use:
//
//  • Scripts written without spaces (Chinese, Japanese, Thai, Lao,
//    Khmer, Myanmar) match as a SUBSTRING of the compact text —
//    word segmenters disagree on CJK word boundaries (Intl.Segmenter
//    reads 喝茶 as one word, so a search for 茶 would miss it).
//  • Everything else matches on WHOLE WORDS, using Intl.Segmenter so
//    apostrophes, hyphens and scripts without ASCII spacing behave.
//
// Normalisation: NFKC (full-width → normal), locale-aware lower case
// (Turkish İ/ı), strip Latin/Greek/Cyrillic accents, Arabic harakat +
// tatweel, Hebrew points; unify Arabic alef/ya variants. Indic vowel
// signs are NOT stripped (they are letters there, not decoration).
// ─────────────────────────────────────────────────────────────

const LANG_ALIASES = {
  chinese: 'zh', mandarin: 'zh', 'chinese (mandarin)': 'zh', cantonese: 'yue',
  japanese: 'ja', korean: 'ko', thai: 'th', vietnamese: 'vi',
  arabic: 'ar', persian: 'fa', farsi: 'fa', urdu: 'ur', hebrew: 'he', kurdish: 'ku',
  english: 'en', spanish: 'es', french: 'fr', german: 'de', italian: 'it',
  portuguese: 'pt', russian: 'ru', turkish: 'tr', dutch: 'nl', polish: 'pl',
  greek: 'el', hindi: 'hi', indonesian: 'id', malay: 'ms', swedish: 'sv',
  ukrainian: 'uk', romanian: 'ro',
};

/** Course language name or code → lower-case BCP-47 primary tag ('zh', 'ar', …). */
function langCode(input) {
  if (!input) return 'und';
  const s = String(input).trim().toLowerCase();
  if (LANG_ALIASES[s]) return LANG_ALIASES[s];
  const primary = s.split(/[-_]/)[0];
  return /^[a-z]{2,3}$/.test(primary) ? primary : 'und';
}

// Scripts with no spaces between words.
const SCRIPTIO_CONTINUA = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u;

function isContinuous(text) {
  return SCRIPTIO_CONTINUA.test(text || '');
}

const DIACRITICS = /[̀-ًͯ-ٰٟۖ-ۭ֑-ׇـ]/g;

/** Normalise a single string (keeps spaces/punctuation positions roughly). */
function fold(text, lang = 'und') {
  let s = String(text || '').normalize('NFKC');
  try { s = s.toLocaleLowerCase(lang === 'und' ? undefined : lang); } catch { s = s.toLowerCase(); }
  s = s.normalize('NFD').replace(DIACRITICS, '').normalize('NFC');
  return s
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي');
}

const segmenterCache = new Map();
function segmenter(lang) {
  const key = lang || 'und';
  if (!segmenterCache.has(key)) {
    let seg;
    try { seg = new Intl.Segmenter(key === 'und' ? undefined : key, { granularity: 'word' }); }
    catch { seg = new Intl.Segmenter(undefined, { granularity: 'word' }); }
    segmenterCache.set(key, seg);
  }
  return segmenterCache.get(key);
}

/** Word tokens (folded). */
function words(text, lang = 'und') {
  const folded = fold(text, lang);
  return [...segmenter(lang).segment(folded)]
    .filter((s) => s.isWordLike)
    .map((s) => s.segment.replace(/[\p{P}\p{S}]/gu, ''))
    .filter(Boolean);
}

/**
 * Columns stored per subtitle line:
 *   text_norm    ' w1 w2 w3 '  — padded, for whole-word LIKE '% q %'
 *   text_compact 'w1w2w3'      — letters/digits only, for substring LIKE '%q%'
 */
function indexColumns(text, lang = 'und') {
  const ws = words(text, lang);
  return {
    text_norm: ws.length ? ` ${ws.join(' ')} ` : '',
    text_compact: fold(text, lang).replace(/[^\p{L}\p{N}]/gu, ''),
  };
}

/**
 * Turn a user query into a SQL LIKE pattern + the column to use.
 * Returns null if the query has no searchable characters.
 */
function queryPlan(query, lang = 'und') {
  const q = String(query || '').slice(0, 100);
  if (isContinuous(q)) {
    const compact = fold(q, lang).replace(/[^\p{L}\p{N}]/gu, '');
    if (!compact) return null;
    return { mode: 'substring', column: 'text_compact', needle: compact };
  }
  const ws = words(q, lang);
  if (!ws.length) return null;
  return { mode: 'word', column: 'text_norm', needle: ` ${ws.join(' ')} ` };
}

/** Escape %, _ and \ for a LIKE pattern. */
function likeEscape(s) {
  return s.replace(/[\\%_]/g, (c) => `\\${c}`);
}

/**
 * Where does `query` occur in the ORIGINAL `text`? Returns UTF-16
 * [start, end) ranges so clients can highlight it, whatever the
 * script, accents or punctuation in between.
 */
function highlightRanges(text, query, lang = 'und') {
  const plan = queryPlan(query, lang);
  if (!plan || !text) return [];
  // Map every letter/digit of the original to its folded form.
  const chars = [];
  for (let i = 0; i < text.length;) {
    const cp = text.codePointAt(i);
    const ch = String.fromCodePoint(cp);
    const f = fold(ch, lang).replace(/[^\p{L}\p{N}]/gu, '');
    for (const fc of f) chars.push({ c: fc, start: i, end: i + ch.length });
    i += ch.length;
  }
  const needle = plan.mode === 'substring' ? plan.needle : plan.needle.trim().replace(/ /g, '');
  if (!needle) return [];
  const isLetter = (idx) => idx >= 0 && idx < text.length && /[\p{L}\p{N}]/u.test(String.fromCodePoint(text.codePointAt(idx)));
  const ranges = [];
  // Compare code point by code point so positions map 1:1 to `chars`.
  const hayArr = chars.map((x) => x.c);
  const needleArr = [...needle];
  for (let i = 0; i + needleArr.length <= hayArr.length; i++) {
    let ok = true;
    for (let k = 0; k < needleArr.length; k++) if (hayArr[i + k] !== needleArr[k]) { ok = false; break; }
    if (!ok) continue;
    const start = chars[i].start;
    const end = chars[i + needleArr.length - 1].end;
    if (plan.mode === 'word' && (isLetter(start - 1) || isLetter(end))) continue;
    ranges.push([start, end]);
    i += needleArr.length - 1;
  }
  return ranges;
}

module.exports = {
  langCode, isContinuous, fold, words, indexColumns, queryPlan, likeEscape, highlightRanges,
};
