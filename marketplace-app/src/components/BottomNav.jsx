import { Link, useLocation } from 'react-router-dom';
import { Home, LayoutGrid, Search as SearchIcon, Heart, Library, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLocale, tr } from '../contexts/LocaleContext';

export default function BottomNav() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const { t } = useLocale();

  const items = [
    { to: '/',           icon: Home,        label: t('nav.browse') },
    { to: '/categories', icon: LayoutGrid,  label: t('nav.grades') },
    { to: '/search',     icon: SearchIcon,  label: t('nav.search') },
    user
      ? { to: '/wishlist', icon: Heart,   label: t('nav.wishlist') }
      : { to: '/teach',    icon: User,    label: t('nav.teach') },
    user
      ? { to: '/library',  icon: Library, label: t('nav.library') }
      : { to: '/login',    icon: User,    label: t('nav.signin') },
  ];

  const isActive = (to) => {
    if (to === '/') return pathname === '/';
    return pathname.startsWith(to);
  };

  return (
    <nav
      aria-label={tr('Mobile navigation','التنقل في الجوال')}
      className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-zinc-200 md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="grid grid-cols-5 h-16">
        {items.map((it) => {
          const active = isActive(it.to);
          return (
            <Link
              key={it.to}
              to={it.to}
              className={`flex flex-col items-center justify-center gap-0.5 transition ${
                active ? 'text-emerald-700' : 'text-zinc-500'
              }`}
            >
              <it.icon size={20} strokeWidth={active ? 2.25 : 1.75} />
              <span className={`text-[10px] ${active ? 'font-semibold' : 'font-medium'}`}>{it.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
