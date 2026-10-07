import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Headphones } from 'lucide-react';
import Stars from './Stars';
import { useAuth } from '../contexts/AuthContext';
import { addToWishlist, removeWishlist, mediaUrl } from '../api/client';

import { tr, lx, lxSub, ln } from '../contexts/LocaleContext';
export default function BookCard({ book, showViewCount = false }) {
  const { user } = useAuth();
  const nav = useNavigate();
  const [wishlisted, setWishlisted] = useState(!!book.wishlisted);
  const [busy, setBusy] = useState(false);

  const toggleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { nav('/login'); return; }
    setBusy(true);
    try {
      if (wishlisted) {
        await removeWishlist(book.id);
        setWishlisted(false);
      } else {
        await addToWishlist(book.id);
        setWishlisted(true);
      }
    } catch {}
    finally { setBusy(false); }
  };

  return (
    <Link to={`/books/${book.id}`} className="block bg-white rounded-xl border border-zinc-200 overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all group">
      <div className="aspect-[4/5] sm:aspect-[3/4] bg-gradient-to-br from-emerald-50 to-sky-50 flex items-center justify-center relative">
        {book.cover_url
          ? <img src={mediaUrl(book.cover_url)} alt="" className="w-full h-full object-cover" />
          : <span className="text-4xl opacity-40">📚</span>}

        {book.is_featured === 1 && (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-semibold">{tr('⭐ Featured','⭐ مميّز')}</span>
        )}
        {book.is_free === 1 && !book.is_featured && (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-semibold">{tr('Free','مجاني')}</span>
        )}

        {book.language ? (
          <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-white/90 text-zinc-700 text-[10px] font-bold uppercase">{book.language}</span>
        ) : null}
        {book.has_audio ? (
          <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-zinc-900/85 text-white text-[10px] font-semibold"><Headphones size={11} /> {tr('Audiobook','كتاب مسموع')}</span>
        ) : null}

        <button
          onClick={toggleWishlist}
          disabled={busy}
          aria-label={wishlisted ? tr('Remove from wishlist','إزالة من المفضلة') : tr('Add to wishlist','إضافة إلى المفضلة')}
          className={`absolute top-2 right-2 w-8 h-8 rounded-full bg-white/95 shadow-sm flex items-center justify-center transition ${
            wishlisted ? 'text-rose-500' : 'text-zinc-400 hover:text-rose-500'
          } ${busy ? 'opacity-50' : ''}`}
        >
          <Heart size={16} className={wishlisted ? 'fill-rose-500' : ''} />
        </button>
      </div>

      <div className="p-3 md:p-4">
        <div className="font-semibold text-[13px] md:text-sm line-clamp-2 group-hover:text-emerald-700 leading-snug">{lx(book, 'title')}</div>
        {lxSub(book, 'title') && <div className="text-xs text-zinc-500 mt-0.5 line-clamp-1">{lxSub(book, 'title')}</div>}
        <div className="text-xs text-zinc-400 mt-2">by {book.creator_name}</div>

        <div className="mt-2">
          <Stars value={book.rating_avg} count={book.rating_count} size={12} />
        </div>

        <div className="flex items-center justify-between mt-3 pt-3 border-t border-zinc-100">
          <span className="text-[11px] text-zinc-500 truncate">
            {book.grade_name || book.subject_name
              ? [ln(book, 'grade_name'), ln(book, 'subject_name')].filter(Boolean).join(' · ')
              : '—'}
          </span>
          <span className="text-[13px] md:text-sm font-bold text-emerald-700 shrink-0 ms-2">
            {book.is_free ? tr('Free','مجاني') : `${Number(book.price).toLocaleString()} ${book.currency}`}
          </span>
        </div>

        {showViewCount && book.view_count > 0 && (
          <div className="text-[10px] text-zinc-400 mt-1.5">{book.view_count} views</div>
        )}
      </div>
    </Link>
  );
}
