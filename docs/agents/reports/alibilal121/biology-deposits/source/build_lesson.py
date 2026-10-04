#!/usr/bin/env python3
"""Page 22 cytoplasmic deposits: explanation + native HTML/CSS demonstrations."""
from pathlib import Path
import json,base64,hashlib,math
ROOT=Path(__file__).resolve().parent.parent
blocks=[]
def p(id,text):
 blocks.append({'id':id,'type':'paragraph','content':[{'text':text}]})
 return f'<div data-block="{id}"></div>'
def note(id,text,kind='tip'):
 blocks.append({'id':id,'type':'custom.callout','props':{'kind':kind,'text':text}})
 return f'<div data-block="{id}"></div>'
def image(body,alt,cls='',view='0 0 600 360'):
 doc=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}"><defs><linearGradient id="cyto" x2="1" y2="1"><stop stop-color="#163f50"/><stop offset="1" stop-color="#0d2638"/></linearGradient><radialGradient id="oil"><stop stop-color="#ffe7ac"/><stop offset=".65" stop-color="#edae43"/><stop offset="1" stop-color="#b97c27"/></radialGradient><radialGradient id="purple"><stop stop-color="#c5b2ee"/><stop offset="1" stop-color="#9673c3"/></radialGradient></defs>{body}</svg>'
 uri='data:image/svg+xml;base64,'+base64.b64encode(doc.encode()).decode()
 return f'<img class="diagram {cls}" src="{uri}" alt="{alt}" width="600" height="360" loading="lazy">'
def droplets():
 return '<circle cx="300" cy="180" r="95" fill="url(#oil)" stroke="#fff0c5" stroke-width="3"/><ellipse cx="272" cy="138" rx="34" ry="18" fill="#fff6dc" opacity=".55"/>'+''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#oil)" stroke="#edca83" stroke-width="2"/>' for x,y,r in [(150,218,31),(442,128,43),(453,248,24)])
def glyco():
 body=''
 for cx,cy in [(190,130),(340,224),(415,102)]:
  for k in range(7):
   a=k*math.pi*2/7;x=cx+40*math.cos(a);y=cy+40*math.sin(a)
   body+=f'<line x1="{cx}" y1="{cy}" x2="{x}" y2="{y}" stroke="#669c98" stroke-width="5"/><circle cx="{x}" cy="{y}" r="10" fill="#77d1c4"/>'
  body+=f'<circle cx="{cx}" cy="{cy}" r="13" fill="#b2eee4"/>'
 return body

def granules(oval=False):
 body=''
 for x,y,r in [(183,155,49),(322,116,34),(353,239,47),(475,177,28)]:
  if oval:body+=f'<ellipse cx="{x}" cy="{y}" rx="{r*1.3}" ry="{r*.76}" fill="#302c55" stroke="#bb9ce8" stroke-width="4"/>'
  else:body+=f'<circle cx="{x}" cy="{y}" r="{r}" fill="#24455a" stroke="#e59ba5" stroke-width="4"/>'
  for k in range(6):
   a=k*math.pi/3;px=x+r*.45*math.cos(a);py=y+r*.38*math.sin(a)
   body+=f'<circle cx="{px}" cy="{py}" r="5" fill="'+('#c6a8e7' if oval else '#f1afba')+'"/>'
 return body

def pigments():
 return ''.join(f'<circle cx="{127+(k*83)%337}" cy="{78+(k*47)%214}" r="{8+k%5}" fill="#a6795b" stroke="#cdad8a" stroke-width="1"/>' for k in range(20))
cellbase='<ellipse cx="300" cy="180" rx="240" ry="140" fill="url(#cyto)" stroke="#72b9b7" stroke-width="5"/>'
specimens={
 'lipid':image(droplets(),'قطرات دهنية بأحجام مختلفة؛ اللون والحجم في الرسم للتوضيح.'),
 'glycogen':image(glyco(),'مجموعات من حبيبات ترمز إلى مخزون الكلايكوجين، لا إلى قطرات دهنية.'),
 'secretory':image(granules(),'حبيبات إفرازية تحتوي مواد بروتينية داخل حدود غشائية.'),
 'pigment':image(pigments(),'حبيبات صبغية متعددة، ترمز إلى مواد ملونة في السايتوبلازم.'),
 'neuro':image(granules(True),'أمثلة تعليمية لحبيبات كروية وبيضوية يحيط بها غشاء.')}
hero=image(cellbase+'<circle cx="158" cy="171" r="59" fill="url(#oil)"/><g transform="translate(187 58) scale(.35)">'+glyco()+'</g><circle cx="392" cy="242" r="35" fill="#24455a" stroke="#e59ba5" stroke-width="4"/><circle cx="394" cy="238" r="8" fill="#f1afba"/><ellipse cx="418" cy="127" rx="43" ry="28" fill="#302c55" stroke="#bb9ce8" stroke-width="4"/>'+''.join(f'<circle cx="{223+k*17}" cy="{253+(k%2)*12}" r="6" fill="#a6795b"/>' for k in range(7)),'رسم تجميعي يضع خمسة أنواع من المحتويات داخل مخطط خلية للتعريف بها؛ لا يمثل خلية محددة.','hero-cell')

def material_group(i):
 body={
 1:'<i class="drop d1"></i><i class="drop d2"></i><i class="drop d3"></i>',
 2:''.join(f'<i class="bead bead-{k}"></i>' for k in range(12)),
 3:'<i class="sg-ball"><b></b><em></em><u></u></i><i class="sg-ball second"><b></b><em></em></i>',
 4:''.join(f'<i class="pigment-dot pd-{k}"></i>' for k in range(12)),
 5:'<i class="neuro-grain"><b></b><em></em></i><i class="neuro-grain round"><b></b></i>'}[i]
 return f'<div class="sample-group sample-{i}">{body}<span class="sample-index">{i}</span></div>'

captions=[
 ('القطرات الدهنية','مادة دهنية مخزونة، يذكر الكتاب وجودها في خلايا النسيج الدهني وخلايا الكبد.'),
 ('الكلايكوجين','مخزون كربوهيدراتي يظهر بصورة حبيبات، ومن أمثلته خلايا الكبد.'),
 ('الحبيبات الإفرازية','مواد بروتينية تُخزن في الخلايا الغدية، ثم تُحرر دوريًا إلى خارج الخلايا.'),
 ('الصبغات','مواد ملونة تصنعها بعض الخلايا، كما في المثال الذي يورده الكتاب لخلايا الجلد.'),
 ('محتويات حبيبية متنوعة','يذكر الكتاب الإنزيمات والهرمونات وبعض أنواع الفيتامينات، ومنها مثال الحبيبات الإفرازية العصبية.')]

def secretory_scene(stage, animated=False):
 common='<rect x="40" y="32" width="345" height="290" rx="42" fill="#163f50"/><rect x="385" y="32" width="175" height="290" rx="25" fill="#223c3a"/>'
 if stage<2:
  membrane='<path d="M385 34 V322" fill="none" stroke="#83cfc3" stroke-width="6"/>'
  cx=204 if stage==0 else 340
  vesicle=f'<circle cx="{cx}" cy="178" r="36" fill="#284853" stroke="#edaeb4" stroke-width="4"/>'
  dots=''.join(f'<circle cx="{cx+dx}" cy="{178+dy}" r="6" fill="#f1b4bd"/>' for dx,dy in [(-12,-10),(12,-7),(0,13)])
  arrow='' if stage==0 else '<path d="M235 178 H290 M280 168 L292 178 L280 188" stroke="#f6d69a" stroke-width="5" fill="none"/>'
  body=common+membrane+('' if animated and stage==1 else vesicle+dots)+arrow
 else:
  membrane='<path d="M385 34 V139 C328 139 328 217 385 217 V322" fill="none" stroke="#83cfc3" stroke-width="6"/>'
  dots=''.join(f'<circle cx="{x}" cy="{y}" r="7" fill="#f1b4bd"/>' for x,y in [(379,177),(418,161),(449,191),(482,162),(510,207)])
  body=common+membrane+('' if animated else dots)+'<path d="M401 259 H503 M491 249 L505 259 L491 269" stroke="#f6d69a" stroke-width="4" fill="none"/>'
 return image(body,['مادة مخزونة داخل حبيبة إفرازية في الخلية.','حبيبة إفرازية تصل إلى الغشاء الخلوي من جهة السايتوبلازم.','غشاء الحبيبة متصل بالغشاء الخلوي، فتتحرر المواد إلى السائل خارج الخلية.'][stage])
secretion=[secretory_scene(i) for i in range(3)]
animated_secretion=[secretory_scene(i,True) for i in range(3)]
animated_secretion[1]+='<span class="moving-cargo"><i></i><b></b><em></em></span>'
animated_secretion[2]+='<i class="released-dot rd1"></i><i class="released-dot rd2"></i><i class="released-dot rd3"></i>'

html=f'''<main class="deposits-lesson" dir="rtl" lang="ar">
<header class="hero" id="start"><div class="hero-copy"><span class="badge">الفصل الأول · الخلية · الدرس ١٣</span><h1>محتويات غير حية<br>في السايتوبلازم</h1><p class="hero-sub">داخل الخلية مواد تُخزن، ومواد تُفرز، ومواد تمنح اللون</p><p class="hero-intro">خمس صور للمحتويات السايتوبلازمية، تجمعها الخلية وتستخدمها بطرق مختلفة. نتعرّف إليها من طبيعة المادة وشكلها والمكان الذي يذكره الكتاب.</p><div class="hero-meta"><span>ص ٢٢</span><span>نحو ٢٠ دقيقة</span><span>شرح واستكشاف</span></div></div><figure>{hero}<figcaption>رسم تجميعي للتعريف بالأنواع، وليس صورة لخلية بعينها.</figcaption></figure></header>
<nav class="lesson-nav" aria-label="أقسام الدرس"><a href="#idea">الفكرة</a><a href="#explorer">مستكشف المواد</a><a href="#secretion">قصة الإفراز</a><a href="#liver">مثال الكبد</a><a href="#summary">الخريطة النهائية</a></nav>
<section id="idea" class="intro-grid"><div><span class="eyebrow">نبدأ بمعنى الاسم</span><h2>مواد داخل خلية حية</h2>{p('intro','يصف الكتاب هذه المحتويات بأنها مكونات تكون عادة مؤقتة في السايتوبلازم، ويسميها «المخلفات السايتوبلازمية». تتكون أساسًا من مواد أيضية أو مواد متراكمة ذات طبيعة مختلفة. إن وصفها بأنها «غير حية» لا يعني أن الخلية التي تحتويها ميتة؛ إنما يميز هذه المواد ضمن تصنيف مكونات الخلية في الكتاب.')}</div><aside class="idea-card"><span class="eyebrow">ثلاث مفاتيح للفهم</span><ol><li><b>طبيعة المادة</b><span>دهنية، كربوهيدراتية، بروتينية أو ملونة</span></li><li><b>الصورة التي تظهر بها</b><span>قطرة، حبيبات أو مواد متراكمة</span></li><li><b>المثال الذي يذكره الكتاب</b><span>خلايا الكبد، النسيج الدهني، الغدد أو الجلد</span></li></ol></aside></section>
{note('meaning','مصطلح «المخلفات» هنا يشمل أمثلة للتخزين والإفراز والتلوّن؛ لذلك لا نفهم كل مثال على أنه فضلة لا فائدة منها.')}
<section class="visual-story"><div class="player-heading"><div><span class="eyebrow">القصة البصرية</span><h2>خمس مواد، خمس صور</h2></div><span class="cycle-label">دورة توضيحية · ٣٠ ثانية</span></div><details class="story-run"><summary aria-label="تشغيل أو إيقاف القصة البصرية"><span class="play-label">▶ تشغيل القصة</span><span class="pause-label">Ⅱ إيقاف مؤقت</span></summary></details><details class="story-replay"><summary aria-label="إعادة القصة البصرية من البداية">↺ إعادة من البداية</summary></details><div class="story-canvas" role="img" aria-label="خمس مجموعات رمزية في مخطط خلية؛ تُضاء مجموعة بعد أخرى عند تشغيل القصة"><div class="canvas-cell"></div>{''.join(material_group(i) for i in range(1,6))}<span class="canvas-label inside-label">السايتوبلازم</span></div><div class="story-captions" aria-hidden="true">{''.join(f'<div class="caption caption-{i}"><h3>{title}</h3><p>{text}</p></div>' for i,(title,text) in enumerate(captions,1))}</div><div class="story-progress" aria-hidden="true"><i></i></div><div class="story-chapters">{''.join(f'<a href="#material-{i}"><b>{i}</b>{title}</a>' for i,(title,_) in enumerate(captions,1))}</div><p class="motion-note">المشاهد ثابتة في وضع الحركة المخففة؛ يمكنك تتبّع الأنواع من البطاقات والشرح المكتوب.</p><details class="story-transcript"><summary>الشرح المكتوب للقصة</summary><ol>{''.join(f'<li><b>{title}</b><span>{text}</span></li>' for title,text in captions)}</ol></details></section>
<section id="explorer" class="section explorer"><div class="section-heading"><span class="number">01</span><div><span class="eyebrow">افتح البطاقة واستكشف</span><h2>مستكشف المحتويات السايتوبلازمية</h2></div></div><p class="section-lead">كل بطاقة تجمع المادة، وصورتها، والمثال الذي يذكره الكتاب. يمكن فتح أكثر من بطاقة للمقارنة بين المواد.</p>
<details class="material-card lipid-card" id="material-1" open><summary><span class="material-number">١</span><span><b>القطرات الدهنية</b><small>مادة دهنية · النسيج الدهني والكبد</small></span><i class="material-swatch lipid-swatch"></i></summary><div class="material-body"><figure class="specimen lipid-specimen">{specimens['lipid']}<figcaption>القطرة تمثل مادة دهنية مخزونة.</figcaption></figure><div class="material-copy"><span class="english" dir="ltr">Lipid Droplets</span>{p('lipid','يورد الكتاب القطرات الدهنية ضمن المحتويات غير الحية، ويذكر وجودها في خلايا النسيج الدهني وخلايا الكبد. الاسم يلفت إلى طبيعة المادة وصورتها معًا: مادة دهنية تبدو على هيئة قطرات.')}{p('lipid-read','نربط هذا النوع بكلمتين: دهون وقطرات. وتوضيح القطرات بأحجام مختلفة في الرسم يساعد على تمييزها من مجموعات الحبيبات الصغيرة في النوع التالي؛ ولا يعبّر عن عدد ثابت أو قياس حقيقي في الخلية.')}</div></div><div class="fact-strip"><span><b>المادة</b>دهنية</span><span><b>الصورة</b>قطرات</span><span><b>مثال الكتاب</b>النسيج الدهني والكبد</span></div></details>
<details class="material-card glycogen-card" id="material-2"><summary><span class="material-number">٢</span><span><b>الجسيمات الكربوهيدراتية</b><small>الكلايكوجين · يظهر في خلايا الكبد</small></span><i class="material-swatch glyco-swatch"></i></summary><div class="material-body"><figure class="specimen glyco-specimen">{specimens['glycogen']}<figcaption>تجمعات حبيبية ترمز إلى الكلايكوجين.</figcaption></figure><div class="material-copy"><span class="english" dir="ltr">Glycogen</span>{p('glycogen','تتمثل الجسيمات الكربوهيدراتية المذكورة في الصفحة بالكلايكوجين، ويشير الكتاب إلى وضوحها في خلايا الكبد. الكلايكوجين صورة لخزن الكربوهيدرات، لذلك نربط اسم المادة بطبيعتها الكربوهيدراتية وبالمثال الكبدي.')}{p('glycogen-read','الدهون والكلايكوجين مختلفان في طبيعة المادة، حتى عندما يذكر الكتاب خلايا الكبد مثالًا لكليهما. في الرسم نستخدم مجموعات من الحبيبات الصغيرة للكلايكوجين وقطرات أكبر للدهون، حتى تبقى المقارنة واضحة بصريًا.')}</div></div><div class="fact-strip"><span><b>المادة</b>كربوهيدراتية</span><span><b>الاسم في الصفحة</b>الكلايكوجين</span><span><b>مثال الكتاب</b>خلايا الكبد</span></div></details>
<details class="material-card secretory-card" id="material-3"><summary><span class="material-number">٣</span><span><b>البروتينات المخزونة</b><small>حبيبات إفرازية · الخلايا الغدية</small></span><i class="material-swatch secretory-swatch"></i></summary><div class="material-body"><figure class="specimen secretory-specimen">{specimens['secretory']}<figcaption>حبيبات تحمل مواد بروتينية معدّة للإفراز.</figcaption></figure><div class="material-copy"><span class="english" dir="ltr">Secretory Granules</span>{p('secretory','تُخزن البروتينات في الخلايا الغدية على هيئة حبيبات إفرازية، ثم تتحرر هذه المواد بصورة دورية إلى السائل خارج الخلايا. إذن تتصل الصورة الحبيبية هنا بوظيفة الإفراز: وجود المادة داخل الخلية مرحلة تسبق خروجها.')}{p('secretory-link','نبني التسلسل من معلومتين في الكتاب: تخزين داخل الخلية، ثم تحرير إلى خارجها. المشهد التالي يوضح هذا الانتقال برسم غشائي مبسّط؛ الهدف منه فهم اتجاه الإفراز، وليس عرض كل تفاصيل النقل الخلوي.')}</div></div><div class="fact-strip"><span><b>المادة</b>بروتينية</span><span><b>الصورة</b>حبيبات إفرازية</span><span><b>المكان</b>خلايا غدية</span></div></details>
<details class="material-card pigment-card" id="material-4"><summary><span class="material-number">٤</span><span><b>المواد الملونة أو الصبغات</b><small>تُصنع في بعض الخلايا · مثال الجلد</small></span><i class="material-swatch pigment-swatch"></i></summary><div class="material-body"><figure class="specimen pigment-specimen">{specimens['pigment']}<figcaption>التوزيع واللون رمزيان لتمييز الحبيبات الصبغية.</figcaption></figure><div class="material-copy"><span class="english" dir="ltr">Pigments</span>{p('pigments','يعرض الكتاب المواد الملونة أو الصبغات بوصفها صورة أخرى للمحتويات السايتوبلازمية. ويذكر أن الخلايا تصنع هذه الصبغات، كما في خلايا الجلد. هنا نركز على طبيعة المادة الملونة، بدل ربط كل محتوى بالتخزين الغذائي أو بالإفراز.')}{p('pigment-read','تُظهر البطاقة حبيبات ملونة داخل مساحة تمثل السايتوبلازم. اللون البني اختير لتمييز هذا المثال في الدرس، وليس لعرض كل ألوان الصبغات أو لون جلد محدد. عدد الحبيبات في الرسم توضيحي كذلك.')}</div></div><div class="fact-strip"><span><b>الطبيعة</b>مواد ملونة</span><span><b>المصطلح</b>صبغات</span><span><b>مثال الكتاب</b>خلايا الجلد</span></div></details>
<details class="material-card neuro-card" id="material-5"><summary><span class="material-number">٥</span><span><b>محتويات حبيبية متنوعة</b><small>إنزيمات، هرمونات وبعض أنواع الفيتامينات</small></span><i class="material-swatch neuro-swatch"></i></summary><div class="material-body"><figure class="specimen neuro-specimen">{specimens['neuro']}<figcaption>حبيبات كروية وبيضوية بحدود غشائية، حسب المثال الموصوف.</figcaption></figure><div class="material-copy">{p('neuro','يذكر الكتاب الإنزيمات والهرمونات وبعض أنواع الفيتامينات ضمن هذا البند، ثم يصف محتويات حبيبية ذات أشكال كروية أو بيضوية ومحاطة بغشاء. ويورد الحبيبات الإفرازية العصبية مثالًا يوضح هذه الصورة.')}{p('neuro-scope','نلتزم هنا بوصف الأمثلة في الصفحة: مادة، وشكل حبيبي، وغشاء، ومثال إفرازي عصبي. ولا نعمم من الرسم أن كل إنزيم أو هرمون أو فيتامين في جميع الخلايا يوجد دائمًا في حبيبة بهذا الشكل.')}</div></div><div class="fact-strip"><span><b>الشكل الموصوف</b>كروي أو بيضوي</span><span><b>الحدّ</b>غشاء</span><span><b>المثال</b>حبيبات إفرازية عصبية</span></div></details>
</section>
<section id="secretion" class="section secretion-section"><div class="section-heading"><span class="number">02</span><div><span class="eyebrow">من التخزين إلى خارج الخلية</span><h2>قصة حبيبة إفرازية</h2></div></div>{p('secretion-intro','يوضح الكتاب أن المواد البروتينية المخزونة تتحرر دوريًا إلى السائل خارج الخلايا. لرؤية العلاقة بين الموضع والوظيفة، نتتبع حبيبة إفرازية في ثلاث مراحل: تخزين، ووصول إلى الغشاء الخلوي، ثم تحرير المحتوى إلى الخارج.')}
<div class="secretion-player"><div class="player-heading"><div><span class="eyebrow">مشهد قابل للإيقاف والإعادة</span><h3>الداخل → الغشاء → الخارج</h3></div><span class="cycle-label">دورة توضيحية · ١٥ ثانية</span></div><details class="secretion-run"><summary aria-label="تشغيل أو إيقاف مشهد الإفراز"><span class="play-label">▶ تشغيل المشهد</span><span class="pause-label">Ⅱ إيقاف مؤقت</span></summary></details><details class="secretion-replay"><summary aria-label="إعادة مشهد الإفراز من البداية">↺ إعادة من البداية</summary></details><div class="secretion-stage" role="img" aria-label="ثلاث مراحل توضيحية لخروج محتويات حبيبة إفرازية عبر الغشاء الخلوي">{''.join(f'<div class="secretory-frame frame-{i+1}">{scene}</div>' for i,scene in enumerate(animated_secretion))}</div><div class="secretion-captions" aria-hidden="true"><p class="scap-1"><b>١ · تخزين</b>المحتوى داخل حبيبة إفرازية في الخلية.</p><p class="scap-2"><b>٢ · وصول</b>تصل الحبيبة إلى الغشاء الخلوي من جهة السايتوبلازم.</p><p class="scap-3"><b>٣ · تحرير</b>يتصل غشاء الحبيبة بالغشاء الخلوي ويخرج المحتوى إلى السائل خارج الخلية.</p></div><div class="secretion-progress" aria-hidden="true"><i></i></div><div class="region-key"><span><i></i> داخل الخلية</span><span><i></i> السائل خارجها</span><span><i></i> المحتوى المُفرز</span></div><p class="motion-note">المشاهد ثابتة في وضع الحركة المخففة. افتح المراحل أدناه لعرض كل صورة وشرحها.</p></div>
<div class="step-explorer">{''.join(f'<details class="step-card step-{i+1}"'+(' open' if i==0 else '')+f'><summary><span>{i+1}</span><b>{title}</b></summary><figure>{scene}<figcaption>{desc}</figcaption></figure></details>' for i,((title,desc),scene) in enumerate(zip([('المادة داخل الحبيبة','المادة مخزونة في الحبيبة قبل تحريرها.'),('الحبيبة عند الغشاء','تنتقل الحبيبة نحو الغشاء الخلوي من الداخل.'),('المحتوى خارج الخلية','الغشاء يتصل بالغشاء، ويتحرر المحتوى في الجهة الخارجية.')],secretion)))}</div>
{note('release-note','الرسم يميز بين المحتوى الذي يتحرر والغشاء الذي يحيط به. تفاصيل اندماج الأغشية إضافة توضيحية لفهم اتجاه الإفراز، وليست موضوعًا جديدًا مطلوبًا بدل نص الصفحة.','info')}
</section>
<section id="liver" class="section liver-section"><div class="section-heading"><span class="number">03</span><div><span class="eyebrow">مثال يتكرر في الصفحة</span><h2>خلايا الكبد: مادّتان مختلفتان</h2></div></div>{p('liver-compare','يذكر الكتاب خلايا الكبد في مثال القطرات الدهنية وفي مثال الكلايكوجين. تكرار المكان لا يجعل المادتين شيئًا واحدًا؛ الدهن مادة دهنية، والكلايكوجين مادة كربوهيدراتية. لذلك نقرأ المثال مع اسم المادة وطبيعتها، لا مع اسم الخلية وحده.')}<div class="liver-grid"><article><span class="type-pill lipid-pill">مادة دهنية</span>{specimens['lipid']}<h3>قطرات دهنية</h3><p>مثالها في الصفحة: النسيج الدهني وخلايا الكبد.</p></article><article><span class="type-pill glyco-pill">مادة كربوهيدراتية</span>{specimens['glycogen']}<h3>كلايكوجين</h3><p>حبيبات كربوهيدراتية تتضح في خلايا الكبد.</p></article></div><div class="shared-example"><span>المكان المشترك في المثال</span><strong>خلايا الكبد</strong><p>تختلف المادة والصورة، مع إمكان اجتماع المثالين في النوع نفسه من الخلايا.</p></div></section>
<section id="summary" class="section summary-section"><div class="section-heading"><span class="number">04</span><div><span class="eyebrow">خريطة الصفحة</span><h2>المادة · الصورة · المثال</h2></div></div><div class="map-list"><article class="map-item map-lipid"><span>١</span><h3>قطرات دهنية</h3><p>مادة دهنية</p><b>النسيج الدهني والكبد</b></article><article class="map-item map-glyco"><span>٢</span><h3>كلايكوجين</h3><p>جسيمات كربوهيدراتية</p><b>خلايا الكبد</b></article><article class="map-item map-secretory"><span>٣</span><h3>بروتينات مخزونة</h3><p>حبيبات إفرازية</p><b>الخلايا الغدية</b></article><article class="map-item map-pigment"><span>٤</span><h3>مواد ملونة</h3><p>صبغات تصنعها الخلايا</p><b>مثال: خلايا الجلد</b></article><article class="map-item map-neuro"><span>٥</span><h3>محتويات حبيبية متنوعة</h3><p>كروية أو بيضوية ومحاطة بغشاء في الوصف المذكور</p><b>مثال: الحبيبات الإفرازية العصبية</b></article></div>{p('conclusion','تكشف هذه الأمثلة أن السايتوبلازم يحتوي مواد متراكمة ذات طبيعات وصور مختلفة. نربط القطرات بالدهون، والكلايكوجين بالكربوهيدرات، والحبيبات الإفرازية بالبروتينات في الخلايا الغدية، والصبغات بالمواد الملونة. أما البند الأخير فيعرض أمثلة حبيبية متنوعة، ويبرز شكلها والغشاء المحيط بها.')}<div class="terms"><h3>مصطلحات الصفحة</h3><dl><div><dt>المخلفات السايتوبلازمية</dt><dd dir="ltr">Cytoplasmic Deposit</dd></div><div><dt>القطرات الدهنية</dt><dd dir="ltr">Lipid Droplets</dd></div><div><dt>الكلايكوجين</dt><dd dir="ltr">Glycogen</dd></div><div><dt>الحبيبات الإفرازية</dt><dd dir="ltr">Secretory Granules</dd></div><div><dt>الصبغات</dt><dd dir="ltr">Pigments</dd></div></dl></div></section>
<details class="sources"><summary>المرجع وطبيعة الرسوم</summary><div><p>كتاب الأحياء للسادس الإعدادي، الفصل الأول، صفحة ٢٢، فقرة «المحتويات غير الحية للخلية». يتوقف الدرس قبل عنوان «النواة».</p><p>المشاهد والرسوم أصلية ومبسطة: الألوان والأعداد والأحجام والحركة رمزية للتفسير، ولا تمثل قياسًا مجهريًا أو زمنًا حقيقيًا للإفراز. المشهد الجامع لا يعني أن كل خلية تحتوي الأنواع الخمسة معًا.</p><p>توضيح الإفراز الغشائي تدعمه <a href="https://openstax.org/books/biology-2e/pages/5-4-bulk-transport">OpenStax · النقل الكتلي</a> و<a href="https://www.ncbi.nlm.nih.gov/books/NBK26892/">Molecular Biology of the Cell · الإفراز إلى خارج الخلية</a>.</p></div></details>
<footer class="lesson-footer"><div><span class="eyebrow">اكتمل شرح المحتويات السايتوبلازمية</span><h2>الدرس التالي: النواة</h2><p>ننتقل من المواد الموجودة في السايتوبلازم إلى مكوّن أساسي آخر في الخلية.</p></div><a href="#start">العودة إلى البداية ↑</a></footer>
</main>'''
css=(ROOT/'source/lesson.css').read_text()+'\n'+(ROOT/'source/animations.css').read_text()
lesson={'version':1,'blocks':blocks,'layout':{'html':html,'css':css}}
file=ROOT/'lesson-g12-bio-1-1-13.json';file.write_text(json.dumps(lesson,ensure_ascii=False,indent=2)+'\n')
manifest={'version':1,'mode':'explanation-and-css-animation','lessons':[{'id':'lesson-g12-bio-1-1-13','title_ar':'محتويات غير حية في السايتوبلازم','unit_id':'unit-g12-bio-1-1','filename':file.name,'pages':[22],'blocks':len(blocks),'exercise_blocks':0,'sha256':hashlib.sha256(file.read_bytes()).hexdigest()}]}
(ROOT/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print(f'Built {len(blocks)} explanatory blocks, 0 exercises, 0 video files.')
