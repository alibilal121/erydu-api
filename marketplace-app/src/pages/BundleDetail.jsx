import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Check, Package, Tag, User } from 'lucide-react';
import { getBundle, checkoutBundle, mediaUrl } from '../api/client';
import { useAuth } from '../contexts/AuthContext';

import { tr, lx, lxSub } from '../contexts/LocaleContext';
export default function BundleDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const [bundle, setBundle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    getBundle(id).then(setBundle).catch(() => setBundle(null)).finally(() => setLoading(false));
  }, [id]);

  const buy = async () => {
    if (!user) { nav('/login?next=/bundles/' + id); return; }
    setBuying(true); setMsg(null);
    try {
      const d = await checkoutBundle(id);
      if (d.method === 'free') { setBundle(b => ({ ...b, owned: true })); setMsg({ ok: true, text: tr('Bundle added to your library.','تمت إضافة الحزمة إلى مكتبتك.') }); }
      else if (d.method === 'stripe' && d.url) { window.location.href = d.url; }
      else { setMsg({ ok: true, text: d.message || 'Order created — ask admin to confirm.' }); }
    } catch (e) { setMsg({ ok: false, text: e.response?.data?.error || e.message }); }
    finally { setBuying(false); }
  };

  if (loading) return <div className="max-w-6xl mx-auto px-4 py-12 text-zinc-400">{tr('Loading…','جارٍ التحميل…')}</div>;
  if (!bundle) return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <Link to="/bundles" className="text-sm text-zinc-500 hover:text-zinc-900 inline-flex items-center gap-1"><ArrowLeft size={14} /> {tr('All bundles','كل الحزم')}</Link>
      <div className="mt-6 text-rose-600">{tr('Bundle not found','الحزمة غير موجودة')}</div>
    </div>
  );

  const original = Number(bundle.original_total || 0);
  const price = Number(bundle.price || 0);
  const savings = Math.max(0, original - price);
  const savingsPct = original > 0 ? Math.round((savings / original) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <Link to="/bundles" className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900 mb-5">
        <ArrowLeft size={14} /> {tr('All bundles','كل الحزم')}
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <div className="sticky top-20">
            <div className="aspect-[16/9] bg-gradient-to-br from-blue-50 to-emerald-50 rounded-2xl overflow-hidden border border-zinc-200 shadow-sm flex items-center justify-center">
              {bundle.cover_url
                ? <img src={mediaUrl(bundle.cover_url)} alt="" className="w-full h-full object-cover" />
                : <Package size={72} className="text-zinc-300" />}
            </div>
            {savingsPct > 0 && (
              <div className="mt-3 inline-flex items-center gap-1 bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-1.5 rounded-lg text-sm font-medium">
                <Tag size={14} /> Save {savings.toLocaleString()} {bundle.currency} ({savingsPct}% off)
              </div>
            )}
          </div>
        </div>

        <div className="md:col-span-2">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-700 mb-2">
            <Package size={14} /> Bundle of {bundle.total_books} books
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight leading-tight">{lx(bundle, 'title')}</h1>
          {lxSub(bundle, 'title') && <div className="text-zinc-500 mt-1.5 text-lg">{lxSub(bundle, 'title')}</div>}

          <Link to={`/teachers/${bundle.creator_name}`} className="mt-5 flex items-center gap-3 bg-white rounded-xl border border-zinc-200 p-3 hover:border-emerald-300 transition group">
            <div className="w-11 h-11 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold shrink-0 overflow-hidden">
              {bundle.creator_avatar
                ? <img src={mediaUrl(bundle.creator_avatar)} alt="" className="w-full h-full object-cover" />
                : <User size={20} />}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold truncate group-hover:text-emerald-700">{bundle.creator_name}</div>
              <div className="text-xs text-zinc-500">{tr('Bundle creator','منشئ الحزمة')}</div>
            </div>
            <span className="text-xs text-emerald-700 font-medium shrink-0">{tr('View profile →','عرض الملف ←')}</span>
          </Link>

          <div className="mt-6">
            <div className="flex items-center gap-4 flex-wrap">
              <span className="text-3xl font-bold text-emerald-700">
                {price === 0 ? tr('Free','مجاني') : `${price.toLocaleString()} ${bundle.currency}`}
              </span>
              {savings > 0 && (
                <span className="text-lg text-zinc-400 line-through">
                  {original.toLocaleString()} {bundle.currency}
                </span>
              )}
            </div>
            <div className="mt-4 flex items-center gap-3 flex-wrap">
              {bundle.owned ? (
                <span className="px-5 py-2.5 rounded-lg bg-emerald-50 text-emerald-700 text-sm font-medium inline-flex items-center gap-2">
                  <Check size={16} />{tr('Owned — open in School tab','تملكه — افتحه في تبويب المدرسة')}</span>
              ) : (
                <button onClick={buy} disabled={buying}
                  className="px-6 py-3 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 inline-flex items-center gap-2 font-medium shadow-sm">
                  {buying ? tr('Processing…','جارٍ المعالجة…') : (price === 0 ? <>{tr('Get for free','احصل عليه مجانًا')}</> : <><ShoppingCart size={16} /> {tr('Buy bundle','اشترِ الحزمة')}</>)}
                </button>
              )}
            </div>
            {msg && (
              <div className={`mt-4 px-4 py-3 rounded-lg text-sm ${msg.ok ? 'bg-emerald-50 text-emerald-800 border border-emerald-100' : 'bg-rose-50 text-rose-800 border border-rose-100'}`}>
                {msg.text}
              </div>
            )}
          </div>

          {(bundle.description_ar || bundle.description_en) && (
            <div className="mt-8">
              <h2 className="font-semibold mb-3 text-lg">{tr('About this bundle','عن هذه الحزمة')}</h2>
              <div className="text-sm text-zinc-600 whitespace-pre-wrap leading-relaxed">{lx(bundle, 'description')}</div>
            </div>
          )}

          <div className="mt-8">
            <h2 className="font-semibold mb-4 text-lg">Includes {bundle.books.length} books</h2>
            <div className="space-y-3">
              {bundle.books.map(b => (
                <Link key={b.id} to={`/books/${b.id}`}
                  className="flex items-center gap-4 bg-white rounded-xl border border-zinc-200 p-3 hover:border-emerald-300 transition group">
                  <div className="w-12 h-16 rounded-lg bg-gradient-to-br from-emerald-50 to-sky-50 overflow-hidden flex items-center justify-center shrink-0 text-2xl">
                    {b.cover_url ? <img src={mediaUrl(b.cover_url)} alt="" className="w-full h-full object-cover" /> : '📚'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-medium truncate group-hover:text-emerald-700">{lx(b, 'title')}</div>
                    {lxSub(b, 'title') && <div className="text-xs text-zinc-500 truncate">{lxSub(b, 'title')}</div>}
                    <div className="text-xs text-zinc-400 mt-0.5">{b.total_lessons || 0} lessons · {Number(b.rating_count) > 0 ? `${Number(b.rating_avg).toFixed(1)} ★` : 'no ratings'}</div>
                  </div>
                  <div className="text-sm font-medium text-zinc-700 shrink-0 tabular-nums">
                    {Number(b.price) === 0 ? tr('Free','مجاني') : `${Number(b.price).toLocaleString()} ${b.currency}`}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
