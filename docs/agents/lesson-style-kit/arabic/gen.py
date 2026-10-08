# -*- coding: utf-8 -*-
import sys, os
sys.path.insert(0, os.environ.get('KIT_CORE') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'core'))
import core as C
OUT = sys.argv[1] if len(sys.argv) > 1 else '.'

THEME = C.theme(size='1.08rem', lh='2.15', ink='#3A1F10', muted='#6B5545', paper='#FFF8EC', line='#EAD9BE', a='#9F1239', ad='#7F0F2E', a2='#F59E0B', a3='#BE123C',
                b='#D97706', bd='#92400E', b2='#FBBF24', b3='#FDE68A', dk='#4C0519', s1='#5B1226', s2='#34101C', s3='#1F0911', onb='#3b2100', soft='#FDE8D0', tag='#FDE68A',
                hero='linear-gradient(140deg,#4C0519 0%,#9F1239 60%,#D97706 130%)')
ROLE = dict(v='#60A5FA', s='#FBBF24', o='#34D399', p='#CBD5E1')

ART = r'''
@S .ha{display:flex;gap:.5rem;justify-content:center;margin:0 0 .7rem}
@S .ha b{font-size:1.15rem;padding:.25rem .9rem;border-radius:.8rem;color:#3b2100;animation:ph-float 3s ease-in-out infinite}
@S .ha .h1{background:#60A5FA}@S .ha .h2{background:#FBBF24;animation-delay:-1s}@S .ha .h3{background:#34D399;animation-delay:-2s}
@keyframes ph-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-.3rem)}}
@S .sn{left:2.5em;top:9em;width:55em;height:13em;display:flex;direction:rtl;justify-content:center;gap:2em}
@S .wd{position:relative;width:17em;height:11em;border-radius:1.3em;border:.2em solid rgba(255,255,255,.4);background:rgba(255,255,255,.1);text-align:center;display:flex;flex-direction:column;justify-content:center}
@S .wd b{font-size:2.9em;line-height:1.5;color:#fff;font-weight:700;direction:rtl;position:relative}
@S .wd i{font-style:normal;font-size:1.7em;line-height:1.4;color:@@TAG@@;position:relative;direction:rtl}
@S .wd .cl{position:absolute;left:0;top:0;right:0;bottom:0;border-radius:1.1em;opacity:1}
@S .cv{background:rgba(96,165,250,.35);border:.2em solid #60A5FA}
@S .cs{background:rgba(251,191,36,.35);border:.2em solid #FBBF24}
@S .co{background:rgba(52,211,153,.32);border:.2em solid #34D399}
@S .wd.ghost{border-style:dashed}
@S .wd.ghost b{opacity:.7}
@S .ar{left:30.5em;top:6.4em;width:17em;height:.35em;background:#FBBF24;border-radius:.2em}
@S .ar::before{content:"";position:absolute;left:-.8em;top:-.6em;border:.8em solid transparent;border-right:1.1em solid #FBBF24;border-left:0}
@S .qb{left:36em;top:1em;padding:.4em 1.2em;border-radius:1.2em;background:rgba(255,255,255,.92);color:#4C0519}
@S .qb b{font-size:2.1em;color:#4C0519;line-height:1.5}
@S .ir{left:6em;top:24em;width:48em;padding:.5em 1em;border-radius:1em;background:rgba(5,24,26,.0);text-align:center}
@S .ir b{font-size:2.1em;color:#FDE68A;line-height:1.6}
@S .sum{left:8em;top:4em;width:44em;height:26em;border-radius:1.4em;background:rgba(253,230,138,.1);border:.2em solid rgba(253,230,138,.7);padding-top:1.2em;text-align:center}
@S .sum b{display:block;font-size:2.4em;line-height:1.75;color:#fff}
@S .sum .g{color:#FDE68A;font-size:2.8em}
@S .lab .bs{order:-1}
@S .strip{left:2.5em;width:55em;height:7.4em;display:flex;direction:rtl;justify-content:center;gap:1.4em;transition:opacity .4s}
@S .strip .wd{width:15em;height:6.4em}
@S .strip .wd b{font-size:2.2em;line-height:1.3}
@S .strip .wd i{font-size:1.4em}
@S .lab .wd{transition:box-shadow .4s,transform .4s}
@S .glow{box-shadow:0 0 1.6em .3em rgba(253,230,138,.9);transform:scale(1.06)}
'''
def lab_css():
    out = []
    # i'rab explorer: rows r1..r3 highlight chips c1..c3 (independent rows)
    for k in (1, 2, 3):
        out.append('@S .li .r%d[open] ~ .bs .c%d{box-shadow:0 0 1.6em .3em rgba(253,230,138,.9);transform:scale(1.06)}' % (k, k))
        out.append('@S .li .r%d[open] ~ .bs .c%d .rl{opacity:1}' % (k, k))
    # types lab and signs lab: each row shows its strip
    for lab in ('lt', 'lz'):
        out.append('@S .%s .strip{opacity:.28}' % lab)
        for k in (1, 2, 3):
            out.append('@S .%s .t%d[open] ~ .bs .st%d{opacity:1}' % (lab, k, k))
            out.append('@S .%s .t%d[open] ~ .bs .st%d .cs{box-shadow:0 0 1.4em .2em rgba(253,230,138,.9)}' % (lab, k, k))
    out.append('@S .lab .wd .rl{opacity:0;transition:opacity .4s}')
    out.append('@S .lab.lt .wd .rl,@S .lab.lz .wd .rl{opacity:1}')
    return '\n'.join(out)
ART += lab_css()
ART = ART.replace('@@TAG@@', THEME['tag'])

M = C.Movie(); H = C.H
FW = 'transform:scale(.85);'
M.aw('.sn1', 'a-s1', 1, 4, 51, 53, '', 'transform:none;')
M.aw('.w1a', 'a-w1a', 5, 8, 51, 53, FW, 'transform:none;'); M.aw('.w1b', 'a-w1b', 7, 10, 51, 53, FW, 'transform:none;'); M.aw('.w1c', 'a-w1c', 9, 12, 51, 53, FW, 'transform:none;')
for n, (a, b) in {'a': (17, 19), 'b': (37, 39), 'c': (44, 46)}.items():
    M.raw('.w1%s .cl' % n, 'a-cl1%s' % n, [(0, H), (a - 1, H), (b, 'opacity:1'), (51, 'opacity:1'), (53, H), (100, H)])
M.aw('.w1a i', 'a-rl1a', 18, 21, 51, 53, '', 'transform:none;'); M.aw('.w1b i', 'a-rl1b', 38, 41, 51, 53, '', 'transform:none;'); M.aw('.w1c i', 'a-rl1c', 45, 48, 51, 53, '', 'transform:none;')
M.aw('.qb', 'a-qb', 19, 23, 30, 33, 'transform:translateY(-1em);', 'transform:none;')
M.aw('.ar', 'a-ar', 34, 37, 50, 52, 'transform:scaleX(.2);', 'transform:none;', 'transform-origin:100% 50%;')
M.aw('.ir1', 'a-ir1', 40, 43, 50, 52, 'transform:translateY(1em);', 'transform:none;')
M.aw('.sn2', 'a-s2', 52, 55, 65, 67, '', 'transform:none;')
M.aw('.w2a', 'a-w2a', 53, 56, 65, 67, FW, 'transform:none;'); M.aw('.w2b', 'a-w2b', 55, 58, 65, 67, FW, 'transform:none;'); M.aw('.w2c', 'a-w2c', 57, 60, 65, 67, FW, 'transform:none;')
M.raw('.w2b .cl', 'a-cl2b', [(0, H), (58, H), (60, 'opacity:1'), (64, 'opacity:1'), (66, H), (100, H)])
M.aw('.ir2', 'a-ir2', 60, 63, 65, 67, 'transform:translateY(1em);', 'transform:none;')
M.aw('.sn3', 'a-s3', 67, 70, 82, 84, '', 'transform:none;')
M.aw('.w3a', 'a-w3a', 68, 71, 82, 84, FW, 'transform:none;'); M.aw('.w3b', 'a-w3b', 71, 74, 82, 84, FW, 'transform:none;'); M.aw('.w3c', 'a-w3c', 73, 76, 82, 84, FW, 'transform:none;')
M.aw('.ir3', 'a-ir3', 76, 79, 82, 84, 'transform:translateY(1em);', 'transform:none;')
M.aw('.sum', 'a-sum', 85, 89, 97, 99, FW, 'transform:none;')
MOVIE = M.finish('background:#D97706;color:#3b2100', 'background:rgba(255,255,255,.14);color:rgba(255,255,255,.78)')
ART += '@S .bc .sn2,@S .bc .sn3,@S .bc .qb,@S .bc .ar,@S .bc .ir{opacity:0}\n@S .bc .sn1{opacity:.25}\n@S .bc .sum{opacity:1}\n'

def chip(cls, word, role, rcls, ghost=False):
    return '<div class="wd %s%s"><span class="cl %s"></span><b>%s</b><i class="rl">%s</i></div>' % (cls, ' ghost' if ghost else '', rcls, word, role)
def stage():
    h = '<div class="bs" role="img" aria-label="رسم متحرك يشرح الفاعل في ثلاث جمل ملوّنة الكلمات">'
    h += '<div class="sn sn1">' + chip('w1a', 'كَتَبَ', 'فعل ماضٍ', 'cv') + chip('w1b', 'الطَّالِبُ', 'فاعل', 'cs') + chip('w1c', 'الدَّرْسَ', 'مفعول به', 'co') + '</div>'
    h += '<div class="sn sn2">' + chip('w2a', 'كَتَبْ', 'فعل ماضٍ', 'cv') + chip('w2b', 'تُ', 'فاعل', 'cs') + chip('w2c', 'الدَّرْسَ', 'مفعول به', 'co') + '</div>'
    h += '<div class="sn sn3">' + chip('w3a', 'يَكْتُبُ', 'فعل مضارع', 'cv') + chip('w3b', 'هُوَ', 'فاعل', 'cs', True) + chip('w3c', 'الدَّرْسَ', 'مفعول به', 'co') + '</div>'
    h += '<div class="qb"><b>مَنْ فَعَلَ الكِتَابَةَ؟</b></div><i class="ar"></i>'
    h += '<div class="ir ir1"><b>الفاعل اسم مرفوع علامة رفعه الضمة</b></div><div class="ir ir2"><b>التاء ضمير متصل في محل رفع فاعل</b></div><div class="ir ir3"><b>الفاعل ضمير مستتر تقديره هو</b></div>'
    h += '<div class="sum"><b class="g">الفاعل مرفوع دائمًا</b><b>اسم ظاهر: كَتَبَ الطَّالِبُ</b><b>ضمير متصل: كَتَبْتُ</b><b>ضمير مستتر: يَكْتُبُ</b></div></div>'
    return h

STRIPS = [('st1', 2), ('st2', 12), ('st3', 22)]
for n, (cls, top) in enumerate(STRIPS):
    ART += '@S .%s{top:%sem}\n' % (cls, 2 + 10 * n)
def strips_fig(label, sets):
    h = '<div class="bs" role="img" aria-label="%s">' % label
    for (cls, _), words in zip(STRIPS, sets):
        h += '<div class="strip %s">%s</div>' % (cls, ''.join('<div class="wd"><span class="cl %s"></span><b>%s</b><i class="rl">%s</i></div>' % (r, w, t) for w, r, t in words))
    return h + '</div>'

def irab_lab():
    rows = C.rows([('r1', 'كَتَبَ', 'فعل ماضٍ مبني على الفتح.'), ('r2', 'الطَّالِبُ', 'فاعل مرفوع وعلامة رفعه الضمة الظاهرة على آخره.'),
                   ('r3', 'الدَّرْسَ', 'مفعول به منصوب وعلامة نصبه الفتحة الظاهرة على آخره.')])
    fig = ('<div class="bs" role="img" aria-label="الجملة كَتَبَ الطَّالِبُ الدَّرْسَ بكلمات ملوّنة"><div class="sn"><div class="wd c1"><span class="cl cv"></span><b>كَتَبَ</b><i class="rl">فعل ماضٍ</i></div>'
           '<div class="wd c2"><span class="cl cs"></span><b>الطَّالِبُ</b><i class="rl">فاعل</i></div><div class="wd c3"><span class="cl co"></span><b>الدَّرْسَ</b><i class="rl">مفعول به</i></div></div></div>')
    return C.lab('أعرِب الجملة: كَتَبَ الطَّالِبُ الدَّرْسَ', rows, fig, 'اضغط على كل كلمة لتقرأ إعرابها وتراها مضيئة في الجملة.', 'li')
def types_lab():
    rows = C.rows([('t1', 'اسم ظاهر', 'يكون الفاعل اسمًا واضحًا في الجملة، مثل: حَضَرَ الضَّيْفُ.'),
                   ('t2', 'ضمير متصل', 'يتصل الضمير بالفعل، مثل التاء في: كَتَبْتُ، ونا في: حَضَرْنَا.'),
                   ('t3', 'ضمير مستتر', 'لا يظهر في الجملة ويُقدَّر بحسب الفعل، مثل: يَحْضُرُ، فالفاعل (هو).')])
    sets = [[('حَضَرَ', 'cv', 'فعل'), ('الضَّيْفُ', 'cs', 'فاعل ظاهر')], [('حَضَرْ', 'cv', 'فعل'), ('نَا', 'cs', 'ضمير متصل')], [('يَحْضُرُ', 'cv', 'فعل'), ('هُوَ', 'cs', 'مستتر')]]
    return C.lab('أنواع الفاعل', rows, strips_fig('ثلاث جمل تبيّن أنواع الفاعل', sets), 'افتح كل نوع لترى جملته مضيئة.', 'lt')
def signs_lab():
    rows = C.rows([('t1', 'الضمة', 'يُرفع الاسم المفرد وجمع التكسير بالضمة، مثل: جَاءَ الطَّالِبُ.'),
                   ('t2', 'الألف', 'يُرفع المثنى بالألف، مثل: جَاءَ الطَّالِبَانِ.'),
                   ('t3', 'الواو', 'يُرفع جمع المذكر السالم بالواو، مثل: جَاءَ الْمُعَلِّمُونَ.')])
    sets = [[('جَاءَ', 'cv', 'فعل'), ('الطَّالِبُ', 'cs', 'مفرد')], [('جَاءَ', 'cv', 'فعل'), ('الطَّالِبَانِ', 'cs', 'مثنى')], [('جَاءَ', 'cv', 'فعل'), ('الْمُعَلِّمُونَ', 'cs', 'جمع مذكر سالم')]]
    return C.lab('علامات رفع الفاعل', rows, strips_fig('ثلاث جمل تبيّن علامات الرفع', sets), 'افتح كل علامة لترى مثالها.', 'lz')

def blocks():
    B = C.Blocks()
    B.P('p_intro', 'كل جملة فعلية فيها حدثٌ وفيها من قام بهذا الحدث. وفي هذا الدرس نتعرّف على الاسم الذي يدل على من قام بالفعل، وهو الفاعل: كيف نكتشفه وكيف نعربه. شاهد القصة أولًا، ثم جرّب بنفسك.')
    B.P('p_def', 'الفاعل اسم مرفوع يدل على من قام بالفعل أو اتصف به، ويأتي بعد فعل مبني للمعلوم. ونعرفه بالسؤال: مَنْ فَعَلَ؟ ففي جملة «كَتَبَ الطَّالِبُ الدَّرْسَ» نسأل: مَنْ كَتَبَ؟ فنجد: الطَّالِبُ.')
    B.CO('c_def', 'info', 'التعريف في جملة: الفاعل اسم مرفوع يأتي بعد الفعل ويدل على من قام به.')
    B.P('p_types', 'للفاعل ثلاثة أنواع: اسم ظاهر مثل: حَضَرَ الضَّيْفُ، وضمير متصل مثل التاء في: كَتَبْتُ، وضمير مستتر مثل: يَحْضُرُ، حيث يُقدَّر الفاعل بـ (هو).')
    B.CO('c_trap', 'warning', 'لا تقل إن الفاعل يجب أن يظهر دائمًا في الجملة. قد يكون ضميرًا متصلًا أو مستترًا، لكنه في كل الأحوال مرفوع.')
    B.P('p_signs', 'يُرفع الفاعل وعلامة رفعه تختلف بحسب نوعه: الضمة في المفرد وجمع التكسير، مثل: جَاءَ الطَّالِبُ، والألف في المثنى، مثل: جَاءَ الطَّالِبَانِ، والواو في جمع المذكر السالم، مثل: جَاءَ الْمُعَلِّمُونَ.')
    B.CO('c_tip', 'tip', 'للتذكّر: اسأل «مَنْ فَعَلَ؟» ثم أعرِب الجواب فاعلًا مرفوعًا.')
    B.P('p_irab', 'نعرب الجملة كلمة كلمة: كَتَبَ: فعل ماضٍ مبني على الفتح. الطَّالِبُ: فاعل مرفوع وعلامة رفعه الضمة الظاهرة على آخره. الدَّرْسَ: مفعول به منصوب وعلامة نصبه الفتحة الظاهرة على آخره.')
    B.P('p_sum', '✓ الفاعل اسم مرفوع يدل على من قام بالفعل ويأتي بعده.\n✓ نكتشفه بالسؤال: مَنْ فَعَلَ؟\n✓ أنواعه: اسم ظاهر، وضمير متصل، وضمير مستتر.\n✓ علامات رفعه: الضمة، والألف في المثنى، والواو في جمع المذكر السالم.\n✓ نعربه: فاعل مرفوع وعلامة رفعه كذا.')
    B.G('g_fill', 'fillBlanks', title='أكمل التعريف', text='الفاعل *اسم* *مرفوع* يدل على من قام بالفعل، ويأتي بعد *الفعل*.', caseSensitive=False)
    B.G('g_cat', 'categorize', title='فاعل أم لا؟', groups=[
        dict(name='فاعل', items=['الطَّالِبُ في: كَتَبَ الطَّالِبُ', 'الْمُعَلِّمُ في: حَضَرَ الْمُعَلِّمُ', 'الضَّيْفُ في: جَاءَ الضَّيْفُ']),
        dict(name='ليس فاعلًا', items=['الدَّرْسَ في: كَتَبَ الطَّالِبُ الدَّرْسَ', 'الْكِتَابَ في: قَرَأَ الْوَلَدُ الْكِتَابَ', 'الْحَدِيقَةَ في: زَارَ الْوَلَدُ الْحَدِيقَةَ'])])
    B.G('g_sort', 'sortOrder', title='رتّب خطوات الإعراب', instruction='رتّب خطوات إعراب الفاعل', items=[
        'نقرأ الجملة ونحدد الفعل', 'نسأل: مَنْ فَعَلَ؟', 'نحدد الاسم الذي أجاب عن السؤال', 'نقول: فاعل مرفوع', 'نذكر علامة الرفع'])
    B.G('g_drag', 'dragWords', title='أكمل الجملة', text='يُرفع الفاعل المفرد بـ *الضمة*، ويُرفع المثنى بـ *الألف*، ويُرفع جمع المذكر السالم بـ *الواو*.', extraWords=['الفتحة', 'الياء'])
    B.G('g_flash', 'flashcards', title='مصطلحات الدرس', cards=[
        dict(front='الفاعل', back='اسم مرفوع يدل على من قام بالفعل ويأتي بعده'), dict(front='الضمير المتصل', back='ضمير يتصل بالفعل مثل التاء في: كَتَبْتُ'),
        dict(front='الضمير المستتر', back='فاعل لا يظهر في الجملة ويُقدَّر مثل: هو'), dict(front='المثنى', back='اسم يدل على اثنين وعلامة رفعه الألف'), dict(front='جمع المذكر السالم', back='جمع علامة رفعه الواو')])
    B.Q('q1', 'ما حكم الفاعل في الإعراب؟', ['منصوب', 'مجرور', 'مرفوع', 'مجزوم'], 2, 'الفاعل اسم مرفوع دائمًا.')
    B.Q('q2', 'ما الفاعل في جملة: كَتَبَ الطَّالِبُ الدَّرْسَ؟', ['كَتَبَ', 'الطَّالِبُ', 'الدَّرْسَ', 'لا يوجد فاعل'], 1, 'نسأل: مَنْ كَتَبَ؟ فالجواب: الطَّالِبُ.')
    B.Q('q3', 'ما علامة رفع الفاعل في: جَاءَ الطَّالِبَانِ؟', ['الضمة', 'الواو', 'الياء', 'الألف'], 3, 'الطَّالِبَانِ مثنى، والمثنى يُرفع بالألف.')
    B.Q('q4', 'ما نوع الفاعل في: كَتَبْتُ الدَّرْسَ؟', ['اسم ظاهر', 'ضمير مستتر', 'ضمير متصل', 'جملة'], 2, 'التاء ضمير متصل في محل رفع فاعل.')
    B.Q('q5', 'ما تقدير الفاعل في: يَكْتُبُ الدَّرْسَ؟', ['أنا', 'هو', 'نحن', 'أنتَ'], 1, 'الفعل يَكْتُبُ للغائب فالفاعل ضمير مستتر تقديره هو.')
    B.TF('tf1', 'الفاعل اسم مرفوع.', True)
    B.TF('tf2', 'يأتي الفاعل قبل الفعل دائمًا في الجملة الفعلية.', False)
    B.TF('tf3', 'قد يكون الفاعل ضميرًا مستترًا.', True)
    B.M('m1', 'طابق الجملة بنوع الفاعل', [('حَضَرَ الضَّيْفُ', 'اسم ظاهر'), ('حَضَرْنَا', 'ضمير متصل (نا)'), ('يَحْضُرُ', 'ضمير مستتر (هو)'), ('كَتَبْتُ', 'ضمير متصل (التاء)')])
    B.M('m2', 'طابق الاسم بعلامة رفعه', [('جَاءَ الطَّالِبُ', 'الضمة الظاهرة'), ('جَاءَ الطَّالِبَانِ', 'الألف لأنه مثنى'), ('جَاءَ الْمُعَلِّمُونَ', 'الواو لأنه جمع مذكر سالم'), ('جَاءَ الأَوْلَادُ', 'الضمة لأنه جمع تكسير')])
    B.G('g_type', 'typeAnswer', question='ما علامة رفع الفاعل المفرد؟', answers=['الضمة', 'ضمة', 'الضمه'], hint='علامة تظهر على آخر الكلمة المفردة المرفوعة.', caseSensitive=False)
    B.G('g_balloon', 'balloonPop', title='فرقِع العبارات الصحيحة', prompt='اختر العبارات الصحيحة عن الفاعل:', seconds=25,
        correct=['الفاعل مرفوع دائمًا', 'يأتي الفاعل بعد الفعل', 'الفاعل قد يكون ضميرًا مستترًا'], wrong=['الفاعل منصوب دائمًا', 'المثنى يُرفع بالواو', 'الفاعل لا يكون ضميرًا'])
    B.G('g_speed', 'speedQuiz', title='مراجعة سريعة', seconds=45, lives=3, questions=[
        dict(q='الفاعل اسم:', options=['منصوب', 'مرفوع', 'مجرور', 'مجزوم'], answerIndex=1),
        dict(q='السؤال الذي يكشف الفاعل:', options=['ماذا فعل؟', 'متى فعل؟', 'مَنْ فَعَلَ؟', 'أين فعل؟'], answerIndex=2),
        dict(q='علامة رفع المثنى:', options=['الألف', 'الواو', 'الضمة', 'الياء'], answerIndex=0),
        dict(q='تاء الفاعل في كَتَبْتُ:', options=['ضمير مستتر', 'اسم ظاهر', 'حرف', 'ضمير متصل'], answerIndex=3),
        dict(q='فاعل يَكْتُبُ:', options=['ضمير مستتر', 'ضمير متصل', 'اسم ظاهر', 'لا فاعل'], answerIndex=0)])
    B.G('g_write', 'writing', prompt='اكتب جملة فعلية فيها فاعل اسم ظاهر، ثم أعربها كلمة كلمة.', hint='ابدأ بالفعل ثم الفاعل ثم اذكر علامة الرفع.',
        sample='حَضَرَ الضَّيْفُ: حَضَرَ فعل ماضٍ مبني على الفتح. الضَّيْفُ: فاعل مرفوع وعلامة رفعه الضمة الظاهرة على آخره.')
    return B.b

def layout(nact):
    TB = '<span class="ph-tag book">من الكتاب</span>'
    hero = C.hero('الفصل الأول &middot; الجملة الفعلية', 'الفاعل', 'من فعل؟ هكذا نكتشفه ونعربه', '<div class="ha" aria-hidden="true"><b class="h1">فعل</b><b class="h2">فاعل</b><b class="h3">مفعول به</b></div>', ['30 دقيقة', 'ص 24', '3 تجارب و%d نشاطًا' % nact])
    vid = C.video('فيديو تفاعلي: قصة الفاعل', '50 ثانية', 'إيقاف أو تشغيل الفيديو', stage(),
                  ['جملة فعلية: كَتَبَ الطَّالِبُ الدَّرْسَ.', 'كَتَبَ فعل ماضٍ، ونسأل: مَنْ فَعَلَ الكتابة؟', 'الجواب: الطَّالِبُ، فهو الفاعل، وهو مرفوع بالضمة.', 'وقد يكون الفاعل ضميرًا متصلًا، مثل التاء في: كَتَبْتُ.', 'وقد يكون ضميرًا مستترًا يُقدَّر، مثل: يَكْتُبُ.', 'الفاعل مرفوع دائمًا: ظاهرًا أو متصلًا أو مستترًا.'],
                  ['الجملة', 'الفعل', 'الفاعل', 'الضمير المتصل', 'الضمير المستتر', 'الخلاصة'])
    pr = C.predict('توقّع أولًا ثم اكتشف', 'ما الفاعل في جملة: نَجَحَ الْمُجْتَهِدُ؟ اختر توقعك:', [
        ('no', '1) نَجَحَ', 'ليس هذا ما يحدث. نَجَحَ فعل، والفاعل يأتي بعده.'), ('ok', '2) الْمُجْتَهِدُ', 'إجابة صحيحة! مَنْ نَجَحَ؟ الْمُجْتَهِدُ، وهو مرفوع بالضمة.'), ('no', '3) لا يوجد فاعل', 'ليس صحيحًا. كل فعل مبني للمعلوم له فاعل.')])
    body = C.sec(1, 'ما هو الفاعل؟', TB, C.slot('p_def') + C.slot('c_def') + irab_lab() + C.slot('p_irab') + C.slot('g_fill'))
    body += C.sec(2, 'أنواع الفاعل', TB, C.slot('p_types') + types_lab() + C.slot('c_trap') + C.slot('g_cat'))
    body += C.sec(3, 'علامات رفع الفاعل', TB, C.slot('p_signs') + pr + signs_lab() + C.slot('c_tip') + C.slot('g_sort') + C.slot('g_drag'))
    body += C.sec(4, 'الخلاصة', '', C.slot('p_sum') + C.slot('g_flash'))
    return C.page('ar', hero, 'بنهاية هذا الدرس ستكون قادرًا على أن', ['تعرّف الفاعل وتكتشفه بالسؤال', 'تميّز أنواعه الثلاثة', 'تعربه وتذكر علامة رفعه'], vid, body, 'اختبر نفسك', 'الأسئلة تأتي هنا في النهاية، بعد أن شاهدت وجرّبت',
                  'أحسنت! أنهيت درس الفاعل', 'الدرس التالي: نائب الفاعل', ['q1', 'q2', 'q3', 'q4', 'q5', 'tf1', 'tf2', 'tf3', 'm1', 'm2', 'g_type', 'g_balloon', 'g_speed', 'g_write'])

b = blocks()
html = layout(C.nact_of(b))
css = C.css(THEME, ART, MOVIE)
C.write(OUT, 'arabic.json', html, css, b)
