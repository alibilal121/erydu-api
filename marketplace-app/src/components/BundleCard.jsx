import { Link } from 'react-router-dom';
import { Package, Tag } from 'lucide-react';
import { mediaUrl } from '../api/client';

import { lx, lxSub, tr } from '../contexts/LocaleContext';
export default function BundleCard({ bundle }) {
  const original = Number(bundle.original_total || 0);
  const price = Number(bundle.price || 0);
  const savings = Math.max(0, original - price);
  const savingsPct = original > 0 ? Math.round((savings / original) * 100) : 0;

  return (
    <Link to={`/bundles/${bundle.id}`}
      className="block bg-white rounded-xl border border-zinc-200 overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all group">
      <div className="aspect-[16/9] bg-gradient-to-br from-blue-50 to-emerald-50 flex items-center justify-center overflow-hidden relative">
        {bundle.cover_url
          ? <img src={mediaUrl(bundle.cover_url)} alt="" className="w-full h-full object-cover" />
          : <Package size={48} className="text-zinc-300" />}
        {savingsPct > 0 && (
          <span className="absolute top-3 right-3 px-2 py-1 rounded-full bg-emerald-600 text-white text-xs font-semibold inline-flex items-center gap-1">
            <Tag size={11} /> Save {savingsPct}%
          </span>
        )}
        <span className="absolute bottom-3 left-3 px-2 py-1 rounded-full bg-white/95 text-zinc-800 text-xs font-medium">
          {bundle.total_books} books
        </span>
      </div>
      <div className="p-4">
        <div className="font-semibold line-clamp-2 group-hover:text-emerald-700">{lx(bundle, 'title')}</div>
        {lxSub(bundle, 'title') && <div className="text-xs text-zinc-500 mt-0.5 line-clamp-1">{lxSub(bundle, 'title')}</div>}
        <div className="text-xs text-zinc-400 mt-2">by {bundle.creator_name}</div>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-lg font-bold text-emerald-700">
            {price === 0 ? tr('Free','مجاني') : `${price.toLocaleString()} ${bundle.currency}`}
          </span>
          {savings > 0 && (
            <span className="text-xs text-zinc-400 line-through">
              {original.toLocaleString()}
            </span>
          )}
        </div>

        <div className="mt-3 pt-3 border-t border-zinc-100 flex items-center gap-1">
          <div className="flex -space-x-2">
            {(bundle.books || []).slice(0, 4).map(b => (
              <div key={b.id} className="w-7 h-9 rounded bg-zinc-100 border border-white overflow-hidden">
                {b.cover_url
                  ? <img src={mediaUrl(b.cover_url)} alt="" className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center text-xs">📚</div>}
              </div>
            ))}
          </div>
          {bundle.books && bundle.books.length > 4 && (
            <span className="text-xs text-zinc-500 ms-1">+{bundle.books.length - 4} more</span>
          )}
        </div>
      </div>
    </Link>
  );
}
