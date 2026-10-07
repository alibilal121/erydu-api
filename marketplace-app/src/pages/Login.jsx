import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LogIn } from 'lucide-react';
import { useLocale, tr } from '../contexts/LocaleContext';

export default function Login() {
  const { login } = useAuth();
  const { t } = useLocale();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next') || '/';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr(null);
    try { await login(email, password); nav(next, { replace: true }); }
    catch (e) { setErr(e.response?.data?.error || e.message || tr('Login failed','فشل تسجيل الدخول')); }
    finally { setBusy(false); }
  };

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <form onSubmit={submit} className="w-full max-w-sm bg-white rounded-xl border border-zinc-200 p-6">
        <h1 className="text-xl font-bold tracking-tight mb-1">{t('auth.signIn')}</h1>
        <p className="text-sm text-zinc-500 mb-5">{t('auth.useAccount')}</p>

        {err && <div className="mb-4 px-3 py-2 rounded-lg bg-rose-50 text-rose-700 text-sm">{err}</div>}

        <label className="block text-xs font-medium text-zinc-600 mb-1">{t('auth.email')}</label>
        <input type="email" value={email} onChange={e => setEmail(e.target.value)}
          autoComplete="email"
          className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-emerald-500" required />

        <label className="block text-xs font-medium text-zinc-600 mb-1">{t('auth.password')}</label>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)}
          autoComplete="current-password"
          className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm mb-5 focus:outline-none focus:ring-2 focus:ring-emerald-500" required />

        <button disabled={busy}
          className="w-full py-2.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 inline-flex items-center justify-center gap-2 font-medium">
          {busy ? t('auth.signingIn') : <><LogIn size={16} /> {tr('Sign in','تسجيل الدخول')}</>}
        </button>
      </form>
    </div>
  );
}
