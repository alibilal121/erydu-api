import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Award, BookOpen, Star, Users, ArrowLeft } from 'lucide-react';
import { getTeacherProfile, mediaUrl } from '../api/client';
import BookCard from '../components/BookCard';
import { useLocale, tr } from '../contexts/LocaleContext';

export default function TeacherProfile() {
  const { username } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const { t } = useLocale();

  useEffect(() => {
    setLoading(true);
    getTeacherProfile(username).then(setProfile).catch(() => setProfile(null)).finally(() => setLoading(false));
  }, [username]);

  if (loading) return <div className="max-w-6xl mx-auto px-4 py-16 text-zinc-400">{tr('Loading…','جارٍ التحميل…')}</div>;

  if (!profile) return (
    <div className="max-w-6xl mx-auto px-4 py-16 text-center">
      <div className="text-5xl mb-4 opacity-40">🔍</div>
      <div className="text-zinc-700 font-medium">{t('teachers.notFound')}</div>
      <Link to="/teachers" className="text-sm text-emerald-600 hover:underline mt-3 inline-block">{tr('See all teachers →','عرض كل المعلمين →')}</Link>
    </div>
  );

  const bio = (tr('a','b') === 'b' ? (profile.bio_ar || profile.bio_en) : (profile.bio_en || profile.bio_ar)) || tr('This teacher hasn’t added a bio yet.','لم يضف هذا المعلم نبذة بعد.');

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <Link to="/teachers" className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900 mb-6">
        <ArrowLeft size={14} /> {t('teachers.allTeachers')}
      </Link>

      {/* Header card */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-6 md:p-8 mb-8">
        <div className="flex flex-col md:flex-row items-start gap-5">
          <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-emerald-100 to-sky-100 flex items-center justify-center font-extrabold text-emerald-700 text-3xl shrink-0 overflow-hidden">
            {profile.avatar_url
              ? <img src={mediaUrl(profile.avatar_url)} alt="" className="w-full h-full object-cover" />
              : (profile.username || '?')[0].toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">{profile.username}</h1>
              {profile.verified && (
                <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <Award size={12} />{t('teachers.verified')}</span>
              )}
            </div>
            <div className="text-xs text-zinc-500 mt-1.5">
              {t('teachers.since')} {new Date(profile.member_since).toLocaleDateString(undefined, { year: 'numeric', month: 'long' })}
            </div>
            <p className="text-sm text-zinc-700 mt-4 whitespace-pre-wrap leading-relaxed max-w-2xl">{bio}</p>

            <div className="grid grid-cols-3 gap-4 mt-6 max-w-md">
              <div>
                <div className="text-2xl font-bold tabular-nums">{profile.book_count}</div>
                <div className="text-xs text-zinc-500 uppercase tracking-wider">{t('teachers.books')}</div>
              </div>
              <div>
                <div className="text-2xl font-bold tabular-nums">{profile.total_sales}</div>
                <div className="text-xs text-zinc-500 uppercase tracking-wider">{t('teachers.sales')}</div>
              </div>
              <div>
                <div className="text-2xl font-bold tabular-nums inline-flex items-baseline gap-1">
                  {Number(profile.avg_rating) > 0 ? Number(profile.avg_rating).toFixed(1) : '\u2014'}
                  {Number(profile.avg_rating) > 0 && <Star size={14} className="text-amber-500 fill-amber-500 -mt-0.5" />}
                </div>
                <div className="text-xs text-zinc-500 uppercase tracking-wider">
                  {profile.total_ratings > 0 ? `${profile.total_ratings} rating${profile.total_ratings === 1 ? '' : 's'}` : t('teachers.noRatings')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Books */}
      <div className="flex items-center gap-2 mb-4">
        <BookOpen size={20} className="text-emerald-600" />
        <h2 className="text-lg font-semibold">
          {profile.book_count === 0 ? t('teachers.noBooks') : (profile.book_count === 1 ? '1 book' : `${profile.book_count} books`)}
        </h2>
      </div>
      {profile.books.length === 0 ? (
        <div className="bg-white rounded-xl border border-zinc-200 p-12 text-center text-zinc-400">
          {tr('This teacher hasn’t published any books yet.','لم ينشر هذا المعلم أي كتب بعد.')}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-5">
          {profile.books.map(b => <BookCard key={b.id} book={{ ...b, creator_name: profile.username }} />)}
        </div>
      )}
    </div>
  );
}
