"""ch2-05: full kit structure, book text and original HTML/CSS kit visuals."""
import pathlib, json, sys
ROOT = pathlib.Path(__file__).resolve().parent
base = (ROOT / 'base-template.py').read_text()
n = {'__file__': str(ROOT / 'base-template.py'), 'sys': sys}
exec(base[:base.index('def content(tissue):')] + base[base.index('def build(c):'):base.index('for tissue in ([sys.argv')], n)
src = json.loads((ROOT / 'source-arabic.json').read_text())
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'generated'
OUT.mkdir(parents=True, exist_ok=True)
para, call, game, quiz, match = [n[x] for x in ['para', 'call', 'game', 'quiz', 'match']]
def diagram(kind, label):
    cells=''.join('<i class="ep-cell"><i class="ep-nucleus"></i></i>' for _ in range(6))
    if kind == 'row':
        inside='<div class="ep-row">'+cells+'</div><span class="ep-label">صف واحد من الخلايا المتاخمة</span>'
    elif kind == 'guard':
        inside='<div class="ep-row ep-surround">'+cells+'</div><i class="ep-guard ep-left"></i><i class="ep-guard ep-right"></i><i class="ep-gas ep-gas1"></i><i class="ep-gas ep-gas2"></i><span class="ep-label">أزواج من الخلايا الحارسة</span>'
    else:
        inside='<div class="ep-root-body">'+cells+'</div><i class="ep-water ep-water1"></i><i class="ep-water ep-water2"></i><i class="ep-water ep-water3"></i><span class="ep-label">امتصاص الماء والأملاح المذابة في الجذور</span>'
    return '<div class="ep-diagram ep-kind-'+kind+'" role="img" aria-label="'+label+'">'+inside+'</div>'
sem = diagram('row', 'رسم تخطيطي لصف واحد من خلايا البشرة المتاخمة')
stoma = diagram('guard', 'رسم تخطيطي لزوج من الخلايا الحارسة وتبادل الغازات')
root = diagram('water', 'رسم تخطيطي لامتصاص الماء في الجذر')
terms = [
    ('نسيج البشرة', 'هو النسيج الذي يغطي النبات.'),
    ('البشرة المستديمة', 'تتكون البشرة عادة من صف واحد من الخلايا المتاخمة.'),
    ('خلايا البشرة', 'تكون خلايا البشرة مسطحة ومتراصة.'),
    ('المسافات البينية', 'تنعدم المسافات البينية.'),
    ('الخلايا الحارسة', 'السيطرة على تبادل الغازات من خلال أزواج من الخلايا الحارسة.')]
body = [src['paragraph'], 'تتكون البشرة عادة من صف واحد من الخلايا المتاخمة التي تغطي جسم النبات الأولي.',
    'وتكون خلايا البشرة مسطحة ومتراصة حيث تنعدم المسافات البينية.',
    'هو النسيج الذي يغطي النبات، ويكون نسيج البشرة المستديمة.',
    'تتلخص وظيفة نسيج البشرة بالحماية والسيطرة على تبادل الغازات (من خلال أزواج من الخلايا الحارسة) وامتصاص الماء.',
    src['table52']['location'], src['table58']['function'], 'السيطرة على تبادل الغازات (من خلال أزواج من الخلايا الحارسة).',
    src['table52']['function'] + '\n' + src['table58']['cell'] + '\n' + src['table58']['function']]
ids = ['p_intro','p_what','p_where','c_def','p_func','c_trap','p_meta','c_auto','p_sum']
B = [call(i, 'info' if i == 'c_def' else 'warning' if i == 'c_trap' else 'tip', text) if i.startswith('c_') else para(i, text) for i, text in zip(ids, body)]
q = [
    ('ص 56: من كم صف تتكون البشرة عادة؟', ['صفين من الخلايا','عدة صفوف دائمًا','صف واحد من الخلايا المتاخمة','لا تتكون من خلايا'], 2, 'تتكون البشرة عادة من صف واحد من الخلايا المتاخمة.'),
    ('ص 56: كيف تكون خلايا البشرة؟', ['مسطحة ومتراصة','طويلة ومدببة النهايات','متباعدة دائمًا','ميتة ذات جدران مغلظة'], 0, 'تكون خلايا البشرة مسطحة ومتراصة.'),
    ('ص 56: ما حالة المسافات البينية في خلايا البشرة؟', ['كبيرة دائمًا','موجودة بين جميع الخلايا','تزداد دائمًا','تنعدم المسافات البينية'], 3, 'تنعدم المسافات البينية.'),
    ('ص 56: تتم السيطرة على تبادل الغازات من خلال ماذا؟', ['الألياف','أزواج من الخلايا الحارسة','الخلايا الصخرية','الخلايا السكلرنكيمية'], 1, 'السيطرة على تبادل الغازات من خلال أزواج من الخلايا الحارسة.'),
    ('ص 52: أين يوجد نسيج البشرة؟', ['في اللب فقط','في الأشعة اللبية فقط','في الطبقة الخارجية لأجزاء النبات المختلفة','في الخشب فقط'], 2, src['table52']['location']),
    ('ص 58: ماذا تمتص البشرة في الجذور؟', ['الماء والأملاح المذابة','الخشبين','الألياف','الخلايا الصخرية'], 0, 'امتصاص الماء والأملاح المذابة في الجذور.')]
tf = [
    ('ص 56: نسيج البشرة يغطي النبات.', True),
    ('ص 56: توجد مسافات بينية كبيرة بين خلايا البشرة.', False),
    ('ص 56: من وظائف نسيج البشرة الحماية.', True),
    ('ص 58: لا يسهم نسيج البشرة في امتصاص الماء في الجذور.', False)]
pairs = [
    [('نسيج البشرة','يغطي النبات'),('خلايا البشرة','مسطحة ومتراصة'),('المسافات البينية','تنعدم بين خلايا البشرة'),('الخلايا الحارسة','السيطرة على تبادل الغازات')],
    [('الطبقة الخارجية','موقع نسيج البشرة'),('جسم النبات الأولي','تغطيه الخلايا المتاخمة'),('الساق والأوراق','تنظيم تبادل الغازات'),('الجذور','امتصاص الماء والأملاح المذابة')],
    [('صف واحد عادة','عدد صفوف خلايا البشرة'),('مسطحة','شكل خلايا البشرة'),('متراصة','ترتيب خلايا البشرة'),('أزواج','الخلايا الحارسة')]]
B += [game('g_fill','fillBlanks',dict(title='أكمل عبارة الكتاب',text='تكون خلايا البشرة *مسطحة* و*متراصة* حيث تنعدم المسافات *البينية*.',caseSensitive=False)),
    game('g_cat','categorize',dict(title='صنّف الصفات والوظائف',groups=[dict(name='صفات خلايا البشرة',items=['مسطحة','متراصة','تنعدم المسافات البينية']),dict(name='وظائف نسيج البشرة',items=['الحماية','السيطرة على تبادل الغازات','امتصاص الماء'])])),
    game('g_sort','sortOrder',dict(title='رتّب الوظائف كما وردت في ص 56',instruction='رتّب حسب ورود الوظائف في الكتاب؛ ليست مراحل زمنية.',items=['الحماية','السيطرة على تبادل الغازات','امتصاص الماء'])),
    game('g_drag','dragWords',dict(title='أكمل العبارة',text='تتكون *البشرة* عادة من صف *واحد* من الخلايا *المتاخمة* التي تغطي جسم النبات *الأولي*.',extraWords=['الثانوي','صفين'])),
    game('g_flash','flashcards',dict(title='مصطلحات الدرس',cards=[dict(front=a,back=b) for a,b in terms]))]
B += [quiz('q%d' % (k+1), *x) for k,x in enumerate(q)]
B += [game('tf%d' % (k+1),'trueFalse',dict(question=a,answer=b)) for k,(a,b) in enumerate(tf)]
B += [match('m%d' % (k+1), 'ص 56، 52، 58: طابق العبارة', p) for k,p in enumerate(pairs)]
B += [game('g_type','typeAnswer',dict(question='ص 56: ما اسم الخلايا التي تسيطر على تبادل الغازات؟',answers=['الخلايا الحارسة','خلايا حارسة','الحارسة'],hint='توجد في أزواج كما يذكر الكتاب.',caseSensitive=False)),
    game('g_balloon','balloonPop',dict(title='فرقع العبارات الصحيحة',prompt='اختر الصحيح من ص 56',seconds=25,correct=['نسيج البشرة يغطي النبات','خلايا البشرة مسطحة ومتراصة','من وظائف البشرة الحماية'],wrong=['خلايا البشرة متباعدة','توجد مسافات بينية كبيرة','البشرة لا تغطي النبات'])),
    game('g_speed','speedQuiz',dict(title='مراجعة سريعة',seconds=45,lives=3,questions=[dict(q=x[0],options=[x[1][x[2]]] + [v for k,v in enumerate(x[1]) if k != x[2]]) for x in q[:5]])),
    game('g_write','writing',dict(prompt='ص 56، 58: اذكر صفات خلايا البشرة ووظائف نسيج البشرة كما وردت في الكتاب.',hint='عدد الصفوف، شكل الخلايا وتراصها، المسافات البينية، الحماية، تبادل الغازات والامتصاص.',sample=src['paragraph']+'\n'+src['table58']['function'],minLength=30,maxLength=1200,rows=6))]
caps = ['هو النسيج الذي يغطي النبات.', 'تتكون البشرة عادة من صف واحد من الخلايا المتاخمة التي تغطي جسم النبات الأولي.', 'وتكون خلايا البشرة مسطحة ومتراصة حيث تنعدم المسافات البينية.', 'تتلخص وظيفة نسيج البشرة بالحماية.', 'السيطرة على تبادل الغازات (من خلال أزواج من الخلايا الحارسة).', 'الحماية، تنظيم تبادل الغازات في الساق والأوراق وامتصاص الماء والأملاح المذابة في الجذور.']
c = dict(title=src['title'],nexttitle='النسيج الوعائي — الخشب',pages='ص 56، جدول 2-1 ص 52، جدول 2-3 ص 58',B=B,tissue=False,
    scenes=list(zip(['نسيج البشرة','صف واحد','خلايا مسطحة ومتراصة','الحماية','تبادل الغازات','امتصاص الماء'],[sem,stoma,stoma,sem,stoma,root])),caps=caps,
    lab1=terms,lab1arts=[sem,stoma,stoma,stoma,stoma],
    funcs=[('تغطية النبات','هو النسيج الذي يغطي النبات.',sem),('الحماية','تتلخص وظيفة نسيج البشرة بالحماية.',sem),('تبادل الغازات','السيطرة على تبادل الغازات من خلال أزواج من الخلايا الحارسة.',stoma),('امتصاص الماء',src['table58']['function'],root)],
    stages=[('الساق','تنظيم تبادل الغازات في الساق.',sem),('الأوراق','تنظيم تبادل الغازات في الأوراق.',stoma),('الجذور','امتصاص الماء والأملاح المذابة في الجذور.',root)],
    pred=['ص 56: كيف تكون خلايا البشرة؟','متباعدة','مسطحة ومتراصة','منعدمة','تكون خلايا البشرة مسطحة ومتراصة حيث تنعدم المسافات البينية.'])
j = n['build'](c)
h = j['layout']['html'].replace('استكشف مستويات التنظيم','قارن مواقع نسيج البشرة').replace('مراحل التنظيم والتجدد','مقارنة الساق والأوراق والجذور').replace('افتح المرحلة الثانية ثم الثالثة وراقب تغير الرسم؛ المرحلة الأخيرة المفتوحة لها الأولوية.','افتح الموقع الثاني ثم الثالث للمقارنة؛ الموقع الأخير المفتوح له الأولوية. ليست هذه مراحل زمنية.')
old = '<div class="bc-chips">' + ''.join('<span>'+x+'</span>' for x in ['الأجزاء','الخلايا','التنظيم','الوظيفة','التخصص','الدراسة']) + '</div>'
h = h.replace(old,'<div class="bc-chips">'+''.join('<span>'+x+'</span>' for x in ['البشرة','صف واحد','التراص','الحماية','الغازات','الماء'])+'</div>')
# Native kit artwork only: no external images, image URLs or photograph gallery.
hero = '<div class="ho" aria-hidden="true"><div class="hc"></div><div class="hn"></div><div class="hl hl1"></div><div class="hl hl2"></div><div class="hl hl3"></div></div>'
h = h.replace(hero, '<div class="ep-hero">'+sem+'</div>')
j['layout']['html'] = h
j['layout']['css'] += """
.lesson-custom-scope .ep-diagram{position:relative;width:26em;height:16em;flex:none;box-sizing:border-box;direction:ltr}
.lesson-custom-scope .ep-row{position:absolute;left:1em;right:1em;top:5em;height:5em;display:flex;gap:0;overflow:hidden;border-radius:.6em}
.lesson-custom-scope .ep-cell{position:relative;display:block;flex:1;background:linear-gradient(135deg,#ecfccb,#bef264);border:.18em solid #166534;box-sizing:border-box}
.lesson-custom-scope .ep-nucleus{position:absolute;left:40%;top:40%;width:.8em;height:.8em;border-radius:50%;background:#6a55c7}
.lesson-custom-scope .ep-label{position:absolute;left:0;right:0;bottom:.4em;text-align:center;direction:rtl;font-size:1.2em;color:#fde7b0;line-height:1.6}
.lesson-custom-scope .ep-surround{top:3em;height:8em;opacity:.45}
.lesson-custom-scope .ep-guard{position:absolute;top:4em;width:3.4em;height:6em;border:.3em solid #166534;background:linear-gradient(135deg,#a3e635,#65a30d);border-radius:55%;box-sizing:border-box}
.lesson-custom-scope .ep-left{left:8.5em;transform:rotate(15deg)}
.lesson-custom-scope .ep-right{right:8.5em;transform:rotate(-15deg)}
.lesson-custom-scope .ep-gas{position:absolute;left:12em;top:1em;width:.8em;height:.8em;border-radius:50%;background:#fbbf24;animation:ep-gas-flow 4s ease-in-out infinite}
.lesson-custom-scope .ep-gas2{animation-delay:2s}
.lesson-custom-scope .ep-root-body{position:absolute;left:9em;top:1em;width:8em;height:10em;display:flex;flex-direction:column;border-radius:0 0 50% 50%;overflow:hidden;border:.3em solid #166534;box-sizing:border-box}
.lesson-custom-scope .ep-water{position:absolute;left:2em;top:3em;width:1em;height:1em;border-radius:50% 50% 50% 0;background:#38bdf8;border:.12em solid #0284c7;animation:ep-water-flow 4s ease-in-out infinite}
.lesson-custom-scope .ep-water2{top:6em;animation-delay:1s}
.lesson-custom-scope .ep-water3{top:9em;animation-delay:2s}
.lesson-custom-scope .ep-hero{font-size:.48rem;width:26em;margin:1rem auto}
.lesson-custom-scope .ep-hero .ep-label{color:#fff}
.lesson-custom-scope .concept-part .ep-diagram{font-size:.3rem}
.lesson-custom-scope .concept-state .ep-diagram{font-size:.45rem}
.lesson-custom-scope .mini .ep-diagram{font-size:.6rem}
.lesson-custom-scope .ep-diagram .ep-gas,.lesson-custom-scope .ep-diagram .ep-water{animation-play-state:paused}
.lesson-custom-scope .story-scene .ep-gas,.lesson-custom-scope .story-scene .ep-water,.lesson-custom-scope .pt[open] .ep-gas,.lesson-custom-scope .pt[open] .ep-water{animation-play-state:running}
@keyframes ep-gas-flow{0%{transform:translateY(0);opacity:0}20%{opacity:1}80%{opacity:1}100%{transform:translateY(8em);opacity:0}}
@keyframes ep-water-flow{0%{transform:translateX(0);opacity:0}20%{opacity:1}80%{opacity:1}100%{transform:translateX(7em);opacity:0}}
@media(max-width:600px){.lesson-custom-scope .mini .ep-diagram{font-size:.5rem}.lesson-custom-scope .concept-state .ep-diagram{font-size:.32rem}}
@media(prefers-reduced-motion:reduce){.lesson-custom-scope .ep-gas,.lesson-custom-scope .ep-water{animation:none!important}}
"""
name='lesson-g12-bio-1-2-05'
(OUT/(name+'.json')).write_text(json.dumps(j,ensure_ascii=False,indent=2))
# Text/visual preview: games must additionally be tested in the real React renderer.
from html import escape
preview_h=h
for b in B:
    p=b.get('props',{})
    text='\n'.join(x['text'] for x in b['content']) if 'content' in b else p.get('text',p.get('question',p.get('prompt',p.get('title',''))))
    preview_h=preview_h.replace('<div data-block="'+b['id']+'"></div>','<div data-block="'+b['id']+'"><p>'+escape(text)+'</p></div>')
preview='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>نسيج البشرة</title><style>body{margin:0;padding:1rem;background:#f3f8f5}body>.lesson-custom-scope{max-width:1000px;margin:auto}p{white-space:pre-line}'+j['layout']['css']+'</style></head><body><div class="lesson-custom-scope">'+preview_h+'</div></body></html>'
(OUT/(name+'-preview.html')).write_text(preview)
print(name,len(B),len(j['layout']['css']))
