import { Link, Routes, Route, useLocation } from 'react-router-dom';
import Reader from './pages/Reader';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import Home from './pages/Home';
import Categories from './pages/Categories';
import Search from './pages/Search';
import BookDetail from './pages/BookDetail';
import Login from './pages/Login';
import Library from './pages/Library';
import Wishlist from './pages/Wishlist';
import Bundles from './pages/Bundles';
import BundleDetail from './pages/BundleDetail';
import Teach from './pages/Teach';
import { useLocale, tr } from './contexts/LocaleContext';
import Teachers from './pages/Teachers';
import TeacherProfile from './pages/TeacherProfile';

export default function App() {
  const { t } = useLocale();
  const { pathname } = useLocation();
  // the reader is a full-screen page with its own top bar
  if (pathname.startsWith('/read/')) {
    return <Routes><Route path="/read/:bookId/:lessonId?" element={<Reader />} /></Routes>;
  }
  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col">
      <Header />
      <main className="flex-1 pb-20 md:pb-0">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/search" element={<Search />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/library" element={<Library />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/bundles" element={<Bundles />} />
          <Route path="/bundles/:id" element={<BundleDetail />} />
          <Route path="/teach" element={<Teach />} />
          <Route path="/teachers" element={<Teachers />} />
          <Route path="/teachers/:username" element={<TeacherProfile />} />
          <Route path="*" element={<div className="max-w-6xl mx-auto px-4 py-16 text-center text-zinc-400">{tr('Page not found','الصفحة غير موجودة')}</div>} />
        </Routes>
      </main>
      <BottomNav />
      <footer className="border-t border-zinc-200 mt-12">
        <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div>© {new Date().getFullYear()} Erydu Marketplace</div>
          <div className="flex items-center gap-5">
            <Link to="/categories" className="hover:text-zinc-900">{t('footer.categories')}</Link>
            <Link to="/teach" className="hover:text-zinc-900">{t('footer.becomeTeacher')}</Link>
            <a href="https://erydu.com" className="hover:text-zinc-900">{t('footer.eryduDotCom')}</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
