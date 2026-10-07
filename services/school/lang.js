// School content languages. Arabic is the default (the app is made for Iraqi students) and English is
// second. When the requested language has no text for something, show the OTHER of the two instead of a
// raw code, then any remaining language, and only then the record's code.
const KNOWN = ['ar', 'en', 'ku'];

const norm = (lang) => (KNOWN.includes(lang) ? lang : 'ar');

/** The language to fall back to when `lang` has no translation row. */
const fbLang = (lang) => (norm(lang) === 'ar' ? 'en' : 'ar');

/** Order in which languages are tried for `lang`: requested, its fallback, then the rest. */
const order = (lang, avail = KNOWN) =>
  [...new Set([norm(lang), fbLang(lang), ...KNOWN])].filter((l) => avail.includes(l));

/** SQL list of a record's own language columns, e.g. NULLIF(l.title_en,''), NULLIF(l.title_ar,'') */
const cols = (alias, base, lang, avail = KNOWN) =>
  order(lang, avail).map((l) => `NULLIF(${alias}.${base}_${l}, '')`).join(', ');

/** Pick a value out of an {en, ar, ku} map using the same order. */
const pick = (map, lang) => {
  if (!map || typeof map !== 'object') return map;
  for (const l of order(lang)) if (map[l] != null && map[l] !== '') return map[l];
  return null;
};

module.exports = { KNOWN, norm, fbLang, order, cols, pick };
