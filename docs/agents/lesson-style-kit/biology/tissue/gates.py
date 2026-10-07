# -*- coding: utf-8 -*-
"""Mechanical gates for a finished lesson JSON.
Usage: python3 gates.py <lesson.json> <bio|phy> [ar|en]
Prints PASS/FAIL per gate and exits 1 if any FAIL."""
import json, re, sys
path, subj = sys.argv[1], sys.argv[2]
SUBJ_N = (subj == 'phyn')
if SUBJ_N: subj = 'phy'
lang = sys.argv[3] if len(sys.argv) > 3 else None
j = json.load(open(path, encoding='utf-8'))
lay = j['i18n'][lang]['layout'] if lang else j['layout']
blocks = j['i18n'][lang]['blocks'] if lang else j['blocks']
html, css = lay['html'], lay['css']
R = []
def chk(name, ok, extra=''):
    R.append((ok, name, extra))
EXPECT = {'bio': dict(blocks=31, exercises=13, tf=[True, False, True, False], quizzes=6, matches=3),
          'phy': dict(blocks=28, exercises=7, tf=[True, False, True], quizzes=3, matches=1)}[subj]
ALLOWED_TYPES = {'paragraph', 'custom.callout', 'custom.fillBlanks', 'custom.categorize', 'custom.sortOrder', 'custom.dragWords', 'custom.flashcards',
                 'custom.quiz', 'custom.trueFalse', 'custom.matching', 'custom.typeAnswer', 'custom.balloonPop', 'custom.speedQuiz', 'custom.writing'}
if subj == 'phy': ALLOWED_TYPES |= {'custom.hotspot', 'custom.memory'}
EX = {'custom.quiz', 'custom.trueFalse', 'custom.matching', 'custom.exercise'}
TAGS = set('div section header footer span p h1 h2 ul ol li b i u em details summary'.split())
if SUBJ_N: TAGS |= set('table thead tbody tr td th br'.split())
ATTRS = set('class data-block role aria-label aria-hidden aria-live open'.split())
ORDER = {'bio': dict(array=['p_intro', 'p_what', 'p_where', 'c_def', 'p_func', 'c_trap', 'p_meta', 'c_auto', 'p_sum', 'g_fill', 'g_cat', 'g_sort', 'g_drag', 'g_flash', 'q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'tf1', 'tf2', 'tf3', 'tf4', 'm1', 'm2', 'm3', 'g_type', 'g_balloon', 'g_speed', 'g_write'], slots=['p_intro', 'p_what', 'p_where', 'c_def', 'g_fill', 'p_func', 'c_trap', 'g_cat', 'p_meta', 'c_auto', 'g_sort', 'g_drag', 'p_sum', 'g_flash', 'q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'tf1', 'tf2', 'tf3', 'tf4', 'm1', 'm2', 'm3', 'g_type', 'g_balloon', 'g_speed', 'g_write']),
         'phy': dict(array=['p_intro', 'p_parts', 'c_parts', 'p_charge', 'c_net', 'p_face', 'p_field', 'c_field', 'p_sym', 'p_sum', 'g_hot', 'g_sort', 'g_drag', 'g_cat', 'g_flash', 'g_fill', 'q1', 'q2', 'q3', 'tf1', 'tf2', 'tf3', 'g_match', 'g_mem', 'g_type', 'g_speed', 'g_balloon', 'g_write'], slots=['p_intro', 'p_parts', 'c_parts', 'g_hot', 'p_charge', 'c_net', 'g_sort', 'p_face', 'g_drag', 'p_field', 'c_field', 'g_cat', 'p_sym', 'g_flash', 'p_sum', 'g_fill', 'q1', 'q2', 'q3', 'tf1', 'tf2', 'tf3', 'g_match', 'g_mem', 'g_type', 'g_speed', 'g_balloon', 'g_write'])}[subj]
if SUBJ_N:
    ALLOWED_TYPES |= {'custom.estimate'}
    EXPECT = dict(EXPECT, blocks=30)
    def _ins(lst):
        lst = list(lst); lst.insert(lst.index('c_field') + 1, 'p_example'); lst.insert(lst.index('g_mem'), 'g_est'); return lst
    ORDER = dict(array=_ins(ORDER['array']), slots=_ins(ORDER['slots']))
# Owner-approved introduction profile (2026-10-08): seven text blocks, no exercises.
EXPECT = dict(blocks=11, exercises=0, tf=[], quizzes=0, matches=0)
ORDER = dict(array=['p_intro', 'p_origin', 'c_definition', 'p_development', 'p_growth', 'p_apical', 'p_lateral', 'p_cambium', 'p_intercalary', 'p_figure', 'p_summary'], slots=['p_intro', 'p_origin', 'c_definition', 'p_development', 'p_growth', 'p_apical', 'p_lateral', 'p_cambium', 'p_intercalary', 'p_figure', 'p_summary'])
ALLOWED_TYPES = {'paragraph','custom.callout'}
# envelope + sizes
chk('G1 JSON has version/blocks/layout', all(k in j for k in ('version', 'blocks', 'layout')))
chk('G1 sizes within limits (1MB json, 200KB html, 100KB css, 500 blocks)', len(json.dumps(j, ensure_ascii=False).encode()) < 1_000_000 and len(html) < 200_000 and len(css) < 100_000 and len(blocks) <= 500,
    'json=%d html=%d css=%d' % (len(json.dumps(j, ensure_ascii=False).encode()), len(html), len(css)))
# blocks
ids = [b['id'] for b in blocks]
chk('G8 block ids unique', len(ids) == len(set(ids)))
chk('G8 block count == %d' % EXPECT['blocks'], len(blocks) == EXPECT['blocks'], str(len(blocks)))
bad = sorted({b['type'] for b in blocks} - ALLOWED_TYPES)
chk('G8 only allowed block types', not bad, ','.join(bad))
slots = re.findall(r'data-block="([^"]+)"', html)
chk('G8 blocks ARRAY order == the subject\'s fixed array order', ids == ORDER['array'], 'got %s' % ids if ids != ORDER['array'] else '')
chk('G8 layout SLOT order == the subject\'s fixed slot order (each block exactly once)', slots == ORDER['slots'], 'missing=%s extra=%s' % (sorted(set(ORDER['slots']) - set(slots)), sorted(set(slots) - set(ORDER['slots']))) if slots != ORDER['slots'] else '')
ex = sum(1 for b in blocks if b['type'] in EX)
chk('G8 exercise_block_count == %d' % EXPECT['exercises'], ex == EXPECT['exercises'], str(ex))
tf = [b['props']['answer'] for b in blocks if b['type'] == 'custom.trueFalse']
chk('G8 trueFalse order %s' % ''.join('T' if x else 'F' for x in EXPECT['tf']), tf == EXPECT['tf'], ''.join('T' if x else 'F' for x in tf))
qs = [b for b in blocks if b['type'] == 'custom.quiz']
chk('G8 every quiz: 4 options, explanation, valid answerIndex', all(len(q['props']['options']) == 4 and q['props'].get('explanation') and 0 <= q['props']['answerIndex'] < 4 for q in qs))
chk('G8 quiz answerIndex uses at least 2 different positions', not qs, str([q['props']['answerIndex'] for q in qs]))
chk('G8 matching pairs >= 4', all(len(b['props']['pairs']) >= 4 for b in blocks if b['type'] == 'custom.matching'))
# html closed world
tags = set(re.findall(r'<([a-z0-9]+)[\s>/]', html)); attrs = set(re.findall(r'\s([a-zA-Z-]+)=', html))
chk('G3 only allowed tags', tags <= TAGS, ','.join(sorted(tags - TAGS)))
chk('G3 only allowed attributes (no type/dir/lang/style)', attrs <= ATTRS, ','.join(sorted(attrs - ATTRS)))
chk('G3 exactly one h1', html.count('<h1') == 1)
chk('G3 root is ph-lesson ph-ar/ph-en', re.match(r'<div class="ph-lesson ph-(ar|en)">', html) is not None)
chk('G3 forbidden tags absent (script/iframe/svg/sup/sub/math)', not re.search(r'<(script|iframe|svg|sup|sub|math|object|embed|meta|link|base)\b', html))
chk('G3 no on*= handlers / javascript:', not re.search(r'\son[a-z]+=|javascript:', html))
# css
def rules(c):
    out, i, n = [], 0, len(c)
    while i < n:
        k = c.find('{', i)
        if k < 0: break
        sel = c[i:k].strip(); d, m = 1, k + 1
        while m < n and d: d += (c[m] == '{') - (c[m] == '}'); m += 1
        out.append((sel, c[k + 1:m - 1])); i = m
    return out
rs = rules(css)
def unscoped(rs):
    bad = []
    for sel, body in rs:
        if sel.startswith('@keyframes') or sel.startswith('@font'): continue
        if sel.startswith('@media'):
            bad += unscoped(rules(body)); continue
        if sel.startswith('@'): continue
        for part in sel.split(','):
            if not part.strip().startswith('.lesson-custom-scope'): bad.append(part.strip()[:50])
    return bad
chk('G1 every CSS rule scoped to .lesson-custom-scope', not unscoped(rs), str(unscoped(rs)[:2]))
frac = re.findall(r'(?:^|[{};,\s])(\d+\.\d+)%\s*[{,]', css)
chk('G1 keyframe percentages are whole numbers', not frac, str(frac[:3]))
FORB = [':has(', 'details[name', '@property', '@container', 'animation-timeline', 'aspect-ratio', '@import', 'url(http', 'expression(', 'backdrop-filter', 'clip-path', ':is(', ':where(', '@layer', 'color-mix(', 'subgrid']
hit = [f for f in FORB if f in css or f in html]
chk('G1 forbidden CSS/HTML features absent', not hit, ','.join(hit))
chk('G1 letter-spacing never non-zero', not re.search(r'letter-spacing:\s*[^0;}]', css))
# text scans
def texts():
    for b in blocks:
        def walk(o, k=None):
            if isinstance(o, str):
                if k not in ('imageUrl', 'type', 'id', 'kind'): yield o
            elif isinstance(o, list):
                for x in o: yield from walk(x)
            elif isinstance(o, dict):
                for kk, v in o.items(): yield from walk(v, kk)
        yield from walk(b.get('content', b.get('props')))
vis = re.sub(r'<[^>]+>', ' ', html)
vis = vis.replace('&middot;', ' ').replace('&amp;', ' ')
alltext = ' '.join(list(texts()) + [vis] + re.findall(r'aria-label="([^"]*)"', html))
chk('G7 no Arabic-Indic digits', not re.search('[٠-٩]', alltext + css))
if subj == 'bio':
    lat = re.findall(r'[A-Za-z]+', re.sub(r'&[a-z#0-9]+;', ' ', alltext))
    chk('G7 Biology: no Latin letters in any lesson text/aria', not lat, str(sorted(set(lat))[:6]))
chk('G9 no placeholder words (lorem/TODO/TBD/xxx)', not re.search(r'lorem|TODO|TBD|xxx', alltext, re.I))
ok = True
for good, name, extra in R:
    print(('PASS ' if good else 'FAIL ') + name + ((' -> ' + extra) if extra and not good else (' -> ' + extra if extra and 'size' in name else '')))
    ok &= good
print('RESULT:', 'ALL GATES PASS' if ok else 'FAILURES PRESENT'); sys.exit(0 if ok else 1)

