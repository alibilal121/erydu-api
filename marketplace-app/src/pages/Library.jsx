import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { listInProgress } from '../api/client';
import BookCard from '../components/BookCard';
import { useLocale, tr, lx } from '../contexts/LocaleContext';
import { BookOpen, TrendingUp, X, RotateCcw } from 'lucide-react';

export default function Library() {
  const { user } = useAuth();
  const { t } = useLocale();
  const [books, setBooks] = useState([]);
  const [inProgress, setInProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removed, setRemoved] = useState([]);
  const [showRemoved, setShowRemoved] = useState(false);

  const hide = async (b) => {
    if (!window.confirm(tr('Remove this book from your library? You keep it and your progress, and can bring it back.', 'إزالة هذا الكتاب من مكتبتك؟ يبقى ملكك ويُحفظ تقدّمك، ويمكنك إعادته.'))) return;
    try { await api.post(`/marketplace/my-purchases/${b.id}/hide`); setBooks(l => l.filter(x => x.id !== b.id)); setRemoved(l => [b, ...l]); } catch { /* stays */ }
  };
  const restore = async (b) => {
    try { await api.post(`/marketplace/my-purchases/${b.id}/unhide`); setRemoved(l => l.filter(x => x.id !== b.id)); setBooks(l => [b, ...l]); } catch { /* stays */ }
  };
  const toggleRemoved = () => {
    const next = !showRemoved; setShowRemoved(next);
    if (next) api.get('/marketplace/my-purchases', { params: { hidden: 1 } }).then(r => setRemoved(r.data || [])).catch(() => setRemoved([]));
  };

  useEffect(() => {
    if (!user) return;
    Promise.all([
      api.get('/marketplace/my-purchases').catch(() => ({ data: [] })),
      listInProgress(6).catch(() => []),
    ]).then(([r, prog]) => {
      setBooks(r.data || []);
      setInProgress(prog || []);
    }).finally(() => setLoading(false));
  }, [user]);

  if (!user) return (
    <div className="max-w-6xl mx-auto px-4 py-16 text-center">
      <p className="text-zinc-500"><Link to="/login" className="text-emerald-600 hover:underline">{tr('Sign in','سجّل الدخول')}</Link> {tr('to see your library.','لعرض مكتبتك.')}</p>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {inProgress.length > 0 && (
        <section className="mb-10">
          <h2 className="text-sm font-semibold text-zinc-900 mb-3 inline-flex items-center gap-2">
            <TrendingUp size={16} className="text-emerald-600" />{tr('Continue reading','تابع القراءة')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {inProgress.map(b => (
              <Link key={b.id} to={`/books/${b.id}`} className="bg-white rounded-xl border border-zinc-200 p-4 hover:border-emerald-300 hover:shadow-sm transition flex items-start gap-4">
                <div className="w-12 h-16 rounded-lg bg-gradient-to-br from-emerald-50 to-sky-50 flex items-center justify-center text-2xl shrink-0 overflow-hidden">
                  {b.cover_url ? <img src={b.cover_url} alt="" className="w-full h-full object-cover" /> : '📚'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold truncate">{lx(b, 'title')}</div>
                  <div className="text-xs text-zinc-500 mt-0.5 truncate">
                    {b.last_lesson_title ? `{t('library.last')} ${b.last_lesson_title}` : t('library.notStarted')}
                  </div>
                  <div className="mt-2 h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-600 rounded-full" style={{ width: (b.overall_pct || 0) + '%' }} />
                  </div>
                  <div className="text-[11px] text-zinc-500 mt-1">{b.lessons_completed || 0} of {b.total_lessons || 0} lessons · {b.overall_pct || 0}%</div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <h1 className="text-2xl font-extrabold tracking-tight mb-6 inline-flex items-center gap-2">
        <BookOpen size={24} className="text-emerald-600" />{tr('My library','مكتبتي')}</h1>
      {loading ? <div className="text-zinc-400">{tr('Loading…','جارٍ التحميل…')}</div> :
       books.length === 0 ? (
        <div className="text-center py-20 text-zinc-400">
          <div className="text-5xl mb-4 opacity-40">📖</div>
          <div className="font-medium text-zinc-500">{t('library.empty')}</div>
          <Link to="/" className="text-sm text-emerald-600 hover:underline mt-2 inline-block">{t('library.browseBooks')}</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {books.map(b => (
            <div key={b.id} className="relative">
              <BookCard book={b} />
              <button type="button" onClick={() => hide(b)} aria-label={tr('Remove from my library','إزالة من مكتبتي')} title={tr('Remove from my library','إزالة من مكتبتي')}
                className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-white/95 shadow flex items-center justify-center text-zinc-600 hover:text-rose-600"><X size={14} /></button>
            </div>
          ))}
        </div>
      )}

      <div className="mt-10 border-t border-zinc-200 pt-4">
        <button type="button" onClick={toggleRemoved} className="text-sm font-semibold text-zinc-600 hover:text-emerald-700">{tr('Removed books','الكتب المزالة')}</button>
        {showRemoved && (
          <div className="mt-3 space-y-2">
            {removed.length === 0 ? <p className="text-sm text-zinc-500">{tr('No removed books.','لا توجد كتب مزالة.')}</p> : removed.map(b => (
              <div key={b.id} className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-3">
                <span className="min-w-0 flex-1 truncate text-sm font-semibold">{lx(b, 'title')}</span>
                <button type="button" onClick={() => restore(b)} className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-50"><RotateCcw size={13} /> {tr('Bring back','إعادة')}</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
