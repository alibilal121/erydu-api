import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronLeft } from 'lucide-react';
import { listBooks, listCategories } from '../api/client';
import BookCard from '../components/BookCard';
import { useLocale, tr, lx } from '../contexts/LocaleContext';

const LANGS = [['ar', 'Arabic', 'العربية'], ['en', 'English', 'الإنكليزية'], ['fr', 'French', 'الفرنسية'], ['es', 'Spanish', 'الإسبانية'], ['de', 'German', 'الألمانية'], ['tr', 'Turkish', 'التركية'], ['zh', 'Chinese', 'الصينية'], ['ja', 'Japanese', 'اليابانية'], ['ko', 'Korean', 'الكورية'], ['ku', 'Kurdish', 'الكردية']];
const FORMATS = [['audio', tr('Audiobooks', 'كتب مسموعة')], ['text', tr('Text (PDF / EPUB)', 'نص (PDF / EPUB)')]];
const STAGES = [['kg', tr('Kindergarten', 'روضة')], ['primary', tr('Primary', 'ابتدائي')], ['middle', tr('Middle', 'متوسط')], ['secondary', tr('Secondary', 'إعدادي')], ['adult', tr('Adult / university', 'بالغون / جامعي')]];

const SORTS = [
  { id: 'recent',     label: tr('Newest','الأحدث') },
  { id: 'popular',    label: tr('Popular','الأكثر شيوعًا') },
  { id: 'price_asc',  label: tr('Price ↑','السعر ↑') },
  { id: 'price_desc', label: tr('Price ↓','السعر ↓') },
  { id: 'title',      label: tr('Title A–Z','العنوان أ–ي') },
];

export default function Search() {
  const [params, setParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [result, setResult] = useState({ books: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const { t } = useLocale();

  const q = params.get('q') || '';
  const grade = params.get('grade') || '';
  const subject = params.get('subject') || '';
  const sort = params.get('sort') || 'recent';
  const freeOnly = params.get('free') === '1';
  const language = params.get('lang') || '';
  const format = params.get('format') || '';
  const stage = params.get('stage') || '';

  useEffect(() => { listCategories().then(setCategories); }, []);

  useEffect(() => {
    setLoading(true);
    listBooks({ search: q, gradeId: grade, subjectId: subject, language, format, stage, sort, freeOnly, limit: 60 })
      .then(setResult)
      .finally(() => setLoading(false));
  }, [q, grade, subject, sort, freeOnly, language, format, stage]);

  const set = (key, val) => {
    const p = new URLSearchParams(params);
    if (val) p.set(key, val); else p.delete(key);
    setParams(p);
  };

  const reset = () => setParams(new URLSearchParams());
  const hasFilters = q || grade || subject || freeOnly || language || format || stage;

  const activeGrade = categories.find(g => g.id === grade);
  const activeSubject = activeGrade?.subjects.find(s => s.id === subject);
  const pageTitle = q
    ? `{t('search.resultsFor')} "${q}"`
    : (activeSubject ? lx(activeSubject, 'name')
      : (activeGrade ? lx(activeGrade, 'name') : t('search.allBooks')));

  // ── Filter content (shared between sidebar + mobile sheet) ──
  const FilterContent = () => (
    <>
      <div className="mb-4">
        <div className="text-xs font-medium text-zinc-600 mb-2">{tr('Language', 'اللغة')}</div>
        <select value={language} onChange={e => set('lang', e.target.value)} className="w-full border border-zinc-200 rounded-lg p-2.5 text-sm bg-white">
          <option value="">{tr('All languages', 'كل اللغات')}</option>
          {LANGS.map(([c, en, a]) => <option key={c} value={c}>{tr(en, a)}</option>)}
        </select>
      </div>
      <div className="mb-4">
        <div className="text-xs font-medium text-zinc-600 mb-2">{tr('Type', 'النوع')}</div>
        <select value={format} onChange={e => set('format', e.target.value)} className="w-full border border-zinc-200 rounded-lg p-2.5 text-sm bg-white">
          <option value="">{tr('Audio and text', 'صوت ونص')}</option>
          {FORMATS.map(([c, l]) => <option key={c} value={c}>{l}</option>)}
        </select>
      </div>
      <div className="mb-4">
        <div className="text-xs font-medium text-zinc-600 mb-2">{tr('Stage', 'المرحلة')}</div>
        <select value={stage} onChange={e => set('stage', e.target.value)} className="w-full border border-zinc-200 rounded-lg p-2.5 text-sm bg-white">
          <option value="">{tr('All stages', 'كل المراحل')}</option>
          {STAGES.map(([c, l]) => <option key={c} value={c}>{l}</option>)}
        </select>
      </div>
      <div className="mb-4">
        <div className="text-xs font-medium text-zinc-600 mb-2">{t('search.grade')}</div>
        <select value={grade} onChange={e => { set('grade', e.target.value); set('subject', ''); }}
          className="w-full border border-zinc-200 rounded-lg p-2.5 text-sm bg-white">
          <option value="">{t('search.allGrades')}</option>
          {categories.map(g => <option key={g.id} value={g.id}>{lx(g, 'name')} ({g.book_count})</option>)}
        </select>
      </div>
      {activeGrade && activeGrade.subjects.length > 0 && (
        <div className="mb-4">
          <div className="text-xs font-medium text-zinc-600 mb-2">{t('search.subject')}</div>
          <select value={subject} onChange={e => set('subject', e.target.value)}
            className="w-full border border-zinc-200 rounded-lg p-2.5 text-sm bg-white">
            <option value="">{t('search.allSubjects')}</option>
            {activeGrade.subjects.map(s => <option key={s.id} value={s.id}>{lx(s, 'name')} ({s.book_count})</option>)}
          </select>
        </div>
      )}
      <div className="mb-4">
        <div className="text-xs font-medium text-zinc-600 mb-2">{t('search.price')}</div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={freeOnly} onChange={e => set('free', e.target.checked ? '1' : '')} />{t('search.freeOnly')}</label>
      </div>
      <div>
        <div className="text-xs font-medium text-zinc-600 mb-2">{t('search.sortBy')}</div>
        <select value={sort} onChange={e => set('sort', e.target.value)}
          className="w-full border border-zinc-200 rounded-lg p-2.5 text-sm bg-white">
          {SORTS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
      </div>
    </>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 md:py-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <Link to="/" className="md:hidden text-zinc-500 hover:text-zinc-900 p-1 -ms-1">
          <ChevronLeft size={22} />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="text-lg md:text-2xl font-extrabold tracking-tight truncate">{pageTitle}</h1>
          <p className="text-xs md:text-sm text-zinc-500 mt-0.5">
            {loading ? t('search.searching') : `${result.total} book${result.total === 1 ? '' : 's'}`}
          </p>
        </div>
        <button onClick={() => setMobileFilterOpen(true)}
          className="md:hidden px-3 py-2 rounded-lg border border-zinc-200 inline-flex items-center gap-1.5 text-sm bg-white">
          <SlidersHorizontal size={14} /> {t('search.filters')}
          {hasFilters && <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Desktop sidebar */}
        <aside className="hidden md:block space-y-4">
          <div className="bg-white rounded-xl border border-zinc-200 p-4 sticky top-20">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-sm">{tr('Filters','التصفية')}</h3>
              {hasFilters && (
                <button onClick={reset} className="text-xs text-rose-600 hover:underline inline-flex items-center gap-1">
                  <X size={11} /> {t('search.clear')}
                </button>
              )}
            </div>
            <FilterContent />
          </div>
        </aside>

        {/* Results */}
        <div className="md:col-span-3">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5">
              {[1,2,3,4,5,6].map(i => <div key={i} className="aspect-[3/4] bg-zinc-100 rounded-xl animate-pulse" />)}
            </div>
          ) : result.books.length === 0 ? (
            <div className="bg-white rounded-xl border border-zinc-200 p-10 md:p-16 text-center">
              <div className="text-5xl mb-4 opacity-40">🔍</div>
              <div className="font-medium text-zinc-700">{t('search.noMatch')}</div>
              <div className="text-sm text-zinc-500 mt-1">{t('search.tryAgain')}</div>
              {hasFilters && (
                <button onClick={reset} className="mt-4 px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm hover:bg-emerald-700">
                  {t('search.clearAll')}
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5">
              {result.books.map(b => <BookCard key={b.id} book={b} />)}
            </div>
          )}
        </div>
      </div>

      {/* Mobile filter bottom sheet */}
      {mobileFilterOpen && (
        <>
          <div
            className="md:hidden fixed inset-0 bg-black/50 z-50 transition-opacity"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="md:hidden fixed left-0 right-0 bottom-0 z-50 bg-white rounded-t-2xl shadow-2xl max-h-[80vh] flex flex-col"
            style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-100">
              <h3 className="font-semibold">{tr('Filters','التصفية')}</h3>
              <button onClick={() => setMobileFilterOpen(false)} className="w-9 h-9 rounded-lg hover:bg-zinc-100 flex items-center justify-center">
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <FilterContent />
            </div>
            <div className="border-t border-zinc-100 px-5 py-3 flex gap-2">
              {hasFilters && (
                <button onClick={reset} className="flex-1 py-3 rounded-lg border text-sm font-medium">{tr('Clear','مسح')}</button>
              )}
              <button onClick={() => setMobileFilterOpen(false)} className="flex-1 py-3 rounded-lg bg-emerald-600 text-white text-sm font-semibold">
                {t('search.show')} {result.total} {result.total === 1 ? t('search.book') : t('search.books')}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
