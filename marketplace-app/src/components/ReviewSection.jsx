import { useEffect, useState } from 'react';
import { ThumbsUp, Star, Trash2, Edit3 } from 'lucide-react';
import Stars from './Stars';
import { listReviews, createReview, deleteReview, voteReview, listMyPurchases } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';

import { tr } from '../contexts/LocaleContext';
const SORTS = [
  { id: 'recent',       label: tr('Most recent','الأحدث') },
  { id: 'helpful',      label: tr('Most helpful','الأكثر فائدة') },
  { id: 'rating_high',  label: tr('Highest rating','الأعلى تقييمًا') },
  { id: 'rating_low',   label: tr('Lowest rating','الأقل تقييمًا') },
];

function RatingBar({ rating, count, total, stars }) {
  const pct = total ? (count / total) * 100 : 0;
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="w-8 tabular-nums text-zinc-600">{stars}★</span>
      <div className="flex-1 h-1.5 bg-zinc-100 rounded-full overflow-hidden">
        <div className="h-full bg-amber-400" style={{ width: pct + '%' }} />
      </div>
      <span className="w-8 text-end tabular-nums text-zinc-400">{count}</span>
    </div>
  );
}

export default function ReviewSection({ bookId, bookRating = 0, bookRatingCount = 0, onReviewed }) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [total, setTotal] = useState(0);
  const [sort, setSort] = useState('recent');
  const [loading, setLoading] = useState(true);
  const [canReview, setCanReview] = useState(false);
  const [myReviewId, setMyReviewId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ rating: 5, title: '', body: '' });
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoading(true);
    listReviews(bookId, { sort, limit: 20 })
      .then(r => {
        setReviews(r.reviews || []);
        setTotal(r.total || 0);
        if (user) {
          const mine = (r.reviews || []).find(rv => rv.user_id === user.id);
          setMyReviewId(mine ? mine.id : null);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, [bookId, sort]);
  useEffect(() => {
    if (!user) return setCanReview(false);
    listMyPurchases().then(list => setCanReview(list.some(b => b.id === bookId))).catch(() => setCanReview(false));
  }, [user, bookId]);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.rating) return;
    setBusy(true);
    try {
      await createReview(bookId, form);
      toast.success(tr('Review saved','تم حفظ التقييم'));
      setShowForm(false);
      setForm({ rating: 5, title: '', body: '' });
      load();
      onReviewed && onReviewed();
    } catch (e) { toast.error(e.response?.data?.error || tr('Failed','فشلت العملية')); }
    finally { setBusy(false); }
  };

  const del = async (id) => {
    if (!confirm(tr('Delete your review?','هل تريد حذف مراجعتك؟'))) return;
    try { await deleteReview(id); toast.success(tr('Deleted','تم الحذف')); load(); onReviewed && onReviewed(); }
    catch { toast.error(tr('Failed','فشلت العملية')); }
  };

  const vote = async (id) => {
    if (!user) return;
    try { await voteReview(id); load(); }
    catch {}
  };

  // Rating breakdown
  const dist = [5,4,3,2,1].map(stars => ({
    stars,
    count: reviews.filter(r => r.rating === stars).length,
  }));

  return (
    <div className="mt-10">
      <h2 className="font-semibold text-lg mb-4">{tr('Ratings & reviews','التقييمات والمراجعات')}</h2>

      {/* Summary */}
      <div className="bg-white rounded-xl border border-zinc-200 p-5 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="text-center md:text-start">
            <div className="text-4xl font-bold text-zinc-900">{Number(bookRating).toFixed(1)}</div>
            <div className="mt-1"><Stars value={bookRating} count={bookRatingCount} size={16} /></div>
            <div className="text-xs text-zinc-500 mt-2">
              {bookRatingCount === 0 ? tr('No ratings yet','لا توجد تقييمات بعد') : tr(`Based on ${bookRatingCount} rating${bookRatingCount === 1 ? '' : 's'}`, `بناءً على ${bookRatingCount} تقييم`)}
            </div>
          </div>
          <div className="space-y-1.5">
            {dist.map(d => <RatingBar key={d.stars} {...d} total={bookRatingCount} />)}
          </div>
        </div>

        {canReview && !showForm && (
          <button onClick={() => setShowForm(true)} className="mt-5 px-4 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 inline-flex items-center gap-2 text-sm font-medium">
            <Edit3 size={14} /> {myReviewId ? tr('Edit your review','عدّل مراجعتك') : tr('Write a review','اكتب مراجعة')}
          </button>
        )}
        {!canReview && !user && (
          <div className="mt-5 text-xs text-zinc-500">{tr('Sign in and purchase to leave a review.','سجّل الدخول واشترِ الكتاب لتكتب مراجعة.')}</div>
        )}
        {!canReview && user && (
          <div className="mt-5 text-xs text-zinc-500">{tr('Only verified purchasers can leave a review.','يمكن للمشترين فقط كتابة مراجعة.')}</div>
        )}
      </div>

      {/* Form */}
      {showForm && (
        <form onSubmit={submit} className="bg-white rounded-xl border border-zinc-200 p-5 mb-6">
          <div className="mb-4">
            <div className="text-sm font-medium mb-2">{tr('Your rating','تقييمك')}</div>
            <div className="flex gap-1">
              {[1,2,3,4,5].map(n => (
                <button type="button" key={n} onClick={() => setForm({ ...form, rating: n })} className="p-0.5">
                  <Star size={26} className={n <= form.rating ? 'text-amber-500 fill-amber-500' : 'text-zinc-300'} strokeWidth={1.5} />
                </button>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-xs font-medium text-zinc-600 mb-1">{tr('Title (optional)','العنوان (اختياري)')}</label>
            <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
              placeholder={tr('Sum up your experience','لخّص تجربتك')}
              className="w-full border rounded-lg p-2.5 text-sm" />
          </div>

          <div className="mb-4">
            <label className="block text-xs font-medium text-zinc-600 mb-1">{tr('Review (optional)','المراجعة (اختياري)')}</label>
            <textarea value={form.body} onChange={e => setForm({ ...form, body: e.target.value })}
              rows={4} placeholder={tr('What did you like or dislike?','ما الذي أعجبك أو لم يعجبك؟')}
              className="w-full border rounded-lg p-2.5 text-sm" />
          </div>

          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg border text-sm">{tr('Cancel','إلغاء')}</button>
            <button type="submit" disabled={busy} className="px-5 py-2 rounded-lg bg-emerald-600 text-white text-sm hover:bg-emerald-700 disabled:opacity-50">
              {busy ? tr('Saving…','جارٍ الحفظ…') : tr('Save review','حفظ المراجعة')}
            </button>
          </div>
        </form>
      )}

      {/* Sort + list */}
      {total > 0 && (
        <div className="flex items-center gap-2 mb-4 text-sm">
          <span className="text-zinc-500">{tr('Sort:','الترتيب:')}</span>
          <select value={sort} onChange={e => setSort(e.target.value)} className="border rounded-lg px-2 py-1 text-sm">
            {SORTS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
          <span className="ms-auto text-xs text-zinc-500">{total} review{total === 1 ? '' : 's'}</span>
        </div>
      )}

      {loading ? <div className="text-sm text-zinc-400 py-6">{tr('Loading reviews…','جارٍ تحميل المراجعات…')}</div> :
       reviews.length === 0 ? (
        <div className="bg-white rounded-xl border border-zinc-200 p-10 text-center text-sm text-zinc-400">{tr('No reviews yet. Be the first to share your thoughts!','لا توجد مراجعات بعد. كن أول من يشاركنا رأيه!')}</div>
      ) : (
        <ul className="space-y-3">
          {reviews.map(r => (
            <li key={r.id} className="bg-white rounded-xl border border-zinc-200 p-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center font-semibold text-emerald-700 text-sm shrink-0">
                  {(r.user_name || '?')[0].toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-sm">{r.user_name}</span>
                    {r.verified_purchase > 0 && (
                      <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-100">{tr('✓ Verified','✓ مشترٍ موثّق')}</span>
                    )}
                    <span className="text-xs text-zinc-400 ms-auto">{new Date(r.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="mt-1"><Stars value={r.rating} showCount={false} size={12} /></div>
                  {r.title && <div className="font-medium text-sm mt-2">{r.title}</div>}
                  {r.body && <div className="text-sm text-zinc-600 mt-1 whitespace-pre-wrap">{r.body}</div>}
                  <div className="flex items-center gap-3 mt-3 text-xs text-zinc-500">
                    <button onClick={() => vote(r.id)} disabled={!user} className="inline-flex items-center gap-1 hover:text-emerald-700 disabled:opacity-50">
                      <ThumbsUp size={12} /> Helpful {r.helpful_count > 0 && `(${r.helpful_count})`}
                    </button>
                    {user && r.user_id === user.id && (
                      <button onClick={() => del(r.id)} className="inline-flex items-center gap-1 text-rose-600 hover:text-rose-700">
                        <Trash2 size={12} />{tr('Delete','حذف')}</button>
                    )}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
