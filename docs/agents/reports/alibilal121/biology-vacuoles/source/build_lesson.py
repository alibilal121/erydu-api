#!/usr/bin/env python3
"""Build the owner's explanation-only vacuoles lesson; no assessment blocks."""
from pathlib import Path
import json,base64,hashlib,math
ROOT=Path(__file__).resolve().parent.parent
MEDIA='/api/uploads/school/biology-vacuoles-v1/'
blocks=[]
def paragraph(id,text):
 blocks.append({'id':id,'type':'paragraph','props':{},'content':[{'type':'text','text':text,'styles':{}}]})
 return f'<div data-block="{id}"></div>'
def callout(id,text):
 blocks.append({'id':id,'type':'custom.callout','props':{'kind':'tip','text':text}})
 return f'<div data-block="{id}"></div>'
def video(id,file,caption):
 blocks.append({'id':id,'type':'custom.video','props':{'url':MEDIA+file+'.mp4','caption':caption}})
 return f'<div class="film-slot" data-block="{id}"></div>'
def svg(body,view='0 0 600 420'):
 content=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}"><defs><linearGradient id="water" x2="0.8" y2="1"><stop stop-color="#a4eff1"/><stop offset="1" stop-color="#2c9fc4"/></linearGradient><linearGradient id="cyto" x2="1" y2="1"><stop stop-color="#ebf8d0"/><stop offset="1" stop-color="#d2ecb1"/></linearGradient><radialGradient id="nucleus"><stop stop-color="#cabafa"/><stop offset="1" stop-color="#8e73c6"/></radialGradient></defs>{body}</svg>'
 return 'data:image/svg+xml;base64,'+base64.b64encode(content.encode()).decode()
def img(body,alt,cls='',view='0 0 600 420'):
 return f'<img class="diagram {cls}" src="{svg(body,view)}" alt="{alt}" width="600" height="420" loading="lazy">'
def plant(young=False,small=False):
 outline='<rect x="55" y="30" width="490" height="360" rx="84" fill="#a3c865"/><rect x="65" y="40" width="470" height="340" rx="75" fill="url(#cyto)" stroke="#527d44" stroke-width="4"/>'
 if young:
  vac=''.join(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r*.82}" fill="url(#water)" stroke="#2e8499" stroke-width="3"/>' for x,y,r in [(214,144,42),(336,172,51),(258,265,38),(414,280,34)])
  nuc='<circle cx="128" cy="230" r="37" fill="url(#nucleus)" stroke="#8662ae" stroke-width="3"/>'
 else:
  vac='<path d="M205 77 C314 37 469 88 475 166 C510 256 439 337 350 334 C247 362 154 335 152 259 C132 184 157 112 205 77Z" fill="url(#water)" stroke="#247b94" stroke-width="5"/><path d="M217 114 Q319 69 413 132" fill="none" stroke="#ecffff" stroke-width="9" opacity=".5"/>'
  nuc='<circle cx="112" cy="216" r="31" fill="url(#nucleus)" stroke="#8662ae" stroke-width="3"/>'
 chl=''.join(f'<ellipse cx="{x}" cy="{y}" rx="20" ry="12" fill="#719f44" transform="rotate({a} {x} {y})"/>' for x,y,a in [(134,86,-30),(467,71,25),(494,272,70),(194,354,10)])
 return outline+vac+nuc+chl
anatomy=img('<ellipse cx="300" cy="210" rx="215" ry="166" fill="#e7f1f4"/><ellipse cx="300" cy="210" rx="165" ry="131" fill="url(#water)" stroke="#2c8299" stroke-width="8"/><path d="M195 155 Q248 111 328 112" fill="none" stroke="#e2ffff" stroke-width="12" opacity=".6"/>'+''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" opacity=".75"/>' for x,y,r,c in [(245,204,10,'#ffe3a8'),(343,185,7,'#aa97d9'),(281,280,8,'#ffe3a8'),(384,244,10,'#aa97d9'),(233,256,5,'#fff')]),'مقطع تخطيطي: سائل ومواد مذابة داخل فجوة يحيط بها غشاء واحد.')
hero=img(plant(),'خلية نباتية ناضجة، تشغل الفجوة الزرقاء معظم حيزها، والنواة البنفسجية إلى جانبها.','hero-cell')
young=img(plant(True),'خلية نباتية فتية تحتوي على عدة فجوات صغيرة ونواة واضحة.')
mature=img(plant(),'خلية نباتية ناضجة، فجوة واسعة ونواة قرب طرف الخلية.')
animal=img('<ellipse cx="300" cy="210" rx="238" ry="160" fill="#f0eafa" stroke="#9e8aba" stroke-width="6"/><circle cx="257" cy="211" r="70" fill="url(#nucleus)" stroke="#8865a7" stroke-width="3"/>'+''.join(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r*.8}" fill="url(#water)" stroke="#2d839c" stroke-width="3"/>' for x,y,r in [(400,145,23),(415,254,27),(151,269,18)]),'خلية حيوانية تخطيطية ذات فجوات صغيرة؛ لا توجد فجوة مركزية كبيرة كالخلية النباتية.')

def mini(kind):
 if kind=='water':body='<circle cx="80" cy="60" r="35" fill="url(#water)" stroke="#287f99" stroke-width="3"/><path d="M121 60 H183 M171 50 L183 60 L171 70" fill="none" stroke="#287f99" stroke-width="5"/><path d="M214 34 C185 70 195 85 214 85 C234 85 242 69 214 34Z" fill="#6ebddd"/>'
 elif kind=='food':body='<circle cx="80" cy="60" r="35" fill="#f0b78a" stroke="#b57954" stroke-width="3"/><circle cx="80" cy="60" r="13" fill="#d67b3b"/><path d="M121 60 H183 M171 50 L183 60 L171 70" fill="none" stroke="#b57954" stroke-width="5"/>'+''.join(f'<circle cx="{x}" cy="{y}" r="7" fill="#d67b3b"/>' for x,y in [(211,42),(232,62),(207,78)])
 else:body='<rect x="30" y="15" width="190" height="91" rx="23" fill="url(#cyto)" stroke="#527d44" stroke-width="5"/><rect x="71" y="30" width="135" height="61" rx="24" fill="url(#water)" stroke="#2d839c" stroke-width="3"/><circle cx="53" cy="60" r="14" fill="url(#nucleus)"/>'
 return img(body,'رسم يوضح '+{'water':'طرح الماء','food':'تحول الغذاء إلى مواد أبسط','plant':'اتساع الفجوة النباتية'}[kind],view='0 0 260 120')

html=f'''<main class="vacuole-lesson" dir="rtl" lang="ar">
<header class="hero" id="start">
 <div class="hero-text"><span class="eyebrow">الفصل الأول · الخلية · الدرس ١٢</span><h1>الفجوات</h1><p class="hero-subtitle">أكياس صغيرة تُنظّم عالم الخلية من الداخل</p><p class="hero-intro">غشاء، وسائل، ووظيفة تتغيّر حسب نوع الخلية. رحلة بصرية من التخزين في النبات إلى طرح الماء وهضم الغذاء في الطليعيات.</p><div class="hero-meta"><span>الكتاب · ص ٢٢</span><span>شرح ومشاهدة · نحو ٢٠ دقيقة</span><span>فيلمان توضيحيان</span></div></div>
 <figure class="hero-figure">{hero}<figcaption><span class="key-dot aqua"></span> فجوة واسعة <span class="key-dot violet"></span> نواة</figcaption></figure>
</header>
<nav class="chapter-nav" aria-label="أقسام درس الفجوات"><a href="#structure">التركيب</a><a href="#plant">في النبات</a><a href="#contractile">المتقلّصة</a><a href="#food">الغذائية</a><a href="#summary">الخلاصة</a></nav>
<section class="opening"><div class="opening-copy"><span class="overline">الفكرة التي تربط الدرس</span><h2>الاسم واحد، والوظائف مختلفة</h2>{paragraph('opening','الفجوة ليست فراغًا داخل الخلية. إنها حيز محاط بغشاء، يحتوي على مواد تتصل بوظيفته. فقد تخزن مواد مذابة في خلية نباتية، أو تجمع ماءً زائدًا في أحد الطليعيات، أو تحتضن غذاءً يجري هضمه. لذلك نفهم الفجوة من تركيبها ومحتواها ووظيفتها معًا.')}</div><aside class="path-card"><span class="overline">مسار الفهم</span><ol><li><b>التركيب</b><span>غشاء الفجوة ومحتواها الداخلي</span></li><li><b>المقارنة</b><span>حجمها في النبات والحيوان</span></li><li><b>الوظيفة</b><span>التخزين، وتنظيم الماء، وهضم الغذاء</span></li></ol></aside></section>
<section id="structure" class="section anatomy-section"><div class="section-heading"><span class="section-number">01</span><div><span class="overline">من الخارج إلى الداخل</span><h2>كيس غشائي داخل السايتوبلازم</h2></div></div>
 <div class="anatomy-grid"><figure class="anatomy-figure">{anatomy}<figcaption>رسم تخطيطي مكبّر للفجوة، وليس صورة مجهرية.</figcaption></figure><div class="anatomy-copy">{paragraph('definition','يعرّف الكتاب الفجوات بأنها أكياس غشائية توجد ضمن سايتوبلازم الخلية. يحيط بالفجوة غشاء يفصل محتواها عن السايتوبلازم المحيط بها؛ ولهذا يبقى ما بداخلها في حيز محدد، بدل أن يتوزّع في الخلية كلها.')}<div class="anatomy-label"><span class="marker">١</span><div><h3>الغشاء المحيط</h3><p>حدّ الفجوة الذي يحيط بمحتواها.</p></div></div><div class="anatomy-label"><span class="marker aqua-marker">٢</span><div><h3>الحيز الداخلي</h3><p>يحتوي على سائل أو مواد مرتبطة بنوع الفجوة.</p></div></div><div class="anatomy-label"><span class="marker soft-marker">٣</span><div><h3>السايتوبلازم حولها</h3><p>الفجوة موجودة فيه، لكن محتواها منفصل عنه بالغشاء.</p></div></div></div></div>
 {callout('not-empty','الفجوة حيز له محتوى ووظيفة؛ كلمة «فجوة» هنا لا تعني كيسًا فارغًا.')}
</section>
<section id="plant" class="section plant-section"><div class="section-heading"><span class="section-number">02</span><div><span class="overline">الحجم يلفت النظر</span><h2>الفجوات في الخلية النباتية</h2></div></div>
 {paragraph('plant-size','تكون الفجوات في الخلايا النباتية أكثر وضوحًا مما هي في الخلايا الحيوانية. ويذكر الكتاب أنها صغيرة في الخلايا الفتية وواسعة في الخلايا الناضجة. في الخلية النباتية الناضجة يمكن أن تشغل الفجوة المركزية مساحة كبيرة من داخل الخلية، فيبقى السايتوبلازم حولها.')}
 <div class="growth-grid"><figure class="growth-card"><div class="card-top"><span>خلية فتية</span><b>فجوات صغيرة</b></div>{young}<figcaption>تمثيل يبرز صغر الفجوات في الخلية الفتية.</figcaption></figure><div class="growth-connector" aria-hidden="true"><span>مع نضج الخلية</span><b>←</b></div><figure class="growth-card mature"><div class="card-top"><span>خلية ناضجة</span><b>فجوة واسعة</b></div>{mature}<figcaption>الفجوة الواسعة تُصبح أكثر بروزًا في الخلية الناضجة.</figcaption></figure></div>
 <div class="legend"><span><i class="key-dot aqua"></i> الفجوات</span><span><i class="key-dot violet"></i> النواة</span><span><i class="key-dot green"></i> السايتوبلازم</span></div>
</section>
<section class="sap-section section"><div class="sap-copy"><span class="overline">داخل الفجوة النباتية</span><h2>العصير الخلوي</h2><span class="english-term" dir="ltr">Cell Sap</span>{paragraph('cell-sap','تحتوي الفجوة النباتية على عصير فيه مواد مختلفة بصورة ذائبة. يُسمّى هذا المحلول «العصير الخلوي». الفكرة الأساسية أنه محلول، وليس مادة صلبة أو فراغًا: توجد مواد مذابة ضمن سائل داخل الفجوة.')}<p class="small-note">تختلف المواد الموجودة فيه باختلاف نوع الخلية والنبات؛ فلا نعامل محتواه على أنه تركيب واحد ثابت في جميع الخلايا.</p></div><div class="sap-visual"><div class="sap-orb"><span>عصير<br>خلوي</span><i class="solute one"></i><i class="solute two"></i><i class="solute three"></i><i class="solute four"></i></div><div class="sap-formula"><span>سائل</span><b>+</b><span>مواد ذائبة</span><b>=</b><strong>محلول</strong></div></div></section>
<section class="section compare-section"><div class="section-heading"><span class="section-number">03</span><div><span class="overline">النبات والحيوان</span><h2>الحجم والوضوح مختلفان</h2></div></div>
 {paragraph('animal','يوضح الكتاب أن الفجوات في الخلايا الحيوانية أقل وضوحًا من الفجوات النباتية. عند المقارنة نركز على الفجوة الواسعة في الخلية النباتية الناضجة، وعلى الفجوات الصغيرة في التمثيل الحيواني؛ ولا نصف كل فجوة في جميع الكائنات بأنها كبيرة أو مركزية.')}
 <div class="compare-grid"><figure class="compare-card plant-compare"><h3>خلية نباتية ناضجة</h3>{mature}<figcaption>فجوة واسعة وواضحة، تحتوي على العصير الخلوي.</figcaption></figure><figure class="compare-card animal-compare"><h3>خلية حيوانية</h3>{animal}<figcaption>فجوات أصغر، من دون فجوة مركزية واسعة كالتمثيل النباتي.</figcaption></figure></div>
 <p class="diagram-note">الرسوم تُبرز موضع الفجوات وحجمها النسبي؛ ولا تعرض كل عضيات الخلية أو مقاييسها الحقيقية.</p>
</section>
<section id="contractile" class="section contractile-section"><div class="section-heading"><span class="section-number">04</span><div><span class="overline">طرح الماء الزائد</span><h2>الفجوات المتقلّصة</h2></div></div>
 <div class="intro-row"><div>{paragraph('contractile-purpose','توجد فجوات متقلّصة في بعض الطليعيات، مثل الأميبا والبراميسيوم. تعمل على تخليص الخلية من الماء الزائد عن حاجتها، مع بعض المواد الإخراجية الذائبة كما يذكر الكتاب. وظيفتها هنا تتصل بالتوازن المائي، وتختلف عن وظيفة الفجوة الغذائية.')}<span class="english-term" dir="ltr">Contractile Vacuoles</span></div><aside class="purpose-card">{mini('water')}<h3>تجمع ثم تطرح</h3><p>الماء الزائد يخرج من الخلية؛ فلا تبقى الكمية الزائدة متراكمة فيها.</p></aside></div>
 <div class="process-row"><article class="process-card"><span class="step">١</span><h3>جمع الماء</h3><p>يتجمع الماء الزائد في الفجوة، فيزداد امتلاؤها.</p><div class="water-state small"></div></article><article class="process-card"><span class="step">٢</span><h3>الطرح</h3><p>تفرغ الفجوة محتواها إلى خارج الخلية، فيقل حجمها.</p><div class="water-state release"><i></i></div></article><article class="process-card"><span class="step">٣</span><h3>تكرار الدورة</h3><p>يبدأ الامتلاء من جديد ما دام هناك ماء زائد.</p><div class="water-state repeat"></div></article></div>
 {paragraph('contractile-reading','نفهم حركة الفجوة بوصفها دورة: امتلاء يتبعه طرح، ثم امتلاء جديد. الرسم المتحرك التالي يوضح اتجاه انتقال الماء وتغيّر حجم الفجوة. النواة مرسومة بالبنفسجي لتمييزها عن الفجوة المتقلّصة الزرقاء.')}
 <div class="video-card"><div class="video-heading"><div><span class="overline">شاهد التسلسل</span><h3>دورة الفجوة المتقلّصة</h3></div><span class="duration">٣٠ ثانية · نص عربي</span></div>{video('contractile-video','contractile-vacuole','رسم توضيحي أصلي: جمع الماء الزائد، ثم طرحه، ثم تكرار الدورة. الزمن والحجم في الرسم للتوضيح، وليسا قياسًا حقيقيًا.')}<div class="watch-guide"><span class="watch-label">مسار المشاهدة</span><p>ينتقل الماء نحو الفجوة في مرحلة الامتلاء، ثم يظهر السهم نحو خارج الخلية في مرحلة الطرح. يمكن إيقاف الفيديو، وإعادته، وتكبيره إلى ملء الشاشة من أدوات المشغّل.</p></div></div>
</section>
<section id="food" class="section food-section"><div class="section-heading"><span class="section-number">05</span><div><span class="overline">الهضم داخل كيس</span><h2>الفجوات الغذائية</h2></div></div>
 <div class="intro-row"><div>{paragraph('food-formation','تتكوّن الفجوة الغذائية عندما تُحاط مادة غذائية بغشاء من الكائن الحي، فيصبح الغذاء داخل كيس غشائي. هذه الفجوة مؤقتة: تتكوّن لأداء وظيفة مرتبطة بالوجبة التي دخلت الخلية، وليست خزانًا واسعًا ثابتًا كالتمثيل الشائع للفجوة النباتية.')}<span class="english-term" dir="ltr">Food Vacuoles</span></div><aside class="purpose-card food-purpose">{mini('food')}<h3>احتواء ثم هضم</h3><p>الغذاء يبقى داخل الفجوة أثناء عمل الإنزيمات الهاضمة.</p></aside></div>
 <div class="food-ribbon"><article><span>١</span><h3>إحاطة الغذاء</h3><p>غشاء يحيط بالمادة الغذائية.</p></article><b aria-hidden="true">←</b><article><span>٢</span><h3>وصول الإنزيمات</h3><p>تفرز الجسيمات الحالة إنزيمات هاضمة إلى داخل الفجوة.</p></article><b aria-hidden="true">←</b><article><span>٣</span><h3>هضم الغذاء</h3><p>تتحول المواد الغذائية إلى مواد أبسط يمكن الاستفادة منها.</p></article></div>
 {paragraph('food-enzymes','يربط الكتاب هضم الغذاء داخل الفجوة بإنزيمات تفرزها الجسيمات الحالة. الفجوة توفر الحيز الذي يحتوي الغذاء، والإنزيمات تقوم بعملية الهضم داخله. هذا يوضح تكامل العضيات: الفجوة الغذائية والجسيم الحال يؤديان دورين متصلين، لكنهما ليسا الاسم نفسه لعضية واحدة.')}
 <div class="video-card food-video"><div class="video-heading"><div><span class="overline">شاهد العلاقة بين العضيات</span><h3>من الغذاء إلى الهضم</h3></div><span class="duration">٣٠ ثانية · نص عربي</span></div>{video('food-video','food-vacuole','رسم توضيحي أصلي: تكوّن فجوة حول الغذاء، ثم وصول الإنزيمات، ثم الهضم. الألوان والأحجام رمزية للتوضيح.')}<div class="watch-guide"><span class="watch-label">مفتاح الألوان</span><p>الغذاء باللون الذهبي، والفجوة بالأزرق، والجسيم الحال وإنزيماته بالبنفسجي. يتغيّر شكل الغذاء بعد الهضم، بينما يبقى الغشاء محددًا لحيز الفجوة.</p></div></div>
 <details class="explain-more"><summary>الصلة بدرس الجسيمات الحالة</summary><div>{paragraph('lysosome-link','في درس الجسيمات الحالة تعرّفنا إلى دور الإنزيمات الهاضمة. هنا نرى موضع عملها عندما يدخل غذاء في فجوة غذائية. الفصل بين «المكان الذي يحتوي الغذاء» و«الإنزيمات التي تهضمه» يجعل العلاقة بين العضيتين أوضح.')}</div></details>
</section>
<section class="section enrichment"><span class="enrichment-badge">توسّع بصري مرتبط بالدرس</span><div class="section-heading"><span class="section-number">06</span><div><span class="overline">الماء في النبات</span><h2>الفجوة الواسعة ودعم الخلية</h2></div></div>
 {paragraph('turgor','يساعد الماء داخل الفجوة المركزية على توليد ضغط داخلي يدفع محتوى الخلية نحو الجدار الخلوي، ويساهم في بقاء الخلية النباتية ممتلئة ومتماسكة. وعند فقد الماء ينخفض هذا الدعم، وقد يظهر الذبول على النبات. هذا توضيح إضافي لوظيفة الماء في الفجوة، وستُدرس حركة الماء عبر الأغشية بتفصيل أكبر في درس التناضح.')}
 <div class="turgor-grid"><article class="turgor-card"><div class="turgor-cell full"><div></div></div><h3>ماء أكثر داخل الفجوة</h3><p>فجوة ممتلئة تدعم تماسك الخلية مع الجدار.</p></article><article class="turgor-card"><div class="turgor-cell low"><div></div></div><h3>فقد ماء من الخلية</h3><p>ينخفض الامتلاء والدعم؛ الرسم لا يمثل مراحل الذبول كلها.</p></article></div>
</section>
<section id="summary" class="section summary-section"><div class="section-heading"><span class="section-number">07</span><div><span class="overline">خريطة الدرس</span><h2>نميّز الفجوات من وظائفها</h2></div></div>
 <div class="summary-grid"><article class="summary-card plant-summary">{mini('plant')}<h3>الفجوة النباتية</h3><span>خزن مواد ذائبة</span><p>تتسع في الخلية الناضجة وتحتوي على العصير الخلوي.</p></article><article class="summary-card contractile-summary">{mini('water')}<h3>الفجوة المتقلّصة</h3><span>تنظيم كمية الماء</span><p>تجمع الماء الزائد وتطرحه في بعض الطليعيات.</p></article><article class="summary-card food-summary">{mini('food')}<h3>الفجوة الغذائية</h3><span>احتواء الغذاء أثناء الهضم</span><p>مؤقتة، وتعمل داخلها إنزيمات تفرزها الجسيمات الحالة.</p></article></div>
 {paragraph('conclusion','تجمع هذه الأمثلة فكرة مشتركة: حيز محاط بغشاء داخل الخلية، يتغيّر محتواه وحجمه ووظيفته تبعًا لنوعه. نربط الفجوة النباتية بالعصير الخلوي، والمتقلّصة بالماء الزائد، والغذائية بالغذاء والهضم. هكذا يصبح الاسم مرتبطًا بصورة ووظيفة واضحة، بدل أن يكون تعريفًا منفصلًا.')}
 <div class="terms"><span class="overline">مصطلحات الصفحة</span><dl><div><dt>الفجوات</dt><dd dir="ltr">Vacuoles</dd></div><div><dt>أكياس غشائية</dt><dd dir="ltr">Membranous Sacs</dd></div><div><dt>فجوات متقلّصة</dt><dd dir="ltr">Contractile Vacuoles</dd></div><div><dt>العصير الخلوي</dt><dd dir="ltr">Cell Sap</dd></div></dl></div>
</section>
<details class="source-note"><summary>المرجع وحدود الرسوم</summary><div><p>الأساس: كتاب الأحياء للسادس الإعدادي، الفصل الأول، صفحة ٢٢، فقرة «الفجوات». الرسوم والفيلمان أُعدّت لتفسير المفاهيم؛ وهي ليست صورًا مجهرية ولا رسومًا بمقياس حقيقي.</p><p>توضيح الضغط الداخلي مستند إلى <a href="https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells">OpenStax · الخلايا حقيقية النواة</a>، ودورة تنظيم الماء إلى <a href="https://openstax.org/books/biology-2e/pages/5-2-passive-transport">OpenStax · النقل السلبي</a>. الشرح يعرض المفهوم دون الخوض في تفاصيل درس التناضح.</p></div></details>
<footer class="lesson-footer"><div><span class="overline">اكتمل شرح الفجوات</span><h2>من العضيات إلى المواد الموجودة بينها</h2><p>الدرس التالي: محتويات غير حية في السايتوبلازم</p></div><a href="#start">العودة إلى بداية الدرس ↑</a></footer>
</main>'''
css=(ROOT/'source/lesson.css').read_text()
content={'version':1,'blocks':blocks,'layout':{'html':html,'css':css}}
file=ROOT/'lesson-g12-bio-1-1-12.json';file.write_text(json.dumps(content,ensure_ascii=False,indent=2)+'\n')
assets=[]
for p in sorted((ROOT/'media').glob('*')):
 assets.append({'filename':p.name,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'bytes':p.stat().st_size})
manifest={'version':1,'mode':'explanation-only','lessons':[{'id':'lesson-g12-bio-1-1-12','unit_id':'unit-g12-bio-1-1','title_ar':'الفجوات','filename':file.name,'pages':[22],'blocks':len(blocks),'exercise_blocks':0,'sha256':hashlib.sha256(file.read_bytes()).hexdigest()}],'media':assets,'media_path':MEDIA}
(ROOT/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print('Built',len(blocks),'blocks; exercises=0')
