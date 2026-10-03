# -*- coding: utf-8 -*-
import json, sys, urllib.parse, math
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/bio'
S = '.lesson-custom-scope'

# ======================================================================= SVG sprites
def uri(svg):
    return 'url("data:image/svg+xml,%s")' % urllib.parse.quote(svg, safe="/:=;,' ()-._~!*")
def svg(w, h, body):
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d">%s</svg>' % (w, h, body)

def sp_cell():
    return svg(400, 280, '''<defs><radialGradient id="a" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="#e3f8ef"/><stop offset="1" stop-color="#86d3bb"/></radialGradient>
<radialGradient id="n" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#c8bcf8"/><stop offset="1" stop-color="#6a55c7"/></radialGradient>
<linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc07a"/><stop offset="1" stop-color="#e57f25"/></linearGradient></defs>
<path d="M58,140 C46,60 150,10 232,20 C334,32 384,92 374,162 C364,232 290,270 200,264 C108,258 66,212 58,140Z" fill="url(#a)" stroke="#2c9a83" stroke-width="6"/>
<g fill="#7ec9b3" opacity=".55"><circle cx="110" cy="70" r="5"/><circle cx="270" cy="52" r="4"/><circle cx="350" cy="150" r="5"/><circle cx="90" cy="180" r="4"/><circle cx="300" cy="245" r="4"/></g>
<circle cx="140" cy="128" r="50" fill="url(#n)" stroke="#4a39a8" stroke-width="4"/><circle cx="128" cy="116" r="15" fill="#3f2f98" opacity=".6"/>
<g fill="none" stroke="#e0a24a" stroke-width="6" stroke-linecap="round"><path d="M208,118 q16,-16 32,0 t32,0 t32,0"/><path d="M208,136 q16,-16 32,0 t32,0 t32,0"/><path d="M208,154 q16,-16 32,0 t32,0 t32,0"/></g>
<g fill="#b86f1c"><circle cx="216" cy="110" r="3"/><circle cx="240" cy="108" r="3"/><circle cx="264" cy="110" r="3"/><circle cx="288" cy="108" r="3"/></g>
<g transform="rotate(-18 262 72)"><ellipse cx="262" cy="72" rx="36" ry="17" fill="url(#m)" stroke="#a65a12" stroke-width="3"/><path d="M236,72 q9,-10 18,0 t18,0 t18,0" fill="none" stroke="#a65a12" stroke-width="3"/></g>
<g transform="rotate(14 96 214)"><ellipse cx="96" cy="214" rx="32" ry="15" fill="url(#m)" stroke="#a65a12" stroke-width="3"/><path d="M72,214 q8,-9 16,0 t16,0 t16,0" fill="none" stroke="#a65a12" stroke-width="3"/></g>
<g fill="none" stroke="#f08a6b" stroke-width="10" stroke-linecap="round"><path d="M262,208 q46,-26 92,0"/><path d="M268,226 q40,-22 80,0"/><path d="M274,243 q34,-18 68,0"/></g>''')

def sp_neu():
    return svg(220, 220, '''<defs><radialGradient id="a" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="#fff0f8"/><stop offset="1" stop-color="#f3a6cf"/></radialGradient></defs>
<path d="M110,8 C168,6 212,52 212,112 C212,172 168,214 108,212 C48,210 8,168 10,108 C12,50 56,10 110,8Z" fill="url(#a)" stroke="#c9569a" stroke-width="5"/>
<g fill="#c46aa6" opacity=".55"><circle cx="40" cy="70" r="4"/><circle cx="60" cy="170" r="4"/><circle cx="170" cy="60" r="4"/><circle cx="178" cy="160" r="4"/><circle cx="120" cy="190" r="3"/><circle cx="30" cy="120" r="3"/></g>
<g fill="#6d3fc8" stroke="#4a2a9c" stroke-width="3"><circle cx="80" cy="96" r="24"/><circle cx="118" cy="120" r="26"/><circle cx="92" cy="146" r="22"/></g>
<g stroke="#4a2a9c" stroke-width="12" stroke-linecap="round"><path d="M92,104 L106,114"/><path d="M108,140 L98,142"/></g>''')

def sp_bac():
    return svg(140, 60, '''<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9f99d"/><stop offset="1" stop-color="#65a30d"/></linearGradient></defs>
<g stroke="#3f6212" stroke-width="3" fill="none" stroke-linecap="round"><path d="M110,30 q14,-14 28,0"/><path d="M108,24 q12,-10 24,-6"/><path d="M108,36 q12,10 24,6"/></g>
<rect x="6" y="12" width="104" height="36" rx="18" fill="url(#a)" stroke="#3f6212" stroke-width="4"/><g fill="#4d7c0f" opacity=".6"><circle cx="34" cy="30" r="4"/><circle cx="60" cy="26" r="3"/><circle cx="82" cy="33" r="4"/></g>''')

def sp_tadbody():
    return svg(170, 110, '''<defs><radialGradient id="a" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#9bc06b"/><stop offset="1" stop-color="#456b2c"/></radialGradient></defs>
<ellipse cx="86" cy="58" rx="78" ry="44" fill="url(#a)" stroke="#2f4d1d" stroke-width="4"/><ellipse cx="86" cy="76" rx="52" ry="22" fill="#d9e7a8" opacity=".55"/>
<circle cx="52" cy="40" r="11" fill="#fff" stroke="#2f4d1d" stroke-width="3"/><circle cx="55" cy="41" r="5.5" fill="#1b2a10"/><g fill="#2f4d1d" opacity=".4"><circle cx="100" cy="36" r="5"/><circle cx="120" cy="52" r="4"/><circle cx="90" cy="54" r="4"/></g>''')

def sp_tail():
    return svg(220, 70, '''<defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5f8a3c"/><stop offset="1" stop-color="#b9d68a"/></linearGradient></defs>
<path d="M0,35 C40,4 130,2 218,34 C130,66 40,68 0,35Z" fill="url(#a)" stroke="#2f4d1d" stroke-width="4"/><path d="M10,35 C70,30 140,32 200,34" fill="none" stroke="#2f4d1d" stroke-width="3" opacity=".5"/>''')

def sp_legs():
    return svg(150, 100, '''<g fill="#6f9a45" stroke="#2f4d1d" stroke-width="4" stroke-linejoin="round"><path d="M20,10 C50,10 66,30 62,52 L98,74 L88,86 L48,70 C24,62 8,40 20,10Z"/><path d="M100,10 C128,12 142,34 136,54 L146,84 L132,90 L112,64 C94,52 86,30 100,10Z"/></g>''')

def sp_fig():
    return svg(600, 420, '''<defs><radialGradient id="a" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#e8f9f1"/><stop offset="1" stop-color="#92d6c0"/></radialGradient>
<radialGradient id="n" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#cbbffa"/><stop offset="1" stop-color="#6652c6"/></radialGradient>
<radialGradient id="l" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#ffe3a8"/><stop offset="1" stop-color="#f59e0b"/></radialGradient></defs>
<path d="M30,210 C20,90 150,10 300,18 C450,26 580,90 572,230 C566,350 470,408 300,410 C130,412 36,340 30,210Z" fill="url(#a)" stroke="#2c9a83" stroke-width="7"/>
<g fill="#f08a6b" opacity=".95"><g fill="none" stroke="#e8744f" stroke-width="13" stroke-linecap="round"><path d="M330,96 q70,-32 140,0"/><path d="M338,120 q62,-28 124,0"/><path d="M346,144 q54,-24 108,0"/><path d="M354,168 q46,-20 92,0"/></g></g>
<g fill="#f6b7a3" stroke="#e8744f" stroke-width="3"><circle cx="500" cy="150" r="11"/><circle cx="520" cy="178" r="9"/><circle cx="486" cy="190" r="8"/></g>
<g fill="url(#l)" stroke="#a65a0c" stroke-width="4"><circle cx="130" cy="150" r="34"/><circle cx="196" cy="116" r="20"/><circle cx="92" cy="226" r="18"/></g>
<g fill="#7c3a06"><circle cx="118" cy="140" r="3.5"/><circle cx="140" cy="146" r="3.5"/><circle cx="128" cy="164" r="3.5"/><circle cx="146" cy="162" r="3.5"/><circle cx="112" cy="156" r="3.5"/><circle cx="190" cy="110" r="3"/><circle cx="202" cy="120" r="3"/></g>
<g fill="#f6b7a3" stroke="#e8744f" stroke-width="3"><circle cx="262" cy="94" r="10"/><circle cx="290" cy="126" r="8"/></g>
<g fill="none" stroke="#d9a23f" stroke-width="9" stroke-linecap="round"><path d="M70,300 q20,-26 40,0 t40,0 t40,0"/><path d="M76,326 q18,-24 36,0 t36,0 t36,0"/><path d="M82,352 q16,-22 32,0 t32,0 t32,0"/></g>
<circle cx="300" cy="400" r="86" fill="url(#n)" stroke="#4a39a8" stroke-width="5"/><circle cx="280" cy="378" r="22" fill="#3f2f98" opacity=".55"/>
<g fill="none" stroke="#c99a3b" stroke-width="12" stroke-linecap="round"><path d="M400,300 q56,-14 120,6"/><path d="M394,328 q60,-14 134,8"/><path d="M392,356 q62,-12 138,12"/><path d="M398,384 q60,-10 126,12"/></g>
<g fill="#8a5a12"><circle cx="410" cy="294" r="3.5"/><circle cx="440" cy="288" r="3.5"/><circle cx="470" cy="290" r="3.5"/><circle cx="500" cy="296" r="3.5"/><circle cx="414" cy="322" r="3.5"/><circle cx="446" cy="320" r="3.5"/><circle cx="480" cy="324" r="3.5"/><circle cx="516" cy="330" r="3.5"/><circle cx="420" cy="350" r="3.5"/><circle cx="458" cy="348" r="3.5"/><circle cx="498" cy="354" r="3.5"/></g>''')

# ======================================================================= keyframe helpers
T0 = 50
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
EASE = 'cubic-bezier(.25,.8,.25,1)'
def aw(sel, name, a, b, c, d, frm, to, extra=''):
    MV.append(win(name, a, b, c, d, frm, to))
    MV.append('%s .bc %s{animation:%s %ds %s infinite;%s}' % (S, sel, name, T0, EASE, extra))
def raw(sel, name, steps, extra=''):
    MV.append(kf(name, steps))
    MV.append('%s .bc %s{animation:%s %ds %s infinite;%s}' % (S, sel, name, T0, EASE, extra))
H = 'opacity:0;'

# scene 1: the cell and its lysosomes (0-8 s)
aw('.b-cell', 'b-cell', 1, 5, 15, 17, 'transform:scale(.9);', 'transform:none;')
for i in range(5):
    aw('.b-ly%d' % (i + 1), 'b-ly%d' % (i + 1), 6 + i, 9 + i, 15, 17, 'transform:scale(.2);', 'transform:none;')
aw('.b-tag1', 'b-tag1', 9, 12, 15, 17, 'transform:translateY(-1em);', 'transform:none;')
# scene 2: one big lysosome (8-16 s)
aw('.b-big', 'b-big', 17, 21, 31, 33, 'transform:scale(.6);', 'transform:none;')
for i in range(14):
    aw('.b-en%d' % i, 'b-en%d' % i, 20 + i // 2, 22 + i // 2, 31, 33, 'transform:scale(0);', 'transform:none;')
aw('.b-tagm', 'b-tagm', 22, 25, 31, 33, 'transform:translateX(-1em);', 'transform:none;')
aw('.b-tagn', 'b-tagn', 26, 29, 31, 33, 'transform:translateX(1em);', 'transform:none;')
# scene 3: a neutrophil engulfs a microbe (16-26 s)
aw('.b-neu', 'b-neu', 33, 36, 51, 53, 'transform:scale(.8);', 'transform:none;')
raw('.b-bac', 'b-bac', [(0, H), (37, H), (38, 'opacity:1;transform:none'), (43, 'opacity:1;transform:translateX(-22em)'), (46, 'opacity:1;transform:translateX(-27em)'), (50, 'opacity:0;transform:translateX(-27em) scale(.2)'), (100, H)])
aw('.b-vac', 'b-vac', 43, 44, 50, 52, 'transform:scale(.5);', 'transform:none;')
raw('.b-lyt', 'b-lyt', [(0, H), (40, H), (41, 'opacity:1;transform:none'), (47, 'opacity:1;transform:translate(10em,5.5em)'), (49, 'opacity:0;transform:translate(10em,5.5em) scale(1.6)'), (100, H)])
aw('.b-tag3', 'b-tag3', 34, 37, 51, 53, 'transform:translateY(1em);', 'transform:none;')
# scene 4: cleaning the cytoplasm (26-33 s)
aw('.b-patch', 'b-patch', 52, 54, 65, 67, 'transform:scale(.92);', 'transform:none;')
aw('.b-lyc', 'b-lyc', 52, 55, 65, 67, 'transform:scale(.5);', 'transform:none;')
for k, (x, y) in enumerate([(14, 8), (15, 24), (44, 9), (45, 24)]):
    dx, dy = 30 - x - 1.5, 17 - y - 1
    raw('.b-it%d' % (k + 1), 'b-it%d' % (k + 1), [(0, H), (52, H), (54, 'opacity:1;transform:none'), (56, 'opacity:1;transform:none'), (62, 'opacity:1;transform:translate(%.1fem,%.1fem) scale(.2)' % (dx, dy)), (63, 'opacity:0;transform:translate(%.1fem,%.1fem) scale(.1)' % (dx, dy)), (100, H)])
aw('.b-tag4', 'b-tag4', 53, 56, 65, 67, 'transform:translateY(1em);', 'transform:none;')
# scene 5: tadpole -> frog, and a tail cell digesting itself (33-42 s)
aw('.b-tad', 'b-tad', 67, 69, 82, 84, 'transform:translateX(-2em);', 'transform:none;')
raw('.b-tail', 'b-tail', [(0, H), (67, H), (69, 'opacity:1;transform:scaleX(1)'), (73, 'opacity:1;transform:scaleX(1)'), (79, 'opacity:1;transform:scaleX(.08)'), (82, 'opacity:1;transform:scaleX(0)'), (83, H), (100, H)], 'transform-origin:0 50%;')
aw('.b-legs', 'b-legs', 72, 77, 82, 84, 'transform:scale(.3);', 'transform:none;', 'transform-origin:50% 0;')
aw('.b-lens', 'b-lens', 72, 74, 82, 84, 'transform:scale(.7);', 'transform:none;')
raw('.b-tc', 'b-tc', [(0, H), (72, H), (74, 'opacity:1;transform:none'), (79, 'opacity:1;transform:none'), (81, 'opacity:.35;transform:scale(.82)'), (82, 'opacity:.35;transform:scale(.82)'), (83, H), (100, H)])
for i in range(10):
    ang = math.radians(i * 36 + 12); r = 7.5
    ax, ay = r * math.cos(ang), r * math.sin(ang)
    raw('.b-ez%d' % i, 'b-ez%d' % i, [(0, H), (76, H), (77, 'opacity:1;transform:none'), (80, 'opacity:1;transform:translate(%.1fem,%.1fem)' % (ax, ay)), (82, 'opacity:1;transform:translate(%.1fem,%.1fem)' % (ax, ay)), (83, H), (100, H)])
aw('.b-tag5', 'b-tag5', 79, 81, 82, 84, 'transform:translateY(1em);', 'transform:none;')
# scene 6: death, decay and recycling (42-50 s)
aw('.b-ground', 'b-ground', 84, 86, 97, 99, 'transform:translateY(3em);', 'transform:none;')
aw('.b-body', 'b-body', 84, 86, 97, 99, 'transform:translateY(-2em);', 'transform:none;')
for i in range(6):
    sx = 12 + i * 3.2
    raw('.b-el%d' % i, 'b-el%d' % i, [(0, H), (87 + i // 2, H), (88 + i // 2, 'opacity:1;transform:none'), (91 + i // 2, 'opacity:1;transform:translate(0,7em)'), (96, 'opacity:1;transform:translate(%.1fem,7em)' % (40 - sx)), (98, 'opacity:0;transform:translate(%.1fem,2em)' % (40 - sx)), (100, H)])
aw('.b-plant', 'b-plant', 92, 97, 97, 99, 'transform:scaleY(0);', 'transform:none;', 'transform-origin:50% 100%;')
aw('.b-tag6a', 'b-tag6a', 86, 89, 97, 99, 'transform:translateY(-1em);', 'transform:none;')
aw('.b-tag6b', 'b-tag6b', 93, 96, 97, 99, 'transform:translateY(-1em);', 'transform:none;')
CAPS = [(1, 3, 14, 16), (17, 19, 30, 32), (33, 35, 50, 52), (53, 55, 64, 66), (67, 69, 82, 84), (85, 87, 97, 99)]
for n, (a, b, c, d) in enumerate(CAPS, 1):
    MV.append(win('b-cap%d' % n, a, b, c, d, 'transform:translateY(.5rem);', 'transform:none;'))
    MV.append('%s .bc-subs .c%d{animation:b-cap%d %ds ease infinite}' % (S, n, n, T0))
SEG = [(0, 16), (16, 32), (32, 52), (52, 66), (66, 84), (84, 100)]
ON = 'background:#F59E0B;color:#3b2100'
OFF = 'background:rgba(255,255,255,.14);color:rgba(255,255,255,.78)'
for n, (s, e) in enumerate(SEG):
    st = [(0, ON if s == 0 else OFF)]
    if s > 0:
        st += [(s - 1, OFF), (s, ON)]
    st += [(e - 1 if e < 100 else 99, ON), (e if e < 100 else 100, OFF if e < 100 else (ON if s == 0 else OFF))]
    MV.append(kf('b-ch%d' % n, st))
    MV.append('%s .bc-chips span:nth-child(%d){animation:b-ch%d %ds linear infinite}' % (S, n + 1, n, T0))
MV.append(kf('b-prog', [(0, 'transform:scaleX(0)'), (100, 'transform:scaleX(1)')]))
MV.append('%s .bc-prog i{animation:b-prog %ds linear infinite}' % (S, T0))
MV.append('%s .bc-pause[open] ~ .bs *,%s .bc-pause[open] ~ .bc-subs *,%s .bc-pause[open] ~ .bc-bar *,%s .bc-pause[open] ~ .bc-chips *{animation-play-state:paused!important}' % (S, S, S, S))

# ======================================================================= interactive labs (independent <details>)
LB = []
def L(sel, body):
    LB.append('%s %s{%s}' % (S, sel, body))
# lab 1: figure explorer (details are siblings that come BEFORE the figure)
for k in range(1, 6):
    L('.p1-%d[open] ~ .fig .h%d' % (k, k), 'opacity:1')
# lab 3: stages (later stage wins when several are open)
L('.s2[open] ~ .fig3 .f-tail', 'transform:scaleX(.45)')
L('.s2[open] ~ .fig3 .f-legs', 'opacity:1;transform:none')
L('.s2[open] ~ .fig3 .f-cell', 'opacity:1')
L('.s2[open] ~ .fig3 .f-en', 'opacity:1;transform:scale(1.25)')
L('.s3[open] ~ .fig3 .f-tail', 'transform:scaleX(0)')
L('.s3[open] ~ .fig3 .f-legs', 'opacity:1;transform:none')
L('.s3[open] ~ .fig3 .f-cell', 'opacity:.3;transform:scale(.8)')
L('.s3[open] ~ .fig3 .f-en', 'opacity:1;transform:scale(1.9)')
# lab 2 minis (run only while their <details> is open)
def mini_items():
    kfs = []
    for k, (x, y) in enumerate([(4, 2), (31, 11), (5, 11.5)], 1):
        dx, dy = 20 - x - 1, 8 - y - 1
        kfs.append(kf('ma%d' % k, [(0, 'opacity:1;transform:none'), (45, 'opacity:1;transform:none'), (70, 'opacity:1;transform:translate(%.1fem,%.1fem) scale(.2)' % (dx, dy)), (71, 'opacity:0;transform:translate(%.1fem,%.1fem) scale(.1)' % (dx, dy)), (92, 'opacity:0;transform:none'), (100, 'opacity:1;transform:none')]))
        L('.pt[open] .ma-i%d' % k, 'animation:ma%d 6s ease-in-out infinite' % k)
    return kfs
LB += mini_items()
LB.append(kf('ma-g', [(0, 'box-shadow:0 0 .6em rgba(245,158,11,.5)'), (65, 'box-shadow:0 0 .6em rgba(245,158,11,.5)'), (75, 'box-shadow:0 0 2.4em rgba(245,158,11,1)'), (100, 'box-shadow:0 0 .6em rgba(245,158,11,.5)')]))
L('.pt[open] .ma-ly', 'animation:ma-g 6s ease-in-out infinite')
LB.append(kf('mb-t', [(0, 'transform:scaleX(1)'), (55, 'transform:scaleX(.05)'), (100, 'transform:scaleX(.05)')]))
LB.append(kf('mb-l', [(0, 'opacity:0;transform:scale(.3)'), (45, 'opacity:0;transform:scale(.3)'), (70, 'opacity:1;transform:none'), (100, 'opacity:1;transform:none')]))
L('.pt[open] .mb-tail', 'animation:mb-t 6s ease-in-out infinite')
L('.pt[open] .mb-legs', 'animation:mb-l 6s ease-in-out infinite')
LB.append(kf('mc-d', [(0, 'opacity:1;transform:none;filter:none'), (35, 'opacity:1;transform:scale(1.12);filter:none'), (60, 'opacity:.35;transform:scale(.7);filter:grayscale(1)'), (88, 'opacity:.35;transform:scale(.7);filter:grayscale(1)'), (100, 'opacity:1;transform:none;filter:none')]))
for i in range(6):
    L('.pt[open] .mc-c%d' % i, 'animation:mc-d 7s ease-in-out infinite;animation-delay:%.1fs' % (i * 0.35))
LB.append(kf('md-a', [(0, 'transform:translate(0,0)'), (33, 'transform:translate(14em,5em)'), (66, 'transform:translate(28em,0)'), (100, 'transform:translate(0,0)')]))
L('.pt[open] .md-dot', 'animation:md-a 6s linear infinite')
LB.append(kf('md-p', [(0, 'transform:scaleY(.3)'), (50, 'transform:scaleY(.3)'), (80, 'transform:scaleY(1)'), (100, 'transform:scaleY(1)')]))
L('.pt[open] .md-plant', 'animation:md-p 6s ease-in-out infinite')

STATIC = r'''
@S .ph-lesson{--ink:#10302B;--muted:#48675F;--paper:#F2FAF6;--card:#FFFFFF;--line:#D3E9E1;--teal:#0F766E;--teald:#0B5A54;--mint:#2DD4BF;--amber:#F59E0B;--amberd:#B45309;--violet:#6D58C9;max-width:44rem;margin:0 auto;padding:0 1rem 3rem;font-family:"IBM Plex Sans Arabic","Noto Sans Arabic","Noto Naskh Arabic","Segoe UI",Tahoma,Arial,sans-serif;font-size:1.04rem;color:var(--ink);line-height:2;letter-spacing:0;background:var(--paper);direction:rtl;text-align:right}
@S .ph-lesson *{letter-spacing:0}
@S .ph-hero{position:relative;overflow:hidden;text-align:center;color:#fff;padding:2.2rem 1.2rem 1.7rem;border-radius:1.7rem;margin:1rem 0 1.4rem;background:radial-gradient(circle at 12% 10%,rgba(251,191,36,.38),transparent 38%),radial-gradient(circle at 92% 92%,rgba(45,212,191,.4),transparent 42%),linear-gradient(140deg,#0A332F 0%,#0F766E 58%,#16A394 100%);box-shadow:0 18px 40px -18px rgba(10,51,47,.7)}
@S .ph-badge{display:inline-block;font-size:.82rem;padding:.25rem 1rem;border-radius:999px;margin-bottom:.7rem;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.35)}
@S .ph-title{font-size:2.35rem;font-weight:800;line-height:1.5;margin:0 0 .2rem}
@S .ph-sub{font-size:1rem;opacity:.95;max-width:30rem;margin:0 auto .6rem;line-height:1.9}
@S .ho{position:relative;width:10rem;height:8rem;margin:0 auto .5rem;direction:ltr}
@S .ho .hc{position:absolute;left:1rem;top:.3rem;width:8rem;height:7.4rem;border-radius:48% 52% 46% 54%/55% 45% 55% 45%;background:radial-gradient(circle at 38% 28%,#e3f8ef,#86d3bb);border:.2rem solid #2c9a83;box-shadow:0 0 2rem rgba(45,212,191,.55);animation:ph-breath 4s ease-in-out infinite}
@S .ho .hn{position:absolute;left:2.4rem;top:2rem;width:2.9rem;height:2.9rem;border-radius:50%;background:radial-gradient(circle at 35% 30%,#c8bcf8,#6a55c7);border:.12rem solid #4a39a8}
@S .ho .hl{position:absolute;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe3a8,#f59e0b 60%,#b45309);border:.1rem solid #7c3a06;box-shadow:0 0 .9rem rgba(251,191,36,.9)}
@S .ho .hl1{width:1.5rem;height:1.5rem;left:5.6rem;top:1.2rem;animation:ph-float 3.2s ease-in-out infinite}
@S .ho .hl2{width:1.1rem;height:1.1rem;left:6rem;top:4.4rem;animation:ph-float 2.6s ease-in-out infinite -1s}
@S .ho .hl3{width:1.3rem;height:1.3rem;left:1.8rem;top:5.2rem;animation:ph-float 3.6s ease-in-out infinite -2s}
@S .ph-meta{display:flex;gap:1.1rem;justify-content:center;font-size:.86rem;flex-wrap:wrap;margin-top:.4rem}
@keyframes ph-breath{0%,100%{transform:scale(1)}50%{transform:scale(1.035)}}
@keyframes ph-float{0%,100%{transform:translate(0,0)}50%{transform:translate(.25rem,-.35rem)}}
@keyframes ph-pop{from{opacity:0;transform:translateY(.4rem)}to{opacity:1;transform:none}}
@keyframes ph-blink{0%,100%{opacity:1}50%{opacity:.25}}
@keyframes ph-pulse{0%,100%{transform:scale(1);opacity:.55}50%{transform:scale(1.35);opacity:0}}
@S .ph-objectives{background:var(--card);border:1px solid var(--line);border-radius:1.1rem;padding:1.1rem 1.3rem;margin:1.2rem 0}
@S .ph-eyebrow{font-size:.9rem;color:var(--muted);margin:0 0 .5rem;font-weight:700}
@S .ph-obj{list-style:none;padding:0;margin:0;font-size:1rem}
@S .ph-obj li{position:relative;padding:.1rem 1.7rem .1rem 0}
@S .ph-obj li::before{content:"";position:absolute;right:0;top:.75rem;width:.7rem;height:.7rem;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe3a8,#f59e0b)}
@S .ph-slot{margin:1rem 0}
@S .ph-slot p{margin:0 0 .7rem;font-size:1.04rem;line-height:2.05;color:var(--ink);white-space:pre-wrap}
@S .ph-sec{margin:2.4rem 0 .8rem}
@S .ph-sec-head{display:flex;align-items:center;gap:.75rem;margin-bottom:.45rem}
@S .ph-num{flex:none;width:2.5rem;height:2.5rem;border-radius:.85rem;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:.95rem;background:linear-gradient(135deg,#F59E0B,#0F766E)}
@S .ph-h2{font-size:1.4rem;font-weight:800;margin:0;line-height:1.6}
@S .ph-tags{display:flex;gap:.4rem;flex-wrap:wrap;margin:0 0 .6rem}
@S .ph-tag{font-size:.78rem;font-weight:700;padding:.1rem .75rem;border-radius:999px}
@S .ph-tag.book{background:rgba(15,118,110,.12);color:var(--teald)}
@S .ph-tag.extra{background:rgba(245,158,11,.18);color:var(--amberd)}

@S .bc{display:grid;grid-template-columns:minmax(0,1fr);direction:ltr;position:relative;background:#06201f;border-radius:1.5rem;padding:.7rem .7rem .9rem;margin:1.2rem 0 2rem;box-shadow:0 18px 40px -20px rgba(6,32,31,.9);color:#fff}
@S .bc>*{grid-column:1}
@S .bc-top{grid-row:1;direction:rtl;display:flex;align-items:center;gap:.5rem;font-size:.9rem;padding:.2rem .4rem .6rem;color:#cfeee6}
@S .bc-top b{color:#fff}
@S .bc-rec{width:.55rem;height:.55rem;border-radius:50%;background:#ff6b6b;animation:ph-blink 1.4s infinite}
@S .bc-dur{margin-inline-start:auto;font-size:.8rem;opacity:.85}
@S .bs{grid-row:2;justify-self:center;position:relative;width:60em;height:34em;margin:0 auto;font-size:min(calc((100vw - 4.2rem)/60),.66rem);color:#fff;direction:ltr;border-radius:1.2em;overflow:hidden;background:radial-gradient(circle at 50% 45%,#14524d 0,#0a2f2c 55%,#05181a 100%);line-height:1.3;box-shadow:inset 0 0 6em rgba(0,0,0,.65)}
@S .bs::before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 20% 20%,rgba(255,255,255,.05),transparent 30%),radial-gradient(circle at 80% 78%,rgba(255,255,255,.04),transparent 26%)}
@S .bs>*{position:absolute}
@S .bs b{font-weight:700;direction:rtl}
@S .tg{background:rgba(5,24,26,.82);border:.15em solid rgba(255,255,255,.45);border-radius:1em;padding:.35em 1em;white-space:nowrap}
@S .tg b{font-size:1.9em;color:#fde7b0;line-height:1.4}
@S .ln{width:.2em;background:rgba(255,255,255,.55)}
@S .ly{width:3.4em;height:3.4em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe3a8,#f59e0b 60%,#b45309);border:.16em solid #7c3a06}
@S .ly i{position:absolute;inset:-.5em;border-radius:50%;border:.2em solid rgba(251,191,36,.9);animation:ph-pulse 2.2s ease-out infinite}
@S .ly u{position:absolute;width:.4em;height:.4em;border-radius:50%;background:#7c3a06;text-decoration:none;left:1.1em;top:1em;box-shadow:.9em .3em #7c3a06,-.5em .8em #7c3a06,.5em 1em #7c3a06,.2em -.3em #7c3a06}
@S .b-cell{left:9em;top:2.6em;width:42em;height:29.4em;background:@@CELL@@ center/contain no-repeat}
@S .b-big{left:18em;top:5em;width:24em;height:24em;border-radius:50%;background:radial-gradient(circle at 38% 30%,#f9ffc6,#f6c453 55%,#d98a12);border:.7em solid #6ee7b7;box-shadow:0 0 3em rgba(110,231,183,.55),inset 0 0 3em rgba(124,58,6,.35)}
@S .b-en{position:absolute;width:1.5em;height:1.5em;border-radius:50%;background:#7c3a06;box-shadow:0 0 .5em rgba(255,255,255,.55),inset .25em .25em .3em rgba(255,255,255,.4)}
@S .b-neu{left:5em;top:4.8em;width:25em;height:25em;background:@@NEU@@ center/contain no-repeat}
@S .b-bac{left:52em;top:16em;width:8em;height:3.4em;background:@@BAC@@ center/contain no-repeat}
@S .b-vac{left:20.5em;top:13.6em;width:7.5em;height:7.5em;border-radius:50%;border:.3em dashed #bef264;background:rgba(190,242,100,.12)}
@S .b-patch{left:8em;top:3em;width:44em;height:28em;border-radius:50%/42%;background:radial-gradient(circle at 40% 35%,#2b8a7a,#124d46);border:.4em solid #2c9a83;box-shadow:inset 0 0 4em rgba(0,0,0,.45)}
@S .b-patch::before{content:"";position:absolute;inset:0;border-radius:inherit;background-image:radial-gradient(circle,rgba(255,255,255,.2) 0 .28em,transparent .33em);background-size:3.8em 3.8em}
@S .b-fd{width:2.2em;height:2.2em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3b0,#e8b923);border:.14em solid #9a7a0b}
@S .b-mt{width:5.2em;height:2.4em;border-radius:50%;background:linear-gradient(180deg,#ffc07a,#e57f25);border:.16em solid #a65a12;overflow:hidden}
@S .b-mt::after{content:"";position:absolute;left:.6em;right:.6em;top:.9em;height:.5em;border-radius:50%;border-top:.2em solid #a65a12}
@S .b-mc{width:4.6em;height:1.8em;border-radius:1em;background:linear-gradient(180deg,#d9f99d,#65a30d);border:.14em solid #3f6212}
@S .b-tad{left:6em;top:10em;width:17em;height:11em;background:@@TAD@@ center/contain no-repeat}
@S .b-tail{left:19.6em;top:13em;width:19em;height:6.2em;background:@@TAIL@@ center/contain no-repeat}
@S .b-legs{left:11em;top:18.2em;width:10em;height:7em;background:@@LEGS@@ center/contain no-repeat}
@S .b-lens{left:36em;top:4em;width:23em;height:23em;border-radius:50%;border:.5em solid #cfeee6;background:radial-gradient(circle at 40% 35%,#173f3b,#0a2724);box-shadow:0 0 2.4em rgba(207,238,230,.35)}
@S .b-tc{left:41.5em;top:9.5em;width:12em;height:12em;border-radius:50%;background:radial-gradient(circle at 38% 30%,#e3f8ef,#86d3bb);border:.3em solid #2c9a83}
@S .b-tcn{left:44em;top:11.2em;width:3.4em;height:3.4em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#c8bcf8,#6a55c7)}
@S .b-tcl{left:48em;top:15.5em;width:3.4em;height:3.4em}
@S .b-ez{left:49.2em;top:16.7em;width:1.1em;height:1.1em;border-radius:50%;background:#7c3a06;box-shadow:0 0 .5em rgba(251,191,36,.9)}
@S .b-ground{left:0;top:26em;width:60em;height:8em;background:linear-gradient(180deg,#6b4423,#3b2411)}
@S .b-ground::before{content:"";position:absolute;left:0;right:0;top:0;height:1.2em;background:linear-gradient(180deg,#4e8a35,#3a6a28)}
@S .b-body{left:7em;top:15.6em;width:17em;height:11em;background:@@TAD@@ center/contain no-repeat;filter:grayscale(1) brightness(.85);transform:rotate(-6deg)}
@S .b-el{width:1.5em;height:1.5em;border-radius:50%;top:21.5em}
@S .b-plant{left:38.6em;top:15em;width:2.8em;height:11.2em}
@S .b-plant i{position:absolute;background:linear-gradient(90deg,#3f8a2d,#7ac255)}
@S .b-plant .st{left:1.1em;bottom:0;width:.7em;height:9.6em;border-radius:.4em}
@S .b-plant .lf1,@S .b-plant .lf2{width:4.6em;height:2.6em;border-radius:100% 0 100% 0;top:2.4em}
@S .b-plant .lf1{left:1.5em}
@S .b-plant .lf2{left:-3.4em;border-radius:0 100% 0 100%;top:4.6em}
@S .bc-subs{grid-row:3;display:grid;min-height:5.4rem;padding:.8rem .8rem .2rem;text-align:center;direction:rtl}
@S .bc-subs p{grid-area:1/1;margin:0;font-size:1.05rem;line-height:1.95;color:#fff;opacity:0}
@S .bc-bar{grid-row:4;display:flex;align-items:center;gap:.7rem;padding:.5rem .4rem 0 .4rem;direction:ltr}
@S .bc-pause{grid-row:4;align-self:end;justify-self:start;margin:0 0 -.15rem .4rem;z-index:3}
@S .bc-pause summary{list-style:none;display:flex;align-items:center;justify-content:center;width:2.7rem;height:2.7rem;border-radius:50%;background:linear-gradient(135deg,#fbbf24,#e8870f);cursor:pointer;box-shadow:0 6px 16px -6px rgba(232,135,15,.9)}
@S .bc-pause summary::-webkit-details-marker{display:none}
@S .bc-pause summary::before{content:"";display:block;width:.3rem;height:.95rem;border-radius:.12rem;background:#3b2100;box-shadow:.55rem 0 0 #3b2100;transform:translateX(-.27rem)}
@S .bc-pause[open] summary::before{width:0;height:0;border-style:solid;border-width:.55rem 0 .55rem .95rem;border-color:transparent transparent transparent #3b2100;background:none;box-shadow:none;border-radius:0;transform:translateX(.12rem)}
@S .bc-pause summary:focus-visible{outline:3px solid #fff;outline-offset:2px}
@S .bc-prog{flex:1;height:.4rem;border-radius:999px;background:rgba(255,255,255,.2);overflow:hidden;margin-left:3.6rem;direction:rtl}
@S .bc-prog i{display:block;height:100%;transform-origin:100% 50%;background:linear-gradient(270deg,#fbbf24,#2dd4bf)}
@S .bc-chips{grid-row:5;display:flex;gap:.3rem;padding:.65rem .2rem 0;flex-wrap:wrap;justify-content:center;direction:rtl}
@S .bc-chips span{font-size:.8rem;padding:.15rem .7rem;border-radius:999px;background:rgba(255,255,255,.14);color:rgba(255,255,255,.78)}
@S .bc-script{grid-row:6;display:none;margin:.6rem 0 0;padding-right:1.3rem;font-size:.95rem;color:#dff5ef;direction:rtl}

@S .lab{display:flex;flex-direction:column;gap:.55rem;background:var(--card);border:1px solid var(--line);border-radius:1.3rem;padding:.9rem;margin:1.2rem 0;box-shadow:0 10px 24px -18px rgba(10,51,47,.5)}
@S .lab-head{order:-2;display:flex;align-items:center;gap:.55rem;font-weight:800;font-size:1.05rem;margin:0}
@S .lab-head i{flex:none;width:1.1rem;height:1.1rem;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe3a8,#f59e0b 60%,#b45309)}
@S .lab-hint{order:5;font-size:.85rem;color:var(--muted);margin:.2rem 0 0;line-height:1.8}
@S .lab-q{font-weight:700;margin:.1rem 0 .1rem;font-size:1.02rem;line-height:1.9}
@S .pt{margin:0}
@S .pt summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:.6rem;min-height:2.9rem;padding:.35rem 1rem;border:1.5px solid var(--line);border-radius:.95rem;font-weight:700;font-size:1rem;background:var(--card);transition:border-color .2s,transform .2s}
@S .pt summary::-webkit-details-marker{display:none}
@S .pt summary:hover{border-color:var(--teal);transform:translateY(-1px)}
@S .pt summary::after{content:"";margin-right:auto;width:.55rem;height:.55rem;border:solid var(--teal);border-width:0 0 2.5px 2.5px;transform:rotate(-45deg);transition:transform .25s}
@S .pt summary:focus-visible{outline:3px solid #fbbf24;outline-offset:2px}
@S .pt[open] summary{background:linear-gradient(135deg,#0F766E,#0B5A54);color:#fff;border-color:transparent}
@S .pt[open] summary::after{border-color:#fff;transform:rotate(135deg)}
@S .pt .note{padding:.7rem 1rem .5rem;font-size:1rem;line-height:2;animation:ph-pop .3s ease}
@S .fig{order:-1;position:relative;width:100%;padding-bottom:70%;border-radius:1rem;background:#0a2a2a @@FIG@@ center/contain no-repeat;overflow:hidden}
@S .fig .fh{position:absolute;border:.22rem solid #fde047;border-radius:50%;box-shadow:0 0 1rem rgba(253,224,71,.95),inset 0 0 .8rem rgba(253,224,71,.6);opacity:0;transition:opacity .3s}
@S .fig .h1{left:13%;top:23%;width:20%;height:28%}
@S .fig .h2{left:53%;top:19%;width:30%;height:22%;border-radius:1.2rem}
@S .fig .h3{left:76%;top:30%;width:15%;height:20%}
@S .fig .h4{left:7%;top:67%;width:30%;height:26%;border-radius:1.2rem}
@S .fig .h5{left:62%;top:66%;width:28%;height:28%;border-radius:1.2rem}
@S .fig .fl{position:absolute;font-size:.78rem;font-weight:700;color:#fde7b0;background:rgba(5,24,26,.78);border-radius:.6rem;padding:0 .5rem;line-height:1.5}
@S .fig .badge{position:absolute;right:.5rem;top:.5rem;font-size:.78rem;font-weight:700;color:#3b2100;background:#fbbf24;border-radius:999px;padding:0 .7rem}
@S .mini{position:relative;width:40em;height:16em;font-size:min(calc((100vw - 6rem)/40),.82rem);margin:.5rem auto .3rem;background:radial-gradient(circle at 50% 45%,#14524d,#06201f);border-radius:1em;overflow:hidden;direction:ltr}
@S .mini>*{position:absolute}
@S .mini b{font-weight:700;direction:rtl;font-size:1.5em;color:#fde7b0}
@S .ma-ly{left:17.5em;top:5.5em;width:5em;height:5em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe3a8,#f59e0b 60%,#b45309);border:.2em solid #7c3a06;box-shadow:0 0 .6em rgba(245,158,11,.5)}
@S .ma-i1{left:4em;top:2em;width:2em;height:2em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3b0,#e8b923)}
@S .ma-i2{left:31em;top:11em;width:5em;height:2.4em;border-radius:50%;background:linear-gradient(180deg,#ffc07a,#e57f25);border:.15em solid #a65a12}
@S .ma-i3{left:5em;top:11.5em;width:4.4em;height:1.8em;border-radius:1em;background:linear-gradient(180deg,#d9f99d,#65a30d)}
@S .mb-body{left:6em;top:3.2em;width:14em;height:9em;background:@@TAD@@ center/contain no-repeat}
@S .mb-tail{left:17.6em;top:5.4em;width:17em;height:5.4em;background:@@TAIL@@ center/contain no-repeat;transform-origin:0 50%}
@S .mb-legs{left:9em;top:10.6em;width:8em;height:5.4em;background:@@LEGS@@ center/contain no-repeat;opacity:0}
@S .mc-c{width:4.6em;height:4.6em;border-radius:50%;top:5.7em;background:radial-gradient(circle at 38% 30%,#e3f8ef,#86d3bb);border:.2em solid #2c9a83}
@S .mc-c::after{content:"";position:absolute;left:1.5em;top:1.5em;width:1.4em;height:1.4em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe3a8,#f59e0b);border:.1em solid #7c3a06}
@S .md-n{width:8em;height:3.2em;border-radius:1.6em;border:.15em solid rgba(255,255,255,.5);background:rgba(255,255,255,.08);display:flex;align-items:center;justify-content:center}
@S .md-dot{left:3.4em;top:3.6em;width:1.6em;height:1.6em;border-radius:50%;background:#fbbf24;box-shadow:0 0 .8em #fbbf24}
@S .md-plant{left:34em;top:8.4em;width:2em;height:4em;transform-origin:50% 100%}
@S .md-plant i{position:absolute;background:linear-gradient(90deg,#3f8a2d,#7ac255)}
@S .md-plant .a{left:.8em;bottom:0;width:.5em;height:3.4em;border-radius:.3em}
@S .md-plant .b{left:1.2em;top:.4em;width:2.6em;height:1.5em;border-radius:100% 0 100% 0}
@S .md-ground{left:0;top:12.6em;width:40em;height:3.4em;background:linear-gradient(180deg,#6b4423,#3b2411)}

@S .fig3{order:-1;position:relative;width:100%;height:16rem;border-radius:1rem;overflow:hidden;background:radial-gradient(circle at 50% 45%,#14524d,#06201f);direction:ltr}
@S .fig3>*{position:absolute}
@S .f-body{left:8%;top:30%;width:9rem;height:6.1rem;background:@@TAD@@ center/contain no-repeat}
@S .f-tail{left:calc(8% + 7.5rem);top:calc(30% + 1.4rem);width:10rem;height:3.3rem;background:@@TAIL@@ center/contain no-repeat;transform-origin:0 50%;transition:transform .8s ease}
@S .f-legs{left:calc(8% + 1.6rem);top:calc(30% + 4.5rem);width:5.4rem;height:3.7rem;background:@@LEGS@@ center/contain no-repeat;opacity:0;transform:scale(.4);transform-origin:50% 0;transition:opacity .6s,transform .6s}
@S .f-lens{right:4%;top:8%;width:7.4rem;height:7.4rem;border-radius:50%;border:.28rem solid #cfeee6;background:radial-gradient(circle at 40% 35%,#173f3b,#0a2724)}
@S .f-cell{right:calc(4% + 1.2rem);top:calc(8% + 1.2rem);width:5rem;height:5rem;border-radius:50%;background:radial-gradient(circle at 38% 30%,#e3f8ef,#86d3bb);border:.15rem solid #2c9a83;transition:opacity .8s,transform .8s}
@S .f-ly{right:calc(4% + 2.4rem);top:calc(8% + 3.1rem);width:1.1rem;height:1.1rem;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe3a8,#f59e0b);border:.07rem solid #7c3a06;z-index:2}
@S .f-en{right:calc(4% + 2.75rem);top:calc(8% + 3.45rem);width:.5rem;height:.5rem;border-radius:50%;background:#7c3a06;box-shadow:-1.5rem -.2rem 0 #7c3a06,.2rem 1.6rem 0 #7c3a06,1.4rem -.6rem 0 #7c3a06,-.6rem -1.7rem 0 #7c3a06,1rem 1.3rem 0 #7c3a06,-1.4rem 1rem 0 #7c3a06;opacity:0;transition:opacity .6s,transform .8s;z-index:3}
@S .fig3 .cap{left:.6rem;bottom:.4rem;font-size:.82rem;color:#fde7b0;direction:rtl}

@S .ph-det{background:var(--card);border:1px solid var(--line);border-radius:1.1rem;margin:.6rem 0;overflow:hidden}
@S .ph-det summary{cursor:pointer;padding:.7rem 1rem;font-weight:700;font-size:1rem;list-style:none;min-height:2.9rem;display:flex;align-items:center}
@S .ph-det summary::-webkit-details-marker{display:none}
@S .ph-det[open] summary{background:rgba(15,118,110,.1)}
@S .ph-det .bd{padding:.4rem 1rem .8rem;font-size:1rem}
@S .ph-det.ok[open] summary{background:rgba(22,163,74,.15)}
@S .ph-det.no[open] summary{background:rgba(220,38,38,.1)}
@S .ph-practice{text-align:center;margin:3rem 0 1.2rem;padding:1.5rem 1rem;border-radius:1.3rem;color:#fff;background:linear-gradient(120deg,#0A332F,#0F766E 60%,#B45309)}
@S .ph-practice b{display:block;font-size:1.35rem;font-weight:800;margin:0 0 .15rem}
@S .ph-practice span{font-size:.95rem;opacity:.95}
@S .ph-closing{text-align:center;margin-top:2.4rem;padding:1.9rem 1.2rem;border-radius:1.3rem;color:#fff;background:linear-gradient(120deg,#0A332F,#0F766E 55%,#B45309)}
@S .ph-closing b{display:block;font-size:1.2rem;font-weight:800;margin-bottom:.25rem}
@S .ph-closing span{font-size:.92rem;opacity:.95}
@media (max-width:640px){@S .ph-title{font-size:1.9rem}@S .ph-meta{gap:.7rem}}
@media (prefers-reduced-motion:reduce){
  @S .ph-lesson *,@S .ph-lesson *::before,@S .ph-lesson *::after{animation:none!important;transition:none!important}
  @S .bc-subs{display:none}
  @S .bc-script{display:block}
}
'''

def build_css():
    s = STATIC.replace('@S', S)
    for k, v in (('CELL', sp_cell_u), ('NEU', sp_neu_u), ('BAC', sp_bac_u), ('TAD', sp_tad_u), ('TAIL', sp_tail_u), ('LEGS', sp_legs_u), ('FIG', sp_fig_u)):
        s = s.replace('@@%s@@' % k, v)
    return s + '\n' + '\n'.join(MV + LB)
sp_cell_u, sp_neu_u, sp_bac_u, sp_tad_u, sp_tail_u, sp_legs_u, sp_fig_u = [uri(f()) for f in (sp_cell, sp_neu, sp_bac, sp_tadbody, sp_tail, sp_legs, sp_fig)]

# ======================================================================= layout
def slot(i):
    return '<div class="ph-slot"><div data-block="%s"></div></div>' % i
def sec(n, title, tags, body):
    return '\n  <section class="ph-sec"><div class="ph-sec-head"><span class="ph-num">%02d</span><h2 class="ph-h2">%s</h2></div><div class="ph-tags">%s</div></section>\n  %s' % (n, title, tags, body)

def stage():
    h = '<div class="bs" role="img" aria-label="رسم متحرك يشرح عمل الجسيمات الحالّة داخل الخلية">'
    h += '<div class="b-cell"></div>'
    for i, (x, y) in enumerate([(30.9, 20.7), (26.7, 25.7), (42, 16), (29.3, 6), (19.9, 26)]):
        h += '<div class="ly b-ly%d" ><i></i><u></u></div>' % (i + 1)
    h += '<div class="tg b-tag1"><b>الجسيمات الحالّة</b></div><div class="ln b-tag1"></div>'
    h += '<div class="b-big">' + ''.join('<div class="b-en b-en%d"></div>' % i for i in range(14)) + '</div>'
    h += '<div class="ln lnh b-tagm"></div><div class="tg b-tagm"><b>غشاء أحادي الطبقة</b></div><div class="tg b-tagn"><b>أكثر من 40 إنزيمًا محلِّلًا</b></div>'
    h += '<div class="b-neu"></div><div class="b-vac"></div><div class="b-bac"></div><div class="ly b-lyt"><i></i><u></u></div>'
    h += '<div class="tg b-tag3"><b>خلية عدلة تبتلع كائنًا مجهريًا</b></div>'
    h += '<div class="b-patch"></div><div class="ly b-lyc"><i></i><u></u></div>'
    h += '<div class="b-fd b-it1"></div><div class="b-fd b-it2"></div><div class="b-mt b-it3"></div><div class="b-mc b-it4"></div>'
    h += '<div class="tg b-tag4"><b>تنظيف السايتوبلازم من الشوائب</b></div>'
    h += '<div class="b-tad"></div><div class="b-tail"></div><div class="b-legs"></div><div class="b-lens"></div><div class="b-tc"></div><div class="b-tcn b-tc"></div><div class="ly b-tcl b-tc"><i></i><u></u></div>'
    h += ''.join('<div class="b-ez b-ez%d"></div>' % i for i in range(10))
    h += '<div class="tg b-tag5"><b>التحلل الذاتي</b></div>'
    h += '<div class="b-ground"></div><div class="b-body"></div>'
    cols = ['#fbbf24', '#38bdf8', '#4ade80', '#fbbf24', '#38bdf8', '#4ade80']
    for i in range(6):
        h += '<div class="b-el b-el%d"></div>' % i
    h += '<div class="b-plant"><i class="st"></i><i class="lf1"></i><i class="lf2"></i></div>'
    h += '<div class="tg b-tag6a"><b>تحطيم الخلايا بعد موت الكائن</b></div><div class="tg b-tag6b"><b>تدوير العناصر في الطبيعة</b></div></div>'
    return h

POS = {'b-ly1': (30.9, 20.7), 'b-ly2': (26.7, 25.7), 'b-ly3': (42, 16), 'b-ly4': (29.3, 6), 'b-ly5': (19.9, 26)}
EXTRA = '''
@S .b-tag1{left:33em;top:.6em}
@S .ln.b-tag1{left:32em;top:3.6em;height:2.2em}
@S .b-tagm{left:1em;top:15em}
@S .ln.lnh{left:12em;top:16.9em;width:6em;height:.2em}
@S .b-tagn{left:41.5em;top:23em}
@S .b-tag3{left:30em;top:29.5em}
@S .b-tag4{left:20em;top:30.4em}
@S .b-tag5{left:35em;top:28.4em}
@S .b-tag6a{left:2em;top:3em}
@S .b-tag6b{left:31em;top:3em}
@S .b-ly1{left:30.9em;top:20.7em}@S .b-ly2{left:26.7em;top:25.7em}@S .b-ly3{left:42em;top:16em}@S .b-ly4{left:29.3em;top:6em}@S .b-lyc{left:26.8em;top:13.8em;width:6.4em;height:6.4em}@S .b-ly5{left:19.9em;top:26em}
@S .b-lyt{left:12em;top:11.5em}
@S .b-tcl{left:48em;top:15.5em}
@S .b-it1{left:14em;top:8em}@S .b-it2{left:15em;top:24em}@S .b-it3{left:44em;top:9em}@S .b-it4{left:45em;top:24em}
@S .b-lyc u{left:2em;top:1.8em;box-shadow:1.7em .5em #7c3a06,-.9em 1.5em #7c3a06,1em 1.9em #7c3a06,.4em -.6em #7c3a06}
'''

def lab_parts():
    return '''<div class="lab">
  <p class="lab-head"><i></i>اكتشف موقع الجسيمات الحالّة في الخلية</p>
  <details class="pt p1-1" open><summary>جسيم حال</summary><div class="note">حويصلة محاطة بغشاء أحادي الطبقة تحتوي على إنزيمات محلِّلة، وهي المسؤولة عن الهضم داخل الخلية.</div></details>
  <details class="pt p1-2"><summary>جهاز كولجي</summary><div class="note">عُضية درستها في الصفحات السابقة؛ تظهر في الشكل قريبة من الجسيمات الحالّة.</div></details>
  <details class="pt p1-3"><summary>حويصلة كولجي</summary><div class="note">حويصلات صغيرة تنفصل عن جهاز كولجي. <b>إضافة توضيحية:</b> ومن هذه الحويصلات تتكوّن الجسيمات الحالّة.</div></details>
  <details class="pt p1-4"><summary>شبكة بلازمية داخلية ملساء</summary><div class="note">أحد نوعي الشبكة البلازمية الداخلية، سطحها أملس بلا حُبيبات.</div></details>
  <details class="pt p1-5"><summary>شبكة بلازمية داخلية خشنة</summary><div class="note">النوع الآخر، سطحها خشن لوجود حُبيبات عليه.</div></details>
  <div class="fig" role="img" aria-label="الشكل 1-12: الجسيمات الحالّة وموقعها في الخلية"><span class="badge">للاطلاع</span><i class="fh h1"></i><i class="fh h2"></i><i class="fh h3"></i><i class="fh h4"></i><i class="fh h5"></i></div>
  <p class="lab-hint">اضغط على أي اسم ليضيء الجزء في الشكل؛ ويمكنك فتح أكثر من جزء معًا. الشكل (1-12) في الكتاب للاطلاع فقط.</p>
</div>'''

def lab_funcs():
    def d(t, body, mini):
        return '<details class="pt"><summary>%s</summary><div class="note">%s</div>%s</details>' % (t, body, mini)
    ma = '<div class="mini" role="img" aria-label="الجسيم الحال يبتلع الشوائب"><div class="ma-ly"></div><div class="ma-i1"></div><div class="ma-i2"></div><div class="ma-i3"></div></div>'
    mb = '<div class="mini" role="img" aria-label="ذنب الدعموص يختفي"><div class="mb-body"></div><div class="mb-tail"></div><div class="mb-legs"></div></div>'
    mc = '<div class="mini" role="img" aria-label="خلايا تتحطم بعد موت الكائن">' + ''.join('<div class="mc-c mc-c%d" data-i="%d"></div>' % (i, i) for i in range(6)) + '</div>'
    md = ('<div class="mini" role="img" aria-label="تدوير العناصر في الطبيعة"><div class="md-ground"></div><div class="md-n md1"><b>الكائن</b></div><div class="md-n md2"><b>التربة</b></div><div class="md-n md3"><b>نبات جديد</b></div><div class="md-dot"></div><div class="md-plant"><i class="a"></i><i class="b"></i></div></div>')
    return '''<div class="lab">
  <p class="lab-head"><i></i>وظائف الجسيمات الحالّة</p>
  %s%s%s%s
  <p class="lab-hint">افتح كل وظيفة لتشاهد رسمًا صغيرًا متحركًا يشرحها.</p>
</div>''' % (
        d('أ) التخلص من الشوائب', 'تخلّص سايتوبلازم الخلية من بعض الدقائق الغذائية وقطع المايتوكوندريا والأحياء المجهرية وغيرها من الشوائب.', ma),
        d('ب) التحول الشكلي', 'تؤدي دورًا مهمًا في التحول الشكلي في الحيوانات، مثل اختفاء ذنب دعموص الضفدع عند تحوله إلى ضفدع بالغ.', mb),
        d('ج) تحطيم الخلايا بعد الموت', 'عند موت الكائن الحي تعمل الجسيمات الحالّة على تحطيم الخلايا التي تكوّنه.', mc),
        d('د) تدوير العناصر', 'تسهم في تدوير العناصر في الطبيعة من خلال عملية التحلل الذاتي.', md))

def lab_meta():
    pr = '''<p class="lab-head"><i></i>توقّع أولًا ثم اكتشف</p>
  <p class="lab-q">ماذا يحدث لو تحرّرت الإنزيمات من الجسيمات الحالّة إلى سايتوبلازم الخلية؟ اختر توقعك:</p>
  <details class="ph-det no"><summary>1) تتضاعف الخلية</summary><div class="bd">ليس هذا ما يحدث. تحرر الإنزيمات لا يؤدي إلى انقسام الخلية، بل إلى هضم محتواها.</div></details>
  <details class="ph-det ok"><summary>2) يُهضم محتوى السايتوبلازم وتموت الخلية</summary><div class="bd">إجابة صحيحة! تُهضم الجزيئات الكبيرة في السايتوبلازم وتموت الخلية، وتسمى هذه العملية التحلل الذاتي.</div></details>
  <details class="ph-det no"><summary>3) لا يحدث شيء</summary><div class="bd">ليس صحيحًا. الإنزيمات المحلِّلة تهضم ما حولها عندما تتحرر في السايتوبلازم.</div></details>'''
    stages = '''<div class="lab">
  <p class="lab-head"><i></i>مراحل تحول الدعموص إلى ضفدع</p>
  <details class="pt s1" open><summary>1) دعموص بذنب كامل</summary><div class="note">للدعموص ذنب يسبح به، وخلايا الذنب سليمة وجسيماتها الحالّة ساكنة داخلها.</div></details>
  <details class="pt s2"><summary>2) يتقلص الذنب ويظهر الطرفان الخلفيان</summary><div class="note">تتحرر الإنزيمات من الجسيمات الحالّة إلى سايتوبلازم خلايا الذنب، فتبدأ بهضم محتواها.</div></details>
  <details class="pt s3"><summary>3) ضفدع بالغ بلا ذنب</summary><div class="note">يُهضم محتوى الخلايا من الجزيئات الكبيرة فتموت: وهذا هو التحلل الذاتي، فيختفي الذنب.</div></details>
  <div class="fig3" role="img" aria-label="تحول الدعموص إلى ضفدع وخلية من الذنب تتحلل ذاتيًا"><div class="f-body"></div><div class="f-tail"></div><div class="f-legs"></div><div class="f-lens"></div><div class="f-cell"></div><div class="f-ly"></div><div class="f-en"></div></div>
  <p class="lab-hint">افتح المرحلة الثانية ثم الثالثة وراقب الذنب والخلية في المنظار المكبِّر.</p>
</div>'''
    return pr, stages

def layout(nact):
    caps = ['الجسيمات الحالّة حويصلات صغيرة داخل الخلية.',
            'لها غشاء أحادي الطبقة، وفيها أكثر من 40 إنزيمًا محلِّلًا مسؤولة عن الهضم.',
            'في الخلايا القابلة للبلعمة كالخلايا العدلة، تهضم الجسيمات الحالّة ما تبتلعه الخلية.',
            'وتخلّص الخلية من الدقائق الغذائية وقطع المايتوكوندريا وغيرها من الشوائب.',
            'وتؤدي دورًا في التحول الشكلي: بتحرر إنزيماتها يُهضم محتوى الخلية وتموت (التحلل الذاتي).',
            'وبعد موت الكائن تحطّم الجسيمات الحالّة خلاياه وتسهم في تدوير العناصر في الطبيعة.']
    chips = ['الأجزاء', 'الإنزيمات', 'البلعمة', 'التنظيف', 'التحول الشكلي', 'التدوير']
    cine = '''<section class="bc">
  <div class="bc-top"><span class="bc-rec"></span><b>فيديو تفاعلي: قصة الجسيم الحال</b><span class="bc-dur">50 ثانية</span></div>
  <details class="bc-pause"><summary aria-label="إيقاف أو تشغيل الفيديو"></summary></details>
  %s
  <div class="bc-subs">%s</div>
  <div class="bc-bar"><div class="bc-prog"><i></i></div></div>
  <div class="bc-chips">%s</div>
  <ol class="bc-script">%s</ol>
</section>''' % (stage(), ''.join('<p class="c%d">%s</p>' % (i + 1, c) for i, c in enumerate(caps)), ''.join('<span>%s</span>' % c for c in chips), ''.join('<li>%s</li>' % c for c in caps))
    TB = '<span class="ph-tag book">من الكتاب</span>'
    TX = TB + '<span class="ph-tag extra">إضافة توضيحية</span>'
    pr, stages = lab_meta()
    h = '''<div class="ph-lesson ph-ar">
  <header class="ph-hero">
    <div class="ph-badge">الفصل الأول &middot; الخلية</div>
    <h1 class="ph-title">الجسيمات الحالّة</h1>
    <p class="ph-sub">جهاز الهضم والتنظيف داخل الخلية</p>
    <div class="ho" aria-hidden="true"><div class="hc"></div><div class="hn"></div><div class="hl hl1"></div><div class="hl hl2"></div><div class="hl hl3"></div></div>
    <div class="ph-meta"><span>30 دقيقة</span><span>ص 19</span><span>3 تجارب و%d نشاطًا</span></div>
  </header>
  <section class="ph-objectives"><h2 class="ph-eyebrow">بنهاية هذا الدرس ستكون قادرًا على أن</h2>
    <ul class="ph-obj"><li>تعرّف الجسيمات الحالّة وتذكر غشاءها وإنزيماتها</li><li>تبيّن أين توجد وما وظائفها الأربع</li><li>تشرح اختفاء ذنب الدعموص وتعرّف التحلل الذاتي</li></ul></section>
  %s
  %s''' % (nact, slot('p_intro'), cine)
    h += sec(1, 'ما هي الجسيمات الحالّة؟', TX, slot('p_what') + slot('p_where') + slot('c_def') + lab_parts() + slot('g_fill'))
    h += sec(2, 'ماذا تفعل الجسيمات الحالّة؟', TB, slot('p_func') + lab_funcs() + slot('c_trap') + slot('g_cat'))
    h += sec(3, 'الدعموص يتحول إلى ضفدع', TB, slot('p_meta') + '<div class="lab">' + pr + '</div>' + stages + slot('c_auto') + slot('g_sort') + slot('g_drag'))
    h += sec(4, 'الخلاصة', '', slot('p_sum') + slot('g_flash'))
    h += '''
  <section class="ph-practice"><b>اختبر نفسك</b><span>الأسئلة تأتي هنا في النهاية، بعد أن شاهدت وجرّبت</span></section>
  %s
  <footer class="ph-closing"><b>أحسنت! أنهيت درس الجسيمات الحالّة</b><span>الدرس التالي: هيكل الخلية</span></footer>
</div>''' % ''.join(slot(i) for i in ['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'tf1', 'tf2', 'tf3', 'tf4', 'm1', 'm2', 'm3', 'g_type', 'g_balloon', 'g_speed', 'g_write'])
    return h

# ======================================================================= blocks (Arabic only)
def blocks():
    B = []
    P = lambda i, t: B.append(dict(id=i, type='paragraph', content=[dict(text=t)]))
    CO = lambda i, k, t: B.append(dict(id=i, type='custom.callout', props=dict(kind=k, text=t)))
    P('p_intro', 'داخل كل خلية حيّة عملٌ لا يتوقف: مواد غذائية تدخل، وأجزاء تتعطل أو تهرم، وأحياء مجهرية قد تقتحم الخلية. فمن يتولى الهضم والتنظيف داخلها؟ إنها عُضيّات صغيرة تُسمّى الجسيمات الحالّة. شاهد القصة أولًا، ثم جرّب بنفسك.')
    P('p_what', 'الجسيمات الحالّة حويصلات صغيرة محاطة بغشاء واحد (أحادي الطبقة). وفي داخلها أعداد كبيرة من الإنزيمات المحلِّلة، يزيد عددها على 40 إنزيمًا، وهذه الإنزيمات هي المسؤولة عن عملية الهضم داخل الخلية.')
    P('p_where', 'توجد الجسيمات الحالّة في جميع الخلايا تقريبًا، وتكثر خاصةً في الخلايا التي تتميز بقابلية البلعمة، مثل خلايا الدم البيض العدلة (الشكل 1-12).\nإضافة توضيحية: البلعمة هي ابتلاع الخلية لجسيمات من محيطها.')
    CO('c_def', 'info', 'التعريف في جملة: الجسيمات الحالّة حويصلات ذات غشاء أحادي الطبقة تحوي أكثر من 40 إنزيمًا محلِّلًا، وتتولى الهضم داخل الخلية.')
    P('p_func', 'تنجز الجسيمات الحالّة وظائف خلوية عدة، منها:\nأ) تخليص سايتوبلازم الخلية من بعض الدقائق الغذائية وقطع المايتوكوندريا والأحياء المجهرية وغيرها من الشوائب.\nب) أداء دور مهم في التحول الشكلي في الحيوانات، كاختفاء ذنب دعموص الضفدع عند تحوله إلى ضفدع بالغ.\nج) تحطيم الخلايا المكوِّنة لها عند موت الكائن الحي.\nد) تدوير العناصر في الطبيعة من خلال عملية التحلل الذاتي.')
    CO('c_trap', 'warning', 'لا تقل إن الجسيمات الحالّة تعمل بعد موت الكائن فقط. هي تعمل والخلية حيّة (كالتخلص من الشوائب)، وتتولى أيضًا تحطيم الخلايا بعد موت الكائن. وانتبه إلى أن غشاءها أحادي الطبقة.')
    P('p_meta', 'من وظائف الجسيمات الحالّة دورها المهم في التحول الشكلي في الحيوانات. فعندما يتحول دعموص الضفدع (اليرقة) إلى ضفدع بالغ يختفي ذنبه. وتتم هذه العملية بتحرر الإنزيمات من الجسيمات الحالّة إلى سايتوبلازم الخلية، فيُهضم محتوى السايتوبلازم من الجزيئات الكبيرة وتموت الخلية. وتسمى هذه العملية التحلل الذاتي، وهي نفسها تسهم في تحلل أجسام الكائنات الحية بعد موتها.')
    CO('c_auto', 'tip', 'التحلل الذاتي = الخلية تُهضم بإنزيمات جسيماتها الحالّة هي، فتموت.')
    P('p_sum', '✓ الجسيمات الحالّة حويصلات بغشاء أحادي الطبقة تحوي أكثر من 40 إنزيمًا محلِّلًا.\n✓ مسؤولة عن الهضم داخل الخلية، وتوجد في جميع الخلايا تقريبًا وخاصة الخلايا القابلة للبلعمة كالعدلة.\n✓ تخلّص الخلية من الشوائب: دقائق غذائية وقطع مايتوكوندريا وأحياء مجهرية.\n✓ تؤدي دورًا في التحول الشكلي كاختفاء ذنب الدعموص، بتحرر إنزيماتها وهضم محتوى الخلية فتموت: التحلل الذاتي.\n✓ تحطّم الخلايا بعد موت الكائن وتدوّر العناصر في الطبيعة.')
    G = lambda i, t, p: B.append(dict(id=i, type=t, props=p))
    G('g_fill', 'custom.fillBlanks', dict(title='أكمل التعريف', text='الجسيمات الحالّة حويصلات محاطة بغشاء *أحادي* الطبقة وتحتوي على *إنزيمات* محلِّلة مسؤولة عن *الهضم* داخل الخلية.', caseSensitive=False))
    G('g_cat', 'custom.categorize', dict(title='وظائف من هذه؟', groups=[
        dict(name='وظائف الجسيمات الحالّة', items=['التخلص من الشوائب', 'دور في التحول الشكلي', 'تحطيم الخلايا عند موت الكائن', 'تدوير العناصر في الطبيعة']),
        dict(name='وظائف عضيات أخرى', items=['إنتاج الطاقة', 'البناء الضوئي', 'بناء السكريات المعقدة وإفرازها'])]))
    G('g_sort', 'custom.sortOrder', dict(title='رتّب خطوات اختفاء ذنب الدعموص', instruction='رتّب الخطوات من البداية إلى النهاية', items=[
        'يبدأ التحول الشكلي', 'تتحرر الإنزيمات من الجسيمات الحالّة إلى السايتوبلازم', 'يُهضم محتوى السايتوبلازم من الجزيئات الكبيرة', 'تموت الخلية (التحلل الذاتي)', 'يختفي ذنب الدعموص']))
    G('g_drag', 'custom.dragWords', dict(title='أكمل الجملة', text='توجد الجسيمات الحالّة في *جميع* الخلايا تقريبًا، وتحوي أكثر من *40* إنزيمًا *محلِّلًا*، ويحيط بها غشاء *أحادي* الطبقة.', extraWords=['مزدوج', '10']))
    G('g_flash', 'custom.flashcards', dict(title='مصطلحات الدرس', cards=[
        dict(front='الجسيمات الحالّة', back='حويصلات محاطة بغشاء أحادي الطبقة تحوي أكثر من 40 إنزيمًا محلِّلًا مسؤولة عن الهضم داخل الخلية'),
        dict(front='البلعمة', back='ابتلاع الخلية لجسيمات من محيطها، وتتميز بها خلايا مثل الخلايا العدلة'),
        dict(front='الخلية العدلة', back='نوع من خلايا الدم البيض تتميز بقابلية البلعمة وتكثر فيها الجسيمات الحالّة'),
        dict(front='التحول الشكلي', back='تغيّر شكل الحيوان في مراحل حياته، كتحول دعموص الضفدع إلى ضفدع بالغ'),
        dict(front='التحلل الذاتي', back='هضم الخلية لمحتوياتها بإنزيمات جسيماتها الحالّة فتموت')]))
    Q = lambda i, q, opts, ans, ex: B.append(dict(id=i, type='custom.quiz', props=dict(question=q, options=opts, answerIndex=ans, explanation=ex)))
    Q('q1', 'بماذا تُحاط الجسيمات الحالّة؟', ['غشاء مزدوج الطبقة', 'جدار خلوي', 'غشاء أحادي الطبقة', 'لا يحيط بها شيء'], 2, 'الجسيمات الحالّة حويصلات محاطة بغشاء واحد.')
    Q('q2', 'كم إنزيمًا محلِّلًا تحتوي الجسيمات الحالّة؟', ['أكثر من 40 إنزيمًا', 'إنزيمًا واحدًا فقط', 'أقل من عشرة إنزيمات', 'لا تحتوي إنزيمات'], 0, 'تحتوي أعدادًا كبيرة منها، يزيد عددها على 40.')
    Q('q3', 'أي الخلايا تكثر فيها الجسيمات الحالّة؟', ['توجد في الخلايا النباتية فقط', 'توجد في الخلايا الميتة فقط', 'لا توجد في الخلايا الحيوانية', 'الخلايا القابلة للبلعمة كالخلايا العدلة'], 3, 'توجد في جميع الخلايا تقريبًا، وتكثر في الخلايا التي تتميز بالبلعمة.')
    Q('q4', 'ما سبب اختفاء ذنب الدعموص عند تحوله إلى ضفدع؟', ['انقسام خلايا الذنب بسرعة', 'تحرر إنزيمات الجسيمات الحالّة وهضم محتوى خلايا الذنب', 'تحول الذنب إلى بلاستيدات', 'توقف الغذاء عن الوصول إليه فقط'], 1, 'هذا من التحول الشكلي، ويتم بالتحلل الذاتي.')
    Q('q5', 'ماذا يحدث عند تحرر إنزيمات الجسيمات الحالّة إلى سايتوبلازم الخلية؟', ['تتضاعف الخلية', 'تتحول إلى خلية سليمة أخرى', 'يُهضم محتوى السايتوبلازم من الجزيئات الكبيرة وتموت الخلية', 'لا يحدث شيء'], 2, 'تسمى هذه العملية التحلل الذاتي.')
    Q('q6', 'ما اسم العملية التي تهضم فيها الخلية محتوياتها بإنزيمات جسيماتها الحالّة فتموت؟', ['التحلل الذاتي', 'البلعمة', 'التحول الشكلي', 'الانتشار'], 0, 'البلعمة ابتلاع، والتحول الشكلي تغيّر الشكل، أما التحلل الذاتي فهو الهضم الذاتي للخلية.')
    TF = lambda i, q, a: B.append(dict(id=i, type='custom.trueFalse', props=dict(question=q, answer=a)))
    TF('tf1', 'الجسيمات الحالّة حويصلات محاطة بغشاء أحادي الطبقة.', True)
    TF('tf2', 'توجد الجسيمات الحالّة في الخلايا النباتية فقط.', False)
    TF('tf3', 'تسهم الجسيمات الحالّة في تدوير العناصر في الطبيعة عن طريق التحلل الذاتي.', True)
    TF('tf4', 'عند موت الكائن الحي تبقى خلاياه سليمة لأن الجسيمات الحالّة تتوقف عن العمل.', False)
    M = lambda i, t, pairs: B.append(dict(id=i, type='custom.matching', props=dict(title=t, pairs=[dict(left=a, right=b) for a, b in pairs])))
    M('m1', 'طابق المصطلح بمعناه', [('الجسيمات الحالّة', 'حويصلات بغشاء أحادي الطبقة تحوي إنزيمات محلِّلة'), ('البلعمة', 'ابتلاع الخلية لجسيمات من محيطها'), ('التحلل الذاتي', 'هضم الخلية لمحتوياتها بإنزيمات جسيماتها الحالّة'), ('التحول الشكلي', 'تغيّر شكل الحيوان كتحول الدعموص إلى ضفدع')])
    M('m2', 'طابق الوظيفة بمثالها', [('التخلص من الشوائب', 'قطع المايتوكوندريا والأحياء المجهرية'), ('التحول الشكلي', 'اختفاء ذنب الدعموص'), ('تحطيم الخلايا', 'عند موت الكائن الحي'), ('تدوير العناصر', 'من خلال التحلل الذاتي')])
    M('m3', 'طابق الخلية أو الكائن بالعملية', [('الخلية العدلة', 'البلعمة'), ('دعموص الضفدع', 'التحول الشكلي'), ('الكائن بعد موته', 'تحطيم خلاياه'), ('الجسيم الحال', 'الهضم داخل الخلية')])
    G('g_type', 'custom.typeAnswer', dict(question='ما اسم العملية التي تموت فيها الخلية بإنزيمات جسيماتها الحالّة؟', answers=['التحلل الذاتي', 'تحلل ذاتي', 'التحلل الذاتى'], hint='عملية تنتهي بموت الخلية، واسمها من كلمتين', caseSensitive=False))
    G('g_balloon', 'custom.balloonPop', dict(title='فرقِع العبارات الصحيحة', prompt='اختر العبارات الصحيحة عن الجسيمات الحالّة:', seconds=25,
        correct=['تحوي أكثر من 40 إنزيمًا', 'غشاؤها أحادي الطبقة', 'تهضم داخل الخلية'], wrong=['توجد في النباتات فقط', 'غشاؤها مزدوج', 'تُنتج الطاقة للخلية']))
    G('g_speed', 'custom.speedQuiz', dict(title='مراجعة سريعة', seconds=45, lives=3, questions=[
        dict(q='غشاء الجسيمات الحالّة:', options=['أحادي الطبقة', 'مزدوج الطبقة', 'جدار خلوي', 'لا غشاء لها'], answerIndex=0),
        dict(q='عدد إنزيماتها المحلِّلة:', options=['أقل من 10', 'إنزيم واحد', 'أكثر من 40', 'لا شيء'], answerIndex=2),
        dict(q='من الخلايا الكثيرة الجسيمات الحالّة:', options=['الخلايا العدلة', 'خلايا الجدار الخلوي', 'الفيروسات', 'البلاستيدات'], answerIndex=0),
        dict(q='سبب اختفاء ذنب الدعموص:', options=['التنفس', 'التحلل الذاتي', 'الانتشار', 'البناء الضوئي'], answerIndex=1),
        dict(q='تساهم الجسيمات الحالّة بعد موت الكائن في:', options=['تحطيم الخلايا وتدوير العناصر', 'بناء الخلايا', 'إنتاج الطاقة', 'نقل الأكسجين'], answerIndex=0)]))
    G('g_write', 'custom.writing', dict(prompt='اشرح بكلماتك لماذا يختفي ذنب الدعموص عند تحوله إلى ضفدع، مستعملًا: الجسيمات الحالّة، الإنزيمات، التحلل الذاتي.',
        hint='ابدأ بما يحدث للإنزيمات، ثم ما يحدث لمحتوى الخلية.',
        sample='عندما يتحول الدعموص إلى ضفدع بالغ تتحرر الإنزيمات من الجسيمات الحالّة إلى سايتوبلازم خلايا الذنب، فيُهضم محتوى السايتوبلازم من الجزيئات الكبيرة وتموت الخلايا. وتسمى هذه العملية التحلل الذاتي، ولذلك يختفي الذنب.'))
    return B

cols = ['#fbbf24', '#38bdf8', '#4ade80', '#fbbf24', '#38bdf8', '#4ade80']
EXTRA += "@S .b-en0{left:12.8em;top:11.3em}\n@S .b-en1{left:9.5em;top:12.9em}\n@S .b-en2{left:11.6em;top:8.3em}\n@S .b-en3{left:13.5em;top:14.1em}\n@S .b-en4{left:7.3em;top:10.6em}\n@S .b-en5{left:15.1em;top:8.9em}\n@S .b-en6{left:10.0em;top:16.0em}\n@S .b-en7{left:8.9em;top:6.7em}\n@S .b-en8{left:16.5em;top:13.2em}\n@S .b-en9{left:5.9em;top:13.5em}\n@S .b-en10{left:13.9em;top:5.7em}\n@S .b-en11{left:13.2em;top:17.4em}\n@S .b-en12{left:5.5em;top:7.9em}\n@S .b-en13{left:18.1em;top:9.8em}\n"
EXTRA += ''.join('@S .b-el%d{left:%.1fem;background:%s;box-shadow:0 0 .8em %s}\n' % (i, 12 + i * 3.2, cols[i], cols[i]) for i in range(6))
EXTRA += ''.join('@S .mc-c%d{left:%.1fem}\n' % (i, 2.2 + i * 6.3) for i in range(6))
EXTRA += '@S .md1{left:2em;top:2.6em}@S .md2{left:16em;top:7.6em}@S .md3{left:30em;top:2.6em}\n'
CSS_EXTRA = EXTRA.replace('@S', S)
b = blocks()
nact = len([x for x in b if x['type'] not in ('paragraph', 'custom.callout')])
css = build_css() + '\n' + CSS_EXTRA
html = layout(nact)
full = dict(version=1, blocks=b, layout=dict(html=html, css=css))
json.dump(full, open(OUT + '/bio.json', 'w', encoding='utf-8'), ensure_ascii=False)
EXQ = len([x for x in b if x['type'] in ('custom.quiz', 'custom.trueFalse', 'custom.matching', 'custom.exercise')])
print('blocks:', len(b), '| activities:', nact, '| exercise_block_count:', EXQ, '| html:', len(html), '| css:', len(css))
