# -*- coding: utf-8 -*-
S = '.lesson-custom-scope'
EASE = 'cubic-bezier(.25,.8,.25,1)'
T0 = 50  # movie length (s) -> 1% = 0.5 s

def kf(name, steps):
    d = {}
    for p, c in steps:
        d[p] = c
    return '@keyframes %s{%s}' % (name, ''.join('%d%%{%s}' % (p, d[p]) for p in sorted(d)))

def win(name, a, b, c, d, frm, to):
    o0 = 'opacity:0;' + frm
    o1 = 'opacity:1;' + to
    return kf(name, [(0, o0), (a, o0), (b, o1), (c, o1), (d, 'opacity:0;' + to), (100, o0)])

MV = []
def mv(sel, name, extra=''):
    return '%s .ph-cine %s{animation:%s %ds %s infinite;%s}' % (S, sel, name, T0, EASE, extra)
def aw(sel, name, a, b, c, d, frm, to, extra=''):
    MV.append(win(name, a, b, c, d, frm, to))
    MV.append(mv(sel, name, extra))

# ---------------------------------------------------------------- the movie (50 s)
aw('.s-pl.a', 'm-pla', 1, 5, 97, 99, 'transform:translateY(-4em);', 'transform:none;')
aw('.s-pl.b', 'm-plb', 1, 5, 97, 99, 'transform:translateY(4em);', 'transform:none;')
aw('.s-lb', 'm-lb', 6, 9, 97, 99, 'transform:scale(.4);', 'transform:none;')
aw('.s-ins', 'm-ins', 8, 11, 28, 31, 'transform:scale(.92);', 'transform:none;')
aw('.s-d', 'm-d', 10, 13, 28, 31, 'transform:scaleY(.2);', 'transform:none;')
for i in range(9):
    aw('.s-ch i:nth-child(%d) .n' % (i + 1), 'm-neu%d' % i, 17, 20, 50 + i, 53 + i, 'transform:scale(.4);', 'transform:none;')
    aw('.s-ch i:nth-child(%d) .c' % (i + 1), 'm-chg%d' % i, 50 + i, 53 + i, 97, 99, 'transform:scale(.2);', 'transform:none;')
aw('.s-q', 'm-q', 56, 59, 97, 99, 'transform:translateX(-1em);', 'transform:none;')
aw('.s-glow', 'm-gl', 60, 68, 97, 99, '', '')
for sel in ('.s-bat', '.s-tp', '.s-tm'):
    aw(sel, 'm-bat', 30, 33, 97, 99, 'transform:translateX(-4em);', 'transform:none;')
aw('.s-w1', 'm-w1', 34, 36, 97, 99, 'transform:scaleY(0);', 'transform:none;', 'transform-origin:50% 100%;')
aw('.s-w2', 'm-w2', 36, 40, 97, 99, 'transform:scaleX(0);', 'transform:none;', 'transform-origin:0 50%;')
aw('.s-w3', 'm-w3', 40, 42, 97, 99, 'transform:scaleY(0);', 'transform:none;', 'transform-origin:50% 0;')
aw('.s-w4', 'm-w4', 34, 36, 97, 99, 'transform:scaleY(0);', 'transform:none;', 'transform-origin:50% 0;')
aw('.s-w5', 'm-w5', 36, 40, 97, 99, 'transform:scaleX(0);', 'transform:none;', 'transform-origin:0 50%;')
aw('.s-w6', 'm-w6', 40, 42, 97, 99, 'transform:scaleY(0);', 'transform:none;', 'transform-origin:50% 100%;')
aw('.s-fl', 'm-fl', 42, 44, 66, 68, '', '')
for i in range(10):
    aw('.s-f i:nth-child(%d)' % (i + 1), 'm-fd%d' % i, 68 + i // 2, 71 + i // 2, 97, 99, 'transform:scaleY(0);', 'transform:none;', 'transform-origin:50% 0;')
aw('.s-E', 'm-E', 74, 77, 97, 99, 'transform:scale(.5);', 'transform:none;')
aw('.s-net', 'm-net', 86, 89, 97, 99, 'transform:translateY(1.5em);', 'transform:none;')
aw('.s-sm', 'm-sm', 90, 94, 97, 99, 'transform:scale(.5);', 'transform:none;')
CAPS = [(1, 3, 14, 16), (17, 19, 28, 30), (31, 33, 46, 48), (49, 51, 66, 68), (69, 71, 84, 86), (87, 89, 97, 99)]
for n, (a, b, c, d) in enumerate(CAPS, 1):
    MV.append(win('m-cap%d' % n, a, b, c, d, 'transform:translateY(.5rem);', 'transform:none;'))
    MV.append('%s .ph-subs .c%d{animation:m-cap%d %ds ease infinite}' % (S, n, n, T0))
SEG = [(0, 16), (16, 30), (30, 48), (48, 68), (68, 86), (86, 100)]
ON = 'background:#E8622C;color:#fff'
OFF = 'background:rgba(255,255,255,.14);color:rgba(255,255,255,.7)'
for n, (s, e) in enumerate(SEG):
    st = [(0, ON if s == 0 else OFF)]
    if s > 0:
        st += [(s - 1, OFF), (s, ON)]
    st += [(e - 1 if e < 100 else 99, ON), (e if e < 100 else 100, OFF if e < 100 else (ON if s == 0 else OFF))]
    MV.append(kf('m-ch%d' % n, st))
    MV.append('%s .ph-chips6 span:nth-child(%d){animation:m-ch%d %ds linear infinite}' % (S, n + 1, n, T0))
MV.append(kf('m-prog', [(0, 'transform:scaleX(0)'), (100, 'transform:scaleX(1)')]))
MV.append('%s .ph-prog i{animation:m-prog %ds linear infinite}' % (S, T0))
MV.append(kf('m-dt', [(0, 'opacity:0;transform:none'), (3, 'opacity:1;transform:none'), (11, 'transform:translateY(-3.75em)'), (89, 'transform:translate(-26em,-3.75em)'), (97, 'opacity:1;transform:translate(-26em,0)'), (100, 'opacity:0;transform:translate(-26em,.4em)')]))
MV.append(kf('m-db', [(0, 'opacity:0;transform:none'), (3, 'opacity:1;transform:none'), (12, 'transform:translateY(4em)'), (88, 'transform:translate(26em,4em)'), (97, 'opacity:1;transform:translate(26em,0)'), (100, 'opacity:0;transform:translate(26em,-.4em)')]))
for i in range(5):
    MV.append('%s .s-fl.t .s-e:nth-child(%d){animation:m-dt 3s linear infinite;animation-delay:-%.1fs}' % (S, i + 1, i * 0.6))
    MV.append('%s .s-fl.b .s-e:nth-child(%d){animation:m-db 3s linear infinite;animation-delay:-%.1fs}' % (S, i + 1, i * 0.6))

# ---------------------------------------------------------------- labs (compat-safe: independent <details> rows + sibling selectors; NO :has(), NO details[name])
LAB = []
def lab(sel, body):
    LAB.append('%s %s{%s}' % (S, sel, body))
def Kf(name, steps):
    LAB.append(kf(name, steps))

# battery lab (.lb). DOM order: head, .sw (switch row), .o1 .o2 .o3 (battery rows), .ph-screen. Base state = switch OPEN.
# closed switch = .sw[open]; battery size rows only matter while the switch is closed; later row wins (o3 > o2 > o1).
B0 = '.lb '
lab(B0 + '.ph-screen .s-ch i .c', 'opacity:0;transform:scale(.3)')
lab(B0 + '.ph-screen .s-ch i .n', 'opacity:1')
lab(B0 + '.ph-screen .s-f', 'opacity:0')
lab(B0 + '.ph-screen .s-q', 'opacity:0')
lab(B0 + '.ph-screen .s-net', 'opacity:0')
lab(B0 + '.ph-screen .s-glow', 'opacity:0')
lab(B0 + '.ph-screen .s-lev', 'transform:rotate(-32deg)')
SW = '.lb .sw[open] ~ '
lab(SW + '.ph-screen .s-lev', 'transform:none')
lab(SW + '.ph-screen .s-net', 'opacity:1')
# level 1 is the default once the switch is closed
LV = {1: (2.6, '.35', '.75'), 2: (3.6, '.65', '.92'), 3: (4.8, '1', '1.08')}
def level(pre, k):
    dur, glow, qs = LV[k]
    lab(pre + '.ph-screen .s-fl', 'animation:lab-fl%d %.1fs linear forwards' % (k, dur))
    lab(pre + '.ph-screen .s-glow', 'opacity:' + glow)
    lab(pre + '.ph-screen .s-q', 'opacity:1')
    lab(pre + '.ph-screen .s-q b', 'transform:scale(%s)' % qs)
    lab(pre + '.ph-screen .s-ch i .c', 'opacity:1;transform:none')
    lab(pre + '.ph-screen .s-ch i .n', 'opacity:0')
    lab(pre + '.ph-screen .s-f', 'opacity:1')
    lab(pre + '.ph-screen .s-f i', 'opacity:1')
    if k == 1:
        lab(pre + '.ph-screen .s-ch i:not(:nth-child(3n+2)) .c', 'opacity:0;transform:scale(.3)')
        lab(pre + '.ph-screen .s-ch i:not(:nth-child(3n+2)) .n', 'opacity:1')
        lab(pre + '.ph-screen .s-f i:not(:nth-child(4n+2))', 'opacity:0')
    if k == 2:
        lab(pre + '.ph-screen .s-ch i:nth-child(3n) .c', 'opacity:0;transform:scale(.3)')
        lab(pre + '.ph-screen .s-ch i:nth-child(3n) .n', 'opacity:1')
        lab(pre + '.ph-screen .s-f i:nth-child(3n)', 'opacity:0')
for k in (1, 2, 3):
    Kf('lab-fl%d' % k, [(0, 'opacity:0'), (10, 'opacity:1'), (80, 'opacity:1'), (100, 'opacity:0')])
level(SW, 1)
for k in (1, 2, 3):
    level('.lb .sw[open] ~ .o%d[open] ~ ' % k, k)

# parts lab (.lp): rows o1 plate a, o2 plate b, o3 insulator, o4 area, o5 distance; rows come BEFORE the screen
P = '.lp .o%d[open] ~ '
lab((P % 1) + '.ph-screen .s-hl.a', 'opacity:1')
lab((P % 1) + '.ph-screen .s-glow.a', 'opacity:1')
lab((P % 1) + '.ph-screen .s-lb.a b', 'transform:scale(1.35)')
lab((P % 2) + '.ph-screen .s-hl.b', 'opacity:1')
lab((P % 2) + '.ph-screen .s-glow.b', 'opacity:1')
lab((P % 2) + '.ph-screen .s-lb.b b', 'transform:scale(1.35)')
lab((P % 3) + '.ph-screen .s-gap', 'opacity:1')
lab((P % 3) + '.ph-screen .s-ins', 'opacity:1')
lab((P % 4) + '.ph-screen .s-A1', 'opacity:1')
lab((P % 4) + '.ph-screen .s-A2', 'opacity:1')
lab((P % 4) + '.ph-screen .s-pl', 'filter:brightness(1.2)')
lab((P % 5) + '.ph-screen .s-d', 'opacity:1;animation:pt-pulse 1.1s ease-in-out infinite')
Kf('pt-pulse', [(0, 'transform:scale(1)'), (50, 'transform:scale(1.18)'), (100, 'transform:scale(1)')])

# distance lab (.ld): rows o1..o4 BEFORE the screen; o1 is the base state; later row wins (o4 > o3 > o2)
lab('.ld .ph-screen .s-dl1', 'opacity:1')
for k, g in ((2, 3.6), (3, 9), (4, 18)):
    pre = '.ld .o%d[open] ~ ' % k
    lab(pre + '.ph-screen .s-dist', '--g:%s' % g)
    lab(pre + '.ph-screen .s-dl%d' % k, 'opacity:1')
    for j in range(1, k):
        lab(pre + '.ph-screen .s-dl%d' % j, 'opacity:0')

# the video: pause button is a <details> that comes BEFORE the stage; open = paused
lab('.ph-pausebtn[open] ~ .ph-cine-screen *', 'animation-play-state:paused!important')
lab('.ph-pausebtn[open] ~ .ph-cine-bar *', 'animation-play-state:paused!important')
lab('.ph-pausebtn[open] ~ .ph-chips6 *', 'animation-play-state:paused!important')

DYN = '\n'.join(MV + LAB)

# ---------------------------------------------------------------- static
STATIC = r'''
@S .ph-lesson{--ink:#0F1B3D;--muted:#566180;--paper:#F4F7FF;--card:#FFFFFF;--line:#DCE5F8;--pos:#E8622C;--posd:#B8431A;--neg:#1F6FEB;--negd:#1448A3;--navy:#0B1D4D;--mint:#0E8F6E;max-width:44rem;margin:0 auto;padding:0 1rem 3rem;font-family:"IBM Plex Sans Arabic","IBM Plex Sans",system-ui,sans-serif;color:var(--ink);line-height:1.85;background:var(--paper)}
@S .ph-ar{direction:rtl;text-align:right}
@S .ph-en{direction:ltr;text-align:left}
@S .ph-hero{position:relative;overflow:hidden;text-align:center;color:#fff;padding:2.3rem 1.2rem 1.8rem;border-radius:1.6rem;margin:1rem 0 1.4rem;background:radial-gradient(circle at 12% 12%,rgba(255,154,92,.38),transparent 38%),radial-gradient(circle at 90% 90%,rgba(90,162,255,.42),transparent 42%),linear-gradient(135deg,#0B1D4D 0%,#14409C 55%,#1F6FEB 100%);box-shadow:0 18px 40px -18px rgba(11,29,77,.65)}
@S .ph-badge{display:inline-block;font-size:.76rem;padding:.3rem .9rem;border-radius:999px;margin-bottom:.8rem;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.35)}
@S .ph-title{font-size:2rem;font-weight:800;line-height:1.35;margin:0 0 .45rem}
@S .ph-sub{font-size:.95rem;opacity:.94;max-width:30rem;margin:0 auto 1.1rem}
@S .ph-art{display:flex;align-items:center;justify-content:center;gap:.45rem;height:5.2rem;margin:0 0 1rem}
@S .ph-art .hp{width:2.1rem;height:100%;border-radius:.5rem;display:flex;flex-direction:column;align-items:center;justify-content:space-around;color:#fff;font-weight:800;font-size:1rem;animation:ph-glow 2.8s ease-in-out infinite}
@S .ph-art .pos{background:linear-gradient(180deg,#FFA469,#E8622C);box-shadow:0 0 22px rgba(232,98,44,.6)}
@S .ph-art .neg{background:linear-gradient(180deg,#6FB0FF,#1F6FEB);box-shadow:0 0 22px rgba(31,111,235,.7);animation-delay:-1.4s}
@S .ph-art .hp i{font-style:normal;line-height:1}
@S .ph-art .hg{width:7rem;height:100%;display:flex;flex-direction:column;justify-content:space-around}
@S .ph-art .hg b{display:block;height:3px;border-radius:2px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.95) 0 .5rem,transparent .5rem .9rem);background-size:.9rem 3px;animation:ph-flow 1s linear infinite}
@S .ph-ar .ph-art .hg b{animation-direction:reverse}
@S .ph-meta{display:flex;gap:1.1rem;justify-content:center;font-size:.82rem;flex-wrap:wrap}
@keyframes ph-glow{0%,100%{filter:brightness(1)}50%{filter:brightness(1.22)}}
@keyframes ph-flow{from{background-position:0 0}to{background-position:.9rem 0}}
@keyframes ph-blink{0%,100%{opacity:1}50%{opacity:.25}}
@keyframes ph-pop{from{opacity:0;transform:translateY(.4rem)}to{opacity:1;transform:none}}
@S .ph-objectives{background:var(--card);border:1px solid var(--line);border-radius:1.1rem;padding:1.1rem 1.3rem;margin:1.2rem 0}
@S .ph-eyebrow{font-size:.78rem;color:var(--muted);margin:0 0 .6rem;font-weight:700}
@S .ph-obj{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:.45rem;font-size:.95rem}
@S .ph-obj li{padding-inline-start:1.6rem;position:relative}
@S .ph-obj li::before{content:"\26A1";position:absolute;inset-inline-start:0;color:var(--pos)}
@S .ph-slot{margin:1rem 0}
@S .ph-slot p{margin:0 0 .75rem;font-size:.99rem;line-height:1.9;color:var(--ink);white-space:pre-wrap}
@S .ph-sec{margin:2.4rem 0 .8rem}
@S .ph-sec-head{display:flex;align-items:center;gap:.75rem;margin-bottom:.45rem}
@S .ph-num{flex:none;width:2.4rem;height:2.4rem;border-radius:.8rem;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:.9rem;background:linear-gradient(135deg,var(--pos),var(--neg))}
@S .ph-h2{font-size:1.22rem;font-weight:800;margin:0;line-height:1.4}
@S .ph-tags{display:flex;gap:.4rem;flex-wrap:wrap;margin:0 0 .7rem}
@S .ph-tag{font-size:.7rem;font-weight:700;padding:.15rem .65rem;border-radius:999px}
@S .ph-tag.book{background:rgba(31,111,235,.1);color:var(--negd)}
@S .ph-tag.extra{background:rgba(232,98,44,.12);color:var(--posd)}

@S .s-st{position:relative;width:60em;height:34em;margin:0 auto;font-size:min(calc((100vw - 4.2rem)/60),.66rem);color:#fff;direction:ltr;border-radius:1.2em;overflow:hidden;background:radial-gradient(circle at 18% 8%,#22357a 0,#0c1738 55%,#080f26 100%);line-height:1.2}
@S .s-st::before{content:"";position:absolute;inset:0;background:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px) 0 0/2.5em 2.5em,linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px) 0 0/2.5em 2.5em}
@S .s-st>*{position:absolute}
@S .s-st b,@S .s-st i,@S .s-st u{font-style:normal;font-weight:700;text-decoration:none}
@S .s-pl{left:16em;width:36em;height:2.4em;border-radius:.5em;background:linear-gradient(180deg,#f6f9ff,#b3bfdc 55%,#8190b8);box-shadow:0 .3em 1em rgba(0,0,0,.45),inset 0 .1em 0 #fff}
@S .s-pl.a{top:9em}
@S .s-pl.b{top:22.6em}
@S .s-glow,@S .s-hl{left:16em;width:36em;height:2.4em;border-radius:.5em;opacity:1;pointer-events:none}
@S .s-glow.a{top:9em;box-shadow:0 0 1.6em .3em rgba(255,122,61,.75)}
@S .s-glow.b{top:22.6em;box-shadow:0 0 1.6em .3em rgba(59,134,255,.8)}
@S .s-hl{opacity:0;border:.25em solid #ffd166;box-shadow:0 0 1.4em rgba(255,209,102,.8);transition:opacity .35s}
@S .s-hl.a{top:8.8em}
@S .s-hl.b{top:22.4em}
@S .s-lb{width:2.6em;height:2.6em;border-radius:50%;background:rgba(255,255,255,.14);border:.15em solid rgba(255,255,255,.55);display:flex;align-items:center;justify-content:center;left:11.6em}
@S .s-lb b{font-size:1.9em;line-height:1;transition:transform .3s}
@S .s-lb.a{top:9.1em}
@S .s-lb.b{top:22.7em}
@S .s-ch{left:16em;width:36em;height:2.2em;display:flex;justify-content:space-around;padding:0 .9em;box-sizing:border-box}
@S .s-ch.a{top:9.1em}
@S .s-ch.b{top:22.7em}
@S .s-ch i{position:relative;width:2.2em;height:2.2em;display:block}
@S .s-ch i b{position:absolute;inset:0;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:1.55em;line-height:1}
@S .s-ch i .n{opacity:0;background:rgba(255,255,255,.12);border:.06em solid rgba(255,255,255,.3);color:#aebbe6;font-size:1.25em}
@S .s-ch.a i .c{background:radial-gradient(circle at 35% 30%,#ffc29a,#ff7a3d 55%,#c44a14);box-shadow:0 0 .9em rgba(255,122,61,.85)}
@S .s-ch.b i .c{background:radial-gradient(circle at 35% 30%,#a9ccff,#3b86ff 55%,#1a4fb3);box-shadow:0 0 .9em rgba(59,134,255,.9)}
@S .s-q{left:53em;width:6.5em;height:2.2em}
@S .s-q b{display:block;font-size:2.1em;line-height:1;transition:transform .4s}
@S .s-q.a{top:9.1em;color:#ff9a63}
@S .s-q.b{top:22.7em;color:#6aa7ff}
@S .s-f{left:16em;top:11.4em;width:36em;height:11.2em;display:flex;justify-content:space-around;padding:0 1.5em;box-sizing:border-box}
@S .s-f i{position:relative;display:block;width:.32em;height:100%;border-radius:1em;background:linear-gradient(180deg,rgba(53,208,127,.15),#35d07f)}
@S .s-f i::after{content:"";position:absolute;bottom:-.1em;left:50%;margin-left:-.55em;border:.55em solid transparent;border-top:.9em solid #35d07f;border-bottom:0}
@S .s-E{left:34.2em;top:15.4em;background:#0c1738;border-radius:.4em;padding:0 .4em}
@S .s-E b{font-size:2.4em;color:#35d07f;font-family:Georgia,serif;font-style:italic;text-shadow:0 0 .6em rgba(53,208,127,.8)}
@S .s-d{left:54.6em;top:11.4em;height:11.2em;width:4em}
@S .s-d .ln{position:absolute;left:1em;top:0;bottom:0;width:.25em;background:#ffd166}
@S .s-d .t1,@S .s-d .t2{position:absolute;left:.35em;width:1.55em;height:.25em;background:#ffd166}
@S .s-d .t1{top:0}
@S .s-d .t2{bottom:0}
@S .s-d .tx{position:absolute;left:1.7em;top:50%;margin-top:-1.4em;font-size:2.2em;color:#ffd166;font-family:Georgia,serif;font-style:italic}
@S .s-ins{left:24em;top:14.7em;width:20em;height:5.6em;border:.2em dashed rgba(255,255,255,.55);border-radius:1em;display:flex;align-items:center;justify-content:center;opacity:0}
@S .s-ins b{font-size:2em;color:#dbe4ff;direction:rtl}
@S .s-bat{left:3em;top:11em;width:11em;height:12em;border-radius:1.2em;overflow:hidden;background:linear-gradient(90deg,#252d4d,#3c4876 50%,#252d4d);box-shadow:0 .4em 1.2em rgba(0,0,0,.5),inset 0 0 0 .15em rgba(255,255,255,.12)}
@S .s-bat::before{content:"";position:absolute;left:0;right:0;top:0;height:3.3em;background:linear-gradient(180deg,#ff8a50,#e8622c)}
@S .s-bat::after{content:"";position:absolute;left:0;right:0;bottom:0;height:3.3em;background:linear-gradient(180deg,#4b92ff,#1f6feb)}
@S .s-bat b{position:absolute;left:0;right:0;text-align:center;z-index:1;line-height:1}
@S .s-bat .p{top:.65em;font-size:2.4em}
@S .s-bat .m{bottom:.65em;font-size:2.4em}
@S .s-bat .t{top:50%;margin-top:-.6em;font-size:1.7em;color:#cfd9f7;direction:rtl}
@S .s-tp,@S .s-tm{left:7.5em;width:2em;height:2em;background:#cfd8f0}
@S .s-tp{top:9em;border-radius:.3em .3em 0 0}
@S .s-tm{top:23em;border-radius:0 0 .3em .3em}
@S .s-w{background:linear-gradient(180deg,#e9efff,#9aabdc);border-radius:.2em}
@S .s-w1{left:8.25em;top:5em;width:.5em;height:4em}
@S .s-w2{left:8.25em;top:5em;width:26.25em;height:.5em}
@S .s-w2a{left:8.25em;top:5em;width:9em;height:.5em}
@S .s-w2b{left:25.5em;top:5em;width:9em;height:.5em}
@S .s-w3{left:34.25em;top:5em;width:.5em;height:4.1em}
@S .s-w4{left:8.25em;top:25em;width:.5em;height:4em}
@S .s-w5{left:8.25em;top:28.75em;width:26.25em;height:.5em}
@S .s-w6{left:34.25em;top:24.9em;width:.5em;height:4.1em}
@S .s-lev{left:17.25em;top:4.9em;width:8.5em;height:.7em;border-radius:.3em;background:linear-gradient(180deg,#ffd166,#e0a52c);transform-origin:0 50%;transition:transform .5s cubic-bezier(.3,1.4,.5,1)}
@S .s-pin{width:1.3em;height:1.3em;border-radius:50%;background:#ffd166;top:4.6em}
@S .s-pin.p1{left:16.6em}
@S .s-pin.p2{left:25.1em}
@S .s-fl{left:0;top:0;width:60em;height:34em;opacity:0;pointer-events:none}
@S .s-fl .s-e{position:absolute;width:1.5em;height:1.5em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#bcd6ff,#3b86ff 60%,#1a4fb3);box-shadow:0 0 .8em rgba(59,134,255,.95);display:flex;align-items:center;justify-content:center;font-size:1.1em;opacity:0}
@S .s-fl.t .s-e{left:33.75em;top:8.25em}
@S .s-fl.b .s-e{left:7.75em;top:24.25em}
@S .s-net{left:37em;top:27.6em;width:21em;height:4.4em;border-radius:2.2em;background:rgba(255,255,255,.1);border:.15em solid rgba(255,255,255,.32);display:flex;align-items:center;justify-content:center}
@S .s-net b{font-size:1.9em;color:#ffd166}
@S .s-sm{left:39em;top:.8em;width:18em;height:6em}
@S .s-sm i{position:absolute;background:#fff;border-radius:.3em;box-shadow:0 0 .8em rgba(255,255,255,.6)}
@S .s-sm .l1{left:0;top:2.8em;width:6em;height:.45em}
@S .s-sm .p1{left:6em;top:.4em;width:.55em;height:5.3em;background:#ffd166}
@S .s-sm .p2{left:8.1em;top:.4em;width:.55em;height:5.3em;background:#ffd166}
@S .s-sm .l2{left:8.65em;top:2.8em;width:6em;height:.45em}
@S .s-gap{left:16em;top:11.4em;width:36em;height:11.2em;opacity:0;background:repeating-linear-gradient(45deg,rgba(255,255,255,.1) 0 .8em,transparent .8em 1.6em);border:.2em dashed rgba(255,255,255,.5);transition:opacity .35s}
@S .s-A1,@S .s-A2{left:16em;width:36em;height:2.2em;opacity:0;transition:opacity .35s}
@S .s-A1{top:6.8em}
@S .s-A2{top:26.4em}
@S .s-A1 i,@S .s-A2 i{position:absolute;left:0;right:0;top:1em;height:.25em;background:#ffd166}
@S .s-A1 b,@S .s-A2 b{position:absolute;left:50%;top:-.3em;margin-left:-1.3em;width:2.6em;text-align:center;background:#0c1738;color:#ffd166;font-size:2.1em;font-family:Georgia,serif;font-style:italic}

@S .ph-cine{display:grid;grid-template-columns:minmax(0,1fr);direction:ltr;position:relative;background:#0A1330;border-radius:1.4rem;padding:.7rem .7rem .8rem;margin:1.2rem 0 2rem;box-shadow:0 18px 40px -20px rgba(11,29,77,.85);color:#fff}
@S .ph-cine>*{grid-column:1}
@S .ph-cine-top{grid-row:1;direction:rtl;display:flex;align-items:center;gap:.5rem;font-size:.82rem;padding:.2rem .4rem .6rem;color:#cdd6f4}
@S .ph-cine-top b{color:#fff}
@S .ph-rec{width:.55rem;height:.55rem;border-radius:50%;background:#ff5a5f;animation:ph-blink 1.4s infinite}
@S .ph-dur{margin-inline-start:auto;font-size:.75rem;opacity:.8}
@S .ph-cine-screen{grid-row:2}
@S .ph-subs{direction:rtl;display:grid;min-height:4.8rem;padding:.8rem .8rem .2rem;text-align:center}
@S .ph-subs p{grid-area:1/1;margin:0;font-size:.95rem;line-height:1.75;color:#fff;opacity:0}
@S .ph-cine-bar{grid-row:3;display:flex;align-items:center;gap:.7rem;padding:.5rem .4rem 0 .4rem;direction:ltr}
@S .ph-pausebtn{grid-row:3;align-self:end;justify-self:start;margin:0 0 -.15rem .4rem;z-index:3}
@S .ph-pausebtn summary{list-style:none;flex:none;width:2.7rem;height:2.7rem;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#ff8a50,#e8622c);color:#fff;font-size:.8rem;cursor:pointer;box-shadow:0 6px 16px -6px rgba(232,98,44,.8);user-select:none}
@S .ph-pausebtn summary::before{content:"";display:block;width:.3rem;height:.95rem;border-radius:.12rem;background:#fff;box-shadow:.55rem 0 0 #fff;transform:translateX(-.27rem)}
@S .ph-pausebtn[open] summary::before{width:0;height:0;border-style:solid;border-width:.55rem 0 .55rem .95rem;border-color:transparent transparent transparent #fff;background:none;box-shadow:none;border-radius:0;transform:translateX(.12rem)}
@S .ph-pausebtn summary:focus-visible{outline:3px solid #ffd166;outline-offset:2px}
@S .ph-pausebtn summary::-webkit-details-marker{display:none}
@S .ph-prog{margin-left:3.6rem;flex:1;height:.35rem;border-radius:999px;background:rgba(255,255,255,.18);overflow:hidden}
@S .ph-prog i{display:block;height:100%;transform-origin:0 50%;background:linear-gradient(90deg,#ff8a50,#6fb0ff)}
@S .ph-ar .ph-prog i{transform-origin:100% 50%}
@S .ph-chips6{grid-row:4;display:flex;gap:.3rem;padding:.65rem .2rem 0;flex-wrap:wrap;justify-content:center}
@S .ph-chips6 span{font-size:.7rem;padding:.2rem .6rem;border-radius:999px;background:rgba(255,255,255,.14);color:rgba(255,255,255,.7)}
@S .ph-script{grid-row:5;display:none;margin:.6rem 0 0;padding-inline-start:1.3rem;font-size:.9rem;color:#dbe4ff}

@S .ph-lab{display:flex;flex-direction:column;gap:.55rem;background:var(--card);border:1px solid var(--line);border-radius:1.3rem;padding:.9rem;margin:1.2rem 0;box-shadow:0 10px 24px -18px rgba(11,29,77,.5)}
@S .ph-lab-head{order:-2;display:flex;align-items:center;gap:.55rem;font-weight:800;font-size:.98rem;margin:0 0 .3rem}
@S .ph-lab-head em{font-style:normal;font-size:1.25rem}
@S .pt{margin:0}
@S .pt summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:.6rem;min-height:2.9rem;padding:.35rem 1rem;border:1.5px solid var(--line);border-radius:.95rem;font-weight:700;font-size:.97rem;background:var(--card);transition:border-color .2s,transform .2s}
@S .pt summary::-webkit-details-marker{display:none}
@S .pt summary:hover{border-color:var(--neg);transform:translateY(-1px)}
@S .pt summary::after{content:"";margin-inline-start:auto;width:.55rem;height:.55rem;border:solid var(--neg);border-width:0 0 2.5px 2.5px;transform:rotate(-45deg);transition:transform .25s}
@S .pt summary:focus-visible{outline:3px solid #ffd166;outline-offset:2px}
@S .pt[open] summary{background:linear-gradient(135deg,#1F6FEB,#1448A3);color:#fff;border-color:transparent}
@S .pt[open] summary::after{border-color:#fff;transform:rotate(135deg)}
@S .pt .note{padding:.7rem 1rem .5rem;font-size:.95rem;line-height:1.85;animation:ph-pop .3s ease}
@S .ph-screen{order:-1;border-radius:1rem;overflow:hidden;background:#0A1330;padding:.4rem}
@S .ph-hint{order:5;font-size:.78rem;color:var(--muted);margin:.5rem 0 0}
@S .s-lab .s-ch i b,@S .s-lab .s-f i,@S .s-lab .s-glow{transition:opacity .5s,transform .5s}
@S .s-dist{--g:1.8}
@S .s-dist .pa,@S .s-dist .pb{left:16em;width:36em;height:2.4em;border-radius:.5em;background:linear-gradient(180deg,#f6f9ff,#b3bfdc 55%,#8190b8);box-shadow:0 .3em 1em rgba(0,0,0,.45),inset 0 .1em 0 #fff;transition:top .6s}
@S .s-dist .pa{top:calc((34 - 4.8 - var(--g))/2*1em)}
@S .s-dist .pb{top:calc(((34 - 4.8 - var(--g))/2 + 2.4 + var(--g))*1em)}
@S .s-dist .df{left:16em;top:calc(((34 - 4.8 - var(--g))/2 + 2.4)*1em);width:36em;height:calc(var(--g)*1em);display:flex;justify-content:space-around;padding:0 1.2em;box-sizing:border-box;transition:top .6s,height .6s}
@S .s-dist .df i{position:relative;display:block;width:.28em;height:100%;border-radius:1em;background:linear-gradient(180deg,rgba(53,208,127,.2),#35d07f)}
@S .s-dist .df i::after{content:"";position:absolute;bottom:-.05em;left:50%;margin-left:-.45em;border:.45em solid transparent;border-top:.75em solid #35d07f;border-bottom:0}
@S .s-dist .fr{top:calc(((34 - 4.8 - var(--g))/2 + 2.4)*1em);height:calc(var(--g)*1em);width:calc(var(--g)*.34em);border:.28em solid #35d07f;border-radius:50%;transition:top .6s,height .6s,width .6s,left .6s;opacity:.85}
@S .s-dist .fr.l{left:calc(16em - var(--g)*.34em);border-right:0;border-radius:100% 0 0 100%/50% 0 0 50%}
@S .s-dist .fr.r{left:52em;border-left:0;border-radius:0 100% 100% 0/0 50% 50% 0}
@S .s-dist .dd{left:54.6em;top:calc(((34 - 4.8 - var(--g))/2 + 2.4)*1em);height:calc(var(--g)*1em);width:4em;transition:top .6s,height .6s}
@S .s-dist .dd .ln{position:absolute;left:1em;top:0;bottom:0;width:.25em;background:#ffd166}
@S .s-dist .dd .t1,@S .s-dist .dd .t2{position:absolute;left:.35em;width:1.55em;height:.25em;background:#ffd166}
@S .s-dist .dd .t1{top:0}
@S .s-dist .dd .t2{bottom:0}
@S .s-dl{left:2em;top:2em;opacity:0;transition:opacity .4s;background:rgba(255,209,102,.14);border:.15em solid #ffd166;border-radius:.8em;padding:.3em 1em}
@S .s-dl b{font-size:2.2em;color:#ffd166}
@S .s-wd{left:16em;top:30.2em;width:36em;height:2.4em}
@S .s-wd i{position:absolute;left:0;right:0;top:1em;height:.25em;background:#9fb0dd}
@S .s-wd b{position:absolute;left:50%;top:-.4em;margin-left:-3em;width:6em;text-align:center;background:#0c1738;color:#cfd9f7;font-size:1.9em}

@S .s-parts{height:26em}
@S .s-parts>*{margin-top:-5em}
@S .s-parts .s-glow{opacity:0}
@S .s-parts .s-d{opacity:.5;transition:opacity .3s}
@S .s-dist .dd .tx{position:absolute;left:1.7em;top:50%;margin-top:-1.4em;font-size:2.2em;color:#ffd166;font-family:Georgia,serif;font-style:italic}
@S .ph-det{background:var(--card);border:1px solid var(--line);border-radius:1.1rem;margin:1rem 0;overflow:hidden}
@S .ph-det summary{cursor:pointer;padding:.9rem 1rem;font-weight:800;font-size:.95rem;list-style:none;display:flex;align-items:center;gap:.6rem;min-height:2.75rem}
@S .ph-det summary::-webkit-details-marker{display:none}
@S .ph-det summary::before{content:"\1F914";font-size:1.2rem}
@S .ph-det[open] summary{background:rgba(232,98,44,.08)}
@S .ph-det-body{padding:.4rem 1rem 1rem;font-size:.96rem}
@S .ph-att{position:relative;height:5.2rem;margin:.6rem 0 .2rem;background:#0A1330;border-radius:.9rem;overflow:hidden;direction:ltr}
@S .ph-att b{position:absolute;top:50%;margin-top:-1.1rem;width:2.2rem;height:2.2rem;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-size:1.2rem}
@S .ph-att .ap{left:18%;background:radial-gradient(circle at 35% 30%,#ffc29a,#ff7a3d 55%,#c44a14);animation:ph-ap 2.4s ease-in-out infinite}
@S .ph-att .an{right:18%;background:radial-gradient(circle at 35% 30%,#a9ccff,#3b86ff 55%,#1a4fb3);animation:ph-an 2.4s ease-in-out infinite}
@S .ph-att i{position:absolute;left:30%;right:30%;top:50%;height:0;border-top:2px dashed rgba(255,255,255,.5)}
@keyframes ph-ap{0%,100%{transform:translateX(0)}50%{transform:translateX(2.2rem)}}
@keyframes ph-an{0%,100%{transform:translateX(0)}50%{transform:translateX(-2.2rem)}}
@S .s-sy{position:relative;width:60em;height:22em;margin:0 auto;font-size:min(calc((100vw - 4.2rem)/60),.66rem);direction:ltr;border-radius:1.2em;overflow:hidden;background:radial-gradient(circle at 18% 8%,#22357a 0,#0c1738 55%,#080f26 100%)}
@S .s-sy .g{position:absolute;left:24em;top:2em;width:12em;height:18em;animation:sy-rot 10s ease-in-out infinite}
@S .s-sy .g i{position:absolute;border-radius:.3em;background:linear-gradient(180deg,#f6f9ff,#9aabdc)}
@S .s-sy .g .w1{left:5.75em;top:0;width:.5em;height:6em}
@S .s-sy .g .w2{left:5.75em;top:12em;width:.5em;height:6em}
@S .s-sy .g .q1{left:.5em;top:6em;width:11em;height:1.1em;background:linear-gradient(180deg,#ffa469,#e8622c)}
@S .s-sy .g .q2{left:.5em;top:10.9em;width:11em;height:1.1em;background:linear-gradient(180deg,#6fb0ff,#1f6feb)}
@S .s-sy .t{position:absolute;left:0;right:0;text-align:center;font-size:2.1em;font-weight:700;color:#ffd166;opacity:0;direction:rtl}
@S .s-sy .t1{top:1.2em;animation:sy-t1 10s ease-in-out infinite}
@S .s-sy .t2{top:1.2em;animation:sy-t2 10s ease-in-out infinite}
@keyframes sy-rot{0%,12%{transform:rotate(0)}38%,82%{transform:rotate(-90deg)}98%,100%{transform:rotate(0)}}
@keyframes sy-t1{0%,10%{opacity:1}14%,92%{opacity:0}98%,100%{opacity:1}}
@keyframes sy-t2{0%,34%{opacity:0}42%,80%{opacity:1}86%,100%{opacity:0}}

@S .ph-practice{text-align:center;margin:3rem 0 1.2rem;padding:1.5rem 1rem;border-radius:1.3rem;color:#fff;background:linear-gradient(120deg,#0B1D4D,#1448A3 60%,#B8431A)}
@S .ph-practice b{display:block;font-size:1.3rem;font-weight:800;margin:0 0 .25rem}
@S .ph-practice span{font-size:.88rem;opacity:.92}
@S .ph-closing{text-align:center;margin-top:2.4rem;padding:1.9rem 1.2rem;border-radius:1.3rem;color:#fff;background:linear-gradient(120deg,#0B1D4D,#1448A3 55%,#B8431A)}
@S .ph-closing b{display:block;font-size:1.15rem;font-weight:800;margin-bottom:.3rem}
@S .ph-closing span{font-size:.86rem;opacity:.92}

@media (max-width:640px){
  @S .ph-title{font-size:1.65rem}
  @S .ph-meta{gap:.7rem;font-size:.77rem}
}
@media (prefers-reduced-motion:reduce){
  @S .ph-lesson *,@S .ph-lesson *::before,@S .ph-lesson *::after{animation:none!important;transition:none!important}
  @S .ph-subs{display:none}
  @S .ph-script{display:block}
}
'''

def build():
    css = STATIC.replace('@S', S)
    # selectors with commas: every part is already prefixed in STATIC; dynamic part is prefixed in L()/mv()
    return css + '\n' + DYN
