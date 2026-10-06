import { Star } from 'lucide-react';

import { tr } from '../contexts/LocaleContext';
export default function Stars({ value = 0, count = 0, size = 14, showCount = true, className = '' }) {
  const v = Number(value) || 0;
  const full = Math.floor(v);
  const half = v - full >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);

  return (
    <span className={`inline-flex items-center gap-1 ${className}`}>
      <span className="inline-flex items-center gap-0.5">
        {Array.from({ length: full }).map((_, i) => (
          <Star key={'f' + i} size={size} className="text-amber-500 fill-amber-500" strokeWidth={1.5} />
        ))}
        {half && (
          <span className="relative inline-block" style={{ width: size, height: size }}>
            <Star size={size} className="text-zinc-300 absolute inset-0" strokeWidth={1.5} />
            <span className="absolute inset-0 overflow-hidden" style={{ width: size / 2 }}>
              <Star size={size} className="text-amber-500 fill-amber-500" strokeWidth={1.5} />
            </span>
          </span>
        )}
        {Array.from({ length: empty }).map((_, i) => (
          <Star key={'e' + i} size={size} className="text-zinc-300" strokeWidth={1.5} />
        ))}
      </span>
      {showCount && count > 0 && (
        <span className="text-[11px] text-zinc-500">
          {v.toFixed(1)}{count ? ` (${count})` : ''}
        </span>
      )}
      {showCount && count === 0 && (
        <span className="text-[11px] text-zinc-400 italic">{tr('No ratings','لا تقييمات')}</span>
      )}
    </span>
  );
}
