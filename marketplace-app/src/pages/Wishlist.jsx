import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { listWishlist } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import BookCard from '../components/BookCard';
import { useLocale, tr } from '../contexts/LocaleContext';

export default function Wishlist() {
  const { user } = useAuth();
  const { t } = useLocale();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    if (!user) { setLoading(false); return; }
    listWishlist().then(setBooks).catch(() => setBooks([])).finally(() => setLoading(false));
  };
  useEffect(load, [user]);

  if (!user) return (
    <div className="max-w-6xl mx-auto px-4 py-16 text-center">
      <p className="text-zinc-500"><Link to="/login" className="text-emerald-600 hover:underline">{tr('Sign in','سجّل الدخول')}</Link> {tr('to save books to your wishlist.','لحفظ الكتب في مفضلتك.')}</p>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-center gap-2 mb-6">
        <Heart size={24} className="text-rose-500 fill-rose-500" />
        <h1 className="text-2xl font-extrabold tracking-tight">{t('wishlist.title')}</h1>
      </div>

      {loading ? <div className="text-zinc-400">{tr('Loading…','جارٍ التحميل…')}</div> :
       books.length === 0 ? (
        <div className="text-center py-20 text-zinc-400">
          <div className="text-5xl mb-4 opacity-40">💝</div>
          <div className="font-medium text-zinc-500">{t('wishlist.empty')}</div>
          <div className="text-sm mt-1">{t('wishlist.emptyHint')}</div>
          <Link to="/" className="text-sm text-emerald-600 hover:underline mt-3 inline-block">{t('library.browseBooks')}</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {books.map(b => <BookCard key={b.id} book={{ ...b, wishlisted: true }} />)}
        </div>
      )}
    </div>
  );
}
