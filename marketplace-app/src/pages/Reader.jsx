import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, ListTree, Lock, Type, X, Clock } from 'lucide-react';
import api, { getBook, saveProgress, mediaUrl } from '../api/client';
import ArticleBlocks from '../components/ArticleBlocks';
import { useAuth } from '../contexts/AuthContext';
import { useLocale, tr, lx } from '../contexts/LocaleContext';

const THEMES = [['light', 'Light', 'فاتح'], ['sepia', 'Sepia', 'ورقي'], ['dark', 'Dark', 'داكن']];
const SIZES = [15, 16, 17.5, 19, 21];
const pref = (k, d) => { try { return localStorage.getItem('reader_' + k) || d; } catch { return d; } };
const setPref = (k, v) => { try { localStorage.setItem('reader_' + k, String(v)); } catch { /* private mode */ } };
const doneKey = (bookId) => 'reader_done_' + bookId;
const readDone = (bookId) => { try { return new Set(JSON.parse(localStorage.getItem(doneKey(bookId)) || '[]')); } catch { return new Set(); } };

export default function Reader() {
  const { bookId, lessonId } = useParams();
  const nav = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { isRtl } = useLocale();
  const [book, setBook] = useState(null);
  const [data, setData] = useState(null);       // lesson payload
  const [state, setState] = useState('loading'); // loading | ok | locked | missing | error
  const [toc, setToc] = useState(false);
  const [menu, setMenu] = useState(false);
  const [theme, setTheme] = useState(() => pref('theme', 'light'));
  const [size, setSize] = useState(() => Number(pref('size', 2)));
  const [font, setFont] = useState(() => pref('font', 'serif'));
  const [pct, setPct] = useState(0);
  const [done, setDone] = useState(() => readDone(bookId));
  const scroller = useRef(null);
  const lastSaved = useRef(0);

  useEffect(() => { if (!authLoading && !user) nav(`/login?next=${encodeURIComponent(`/read/${bookId}${lessonId ? '/' + lessonId : ''}`)}`, { replace: true }); }, [user, authLoading, nav, bookId, lessonId]);

  // the book (contents) once
  useEffect(() => { getBook(bookId).then(setBook).catch(() => setBook(null)); setDone(readDone(bookId)); }, [bookId]);

  const lessons = useMemo(() => (book?.units || []).flatMap((u) => (u.lessons || []).map((l) => ({ ...l, unit: u }))), [book]);

  // no lesson in the URL: resume where the reader stopped, else the first lesson
  useEffect(() => {
    if (lessonId || !book || !user) return;
    api.get(`/marketplace/books/${bookId}/progress`).then((r) => r.data).catch(() => null).then((p) => {
      const last = p && p.last_lesson_id && lessons.some((l) => l.id === p.last_lesson_id) ? p.last_lesson_id : lessons[0]?.id;
      if (last) nav(`/read/${bookId}/${last}`, { replace: true });
      else setState('missing');
    });
  }, [lessonId, book, user, lessons, bookId, nav]);

  // the lesson
  useEffect(() => {
    if (!lessonId || !user) return;
    let on = true;
    setState('loading'); setPct(0); lastSaved.current = 0;
    api.get(`/marketplace/books/${bookId}/lessons/${lessonId}`)
      .then((r) => { if (on) { setData(r.data); setState('ok'); } })
      .catch((e) => { if (on) setState(e.response?.status === 403 ? 'locked' : e.response?.status === 404 ? 'missing' : 'error'); });
    if (scroller.current) scroller.current.scrollTo({ top: 0 });
    return () => { on = false; };
  }, [bookId, lessonId, user]);

  const markDone = useCallback((id) => {
    setDone((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev); next.add(id);
      try { localStorage.setItem(doneKey(bookId), JSON.stringify([...next])); } catch { /* ignore */ }
      return next;
    });
  }, [bookId]);

  const onScroll = useCallback(() => {
    const el = scroller.current; if (!el) return;
    const p = Math.min(100, Math.round((el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight)) * 100));
    setPct(p);
    if (state === 'ok' && data?.owned && p - lastSaved.current >= 15) {
      lastSaved.current = p;
      saveProgress(bookId, lessonId, p).catch(() => {});
    }
    if (p >= 92 && lessonId) markDone(lessonId);
  }, [state, data, bookId, lessonId, markDone]);

  const go = (l) => { if (!l || l.locked) return; setToc(false); nav(`/read/${bookId}/${l.id}`); };
  const finishAndNext = () => {
    if (data?.owned) saveProgress(bookId, lessonId, 100).catch(() => {});
    markDone(lessonId);
    if (data?.next && !data.next.locked) go(data.next); else nav(`/books/${bookId}`);
  };

  const title = book ? lx(book, 'title') : '';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const Next = isRtl ? ChevronLeft : ChevronRight;
  const Prev = isRtl ? ChevronRight : ChevronLeft;
  const lessonTitle = data ? lx(data.lesson, 'title') : '';
  const minutes = data?.lesson?.estimated_minutes;

  return (
    <div className={`reader reader-${theme} ${font === 'serif' ? 'reader-serif' : 'reader-sans'}`} style={{ '--reader-size': SIZES[size] + 'px' }}>
      {/* top bar */}
      <header className="reader-top">
        <Link to={`/books/${bookId}`} className="reader-icon" aria-label={tr('Back to the book', 'العودة إلى الكتاب')}><BackIcon size={18} /></Link>
        <div className="min-w-0 flex-1">
          <div className="reader-top-book">{title}</div>
          <div className="reader-top-lesson">{lessonTitle}</div>
        </div>
        <button type="button" className="reader-icon" onClick={() => { setMenu((v) => !v); setToc(false); }} aria-label={tr('Reading settings', 'إعدادات القراءة')} aria-expanded={menu}><Type size={18} /></button>
        <button type="button" className="reader-icon lg:hidden" onClick={() => { setToc((v) => !v); setMenu(false); }} aria-label={tr('Contents', 'المحتويات')}><ListTree size={18} /></button>
        <div className="reader-progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><div style={{ width: pct + '%' }} /></div>
      </header>

      {menu && (
        <div className="reader-menu" role="dialog" aria-label={tr('Reading settings', 'إعدادات القراءة')}>
          <div className="reader-menu-row">
            <span>{tr('Text size', 'حجم الخط')}</span>
            <div className="reader-seg">
              <button type="button" onClick={() => { const v = Math.max(0, size - 1); setSize(v); setPref('size', v); }} disabled={size === 0} aria-label={tr('Smaller', 'أصغر')}>A−</button>
              <button type="button" onClick={() => { const v = Math.min(SIZES.length - 1, size + 1); setSize(v); setPref('size', v); }} disabled={size === SIZES.length - 1} aria-label={tr('Larger', 'أكبر')}>A+</button>
            </div>
          </div>
          <div className="reader-menu-row">
            <span>{tr('Font', 'الخط')}</span>
            <div className="reader-seg">
              {[['serif', 'Serif', 'مُذيَّل'], ['sans', 'Sans', 'عادي']].map(([k, en, ar]) => (
                <button key={k} type="button" aria-pressed={font === k} onClick={() => { setFont(k); setPref('font', k); }}>{tr(en, ar)}</button>
              ))}
            </div>
          </div>
          <div className="reader-menu-row">
            <span>{tr('Theme', 'المظهر')}</span>
            <div className="reader-seg">
              {THEMES.map(([k, en, ar]) => (
                <button key={k} type="button" aria-pressed={theme === k} onClick={() => { setTheme(k); setPref('theme', k); }}>{tr(en, ar)}</button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="reader-body">
        {/* contents */}
        <aside className={`reader-toc ${toc ? 'is-open' : ''}`} aria-label={tr('Contents', 'المحتويات')}>
          <div className="reader-toc-head">
            <span>{tr('Contents', 'المحتويات')}</span>
            <button type="button" className="reader-icon lg:hidden" onClick={() => setToc(false)} aria-label={tr('Close', 'إغلاق')}><X size={16} /></button>
          </div>
          <nav>
            {(book?.units || []).map((u) => (
              <div key={u.id} className="reader-toc-unit">
                {(book.units.length > 1) && <div className="reader-toc-unit-title">{u.rank_order}. {lx(u, 'title')}</div>}
                {(u.lessons || []).map((l) => {
                  const active = l.id === lessonId;
                  return (
                    <button key={l.id} type="button" className={`reader-toc-item ${active ? 'is-active' : ''}`} onClick={() => go({ id: l.id })} aria-current={active ? 'true' : undefined}>
                      <span className="reader-toc-mark">{done.has(l.id) ? <Check size={12} /> : null}</span>
                      <span className="min-w-0 flex-1 truncate">{lx(l, 'title')}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </aside>
        {toc && <button type="button" className="reader-scrim lg:hidden" onClick={() => setToc(false)} aria-label={tr('Close', 'إغلاق')} />}

        {/* page */}
        <main ref={scroller} onScroll={onScroll} className="reader-scroll" onClick={() => menu && setMenu(false)}>
          <div className="reader-page">
            {state === 'loading' && (
              <div className="reader-skeleton" aria-busy="true"><div /><div /><div /><div /></div>
            )}
            {state === 'locked' && (
              <div className="reader-note">
                <Lock size={28} />
                <h2>{tr('This chapter is part of the full book', 'هذا الفصل جزء من الكتاب الكامل')}</h2>
                <p>{tr('Add the book to your library to read every chapter.', 'أضف الكتاب إلى مكتبتك لقراءة كل الفصول.')}</p>
                <Link to={`/books/${bookId}`} className="reader-btn">{tr('Go to the book', 'اذهب إلى الكتاب')}</Link>
              </div>
            )}
            {(state === 'missing' || state === 'error') && (
              <div className="reader-note">
                <h2>{state === 'missing' ? tr('Chapter not found', 'الفصل غير موجود') : tr('Could not load this chapter', 'تعذّر تحميل هذا الفصل')}</h2>
                <Link to={`/books/${bookId}`} className="reader-btn">{tr('Back to the book', 'العودة إلى الكتاب')}</Link>
              </div>
            )}
            {state === 'ok' && data && (
              <article>
                <div className="reader-kicker">
                  <span>{tr('Chapter', 'الفصل')} {data.position.index} / {data.position.total}</span>
                  {minutes ? <span className="inline-flex items-center gap-1"><Clock size={13} /> {minutes} {tr('min read', 'دقيقة قراءة')}</span> : null}
                </div>
                <ArticleBlocks content={data.content} />

                <footer className="reader-foot">
                  <button type="button" className="reader-btn reader-btn-primary" onClick={finishAndNext}>
                    {data.next && !data.next.locked ? <>{tr('Done — next chapter', 'تم — الفصل التالي')} <Next size={16} /></> : <><Check size={16} /> {tr('Done', 'تم')}</>}
                  </button>
                  <div className="reader-pager">
                    {data.prev ? (
                      <button type="button" onClick={() => go(data.prev)} className="reader-pager-card">
                        <span className="reader-pager-dir"><Prev size={14} /> {tr('Previous', 'السابق')}</span>
                        <span className="reader-pager-title">{lx(data.prev, 'title')}</span>
                      </button>
                    ) : <span />}
                    {data.next ? (
                      <button type="button" onClick={() => go(data.next)} disabled={data.next.locked} className="reader-pager-card is-next">
                        <span className="reader-pager-dir">{data.next.locked ? <Lock size={13} /> : null} {tr('Next', 'التالي')} <Next size={14} /></span>
                        <span className="reader-pager-title">{lx(data.next, 'title')}</span>
                      </button>
                    ) : <span />}
                  </div>
                </footer>
              </article>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
