#!/usr/bin/env python3
"""Make the marketplace app fully bilingual (Arabic default) — edits ~/marketplace.erydu.com/src in place."""
import os, sys, re
SRC = os.path.expanduser('~/marketplace.erydu.com/src')
miss = []

def edit(rel, pairs, imp=True):
    p = os.path.join(SRC, rel)
    s = open(p, encoding='utf-8').read()
    for old, new in pairs:
        if old not in s:
            miss.append((rel, old[:70])); continue
        s = s.replace(old, new)
    if imp and "from '../contexts/LocaleContext'" not in s.split('export default')[0] or (imp and 'tr,' not in s and ' tr ' not in s.split('\n\n')[0]):
        pass
    open(p, 'w', encoding='utf-8').write(s)

def add_import(rel, names):
    p = os.path.join(SRC, rel)
    s = open(p, encoding='utf-8').read()
    line = "import { %s } from '../contexts/LocaleContext';\n" % ', '.join(names)
    if line in s:
        return
    # after the last top-level import
    idx = [m.end() for m in re.finditer(r"^import .*?;\s*$", s, re.M)]
    pos = idx[-1] if idx else 0
    s = s[:pos] + '\n' + line.rstrip('\n') + s[pos:]
    open(p, 'w', encoding='utf-8').write(s)

T = lambda en, ar: "{tr('%s','%s')}" % (en.replace("'", "\\'"), ar)
S = lambda en, ar: "tr('%s','%s')" % (en.replace("'", "\\'"), ar)

# ── Header ──
edit('components/Header.jsx', [
    ('<span className="hidden sm:inline">Erydu Marketplace</span>', '<span className="hidden sm:inline">' + T('Erydu Marketplace', 'سوق إريدو') + '</span>'),
    ('placeholder="Search books…"', 'placeholder={' + S('Search books…', 'ابحث عن كتب…') + '}'),
    ('<span className="hidden sm:inline">Wishlist</span>', '<span className="hidden sm:inline">' + T('Wishlist', 'المفضلة') + '</span>'),
    ('<span className="hidden sm:inline">My library</span>', '<span className="hidden sm:inline">' + T('My library', 'مكتبتي') + '</span>'),
    ("title={locale === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}", "title={locale === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'} aria-label={locale === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}"),
    ('<span className="hidden sm:inline">Sign out</span>', '<span className="hidden sm:inline">' + T('Sign out', 'تسجيل الخروج') + '</span>'),
])
# ── BookCard ──
edit('components/BookCard.jsx', [
    ('text-[10px] font-semibold">Free</span>', 'text-[10px] font-semibold">' + T('Free', 'مجاني') + '</span>'),
    ("wishlisted ? 'Remove from wishlist' : 'Add to wishlist'", 'wishlisted ? ' + S('Remove from wishlist', 'إزالة من المفضلة') + ' : ' + S('Add to wishlist', 'إضافة إلى المفضلة')),
    ("{book.is_free ? 'Free' :", '{book.is_free ? ' + S('Free', 'مجاني') + ' :'),
    ('{book.title_ar}</div>', "{lx(book, 'title')}</div>"),
    ("{book.title_en && <div className=\"text-xs text-zinc-500 mt-0.5 line-clamp-1\">{book.title_en}</div>}",
     "{lxSub(book, 'title') && <div className=\"text-xs text-zinc-500 mt-0.5 line-clamp-1\">{lxSub(book, 'title')}</div>}"),
    ('[book.grade_name, book.subject_name].filter(Boolean)', "[ln(book, 'grade_name'), ln(book, 'subject_name')].filter(Boolean)"),
])
# ── ReviewSection ──
edit('components/ReviewSection.jsx', [
    ("label: 'Most recent'", 'label: ' + S('Most recent', 'الأحدث')), ("label: 'Most helpful'", 'label: ' + S('Most helpful', 'الأكثر فائدة')),
    ("label: 'Highest rating'", 'label: ' + S('Highest rating', 'الأعلى تقييمًا')), ("label: 'Lowest rating'", 'label: ' + S('Lowest rating', 'الأقل تقييمًا')),
    ("toast.success('Review saved')", 'toast.success(' + S('Review saved', 'تم حفظ التقييم') + ')'),
    ("toast.success('Deleted')", 'toast.success(' + S('Deleted', 'تم الحذف') + ')'),
    ("toast.error('Failed')", 'toast.error(' + S('Failed', 'فشلت العملية') + ')'),
    ("|| 'Failed'", '|| ' + S('Failed', 'فشلت العملية')),
    ('Ratings & reviews</h2>', T('Ratings & reviews', 'التقييمات والمراجعات') + '</h2>'),
    ("{bookRatingCount === 0 ? 'No ratings yet' : `Based on ${bookRatingCount} rating${bookRatingCount === 1 ? '' : 's'}`}",
     "{bookRatingCount === 0 ? " + S('No ratings yet', 'لا توجد تقييمات بعد') + " : tr(`Based on ${bookRatingCount} rating${bookRatingCount === 1 ? '' : 's'}`, `بناءً على ${bookRatingCount} تقييم`)}"),
    ("{myReviewId ? 'Edit your review' : 'Write a review'}", '{myReviewId ? ' + S('Edit your review', 'عدّل مراجعتك') + ' : ' + S('Write a review', 'اكتب مراجعة') + '}'),
    ('Sign in and purchase to leave a review.', T('Sign in and purchase to leave a review.', 'سجّل الدخول واشترِ الكتاب لتكتب مراجعة.')),
    ('Only verified purchasers can leave a review.', T('Only verified purchasers can leave a review.', 'يمكن للمشترين فقط كتابة مراجعة.')),
    ('>Your rating</div>', '>' + T('Your rating', 'تقييمك') + '</div>'),
    ('placeholder="Sum up your experience"', 'placeholder={' + S('Sum up your experience', 'لخّص تجربتك') + '}'),
    ('placeholder="What did you like or dislike?"', 'placeholder={' + S('What did you like or dislike?', 'ما الذي أعجبك أو لم يعجبك؟') + '}'),
    ('text-sm">Cancel</button>', 'text-sm">' + T('Cancel', 'إلغاء') + '</button>'),
    ("{busy ? 'Saving…' : 'Save review'}", '{busy ? ' + S('Saving…', 'جارٍ الحفظ…') + ' : ' + S('Save review', 'حفظ المراجعة') + '}'),
])
# ── BlockPreview / PreviewModal / Stars ──
edit('components/BlockPreview.jsx', [
    ('No content preview available.</div>', T('No content preview available.', 'لا توجد معاينة متاحة.') + '</div>'),
    ('mb-1">True / False</div>', 'mb-1">' + T('True / False', 'صح / خطأ') + '</div>'),
    ('✓ True</span>', '✓ ' + T('True', 'صح') + '</span>'), ('✗ False</span>', '✗ ' + T('False', 'خطأ') + '</span>'),
    ('mb-1">Multiple choice</div>', 'mb-1">' + T('Multiple choice', 'اختيار من متعدد') + '</div>'),
])
edit('components/PreviewModal.jsx', [
    ('aria-label="Close"', 'aria-label={' + S('Close', 'إغلاق') + '}'),
    ('No preview available for this book.</div>', T('No preview available for this book.', 'لا توجد معاينة لهذا الكتاب.') + '</div>'),
    ('Get full access', T('Get full access', 'احصل على الوصول الكامل')),
    ('{preview.unit.title_ar || preview.unit.title_en}', "{lx(preview.unit, 'title')}"),
    ('{preview.lesson.title_ar || preview.lesson.title_en}', "{lx(preview.lesson, 'title')}"),
])
edit('components/Stars.jsx', [('italic">No ratings</span>', 'italic">' + T('No ratings', 'لا تقييمات') + '</span>')])
# ── Bundles ──
edit('pages/Bundles.jsx', [
    ('tracking-tight">Bundles</h1>', 'tracking-tight">' + T('Bundles', 'الحزم') + '</h1>'),
    ('Get multiple books from one teacher at a discount.', T('Get multiple books from one teacher at a discount.', 'احصل على عدة كتب من معلم واحد بسعر مخفّض.')),
    ('>No bundles yet</div>', '>' + T('No bundles yet', 'لا توجد حزم بعد') + '</div>'),
    ("Teachers haven't created any bundles yet.", T("Teachers haven't created any bundles yet.", 'لم ينشئ المعلمون أي حزم بعد.')),
])
edit('components/BundleCard.jsx', [
    ('{bundle.title_ar}</div>', "{lx(bundle, 'title')}</div>"),
    ("{bundle.title_en && <div className=\"text-xs text-zinc-500 mt-0.5 line-clamp-1\">{bundle.title_en}</div>}",
     "{lxSub(bundle, 'title') && <div className=\"text-xs text-zinc-500 mt-0.5 line-clamp-1\">{lxSub(bundle, 'title')}</div>}"),
])
edit('pages/Categories.jsx', [
    ('>No categories yet</div>', '>' + T('No categories yet', 'لا توجد تصنيفات بعد') + '</div>'),
    ('Books will appear here as they are published.', T('Books will appear here as they are published.', 'ستظهر الكتب هنا عند نشرها.')),
    ('mb-2">Browse by grade</h1>', 'mb-2">' + T('Browse by grade', 'تصفّح حسب الصف') + '</h1>'),
    ('Pick a grade to see available subjects.', T('Pick a grade to see available subjects.', 'اختر صفًا لعرض المواد المتاحة.')),
    ('{g.name_ar || g.name_en}</h2>', "{lx(g, 'name')}</h2>"),
    ("{(s.name_en || s.name_ar || '?')[0]}", "{(lx(s, 'name') || '?')[0]}"),
    ('{s.name_ar || s.name_en}</div>', "{lx(s, 'name')}</div>"),
])
edit('pages/BundleDetail.jsx', [
    ('<ArrowLeft size={14} /> All bundles', '<ArrowLeft size={14} /> ' + T('All bundles', 'كل الحزم')),
    ('>Bundle not found</div>', '>' + T('Bundle not found', 'الحزمة غير موجودة') + '</div>'),
    ('>Bundle creator</div>', '>' + T('Bundle creator', 'منشئ الحزمة') + '</div>'),
    ("{price === 0 ? 'Free' :", '{price === 0 ? ' + S('Free', 'مجاني') + ' :'),
    ("{buying ? 'Processing…' : (price === 0 ? <>Get for free</> : <><ShoppingCart size={16} /> Buy bundle</>)}",
     '{buying ? ' + S('Processing…', 'جارٍ المعالجة…') + ' : (price === 0 ? <>' + T('Get for free', 'احصل عليه مجانًا') + '</> : <><ShoppingCart size={16} /> ' + T('Buy bundle', 'اشترِ الحزمة') + '</>)}'),
    ('mb-3 text-lg">About this bundle</h2>', 'mb-3 text-lg">' + T('About this bundle', 'عن هذه الحزمة') + '</h2>'),
    ("{Number(b.price) === 0 ? 'Free' :", '{Number(b.price) === 0 ? ' + S('Free', 'مجاني') + ' :'),
    ('{bundle.title_ar}</h1>', "{lx(bundle, 'title')}</h1>"),
    ("{bundle.title_en && <div className=\"text-zinc-500 mt-1.5 text-lg\">{bundle.title_en}</div>}",
     "{lxSub(bundle, 'title') && <div className=\"text-zinc-500 mt-1.5 text-lg\">{lxSub(bundle, 'title')}</div>}"),
    ('{b.title_ar}</div>', "{lx(b, 'title')}</div>"),
    ("{b.title_en && <div className=\"text-xs text-zinc-500 truncate\">{b.title_en}</div>}",
     "{lxSub(b, 'title') && <div className=\"text-xs text-zinc-500 truncate\">{lxSub(b, 'title')}</div>}"),
    ('{bundle.description_ar && (', "{(bundle.description_ar || bundle.description_en) && ("),
    ('{bundle.description_ar}</div>', "{lx(bundle, 'description')}</div>"),
])
# ── Book detail ──
edit('pages/BookDetail.jsx', [
    ('<ArrowLeft size={14} /> Back</Link>', '<ArrowLeft size={14} /> ' + T('Back', 'رجوع') + '</Link>'),
    ('>Book not found</div>', '>' + T('Book not found', 'الكتاب غير موجود') + '</div>'),
    ("{book.is_free ? 'Free' :", '{book.is_free ? ' + S('Free', 'مجاني') + ' :'),
    ("(book.is_free ? 'Get free' :", '(book.is_free ? ' + S('Get free', 'احصل عليه مجانًا') + ' :'),
    ('{book.title_ar}</h1>', "{lx(book, 'title')}</h1>"),
    ("{book.title_en && <div className=\"text-zinc-500 mt-1.5 text-lg\">{book.title_en}</div>}",
     "{lxSub(book, 'title') && <div className=\"text-zinc-500 mt-1.5 text-lg\">{lxSub(book, 'title')}</div>}"),
    ("{book.grade_name ? ' · ' + book.grade_name : ''}{book.subject_name ? ' · ' + book.subject_name : ''}",
     "{ln(book, 'grade_name') ? ' · ' + ln(book, 'grade_name') : ''}{ln(book, 'subject_name') ? ' · ' + ln(book, 'subject_name') : ''}"),
    ('{book.description_ar || book.description_en || <span', "{lx(book, 'description') || <span"),
    ('{u.rank_order}. {u.title_ar}', "{u.rank_order}. {lx(u, 'title')}"),
    ('{l.title_ar}</span>', "{lx(l, 'title')}</span>"),
    ('bookTitle={book.title_ar || book.title_en}', "bookTitle={lx(book, 'title')}"),
])
# ── Home / Search / Library / Login / Teachers / Wishlist / TeacherProfile ──
edit('pages/Home.jsx', [
    ('{g.name_ar || g.name_en}', "{lx(g, 'name')}"),
])
edit('pages/Search.jsx', [
    ("label: 'Newest'", 'label: ' + S('Newest', 'الأحدث')), ("label: 'Popular'", 'label: ' + S('Popular', 'الأكثر شيوعًا')),
    ('text-sm">Filters</h3>', 'text-sm">' + T('Filters', 'التصفية') + '</h3>'),
    ('<h3 className="font-semibold">Filters</h3>', '<h3 className="font-semibold">' + T('Filters', 'التصفية') + '</h3>'),
    ('text-sm font-medium">Clear</button>', 'text-sm font-medium">' + T('Clear', 'مسح') + '</button>'),
    ('(activeSubject.name_ar || activeSubject.name_en)', "lx(activeSubject, 'name')"),
    ('(activeGrade.name_ar || activeGrade.name_en)', "lx(activeGrade, 'name')"),
    ('{g.name_ar || g.name_en} ({g.book_count})', "{lx(g, 'name')} ({g.book_count})"),
    ('{s.name_ar || s.name_en} ({s.book_count})', "{lx(s, 'name')} ({s.book_count})"),
])
edit('pages/Library.jsx', [
    ('>Sign in</Link> to see your library.', '>' + T('Sign in', 'سجّل الدخول') + '</Link> ' + T('to see your library.', 'لعرض مكتبتك.')),
    ('{b.title_ar || b.title_en}', "{lx(b, 'title')}"),
])
edit('pages/Login.jsx', [
    ('<LogIn size={16} /> Sign in</>', '<LogIn size={16} /> ' + T('Sign in', 'تسجيل الدخول') + '</>'),
    ("|| 'Login failed'", '|| ' + S('Login failed', 'فشل تسجيل الدخول')),
])
edit('pages/Wishlist.jsx', [
    ('>Sign in</Link> to save books to your wishlist.', '>' + T('Sign in', 'سجّل الدخول') + '</Link> ' + T('to save books to your wishlist.', 'لحفظ الكتب في مفضلتك.')),
])
edit('pages/Teachers.jsx', [
    ('title="Verified teacher"', 'title={' + S('Verified teacher', 'معلم موثّق') + '}'),
    ('text-zinc-400">No ratings yet</span>', 'text-zinc-400">' + T('No ratings yet', 'لا توجد تقييمات بعد') + '</span>'),
])
edit('pages/TeacherProfile.jsx', [
    ("'This teacher hasn\\u2019t added a bio yet.'", S('This teacher hasn’t added a bio yet.', 'لم يضف هذا المعلم نبذة بعد.')),
    ('profile.bio_ar || profile.bio_en ||', "(tr('a','b') === 'b' ? (profile.bio_ar || profile.bio_en) : (profile.bio_en || profile.bio_ar)) ||"),
    ('See all teachers →', T('See all teachers →', 'عرض كل المعلمين →')),
])
# ── Teach ──
edit('pages/Teach.jsx', [
    ("title: 'Powerful studio', body: 'Author lessons with our built-in block editor — same tools our curriculum team uses.'",
     "title: tr('Powerful studio','استوديو قوي'), body: tr('Author lessons with our built-in block editor — same tools our curriculum team uses.','ألّف الدروس بمحرر الكتل المدمج — نفس الأدوات التي يستخدمها فريق المناهج.')"),
    ("title: 'Reach students', body: 'Your book appears in every student\\'s School tab across Iraq.'",
     "title: tr('Reach students','صل إلى الطلاب'), body: tr('Your book appears in every student\\'s School tab across Iraq.','يظهر كتابك في تبويب المدرسة لدى كل طالب في العراق.')"),
    ("title: 'Automatic analytics', body: 'See views, sales, ratings, and revenue in real time.'",
     "title: tr('Automatic analytics','تحليلات تلقائية'), body: tr('See views, sales, ratings, and revenue in real time.','شاهد المشاهدات والمبيعات والتقييمات والأرباح لحظة بلحظة.')"),
    ("title: 'Verified badge', body: 'Approved teachers get a verified profile that builds trust.'",
     "title: tr('Verified badge','شارة التوثيق'), body: tr('Approved teachers get a verified profile that builds trust.','يحصل المعلمون المعتمدون على ملف موثّق يبني الثقة.')"),
    ("title: 'You own it', body: 'Your content stays yours. Edit or unpublish any time.'",
     "title: tr('You own it','أنت تملكه'), body: tr('Your content stays yours. Edit or unpublish any time.','يبقى محتواك ملكك. عدّله أو ألغِ نشره في أي وقت.')"),
    ("label: 'Bank transfer'", 'label: ' + S('Bank transfer', 'تحويل مصرفي')), ("label: 'Other'", 'label: ' + S('Other', 'أخرى')),
    ('mb-10">Why teachers choose Erydu</h2>', 'mb-10">' + T('Why teachers choose Erydu', 'لماذا يختار المعلمون إريدو') + '</h2>'),
    ('>Ready to publish your first book?</h2>', '>' + T('Ready to publish your first book?', 'هل أنت مستعد لنشر كتابك الأول؟') + '</h2>'),
    ('mb-6">Teacher application</h1>', 'mb-6">' + T('Teacher application', 'طلب التسجيل كمعلم') + '</h1>'),
    ('mb-1">Tell us about yourself</h2>', 'mb-1">' + T('Tell us about yourself', 'حدّثنا عن نفسك') + '</h2>'),
    ('This bio appears on every book you publish.', T('This bio appears on every book you publish.', 'تظهر هذه النبذة على كل كتاب تنشره.')),
    ('placeholder="Write a short bio…"', 'placeholder={' + S('Write a short bio…', 'اكتب نبذة قصيرة…') + '}'),
    ('mb-1">Your expertise</h2>', 'mb-1">' + T('Your expertise', 'خبرتك') + '</h2>'),
    ('Helps students find your books and sets expectations.', T('Helps students find your books and sets expectations.', 'تساعد الطلاب على إيجاد كتبك وتحدد توقعاتهم.')),
    ('placeholder="e.g. Mathematics, Physics, English Grammar"', 'placeholder={' + S('e.g. Mathematics, Physics, English Grammar', 'مثال: الرياضيات، الفيزياء، قواعد الإنجليزية') + '}'),
    ('mb-1.5">Grade levels you teach</label>', 'mb-1.5">' + T('Grade levels you teach', 'المراحل التي تدرّسها') + '</label>'),
    ('placeholder="e.g. Grade 7–12, University"', 'placeholder={' + S('e.g. Grade 7–12, University', 'مثال: الصفوف 7–12، الجامعة') + '}'),
    ('placeholder="https://drive.google.com/… or a sample PDF link"', 'placeholder={' + S('https://drive.google.com/… or a sample PDF link', 'https://drive.google.com/… أو رابط PDF نموذجي') + '}'),
    ("If you've published lessons before, share a sample so we can fast-track your review.", T("If you've published lessons before, share a sample so we can fast-track your review.", 'إذا نشرت دروسًا سابقًا فشارك عينة لنسرّع مراجعتك.')),
    ('mb-1">How should we pay you?</h2>', 'mb-1">' + T('How should we pay you?', 'كيف نحوّل لك أرباحك؟') + '</h2>'),
    ('placeholder="Account number, phone, or email — depends on your method"', 'placeholder={' + S('Account number, phone, or email — depends on your method', 'رقم الحساب أو الهاتف أو البريد — حسب الطريقة') + '}'),
    ("return setErr('Add a short bio in Arabic or English')", 'return setErr(' + S('Add a short bio in Arabic or English', 'أضف نبذة قصيرة بالعربية أو الإنجليزية') + ')'),
    ("return setErr('Tell us your subject expertise')", 'return setErr(' + S('Tell us your subject expertise', 'أخبرنا بتخصصك') + ')'),
    ("return setErr('Pick a payout method')", 'return setErr(' + S('Pick a payout method', 'اختر طريقة استلام الأرباح') + ')'),
    ("return setErr('Add your payout details')", 'return setErr(' + S('Add your payout details', 'أضف تفاصيل استلام الأرباح') + ')'),
    ("|| 'Failed to submit'", '|| ' + S('Failed to submit', 'تعذر إرسال الطلب')),
    ('Submitting…</> : \'Submit application\'', 'Submitting…</> : ' + S('Submit application', 'إرسال الطلب')),
    ('Application received</h1>', T('Application received', 'تم استلام طلبك') + '</h1>'),
    ('Browse the marketplace →', T('Browse the marketplace →', 'تصفّح السوق →')),
    ('>We need a bit more from you</h1>', '>' + T('We need a bit more from you', 'نحتاج منك المزيد') + '</h1>'),
    ('Update and re-apply', T('Update and re-apply', 'حدّث طلبك وأعد التقديم')),
    ('<strong>Feedback:</strong>', '<strong>' + T('Feedback:', 'الملاحظات:') + '</strong>'),
    ("tracking-tight\">You're a teacher!</h1>", 'tracking-tight">' + T("You're a teacher!", 'أنت معلم!') + '</h1>'),
    ('Head to the creator dashboard to publish your first book.', T('Head to the creator dashboard to publish your first book.', 'انتقل إلى لوحة المنشئ لنشر كتابك الأول.')),
    ('Open creator dashboard <ArrowRight', T('Open creator dashboard', 'افتح لوحة المنشئ') + ' <ArrowRight'),
    ('text-zinc-400">Loading…</div>', 'text-zinc-400">' + T('Loading…', 'جارٍ التحميل…') + '</div>'),
])

HELP = ['tr', 'lx', 'lxSub', 'ln']
for dirpath, _, files in os.walk(SRC):
    for f in files:
        if not f.endswith('.jsx') or '.bak' in f:
            continue
        p = os.path.join(dirpath, f)
        s = open(p, encoding='utf-8').read()
        used = [h for h in HELP if re.search(r'(?<![\w.])%s\(' % h, s)]
        if not used:
            continue
        rel = os.path.relpath(os.path.join(SRC, 'contexts/LocaleContext'), dirpath)
        if not rel.startswith('.'):
            rel = './' + rel
        m = re.search(r"import \{([^}]*)\} from '%s(\.jsx)?';" % re.escape(rel), s)
        if m:
            have = [x.strip() for x in m.group(1).split(',') if x.strip()]
            new = have + [u for u in used if u not in have]
            s = s.replace(m.group(0), "import { %s } from '%s';" % (', '.join(new), rel), 1)
            open(p, 'w', encoding='utf-8').write(s)
        else:
            add_import(os.path.relpath(p, SRC), used)

print('MISSED:', len(miss))
for m in miss:
    print(' ', m)
