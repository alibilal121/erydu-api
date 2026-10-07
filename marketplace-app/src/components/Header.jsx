import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Library, LogOut, LogIn, Search as SearchIcon, LayoutGrid, Heart, Sparkles, Languages, Package } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLocale, tr } from '../contexts/LocaleContext';

export default function Header() {
  const { user, logout } = useAuth();
  const { t, toggleLocale, locale } = useLocale();
  const nav = useNavigate();
  const [q, setQ] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    nav('/search?q=' + encodeURIComponent(q.trim()));
    setQ('');
  };

  return (
    <header className="border-b border-zinc-200 bg-white sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-4">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg shrink-0">
          <BookOpen className="w-5 h-5 text-emerald-600" />
          <span className="hidden sm:inline">{tr('Erydu Marketplace','سوق إريدو')}</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1 text-sm">
          <Link to="/categories" className="px-3 py-1.5 rounded-lg hover:bg-zinc-100 inline-flex items-center gap-1">
            <LayoutGrid size={14} />{tr('Categories','التصنيفات')}</Link>
          <Link to="/bundles" className="px-3 py-1.5 rounded-lg hover:bg-zinc-100 inline-flex items-center gap-1">
            <Package size={14} />{tr('Bundles','الحزم')}</Link>
          {!user && (
            <Link to="/teach" className="px-3 py-1.5 rounded-lg hover:bg-zinc-100 inline-flex items-center gap-1">
              <Sparkles size={14} />{tr('Teach','علّم')}</Link>
          )}
        </nav>

        <form onSubmit={submit} className="flex-1 max-w-md">
          <div className="relative">
            <SearchIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder={tr('Search books…','ابحث عن كتب…')}
              className="w-full ps-9 pe-3 py-1.5 border border-zinc-200 rounded-lg text-sm bg-zinc-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </form>

        <nav className="flex items-center gap-2 text-sm shrink-0">
          {user && (
            <>
              <Link to="/wishlist" className="px-3 py-1.5 rounded-lg hover:bg-zinc-100 inline-flex items-center gap-1">
                <Heart size={14} /> <span className="hidden sm:inline">{tr('Wishlist','المفضلة')}</span>
              </Link>
              <Link to="/library" className="px-3 py-1.5 rounded-lg hover:bg-zinc-100 inline-flex items-center gap-1">
                <Library size={14} /> <span className="hidden sm:inline">{tr('My library','مكتبتي')}</span>
              </Link>
            </>
          )}
          <button
            onClick={toggleLocale}
            className="px-3 py-1.5 rounded-lg hover:bg-zinc-100 inline-flex items-center gap-1 text-sm font-medium"
            title={locale === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'} aria-label={locale === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
          >
            <Languages size={14} />
            <span>{locale === 'ar' ? 'EN' : 'ع'}</span>
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <span className="text-zinc-500 hidden lg:inline max-w-[10rem] truncate">{user.username || user.email}</span>
              <button onClick={() => { logout(); nav('/'); }} className="px-3 py-1.5 rounded-lg border hover:bg-zinc-50 inline-flex items-center gap-1">
                <LogOut size={14} /> <span className="hidden sm:inline">{tr('Sign out','تسجيل الخروج')}</span>
              </button>
            </div>
          ) : (
            <Link to="/login" className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 inline-flex items-center gap-1">
              <LogIn size={14} />{tr('Sign in','تسجيل الدخول')}</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
