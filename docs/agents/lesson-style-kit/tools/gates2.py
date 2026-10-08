# -*- coding: utf-8 -*-
"""Mechanical gates for the Mathematics / Arabic / English / Islamic kit lessons.
Usage: python3 gates2.py <lesson.json> <math|arabic|english|islamic> [sources.json]
Exit code 1 if any FAIL. WARN lines never fail but MUST be reported in the delivery report."""
import json, re, sys
path, subj = sys.argv[1], sys.argv[2]
j = json.load(open(path, encoding='utf-8')); html, css = j['layout']['html'], j['layout']['css']; blocks = j['blocks']
R = []
def chk(name, ok, extra=''): R.append(('PASS' if ok else 'FAIL', name, extra))
def warn(name, extra=''): R.append(('WARN', name, extra))
ORDER = {"math": {"array": ["p_intro", "p_form", "c_def", "p_shift", "c_trap", "p_scale", "c_tip", "p_example", "p_sum", "g_fill", "g_cat", "g_sort", "g_drag", "g_flash", "q1", "q2", "q3", "q4", "q5", "tf1", "tf2", "tf3", "m1", "m2", "g_type", "g_est", "g_balloon", "g_speed", "g_write"], "slots": ["p_intro", "p_form", "c_def", "g_fill", "p_shift", "c_trap", "p_scale", "c_tip", "g_cat", "g_drag", "p_example", "g_sort", "p_sum", "g_flash", "q1", "q2", "q3", "q4", "q5", "tf1", "tf2", "tf3", "m1", "m2", "g_type", "g_est", "g_balloon", "g_speed", "g_write"]}, "arabic": {"array": ["p_intro", "p_def", "c_def", "p_types", "c_trap", "p_signs", "c_tip", "p_irab", "p_sum", "g_fill", "g_cat", "g_sort", "g_drag", "g_flash", "q1", "q2", "q3", "q4", "q5", "tf1", "tf2", "tf3", "m1", "m2", "g_type", "g_balloon", "g_speed", "g_write"], "slots": ["p_intro", "p_def", "c_def", "p_irab", "g_fill", "p_types", "c_trap", "g_cat", "p_signs", "c_tip", "g_sort", "g_drag", "p_sum", "g_flash", "q1", "q2", "q3", "q4", "q5", "tf1", "tf2", "tf3", "m1", "m2", "g_type", "g_balloon", "g_speed", "g_write"]}, "english": {"array": ["p_intro", "p_form", "c_form", "p_use1", "p_use2", "c_tip", "p_past", "c_trap", "p_sum", "g_fill", "g_cat", "g_sort", "g_drag", "g_flash", "q1", "q2", "q3", "q4", "q5", "tf1", "tf2", "tf3", "m1", "m2", "g_type", "g_balloon", "g_speed", "g_write"], "slots": ["p_intro", "p_form", "c_form", "g_fill", "p_use1", "p_use2", "c_tip", "g_cat", "g_drag", "p_past", "c_trap", "g_sort", "p_sum", "g_flash", "q1", "q2", "q3", "q4", "q5", "tf1", "tf2", "tf3", "m1", "m2", "g_type", "g_balloon", "g_speed", "g_write"]}, "islamic": {"array": ["p_intro", "p_ayah", "c_def", "p_meaning", "p_hadith", "c_tip", "p_fruits", "p_kinds", "c_trap", "p_sum", "g_fill", "g_cat", "g_sort", "g_drag", "g_flash", "q1", "q2", "q3", "q4", "q5", "tf1", "tf2", "tf3", "m1", "m2", "g_type", "g_balloon", "g_speed", "g_write"], "slots": ["p_intro", "p_ayah", "c_def", "p_meaning", "g_fill", "p_hadith", "c_tip", "p_fruits", "g_cat", "p_kinds", "c_trap", "g_sort", "g_drag", "p_sum", "g_flash", "q1", "q2", "q3", "q4", "q5", "tf1", "tf2", "tf3", "m1", "m2", "g_type", "g_balloon", "g_speed", "g_write"]}}
TAGS = set('div section header footer span p h1 h2 ul ol li b i details summary'.split())
ATTRS = set('class data-block role aria-label aria-hidden aria-live open'.split())
ALLOWED = {'paragraph', 'custom.callout', 'custom.fillBlanks', 'custom.categorize', 'custom.sortOrder', 'custom.dragWords', 'custom.flashcards', 'custom.quiz', 'custom.trueFalse', 'custom.matching', 'custom.typeAnswer', 'custom.balloonPop', 'custom.speedQuiz', 'custom.writing'}
if subj == 'math': ALLOWED |= {'custom.estimate'}
EX = {'custom.quiz', 'custom.trueFalse', 'custom.matching', 'custom.exercise'}
ids = [b['id'] for b in blocks]; O = ORDER[subj]
chk('G1 envelope', all(k in j for k in ('version', 'blocks', 'layout')) and 'i18n' not in j)
chk('G1 sizes (1MB json, 200KB html, 100KB css)', len(json.dumps(j, ensure_ascii=False).encode()) < 1000000 and len(html) < 200000 and len(css) < 100000, 'html=%d css=%d' % (len(html), len(css)))
chk('G8 block ids unique', len(ids) == len(set(ids)))
chk('G8 blocks ARRAY order == fixed order (%d blocks)' % len(O['array']), ids == O['array'])
slots = re.findall(r'data-block="([^"]+)"', html)
chk('G8 layout SLOT order == fixed order', slots == O['slots'], 'missing=%s extra=%s' % (sorted(set(O['slots']) - set(slots)), sorted(set(slots) - set(O['slots']))) if slots != O['slots'] else '')
bad = sorted({b['type'] for b in blocks} - ALLOWED); chk('G8 only allowed block types', not bad, ','.join(bad))
chk('G8 exercise_block_count == 10', sum(1 for b in blocks if b['type'] in EX) == 10)
tf = [b['props']['answer'] for b in blocks if b['type'] == 'custom.trueFalse']; chk('G8 trueFalse order T,F,T', tf == [True, False, True], str(tf))
qs = [b for b in blocks if b['type'] == 'custom.quiz']
chk('G8 five quizzes, 4 options, explanation, >=2 answer positions', len(qs) == 5 and all(len(q['props']['options']) == 4 and q['props'].get('explanation') for q in qs) and len({q['props']['answerIndex'] for q in qs}) >= 2, str([q['props']['answerIndex'] for q in qs]))
chk('G8 matching: 2 blocks x 4 pairs', [len(b['props']['pairs']) for b in blocks if b['type'] == 'custom.matching'] == [4, 4])
tags = set(re.findall(r'<([a-z0-9]+)[\s>/]', html)); attrs = set(re.findall(r'\s([a-zA-Z-]+)=', html))
chk('G3 only allowed tags', tags <= TAGS, ','.join(sorted(tags - TAGS))); chk('G3 only allowed attributes (no type/dir/lang/style)', attrs <= ATTRS, ','.join(sorted(attrs - ATTRS)))
chk('G3 exactly one h1', html.count('<h1') == 1)
chk('G3 root class', re.match(r'<div class="ph-lesson ph-(%s)">' % ('en' if subj == 'english' else 'ar'), html) is not None)
chk('G3 no forbidden tags/handlers', not re.search(r'<(script|iframe|svg|sup|sub|math|object|embed|meta|link|base)\b|\son[a-z]+=|javascript:', html))
chk('G3 no leftover authoring marks', '⟦' not in html + css and '⟧' not in html + css)
def rules(c):
    out, i, n = [], 0, len(c)
    while i < n:
        k = c.find('{', i)
        if k < 0: break
        sel = c[i:k].strip(); d, m = 1, k + 1
        while m < n and d: d += (c[m] == '{') - (c[m] == '}'); m += 1
        out.append((sel, c[k + 1:m - 1])); i = m
    return out
def unscoped(rs):
    bad = []
    for sel, body in rs:
        if sel.startswith('@keyframes') or sel.startswith('@font'): continue
        if sel.startswith('@media'): bad += unscoped(rules(body)); continue
        if sel.startswith('@'): continue
        for part in sel.split(','):
            if not part.strip().startswith('.lesson-custom-scope'): bad.append(part.strip()[:50])
    return bad
chk('G1 every CSS rule scoped to .lesson-custom-scope', not unscoped(rules(css)), str(unscoped(rules(css))[:2]))
chk('G1 keyframe percentages are whole numbers', not re.findall(r'(?:^|[{};,\s])(\d+\.\d+)%\s*[{,]', css))
FORB = [':has(', 'details[name', '@property', '@container', 'animation-timeline', 'aspect-ratio', '@import', 'url(http', 'expression(', 'backdrop-filter', 'clip-path', ':is(', ':where(', '@layer', 'color-mix(', 'subgrid']
chk('G1 forbidden CSS/HTML features absent', not [f for f in FORB if f in css or f in html], ','.join(f for f in FORB if f in css or f in html))
chk('G1 letter-spacing never non-zero', not re.search(r'letter-spacing:\s*[^0;}]', css))
# VIDEO IS ESSENTIAL
chk('V1 video section present (.bc with .bs stage)', 'class="bc"' in html and 'class="bs"' in html)
chk('V2 exactly 6 captions (c1..c6) and 6 chips', len(re.findall(r'<p class="c[1-6]">', html)) == 6 and len(re.findall(r'<div class="bc-chips">(?:<span>[^<]*</span>){6}</div>', html)) == 1)
chk('V3 pause button <details class="bc-pause"> comes BEFORE the stage', html.find('class="bc-pause"') != -1 and html.find('class="bc-pause"') < html.find('class="bs"'))
chk('V4 progress bar and captions list present', 'class="bc-prog"' in html and 'class="bc-script"' in html)
chk('V5 video label says 50 seconds', ('50 ثانية' in html) or ('50 s' in html))
chk('V6 six scene captions animate on the fixed 50 s timeline (c-cap1..6 keyframes)', all(('c-cap%d' % i) in css for i in range(1, 7)) and '50s' in css)
chk('V7 reduced-motion fallback present', 'prefers-reduced-motion' in css)
chk('V8 at least 3 labs (details.pt rows) and a predict box', html.count('class="lab') >= 4 and html.count('class="ph-det ') >= 3 and html.count('<details class="pt ') >= 8)
# text scans
def texts():
    def walk(o, k=None):
        if isinstance(o, str):
            if k not in ('imageUrl', 'type', 'id', 'kind'): yield o
        elif isinstance(o, list):
            for x in o: yield from walk(x)
        elif isinstance(o, dict):
            for kk, v in o.items(): yield from walk(v, kk)
    for b in blocks: yield from walk(b.get('content', b.get('props')))
vis = re.sub(r'<[^>]+>', ' ', html).replace('&middot;', ' ').replace('&amp;', ' ').replace('&lt;', ' ').replace('&gt;', ' ')
alltext = ' '.join(list(texts()) + [vis] + re.findall(r'aria-label="([^"]*)"', html))
chk('G7 no Arabic-Indic digits', not re.search('[٠-٩]', alltext))
chk('G9 no placeholder words', not re.search(r'lorem|TODO|TBD|xxx', alltext, re.I))
if subj == 'english':
    chk('G7 English lesson: no Arabic letters in any lesson text', not re.search('[\u0600-\u06FF]', alltext))
if subj in ('arabic', 'islamic'):
    lat = re.findall(r'[A-Za-z]+', re.sub(r'&[a-z#0-9]+;', ' ', alltext)); chk('G7 Arabic-only lesson: no Latin letters', not lat, str(sorted(set(lat))[:6]))
if subj == 'arabic':
    ex_words = re.findall(r'[\u0621-\u064A]+[\u064B-\u0652]+[\u0621-\u064A\u064B-\u0652]*', alltext)
    chk('AR1 example words carry vowel marks (tashkeel found in >= 40 words)', len(ex_words) >= 40, str(len(ex_words)))
if subj == 'islamic':
    src = json.load(open(sys.argv[3] if len(sys.argv) > 3 else 'sources.json', encoding='utf-8'))
    for key in ('ayah', 'hadith'):
        t = src[key]['text']
        chk('IS1 %s text appears verbatim in a text block' % key, any(t in x for x in texts()))
        chk('IS1 %s text appears verbatim in the layout card' % key, t in html and t in re.sub(r'<[^>]+>', '', html))
        if str(src[key].get('verified_by', '')).upper().startswith('NOT VERIFIED') or not src[key].get('verified_by'): warn('IS2 %s source NOT VERIFIED: this lesson MUST NOT be published' % key, src[key].get('source_file', ''))
    chk('IS3 no honorific glyph (write صلى الله عليه وسلم in full)', 'ﷺ' not in alltext)
    sacred = [src['ayah']['text'], src['hadith']['text']]
    games = [b for b in blocks if b['type'] in ('custom.dragWords', 'custom.sortOrder', 'custom.fillBlanks', 'custom.matching', 'custom.memory', 'custom.categorize')]
    gt = ' '.join(' '.join(texts_ for texts_ in [json.dumps(b['props'], ensure_ascii=False)]) for b in games)
    chk('IS4 sacred text is never inside a shuffle/fill/match game', not any(re.sub(r'[\u064B-\u0652]', '', s)[:25] in re.sub(r'[\u064B-\u0652]', '', gt) for s in sacred))
for st, name, extra in R: print('%-4s %s%s' % (st, name, (' -> ' + extra) if extra and st != 'PASS' else ''))
fails = [r for r in R if r[0] == 'FAIL']; print('RESULT:', 'ALL GATES PASS' if not fails else '%d FAILURE(S)' % len(fails)); sys.exit(1 if fails else 0)
