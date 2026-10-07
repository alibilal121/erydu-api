#!/usr/bin/env python3
"""Second pass: translate the remaining English text in the marketplace app (edits ~/marketplace.erydu.com/src)."""
import os, re
SRC = os.path.expanduser('~/marketplace.erydu.com/src')
miss = []
done = 0

def q(s):
    return s.replace('\\', '\\\\').replace("'", "\\'")

def collapse(t):
    return ' '.join(t.split())

def text_nodes(rel, pairs):
    """Replace JSX text nodes whose whitespace-collapsed text equals the English string."""
    global done
    p = os.path.join(SRC, rel)
    s = open(p, encoding='utf-8').read()
    for en, ar in pairs:
        pat = re.compile(r'>([^<>{}]*)<', re.S)
        hit = [0]

        def sub(m):
            if collapse(m.group(1)) == en:
                hit[0] += 1
                return ">{tr('%s','%s')}<" % (q(en), q(ar))
            return m.group(0)
        s = pat.sub(sub, s)
        if not hit[0]:
            miss.append((rel, en[:60]))
        else:
            done += hit[0]
    open(p, 'w', encoding='utf-8').write(s)

def literals(rel, pairs):
    global done
    p = os.path.join(SRC, rel)
    s = open(p, encoding='utf-8').read()
    for old, new in pairs:
        if old not in s:
            miss.append((rel, old[:60])); continue
        done += s.count(old)
        s = s.replace(old, new)
    open(p, 'w', encoding='utf-8').write(s)

TR = lambda en, ar: "tr('%s','%s')" % (q(en), q(ar))

text_nodes('App.jsx', [('Page not found', 'الصفحة غير موجودة')])
text_nodes('components/BookCard.jsx', [('⭐ Featured', '⭐ مميّز')])
literals('components/BottomNav.jsx', [('aria-label="Mobile navigation"', 'aria-label={' + TR('Mobile navigation', 'التنقل في الجوال') + '}')])
literals('components/BundleCard.jsx', [("'Free'", TR('Free', 'مجاني'))])
text_nodes('components/Header.jsx', [('Categories', 'التصنيفات'), ('Bundles', 'الحزم'), ('Teach', 'علّم'), ('Sign in', 'تسجيل الدخول')])
text_nodes('components/PreviewModal.jsx', [
    ('Free preview', 'معاينة مجانية'),
    ('Buy to unlock all lessons and interactive exercises.', 'احصل على الكتاب لفتح كل الدروس والتمارين التفاعلية.')])
text_nodes('components/ReviewSection.jsx', [
    ('Title (optional)', 'العنوان (اختياري)'), ('Review (optional)', 'المراجعة (اختياري)'), ('Sort:', 'الترتيب:'),
    ('Loading reviews…', 'جارٍ تحميل المراجعات…'),
    ('No reviews yet. Be the first to share your thoughts!', 'لا توجد مراجعات بعد. كن أول من يشاركنا رأيه!'),
    ('✓ Verified', '✓ مشترٍ موثّق'), ('Delete', 'حذف')])
literals('components/ReviewSection.jsx', [("confirm('Delete your review?')", 'confirm(' + TR('Delete your review?', 'هل تريد حذف مراجعتك؟') + ')')])
text_nodes('pages/BookDetail.jsx', [('Loading…', 'جارٍ التحميل…'), ('Continue reading', 'تابع القراءة')])
literals('pages/BookDetail.jsx', [("'Added to your library.'", TR('Added to your library.', 'تمت الإضافة إلى مكتبتك.'))])
text_nodes('pages/BundleDetail.jsx', [('Loading…', 'جارٍ التحميل…'), ('View profile →', 'عرض الملف ←'),
                                     ('Owned — open in School tab', 'تملكه — افتحه في تبويب المدرسة')])
literals('pages/BundleDetail.jsx', [("'Bundle added to your library.'", TR('Bundle added to your library.', 'تمت إضافة الحزمة إلى مكتبتك.'))])
text_nodes('pages/Categories.jsx', [('Loading…', 'جارٍ التحميل…')])
text_nodes('pages/Home.jsx', [('See all', 'عرض الكل'), ('See all teachers', 'عرض كل المعلمين')])
text_nodes('pages/Library.jsx', [('Continue reading', 'تابع القراءة'), ('My library', 'مكتبتي'), ('Loading…', 'جارٍ التحميل…')])
literals('pages/Search.jsx', [("'Price ↑'", TR('Price ↑', 'السعر ↑')), ("'Price ↓'", TR('Price ↓', 'السعر ↓')), ("'Title A–Z'", TR('Title A–Z', 'العنوان أ–ي'))])
text_nodes('pages/Wishlist.jsx', [('Loading…', 'جارٍ التحميل…')])
text_nodes('pages/TeacherProfile.jsx', [('Loading…', 'جارٍ التحميل…'),
                                        ("This teacher hasn’t published any books yet.", 'لم ينشر هذا المعلم أي كتب بعد.')])
text_nodes('pages/Teach.jsx', [
    ('Share your knowledge.', 'شارك معرفتك.'), ('Earn from every sale.', 'اربح من كل عملية بيع.'),
    ('Become an Erydu teacher, publish books your students can buy, and keep 80% of every sale.',
     'كن معلمًا في إريدو، وانشر كتبًا يشتريها طلابك، واحتفظ بـ 80% من كل عملية بيع.'),
    ('Start your application', 'ابدأ طلبك'), ('Takes about 3 minutes', 'يستغرق نحو 3 دقائق'),
    ('Apply in 3 minutes. Our team reviews every application within 2–3 business days.',
     'قدّم طلبك في 3 دقائق. يراجع فريقنا كل طلب خلال 2–3 أيام عمل.'),
    ('Apply now', 'قدّم الآن'), ('Back', 'رجوع'), ('Bio (Arabic)', 'النبذة (بالعربية)'), ('Bio (English)', 'النبذة (بالإنجليزية)'),
    ('Subject expertise *', 'التخصص *'), ('Sample lesson link (optional)', 'رابط درس نموذجي (اختياري)'),
    ('You keep 80% of every sale. Payouts are processed monthly.', 'تحتفظ بـ 80% من كل عملية بيع. تُحوَّل الأرباح شهريًا.'),
    ('Payout method *', 'طريقة استلام الأرباح *'), ('— Select —', '— اختر —'), ('Payout details *', 'تفاصيل استلام الأرباح *'),
    ('Tax ID / National ID (optional)', 'الرقم الضريبي / الهوية الوطنية (اختياري)'), ('Continue', 'متابعة'), ('Submitting…', 'جارٍ الإرسال…'),
    ("Thanks! Our team will review your application within 2–3 business days. We'll email you as soon as there's news.",
     'شكرًا لك! سيراجع فريقنا طلبك خلال 2–3 أيام عمل، وسنراسلك عبر البريد فور وجود جديد.'),
    ('Our team reviewed your application. Please address the feedback below and re-apply.',
     'راجع فريقنا طلبك. يرجى معالجة الملاحظات أدناه ثم إعادة التقديم.')])
literals('pages/Teach.jsx', [
    ("'80% revenue'", TR('80% revenue', '80% من الإيرادات')),
    ("'You keep 80% of every sale. Payouts processed monthly.'", TR('You keep 80% of every sale. Payouts processed monthly.', 'تحتفظ بـ 80% من كل عملية بيع. تُحوَّل الأرباح شهريًا.'))])

# page title follows the language
p = os.path.join(SRC, 'contexts/LocaleContext.jsx')
s = open(p, encoding='utf-8').read()
if 'document.title' not in s:
    s = s.replace("    document.documentElement.dir = dirOf(locale);\n",
                  "    document.documentElement.dir = dirOf(locale);\n    document.title = locale === 'en' ? 'Erydu Marketplace' : 'سوق إريدو';\n", 1)
    open(p, 'w', encoding='utf-8').write(s)

# make sure every file that now calls tr() imports it
for dirpath, _, files in os.walk(SRC):
    for f in files:
        if not f.endswith('.jsx') or '.bak' in f or f == 'LocaleContext.jsx':
            continue
        p = os.path.join(dirpath, f)
        s = open(p, encoding='utf-8').read()
        used = [h for h in ['tr', 'lx', 'lxSub', 'ln'] if re.search(r'(?<![\w.$])%s\(' % h, s)]
        if not used:
            continue
        m = re.search(r"import \{([^}]*)\} from '(\.\./|\./)?(?:\.\./)*contexts/LocaleContext(?:\.jsx)?';", s)
        if m:
            have = [x.strip() for x in m.group(1).split(',') if x.strip()]
            new = have + [u for u in used if u not in have]
            s = s.replace(m.group(0), m.group(0).replace(m.group(1), ' ' + ', '.join(new) + ' '), 1)
        else:
            rel = os.path.relpath(os.path.join(SRC, 'contexts/LocaleContext'), dirpath)
            rel = rel if rel.startswith('.') else './' + rel
            ends = [x.end() for x in re.finditer(r"^import .*?;\s*$", s, re.M)]
            pos = ends[-1] if ends else 0
            s = s[:pos] + "\nimport { %s } from '%s';" % (', '.join(used), rel) + s[pos:]
        open(p, 'w', encoding='utf-8').write(s)

print('replaced:', done, 'missed:', len(miss))
for m in miss:
    print('  MISS', m)
