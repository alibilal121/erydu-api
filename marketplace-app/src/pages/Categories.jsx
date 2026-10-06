import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { listCategories } from '../api/client';

import { tr, lx } from '../contexts/LocaleContext';
export default function Categories() {
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listCategories().then(setCats).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="max-w-6xl mx-auto px-4 py-12 text-zinc-400">{tr('Loading…','جارٍ التحميل…')}</div>;

  if (cats.length === 0) return (
    <div className="max-w-6xl mx-auto px-4 py-20 text-center text-zinc-400">
      <div className="text-5xl mb-4 opacity-40">📚</div>
      <div className="font-medium text-zinc-500">{tr('No categories yet','لا توجد تصنيفات بعد')}</div>
      <div className="text-sm mt-1">{tr('Books will appear here as they are published.','ستظهر الكتب هنا عند نشرها.')}</div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-extrabold tracking-tight mb-2">{tr('Browse by grade','تصفّح حسب الصف')}</h1>
      <p className="text-sm text-zinc-500 mb-8">{tr('Pick a grade to see available subjects.','اختر صفًا لعرض المواد المتاحة.')}</p>

      <div className="space-y-8">
        {cats.map(g => (
          <div key={g.id}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">{lx(g, 'name')}</h2>
              <span className="text-xs text-zinc-500">{g.book_count} book{g.book_count === 1 ? '' : 's'}</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {g.subjects.map(s => (
                <Link
                  key={s.id}
                  to={`/search?grade=${g.id}&subject=${s.id}`}
                  className="flex items-center gap-3 bg-white rounded-xl border border-zinc-200 p-3 hover:border-emerald-300 hover:shadow-sm transition group"
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-white text-sm font-bold shrink-0"
                    style={{ background: s.color || '#10b981' }}
                  >
                    {(lx(s, 'name') || '?')[0]}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium truncate">{lx(s, 'name')}</div>
                    <div className="text-xs text-zinc-500">{s.book_count} book{s.book_count === 1 ? '' : 's'}</div>
                  </div>
                  <ChevronRight size={14} className="text-zinc-300 group-hover:text-emerald-600 shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
