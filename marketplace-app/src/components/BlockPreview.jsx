
import { tr } from '../contexts/LocaleContext';// Minimal block renderer for the marketplace preview.
// Handles: heading, paragraph, bullet list, custom.trueFalse, custom.quiz (read-only).

export default function BlockPreview({ content }) {
  if (!content || !Array.isArray(content.blocks) || content.blocks.length === 0) {
    return <div className="text-sm italic text-zinc-400 py-6 text-center">{tr('No content preview available.','لا توجد معاينة متاحة.')}</div>;
  }
  return (
    <div className="space-y-4">
      {content.blocks.map((b, i) => <Block key={b.id || i} block={b} />)}
    </div>
  );
}

export function Block({ block }) {
  const t = block.type;
  const props = block.props || {};
  const cont = Array.isArray(block.content) ? block.content : [];

  if (t === 'code') {
    return <pre dir="ltr" className="text-[13px] leading-relaxed bg-zinc-900 text-zinc-100 rounded-lg p-4 overflow-x-auto"><code>{cont.map(c => c.text).join(' ')}</code></pre>;
  }

  if (t === 'heading') {
    return <h3 className="text-lg font-semibold tracking-tight">{cont.map(c => c.text).join(' ')}</h3>;
  }

  if (t === 'paragraph' || t === 'text') {
    return <p className="text-sm text-zinc-700 leading-relaxed whitespace-pre-wrap">{cont.map(c => c.text).join(' ')}</p>;
  }

  if (t === 'bulletList' || t === 'bullet_list' || t === 'list') {
    const items = Array.isArray(block.items) ? block.items : cont;
    return (
      <ul className="text-sm text-zinc-700 list-disc ms-5 space-y-1">
        {items.map((it, i) => <li key={i}>{typeof it === 'string' ? it : (it.text || '')}</li>)}
      </ul>
    );
  }

  if (t === 'custom.trueFalse') {
    return (
      <div className="bg-white rounded-lg border border-zinc-200 p-4">
        <div className="text-xs uppercase tracking-wider text-zinc-400 mb-1">{tr('True / False','صح / خطأ')}</div>
        <div className="text-sm font-medium mb-3">{props.question}</div>
        <div className="flex gap-2">
          <span className="px-3 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-700">✓ {tr('True','صح')}</span>
          <span className="px-3 py-1 rounded-md bg-zinc-50 border border-zinc-200 text-xs font-medium text-zinc-500">✗ {tr('False','خطأ')}</span>
        </div>
      </div>
    );
  }

  if (t === 'custom.quiz') {
    const opts = Array.isArray(props.options) ? props.options : [];
    return (
      <div className="bg-white rounded-lg border border-zinc-200 p-4">
        <div className="text-xs uppercase tracking-wider text-zinc-400 mb-1">{tr('Multiple choice','اختيار من متعدد')}</div>
        <div className="text-sm font-medium mb-3">{props.question}</div>
        <div className="space-y-1.5">
          {opts.map((o, i) => (
            <div key={i} className="text-sm px-3 py-2 rounded-lg border border-zinc-200 text-zinc-600">{o}</div>
          ))}
        </div>
      </div>
    );
  }

  // Unknown block — render a subtle placeholder
  return (
    <div className="text-xs text-zinc-400 italic px-3 py-2 bg-zinc-50 rounded-lg">
      ({t} block — visible in the full version)
    </div>
  );
}
