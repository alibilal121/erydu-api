import { createContext, useContext, useEffect, useLayoutEffect, useState, useCallback, useMemo } from 'react';
import api from '../api/client';

const LocaleCtx = createContext(null);

const STORAGE_KEY = 'market_locale';
const CACHE_PREFIX = 'market_i18n_v1_';
const SUPPORTED = ['ar', 'en', 'ku'];
const DEFAULT_LOCALE = 'ar'; // the marketplace is built mainly for Iraqi readers: Arabic first, English second

const safeGet = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const safeSet = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };

function detectInitial() {
  const stored = safeGet(STORAGE_KEY);
  return stored && SUPPORTED.includes(stored) ? stored : DEFAULT_LOCALE;
}
function readCache(l) {
  try { return JSON.parse(safeGet(CACHE_PREFIX + l) || 'null') || {}; } catch { return {}; }
}
const dirOf = (l) => (l === 'ar' || l === 'ku' ? 'rtl' : 'ltr');

// The locale lives in a module variable too, so plain helpers (tr / lx / ln) work anywhere without a hook.
// Switching language re-mounts the tree (see <Fragment key>), so every helper re-evaluates.
let current = detectInitial();

/** Inline bilingual text: tr('Free', 'مجاني'). Kurdish falls back to Arabic. */
export const tr = (en, ar) => (current === 'en' ? en : ar);

/** Text of a record in the reader's language: lx(book, 'title') reads title_ar / title_en, falling back to the other. */
export function lx(o, base) {
  const ar = o?.[base + '_ar'];
  const en = o?.[base + '_en'];
  return current === 'en' ? (en || ar || '') : (ar || en || '');
}
/** The other language's text for a subtitle — empty when identical or missing. */
export function lxSub(o, base) {
  const ar = o?.[base + '_ar'];
  const en = o?.[base + '_en'];
  const alt = current === 'en' ? ar : en;
  return alt && alt !== lx(o, base) ? alt : '';
}
/** For API fields like grade_name (English) + grade_name_ar. */
export function ln(o, base) {
  const en = o?.[base];
  const ar = o?.[base + '_ar'];
  return current === 'en' ? (en || ar || '') : (ar || en || '');
}

export function LocaleProvider({ children }) {
  const [locale] = useState(detectInitial);
  const [strings, setStrings] = useState(() => readCache(detectInitial()));
  const [loading, setLoading] = useState(false);

  current = locale; // before children render

  // Language and direction are set before paint (index.html does the very first frame).
  useLayoutEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dirOf(locale);
    document.title = locale === 'en' ? 'Erydu Marketplace' : 'سوق إريدو';
    safeSet(STORAGE_KEY, locale);
  }, [locale]);

  // Server translations (the same table the admin panel edits): cached copy first, refreshed in the background.
  useEffect(() => {
    let cancelled = false;
    setStrings(readCache(locale));
    setLoading(true);
    (async () => {
      try {
        const r = await api.get(`/i18n/translations/${locale}`);
        if (cancelled || !r.data || typeof r.data !== 'object') return;
        setStrings(r.data);
        safeSet(CACHE_PREFIX + locale, JSON.stringify(r.data));
      } catch (e) {
        console.error('i18n load failed:', e?.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [locale]);

  // Some pages build lists of labels once (module level), so a language change reloads the page:
  // the choice is saved first and the new language is in place from the first frame.
  const switchTo = useCallback((l) => {
    if (!SUPPORTED.includes(l) || l === current) return;
    safeSet(STORAGE_KEY, l);
    window.location.reload();
  }, []);
  const setLocale = switchTo;
  const toggleLocale = useCallback(() => switchTo(current === 'ar' ? 'en' : 'ar'), [switchTo]);

  // t(key): server text, otherwise the key (callers pair keys with tr() where a fallback matters)
  const t = useCallback((key) => strings[key] || key, [strings]);

  const dir = dirOf(locale);
  const value = useMemo(() => ({ locale, setLocale, toggleLocale, t, tr, dir, isRtl: dir === 'rtl', loading }),
    [locale, setLocale, toggleLocale, t, dir, loading]);

  return (
    <LocaleCtx.Provider value={value}>
      {children}
    </LocaleCtx.Provider>
  );
}

const SAFE_DEFAULT = {
  locale: 'ar', setLocale: () => {}, toggleLocale: () => {}, t: (k) => k, tr, dir: 'rtl', isRtl: true, loading: false,
};

export const useLocale = () => useContext(LocaleCtx) || SAFE_DEFAULT;
