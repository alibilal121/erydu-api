import { useEffect, useState } from 'react';
import { Package } from 'lucide-react';
import { listBundles } from '../api/client';
import BundleCard from '../components/BundleCard';

import { tr } from '../contexts/LocaleContext';
export default function Bundles() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listBundles().then(setRows).catch(() => setRows([])).finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-center gap-3 mb-2">
        <Package size={28} className="text-emerald-600" />
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">{tr('Bundles','الحزم')}</h1>
      </div>
      <p className="text-sm text-zinc-500 mb-8">{tr('Get multiple books from one teacher at a discount.','احصل على عدة كتب من معلم واحد بسعر مخفّض.')}</p>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1,2,3].map(i => <div key={i} className="h-64 bg-zinc-100 rounded-xl animate-pulse" />)}
        </div>
      ) : rows.length === 0 ? (
        <div className="text-center py-20 text-zinc-400 bg-white rounded-xl border border-zinc-200">
          <div className="text-5xl mb-4 opacity-40">📦</div>
          <div className="font-medium text-zinc-500">{tr('No bundles yet','لا توجد حزم بعد')}</div>
          <div className="text-sm mt-1">{tr('Teachers haven\'t created any bundles yet.','لم ينشئ المعلمون أي حزم بعد.')}</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {rows.map(b => <BundleCard key={b.id} bundle={b} />)}
        </div>
      )}
    </div>
  );
}
