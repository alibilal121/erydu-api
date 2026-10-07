import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Check, ShoppingCart, Lock, User, BookOpen, Calendar, Eye, Heart, Play, TrendingUp, Headphones } from 'lucide-react';
import { getBook, recordView, checkoutBook, listMyPurchases, addToWishlist, removeWishlist, mediaUrl } from '../api/client';
import Stars from '../components/Stars';
import ReviewSection from '../components/ReviewSection';
import PreviewModal from '../components/PreviewModal';
import { useAuth } from '../contexts/AuthContext';
import { useLocale, tr, lx, lxSub, ln } from '../contexts/LocaleContext';

export default function BookDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const { t } = useLocale();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);
  const [owned, setOwned] = useState(false);
  const [msg, setMsg] = useState(null);
  const [wishlisted, setWishlisted] = useState(false);
  const [wishBusy, setWishBusy] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    getBook(id).then(b => { setBook(b); setWishlisted(!!b.wishlisted); }).catch(() => setBook(null)).finally(() => setLoading(false));
    recordView(id);
    if (user) {
      listMyPurchases().then(list => setOwned(list.some(b => b.id === id))).catch(() => {});
    }
  }, [id, user]);

  const toggleWishlist = async () => {
    if (!user) { nav('/login?next=/books/' + id); return; }
    setWishBusy(true);
    try {
      if (wishlisted) { await removeWishlist(id); setWishlisted(false); }
      else { await addToWishlist(id); setWishlisted(true); }
    } catch {}
    finally { setWishBusy(false); }
  };

  const buy = async () => {
    if (!user) { nav('/login?next=/books/' + id); return; }
    setBuying(true); setMsg(null);
    try {
      const d = await checkoutBook(id);
      if (d.method === 'free') { setOwned(true); setMsg({ ok: true, text: tr('Added to your library.','تمت الإضافة إلى مكتبتك.') }); }
      else if (d.method === 'stripe' && d.url) { window.location.href = d.url; }
      else { setMsg({ ok: true, text: d.message || 'Order created — ask admin to confirm payment.' }); }
    } catch (e) { setMsg({ ok: false, text: e.response?.data?.error || e.message }); }
    finally { setBuying(false); }
  };

  if (loading) return <div className="max-w-6xl mx-auto px-4 py-12 text-zinc-400">{tr('Loading…','جارٍ التحميل…')}</div>;
  if (!book) return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <Link to="/" className="text-sm text-zinc-500 hover:text-zinc-900 inline-flex items-center gap-1"><ArrowLeft size={14} /> {tr('Back','رجوع')}</Link>
      <div className="mt-6 text-rose-600">{tr('Book not found','الكتاب غير موجود')}</div>
    </div>
  );

  const lessons = (book.units || []).flatMap(u => u.lessons || []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 md:py-8 pb-32 md:pb-8">
      <Link to="/" className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900 mb-5">
        <ArrowLeft size={14} />{t('book.back')}</Link>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Cover + meta */}
        <div className="md:col-span-1">
          <div className="sticky top-20">
            <div className="aspect-[3/4] bg-gradient-to-br from-emerald-50 to-sky-50 rounded-2xl overflow-hidden border border-zinc-200 shadow-sm">
              {book.cover_url
                ? <img src={mediaUrl(book.cover_url)} alt="" className="w-full h-full object-cover" />
                : <div className="w-full h-full flex items-center justify-center text-7xl opacity-40">📚</div>}
            </div>

            <div className="mt-4 flex items-center gap-4 text-xs text-zinc-500">
              <span className="inline-flex items-center gap-1"><Eye size={12} /> {book.view_count || 0} views</span>
              {book.approved_at && <span className="inline-flex items-center gap-1"><Calendar size={12} /> {new Date(book.approved_at).toLocaleDateString()}</span>}
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="md:col-span-2">
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight leading-tight">{lx(book, 'title')}</h1>
          {lxSub(book, 'title') && <div className="text-zinc-500 mt-1.5 text-lg">{lxSub(book, 'title')}</div>}

          <div className="mt-3 flex items-center gap-4">
            <Stars value={book.rating_avg} count={book.rating_count} size={16} />
            <button onClick={toggleWishlist} disabled={wishBusy}
              className={`inline-flex items-center gap-1.5 text-sm ${wishlisted ? 'text-rose-600' : 'text-zinc-500 hover:text-rose-600'}`}>
              <Heart size={16} className={wishlisted ? 'fill-rose-500' : ''} />
              {wishlisted ? t('book.wishlisted') : t('book.addToWishlist')}
            </button>
          </div>

          {/* Creator card */}
          <Link to={`/teachers/${book.creator_name}`} className="mt-5 flex items-center gap-3 bg-white rounded-xl border border-zinc-200 p-3 hover:border-emerald-300 hover:shadow-sm transition group">
            <div className="w-11 h-11 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold shrink-0">
              <User size={20} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold truncate group-hover:text-emerald-700">{book.creator_name}</div>
              <div className="text-xs text-zinc-500">
                {t('book.creator')}{ln(book, 'grade_name') ? ' · ' + ln(book, 'grade_name') : ''}{ln(book, 'subject_name') ? ' · ' + ln(book, 'subject_name') : ''}
              </div>
            </div>
            <span className="text-xs text-emerald-700 font-medium shrink-0">{t('book.viewProfile')}</span>
          </Link>

          {book.has_audio ? (
            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white"><Headphones size={14} /> {tr('Audiobook included: listen to this book read aloud','يتضمن كتابًا مسموعًا: استمع إلى الكتاب بصوت قارئ')}</div>
          ) : null}

          {/* Price + buy */}
          <div className="mt-6 flex items-center gap-4 flex-wrap">
            <span className="text-3xl font-bold text-emerald-700">
              {book.is_free ? tr('Free','مجاني') : `${Number(book.price).toLocaleString()} ${book.currency}`}
            </span>
            {owned ? (
              <span className="px-5 py-2.5 rounded-lg bg-emerald-50 text-emerald-700 text-sm font-medium inline-flex items-center gap-2">
                <Check size={16} />{t('book.owned')}</span>
            ) : (
              <button onClick={buy} disabled={buying}
                className="px-6 py-3 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 inline-flex items-center gap-2 font-medium shadow-sm">
                {buying ? t('book.processing') : (book.is_free ? <>{t('book.getFree')}</> : <><ShoppingCart size={16} /> {t('book.buyNow')}</>)}
              </button>
            )}
          </div>

          {msg && (
            <div className={`mt-4 px-4 py-3 rounded-lg text-sm ${msg.ok ? 'bg-emerald-50 text-emerald-800 border border-emerald-100' : 'bg-rose-50 text-rose-800 border border-rose-100'}`}>
              {msg.text}
            </div>
          )}

          {/* Preview CTA */}
          {!owned && (
            <button
              onClick={() => setShowPreview(true)}
              className="mt-4 inline-flex items-center gap-2 text-sm text-emerald-700 hover:text-emerald-800 font-medium"
            >
              <Play size={14} /> {t('book.readPreview')}
            </button>
          )}

          {/* Continue reading (if progress exists) */}
          {owned && book.progress && book.progress.total_lessons > 0 && (
            <div className="mt-5 bg-emerald-50 border border-emerald-100 rounded-xl p-4">
              <div className="flex items-center gap-2 text-sm font-medium text-emerald-900">
                <TrendingUp size={16} />{tr('Continue reading','تابع القراءة')}</div>
              <div className="text-xs text-emerald-800 mt-1">
                {book.progress.lessons_completed} of {book.progress.total_lessons} lessons complete
                {book.progress.last_lesson_title ? ` · last: ${book.progress.last_lesson_title}` : ''}
              </div>
              <div className="mt-3 h-2 bg-white rounded-full overflow-hidden">
                <div className="h-full bg-emerald-600 rounded-full transition-all" style={{ width: (book.progress.overall_pct || 0) + '%' }} />
              </div>
              <div className="text-[11px] text-emerald-700 mt-1.5">{book.progress.overall_pct || 0}% overall</div>
            </div>
          )}

                    {!user && (
            <div className="mt-4 text-sm text-zinc-500 inline-flex items-center gap-2">
              <Lock size={14} /> {t('book.signInToBuy')}
            </div>
          )}

          {/* About */}
          <div className="mt-8">
            <h2 className="font-semibold mb-3 text-lg">{t('book.about')}</h2>
            <div className="text-sm text-zinc-600 whitespace-pre-wrap leading-relaxed">
              {lx(book, 'description') || <span className="italic text-zinc-400">{t('book.noDesc')}</span>}
            </div>
          </div>

          {/* Contents */}
          {book.units?.length > 0 && (
            <div className="mt-8">
              <h2 className="font-semibold mb-4 text-lg inline-flex items-center gap-2">
                <BookOpen size={18} /> {t('book.contents')}
                <span className="text-sm font-normal text-zinc-500 ms-1">
                  · {book.units.length} unit{book.units.length === 1 ? '' : 's'} · {lessons.length} lesson{lessons.length === 1 ? '' : 's'}
                </span>
              </h2>
              <div className="space-y-3">
                {book.units.map(u => (
                  <div key={u.id} className="bg-white rounded-xl border border-zinc-200 p-4">
                    <div className="font-medium text-sm flex items-center justify-between">
                      <span>{u.rank_order}. {lx(u, 'title')}</span>
                      <span className="text-xs text-zinc-400 font-normal">{(u.lessons || []).length} lessons</span>
                    </div>
                    {(u.lessons || []).length > 0 && (
                      <ul className="mt-3 ms-4 text-xs text-zinc-500 space-y-1.5">
                        {u.lessons.map(l => (
                          <li key={l.id} className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                            <span className="flex-1">{lx(l, 'title')}</span>
                            {l.game_type && <span className="text-zinc-400 text-[10px] uppercase tracking-wider">{l.game_type}</span>}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <ReviewSection
            bookId={id}
            bookRating={book.rating_avg}
            bookRatingCount={book.rating_count}
            onReviewed={() => getBook(id).then(b => { setBook(b); setWishlisted(!!b.wishlisted); })}
          />
        </div>
      </div>

      {/* Sticky mobile buy bar */}
      {!owned && (
        <div
          className="sticky-mobile-buy md:hidden fixed left-0 right-0 bottom-16 z-30 bg-white border-t border-zinc-200 px-4 py-3 flex items-center gap-3"
          style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 0.75rem)' }}
        >
          <div className="flex-1 min-w-0">
            <div className="text-xs text-zinc-500 truncate">{book.creator_name}</div>
            <div className="text-base font-bold text-emerald-700 leading-tight">
              {book.is_free ? tr('Free','مجاني') : `${Number(book.price).toLocaleString()} ${book.currency}`}
            </div>
          </div>
          <button onClick={buy} disabled={buying}
            className="px-6 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-50 inline-flex items-center gap-2 shrink-0">
            {buying ? t('book.processing') : (book.is_free ? tr('Get free','احصل عليه مجانًا') : <><ShoppingCart size={16} /> {t('book.buyNow')}</>)}
          </button>
        </div>
      )}

      {showPreview && (
        <PreviewModal
          bookId={id}
          bookTitle={lx(book, 'title')}
          onClose={() => setShowPreview(false)}
          onBuy={() => { setShowPreview(false); if (!owned) buy(); }}
        />
      )}
    </div>
  );
}
