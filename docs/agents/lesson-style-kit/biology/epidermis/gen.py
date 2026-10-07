"""ch2-05: full kit structure, book text and owner-authorized real photography."""
import pathlib, json, sys
ROOT = pathlib.Path(__file__).resolve().parent
base = (ROOT / 'base-template.py').read_text()
n = {'__file__': str(ROOT / 'base-template.py'), 'sys': sys}
exec(base[:base.index('def content(tissue):')] + base[base.index('def build(c):'):base.index('for tissue in ([sys.argv')], n)
src = json.loads((ROOT / 'source-arabic.json').read_text())
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'generated'
OUT.mkdir(parents=True, exist_ok=True)
para, call, game, quiz, match = [n[x] for x in ['para', 'call', 'game', 'quiz', 'match']]
def photo(kind, caption):
    return '<div class="ep-photo ep-' + kind + '" role="img" aria-label="' + caption + '"></div>'
sem = photo('sem', 'صورة مجهر إلكتروني لبشرة ورقة نبات التبغ الزيني')
stoma = photo('stoma', 'صورة مجهرية لبشرة ورقة نبات الزيبرينا تظهر الثغور')
root = photo('root', 'صورة مجهرية فلورية للشعيرات الجذرية في نبات الأرابيدوبسيس')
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
h = h.replace('اضغط على المصطلح ليضيء موضعه. الرسوم تخطيطية وليست مقياسًا لأحجام الخلايا.','اضغط على المصطلح لتضيء صورته. الصور مجهرية حقيقية؛ الألوان والتكبير تختلف باختلاف طريقة التصوير.').replace('افتح كل بطاقة لتشاهد الرسم. تبدأ الحركة عند فتح البطاقة.','افتح كل بطاقة لتشاهد الصورة. تبدأ الحركة عند فتح البطاقة.')
old = '<div class="bc-chips">' + ''.join('<span>'+x+'</span>' for x in ['الأجزاء','الخلايا','التنظيم','الوظيفة','التخصص','الدراسة']) + '</div>'
h = h.replace(old,'<div class="bc-chips">'+''.join('<span>'+x+'</span>' for x in ['البشرة','صف واحد','التراص','الحماية','الغازات','الماء'])+'</div>')
# Real photography occupies the existing hero artwork and lab/video visual slots.
hero = '<div class="ho" aria-hidden="true"><div class="hc"></div><div class="hn"></div><div class="hl hl1"></div><div class="hl hl2"></div><div class="hl hl3"></div></div>'
h = h.replace(hero, '<div class="ep-hero">'+sem+'</div>')
gallery = '<section class="ep-gallery"><h2>صور مجهرية حقيقية — للاطلاع</h2>' + ''.join('<div class="ep-card">'+a+'<p>'+t+'</p></div>' for a,t in [(sem,'بشرة ورقة نبات التبغ الزيني — تصوير بالمجهر الإلكتروني.'),(stoma,'بشرة ورقة نبات الزيبرينا — تصوير بالمجهر الضوئي، وتظهر الثغور.'),(root,'الشعيرات الجذرية في نبات الأرابيدوبسيس — تصوير مجهري فلوري.')]) + '<p>الصور أمثلة توضيحية، وليست صور الكتاب أو مقياسًا ثابتًا للأحجام. لا توجد أسئلة مقوّمة عن التعرف إلى هذه الصور.</p><p class="ep-credit">المصدر: ويكيميديا كومنز. صورة البشرة: لويزا هوارد، مرفق المجهر الإلكتروني بدارتموث، ملكية عامة. صورة الثغور: آيو أوف ذا ستورم، إهداء للملكية العامة. صورة الجذر: جي لنس ميكروسكوبيست، ميغان غيربر، المشاع الإبداعي نسبة المصنف 4.0. الصور الأصلية محفوظة دون تعديل.</p></section>'
h = h.replace('<section class="ph-practice">',gallery+'<section class="ph-practice">')
j['layout']['html'] = h
j['layout']['css'] += '''
.lesson-custom-scope .ep-photo{background-size:contain;background-repeat:no-repeat;background-position:center;width:100%;height:100%;min-height:8rem;border-radius:.8rem}
.lesson-custom-scope .ep-sem{background-image:url("/school-media/biology/ch2-05/leaf-epidermis.jpg")}
.lesson-custom-scope .ep-stoma{background-image:url("/school-media/biology/ch2-05/zebrina-stomata.jpeg")}
.lesson-custom-scope .ep-root{background-image:url("/school-media/biology/ch2-05/arabidopsis-root-hairs.jpg")}
.lesson-custom-scope .ep-hero{width:12rem;height:9rem;margin:1rem auto}
.lesson-custom-scope .story-scene>.ep-photo{width:88%;height:70%;min-height:0;flex:1;animation:ep-zoom 10s ease-in-out infinite alternate}
.lesson-custom-scope .concept-part>.ep-photo{width:100%;height:7rem;min-height:0}
.lesson-custom-scope .concept-state>.ep-photo{width:100%;height:9rem;min-height:0}
.lesson-custom-scope .mini>.ep-photo{height:10rem;width:100%;min-height:0}
.lesson-custom-scope .ep-gallery{padding:1.2rem;background:var(--card);border:1px solid var(--line);border-radius:1rem;margin:1rem 0}
.lesson-custom-scope .ep-card{margin:1rem 0;border:1px solid var(--line);border-radius:1rem;padding:1rem}
.lesson-custom-scope .ep-card>.ep-photo{height:16rem}
.lesson-custom-scope .ep-gallery p{line-height:2}
.lesson-custom-scope .ep-credit{font-size:.9rem}
.lesson-custom-scope .bc-pause[open]~.bs .ep-photo{animation-play-state:paused}
@keyframes ep-zoom{0%{transform:scale(1)}100%{transform:scale(1.06)}}
@media(max-width:600px){.lesson-custom-scope .ep-card>.ep-photo{height:12rem}.lesson-custom-scope .concept-part>.ep-photo{height:6rem}.lesson-custom-scope .story-scene>.ep-photo{width:96%}}
@media(prefers-reduced-motion:reduce){.lesson-custom-scope .ep-photo{animation:none!important}}
'''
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
