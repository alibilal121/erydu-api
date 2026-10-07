import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Sparkles, TrendingUp, Clock, ArrowRight } from 'lucide-react';
import { listBooks, getFeatured, getTrending, listCategories, getTopTeachers, mediaUrl, getPublicSettings } from '../api/client';
import { useLocale, lx, tr } from '../contexts/LocaleContext';
import BookCard from '../components/BookCard';

const SORTS = [
  { id: 'recent',     labelKey: 'sort.newest',    icon: Clock },
  { id: 'popular',    labelKey: 'sort.popular',   icon: TrendingUp },
  { id: 'price_asc',  labelKey: 'sort.priceAsc' },
  { id: 'price_desc', labelKey: 'sort.priceDesc' },
];

function RowSkeleton() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
      {[1,2,3,4].map(i => <div key={i} className="aspect-[3/4] bg-zinc-100 rounded-xl animate-pulse" />)}
    </div>
  );
}

function Section({ icon: Icon, title, subtitle, children }) {
  return (
    <section className="mb-12">
      <div className="flex items-end justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight inline-flex items-center gap-2">
            {Icon && <Icon size={18} className="text-emerald-600" />} {title}
          </h2>
          {subtitle && <p className="text-sm text-zinc-500 mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

export default function Home() {
  const nav = useNavigate();
  const { t, locale } = useLocale();
  const isAr = locale === 'ar' || locale === 'ku';
  const [q, setQ] = useState('');
  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);
  const [recent, setRecent] = useState([]);
  const [categories, setCategories] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [hero, setHero] = useState(null);
  const heroHeadline = hero && (isAr ? hero.hero_headline_ar : hero.hero_headline_en);
  const heroSubtitle = hero && (isAr ? hero.hero_subtitle_ar : hero.hero_subtitle_en);
  const heroCtaLabel = hero && (isAr ? hero.hero_cta_label_ar : hero.hero_cta_label_en);
  const heroCtaUrl = hero && hero.hero_cta_url;
  const [sort, setSort] = useState('recent');
  const [loading, setLoading] = useState({ featured: true, trending: true, recent: true, categories: true });

  useEffect(() => {
    getFeatured().then(setFeatured).finally(() => setLoading(l => ({ ...l, featured: false })));
    getTrending().then(setTrending).finally(() => setLoading(l => ({ ...l, trending: false })));
    listCategories().then(setCategories).finally(() => setLoading(l => ({ ...l, categories: false })));
    getTopTeachers(4).then(setTeachers).catch(() => setTeachers([]));
    getPublicSettings().then(setHero).catch(() => setHero(null));
  }, []);

  useEffect(() => {
    setLoading(l => ({ ...l, recent: true }));
    listBooks({ sort, limit: 12 })
      .then(r => setRecent(r.books || []))
      .finally(() => setLoading(l => ({ ...l, recent: false })));
  }, [sort]);

  const search = (e) => {
    e.preventDefault();
    nav('/search' + (q.trim() ? '?q=' + encodeURIComponent(q.trim()) : ''));
  };

  return (
    <div>
      {/* HERO */}
      <section
        className={
          'relative text-white ' +
          (hero && hero.hero_cover_url
            ? 'bg-cover bg-center'
            : 'bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-800')
        }
        style={hero && hero.hero_cover_url ? { backgroundImage: 'url(' + mediaUrl(hero.hero_cover_url) + ')' } : undefined}
      >
        {hero && hero.hero_cover_url && <div className="absolute inset-0 bg-black/40" />}
        <div className="relative max-w-6xl mx-auto px-4 py-10 md:py-20">
          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold tracking-tight max-w-2xl">
            {heroHeadline
              ? heroHeadline.split('\n').map((line, i) => (<span key={i}>{line}{i === 0 && <br className="hidden md:block" />}</span>))
              : t('home.heroTitle').split('\n').map((line, i) => (<span key={i}>{line}{i === 0 && <br className="hidden md:block" />}</span>))}
          </h1>
          <p className="opacity-90 mt-3 md:mt-4 max-w-xl text-sm md:text-lg">
            {heroSubtitle || t('home.heroSubtitle')}
          </p>

          <form onSubmit={search} className="mt-6 max-w-xl">
            <div className="relative">
              <Search size={18} className="absolute start-4 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder={t('home.searchPlaceholder')}
                className="w-full ps-11 md:ps-12 pe-20 md:pe-28 py-3 md:py-3.5 rounded-xl text-sm md:text-base text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-white/60 shadow-lg"
              />
              <button type="submit" className="absolute end-1.5 top-1.5 bottom-1.5 px-3 md:px-4 rounded-lg bg-zinc-900 text-white text-xs md:text-sm font-medium hover:bg-zinc-800">
                {t('home.searchBtn')}
              </button>
            </div>
          </form>

          {heroCtaUrl && heroCtaLabel && (
            <Link to={heroCtaUrl} className="mt-5 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-emerald-700 font-semibold hover:bg-emerald-50 shadow-lg">
              {heroCtaLabel} <ArrowRight size={16} />
            </Link>
          )}

          {categories.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2 text-xs opacity-90">
              <span className="opacity-75">{t('home.popular')}</span>
              {categories.slice(0, 4).map(g => (
                <Link key={g.id} to={'/search?grade=' + g.id} className="px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25">
                  {lx(g, 'name')}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* FEATURED */}
        {(loading.featured || featured.length > 0) && (
          <Section icon={Sparkles} title={t('home.featured')} subtitle={t('home.featuredSub')}>
            {loading.featured ? <RowSkeleton /> : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-5">
                {featured.map(b => <BookCard key={b.id} book={b} />)}
              </div>
            )}
          </Section>
        )}

        {/* TRENDING */}
        {(loading.trending || trending.length > 0) && (
          <Section icon={TrendingUp} title={t('home.trending')} subtitle={t('home.trendingSub')}>
            {loading.trending ? <RowSkeleton /> : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                {trending.slice(0, 4).map(b => <BookCard key={b.id} book={b} showViewCount />)}
              </div>
            )}
          </Section>
        )}

        {/* CATEGORIES strip */}
        {categories.length > 0 && (
          <Section icon={null} title={t('home.browseByGrade')}>
            <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4">
              {categories.map(g => (
                <Link
                  key={g.id}
                  to={`/search?grade=${g.id}`}
                  className="shrink-0 min-w-[140px] bg-white rounded-xl border border-zinc-200 p-4 hover:border-emerald-300 hover:shadow-sm transition"
                >
                  <div className="text-2xl font-extrabold text-emerald-700">{(g.name_en || '').replace(/[^0-9]/g, '') || '—'}</div>
                  <div className="text-sm font-medium text-zinc-900 mt-1">{lx(g, 'name')}</div>
                  <div className="text-xs text-zinc-500 mt-1">{g.book_count} book{g.book_count === 1 ? '' : 's'}</div>
                </Link>
              ))}
              <Link to="/categories" className="shrink-0 min-w-[140px] flex items-center justify-center bg-emerald-50 rounded-xl border border-emerald-100 p-4 hover:bg-emerald-100 transition">
                <div className="text-sm font-medium text-emerald-700 inline-flex items-center gap-1">{tr('See all','عرض الكل')}<ArrowRight size={14} />
                </div>
              </Link>
            </div>
          </Section>
        )}

        {/* MEET OUR TEACHERS */}
        {teachers.length > 0 && (
          <Section icon={null} title={t('home.meetTeachers')} subtitle={t('home.meetTeachersSub')}>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {teachers.map(t => (
                <Link key={t.id} to={'/teachers/' + t.username} className="bg-white rounded-xl border border-zinc-200 p-4 hover:border-emerald-300 hover:shadow-sm transition group">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-100 to-sky-100 flex items-center justify-center font-bold text-emerald-700 text-lg mb-3 overflow-hidden">
                    {t.avatar_url
                      ? <img src={mediaUrl(t.avatar_url)} alt="" className="w-full h-full object-cover" />
                      : (t.username || '?')[0].toUpperCase()}
                  </div>
                  <div className="text-sm font-semibold truncate group-hover:text-emerald-700">{t.username}</div>
                  <div className="text-xs text-zinc-500 mt-0.5">{t.book_count} book{t.book_count === 1 ? '' : 's'}</div>
                </Link>
              ))}
            </div>
            <div className="mt-4">
              <Link to="/teachers" className="text-sm text-emerald-700 hover:text-emerald-800 font-medium inline-flex items-center gap-1">{tr('See all teachers','عرض كل المعلمين')}<ArrowRight size={14} />
              </Link>
            </div>
          </Section>
        )}

        {/* ALL BOOKS with sort */}
        <Section icon={null} title={t('home.allBooks')}>
          <div className="flex gap-2 mb-5 flex-wrap">
            {SORTS.map(s => (
              <button
                key={s.id}
                onClick={() => setSort(s.id)}
                className={`px-3 py-1.5 rounded-lg text-sm border transition ${
                  sort === s.id
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300'
                }`}
              >
                {s.icon && <s.icon size={12} className='inline me-1 -mt-0.5' />}{t(s.labelKey)}
              </button>
            ))}
          </div>

          {loading.recent ? <RowSkeleton /> :
           recent.length === 0 ? (
            <div className="text-center py-20 text-zinc-400 bg-white rounded-xl border border-zinc-200">
              <div className="text-5xl mb-4 opacity-40">📚</div>
              <div className="font-medium text-zinc-500">{t('home.noBooks')}</div>
              <div className="text-sm mt-1">{t('home.noBooksSub')}</div>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {recent.map(b => <BookCard key={b.id} book={b} />)}
            </div>
          )}
        </Section>
      </div>
    </div>
  );
}
