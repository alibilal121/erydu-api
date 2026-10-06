import { useEffect, useState } from 'react';
import { X, Lock, BookOpen } from 'lucide-react';
import { getPreview } from '../api/client';
import BlockPreview from './BlockPreview';

import { tr, lx } from '../contexts/LocaleContext';
export default function PreviewModal({ bookId, bookTitle, onClose, onBuy, initialLesson = null }) {
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(true);

  const [lessonId, setLessonId] = useState(initialLesson);
  useEffect(() => {
    setLoading(true);
    getPreview(bookId, lessonId).then(setPreview).catch(() => setPreview(null)).finally(() => setLoading(false));
  }, [bookId, lessonId]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-stretch md:items-center justify-center p-0 md:p-6" onClick={onClose}>
      <div className="bg-zinc-50 w-full max-w-3xl md:rounded-2xl overflow-hidden flex flex-col max-h-screen" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-200 bg-white shrink-0">
          <div className="min-w-0 flex-1">
            <div className="text-xs uppercase tracking-wider text-emerald-700 font-medium inline-flex items-center gap-1">
              <BookOpen size={12} />{tr('Free preview','معاينة مجانية')}</div>
            <div className="text-sm font-semibold truncate">{bookTitle}</div>
          </div>
          <button onClick={onClose} className="w-9 h-9 rounded-lg hover:bg-zinc-100 flex items-center justify-center text-zinc-500" aria-label={tr('Close','إغلاق')}>
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 md:px-8 py-6">
          {loading ? (
            <div className="space-y-3">
              <div className="h-5 bg-zinc-100 rounded w-1/3 animate-pulse" />
              <div className="h-4 bg-zinc-100 rounded w-full animate-pulse" />
              <div className="h-4 bg-zinc-100 rounded w-5/6 animate-pulse" />
              <div className="h-32 bg-zinc-100 rounded animate-pulse" />
            </div>
          ) : !preview ? (
            <div className="text-center py-16 text-zinc-400">{tr('No preview available for this book.','لا توجد معاينة لهذا الكتاب.')}</div>
          ) : (
            <>
              {preview.unit && (
                <div className="text-xs text-zinc-500 mb-1">
                  {lx(preview.unit, 'title')}
                </div>
              )}
              {preview.lessons && preview.lessons.length > 1 && (
                <div className="flex flex-wrap gap-2 mb-4" role="tablist">
                  {preview.lessons.map(l => (
                    <button key={l.id} role="tab" aria-selected={preview.lesson.id === l.id} onClick={() => setLessonId(l.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${preview.lesson.id === l.id ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-zinc-600 border-zinc-200 hover:border-emerald-300'}`}>
                      {lx(l, 'title')}
                    </button>
                  ))}
                </div>
              )}
              <h2 className="text-xl font-bold tracking-tight mb-5">
                {lx(preview.lesson, 'title')}
              </h2>
              <BlockPreview content={preview.content} />
            </>
          )}
        </div>

        {/* Footer — CTA to buy */}
        <div className="border-t border-zinc-200 bg-white px-5 md:px-8 py-4 shrink-0">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="flex-1 text-sm text-zinc-500 inline-flex items-center gap-2">
              <Lock size={14} />{tr('Buy to unlock all lessons and interactive exercises.','احصل على الكتاب لفتح كل الدروس والتمارين التفاعلية.')}</div>
            <button onClick={onBuy} className="px-5 py-2.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 font-medium shrink-0">
              {tr('Get full access','احصل على الوصول الكامل')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
