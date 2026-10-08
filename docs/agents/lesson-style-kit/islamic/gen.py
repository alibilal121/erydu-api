# -*- coding: utf-8 -*-
import sys, os, json
sys.path.insert(0, os.environ.get('KIT_CORE') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'core'))
import core as C
OUT = sys.argv[1] if len(sys.argv) > 1 else '.'
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = json.load(open(os.path.join(HERE, 'sources.json'), encoding='utf-8'))   # Quran/hadith text is read ONLY from here
AYAH, HAD = SRC['ayah'], SRC['hadith']
QFONT = '"Amiri Quran","Amiri","Scheherazade New","Noto Naskh Arabic","IBM Plex Sans Arabic","Traditional Arabic","Segoe UI",Tahoma,serif'

THEME = C.theme(size='1.08rem', lh='2.15', ink='#14332B', muted='#4D6B5F', paper='#FFFBEB', line='#E7DDB5', a='#047857', ad='#065F46', a2='#34D399', a3='#059669',
                b='#CA8A04', bd='#854D0E', b2='#FACC15', b3='#FEF08A', dk='#022C22', s1='#064E3B', s2='#022C22', s3='#01160F', onb='#3b2100', soft='#D1FAE5', tag='#FDE68A',
                hero='linear-gradient(140deg,#022C22 0%,#047857 60%,#CA8A04 140%)')
PAT = ('background-image:linear-gradient(45deg,rgba(250,204,21,.06) 25%,transparent 25%,transparent 75%,rgba(250,204,21,.06) 75%),'
       'linear-gradient(45deg,rgba(250,204,21,.06) 25%,transparent 25%,transparent 75%,rgba(250,204,21,.06) 75%);background-size:6em 6em;background-position:0 0,3em 3em')

ART = r'''
@S .ha{width:9rem;height:9rem;margin:0 auto .5rem;position:relative}
@S .ha i{position:absolute;left:1.5rem;top:1.5rem;width:6rem;height:6rem;border:.22rem solid #FACC15;box-shadow:0 0 1.2rem rgba(250,204,21,.5)}
@S .ha i:nth-child(2){transform:rotate(45deg);animation:ph-spin 14s linear infinite}
@S .ha i:nth-child(1){animation:ph-spin 14s linear infinite reverse}
@keyframes ph-spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
@S .bs::after{content:"";position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;PATTERN}
@S .vc,@S .hc{left:6em;top:4em;width:48em;height:22em;border-radius:1.6em;border:.25em solid #FACC15;background:rgba(255,255,255,.07);text-align:center;padding-top:2em;z-index:1}
@S .vc b,@S .hc b{display:block;font-family:QFONT;font-size:3em;line-height:1.95;color:#fff;font-weight:400;padding:0 1.2em}
@S .vc i,@S .hc i{display:block;font-style:normal;font-size:1.9em;color:#FDE68A;margin-top:.6em}
@S .kw{left:38em;top:26.6em;padding:.3em 1.6em;border-radius:1.2em;background:#FACC15;z-index:2}
@S .kw b{font-family:QFONT;font-size:3em;color:#3b2100;font-weight:700}
@S .mn{left:4em;top:27.4em;z-index:2}
@S .tr{left:28em;top:15em;width:4em;height:15em;border-radius:1em;background:linear-gradient(90deg,#78350F,#A16207)}
@S .cr{left:14em;top:1.5em;width:32em;height:20em;border-radius:50%;background:radial-gradient(circle at 40% 35%,#34D399,#047857 70%);box-shadow:0 0 2.4em rgba(52,211,153,.4)}
@S .fr{width:3.6em;height:3.6em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FEF08A,#CA8A04);box-shadow:0 0 1.2em rgba(250,204,21,.9);z-index:2}
@S .fr1{left:21em;top:8em}@S .fr2{left:38em;top:7em}@S .fr3{left:29.5em;top:13em}
@S .tg.f1{left:12em;top:11em}@S .tg.f2{left:42em;top:10em}@S .tg.f3{left:35em;top:24em}
@S .ic{width:14em;height:14em;top:5em;border-radius:1.4em;border:.2em solid rgba(250,204,21,.7);background:rgba(255,255,255,.07);z-index:1}
@S .ic1{left:5em}@S .ic2{left:23em}@S .ic3{left:41em}
@S .ic::before,@S .ic::after{content:"";position:absolute}
@S .ic1::before{left:3em;top:3em;width:8em;height:5.5em;border-radius:1em;background:#FACC15}
@S .ic1::after{left:4.5em;top:8.4em;border:1em solid transparent;border-top:1.3em solid #FACC15;border-bottom:0}
@S .ic2::before{left:3.5em;top:5.8em;width:2.2em;height:5em;background:#34D399;transform:rotate(-40deg);border-radius:.4em}
@S .ic2::after{left:6.2em;top:3.4em;width:2.2em;height:8.6em;background:#34D399;transform:rotate(38deg);border-radius:.4em}
@S .ic3::before{left:3em;top:3em;width:8em;height:8em;border-radius:50%;border:.7em solid #FACC15;box-sizing:border-box}
@S .ic3::after{left:5.5em;top:5.5em;width:3em;height:3em;border-radius:50%;background:#34D399}
@S .icl{top:20.5em;z-index:2}@S .icl1{left:5em}@S .icl2{left:23em}@S .icl3{left:41em}
@S .sum{left:8em;top:4em;width:44em;height:26em;border-radius:1.4em;background:rgba(254,240,138,.08);border:.25em solid #FACC15;padding-top:1.2em;text-align:center;z-index:1}
@S .sum b{display:block;font-size:2.5em;line-height:1.8;color:#fff}
@S .sum .g{color:#FEF08A;font-size:3.2em}
@S .lab .bs{order:-1}
@S .vcard{margin:1rem 0;padding:1.1rem 1rem;text-align:center;border-radius:1.2rem;border:.18rem solid var(--amber);background:linear-gradient(135deg,#ECFDF5,#FEF9C3)}
@S .vcard .vtxt{font-family:QFONT;font-size:1.55rem;line-height:2.3;color:#064E3B;margin:0}
@S .vcard .vref{margin:.3rem 0 0;font-size:.95rem;color:#854D0E;font-weight:700}
@S .vcard .vtag{display:inline-block;font-size:.78rem;font-weight:700;color:#fff;background:#B45309;border-radius:999px;padding:0 .8rem;margin-bottom:.4rem}
@S .vw{display:inline-block;padding:0 .35em;border-radius:.4em;transition:background .3s,box-shadow .3s}
@S .fv{left:6em;top:6em;width:48em;height:18em;text-align:center;z-index:1}
@S .fv b{display:block;font-family:QFONT;font-size:3em;line-height:2;color:#fff;font-weight:400}
@S .fv .vw{padding:0 .3em}
@S .ftr .tr{left:28em}
'''.replace('QFONT', QFONT).replace('PATTERN', PAT)
def lab_css():
    o = []
    for k, w in enumerate(['w1', 'w2', 'w3', 'w4'], 1):
        o.append('@S .lv .%s[open] ~ .bs .%s{background:rgba(250,204,21,.45);box-shadow:0 0 1em rgba(250,204,21,.8)}' % (w, w))
    for k in (1, 2, 3):
        o.append('@S .lf .k%d[open] ~ .bs .fr%d{transform:scale(1.5);box-shadow:0 0 2.4em rgba(250,204,21,1)}' % (k, k))
        o.append('@S .lf .k%d[open] ~ .bs .f%d{opacity:1}' % (k, k))
        o.append('@S .lt .k%d[open] ~ .bs .ic%d{box-shadow:0 0 2em rgba(250,204,21,.9);transform:scale(1.06)}' % (k, k))
        o.append('@S .lt .k%d[open] ~ .bs .icl%d{opacity:1}' % (k, k))
    o.append('@S .lab .fr,@S .lab .ic{transition:transform .4s,box-shadow .4s}')
    o.append('@S .lab .tg.f1,@S .lab .tg.f2,@S .lab .tg.f3,@S .lab .icl{opacity:.35;transition:opacity .4s}')
    return '\n'.join(o)
ART += lab_css()
ART = ART.replace('@@TAG@@', THEME['tag'])

M = C.Movie(); H = C.H; FW = 'transform:scale(.88);'
M.aw('.vc', 'i-vc', 1, 5, 30, 33, FW, 'transform:none;')
M.aw('.kw', 'i-kw', 18, 21, 30, 33, 'transform:translateY(2em);', 'transform:none;'); M.aw('.mn', 'i-mn', 21, 24, 30, 33, 'transform:translateY(2em);', 'transform:none;')
M.raw('.tr', 'i-tr', [(0, H), (33, H), (34, 'opacity:1;transform:scaleY(.05)'), (40, 'opacity:1;transform:none'), (50, 'opacity:1;transform:none'), (52, H), (100, H)], 'transform-origin:50% 100%;')
M.aw('.cr', 'i-cr', 38, 44, 50, 52, 'transform:scale(.2);', 'transform:none;')
M.aw('.fr1', 'i-fr1', 44, 46, 50, 52, 'transform:scale(.2);', 'transform:none;'); M.aw('.fr2', 'i-fr2', 46, 48, 50, 52, 'transform:scale(.2);', 'transform:none;'); M.aw('.fr3', 'i-fr3', 48, 50, 50, 52, 'transform:scale(.2);', 'transform:none;')
M.aw('.tg.f1', 'i-f1', 45, 47, 50, 52, 'transform:translateY(1em);', 'transform:none;'); M.aw('.tg.f2', 'i-f2', 47, 49, 50, 52, 'transform:translateY(1em);', 'transform:none;'); M.aw('.tg.f3', 'i-f3', 49, 50, 50, 52, 'transform:translateY(1em);', 'transform:none;')
M.aw('.hc', 'i-hc', 53, 57, 64, 66, FW, 'transform:none;')
for n, (a, b) in enumerate([(67, 70), (70, 73), (73, 76)], 1):
    M.aw('.ic%d' % n, 'i-ic%d' % n, a, b, 82, 84, 'transform:scale(.8);', 'transform:none;')
    M.aw('.icl%d' % n, 'i-icl%d' % n, a + 1, b + 1, 82, 84, 'transform:translateY(1em);', 'transform:none;')
M.aw('.sum', 'i-sum', 85, 89, 97, 99, FW, 'transform:none;')
MOVIE = M.finish('background:#CA8A04;color:#3b2100', 'background:rgba(255,255,255,.14);color:rgba(255,255,255,.78)')
ART += '@S .bc .kw,@S .bc .mn,@S .bc .tr,@S .bc .cr,@S .bc .fr,@S .bc .tg,@S .bc .hc,@S .bc .ic,@S .bc .icl,@S .bc .vc{opacity:0}\n@S .bc .sum{opacity:1}\n'

def stage():
    h = '<div class="bs" role="img" aria-label="رسم متحرك يشرح الصدق: آية وحديث وثمار وأنواع">'
    h += '<div class="vc"><b>%s</b><i>%s</i></div>' % (AYAH['text'], AYAH['ref'])
    h += '<div class="kw"><b>الصَّادِقِينَ</b></div><div class="tg mn"><b>أهل الصدق في القول والعمل</b></div>'
    h += '<i class="tr"></i><i class="cr"></i><i class="fr fr1"></i><i class="fr fr2"></i><i class="fr fr3"></i><div class="tg f1"><b>البر</b></div><div class="tg f2"><b>الجنة</b></div><div class="tg f3"><b>ثقة الناس</b></div>'
    h += '<div class="hc"><b>%s</b><i>%s</i></div>' % (HAD['text'], HAD['ref'])
    h += ''.join('<i class="ic ic%d"></i>' % n for n in (1, 2, 3)) + ''.join('<div class="tg icl icl%d"><b>%s</b></div>' % (n, t) for n, t in ((1, 'صدق القول'), (2, 'صدق العمل'), (3, 'صدق النية')))
    h += '<div class="sum"><b class="g">الصدق منجاة</b><b>صدق القول</b><b>صدق العمل</b><b>صدق النية</b></div></div>'
    return h

def verse_lab():
    words = AYAH['text'].split(' ')   # words wrapped for highlighting
    key = {'اتَّقُوا': 'w1', 'اللَّهَ': 'w2', 'وَكُونُوا': 'w3', 'الصَّادِقِينَ': 'w4'}
    verse = ' '.join('<span class="vw %s">%s</span>' % (key[w], w) if w in key else w for w in words)
    assert verse.count('class="vw ') == 4, 'verse key words not found in the sources text: check diacritics'
    rows = C.rows([('w1', 'اتَّقُوا', 'اجعلوا بينكم وبين عذاب الله وقاية بطاعته.'), ('w2', 'اللَّهَ', 'لفظ الجلالة، وهو المعبود وحده.'),
                   ('w3', 'وَكُونُوا', 'فعل أمر يدعو إلى الصحبة والاقتداء.'), ('w4', 'الصَّادِقِينَ', 'الذين يصدقون في أقوالهم وأفعالهم.')])
    fig = '<div class="bs" role="img" aria-label="الآية الكريمة مع كلماتها الأربع المضيئة"><div class="fv"><b>%s</b></div></div>' % verse
    return C.lab('تأمّل كلمات الآية', rows, fig, 'اضغط على كل كلمة لتقرأ معناها وتراها تضيء في الآية.', 'lv')
def fruit_lab():
    rows = C.rows([('k1', 'البر', 'البر اسم جامع لكل خير، والصدق طريق إليه.'), ('k2', 'الجنة', 'والبر يهدي إلى الجنة، فهذه نهاية الطريق الطيب.'), ('k3', 'ثقة الناس', 'من ثمرات الصدق أن يثق الناس بالصادق ويطمئنوا إلى كلامه.')])
    fig = '<div class="bs" role="img" aria-label="شجرة الصدق وثمارها"><i class="tr"></i><i class="cr"></i><i class="fr fr1"></i><i class="fr fr2"></i><i class="fr fr3"></i><div class="tg f1"><b>البر</b></div><div class="tg f2"><b>الجنة</b></div><div class="tg f3"><b>ثقة الناس</b></div></div>'
    return C.lab('اقطف ثمار الصدق', rows, fig, 'افتح كل ثمرة لتراها تضيء على الشجرة.', 'lf')
def kinds_lab():
    rows = C.rows([('k1', 'صدق القول', 'أن أخبر بما رأيت وسمعت كما هو، دون زيادة ولا نقصان.'), ('k2', 'صدق العمل', 'أن يوافق عملي قولي، فأفعل ما وعدت به.'), ('k3', 'صدق النية', 'أن أريد بعملي وجه الله تعالى.')])
    fig = '<div class="bs" role="img" aria-label="ثلاثة أنواع للصدق"><i class="ic ic1"></i><i class="ic ic2"></i><i class="ic ic3"></i><div class="tg icl icl1"><b>صدق القول</b></div><div class="tg icl icl2"><b>صدق العمل</b></div><div class="tg icl icl3"><b>صدق النية</b></div></div>'
    return C.lab('أنواع الصدق', rows, fig, 'افتح كل نوع لترى رمزه يضيء.', 'lt')

def blocks():
    B = C.Blocks()
    B.P('p_intro', 'كلنا نحب أن نثق بمن حولنا، ولا نثق إلا بمن عُرف بالصدق. في هذا الدرس نتأمل آية كريمة وحديثًا شريفًا يبيّنان فضل الصدق وثماره. شاهد القصة أولًا، ثم جرّب بنفسك.')
    B.P('p_ayah', 'قال الله تعالى: ﴿%s﴾ (%s).' % (AYAH['text'], AYAH['ref']))
    B.CO('c_def', 'info', 'الصدق: مطابقة القول للواقع، وهو من أشرف الأخلاق.')
    B.P('p_meaning', 'تأمر الآية الكريمة المؤمنين بتقوى الله، ثم تدعوهم إلى صحبة الصادقين والاقتداء بهم، لأن الصحبة الطيبة تعين على الخير.')
    B.P('p_hadith', 'وقال النبي صلى الله عليه وسلم: «%s» (%s).' % (HAD['text'], HAD['ref']))
    B.CO('c_tip', 'tip', 'للتذكّر: الصدق يقود إلى البر، والبر يقود إلى الجنة.')
    B.P('p_fruits', 'من ثمرات الصدق: أنه يهدي إلى البر، وأن البر يهدي إلى الجنة، وأن الناس يثقون بالصادق ويطمئنون إلى كلامه.')
    B.P('p_kinds', 'للصدق أنواع: صدق القول بأن أخبر بالحقيقة كما هي، وصدق العمل بأن يوافق عملي قولي، وصدق النية بأن أريد بعملي وجه الله تعالى.')
    B.CO('c_trap', 'warning', 'لا تظن أن الصدق في القول وحده يكفي. الصادق حقًّا يصدق في قوله وعمله ونيته.')
    B.P('p_sum', '✓ الصدق مطابقة القول للواقع.\n✓ أمر الله تعالى بصحبة الصادقين والاقتداء بهم.\n✓ الصدق يهدي إلى البر، والبر يهدي إلى الجنة.\n✓ من ثمراته ثقة الناس.\n✓ أنواعه: صدق القول، وصدق العمل، وصدق النية.')
    B.G('g_fill', 'fillBlanks', title='أكمل التعريف', text='الصدق هو مطابقة *القول* للواقع، ومن أنواعه صدق القول وصدق *العمل* وصدق *النية*.', caseSensitive=False)
    B.G('g_cat', 'categorize', title='سلوك صادق أم لا؟', groups=[dict(name='سلوك صادق', items=['أعترف بخطئي', 'أوفي بوعدي', 'أنقل الخبر كما سمعته']), dict(name='سلوك غير صادق', items=['أنكر خطئي', 'أنقل الخبر بزيادة', 'أخلف وعدي'])])
    B.G('g_sort', 'sortOrder', title='رتّب الخطوات', instruction='ماذا أفعل إذا أخطأت؟ رتّب الخطوات', items=['أعترف بالخطأ', 'أعتذر', 'أصحح الخطأ', 'أعزم ألا أكرره'])
    B.G('g_drag', 'dragWords', title='أكمل الجملة', text='من ثمرات الصدق *ثقة* الناس، ومن أنواعه صدق *القول* وصدق *العمل*.', extraWords=['الخوف', 'الكذب'])
    B.G('g_flash', 'flashcards', title='مفاهيم الدرس', cards=[dict(front='الصدق', back='مطابقة القول للواقع'), dict(front='البر', back='اسم جامع لكل خير'), dict(front='الصِّدِّيق', back='كثير الصدق'),
                                                      dict(front='الكذب', back='قول خلاف الحقيقة'), dict(front='الاقتداء', back='اتباع القدوة الحسنة')])
    B.Q('q1', 'ما معنى الصدق؟', ['إخفاء الحقيقة', 'مطابقة القول للواقع', 'المبالغة في الكلام', 'السكوت دائمًا'], 1, 'الصدق أن يوافق كلامك الحقيقة.')
    B.Q('q2', 'إلى ماذا تدعونا الآية الكريمة في قوله تعالى: ﴿وَكُونُوا مَعَ الصَّادِقِينَ﴾؟', ['صحبة الصادقين والاقتداء بهم', 'الابتعاد عن الناس', 'الصمت', 'كثرة الجدال'], 0, 'الصحبة الطيبة تعين على الخير.')
    B.Q('q3', 'إلى ماذا يهدي الصدق كما في الحديث الشريف؟', ['إلى الفجور', 'إلى القلق', 'إلى البر', 'إلى الغفلة'], 2, 'الصدق يهدي إلى البر، والبر يهدي إلى الجنة.')
    B.Q('q4', 'أي مما يأتي من صدق العمل؟', ['أن أكتم الحقيقة', 'أن يوافق عملي قولي', 'أن أكثر الكلام', 'أن أنتظر مدح الناس'], 1, 'الوفاء بالوعد وموافقة العمل للقول من صدق العمل.')
    B.Q('q5', 'أي مما يأتي من ثمرات الصدق؟', ['فقدان الثقة', 'ثقة الناس', 'الخوف من الناس', 'العزلة'], 1, 'الناس يثقون بالصادق ويطمئنون إلى كلامه.')
    B.TF('tf1', 'الصدق يهدي إلى البر.', True)
    B.TF('tf2', 'الكذب طريق إلى البر.', False)
    B.TF('tf3', 'صدق النية من أنواع الصدق.', True)
    B.M('m1', 'طابق المفهوم بمعناه', [('الصدق', 'مطابقة القول للواقع'), ('البر', 'اسم جامع لكل خير'), ('الصِّدِّيق', 'كثير الصدق'), ('الكذب', 'قول خلاف الحقيقة')])
    B.M('m2', 'طابق النوع بمثاله', [('صدق القول', 'أن أخبر بما رأيت كما رأيت'), ('صدق العمل', 'أن أفعل ما وعدت به'), ('صدق النية', 'أن أريد بعملي وجه الله'), ('ثمرة الصدق', 'ثقة الناس')])
    B.G('g_type', 'typeAnswer', question='ما الكلمة التي يهدي إليها الصدق أولًا؟', answers=['البر', 'بر'], hint='هي اسم جامع لكل خير.', caseSensitive=False)
    B.G('g_balloon', 'balloonPop', title='فرقِع العبارات الصحيحة', prompt='اختر العبارات الصحيحة:', seconds=25, correct=['الصدق يكسب ثقة الناس', 'من صدق النية أن أريد بعملي وجه الله', 'الصادق يوافق عمله قوله'], wrong=['الكذب طريق النجاة', 'الصدق في القول وحده يكفي', 'يكفي أن أصدق مع بعض الناس'])
    B.G('g_speed', 'speedQuiz', title='مراجعة سريعة', seconds=45, lives=3, questions=[
        dict(q='الصدق هو مطابقة القول لـ:', options=['الظن', 'الواقع', 'الرغبة', 'الرأي'], answerIndex=1), dict(q='من أنواع الصدق:', options=['صدق النية', 'كثرة الكلام', 'إخفاء الخطأ', 'المجاملة'], answerIndex=0),
        dict(q='الصدق يهدي إلى:', options=['الغفلة', 'الجدال', 'البر', 'الخوف'], answerIndex=2), dict(q='الكذب هو:', options=['قول الحقيقة', 'قول خلاف الحقيقة', 'السكوت', 'الاعتذار'], answerIndex=1), dict(q='صحبة الصادقين تعين على:', options=['الخير', 'الكسل', 'الغفلة', 'النسيان'], answerIndex=0)])
    B.G('g_write', 'writing', prompt='اكتب موقفًا من حياتك اليومية يظهر فيه الصدق، واذكر ثمرته.', hint='اذكر ما حدث ثم ماذا كانت النتيجة.', sample='أخطأت في حل واجبي فسألني المعلم، فاعترفت بخطئي وصححته، فأثنى على صدقي وازدادت ثقته بي.')
    return B.b

def layout(nact):
    TB = '<span class="ph-tag book">من الكتاب</span>'
    hero = C.hero('الوحدة الثانية &middot; الأخلاق', 'الصدق', 'آية وحديث وثمار', '<div class="ha" aria-hidden="true"><i></i><i></i></div>', ['30 دقيقة', 'ص 31', '3 تجارب و%d نشاطًا' % nact])
    vid = C.video('فيديو تفاعلي: قصة الصدق', '50 ثانية', 'إيقاف أو تشغيل الفيديو', stage(),
                  ['آية كريمة تأمر بصحبة الصادقين.', 'الصادقون هم أهل الصدق في القول والعمل.', 'وللصدق ثمار طيبة: البر والجنة وثقة الناس.', 'وفي الحديث الشريف: الصدق يهدي إلى البر، والبر يهدي إلى الجنة.', 'وللصدق ثلاثة أنواع: صدق القول وصدق العمل وصدق النية.', 'الصدق منجاة، فلنكن من الصادقين.'],
                  ['الآية', 'الكلمة', 'الثمار', 'الحديث', 'الأنواع', 'الخلاصة'])
    pr = C.predict('توقّع أولًا ثم اكتشف', 'أخطأتَ في واجبك فسألك المعلم عنه. ما أفضل تصرّف؟ اختر توقعك:', [
        ('no', '1) أنكر الخطأ', 'ليس هذا هو الصدق. الإنكار يبعدنا عن البر ويضيّع ثقة الناس.'), ('ok', '2) أعترف بخطئي وأصححه', 'إجابة صحيحة! هذا صدق في القول والعمل، وهو يكسب ثقة الناس.'), ('no', '3) ألقي اللوم على غيري', 'ليس صحيحًا. تحميل الآخرين الخطأ مخالف للصدق.')])
    ayah_card = '<div class="vcard"><span class="vtag">آية كريمة</span><p class="vtxt">%s</p><p class="vref">%s</p></div>' % (AYAH['text'], AYAH['ref'])
    had_card = '<div class="vcard"><span class="vtag">حديث شريف</span><p class="vtxt">%s</p><p class="vref">%s</p></div>' % (HAD['text'], HAD['ref'])
    body = C.sec(1, 'آية كريمة', TB, ayah_card + C.slot('p_ayah') + C.slot('c_def') + verse_lab() + C.slot('p_meaning') + C.slot('g_fill'))
    body += C.sec(2, 'حديث شريف وثمار الصدق', TB, had_card + C.slot('p_hadith') + C.slot('c_tip') + C.slot('p_fruits') + fruit_lab() + C.slot('g_cat'))
    body += C.sec(3, 'أنواع الصدق', TB, C.slot('p_kinds') + pr + kinds_lab() + C.slot('c_trap') + C.slot('g_sort') + C.slot('g_drag'))
    body += C.sec(4, 'الخلاصة', '', C.slot('p_sum') + C.slot('g_flash'))
    return C.page('ar', hero, 'بنهاية هذا الدرس ستكون قادرًا على أن', ['تفهم معنى الآية الكريمة والحديث الشريف', 'تذكر ثمرات الصدق', 'تميّز أنواع الصدق وتطبقها'], vid, body, 'اختبر نفسك', 'الأسئلة تأتي هنا في النهاية، بعد أن شاهدت وجرّبت',
                  'أحسنت! أنهيت درس الصدق', 'الدرس التالي: الأمانة', ['q1', 'q2', 'q3', 'q4', 'q5', 'tf1', 'tf2', 'tf3', 'm1', 'm2', 'g_type', 'g_balloon', 'g_speed', 'g_write'])

b = blocks()
html = layout(C.nact_of(b))
css = C.css(THEME, ART, MOVIE)
C.write(OUT, 'islamic.json', html, css, b)
