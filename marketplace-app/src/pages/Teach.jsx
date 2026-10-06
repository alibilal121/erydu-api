import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen, DollarSign, Users, Sparkles, Award, CheckCircle, ArrowRight,
  ArrowLeft, Loader2, AlertCircle,
} from 'lucide-react';
import { applyAsTeacher, getMyApplication } from '../api/client';
import { useAuth } from '../contexts/AuthContext';

import { tr } from '../contexts/LocaleContext';
const BENEFITS = [
  { icon: DollarSign, title: tr('80% revenue','80% من الإيرادات'), body: tr('You keep 80% of every sale. Payouts processed monthly.','تحتفظ بـ 80% من كل عملية بيع. تُحوَّل الأرباح شهريًا.') },
  { icon: BookOpen,   title: tr('Powerful studio','استوديو قوي'), body: tr('Author lessons with our built-in block editor — same tools our curriculum team uses.','ألّف الدروس بمحرر الكتل المدمج — نفس الأدوات التي يستخدمها فريق المناهج.') },
  { icon: Users,      title: tr('Reach students','صل إلى الطلاب'), body: tr('Your book appears in every student\'s School tab across Iraq.','يظهر كتابك في تبويب المدرسة لدى كل طالب في العراق.') },
  { icon: Sparkles,   title: tr('Automatic analytics','تحليلات تلقائية'), body: tr('See views, sales, ratings, and revenue in real time.','شاهد المشاهدات والمبيعات والتقييمات والأرباح لحظة بلحظة.') },
  { icon: Award,      title: tr('Verified badge','شارة التوثيق'), body: tr('Approved teachers get a verified profile that builds trust.','يحصل المعلمون المعتمدون على ملف موثّق يبني الثقة.') },
  { icon: CheckCircle, title: tr('You own it','أنت تملكه'), body: tr('Your content stays yours. Edit or unpublish any time.','يبقى محتواك ملكك. عدّله أو ألغِ نشره في أي وقت.') },
];

const PAYOUT_METHODS = [
  { id: 'zaincash',  label: 'ZainCash' },
  { id: 'fastpay',   label: 'FastPay' },
  { id: 'bank',      label: tr('Bank transfer','تحويل مصرفي') },
  { id: 'paypal',    label: 'PayPal' },
  { id: 'other',     label: tr('Other','أخرى') },
];

function Step1Intro({ onStart }) {
  return (
    <>
      <section className="bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-800 text-white">
        <div className="max-w-4xl mx-auto px-4 py-16 md:py-24 text-center">
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">{tr('Share your knowledge.','شارك معرفتك.')}<br/>{tr('Earn from every sale.','اربح من كل عملية بيع.')}</h1>
          <p className="opacity-90 mt-5 max-w-2xl mx-auto text-base md:text-lg">{tr('Become an Erydu teacher, publish books your students can buy, and keep 80% of every sale.','كن معلمًا في إريدو، وانشر كتبًا يشتريها طلابك، واحتفظ بـ 80% من كل عملية بيع.')}</p>
          <button onClick={onStart} className="mt-8 px-8 py-3.5 rounded-xl bg-white text-emerald-700 font-semibold hover:bg-emerald-50 inline-flex items-center gap-2 shadow-lg">{tr('Start your application','ابدأ طلبك')}<ArrowRight size={18} />
          </button>
          <div className="mt-5 text-sm opacity-75">{tr('Takes about 3 minutes','يستغرق نحو 3 دقائق')}</div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-14">
        <h2 className="text-2xl font-extrabold tracking-tight text-center mb-10">{tr('Why teachers choose Erydu','لماذا يختار المعلمون إريدو')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {BENEFITS.map((b, i) => (
            <div key={i} className="bg-white rounded-xl border border-zinc-200 p-5">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                <b.icon size={20} />
              </div>
              <div className="font-semibold text-sm">{b.title}</div>
              <div className="text-sm text-zinc-600 mt-1.5 leading-relaxed">{b.body}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-zinc-100 py-14">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-extrabold tracking-tight">{tr('Ready to publish your first book?','هل أنت مستعد لنشر كتابك الأول؟')}</h2>
          <p className="text-zinc-600 mt-3">{tr('Apply in 3 minutes. Our team reviews every application within 2–3 business days.','قدّم طلبك في 3 دقائق. يراجع فريقنا كل طلب خلال 2–3 أيام عمل.')}</p>
          <button onClick={onStart} className="mt-6 px-6 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 inline-flex items-center gap-2">{tr('Apply now','قدّم الآن')}<ArrowRight size={16} />
          </button>
        </div>
      </section>
    </>
  );
}

function Stepper({ step }) {
  const steps = ['Profile', 'Expertise', 'Payout'];
  return (
    <div className="flex items-center justify-center gap-2 mb-8">
      {steps.map((s, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition ${
            i < step ? 'bg-emerald-600 text-white' :
            i === step ? 'bg-emerald-600 text-white ring-4 ring-emerald-100' :
            'bg-zinc-100 text-zinc-400'
          }`}>
            {i < step ? '✓' : i + 1}
          </div>
          <div className={`text-sm font-medium ${i <= step ? 'text-zinc-900' : 'text-zinc-400'}`}>{s}</div>
          {i < steps.length - 1 && <div className={`w-8 h-0.5 ${i < step ? 'bg-emerald-600' : 'bg-zinc-200'}`} />}
        </div>
      ))}
    </div>
  );
}

function Wizard({ onDone }) {
  const nav = useNavigate();
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [form, setForm] = useState({
    bio_ar: '', bio_en: '',
    subject_expertise: '', grade_levels: '', sample_link: '',
    payout_method: '', payout_details: '', tax_id: '',
  });

  useEffect(() => {
    if (!user) nav('/login?next=/teach');
  }, [user, nav]);

  const next = () => {
    setErr(null);
    if (step === 0) {
      if (!form.bio_ar.trim() && !form.bio_en.trim()) return setErr(tr('Add a short bio in Arabic or English','أضف نبذة قصيرة بالعربية أو الإنجليزية'));
    }
    if (step === 1) {
      if (!form.subject_expertise.trim()) return setErr(tr('Tell us your subject expertise','أخبرنا بتخصصك'));
    }
    setStep(s => Math.min(s + 1, 2));
  };

  const submit = async () => {
    setErr(null);
    if (!form.payout_method) return setErr(tr('Pick a payout method','اختر طريقة استلام الأرباح'));
    if (!form.payout_details.trim()) return setErr(tr('Add your payout details','أضف تفاصيل استلام الأرباح'));
    setBusy(true);
    try {
      await applyAsTeacher(form);
      onDone();
    } catch (e) { setErr(e.response?.data?.error || tr('Failed to submit','تعذر إرسال الطلب')); }
    finally { setBusy(false); }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <button onClick={() => nav('/teach')} className="text-sm text-zinc-500 hover:text-zinc-900 mb-6 inline-flex items-center gap-1">
        <ArrowLeft size={14} />{tr('Back','رجوع')}</button>

      <h1 className="text-2xl font-extrabold tracking-tight mb-6">{tr('Teacher application','طلب التسجيل كمعلم')}</h1>
      <Stepper step={step} />

      {err && (
        <div className="mb-5 flex items-start gap-2 bg-rose-50 border border-rose-100 text-rose-800 rounded-lg p-3 text-sm">
          <AlertCircle size={16} className="shrink-0 mt-0.5" /> {err}
        </div>
      )}

      {step === 0 && (
        <div className="bg-white rounded-xl border border-zinc-200 p-6">
          <h2 className="font-semibold mb-1">{tr('Tell us about yourself','حدّثنا عن نفسك')}</h2>
          <p className="text-sm text-zinc-500 mb-5">{tr('This bio appears on every book you publish.','تظهر هذه النبذة على كل كتاب تنشره.')}</p>

          <label className="block text-xs font-medium text-zinc-700 mb-1.5">{tr('Bio (Arabic)','النبذة (بالعربية)')}</label>
          <textarea value={form.bio_ar} onChange={e => setForm({ ...form, bio_ar: e.target.value })}
            rows={4} placeholder="اكتب نبذة عن خبرتك…"
            className="w-full border rounded-lg p-3 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-emerald-500" />

          <label className="block text-xs font-medium text-zinc-700 mb-1.5">{tr('Bio (English)','النبذة (بالإنجليزية)')}</label>
          <textarea value={form.bio_en} onChange={e => setForm({ ...form, bio_en: e.target.value })}
            rows={4} placeholder={tr('Write a short bio…','اكتب نبذة قصيرة…')}
            className="w-full border rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
        </div>
      )}

      {step === 1 && (
        <div className="bg-white rounded-xl border border-zinc-200 p-6">
          <h2 className="font-semibold mb-1">{tr('Your expertise','خبرتك')}</h2>
          <p className="text-sm text-zinc-500 mb-5">{tr('Helps students find your books and sets expectations.','تساعد الطلاب على إيجاد كتبك وتحدد توقعاتهم.')}</p>

          <label className="block text-xs font-medium text-zinc-700 mb-1.5">{tr('Subject expertise *','التخصص *')}</label>
          <input value={form.subject_expertise} onChange={e => setForm({ ...form, subject_expertise: e.target.value })}
            placeholder={tr('e.g. Mathematics, Physics, English Grammar','مثال: الرياضيات، الفيزياء، قواعد الإنجليزية')}
            className="w-full border rounded-lg p-3 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-emerald-500" />

          <label className="block text-xs font-medium text-zinc-700 mb-1.5">{tr('Grade levels you teach','المراحل التي تدرّسها')}</label>
          <input value={form.grade_levels} onChange={e => setForm({ ...form, grade_levels: e.target.value })}
            placeholder={tr('e.g. Grade 7–12, University','مثال: الصفوف 7–12، الجامعة')}
            className="w-full border rounded-lg p-3 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-emerald-500" />

          <label className="block text-xs font-medium text-zinc-700 mb-1.5">{tr('Sample lesson link (optional)','رابط درس نموذجي (اختياري)')}</label>
          <input value={form.sample_link} onChange={e => setForm({ ...form, sample_link: e.target.value })}
            placeholder={tr('https://drive.google.com/… or a sample PDF link','https://drive.google.com/… أو رابط PDF نموذجي')}
            className="w-full border rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          <p className="text-xs text-zinc-500 mt-2">{tr('If you\'ve published lessons before, share a sample so we can fast-track your review.','إذا نشرت دروسًا سابقًا فشارك عينة لنسرّع مراجعتك.')}</p>
        </div>
      )}

      {step === 2 && (
        <div className="bg-white rounded-xl border border-zinc-200 p-6">
          <h2 className="font-semibold mb-1">{tr('How should we pay you?','كيف نحوّل لك أرباحك؟')}</h2>
          <p className="text-sm text-zinc-500 mb-5">{tr('You keep 80% of every sale. Payouts are processed monthly.','تحتفظ بـ 80% من كل عملية بيع. تُحوَّل الأرباح شهريًا.')}</p>

          <label className="block text-xs font-medium text-zinc-700 mb-1.5">{tr('Payout method *','طريقة استلام الأرباح *')}</label>
          <select value={form.payout_method} onChange={e => setForm({ ...form, payout_method: e.target.value })}
            className="w-full border rounded-lg p-3 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-emerald-500">
            <option value="">{tr('— Select —','— اختر —')}</option>
            {PAYOUT_METHODS.map(m => <option key={m.id} value={m.id}>{m.label}</option>)}
          </select>

          <label className="block text-xs font-medium text-zinc-700 mb-1.5">{tr('Payout details *','تفاصيل استلام الأرباح *')}</label>
          <textarea value={form.payout_details} onChange={e => setForm({ ...form, payout_details: e.target.value })}
            rows={3} placeholder={tr('Account number, phone, or email — depends on your method','رقم الحساب أو الهاتف أو البريد — حسب الطريقة')}
            className="w-full border rounded-lg p-3 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-emerald-500" />

          <label className="block text-xs font-medium text-zinc-700 mb-1.5">{tr('Tax ID / National ID (optional)','الرقم الضريبي / الهوية الوطنية (اختياري)')}</label>
          <input value={form.tax_id} onChange={e => setForm({ ...form, tax_id: e.target.value })}
            className="w-full border rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
        </div>
      )}

      <div className="flex justify-between mt-6">
        <button type="button" onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0}
          className="px-5 py-2.5 rounded-lg border text-sm font-medium disabled:opacity-30">{tr('Back','رجوع')}</button>
        {step < 2 ? (
          <button type="button" onClick={next} className="px-6 py-2.5 rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-700 inline-flex items-center gap-2">{tr('Continue','متابعة')}<ArrowRight size={16} />
          </button>
        ) : (
          <button type="button" onClick={submit} disabled={busy}
            className="px-6 py-2.5 rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-700 disabled:opacity-50 inline-flex items-center gap-2">
            {busy ? <><Loader2 size={16} className="animate-spin" />{tr('Submitting…','جارٍ الإرسال…')}</> : tr('Submit application','إرسال الطلب')}
          </button>
        )}
      </div>
    </div>
  );
}

function PendingReview({ application }) {
  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-5">
        <CheckCircle size={32} />
      </div>
      <h1 className="text-2xl font-extrabold tracking-tight">{tr('Application received','تم استلام طلبك')}</h1>
      <p className="text-zinc-600 mt-3 max-w-md mx-auto">{tr('Thanks! Our team will review your application within 2–3 business days. We\'ll email you as soon as there\'s news.','شكرًا لك! سيراجع فريقنا طلبك خلال 2–3 أيام عمل، وسنراسلك عبر البريد فور وجود جديد.')}</p>
      <div className="mt-6 inline-block bg-white border border-zinc-200 rounded-lg px-5 py-3 text-sm text-zinc-600">
        Submitted {application?.submitted_at ? new Date(application.submitted_at).toLocaleDateString() : 'just now'}
      </div>
      <div className="mt-8">
        <Link to="/" className="text-emerald-600 hover:underline text-sm">{tr('Browse the marketplace →','تصفّح السوق →')}</Link>
      </div>
    </div>
  );
}

function Rejected({ application }) {
  const nav = useNavigate();
  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-5">
        <AlertCircle size={32} />
      </div>
      <h1 className="text-2xl font-extrabold tracking-tight">{tr('We need a bit more from you','نحتاج منك المزيد')}</h1>
      <p className="text-zinc-600 mt-3 max-w-md mx-auto">{tr('Our team reviewed your application. Please address the feedback below and re-apply.','راجع فريقنا طلبك. يرجى معالجة الملاحظات أدناه ثم إعادة التقديم.')}</p>
      {application?.rejection_reason && (
        <div className="mt-6 bg-amber-50 border border-amber-100 rounded-lg p-4 text-start text-sm text-amber-900 max-w-lg mx-auto">
          <strong>{tr('Feedback:','الملاحظات:')}</strong> {application.rejection_reason}
        </div>
      )}
      <button onClick={() => nav('/teach?reapply=1')} className="mt-8 px-6 py-3 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700">
        {tr('Update and re-apply','حدّث طلبك وأعد التقديم')}
      </button>
    </div>
  );
}

export default function Teach() {
  const { user, loading: authLoading } = useAuth();
  const [mode, setMode] = useState('landing');   // landing | wizard | pending | rejected | is-teacher
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) { setMode('landing'); return; }
    // Already a teacher?
    if (user.role === 'teacher' || user.role === 'admin' || user.role === 'developer') { setMode('is-teacher'); return; }
    setLoading(true);
    getMyApplication()
      .then(a => {
        setApplication(a);
        if (!a) setMode('landing');
        else if (a.status === 'pending') setMode('pending');
        else if (a.status === 'approved') setMode('is-teacher');
        else setMode('rejected');
      })
      .catch(() => setMode('landing'))
      .finally(() => setLoading(false));
  }, [user]);

  const start = () => {
    if (!user) { window.location.href = 'https://marketplace.erydu.com/login?next=/teach'; return; }
    setMode('wizard');
  };

  if (authLoading || loading) {
    return <div className="max-w-6xl mx-auto px-4 py-24 text-center text-zinc-400">{tr('Loading…','جارٍ التحميل…')}</div>;
  }

  if (mode === 'is-teacher') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-5">
          <Award size={32} />
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight">{tr('You\'re a teacher!','أنت معلم!')}</h1>
        <p className="text-zinc-600 mt-3 max-w-md mx-auto">
          {tr('Head to the creator dashboard to publish your first book.','انتقل إلى لوحة المنشئ لنشر كتابك الأول.')}
        </p>
        <a href="https://realtime.erydu.com/admin/marketplace" className="mt-8 inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700">
          {tr('Open creator dashboard','افتح لوحة المنشئ')} <ArrowRight size={16} />
        </a>
      </div>
    );
  }

  if (mode === 'pending') return <PendingReview application={application} />;
  if (mode === 'rejected') return <Rejected application={application} />;
  if (mode === 'wizard') return <Wizard onDone={() => { setMode('pending'); getMyApplication().then(setApplication); }} />;

  return <Step1Intro onStart={start} />;
}
