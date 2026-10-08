# -*- coding: utf-8 -*-
import sys, os
sys.path.insert(0, os.environ.get('KIT_CORE') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'core'))
import core as C
OUT = sys.argv[1] if len(sys.argv) > 1 else '.'

THEME = C.theme(lang='en', font=C.EN_FONT, size='1.05rem', lh='1.85', ink='#0B2545', muted='#475569', paper='#F0F7FF', line='#D6E4F5', a='#1D4ED8', ad='#1E3A8A', a2='#60A5FA', a3='#2563EB',
                b='#F97316', bd='#C2410C', b2='#FDBA74', b3='#FED7AA', dk='#0B1D4D', s1='#1E3A8A', s2='#172554', s3='#0B1230', onb='#431407', soft='#DBEAFE', tag='#FED7AA',
                hero='linear-gradient(140deg,#0B1D4D 0%,#1D4ED8 60%,#38BDF8 130%)')

ART = r'''
@S .ha{display:flex;gap:.5rem;justify-content:center;margin:0 0 .7rem}
@S .ha b{font-size:1.1rem;padding:.25rem .9rem;border-radius:.8rem;color:#0B1D4D;animation:ph-float 3s ease-in-out infinite}
@S .ha .h1{background:#FED7AA}@S .ha .h2{background:#93C5FD;animation-delay:-1s}@S .ha .h3{background:#86EFAC;animation-delay:-2s}
@keyframes ph-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-.3rem)}}
@S .tln{left:4em;top:21em;width:52em;height:.4em;background:rgba(255,255,255,.75);border-radius:.2em}
@S .tk{left:0;top:21.8em;width:6em;margin-left:-3em;text-align:center;height:2em}
@S .tk b{font-size:1.7em;color:#BFDBFE;font-weight:600}
@S .tk::before{content:"";position:absolute;left:2.9em;top:-1.4em;width:.2em;height:1.2em;background:#BFDBFE}
@S .tnow b{color:#FDBA74;font-weight:800}
@S .tnow::before{background:#FDBA74;height:1.8em;top:-1.8em;width:.3em;left:2.85em}
@S .nowdot{left:53.2em;top:20.3em;width:1.8em;height:1.8em;border-radius:50%;background:#F97316;box-shadow:0 0 1.2em #F97316}
@S .fc{position:relative;width:12em;height:8em;border-radius:1.2em;border:.2em solid rgba(255,255,255,.4);background:rgba(255,255,255,.1);text-align:center;display:flex;flex-direction:column;justify-content:center}
@S .fc b{font-size:3em;line-height:1.3;color:#fff}
@S .fc i{font-style:normal;font-size:1.5em;color:@@TAG@@;line-height:1.4}
@S .fc .cl{position:absolute;left:0;top:0;right:0;bottom:0;border-radius:1em}
@S .fs{background:rgba(251,191,36,.3);border:.2em solid #FBBF24}@S .fa{background:rgba(96,165,250,.35);border:.2em solid #60A5FA}@S .fp{background:rgba(52,211,153,.3);border:.2em solid #34D399}
@S .fcrow{left:5em;top:5em;width:50em;height:9em;display:flex;gap:2em;justify-content:center}
@S .fc b,@S .fc i{position:relative}
@S .arc{border:.5em solid #FBBF24;border-bottom:0;box-sizing:border-box}
@S .arc1{left:8.2em;top:10em;width:45em;height:11em;border-radius:22.5em 22.5em 0 0/11em 11em 0 0}
@S .arc2{left:8.2em;top:10em;width:45em;height:11em;border-radius:22.5em 22.5em 0 0/11em 11em 0 0;border-color:#34D399}
@S .bar{left:8.2em;top:20.4em;width:9em;height:1.2em;border-radius:.6em;background:#FB7185;box-shadow:0 0 1em #FB7185}
@S .star{width:2.2em;height:2.2em;border-radius:50%;background:#FBBF24;box-shadow:0 0 1em #FBBF24;top:19.9em}
@S .st1{left:14em}@S .st2{left:28em}@S .st3{left:40em}
@S .bub{left:6em;top:4em;padding:.5em 1.4em;border-radius:1.4em;background:rgba(255,255,255,.93)}
@S .bub b{font-size:2.3em;color:#0B1D4D;line-height:1.5}
@S .bub2{left:30em;top:12em;background:#FED7AA}
@S .bs .tg{white-space:nowrap}
@S .t1{left:12em;top:2em}@S .t2{left:20em;top:25.5em}@S .t3{left:4em;top:25.5em}@S .t4{left:5em;top:25.5em}
@S .sum{left:6em;top:4em;width:48em;height:26em;border-radius:1.4em;background:rgba(254,215,170,.1);border:.2em solid rgba(254,215,170,.7);padding-top:1.5em;text-align:center}
@S .sum b{display:block;font-size:2.4em;line-height:1.8;color:#fff;direction:ltr}
@S .sum .g{color:#FED7AA;font-size:3.3em}
@S .lab .bs{order:-1}
@S .ph-ar .ph-example,@S .ph-en .ph-example{display:none}
@S .sc{position:relative;width:11em;height:7em;border-radius:1.1em;border:.2em solid rgba(255,255,255,.4);background:rgba(255,255,255,.1);text-align:center;display:flex;flex-direction:column;justify-content:center;transition:opacity .35s}
@S .sc b{font-size:2.6em;line-height:1.4;color:#fff}
@S .bld{left:3em;top:7em;width:54em;height:9em;display:flex;gap:1.5em;justify-content:center}
@S .bld .sc{width:13em;height:8em}
@S .bld .sc{position:relative}
@S .alt{display:none}
@S .lab .tln{top:21em}
'''
def lab_css():
    o = []
    # builder lab: rows s1 (he/she/it), p1 (irregular participle); later row wins
    o.append('@S .lb .sx .alt{display:none}')
    o.append('@S .lb .r1[open] ~ .bs .sa{display:none}')
    o.append('@S .lb .r1[open] ~ .bs .sb{display:flex}')
    o.append('@S .lb .sb{display:none}')
    o.append('@S .lb .r2[open] ~ .bs .pa{display:none}')
    o.append('@S .lb .r2[open] ~ .bs .pb{display:flex}')
    o.append('@S .lb .pb{display:none}')
    # time-word lab: each row lights an overlay on the timeline
    o.append('@S .lw .ov{opacity:0;transition:opacity .4s}')
    for k, parts in {'w1': ['ov1'], 'w2': ['ov2'], 'w3': ['ov3'], 'w4': ['ov4']}.items():
        o.append('@S ' + ',@S '.join('.lw .%s[open] ~ .bs .%s' % (k, p) for p in parts) + '{opacity:1}')
    # contrast lab: rows c1 (finished) c2 (connected to now)
    o.append('@S .lc .ov{opacity:.2;transition:opacity .4s}')
    o.append('@S .lc .c1[open] ~ .bs .ovA{opacity:1}')
    o.append('@S .lc .c2[open] ~ .bs .ovB{opacity:1}')
    return '\n'.join(o)
ART = ART.replace('@@TAG@@', THEME['tag'])

M = C.Movie(); H = C.H
FW = 'transform:scale(.85);'
M.aw('.tln', 'e-tln', 1, 4, 84, 86, 'transform:scaleX(.2);', 'transform:none;', 'transform-origin:0 50%;')
M.aw('.tk', 'e-tk', 3, 6, 84, 86, 'transform:translateY(.8em);', 'transform:none;')
M.aw('.nowdot', 'e-now', 4, 7, 84, 86, 'transform:scale(.3);', 'transform:none;')
M.aw('.t1', 'e-t1', 8, 11, 15, 17, 'transform:translateY(-1em);', 'transform:none;')
M.aw('.fcrow', 'e-fr', 17, 19, 30, 32, '', 'transform:none;')
for n, (a, b) in enumerate([(18, 21), (20, 23), (22, 25), (24, 27)]):
    M.aw('.f%d' % (n + 1), 'e-f%d' % (n + 1), a, b, 30, 32, 'transform:translateY(2em) scale(.85);', 'transform:none;')
for n, a in enumerate([22, 24, 26]):
    M.raw('.f%d .cl' % (n + 2), 'e-fcl%d' % (n + 2), [(0, H), (a, H), (a + 2, 'opacity:1'), (30, 'opacity:1'), (32, H), (100, H)])
M.aw('.arc1', 'e-arc1', 33, 38, 50, 52, 'transform:scaleX(.1);', 'transform:none;', 'transform-origin:0 100%;')
M.aw('.t2', 'e-t2', 38, 41, 50, 52, 'transform:translateY(1em);', 'transform:none;')
M.aw('.t3', 'e-t3', 41, 44, 50, 52, 'transform:translateY(1em);', 'transform:none;')
M.aw('.st1', 'e-st1', 53, 55, 64, 66, 'transform:scale(.2);', 'transform:none;'); M.aw('.st2', 'e-st2', 55, 57, 64, 66, 'transform:scale(.2);', 'transform:none;'); M.aw('.st3', 'e-st3', 57, 59, 64, 66, 'transform:scale(.2);', 'transform:none;')
M.aw('.bub', 'e-bub', 54, 57, 64, 66, 'transform:translateY(-1em);', 'transform:none;'); M.aw('.bub2', 'e-bub2', 59, 62, 64, 66, 'transform:translateY(-1em);', 'transform:none;')
M.aw('.bar', 'e-bar', 67, 70, 82, 84, 'transform:scaleX(.1);', 'transform:none;', 'transform-origin:0 50%;')
M.aw('.t4', 'e-t4', 68, 71, 82, 84, 'transform:translateY(-1em);', 'transform:none;')
M.aw('.arc2', 'e-arc2', 73, 78, 82, 84, 'transform:scaleX(.1);', 'transform:none;', 'transform-origin:0 100%;')
M.aw('.t5', 'e-t5', 77, 80, 82, 84, 'transform:translateY(1em);', 'transform:none;')
M.aw('.sum', 'e-sum', 85, 89, 97, 99, FW, 'transform:none;')
MOVIE = M.finish('background:#F97316;color:#431407', 'background:rgba(255,255,255,.14);color:rgba(255,255,255,.78)')
ART += '@S .bc .fcrow,@S .bc .arc1,@S .bc .arc2,@S .bc .bar,@S .bc .star,@S .bc .bub,@S .bc .tg{opacity:0}\n@S .bc .tln,@S .bc .tk,@S .bc .nowdot{opacity:.25}\n@S .bc .sum{opacity:1}\n'
ART += '@S .t5{left:12em;top:6em}\n'

def stage():
    h = '<div class="bs" role="img" aria-label="Animated timeline explaining the present perfect">'
    h += '<i class="tln"></i>'
    for i, (x, lab, now) in enumerate([(8, '2019', 0), (17, '2020', 0), (26, '2021', 0), (35, '2022', 0), (44, '2023', 0), (53, 'NOW', 1)]):
        h += '<div class="tk%s"><b>%s</b></div>' % (' tnow' if now else '', lab)
    h += '<i class="nowdot"></i>'
    h += '<div class="tg t1"><b>The present perfect links the past with now</b></div>'
    h += '<div class="fcrow">' + ''.join('<div class="fc f%d"><span class="cl %s"></span><b>%s</b><i>%s</i></div>' % (n + 1, c, w, r) for n, (w, r, c) in enumerate([('I', 'subject', 'fs'), ('have', 'have / has', 'fa'), ('lived', 'past participle', 'fp'), ('here', 'place', 'fs')])) + '</div>'
    h += '<i class="arc arc1"></i><div class="tg t2"><b>for 5 years</b></div><div class="tg t3"><b>since 2019</b></div>'
    h += '<i class="star st1"></i><i class="star st2"></i><i class="star st3"></i><div class="tg bub"><b>Have you ever been to Basra?</b></div><div class="tg bub bub2"><b>Yes, I have.</b></div>'
    h += '<i class="bar"></i><div class="tg t4"><b>I lived in Basra in 2019. (finished)</b></div><i class="arc arc2"></i><div class="tg t5"><b>I have lived in Basra since 2019. (now)</b></div>'
    h += '<div class="sum"><b class="g">have / has + past participle</b><b>for · since · ever · never</b><b>already · yet · just</b></div></div>'
    return h
# the six tk ticks need individual left positions
for x, k in zip([8, 17, 26, 35, 44, 53], range(6)):
    ART += '@S .tk:nth-of-type(%d){left:%dem}\n' % (k + 1, x)

def build_lab():
    rows = C.rows([('r1', 'he / she / it: has', 'With he, she and it we use has: He has worked. She has finished.'),
                   ('r2', 'irregular verb: special participle', 'Many verbs are irregular: go → gone, see → seen, write → written, eat → eaten.')])
    fig = ('<div class="bs" role="img" aria-label="Sentence builder showing subject, have or has, and past participle"><div class="bld">'
           '<div class="sc sa"><b>I</b></div><div class="sc sb"><b>He</b></div>'
           '<div class="sc sa"><b>have</b></div><div class="sc sb"><b>has</b></div>'
           '<div class="sc pa"><b>worked</b></div><div class="sc pb"><b>gone</b></div></div></div>')
    return C.lab('Build the sentence', rows, fig, 'Open a row to change the sentence: the later row wins when you open both.', 'lb')
def time_lab():
    rows = C.rows([('w1', 'for', 'Use for with a period of time: for five years, for two weeks.'), ('w2', 'since', 'Use since with a starting point: since 2019, since Monday.'),
                   ('w3', 'just / already / yet', 'Just and already show something happened very recently or earlier than expected; yet is used in questions and negatives.'), ('w4', 'ever / never', 'Ever asks about any time in your life; never means not at any time.')])
    fig = ('<div class="bs" role="img" aria-label="Timeline with time words"><i class="tln"></i>'
           + ''.join('<div class="tk%s"><b>%s</b></div>' % (' tnow' if n == 5 else '', y) for n, y in enumerate(['2019', '2020', '2021', '2022', '2023', 'NOW'])) + '<i class="nowdot"></i>'
           '<i class="arc arc1 ov ov1"></i><div class="tg ov ov1 t2"><b>for 5 years</b></div>'
           '<i class="arc arc2 ov ov2"></i><div class="tg ov ov2 t3"><b>since 2019</b></div>'
           '<i class="star ov ov3"></i><div class="tg ov ov3 t4"><b>I have just arrived.</b></div>'
           '<i class="star st1 ov ov4"></i><i class="star st2 ov ov4"></i><i class="star st3 ov ov4"></i><div class="tg ov ov4 t5"><b>Have you ever been to Basra?</b></div></div>')
    return C.lab('Find the time word on the timeline', rows, fig, 'Open a time word to see where it lives on the timeline.', 'lw')
def contrast_lab():
    rows = C.rows([('c1', 'finished time: past simple', 'The time is finished and we say when: I lived in Basra in 2019.'), ('c2', 'connected to now: present perfect', 'The situation continues or the time is not finished: I have lived in Basra since 2019.')])
    fig = ('<div class="bs" role="img" aria-label="Two timelines: past simple and present perfect"><i class="tln"></i>'
           + ''.join('<div class="tk%s"><b>%s</b></div>' % (' tnow' if n == 5 else '', y) for n, y in enumerate(['2019', '2020', '2021', '2022', '2023', 'NOW'])) + '<i class="nowdot"></i>'
           '<i class="bar ov ovA"></i><div class="tg ov ovA t4"><b>I lived in Basra in 2019.</b></div>'
           '<i class="arc arc2 ov ovB"></i><div class="tg ov ovB t5"><b>I have lived in Basra since 2019.</b></div></div>')
    return C.lab('Past simple or present perfect?', rows, fig, 'Open each row to light up its timeline.', 'lc')
ART += '@S .lab .tk,@S .lab .tln,@S .lab .nowdot{opacity:1}\n@S .lab .arc,@S .lab .bar,@S .lab .star,@S .lab .tg{opacity:1}\n@S .lab .ov{opacity:0}\n'
ART += lab_css()

def blocks():
    B = C.Blocks()
    B.P('p_intro', 'We use the present perfect to connect the past with the present. In this lesson you will learn how to build it, when to use it and how it is different from the past simple. Watch the story first, then try it yourself.')
    B.P('p_form', 'We form the present perfect with have or has and the past participle: I have lived here. She has finished her homework. Use has with he, she and it, and have with I, you, we and they.')
    B.CO('c_form', 'info', 'Form: subject + have / has + past participle.')
    B.P('p_use1', 'Use it for situations that started in the past and continue now. We often use for with a period of time and since with a starting point: I have lived here for five years. I have lived here since 2019.')
    B.P('p_use2', 'Use it for life experiences when the exact time is not important: Have you ever visited Basra? I have never seen snow. The words ever and never are very common in these sentences.')
    B.CO('c_tip', 'tip', 'Memory tip: for + a period of time (for two weeks); since + a starting point (since Monday).')
    B.P('p_past', 'Compare it with the past simple. If the time is finished and we say when, use the past simple: I lived in Basra in 2019. If the time is connected to now, use the present perfect: I have lived in Basra since 2019.')
    B.CO('c_trap', 'warning', 'Do not use the present perfect with finished time words such as yesterday, last year or in 2019. Say: I visited Basra last year.')
    B.P('p_sum', '✓ Form: have / has + past participle.\n✓ Use has with he, she and it.\n✓ For + a period of time; since + a starting point.\n✓ Ever and never talk about life experience.\n✓ Finished time (yesterday, in 2019) needs the past simple.')
    B.G('g_fill', 'fillBlanks', title='Complete the rule', text='The present perfect is formed with have or *has* and the past *participle*. We use *for* with a period of time.', caseSensitive=False)
    B.G('g_cat', 'categorize', title='Which tense?', groups=[dict(name='Present perfect (connected to now)', items=['for two years', 'since 2019', 'ever']), dict(name='Past simple (finished time)', items=['yesterday', 'last year', 'in 2015'])])
    B.G('g_sort', 'sortOrder', title='Put the words in order', instruction='Build the sentence', items=['She', 'has', 'never', 'visited', 'London'])
    B.G('g_drag', 'dragWords', title='Complete the sentence', text='I *have* lived here *since* 2019, and she *has* lived here *for* two years.', extraWords=['is', 'ago'])
    B.G('g_flash', 'flashcards', title='Key words', cards=[dict(front='present perfect', back='have / has + past participle'), dict(front='for', back='+ a period of time (for two years)'), dict(front='since', back='+ a starting point (since 2019)'),
                                                      dict(front='ever', back='at any time in your life (Have you ever ...?)'), dict(front='never', back='not at any time (I have never ...)')])
    B.Q('q1', 'Choose the correct form: She ___ her homework.', ['have finished', 'has finished', 'finished has', 'is finished'], 1, 'With she we use has + the past participle.')
    B.Q('q2', 'I have lived here ___ 2019.', ['for', 'ago', 'in', 'since'], 3, 'Since is used with a starting point.')
    B.Q('q3', 'Which sentence is correct?', ['I have seen him yesterday.', 'I have saw him yesterday.', 'I saw him yesterday.', 'I seen him yesterday.'], 2, 'Yesterday is finished time, so we use the past simple.')
    B.Q('q4', 'What is the past participle of write?', ['wrote', 'written', 'writed', 'writing'], 1, 'Write is irregular: write, wrote, written.')
    B.Q('q5', '___ you ever been to London?', ['Did', 'Are', 'Do', 'Have'], 3, 'We ask about experience with Have you ever ...?')
    B.TF('tf1', 'We use has with he, she and it.', True)
    B.TF('tf2', 'We can use the present perfect with yesterday.', False)
    B.TF('tf3', 'We use for with a period of time.', True)
    B.M('m1', 'Match the word with its use', [('for', 'a period of time'), ('since', 'a starting point'), ('ever', 'at any time in your life'), ('never', 'not at any time')])
    B.M('m2', 'Match the verb with its past participle', [('go', 'gone'), ('see', 'seen'), ('write', 'written'), ('eat', 'eaten')])
    B.G('g_type', 'typeAnswer', question='Write the past participle of go.', answers=['gone'], hint='It is an irregular verb.', caseSensitive=False)
    B.G('g_balloon', 'balloonPop', title='Pop the correct sentences', prompt='Choose the correct sentences:', seconds=25,
        correct=['She has finished her homework.', 'I have lived here since 2019.', 'Have you ever been to Basra?'], wrong=['I have seen him yesterday.', 'He have finished.', 'We has lived here for years.'])
    B.G('g_speed', 'speedQuiz', title='Quick review', seconds=45, lives=3, questions=[
        dict(q='Which word goes with a period of time?', options=['since', 'for', 'ago', 'yet'], answerIndex=1),
        dict(q='Which word goes with a starting point?', options=['for', 'during', 'since', 'in'], answerIndex=2),
        dict(q='He ___ finished.', options=['have', 'has', 'are', 'do'], answerIndex=1),
        dict(q='I have ___ been to Paris. (not at any time)', options=['ever', 'never', 'just', 'yet'], answerIndex=1),
        dict(q='Past participle of eat:', options=['ate', 'eated', 'eating', 'eaten'], answerIndex=3)])
    B.G('g_write', 'writing', prompt='Write three sentences about yourself using the present perfect: one with for, one with since and one with ever or never.', hint='Remember: for + a period, since + a starting point.',
        sample='I have lived in Najaf for ten years. I have studied English since 2022. I have never visited London.')
    return B.b

def layout(nact):
    TB = '<span class="ph-tag book">From the book</span>'
    hero = C.hero('Unit 5 &middot; Grammar', 'The Present Perfect', 'Connect the past with now', '<div class="ha" aria-hidden="true"><b class="h1">I</b><b class="h2">have</b><b class="h3">lived</b></div>', ['30 min', 'p. 48', '3 labs and %d activities' % nact])
    vid = C.video('Interactive video: the story of the present perfect', '50 s', 'Pause or play the video', stage(),
                  ['The present perfect connects the past with now.', 'We build it with have or has and the past participle.', 'Use it for situations that started in the past and continue now: for and since.',
                   'Use it for life experience: Have you ever been to Basra?', 'Finished time needs the past simple; time connected to now needs the present perfect.', 'Remember: have / has + past participle.'],
                  ['Timeline', 'Form', 'For / since', 'Experience', 'Compare', 'Summary'])
    pr = C.predict('Predict first, then find out', 'Which is correct? "I ___ here since 2019." Choose your answer:', [
        ('no', '1) live', 'Not quite. With since we need the present perfect, not the present simple.'), ('ok', '2) have lived', 'Correct! Since 2019 starts in the past and continues now, so we use have lived.'), ('no', '3) am living', 'Not correct. With since we use the present perfect: have lived.')])
    body = C.sec(1, 'Form: have / has + past participle', TB, C.slot('p_form') + C.slot('c_form') + build_lab() + C.slot('g_fill'))
    body += C.sec(2, 'Use 1 and Use 2', TB, C.slot('p_use1') + C.slot('p_use2') + time_lab() + C.slot('c_tip') + C.slot('g_cat') + C.slot('g_drag'))
    body += C.sec(3, 'Past simple or present perfect?', TB, C.slot('p_past') + pr + contrast_lab() + C.slot('c_trap') + C.slot('g_sort'))
    body += C.sec(4, 'Summary', '', C.slot('p_sum') + C.slot('g_flash'))
    return C.page('en', hero, 'By the end of this lesson you will be able to', ['build the present perfect with have / has', 'use for, since, ever and never correctly', 'choose between the past simple and the present perfect'], vid, body,
                  'Test yourself', 'The questions come at the end, after you have watched and tried', 'Well done! You finished the present perfect', 'Next lesson: Present perfect continuous',
                  ['q1', 'q2', 'q3', 'q4', 'q5', 'tf1', 'tf2', 'tf3', 'm1', 'm2', 'g_type', 'g_balloon', 'g_speed', 'g_write'])

b = blocks()
html = layout(C.nact_of(b))
css = C.css(THEME, ART, MOVIE)
C.write(OUT, 'english.json', html, css, b)
