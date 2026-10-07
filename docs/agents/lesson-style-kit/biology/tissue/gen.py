import json,pathlib,html,urllib.parse
out=pathlib.Path(__file__).resolve().parent;out.mkdir(parents=True,exist_ok=True)
base=json.load(open(pathlib.Path(__file__).resolve().parent.parent/'introduction'/'lesson-g12-bio-1-2-01.json'))
rows=[
('p_intro','paragraph','تتكوّن الأنسجة النباتية من خلايا تختلف في الشكل والحجم، وتعمل معًا لأداء وظيفة معينة. وفي بعض النباتات الأولية، مثل بعض الطحالب، يتكوّن الجسم من خلية واحدة تقوم بالتغذية والتنفس والتكاثر. أما النباتات الراقية فتضم خلايا من أنواع مختلفة تكوّن أنسجة تؤدي وظائف النبات.'),
('p_origin','paragraph','تنشأ الأنسجة المتخصصة التي تبني أعضاء النبات من خلايا أو أنسجة مرستيمية، وتُسمّى أيضًا الأنسجة الإنشائية. وتوجد هذه الأنسجة في مواضع مختلفة من جسم النبات.'),
('c_definition','custom.callout','النسيج المرستيمي نسيج تتميز خلاياه بقدرتها على الانقسام المستمر، ويسهم نشاطه في نمو النبات.'),
('p_development','paragraph','تتحول الأنسجة المرستيمية تدريجيًا إلى أنسجة مستديمة، كما في القمم النامية والبراعم الطرفية. ولا يتحول النسيج المرستيمي كله عادةً؛ إذ يبقى جزء مرستيمي دائم التجدد.'),
('p_growth','paragraph','يسهم النشاط الانقسامي في استطالة قمم الجذور والسيقان، ونمو البراعم، وتثخّن بعض الجذور والسيقان.'),
('p_apical','paragraph','النسيج المرستيمي القمي يوجد في قمم الجذور والسيقان النامية في النباتات الراقية. ويسهم في نمو هذه القمم واستطالتها.'),
('p_lateral','paragraph','النسيج المرستيمي الجانبي يوجد في أجزاء النبات البعيدة عن القمم النامية، ويمتد على جوانب النبات موازيًا لمحوره الطولي. ووظيفته النمو الثانوي وزيادة ثخن النبات.'),
('p_cambium','paragraph','من الأنسجة المرستيمية الجانبية الكامبيوم الوعائي، الذي يكوّن الخشب الثانوي واللحاء الثانوي، والكامبيوم الفليني، الذي يكوّن نسيج الفلين.'),
('p_intercalary','paragraph','النسيج المرستيمي البيني يقع بين الأنسجة المستديمة وبعيدًا عن القمم النامية، كما في قواعد السلاميات في كثير من النباتات ذوات الفلقة الواحدة، وفي الجزء القاعدي من نصل الورقة. ويسهم في استطالة السلاميات وإعادة النمو السريع في الأوراق الناضجة.'),
('p_figure','paragraph','للاطلاع: يوضح الشكل 2-1 طبقات النمو النسيجية في النبات. تظهر الأنسجة الأولية في البداية، ثم تتكون أنسجة ثانوية مع زيادة الثخن. يبين الرسم التخطيطي مواضع اللب والخشب واللحاء والكامبيوم والقشرة والبشرة، ثم الخشب واللحاء الثانويين والكامبيوم الفليني والفلين. الرسم للاطلاع ولا يتبعه سؤال مقوّم.'),
('p_summary','paragraph','تنتج الأنسجة المرستيمية خلايا جديدة بانقسامها، ويظل جزء منها دائم التجدد. القمية مسؤولة عن نمو القمم، والجانبية عن النمو الثانوي والتثخّن، والبينية عن استطالة السلاميات وإعادة النمو. تختلف هذه الأنواع في مواقعها ووظائفها.')]
def slot(i):return '<div class="ph-slot" data-block="'+i+'"></div>'
def sec(n,t,ids):return '<section class="ph-sec"><div class="ph-sec-head"><span class="ph-num">%02d</span><h2 class="ph-h2">%s</h2></div><div class="ph-tags"><span class="ph-tag book">من الكتاب</span></div>%s</section>'%(n,t,''.join(slot(i) for i in ids))
css=base['layout']['css']
css+='\n.lesson-custom-scope .tissue-art{background:var(--card);border:1px solid var(--line);border-radius:1.1rem;padding:1rem;margin:1rem 0}.lesson-custom-scope .tissue-stage{margin:1rem 0}.lesson-custom-scope .tissue-stage p{font-size:1.04rem;line-height:2.05}.lesson-custom-scope .tissue-sprite{height:190px;width:100%;background-repeat:no-repeat;background-size:contain;background-position:center}.lesson-custom-scope .tissue-art h2{font-size:1.4rem;font-weight:800}'
def sprite(colors):
 s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 200">'
 for k,c in enumerate(colors):s+='<circle cx="120" cy="100" r="%d" fill="%s" stroke="#10302B" stroke-width="1"/>'%(92-k*9,c)
 return s+'</svg>'
colors=[['#0F766E','#2DD4BF','#6D58C9','#0F766E','#F59E0B','#F2FAF6'],['#0F766E','#2DD4BF','#6D58C9','#6D58C9','#0F766E','#F59E0B','#F59E0B','#F2FAF6'],['#B45309','#0F766E','#2DD4BF','#6D58C9','#6D58C9','#0F766E','#F59E0B','#F59E0B','#F2FAF6']]
labels=['من الخارج إلى الداخل: البشرة، القشرة، اللحاء الأولي، الكامبيوم الوعائي، الخشب الأولي، اللب.','من الخارج إلى الداخل: البشرة، القشرة، اللحاء الأولي، اللحاء الثانوي، الكامبيوم الوعائي، الخشب الثانوي، الخشب الأولي، اللب.','من الخارج إلى الداخل: الفلين، الكامبيوم الفليني، القشرة، اللحاء الأولي، اللحاء الثانوي، الكامبيوم الوعائي، الخشب الثانوي، الخشب الأولي، اللب.']
art='<section class="tissue-art"><h2>شكل الفصل 2، رقم 1 · طبقات النمو النسيجية · للاطلاع</h2>'
for k,(cs,label) in enumerate(zip(colors,labels),1):
 css+='\n.lesson-custom-scope .tissue-sprite.stage%d{background-image:url("data:image/svg+xml,%s")}'%(k,urllib.parse.quote(sprite(cs),safe=''))
 art+='<div class="tissue-stage"><p><b>المرحلة %d</b></p><div class="tissue-sprite stage%d" role="img" aria-label="%s"></div><p>%s</p></div>'%(k,k,label,label)
art+='<p>رسم تخطيطي مبسّط؛ الألوان للتمييز بين الطبقات ولا تمثل ألوان الأنسجة الطبيعية.</p></section>'
lay='<div class="ph-lesson ph-ar"><header class="ph-hero"><span class="ph-badge">الفصل الثاني · الأنسجة</span><h1 class="ph-title">الأنسجة المرستيمية</h1><p class="ph-sub">مواضع النمو في النبات</p><div class="ph-meta"><span>من صفحة 51 إلى صفحة 54</span></div></header><section class="ph-objectives"><h2 class="ph-eyebrow">في هذا الدرس</h2><ul class="ph-obj"><li>نفسر كيف تنشأ الأنسجة المتخصصة.</li><li>نميز بين مواقع الأنسجة المرستيمية الثلاثة.</li><li>نربط كل نوع بوظيفته في النمو.</li></ul></section>'
lay+=slot('p_intro')+sec(1,'نشأة الأنسجة ونمو النبات',['p_origin','c_definition','p_development','p_growth'])+sec(2,'النسيج المرستيمي القمي',['p_apical'])+sec(3,'النسيج المرستيمي الجانبي',['p_lateral','p_cambium'])+sec(4,'النسيج المرستيمي البيني',['p_intercalary'])+sec(5,'طبقات النمو النسيجية',['p_figure'])+art+sec(6,'خلاصة الدرس',['p_summary'])+'</div>'
blocks=[dict(id=i,type=t,**({'content':[{'text':s}]} if t=='paragraph' else {'props':{'kind':'info','text':s}}))for i,t,s in rows]
j={'version':1,'blocks':blocks,'layout':{'html':lay,'css':css}}
(out/'lesson-g12-bio-1-2-02.json').write_text(json.dumps(j,ensure_ascii=False,indent=2))
for i,t,s in rows:lay=lay.replace(slot(i),'<div class="ph-slot"><p>'+html.escape(s)+'</p></div>')
(out/'lesson-g12-bio-1-2-02-preview.html').write_text('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>الأنسجة المرستيمية</title><style>body{margin:0;background:#F2FAF6}'+css+'</style><main class="lesson-custom-scope">'+lay+'</main></html>')
print('Generated tissue lesson:',len(blocks),'blocks')
