# -*- coding: utf-8 -*-
import sys, os, re, math
sys.path.insert(0, os.environ.get('KIT_CORE') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'core'))
import core as C
OUT = sys.argv[1] if len(sys.argv) > 1 else '.'
S = C.S

# ----------------------------------------------------------------- text helpers: ⟦…⟧ = a left-to-right formula island
def A(s):   # for block text
    return re.sub('⟦(.*?)⟧', lambda m: '\u2066' + m.group(1) + '\u2069', s)
def Hh(s):  # for layout html
    return re.sub('⟦(.*?)⟧', lambda m: '<span class="ltr">' + m.group(1).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;') + '</span>', s)

THEME = C.theme(ink='#1E1B4B', muted='#4B5563', paper='#F5F3FF', line='#DDD6FE', a='#4F46E5', ad='#3730A3', a2='#818CF8', a3='#6366F1',
                b='#F59E0B', bd='#B45309', b2='#FBBF24', b3='#FDE68A', dk='#1E1B4B', s1='#312E81', s2='#1E1B4B', s3='#0F0D2E', onb='#3b2100', soft='#E0E7FF', tag='#FDE68A',
                hero='linear-gradient(140deg,#1E1B4B 0%,#4338CA 60%,#6366F1 100%)')

# ----------------------------------------------------------------- sprites: parabolas y = a x^2 on a 72x72 em canvas, 1 unit = 3 em (30 px), origin at the centre
def curve(a, color, sw=6):
    pts, x = [], -12.0
    while x <= 12.0001:
        y = a * x * x
        if -12.5 <= y <= 12.5:
            pts.append('%.1f,%.1f' % (360 + 30 * x, 360 - 30 * y))
        x += .1
    return C.uri(C.svg(720, 720, '<polyline points="%s" fill="none" stroke="%s" stroke-width="%d" stroke-linecap="round" stroke-linejoin="round"/>' % (' '.join(pts), color, sw)))
COL = dict(w='#E0E7FF', amb='#FBBF24', mint='#34D399', cor='#FB7185', vio='#C4B5FD', ros='#F472B6')
SPR = {k: curve(1, v) for k, v in COL.items()}
SPR.update(a2=curve(2, COL['vio']), ah=curve(.5, COL['mint']), an=curve(-1, COL['ros']), a1=curve(1, COL['w']))
HERO_SPR = C.uri(C.svg(200, 120, '<polyline points="%s" fill="none" stroke="#FDE68A" stroke-width="5" stroke-linecap="round"/><line x1="100" y1="6" x2="100" y2="114" stroke="rgba(255,255,255,.35)" stroke-width="2" stroke-dasharray="6 5"/><circle cx="100" cy="94" r="7" fill="#FBBF24"/>' % ' '.join('%.1f,%.1f' % (100 + 30 * x, 94 - 30 * x * x) for x in [i / 20. - 1.45 for i in range(0, 59)])))

EXTRA_STATIC = r'''@S .mg{opacity:.22}
@S .lab .mg{opacity:1}
@S .bc .cv2,@S .bc .cv3,@S .bc .cv4,@S .bc .cv5,@S .bc .cv6,@S .bc .vx,@S .bc .tg{opacity:0}
@S .ph-example{background:var(--card);border:1px solid var(--line);border-radius:1rem;padding:.8rem 1rem .2rem;margin:1rem 0}
@S .ph-ar .ph-example{border-right:.35rem solid var(--amber)}
@S .ph-example-title{font-weight:800;margin:0 0 .3rem}
@S .ph-example .ph-slot{margin:0}
'''
ART = r'''
@S .ltr{direction:ltr;unicode-bidi:isolate;display:inline-block}
@S .ha{position:relative;width:11rem;height:6.6rem;margin:0 auto .6rem;direction:ltr;background:HEROSPR center/contain no-repeat}
@S .ha b{position:absolute;width:2rem;height:2rem;border-radius:50%;display:flex;align-items:center;justify-content:center;font:italic 700 1rem Georgia,serif;color:#1E1B4B;background:#FDE68A;box-shadow:0 0 1rem rgba(253,230,138,.7);animation:ph-float 3s ease-in-out infinite}
@S .ha .ha1{left:.2rem;top:.4rem}@S .ha .ha2{right:.2rem;top:.4rem;animation-delay:-1s}@S .ha .ha3{left:4.5rem;top:-.3rem;animation-delay:-2s}
@keyframes ph-float{0%,100%{transform:translate(0,0)}50%{transform:translate(.2rem,-.3rem)}}
@S .mg{left:12em;top:2em;width:36em;height:30em;overflow:hidden;border-radius:.6em;border:.15em solid rgba(255,255,255,.25);background-color:rgba(255,255,255,.04);background-image:linear-gradient(rgba(255,255,255,.09) .12em,transparent .12em),linear-gradient(90deg,rgba(255,255,255,.09) .12em,transparent .12em);background-size:3em 3em}
@S .mg>*{position:absolute}
@S .mx{left:0;top:18em;width:36em;height:.2em;background:rgba(255,255,255,.75)}
@S .my{left:18em;top:0;width:.2em;height:30em;background:rgba(255,255,255,.75)}
@S .ml b{font:italic 700 1.7em Georgia,serif;color:@@TAG@@}
@S .mlx{left:34em;top:18.4em}@S .mly{left:18.8em;top:.2em}
@S .cv,@S .gw{left:-18em;top:-18em;width:72em;height:72em}
@S .cvr{overflow:hidden}
@S .cvi{position:absolute;left:0;top:0;width:72em;height:72em;background-repeat:no-repeat;background-size:72em 72em}
@S .c-w{background-image:SPR_w}@S .c-amb{background-image:SPR_amb}@S .c-mint{background-image:SPR_mint}@S .c-cor{background-image:SPR_cor}@S .c-vio{background-image:SPR_vio}@S .c-ros{background-image:SPR_ros}
@S .c-a1{background-image:SPR_a1}@S .c-a2{background-image:SPR_a2}@S .c-ah{background-image:SPR_ah}@S .c-an{background-image:SPR_an}
@S .vx{width:1.6em;height:1.6em;border-radius:50%;left:17.2em;top:17.2em;background:#fff;box-shadow:0 0 .8em rgba(255,255,255,.9)}
@S .v-amb{background:#FBBF24}@S .v-mint{background:#34D399}@S .v-cor{background:#FB7185}
@S .ltx b{direction:ltr}
@S .bs .tg{left:13em;top:2.6em}
@S .bs .vl{left:41em;top:11em}
@S .fcard{left:8em;top:7em;width:44em;height:19em;border-radius:1.4em;background:rgba(224,231,255,.1);border:.2em solid rgba(253,230,138,.7);text-align:center}
@S .fcard b{display:block;direction:ltr}
@S .fcard .f1{font:italic 700 4.4em Georgia,serif;color:#FDE68A;margin-top:.5em;line-height:1.3}
@S .fcard .f2{font-size:2.1em;color:#E0E7FF;line-height:1.6;direction:rtl}
@S .lab .bs{order:-1}
@S .gw{transform:translate(calc(var(--hx,0)*3em),calc(var(--ky,0)*-3em));transition:transform .7s}
@S .gw .cvi{opacity:0;transition:opacity .4s}
@S .gw .l-a1{opacity:1}
@S .gw .vx{left:35.2em;top:35.2em;transition:none}
@S .wv{left:20.2em;top:26.2em}@S .wy{left:17.2em;top:23.2em}@S .wx1{left:14.9em;top:17.2em}@S .wx2{left:25.3em;top:17.2em}
@S .wax{left:21em;top:0;width:0;height:30em;border-left:.25em dashed #FDE68A}
@S .wp{width:1.6em;height:1.6em;border-radius:50%;background:#FB7185;box-shadow:0 0 .8em #FB7185}
@S .wv,@S .wy,@S .wx1,@S .wx2,@S .wax{opacity:0;transition:opacity .4s}
@S .wlab{opacity:0;transition:opacity .4s}
@S .wlab b{font:700 1.7em Georgia,serif;color:#FDE68A}
@S .wlv{left:22em;top:25.6em}@S .wly{left:19.4em;top:21.6em}@S .wlx{left:11.6em;top:14.4em}@S .wlx2{left:24.4em;top:14.4em}
'''
for k, v in SPR.items():
    ART = ART.replace('SPR_%s}' % k, v + '}').replace('SPR_%s;' % k, v + ';')
ART = ART.replace('HEROSPR', HERO_SPR) + '\n' + EXTRA_STATIC
ART = ART.replace('@@TAG@@', THEME['tag'])
# lab: graph transformations (rows come BEFORE the graph; later row wins)
def lab_css():
    out = []
    order = ['a2', 'ah', 'an']
    for k, name in enumerate(order):
        out.append('@S .gl .%s[open] ~ .bs .l-%s{opacity:1}' % (name, name))
        out.append('@S .gl .%s[open] ~ .bs .l-a1{opacity:0}' % name)
        for prev in order[:k]:
            out.append('@S .gl .%s[open] ~ .bs .l-%s{opacity:0}' % (name, prev))
    out.append('@S .gl .h3[open] ~ .bs .gw{--hx:3}')
    out.append('@S .gl .hm[open] ~ .bs .gw{--hx:-2}')
    out.append('@S .gl .k2[open] ~ .bs .gw{--ky:2}')
    out.append('@S .gl .km[open] ~ .bs .gw{--ky:-3}')
    for sid, parts in (('s1', ['wv', 'wlv']), ('s2', ['wax']), ('s3', ['wy', 'wly']), ('s4', ['wx1', 'wx2', 'wlx', 'wlx2'])):
        out.append('@S ' + ',@S '.join('.ws .%s[open] ~ .bs .%s' % (sid, q) for q in parts) + '{opacity:1}')
    return '\n'.join(out)
ART += lab_css()

# ----------------------------------------------------------------- the video (fixed 6 scenes)
M = C.Movie(); H = C.H
M.aw('.mg', 'v-mg', 1, 4, 84, 86, '', 'transform:none;')
M.raw('.cvr', 'v-rev', [(0, H), (4, 'opacity:1;width:0'), (13, 'opacity:1;width:72em'), (84, 'opacity:1;width:72em'), (86, 'opacity:0;width:72em'), (100, H)])
M.aw('.v0', 'v-v0', 13, 15, 84, 86, 'transform:scale(.3);', 'transform:none;')
M.aw('.t1', 'v-t1', 9, 12, 15, 17, 'transform:translateY(-1em);', 'transform:none;')
M.raw('.cv2', 'v-c2', [(0, H), (16, H), (17, 'opacity:1;transform:none'), (19, 'opacity:1;transform:none'), (25, 'opacity:1;transform:translateY(-6em)'), (31, 'opacity:1;transform:translateY(-6em)'), (33, 'opacity:0;transform:translateY(-6em)'), (100, H)])
M.raw('.v2', 'v-v2', [(0, H), (16, H), (17, 'opacity:1;transform:none'), (19, 'opacity:1;transform:none'), (25, 'opacity:1;transform:translateY(-6em)'), (31, 'opacity:1;transform:translateY(-6em)'), (33, 'opacity:0;transform:translateY(-6em)'), (100, H)])
M.aw('.t2', 'v-t2', 20, 23, 31, 33, 'transform:translateY(-1em);', 'transform:none;')
M.raw('.cv3', 'v-c3', [(0, H), (32, H), (33, 'opacity:1;transform:none'), (35, 'opacity:1;transform:none'), (43, 'opacity:1;transform:translateX(9em)'), (50, 'opacity:1;transform:translateX(9em)'), (52, 'opacity:0;transform:translateX(9em)'), (100, H)])
M.raw('.v3', 'v-v3', [(0, H), (32, H), (33, 'opacity:1;transform:none'), (35, 'opacity:1;transform:none'), (43, 'opacity:1;transform:translateX(9em)'), (50, 'opacity:1;transform:translateX(9em)'), (52, 'opacity:0;transform:translateX(9em)'), (100, H)])
M.aw('.t3', 'v-t3', 36, 39, 50, 52, 'transform:translateY(-1em);', 'transform:none;')
M.raw('.cv4', 'v-c4', [(0, H), (52, H), (53, 'opacity:1;transform:none'), (54, 'opacity:1;transform:none'), (60, 'opacity:1;transform:translate(9em,-6em)'), (64, 'opacity:1;transform:translate(9em,-6em)'), (66, 'opacity:0;transform:translate(9em,-6em)'), (100, H)])
M.raw('.v4', 'v-v4', [(0, H), (52, H), (53, 'opacity:1;transform:none'), (54, 'opacity:1;transform:none'), (60, 'opacity:1;transform:translate(9em,-6em)'), (64, 'opacity:1;transform:translate(9em,-6em)'), (66, 'opacity:0;transform:translate(9em,-6em)'), (100, H)])
M.aw('.t4', 'v-t4', 56, 59, 64, 66, 'transform:translateY(-1em);', 'transform:none;')
M.aw('.vl', 'v-vl', 60, 62, 64, 66, 'transform:scale(.6);', 'transform:none;')
M.aw('.cv5', 'v-c5', 67, 69, 75, 77, 'transform:scale(.9);', 'transform:none;')
M.aw('.t5', 'v-t5', 68, 71, 74, 76, 'transform:translateY(-1em);', 'transform:none;')
M.aw('.cv6', 'v-c6', 74, 76, 82, 84, 'transform:scale(.9);', 'transform:none;')
M.aw('.t6', 'v-t6', 76, 79, 82, 84, 'transform:translateY(-1em);', 'transform:none;')
M.aw('.fcard', 'v-fc', 85, 89, 97, 99, 'transform:scale(.85);', 'transform:none;')
MOVIE = M.finish('background:#F59E0B;color:#3b2100', 'background:rgba(255,255,255,.14);color:rgba(255,255,255,.78)')

def stage():
    h = '<div class="bs" role="img" aria-label="رسم متحرك يشرح كيف تحرّك الأعداد a وh وk منحنى القطع المكافئ">'
    h += ('<div class="mg"><i class="mx"></i><i class="my"></i><i class="ml mlx"><b>x</b></i><i class="ml mly"><b>y</b></i>'
          '<div class="cv cvr"><div class="cvi c-w"></div></div><div class="cv cv2"><div class="cvi c-amb"></div></div><div class="cv cv3"><div class="cvi c-mint"></div></div>'
          '<div class="cv cv4"><div class="cvi c-cor"></div></div><div class="cv cv5"><div class="cvi c-a2"></div></div><div class="cv cv6"><div class="cvi c-an"></div></div>'
          '<i class="vx v0"></i><i class="vx v-amb v2"></i><i class="vx v-mint v3"></i><i class="vx v-cor v4"></i></div>')
    h += ''.join('<div class="tg ltx t%d"><b>%s</b></div>' % (i + 1, t) for i, t in enumerate(['y = x²', 'y = x² + 2', 'y = (x − 3)²', 'y = (x − 3)² + 2', 'y = 2x²', 'y = −x²']))
    h += '<div class="tg ltx vl"><b>(3 , 2)</b></div>'
    h += '<div class="fcard"><b class="f1">y = a(x − h)² + k</b><b class="f2">الرأس ⁦(h , k)⁩ ومحور التماثل ⁦x = h⁩</b><b class="f2">⁦a⁩ يحدد الاتساع والاتجاه</b></div></div>'
    return h

def graph_lab():
    rows = C.rows([('a2', Hh('⟦a = 2⟧'), Hh('المنحنى أضيق من المنحنى الأم ⟦y = x²⟧ لأن ⟦|a| > 1⟧.')),
                   ('ah', Hh('⟦a = ½⟧'), Hh('المنحنى أوسع من المنحنى الأم لأن ⟦0 < |a| < 1⟧.')),
                   ('an', Hh('⟦a = −1⟧'), Hh('المنحنى ينعكس ويفتح إلى الأسفل لأن ⟦a < 0⟧.')),
                   ('h3', Hh('⟦h = 3⟧'), Hh('ينتقل المنحنى 3 وحدات إلى اليمين، فيصبح الرأس عند ⟦(3 , 0)⟧.')),
                   ('hm', Hh('⟦h = −2⟧'), Hh('ينتقل المنحنى وحدتين إلى اليسار، فيصبح الرأس عند ⟦(−2 , 0)⟧.')),
                   ('k2', Hh('⟦k = 2⟧'), Hh('ينتقل المنحنى وحدتين إلى الأعلى، فيصبح الرأس عند ⟦(0 , 2)⟧.')),
                   ('km', Hh('⟦k = −3⟧'), Hh('ينتقل المنحنى 3 وحدات إلى الأسفل، فيصبح الرأس عند ⟦(0 , −3)⟧.'))])
    fig = ('<div class="bs" role="img" aria-label="منحنى يتغير مع قيم a وh وk"><div class="mg"><i class="mx"></i><i class="my"></i><i class="ml mlx"><b>x</b></i><i class="ml mly"><b>y</b></i>'
           '<div class="gw"><div class="cvi c-a1 l-a1"></div><div class="cvi c-a2 l-a2"></div><div class="cvi c-ah l-ah"></div><div class="cvi c-an l-an"></div><i class="vx"></i></div></div></div>')
    return C.lab('غيّر الأعداد وراقب المنحنى', rows, fig, 'افتح صفًا أو أكثر: يمكنك الجمع بين a وh وk في الوقت نفسه. الصف الأحدث في القائمة هو الذي يُطبَّق عند التعارض.', 'gl')

def example_lab():
    rows = C.rows([('s1', 'الخطوة 1: الرأس', Hh('من الصورة العامة ⟦y = a(x − h)² + k⟧ نقرأ ⟦(h , k) = (1 , −3)⟧.')),
                   ('s2', 'الخطوة 2: محور التماثل', Hh('محور التماثل مستقيم رأسي يمرّ بالرأس: ⟦x = 1⟧.')),
                   ('s3', 'الخطوة 3: التقاطع مع المحور y', Hh('نضع ⟦x = 0⟧ فنجد ⟦y = (0 − 1)² − 3 = −2⟧، فالنقطة ⟦(0 , −2)⟧.')),
                   ('s4', 'الخطوة 4: التقاطع مع المحور x', Hh('نضع ⟦y = 0⟧ فنجد ⟦(x − 1)² = 3⟧ ومنها ⟦x = 1 ± √3⟧، أي ⟦x ≈ 2.73⟧ و⟦x ≈ −0.73⟧.'))])
    fig = ('<div class="bs" role="img" aria-label="منحنى y = (x − 1)² − 3 مع رأسه ومحور تماثله وتقاطعاته"><div class="mg"><i class="mx"></i><i class="my"></i><i class="ml mlx"><b>x</b></i><i class="ml mly"><b>y</b></i>'
           '<div class="cv wcv"><div class="cvi c-w"></div></div><i class="wax"></i><i class="vx wv wp"></i><i class="vx wy wp"></i><i class="vx wx1 wp"></i><i class="vx wx2 wp"></i>'
           '<i class="wlab wlv"><b>(1 , −3)</b></i><i class="wlab wly"><b>(0 , −2)</b></i><i class="wlab wlx"><b>−0.73</b></i><i class="wlab wlx2"><b>2.73</b></i></div></div>')
    return C.lab(Hh('مثال محلول: اقرأ المنحنى ⟦y = (x − 1)² − 3⟧'), rows, fig, 'افتح كل خطوة لترى النقطة أو الخط الذي تعنيه على الرسم.', 'ws')

ART += '@S .wcv{transform:translate(3em,9em)}\n'

def blocks():
    B = C.Blocks()
    B.P('p_intro', A('في هذا الدرس نتعلّم كيف نقرأ معادلة القطع المكافئ ⟦y = a(x − h)² + k⟧ ونرسم منحناه بسرعة، فكل عدد في المعادلة إمّا يحرّك المنحنى أو يغيّر شكله. شاهد القصة أولًا، ثم جرّب بنفسك.'))
    B.P('p_form', A('المنحنى الأم هو ⟦y = x²⟧، وهو قطع مكافئ رأسه النقطة ⟦(0 , 0)⟧ ومفتوح إلى الأعلى. والصورة العامة لمعادلة أي قطع مكافئ هي ⟦y = a(x − h)² + k⟧ حيث ⟦a ≠ 0⟧.'))
    B.CO('c_def', 'info', A('التعريف في جملة: القطع المكافئ منحنى معادلته ⟦y = a(x − h)² + k⟧، رأسه ⟦(h , k)⟧ ومحور تماثله المستقيم ⟦x = h⟧.'))
    B.P('p_shift', A('العدد k ينقل المنحنى رأسيًا: إلى الأعلى إذا كان k موجبًا وإلى الأسفل إذا كان سالبًا. والعدد h ينقله أفقيًا: إلى اليمين إذا كان h موجبًا وإلى اليسار إذا كان سالبًا. وبعد الانتقال يصبح الرأس عند النقطة ⟦(h , k)⟧.'))
    B.CO('c_trap', 'warning', A('انتبه إلى الإشارة: في ⟦y = (x + 2)²⟧ يكون ⟦h = −2⟧ وليس ⟦+2⟧، لأن ⟦x + 2⟧ تساوي ⟦x − (−2)⟧.'))
    B.P('p_scale', A('العدد a يتحكم في الاتساع والاتجاه: إذا كان ⟦|a| > 1⟧ صار المنحنى أضيق، وإذا كان ⟦0 < |a| < 1⟧ صار أوسع، وإذا كان a سالبًا انعكس المنحنى ففتح إلى الأسفل.'))
    B.CO('c_tip', 'tip', 'للتذكّر: ما بداخل القوس يحرّك المنحنى أفقيًا بعكس الإشارة، وما خارج القوس يحرّكه رأسيًا بالإشارة نفسها.')
    B.P('p_example', A('مثال: أوجد رأس المنحنى ⟦y = (x − 1)² − 3⟧ ومحور تماثله وتقاطعاته مع المحورين.\nالرأس: ⟦(h , k) = (1 , −3)⟧\nمحور التماثل: ⟦x = 1⟧\nالتقاطع مع المحور y: نضع ⟦x = 0⟧ فنجد ⟦y = (0 − 1)² − 3 = −2⟧ فالنقطة ⟦(0 , −2)⟧\nالتقاطع مع المحور x: نضع ⟦y = 0⟧ فنجد ⟦(x − 1)² = 3⟧ ومنها ⟦x = 1 ± √3⟧'))
    B.P('p_sum', A('✓ المنحنى الأم ⟦y = x²⟧ ورأسه ⟦(0 , 0)⟧.\n✓ الصورة العامة ⟦y = a(x − h)² + k⟧ ورأسها ⟦(h , k)⟧.\n✓ العدد k ينقل رأسيًا والعدد h ينقل أفقيًا.\n✓ العدد a يغيّر الاتساع، وإذا كان سالبًا انعكس المنحنى.\n✓ محور التماثل هو المستقيم ⟦x = h⟧.'))
    B.G('g_fill', 'fillBlanks', title='أكمل الجملة', text=A('نسمّي النقطة ⟦(h , k)⟧ *الرأس*، ويفتح المنحنى إلى *الأعلى* إذا كان a موجبًا وإلى *الأسفل* إذا كان a سالبًا.'), caseSensitive=False)
    B.G('g_cat', 'categorize', title='إلى أي جهة يفتح؟', groups=[
        dict(name='مفتوح إلى الأعلى', items=[A('⟦y = x² + 1⟧'), A('⟦y = 3(x − 2)²⟧'), A('⟦y = ½x²⟧')]),
        dict(name='مفتوح إلى الأسفل', items=[A('⟦y = −x² + 4⟧'), A('⟦y = −2(x + 1)²⟧'), A('⟦y = −½x²⟧')])])
    B.G('g_sort', 'sortOrder', title='رتّب خطوات الحل', instruction=A('رتّب خطوات إيجاد التقاطع مع المحور x للمنحنى ⟦y = (x − 1)² − 3⟧'), items=[
        A('نضع ⟦y = 0⟧'), A('نكتب ⟦(x − 1)² = 3⟧'), 'نأخذ الجذر التربيعي للطرفين', A('نكتب ⟦x − 1 = ± √3⟧'), A('نجد ⟦x = 1 ± √3⟧')])
    B.G('g_drag', 'dragWords', title='أكمل القاعدة', text='إذا كان k موجبًا انتقل المنحنى إلى *الأعلى*، وإذا كان h موجبًا انتقل إلى *اليمين*، وإذا كان a سالبًا *انعكس* المنحنى.', extraWords=['اليسار', 'الأسفل'])
    B.G('g_flash', 'flashcards', title='رموز الدرس', cards=[
        dict(front=A('⟦y = x²⟧'), back=A('المنحنى الأم، رأسه ⟦(0 , 0)⟧')), dict(front=A('⟦(h , k)⟧'), back='رأس القطع المكافئ'),
        dict(front=A('⟦x = h⟧'), back='معادلة محور التماثل'), dict(front=A('⟦a < 0⟧'), back='المنحنى مفتوح إلى الأسفل'), dict(front=A('⟦|a| > 1⟧'), back='المنحنى أضيق من المنحنى الأم')])
    B.Q('q1', A('ما رأس المنحنى ⟦y = (x − 3)² + 2⟧؟'), [A('⟦(−3 , 2)⟧'), A('⟦(3 , 2)⟧'), A('⟦(3 , −2)⟧'), A('⟦(2 , 3)⟧')], 1, A('الصورة ⟦y = a(x − h)² + k⟧ تعطي ⟦h = 3⟧ و⟦k = 2⟧.'))
    B.Q('q2', A('إلى أي جهة ينتقل المنحنى ⟦y = x²⟧ إذا أصبحت معادلته ⟦y = x² + 2⟧؟'), ['إلى اليمين', 'إلى الأعلى', 'إلى الأسفل', 'إلى اليسار'], 1, A('إضافة عدد موجب خارج القوس تنقل المنحنى رأسيًا إلى الأعلى.'))
    B.Q('q3', 'أي المعادلات الآتية منحناها مفتوح إلى الأسفل؟', [A('⟦y = 2x²⟧'), A('⟦y = (x − 1)²⟧'), A('⟦y = x² + 3⟧'), A('⟦y = −x² + 1⟧')], 3, A('المعامل a سالب في ⟦y = −x² + 1⟧، فيفتح المنحنى إلى الأسفل.'))
    B.Q('q4', A('ما معادلة محور تماثل المنحنى ⟦y = (x + 2)² − 1⟧؟'), [A('⟦x = 2⟧'), A('⟦y = −1⟧'), A('⟦x = −2⟧'), A('⟦y = 2⟧')], 2, A('هنا ⟦h = −2⟧ ومحور التماثل ⟦x = h⟧.'))
    B.Q('q5', A('ما نقطة تقاطع المنحنى ⟦y = (x − 1)² − 3⟧ مع المحور y؟'), [A('⟦(0 , −2)⟧'), A('⟦(0 , 1)⟧'), A('⟦(1 , −3)⟧'), A('⟦(0 , −3)⟧')], 0, A('نضع ⟦x = 0⟧ فنجد ⟦y = 1 − 3 = −2⟧.'))
    B.TF('tf1', A('رأس المنحنى ⟦y = (x − 4)²⟧ هو النقطة ⟦(4 , 0)⟧.'), True)
    B.TF('tf2', 'إذا كان a سالبًا فالمنحنى مفتوح إلى الأعلى.', False)
    B.TF('tf3', A('المنحنى ⟦y = 3x²⟧ أضيق من المنحنى ⟦y = x²⟧.'), True)
    B.M('m1', 'طابق المعادلة برأسها', [(A('⟦y = (x − 1)² + 2⟧'), A('⟦(1 , 2)⟧')), (A('⟦y = (x + 1)² + 2⟧'), A('⟦(−1 , 2)⟧')), (A('⟦y = (x − 1)² − 2⟧'), A('⟦(1 , −2)⟧')), (A('⟦y = (x + 1)² − 2⟧'), A('⟦(−1 , −2)⟧'))])
    B.M('m2', 'طابق العدد بأثره', [(A('⟦k > 0⟧'), 'انتقال إلى الأعلى'), (A('⟦h > 0⟧'), 'انتقال إلى اليمين'), (A('⟦a < 0⟧'), 'انعكاس إلى الأسفل'), (A('⟦|a| > 1⟧'), 'منحنى أضيق')])
    B.G('g_type', 'typeAnswer', question=A('ما إحداثيا رأس المنحنى ⟦y = (x − 4)² + 5⟧؟ اكتب الجواب بالصيغة (a,b).'), answers=['(4,5)', '4,5', '(4 , 5)', '4 , 5', '(4،5)'], hint='h هو العدد المطروح داخل القوس، وk هو العدد المضاف خارجه.', caseSensitive=False)
    B.G('g_est', 'estimate', question=A('للمنحنى ⟦y = (x − 3)² + 2⟧: كم قيمة y عند ⟦x = 5⟧؟'), unit='وحدة', min=0, max=20, step=1, answer=6, tolerance=0.5)
    B.G('g_balloon', 'balloonPop', title='فرقِع العبارات الصحيحة', prompt='اختر العبارات الصحيحة:', seconds=25,
        correct=[A('رأس ⟦y = (x − 2)²⟧ هو ⟦(2 , 0)⟧'), A('محور تماثل ⟦y = (x + 1)²⟧ هو ⟦x = −1⟧'), A('المنحنى ⟦y = −x²⟧ مفتوح إلى الأسفل')],
        wrong=[A('رأس ⟦y = (x + 3)²⟧ هو ⟦(3 , 0)⟧'), A('المنحنى ⟦y = 2x²⟧ أوسع من ⟦y = x²⟧'), 'العدد k الموجب ينقل المنحنى إلى الأسفل'])
    B.G('g_speed', 'speedQuiz', title='مراجعة سريعة', seconds=45, lives=3, questions=[
        dict(q=A('رأس ⟦y = (x − 5)² + 1⟧:'), options=[A('⟦(5 , 1)⟧'), A('⟦(−5 , 1)⟧'), A('⟦(5 , −1)⟧'), A('⟦(1 , 5)⟧')], answerIndex=0),
        dict(q='الانتقال الأفقي يتحكم فيه العدد:', options=['k', 'a', 'h', 'x'], answerIndex=2),
        dict(q=A('محور تماثل ⟦y = x² + 7⟧:'), options=[A('⟦x = 7⟧'), A('⟦x = 0⟧'), A('⟦y = 0⟧'), A('⟦y = 7⟧')], answerIndex=1),
        dict(q=A('إذا كان ⟦a = ½⟧ فالمنحنى:'), options=['أضيق', 'مفتوح للأسفل', 'أوسع', 'مستقيم'], answerIndex=2),
        dict(q=A('⟦y = −(x − 2)²⟧ مفتوح إلى:'), options=['الأعلى', 'الأسفل', 'اليمين', 'اليسار'], answerIndex=1)])
    B.G('g_write', 'writing', prompt=A('اكتب بكلماتك كيف تعرف اتجاه فتحة القطع المكافئ وموضع رأسه من معادلته ⟦y = a(x − h)² + k⟧.'), hint='ابدأ بإشارة a ثم انتقل إلى h وk.',
        sample=A('أنظر إلى إشارة a: إن كانت موجبة فالمنحنى مفتوح إلى الأعلى وإن كانت سالبة ففتحته إلى الأسفل. ثم أقرأ الرأس ⟦(h , k)⟧ من المعادلة، مع الانتباه إلى أن إشارة h تُعكس لأنها داخل القوس.'))
    return B.b

# ----------------------------------------------------------------- layout
def layout(nact):
    TB = '<span class="ph-tag book">من الكتاب</span>'; TX = TB + '<span class="ph-tag extra">إضافة توضيحية</span>'
    art = '<div class="ha" aria-hidden="true"><b class="ha1">a</b><b class="ha2">k</b><b class="ha3">h</b></div>'
    hero = C.hero('الفصل الثالث &middot; الدوال', 'القطع المكافئ وانتقال المنحنى', 'اقرأ المعادلة فترى المنحنى', art, ['30 دقيقة', 'ص 52', '3 تجارب و%d نشاطًا' % nact])
    vid = C.video('فيديو تفاعلي: كيف تحرّك الأعداد المنحنى؟', '50 ثانية', 'إيقاف أو تشغيل الفيديو', stage(),
                  [A('المنحنى الأم ⟦y = x²⟧ قطع مكافئ رأسه عند ⟦(0 , 0)⟧.'), A('إضافة ⟦k = 2⟧ تنقل المنحنى وحدتين إلى الأعلى.'), A('وطرح ⟦h = 3⟧ داخل القوس ينقله 3 وحدات إلى اليمين.'),
                   A('وعند الجمع بينهما يصبح الرأس عند ⟦(3 , 2)⟧.'), A('والعدد a يغيّر الاتساع، وإذا كان سالبًا انعكس المنحنى.'), A('الصورة العامة ⟦y = a(x − h)² + k⟧: الرأس ⟦(h , k)⟧ ومحور التماثل ⟦x = h⟧.')],
                  ['المنحنى الأم', 'انتقال رأسي', 'انتقال أفقي', 'الجمع بينهما', 'الاتساع والاتجاه', 'الصورة العامة'])
    pr = C.predict('توقّع أولًا ثم اكتشف', Hh('ما رأس المنحنى ⟦y = (x + 2)² + 1⟧؟ اختر توقعك:'), [
        ('no', Hh('1) ⟦(2 , 1)⟧'), Hh('ليس هذا ما يحدث. إشارة h تُعكس: ⟦x + 2 = x − (−2)⟧.')),
        ('ok', Hh('2) ⟦(−2 , 1)⟧'), Hh('إجابة صحيحة! لأن ⟦x + 2 = x − (−2)⟧ فيكون ⟦h = −2⟧ و⟦k = 1⟧.')),
        ('no', Hh('3) ⟦(−2 , −1)⟧'), Hh('ليس صحيحًا. العدد k خارج القوس بالإشارة نفسها، أي ⟦+1⟧.'))])
    body = C.sec(1, 'المنحنى الأم والصورة العامة', TB, C.slot('p_form') + C.slot('c_def') + graph_lab() + C.slot('g_fill'))
    body += C.sec(2, 'الانتقال والاتساع', TB, C.slot('p_shift') + C.slot('c_trap') + pr + C.slot('p_scale') + C.slot('c_tip') + C.slot('g_cat') + C.slot('g_drag'))
    body += C.sec(3, 'مثال محلول', TX, '<div class="ph-example"><p class="ph-example-title">مثال محلول</p>' + C.slot('p_example') + '</div>' + example_lab() + C.slot('g_sort'))
    body += C.sec(4, 'الخلاصة', '', C.slot('p_sum') + C.slot('g_flash'))
    return C.page('ar', hero, 'بنهاية هذا الدرس ستكون قادرًا على أن', ['تقرأ رأس القطع المكافئ من معادلته', 'تبيّن أثر الأعداد a وh وk في المنحنى', 'تحل مثالًا كاملًا بالخطوات'], vid, body,
                  'اختبر نفسك', 'الأسئلة تأتي هنا في النهاية، بعد أن شاهدت وجرّبت', 'أحسنت! أنهيت درس القطع المكافئ', 'الدرس التالي: حل المعادلة التربيعية',
                  ['q1', 'q2', 'q3', 'q4', 'q5', 'tf1', 'tf2', 'tf3', 'm1', 'm2', 'g_type', 'g_est', 'g_balloon', 'g_speed', 'g_write'])

b = blocks()
html = Hh(layout(C.nact_of(b)))
css = C.css(THEME, ART, MOVIE)
C.write(OUT, 'math.json', html, css, b)
