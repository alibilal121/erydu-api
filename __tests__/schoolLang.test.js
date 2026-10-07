// Arabic is the default school language, English second; a missing language falls back to the other.
const SL = require('../services/school/lang');

test('fallback language is the other of Arabic/English', () => {
  expect(SL.fbLang('ar')).toBe('en');
  expect(SL.fbLang('en')).toBe('ar');
  expect(SL.fbLang('ku')).toBe('ar');
  expect(SL.fbLang('fr')).toBe('en'); // unknown language is treated as the default (Arabic)
  expect(SL.norm(undefined)).toBe('ar');
});

test('language order: requested, its fallback, then the rest, without duplicates', () => {
  expect(SL.order('en')).toEqual(['en', 'ar', 'ku']);
  expect(SL.order('ar')).toEqual(['ar', 'en', 'ku']);
  expect(SL.order('ku')).toEqual(['ku', 'ar', 'en']);
  expect(SL.order('en', ['ar', 'en'])).toEqual(['en', 'ar']); // tables without a Kurdish column
});

test('column list for SQL is injection-safe and ordered', () => {
  expect(SL.cols('l', 'title', 'en')).toBe("NULLIF(l.title_en, ''), NULLIF(l.title_ar, ''), NULLIF(l.title_ku, '')");
  expect(SL.cols('t', 'name', 'ar', ['ar', 'en'])).toBe("NULLIF(t.name_ar, ''), NULLIF(t.name_en, '')");
  // hostile input is normalised to a known language, never put into SQL as-is
  expect(SL.cols('l', 'title', "en'; DROP TABLE x;--")).toBe("NULLIF(l.title_ar, ''), NULLIF(l.title_en, ''), NULLIF(l.title_ku, '')");
});

test('picking text from a language map falls back to Arabic when English is missing', () => {
  expect(SL.pick({ ar: 'مرحبا' }, 'en')).toBe('مرحبا');
  expect(SL.pick({ en: 'Hello', ar: 'مرحبا' }, 'en')).toBe('Hello');
  expect(SL.pick({ en: '', ar: 'مرحبا' }, 'en')).toBe('مرحبا');
  expect(SL.pick({ en: 'Hello' }, 'ar')).toBe('Hello');
  expect(SL.pick({}, 'en')).toBeNull();
});

test('item text projection uses the same fallback', () => {
  const { projectToLang } = require('../services/school/itemService');
  const payload = { question: { ar: 'سؤال' }, options: [{ en: 'A', ar: 'أ' }, { ar: 'ب' }] };
  expect(projectToLang(payload, 'en')).toEqual({ question: 'سؤال', options: ['A', 'ب'] });
  expect(projectToLang(payload, 'ar')).toEqual({ question: 'سؤال', options: ['أ', 'ب'] });
});
