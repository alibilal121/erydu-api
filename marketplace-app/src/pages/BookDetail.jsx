import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, ShoppingCart, Lock, BookOpen, Eye, Heart, Play, Clock, Layers, ExternalLink, Scale, ChevronDown } from 'lucide-react';
import { getBook, recordView, checkoutBook, listMyPurchases, addToWishlist, removeWishlist, mediaUrl } from '../api/client';
import Stars from '../components/Stars';
import ReviewSection from '../components/ReviewSection';
import PreviewModal from '../components/PreviewModal';
import { useAuth } from '../contexts/AuthContext';
import { useLocale, tr, lx, lxSub, ln } from '../contexts/LocaleContext';

const fmtPrice = (b) => (b.is_free || Number(b.price) === 0 ? tr('Free', 'مجاني') : `${Number(b.price).toLocaleString()} ${b.currency}`);

// "…\n\nSource: https://…\nLicense: CC BY-SA 4.0. Authors." (also the Arabic labels) → { text, source, license }
function splitCredit(desc) {
  const s = desc || '';
  const m = s.match(/\n*\s*(?:Source|المصدر):\s*(\S+)\s*\n\s*(?:License|الترخيص):\s*([^\n]+)\s*$/);
  if (!m) return { text: s.trim(), source: null, license: null };
  return { text: s.slice(0, m.index).trim(), source: m[1], license: m[2].trim() };
}

function Stat({ icon: Icon, value, label }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 backdrop-blur-sm ring-1 ring-white/15">
      <Icon size={18} className="text-emerald-200 shrink-0" />
      <div className="leading-tight">
        <div className="text-base font-bold text-white" dir="ltr">{value}</div>
        <div className="text-[11px] text-white/70">{label}</div>
      </div>
    </div>
  );
}

export default function BookDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const { isRtl } = useLocale();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);
  const [owned, setOwned] = useState(false);
  const [msg, setMsg] = useState(null);
  const [wishlisted, setWishlisted] = useState(false);
  const [wishBusy, setWishBusy] = useState(false);
  const [preview, setPreview] = useState(null); // { lessonId } when open
  const [tab, setTab] = useState('overview');
  const [open, setOpen] = useState({});

  useEffect(() => {
    getBook(id).then(b => { setBook(b); setWishlisted(!!b.wishlisted); setOpen({ [b.units?.[0]?.id]: true }); }).catch(() => setBook(null)).finally(() => setLoading(false));
    recordView(id);
    if (user) listMyPurchases().then(list => setOwned(list.some(b => b.id === id))).catch(() => {});
  }, [id, user]);

  const lessons = useMemo(() => (book?.units || []).flatMap(u => u.lessons || []), [book]);
  const minutes = useMemo(() => lessons.reduce((n, l) => n + (Number(l.estimated_minutes) || 0), 0), [lessons]);
  const credit = useMemo(() => splitCredit(lx(book || {}, 'description')), [book]);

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
      if (d.method === 'free') { setOwned(true); setMsg({ ok: true, text: tr('Added to your library.', 'تمت الإضافة إلى مكتبتك.') }); }
      else if (d.method === 'stripe' && d.url) { window.location.href = d.url; }
      else { setMsg({ ok: true, text: d.message || tr('Order created — ask admin to confirm payment.', 'تم إنشاء الطلب — اطلب من الإدارة تأكيد الدفع.') }); }
    } catch (e) { setMsg({ ok: false, text: e.response?.data?.error || e.message }); }
    finally { setBuying(false); }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-10 animate-pulse">
        <div className="h-72 rounded-3xl bg-zinc-200" />
        <div className="mt-6 h-5 w-1/3 rounded bg-zinc-200" />
        <div className="mt-3 h-4 w-2/3 rounded bg-zinc-200" />
      </div>
    );
  }
  if (!book) return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <Link to="/" className="text-sm text-zinc-500 hover:text-zinc-900 inline-flex items-center gap-1"><ArrowLeft size={14} className="rtl:rotate-180" /> {tr('Back', 'رجوع')}</Link>
      <div className="mt-6 text-rose-600">{tr('Book not found', 'الكتاب غير موجود')}</div>
    </div>
  );

  const Arrow = isRtl ? ArrowLeft : ArrowRight;
  const cover = book.cover_url ? mediaUrl(book.cover_url) : null;
  const subject = ln(book, 'subject_name');
  const grade = ln(book, 'grade_name');
  const price = fmtPrice(book);
  const isFree = book.is_free || Number(book.price) === 0;
  const hasPreview = lessons.some(l => l.is_preview);
  const progress = book.progress && book.progress.total_lessons > 0 ? book.progress : null;
  const tabs = [['overview', tr('Overview', 'نظرة عامة')], ['contents', tr('Contents', 'المحتويات')], ['reviews', `${tr('Reviews', 'المراجعات')}${book.rating_count ? ` (${book.rating_count})` : ''}`]];

  return (
    <div className="pb-28 md:pb-12">
      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-slate-900 text-white">
        {cover && <img src={cover} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover opacity-30 blur-2xl scale-125" />}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/40 via-slate-900/70 to-slate-900" />
        <div className="relative mx-auto max-w-6xl px-4 pt-5 pb-10 md:pb-14">
          <nav className="flex items-center gap-2 text-xs text-white/70" aria-label="breadcrumb">
            <Link to="/" className="hover:text-white">{tr('Home', 'الرئيسية')}</Link>
            <span aria-hidden="true">/</span>
            <Link to={book.subject_id ? `/search?subject=${book.subject_id}` : '/search'} className="hover:text-white">{subject || tr('Books', 'الكتب')}</Link>
            <span aria-hidden="true">/</span>
            <span className="truncate text-white/90">{lx(book, 'title')}</span>
          </nav>

          <div className="mt-7 grid gap-8 md:grid-cols-[17rem_1fr] md:gap-12 items-start">
            {/* cover */}
            <div className="mx-auto w-52 md:w-full">
              <div className="aspect-[3/4] overflow-hidden rounded-2xl bg-slate-800 shadow-2xl shadow-black/50 ring-1 ring-white/20">
                {cover
                  ? <img src={cover} alt={lx(book, 'title')} className="h-full w-full object-cover" />
                  : <div className="flex h-full w-full items-center justify-center text-7xl opacity-40">📚</div>}
              </div>
            </div>

            {/* info */}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {isFree && <span className="rounded-full bg-emerald-400 px-3 py-1 text-xs font-extrabold text-emerald-950">{tr('Free', 'مجاني')}</span>}
                {subject && <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold ring-1 ring-white/20">{subject}</span>}
                {grade && <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold ring-1 ring-white/20">{grade}</span>}
                {credit.license && <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold ring-1 ring-white/20"><Scale size={12} /> {credit.license.split('.')[0]}</span>}
              </div>

              <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight md:text-5xl" dir="auto">{lx(book, 'title')}</h1>
              {lxSub(book, 'title') && <p className="mt-2 text-lg text-white/70 md:text-xl" dir="auto">{lxSub(book, 'title')}</p>}

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/80">
                <Link to={`/teachers/${book.creator_name}`} className="inline-flex items-center gap-2 hover:text-white">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-400/20 text-xs font-bold text-emerald-200 ring-1 ring-emerald-300/30">{(book.creator_name || '?')[0].toUpperCase()}</span>
                  <span className="font-semibold">{book.creator_name}</span>
                </Link>
                <span className="inline-flex items-center gap-2 [&_*]:!text-white/80"><Stars value={book.rating_avg} count={book.rating_count} size={15} /></span>
                <span className="inline-flex items-center gap-1"><Eye size={14} /> <span dir="ltr">{book.view_count || 0}</span></span>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 max-w-xl">
                <Stat icon={Layers} value={lessons.length} label={tr('Chapters', 'فصول')} />
                <Stat icon={Clock} value={minutes ? `~${minutes}` : '—'} label={tr('Minutes to read', 'دقيقة قراءة')} />
                <Stat icon={BookOpen} value={(book.units || []).length} label={tr('Sections', 'أقسام')} />
              </div>

              {/* actions */}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                {owned ? (
                  <Link to={`/read/${id}`} className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-7 py-3.5 text-base font-extrabold text-emerald-950 shadow-lg shadow-emerald-900/30 hover:bg-emerald-300">
                    <BookOpen size={18} /> {progress && progress.overall_pct > 0 ? tr('Continue reading', 'تابع القراءة') : tr('Start reading', 'ابدأ القراءة')} <Arrow size={16} />
                  </Link>
                ) : (
                  <button onClick={buy} disabled={buying}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-7 py-3.5 text-base font-extrabold text-emerald-950 shadow-lg shadow-emerald-900/30 hover:bg-emerald-300 disabled:opacity-60">
                    {buying ? tr('Processing…','جارٍ المعالجة…') : (isFree ? <><Check size={18} /> {tr('Get it free', 'احصل عليه مجانًا')}</> : <><ShoppingCart size={18} /> {tr('Buy now','اشترِ الآن')} · {price}</>)}
                  </button>
                )}
                {!owned && (hasPreview || lessons.length > 0) && (
                  <button onClick={() => setPreview({ lessonId: null })}
                    className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3.5 text-sm font-bold ring-1 ring-white/25 hover:bg-white/20">
                    <Play size={15} /> {tr('Read a sample', 'اقرأ عيّنة')}
                  </button>
                )}
                <button onClick={toggleWishlist} disabled={wishBusy} aria-pressed={wishlisted} aria-label={wishlisted ? tr('In your wishlist','في مفضلتك') : tr('Add to wishlist','أضف إلى المفضلة')}
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ring-1 transition ${wishlisted ? 'bg-rose-500/20 text-rose-300 ring-rose-300/40' : 'bg-white/10 text-white ring-white/25 hover:bg-white/20'}`}>
                  <Heart size={18} className={wishlisted ? 'fill-rose-400' : ''} />
                </button>
                {!isFree && <span className="text-2xl font-extrabold">{price}</span>}
              </div>

              {!user && !owned && <p className="mt-3 inline-flex items-center gap-2 text-sm text-white/70"><Lock size={14} /> {tr('Sign in to get this book','سجّل الدخول للحصول على هذا الكتاب')}</p>}
              {msg && (
                <div role="status" className={`mt-4 max-w-xl rounded-xl px-4 py-3 text-sm ring-1 ${msg.ok ? 'bg-emerald-400/15 text-emerald-100 ring-emerald-300/30' : 'bg-rose-400/15 text-rose-100 ring-rose-300/30'}`}>{msg.text}</div>
              )}

              {owned && progress && (
                <div className="mt-6 max-w-xl">
                  <div className="flex items-center justify-between text-xs text-white/70">
                    <span>{progress.lessons_completed} / {progress.total_lessons} {tr('chapters done', 'فصول مكتملة')}</span>
                    <span dir="ltr">{progress.overall_pct || 0}%</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-emerald-400 transition-all" style={{ width: (progress.overall_pct || 0) + '%' }} /></div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Tabs ── */}
      <div className="sticky top-14 z-30 border-b border-zinc-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4" role="tablist">
          {tabs.map(([k, label]) => (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
              className={`relative whitespace-nowrap px-4 py-3.5 text-sm font-semibold transition ${tab === k ? 'text-emerald-700' : 'text-zinc-500 hover:text-zinc-900'}`}>
              {label}
              {tab === k && <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-emerald-600" />}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8">
        {/* overview */}
        {tab === 'overview' && (
          <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight">{tr('About this book','عن هذا الكتاب')}</h2>
              <div className="mt-3 whitespace-pre-wrap text-[15px] leading-8 text-zinc-700" dir="auto">
                {credit.text || <span className="italic text-zinc-400">{tr('No description yet.','لا يوجد وصف بعد.')}</span>}
              </div>

              {lessons.length > 0 && (
                <div className="mt-10">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-extrabold tracking-tight">{tr('What’s inside', 'ماذا يحتوي')}</h2>
                    <button onClick={() => setTab('contents')} className="text-sm font-semibold text-emerald-700 hover:underline">{tr('See all chapters', 'عرض كل الفصول')}</button>
                  </div>
                  <ol className="mt-4 grid gap-2 sm:grid-cols-2">
                    {lessons.slice(0, 8).map((l, i) => (
                      <li key={l.id} className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-xs font-bold text-emerald-700" dir="ltr">{i + 1}</span>
                        <span className="min-w-0 flex-1 truncate font-medium" dir="auto">{lx(l, 'title')}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>

            <aside className="space-y-4">
              {credit.source && (
                <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                  <div className="flex items-center gap-2 text-sm font-bold"><Scale size={16} className="text-emerald-600" /> {tr('Open license', 'ترخيص مفتوح')}</div>
                  <p className="mt-2 text-sm text-zinc-600" dir="ltr">{credit.license}</p>
                  <a href={credit.source} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:underline">
                    <ExternalLink size={14} /> {tr('Original source', 'المصدر الأصلي')}
                  </a>
                  <p className="mt-3 text-xs leading-5 text-zinc-500">{tr('Free to read and share. Reformatted for Erydu with attribution.', 'حرّ للقراءة والمشاركة. أُعيد تنسيقه في إريدو مع ذكر المصدر.')}</p>
                </div>
              )}
              <Link to={`/teachers/${book.creator_name}`} className="group flex items-center gap-3 rounded-2xl border border-zinc-200 bg-white p-4 hover:border-emerald-300 hover:shadow-sm">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700">{(book.creator_name || '?')[0].toUpperCase()}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold group-hover:text-emerald-700">{book.creator_name}</span>
                  <span className="block text-xs text-zinc-500">{tr('Publisher','الناشر')}</span>
                </span>
                <Arrow size={16} className="text-zinc-400" />
              </Link>
            </aside>
          </div>
        )}

        {/* contents */}
        {tab === 'contents' && (
          <div className="mx-auto max-w-3xl">
            <h2 className="text-xl font-extrabold tracking-tight">{tr('Contents','المحتويات')}
              <span className="ms-2 text-sm font-medium text-zinc-500">{lessons.length} {tr('chapters', 'فصول')}{minutes ? ` · ~${minutes} ${tr('min', 'د')}` : ''}</span>
            </h2>
            <div className="mt-5 space-y-3">
              {(book.units || []).map((u) => {
                const isOpen = open[u.id] !== false && (open[u.id] || (book.units || []).length === 1);
                return (
                  <section key={u.id} className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
                    <button onClick={() => setOpen(o => ({ ...o, [u.id]: !isOpen }))} aria-expanded={isOpen}
                      className="flex w-full items-center gap-3 px-5 py-4 text-start hover:bg-zinc-50">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-sm font-bold text-white" dir="ltr">{u.rank_order}</span>
                      <span className="min-w-0 flex-1 truncate font-bold" dir="auto">{lx(u, 'title')}</span>
                      <span className="text-xs text-zinc-500">{(u.lessons || []).length} {tr('chapters', 'فصول')}</span>
                      <ChevronDown size={18} className={`text-zinc-400 transition ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isOpen && (
                      <ol className="divide-y divide-zinc-100 border-t border-zinc-100">
                        {(u.lessons || []).map((l, i) => {
                          const canRead = owned;
                          const sample = !owned && !!l.is_preview;
                          const inner = (
                            <>
                              <span className="w-7 shrink-0 text-center text-xs font-bold text-zinc-400" dir="ltr">{i + 1}</span>
                              <span className="min-w-0 flex-1 truncate text-sm font-medium" dir="auto">{lx(l, 'title')}</span>
                              {l.estimated_minutes ? <span className="shrink-0 text-xs text-zinc-400" dir="ltr">{l.estimated_minutes} {tr('min', 'د')}</span> : null}
                              {sample && <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">{tr('Sample', 'عيّنة')}</span>}
                              {!canRead && !sample && <Lock size={14} className="shrink-0 text-zinc-300" />}
                            </>
                          );
                          return (
                            <li key={l.id}>
                              {canRead ? <Link to={`/read/${id}/${l.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-emerald-50/60">{inner}</Link>
                                : sample ? <button onClick={() => setPreview({ lessonId: l.id })} className="flex w-full items-center gap-3 px-5 py-3 text-start hover:bg-emerald-50/60">{inner}</button>
                                : <div className="flex items-center gap-3 px-5 py-3 opacity-70" title={tr('Get the book to read this chapter', 'احصل على الكتاب لقراءة هذا الفصل')}>{inner}</div>}
                            </li>
                          );
                        })}
                      </ol>
                    )}
                  </section>
                );
              })}
            </div>
          </div>
        )}

        {/* reviews */}
        {tab === 'reviews' && (
          <div className="mx-auto max-w-3xl">
            <ReviewSection
              bookId={id}
              bookRating={book.rating_avg}
              bookRatingCount={book.rating_count}
              onReviewed={() => getBook(id).then(b => { setBook(b); setWishlisted(!!b.wishlisted); })}
            />
          </div>
        )}
      </div>

      {/* Sticky mobile buy bar */}
      {!owned && (
        <div className="sticky-mobile-buy md:hidden fixed left-0 right-0 bottom-16 z-30 flex items-center gap-3 border-t border-zinc-200 bg-white px-4 py-3"
          style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 0.75rem)' }}>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs text-zinc-500">{book.creator_name}</div>
            <div className="text-base font-bold leading-tight text-emerald-700">{price}</div>
          </div>
          <button onClick={buy} disabled={buying}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">
            {buying ? tr('Processing…','جارٍ المعالجة…') : (isFree ? tr('Get it free', 'احصل عليه مجانًا') : <><ShoppingCart size={16} /> {tr('Buy now','اشترِ الآن')}</>)}
          </button>
        </div>
      )}

      {preview && (
        <PreviewModal
          bookId={id}
          bookTitle={lx(book, 'title')}
          initialLesson={preview.lessonId}
          onClose={() => setPreview(null)}
          onBuy={() => { setPreview(null); if (!owned) buy(); }}
        />
      )}
    </div>
  );
}
