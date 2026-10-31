# -*- coding: utf-8 -*-
"""Shared engine for the Mathematics, Arabic, English and Islamic style kits.
Subjects supply: THEME, art CSS, stage HTML, scene definitions, lab content, blocks. Everything else is fixed here."""
import json, os, re, urllib.parse
S = '.lesson-custom-scope'
EASE = 'cubic-bezier(.25,.8,.25,1)'
T0 = 50
HERE = os.path.dirname(os.path.abspath(__file__))

# ------------------------------------------------------------------ svg sprites
def uri(svg_str):
    return 'url("data:image/svg+xml,%s")' % urllib.parse.quote(svg_str, safe="/:=;,' ()-._~!*")
def svg(w, h, body):
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d">%s</svg>' % (w, h, body)

# ------------------------------------------------------------------ keyframes (whole-number percentages only)
def kf(name, steps):
    d = {}
    for p, c in steps:
        d[p] = c
    return '@keyframes %s{%s}' % (name, ''.join('%d%%{%s}' % (p, d[p]) for p in sorted(d)))
def win(name, a, b, c, d, frm, to):
    o0 = 'opacity:0;' + frm
    o1 = 'opacity:1;' + to
    return kf(name, [(0, o0), (a, o0), (b, o1), (c, o1), (d, 'opacity:0;' + to), (100, o0)])
H = 'opacity:0;'

# FIXED video timeline (identical for every new-kit subject): 6 scenes, 50 s, 1 % = 0.5 s
SCENES_S = [(0, 8), (8, 16), (16, 26), (26, 33), (33, 42), (42, 50)]
CAPS = [(1, 3, 14, 16), (17, 19, 30, 32), (33, 35, 50, 52), (53, 55, 64, 66), (67, 69, 82, 84), (85, 87, 97, 99)]
SEG = [(0, 16), (16, 32), (32, 52), (52, 66), (66, 84), (84, 100)]

class Movie:
    def __init__(self):
        self.css = []
    def aw(self, sel, name, a, b, c, d, frm='', to='transform:none;', extra=''):
        self.css.append(win(name, a, b, c, d, frm, to))
        self.css.append('%s .bc %s{animation:%s %ds %s infinite;%s}' % (S, sel, name, T0, EASE, extra))
    def raw(self, sel, name, steps, extra=''):
        self.css.append(kf(name, steps))
        self.css.append('%s .bc %s{animation:%s %ds %s infinite;%s}' % (S, sel, name, T0, EASE, extra))
    def finish(self, on, off):
        for n, (a, b, c, d) in enumerate(CAPS, 1):
            self.css.append(win('c-cap%d' % n, a, b, c, d, 'transform:translateY(.5rem);', 'transform:none;'))
            self.css.append('%s .bc-subs .c%d{animation:c-cap%d %ds ease infinite}' % (S, n, n, T0))
        for n, (s, e) in enumerate(SEG):
            st = [(0, on if s == 0 else off)]
            if s > 0:
                st += [(s - 1, off), (s, on)]
            st += [(e - 1 if e < 100 else 99, on), (e if e < 100 else 100, off if e < 100 else (on if s == 0 else off))]
            self.css.append(kf('c-ch%d' % n, st))
            self.css.append('%s .bc-chips span:nth-child(%d){animation:c-ch%d %ds linear infinite}' % (S, n + 1, n, T0))
        self.css.append(kf('c-prog', [(0, 'transform:scaleX(0)'), (100, 'transform:scaleX(1)')]))
        self.css.append('%s .bc-prog i{animation:c-prog %ds linear infinite}' % (S, T0))
        self.css.append('%s .bc-pause[open] ~ .bs *,%s .bc-pause[open] ~ .bc-subs *,%s .bc-pause[open] ~ .bc-bar *,%s .bc-pause[open] ~ .bc-chips *{animation-play-state:paused!important}' % (S, S, S, S))
        return '\n'.join(self.css)

# ------------------------------------------------------------------ themes
AR_FONT = '"IBM Plex Sans Arabic","Noto Sans Arabic","Noto Naskh Arabic","Segoe UI",Tahoma,Arial,sans-serif'
EN_FONT = '"IBM Plex Sans","Segoe UI",system-ui,-apple-system,Roboto,Arial,sans-serif'
def theme(**kw):
    base = dict(font=AR_FONT, size='1.04rem', lh='2', lang='ar', ink='#10302B', muted='#48675F', paper='#F2FAF6', line='#D3E9E1',
                a='#0F766E', ad='#0B5A54', a2='#2DD4BF', a3='#16A394', b='#F59E0B', bd='#B45309', b2='#fbbf24', b3='#ffe3a8',
                dk='#0A332F', s1='#14524d', s2='#0a2f2c', s3='#05181a', onb='#3b2100', soft='#cfeee6', tag='#fde7b0',
                hero='linear-gradient(140deg,#0A332F,#0F766E)')
    base.update(kw)
    return base

def css(T, art_css='', movie_css=''):
    s = open(os.path.join(HERE, 'core.css.tpl'), encoding='utf-8').read()
    rtl = T['lang'] == 'ar'
    M = {'FONT': T['font'], 'SIZE': T['size'], 'LH': T['lh'], 'DIR': 'rtl' if rtl else 'ltr', 'ALIGN': 'right' if rtl else 'left', 'INK': T['ink'],
         'MUTED': T['muted'], 'PAPER': T['paper'], 'LINE': T['line'], 'A': T['a'], 'AD': T['ad'], 'A2': T['a2'], 'A3': T['a3'], 'B': T['b'],
         'BD': T['bd'], 'B2': T['b2'], 'B3': T['b3'], 'DK': T['dk'], 'S1': T['s1'], 'S2': T['s2'], 'S3': T['s3'], 'ONB': T['onb'], 'SOFT': T['soft'], 'TAG': T['tag']}
    for k, v in M.items():
        s = s.replace('@@%s@@' % k, v)
    s = s.replace('@S', S)
    extra = '%s .ph-hero{background:radial-gradient(circle at 12%% 10%%,rgba(255,255,255,.14),transparent 38%%),%s}\n' % (S, T['hero'])
    if not rtl:
        extra += ('%(s)s .ph-obj li{padding:.1rem 0 .1rem 1.7rem}\n%(s)s .ph-obj li::before{right:auto;left:0}\n%(s)s .pt summary::after{margin-right:0;margin-left:auto}\n'
                  '%(s)s .bc-top,%(s)s .bc-subs,%(s)s .bc-chips,%(s)s .bc-prog{direction:ltr}\n%(s)s .bc-prog i{transform-origin:0 50%%}\n'
                  '%(s)s .bs b{direction:ltr}\n%(s)s .bc-script{padding-right:0;padding-left:1.3rem;direction:ltr}\n%(s)s .bc-dur{margin-inline-start:auto}\n') % {'s': S}
    return s + '\n' + extra + art_css.replace('@S', S) + '\n' + movie_css

# ------------------------------------------------------------------ layout helpers
def slot(i):
    return '<div class="ph-slot"><div data-block="%s"></div></div>' % i
def sec(n, title, tags, body):
    return '\n  <section class="ph-sec"><div class="ph-sec-head"><span class="ph-num">%02d</span><h2 class="ph-h2">%s</h2></div><div class="ph-tags">%s</div></section>\n  %s' % (n, title, tags, body)
def rows(items, first_open=False, cls='pt'):
    """items: (extra_class, title, note_html). Independent <details>, later row wins in CSS."""
    return ''.join('<details class="%s %s"%s><summary>%s</summary><div class="note">%s</div></details>' % (cls, c, ' open' if (first_open and i == 0) else '', t, n) for i, (c, t, n) in enumerate(items))
def lab(head, rows_html, fig_html, hint='', cls=''):
    return '<div class="lab%s">\n  <p class="lab-head"><i></i>%s</p>\n  %s\n  %s\n  %s\n</div>' % ((' ' + cls) if cls else '', head, rows_html, fig_html, ('<p class="lab-hint">%s</p>' % hint) if hint else '')
def predict(head, q, opts):
    """opts: list of (kind, title, body) with kind in 'no','ok'"""
    return '<div class="lab">\n  <p class="lab-head"><i></i>%s</p>\n  <p class="lab-q">%s</p>\n  %s\n</div>' % (head, q, ''.join('<details class="ph-det %s"><summary>%s</summary><div class="bd">%s</div></details>' % o for o in opts))
def video(label, dur, pause_aria, stage_html, caps, chips):
    return ('<section class="bc">\n  <div class="bc-top"><span class="bc-rec"></span><b>%s</b><span class="bc-dur">%s</span></div>\n'
            '  <details class="bc-pause"><summary aria-label="%s"></summary></details>\n  %s\n  <div class="bc-subs">%s</div>\n  <div class="bc-bar"><div class="bc-prog"><i></i></div></div>\n'
            '  <div class="bc-chips">%s</div>\n  <ol class="bc-script">%s</ol>\n</section>') % (
        label, dur, pause_aria, stage_html, ''.join('<p class="c%d">%s</p>' % (i + 1, c) for i, c in enumerate(caps)),
        ''.join('<span>%s</span>' % c for c in chips), ''.join('<li>%s</li>' % c for c in caps))
def page(lang, hero_html, eyebrow, objs, video_html, body, practice, practice_sub, closing, closing_sub, q_ids, intro_id='p_intro'):
    return ('<div class="ph-lesson ph-%s">\n  %s\n  <section class="ph-objectives"><h2 class="ph-eyebrow">%s</h2>\n    <ul class="ph-obj">%s</ul></section>\n  %s\n  %s\n  %s\n'
            '  <section class="ph-practice"><b>%s</b><span>%s</span></section>\n  %s\n  <footer class="ph-closing"><b>%s</b><span>%s</span></footer>\n</div>') % (
        lang, hero_html, eyebrow, ''.join('<li>%s</li>' % o for o in objs), slot(intro_id), video_html, body, practice, practice_sub,
        ''.join(slot(i) for i in q_ids), closing, closing_sub)
def hero(badge, title, sub, art_html, meta):
    return ('<header class="ph-hero">\n    <div class="ph-badge">%s</div>\n    <h1 class="ph-title">%s</h1>\n    <p class="ph-sub">%s</p>\n    %s\n    <div class="ph-meta">%s</div>\n  </header>' %
            (badge, title, sub, art_html, ''.join('<span>%s</span>' % m for m in meta)))

# ------------------------------------------------------------------ block helpers (shapes = 01-BLOCK-CATALOG.md)
class Blocks:
    def __init__(self): self.b = []
    def P(self, i, t): self.b.append(dict(id=i, type='paragraph', content=[dict(text=t)]))
    def CO(self, i, k, t): self.b.append(dict(id=i, type='custom.callout', props=dict(kind=k, text=t)))
    def G(self, i, t, **p): self.b.append(dict(id=i, type='custom.' + t, props=p))
    def Q(self, i, q, opts, ans, ex): self.G(i, 'quiz', question=q, options=opts, answerIndex=ans, explanation=ex)
    def TF(self, i, q, a): self.G(i, 'trueFalse', question=q, answer=a)
    def M(self, i, t, pairs): self.G(i, 'matching', title=t, pairs=[dict(left=a, right=b) for a, b in pairs])

# ------------------------------------------------------------------ assemble + write
def write(out_dir, name, html, css_text, blocks, i18n=None):
    full = dict(version=1, blocks=blocks, layout=dict(html=html, css=css_text))
    p = os.path.join(out_dir, name)
    json.dump(full, open(p, 'w', encoding='utf-8'), ensure_ascii=False)
    EX = ('custom.quiz', 'custom.trueFalse', 'custom.matching', 'custom.exercise')
    nact = len([x for x in blocks if x['type'] not in ('paragraph', 'custom.callout')])
    print('%s | blocks: %d | non-text: %d | exercise_block_count: %d | html: %d | css: %d' % (name, len(blocks), nact, len([x for x in blocks if x['type'] in EX]), len(html), len(css_text)))
    return p
def nact_of(blocks):
    return len([x for x in blocks if x['type'] not in ('paragraph', 'custom.callout')])
