import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Award, BookOpen, Star, TrendingUp } from 'lucide-react';
import { getTopTeachers, mediaUrl } from '../api/client';
import { useLocale, tr } from '../contexts/LocaleContext';

export default function Teachers() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const { t } = useLocale();

  useEffect(() => {
    getTopTeachers(60).then(setRows).catch(() => setRows([])).finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-center gap-3 mb-2">
        <Users size={28} className="text-emerald-600" />
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">{t('teachers.title')}</h1>
      </div>
      <p className="text-sm text-zinc-500 mb-8">{t('teachers.subtitle')}</p>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1,2,3].map(i => <div key={i} className="h-48 bg-zinc-100 rounded-xl animate-pulse" />)}
        </div>
      ) : rows.length === 0 ? (
        <div className="text-center py-20 text-zinc-400 bg-white rounded-xl border border-zinc-200">
          <div className="text-5xl mb-4 opacity-40">👩‍🏫</div>
          <div className="font-medium text-zinc-500">{t('teachers.noTeachers')}</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {rows.map((t) => (
            <Link
              key={t.id}
              to={`/teachers/${t.username}`}
              className="block bg-white rounded-xl border border-zinc-200 p-5 hover:border-emerald-300 hover:shadow-md transition group"
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-emerald-100 to-sky-100 flex items-center justify-center font-bold text-emerald-700 text-xl shrink-0 overflow-hidden">
                  {t.avatar_url
                    ? <img src={mediaUrl(t.avatar_url)} alt="" className="w-full h-full object-cover" />
                    : (t.username || '?')[0].toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold truncate group-hover:text-emerald-700">{t.username}</span>
                    {t.verified === 1 && <Award size={14} className="text-emerald-600 shrink-0" title={tr('Verified teacher','معلم موثّق')} />}
                  </div>
                  <div className="text-xs text-zinc-500 mt-0.5">
                    {t.book_count} book{t.book_count === 1 ? '' : 's'} · {t.total_sales} sale{t.total_sales === 1 ? '' : 's'}
                  </div>
                </div>
              </div>

              {(t.bio_ar || t.bio_en) && (
                <div className="text-sm text-zinc-600 line-clamp-3 mb-3 leading-relaxed">
                  {t.bio_ar || t.bio_en}
                </div>
              )}

              <div className="flex items-center gap-3 pt-3 border-t border-zinc-100 text-xs">
                <span className="inline-flex items-center gap-1 text-zinc-500">
                  <BookOpen size={12} /> {t.book_count} book{t.book_count === 1 ? '' : 's'}
                </span>
                {Number(t.total_ratings) > 0 ? (
                  <span className="inline-flex items-center gap-1 text-amber-600 font-medium">
                    <Star size={12} className="fill-amber-500 text-amber-500" /> {Number(t.avg_rating).toFixed(1)}
                  </span>
                ) : (
                  <span className="text-zinc-400">{tr('No ratings yet','لا توجد تقييمات بعد')}</span>
                )}
                <span className="ms-auto text-emerald-700 font-medium">{t('teachers.visit')}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
