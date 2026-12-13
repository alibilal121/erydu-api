import pathlib,json,html,sys
ROOT=pathlib.Path(__file__).resolve().parent
ns={'__name__':'reference','sys':sys};exec((ROOT.parent/'reference'/'gen.py').read_text().split('\ncols = ')[0],ns)
OUT=pathlib.Path(sys.argv[2]) if len(sys.argv)>2 else ROOT/'generated';OUT.mkdir(parents=True,exist_ok=True)
S='.lesson-custom-scope'
# Preserve reference static typography, details controls, timeline and caption/chip windows.
css=ns['build_css']()
extra=r'''
@S .story-scene{inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.4em;opacity:0;padding:1.8em;box-sizing:border-box;direction:rtl}
@S .story-scene h2{font-size:3em;line-height:1.5;margin:0;color:#fde7b0}
@S .story-art{display:flex;gap:1em;align-items:center;justify-content:center;width:100%;height:20em;position:relative;direction:ltr}
@S .story-cell{position:relative;width:11em;height:8em;background:@@CELL@@ center/contain no-repeat;flex:none}
@S .story-group{display:flex;flex-wrap:wrap;justify-content:center;align-content:center;width:27em;height:18em;border:.4em solid #2dd4bf;border-radius:2em;background:rgba(45,212,191,.1);gap:.4em}
@S .story-group .story-cell{width:8em;height:6em}
@S .story-space{position:absolute;inset:-.3em;border:.3em dashed #fbbf24;border-radius:2em;opacity:.8}
@S .story-label{font-size:2.2em;line-height:1.6;color:#fff;background:#0a2f2c;padding:.3em .8em;border-radius:.7em;text-align:center}
@S .story-plant{position:relative;width:13em;height:20em;flex:none}
@S .story-plant .stem{position:absolute;left:6em;top:1em;width:1em;height:16em;border-radius:.5em;background:linear-gradient(90deg,#3f8a2d,#7ac255)}
@S .story-plant .leaf{position:absolute;width:6em;height:3em;background:linear-gradient(90deg,#3f8a2d,#7ac255);border-radius:100% 0 100% 0;left:6.4em;top:4em}
@S .story-plant .leaf.left{left:.7em;top:9em;border-radius:0 100% 0 100%}
@S .story-plant .root{position:absolute;left:6em;top:17em;width:1em;height:3em;background:#f59e0b;border-radius:.5em}
@S .growth-ring{position:absolute;width:3em;height:3em;border:.4em solid #fde047;border-radius:50%;box-shadow:0 0 1em #fde047;animation:ph-pulse 2.2s ease-out infinite}
@S .growth-ring.tip{left:5em;top:0}
@S .growth-ring.base{left:5em;top:16em}
@S .growth-ring.side{left:5em;top:7em}
@S .growth-ring.node{left:5em;top:11em}
@S .split-cell{width:5em;height:5em;border-radius:1em;border:.3em solid #166534;background:linear-gradient(135deg,#ecfccb,#bef264);position:relative}
@S .split-cell::after{content:"";position:absolute;left:1.8em;top:1.8em;width:1.3em;height:1.3em;border-radius:50%;background:#6a55c7}
@S .growing{transform-origin:50% 100%}
@keyframes lesson-grow{0%{transform:scaleY(.6)}60%,100%{transform:scaleY(1)}}
@keyframes lesson-wide{0%{transform:scaleX(.55)}60%,100%{transform:scaleX(1)}}
@keyframes lesson-split{0%,20%{transform:translateX(0)}70%,100%{transform:translateX(2em)}}
@S .story-scene .growing{animation:lesson-grow 6s ease infinite}
@S .story-scene .widening{animation:lesson-wide 6s ease infinite}
@S .story-scene .divide{animation:lesson-split 5s ease infinite}
@S .concept-figure{order:-1;position:relative;padding:1rem;border-radius:1rem;background:radial-gradient(circle at 50% 45%,#14524d,#06201f);color:white;display:grid;gap:.8rem;grid-template-columns:1fr}
@S .concept-part{border:2px solid transparent;border-radius:.8rem;padding:.7rem;display:flex;align-items:center;gap:.7rem;min-width:0}
@S .concept-part b{font-size:1rem;line-height:1.7}
@S .concept-part .story-cell{font-size:.3rem}
@S .concept-part .story-group .story-cell{font-size:inherit}
@S .concept-part .story-plant{font-size:.35rem}
@S .concept-part .split-cell{font-size:.45rem}
@S .concept-part .story-group{font-size:.32rem}
@S .lab .mini{display:flex;align-items:center;justify-content:center;gap:2em}
@S .mini .story-cell,@S .mini .story-plant,@S .mini .split-cell,@S .mini .story-group{position:relative;flex:none}
@S .mini .story-label{position:relative;max-width:13em}
@S .mini .growing,@S .mini .widening,@S .mini .divide{animation:none}
@S .pt[open] .mini .growing{animation:lesson-grow 6s ease infinite}
@S .pt[open] .mini .widening{animation:lesson-wide 6s ease infinite}
@S .pt[open] .mini .divide{animation:lesson-split 5s ease infinite}
@S .pt[open] .mini .story-cell{animation:ph-pulse 3s ease infinite}
@S .pt[open] .mini .story-group{animation:lesson-wide 6s ease infinite}
@S .concept-state{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:1rem;padding:1rem;box-sizing:border-box;opacity:0;transition:opacity .5s;direction:rtl}
@S .concept-state.v1{opacity:1}
@S .concept-state .story-cell{font-size:.45rem}
@S .concept-state .story-group{font-size:.28rem}
@S .concept-state .story-group .story-cell{font-size:inherit}
@S .concept-state .story-plant{font-size:.6rem}
@S .concept-state .split-cell{font-size:.65rem}
@S .concept-state b{color:#fde7b0;font-size:1rem;max-width:8rem;line-height:1.8}
@S .s2[open] ~ .fig3 .v1{opacity:0}
@S .s2[open] ~ .fig3 .v2{opacity:1}
@S .s3[open] ~ .fig3 .v1,@S .s3[open] ~ .fig3 .v2{opacity:0}
@S .s3[open] ~ .fig3 .v3{opacity:1}
@media (prefers-reduced-motion:reduce){@S .story-scene{display:none}@S .story-scene.scene1{display:flex;opacity:1}@S .story-scene *{animation:none!important}}
'''.replace('@S',S).replace('@@CELL@@',ns['sp_cell_u'])
for k in range(1,6):extra+='\n%s .p1-%d[open] ~ .concept-figure .part%d{border-color:#fde047;background:rgba(253,224,71,.12)}'%(S,k,k)
for k,(a,b,c,d) in enumerate(ns['CAPS'],1):
 extra+='\n'+ns['win']('story%d'%k,a,b,c,d,'transform:translateY(1em);','transform:none;')+'\n%s .story-scene.scene%d{animation:story%d 50s ease infinite}'%(S,k,k)
css+='\n'+extra

def cell():return '<div class="story-cell"></div>'
def group():return '<div class="story-group">'+cell()*6+'</div>'
def pc():return '<div class="split-cell"></div>'
def plant(where='',anim=''):
 rings=''.join('<i class="growth-ring '+x+'"></i>' for x in where.split())
 return '<div class="story-plant '+anim+'"><i class="stem"></i><i class="leaf"></i><i class="leaf left"></i><i class="root"></i>'+rings+'</div>'
def art(nodes,label=''):return '<div class="story-art">'+nodes+'</div>'+('<div class="story-label">'+label+'</div>' if label else '')
def para(i,t):return {'id':i,'type':'paragraph','content':[{'text':t}]}
def call(i,k,t):return {'id':i,'type':'custom.callout','props':{'kind':k,'text':t}}
def game(i,t,p):return {'id':i,'type':'custom.'+t,'props':p}
def quiz(i,q,opts,a,ex):return game(i,'quiz',dict(question=q,options=opts,answerIndex=a,explanation=ex))
def match(i,title,pairs):return game(i,'matching',dict(title=title,pairs=[dict(left=a,right=b)for a,b in pairs]))

def content(tissue):
 texts=json.load(open(ROOT/'book-content.json'))['02' if tissue else '01']
 if not tissue:
  title='مقدمة في الأنسجة';nexttitle='الأنسجة المرستيمية';pages='ص 50'
  ps=[texts['p_intro']+' شاهد القصة أولًا، ثم جرّب بنفسك.',texts['p_single'],texts['p_many'],'التعريف في جملة: '+texts['c_definition'],texts['p_cells'],'لا تقل إن جميع خلايا النسيج متشابهة دائمًا؛ فقد تتنوع في بعض الأنسجة.',texts['p_histology'],'علم الأنسجة = العلم الذي يدرس الأنسجة.','✓ بعض الكائنات وحيدة الخلية.\n✓ تضم الكائنات عديدة الخلايا خلايا متخصصة.\n✓ يشمل النسيج الخلايا والمواد البين خلوية.\n✓ تتناسق الأنسجة داخل الأعضاء.\n✓ علم الأنسجة يدرس الأنسجة.']
  terms=[('وحيدة الخلية','يتكوّن جسمها من خلية واحدة'),('عديدة الخلايا','تضم خلايا كثيرة متخصصة'),('النسيج','خلايا ومواد بين خلوية لوظيفة معينة'),('المواد البين خلوية','المواد الموجودة بين الخلايا'),('علم الأنسجة','العلم الذي يدرس الأنسجة')]
  scenes=[('خلية واحدة',art(cell(),'كائن وحيد الخلية')),('خلايا متخصصة',art(cell()*3,'كائن عديد الخلايا')),('خلايا ومواد بينها',art(group(),'مكوّنات النسيج')),('عمل متناسق',art(group()+group(),'أنسجة ضمن الأعضاء')),('وظيفة معينة',art(group(),'خلايا تتخصص معًا')),('علم الأنسجة',art(group(),'دراسة الأنسجة'))]
  caps=['بعض الكائنات يتكوّن جسمها من خلية واحدة.','الكائنات عديدة الخلايا تضم خلايا كثيرة متخصصة.','يشمل النسيج الخلايا والمواد الموجودة بينها.','تتناسق الأنسجة مع بعضها داخل الأعضاء.','تتخصص مجموعة الخلايا والمواد البين خلوية لأداء وظيفة معينة.','يُسمّى العلم الذي يدرس الأنسجة علم الأنسجة.']
  q=[('ما الذي يدخل في تركيب النسيج؟',['الخلايا والمواد البين خلوية','الخلايا وحدها دائمًا','المواد وحدها دون خلايا','خلية واحدة فقط دائمًا'],0,'يشمل تعريف النسيج الخلايا والمواد الموجودة بينها.'),('أي مثال ورد للكائنات وحيدة الخلية؟',['الأعضاء','الأنسجة','الأميبا','مجموعة خلايا متخصصة'],2,'الأميبا من أمثلة الكائنات وحيدة الخلية.'),('أين تعمل الأنسجة الوظيفية؟',['خارج الكائن دائمًا','دون خلايا','في الكائنات وحيدة الخلية فقط','ضمن الأعضاء'],3,'تعمل الأنسجة الوظيفية ضمن أعضاء الكائن عديد الخلايا.'),('هل تكون خلايا النسيج متشابهة دائمًا؟',['نعم، دون استثناء','لا، قد تتنوع في بعض الأنسجة','لا توجد خلايا في النسيج','تكون وحيدة الخلية دائمًا'],1,'قد تتنوع خلايا النسيج في بعض الأحيان.'),('ما دور الأنسجة مع بعضها؟',['العمل في تناسق','العمل دون أي ارتباط','إزالة كل المواد بين الخلايا','تحويل كل كائن إلى خلية واحدة'],0,'تعمل الأنسجة في تناسق في بناء الكائن الحي.'),('ما اسم العلم الذي يدرس الأنسجة؟',['علم الخلية فقط','علم التكاثر','علم الأنسجة','المواد البين خلوية'],2,'هذا هو تعريف علم الأنسجة الوارد في الصفحة.')]
  tf=[('البكتيريا من أمثلة الكائنات وحيدة الخلية.',True),('النسيج لا يحتوي مواد بين خلوية.',False),('قد توجد كميات كبيرة من المواد بين الخلايا في بعض الأنسجة.',True),('علم الأنسجة يهتم بدراسة الخلايا وحيدة الخلية فقط.',False)]
  groups=[dict(name='وحيدة الخلية',items=['البكتيريا','الأميبا','اليوغلينا','بعض الطحالب']),dict(name='صفات الأنسجة',items=['خلايا متخصصة','مواد بين خلوية','وظيفة معينة'])]
  sorting=['خلايا متخصصة','أنسجة وظيفية','أعضاء تضم الأنسجة']
  pairs=[terms[:4],[('البكتيريا','مثال وحيد الخلية'),('الأميبا','كائن يتكوّن من خلية'),('الأعضاء','تضم الأنسجة الوظيفية'),('علم الأنسجة','يدرس الأنسجة')],[('خلايا عديدة متخصصة','تعمل مجتمعة في الأنسجة'),('المواد البين خلوية','بين خلايا النسيج'),('أنسجة وظيفية','ضمن أعضاء الكائن'),('علم الأنسجة','اسم علم دراسة الأنسجة')]]
  fill='النسيج مجموعة من *الخلايا* والمواد *البين خلوية* تتخصص لأداء *وظيفة* معينة.'
  drag='بعض الكائنات *وحيدة* الخلية، بينما تضم كائنات أخرى خلايا *متخصصة* تعمل في *أنسجة* داخل *الأعضاء*.'
  typeq='ما اسم العلم الذي يهتم بدراسة الأنسجة؟';answers=['علم الأنسجة','علم الانسجة'];hint='علم يختص بمجموعات الخلايا والمواد الموجودة بينها.'
  correct=['قد تتنوع خلايا النسيج','النسيج يشمل مواد بين خلوية','تتناسق الأنسجة داخل الأعضاء'];wrong=['كل خلايا النسيج متشابهة دائمًا','النسيج خال من الخلايا','الأنسجة لا تتناسق مع بعضها']
  prompt='اشرح تركيب النسيج وعلاقة الخلايا بالأنسجة والأعضاء باستخدام: الخلايا، المواد البين خلوية، الأعضاء.';sample=texts['p_many']+' '+texts['c_definition']
  lab1names=terms;lab1arts=[cell(),cell()*3,group(),group(),group()]
  funcs=[('خلايا متخصصة',texts['p_many'],cell()*3),('مواد بين خلوية',texts['p_cells'],group()),('وظيفة معينة',texts['c_definition'],group()),('علم الأنسجة',texts['p_histology'],group())]
  stages=[('خلايا متخصصة','الخلايا تعمل مجتمعةً في الأنسجة.',cell()*3),('أنسجة وظيفية','النسيج يضم الخلايا والمواد البين خلوية.',group()),('أعضاء تضم الأنسجة','تتناسق الأنسجة داخل الأعضاء.',group()+group())]
  pred=['هل يجب أن تكون خلايا النسيج متشابهة دائمًا؟','نعم، كلها متشابهة دائمًا','لا، قد تتنوع خلاياه','خلايا النسيج غير موجودة أصلًا','قد تتنوع خلايا النسيج في بعض الأنسجة.']
 else:
  title='الأنسجة المرستيمية';nexttitle='تصنيف الأنسجة النباتية';pages='ص 51 إلى 54'
  ps=[texts['p_intro']+' شاهد القصة أولًا، ثم جرّب بنفسك.',texts['p_origin'],'القمي في قمم الجذور والسيقان، والجانبي بمحاذاة محور النبات، والبيني بين الأنسجة المستديمة وفي قواعد السلاميات ونصل الورقة.','التعريف في جملة: '+texts['c_definition'],texts['p_growth']+'\n'+texts['p_apical']+'\n'+texts['p_lateral']+'\n'+texts['p_intercalary'],'لا تقل إن جميع الأنسجة المرستيمية تتحول إلى أنسجة مستديمة؛ إذ يبقى جزء مرستيمي دائم التجدد.',texts['p_development']+' '+texts['p_cambium'],'النسيج المرستيمي = نسيج تتميز خلاياه بقدرتها على الانقسام المستمر.','✓ تنشأ الأنسجة المتخصصة من الأنسجة المرستيمية.\n✓ يسهم الانقسام المستمر في النمو.\n✓ القمي لنمو قمم الجذور والسيقان.\n✓ الجانبي للنمو الثانوي والتثخّن.\n✓ البيني لاستطالة السلاميات وإعادة النمو.']
  terms=[('القمي','يوجد في قمم الجذور والسيقان'),('الجانبي','يمتد بمحاذاة محور النبات'),('البيني','بين الأنسجة المستديمة'),('الكامبيوم الوعائي','يكون الخشب واللحاء الثانويين'),('الكامبيوم الفليني','يكون نسيج الفلين')]
  scenes=[('مواضع النمو',art(plant('tip base side node'),'الأنسجة المرستيمية')),('انقسام مستمر',art(pc()+'<div class="divide">'+pc()+'</div>','خلايا جديدة')),('النمو القمي',art(plant('tip base','growing'),'قمم الجذور والسيقان')),('النمو الجانبي',art(plant('side','widening'),'زيادة الثخن')),('النمو البيني',art(plant('node','growing'),'استطالة السلاميات')),('تجدد وتخصص',art(pc()+pc()+pc(),'يبقى جزء دائم التجدد'))]
  caps=['توجد الأنسجة المرستيمية في مواضع مختلفة من جسم النبات.','تتميز الخلايا المرستيمية بقدرتها على الانقسام المستمر.','يسهم النسيج القمي في نمو قمم الجذور والسيقان.','يسهم النسيج الجانبي في النمو الثانوي وزيادة الثخن.','يسهم النسيج البيني في استطالة السلاميات وإعادة النمو.','تتحول خلايا تدريجيًا إلى أنسجة مستديمة ويبقى جزء مرستيمي دائم التجدد.']
  q=[('بماذا تتميز خلايا النسيج المرستيمي؟',['عدم الانقسام','انعدام النمو','الانقسام المستمر','وجودها في الأوراق فقط'],2,'تتميز الخلايا بقدرتها على الانقسام المستمر.'),('كم نوعًا رئيسًا ذُكر للأنسجة المرستيمية؟',['ثلاثة','نوع واحد','خمسة','سبعة'],0,'الأنواع هي القمي والجانبي والبيني.'),('أين يوجد النسيج المرستيمي القمي؟',['بين الأنسجة المستديمة فقط','على جوانب النبات فقط','في الفلين فقط','في قمم الجذور والسيقان'],3,'يرتبط بالنمو عند القمم النامية.'),('أي نوع يسهم في النمو الثانوي والتثخّن؟',['البيني','الجانبي','القمي فقط','كل نسيج مستديم دون انقسام'],1,'النسيج الجانبي مسؤول عن النمو الثانوي والتثخن.'),('ما الذي يكوّنه الكامبيوم الوعائي؟',['الفلين فقط','البشرة فقط','الخشب واللحاء الثانويين','القمم النامية فقط'],2,'ينتج الكامبيوم الوعائي الخشب واللحاء الثانويين.'),('أين يقع النسيج البيني؟',['بين الأنسجة المستديمة وبعيدًا عن القمم','في الفلين فقط','في اللب فقط','في جميع القمم فقط'],0,'من أمثلته مواضع السلاميات في كثير من ذوات الفلقة الواحدة.')]
  tf=[('النسيج القمي يوجد في قمم الجذور والسيقان.',True),('النسيج الجانبي لا يسهم في تثخّن النبات.',False),('يبقى جزء مرستيمي دائم التجدد عادةً.',True),('الكامبيوم الفليني يكوّن الخشب واللحاء الثانويين.',False)]
  groups=[dict(name='النسيج القمي',items=['قمم الجذور','قمم السيقان','نمو القمم']),dict(name='النسيج الجانبي',items=['النمو الثانوي','زيادة الثخن','الكامبيوم الوعائي','الكامبيوم الفليني'])]
  sorting=['خلايا مرستيمية تنقسم','تحول تدريجي لخلايا إلى أنسجة مستديمة','بقاء جزء مرستيمي دائم التجدد']
  pairs=[terms[:4],[('القمي','نمو القمم'),('الجانبي','زيادة الثخن'),('البيني','استطالة السلاميات'),('الكامبيوم الفليني','تكوين الفلين')],[('الكامبيوم الوعائي','خشب ولحاء ثانويان'),('الكامبيوم الفليني','نسيج الفلين'),('خلايا مرستيمية','انقسام مستمر'),('السلاميات','موضع للنسيج البيني')]]
  fill='النسيج *المرستيمي* يتميز بالانقسام *المستمر* ويسهم في *النمو*.'
  drag='توجد الأنسجة *القمية* في القمم، و*الجانبية* على الجوانب، و*البينية* بين الأنسجة *المستديمة*.'
  typeq='ما اسم النسيج الذي يتميز بانقسام خلاياه المستمر؟';answers=['النسيج المرستيمي','نسيج مرستيمي','المرستيمي','النسيج الإنشائي'];hint='نسيج ينشأ منه ما يبني أعضاء النبات.'
  correct=['القمي ينمي القمم','الجانبي يزيد الثخن','يبقى جزء مرستيمي متجدد'];wrong=['القمي لا يوجد في الجذور','الجانبي لا يسهم في النمو الثانوي','كل النسيج المرستيمي يتحول دون بقاء جزء منه']
  prompt='قارن مواقع ووظائف الأنسجة القمية والجانبية والبينية، ثم وضح بقاء جزء مرستيمي دائم التجدد.';sample=texts['p_summary']+' '+texts['p_development']
  lab1names=terms;lab1arts=[plant('tip base'),plant('side'),plant('node'),pc()*2,pc()]
  funcs=[('نمو القمم',texts['p_apical'],plant('tip base','growing')),('زيادة الثخن',texts['p_lateral'],plant('side','widening')),('استطالة السلاميات',texts['p_intercalary'],plant('node','growing')),('تجدد الخلايا',texts['p_development'],pc()+'<div class="divide">'+pc()+'</div>')]
  stages=[('خلايا مرستيمية','تتميز بالانقسام المستمر.',pc()*2),('تكون أنسجة مستديمة','يتحول جزء تدريجيًا إلى أنسجة مستديمة.',pc()*4),('جزء متجدد باقٍ','لا يتحول النسيج كله عادةً؛ يبقى جزء مرستيمي.',pc()+'<div class="divide">'+pc()+'</div>')]
  pred=['هل يتحول النسيج المرستيمي كله عادةً إلى نسيج مستديم؟','نعم، لا يبقى منه شيء','لا، يبقى جزء دائم التجدد','لا يحدث أي تحول مطلقًا','يبقى جزء مرستيمي دائم التجدد بعد التحول التدريجي.']
 ids=['p_intro','p_what','p_where','c_def','p_func','c_trap','p_meta','c_auto','p_sum']
 B=[call(i,'info' if i=='c_def' else 'warning' if i=='c_trap' else 'tip',t)if i.startswith('c_')else para(i,t)for i,t in zip(ids,ps)]
 B += [game('g_fill','fillBlanks',dict(title='أكمل التعريف',text=fill,caseSensitive=False)),game('g_cat','categorize',dict(title='صنّف العبارات',groups=groups)),game('g_sort','sortOrder',dict(title='رتّب مستويات التنظيم' if not tissue else 'رتّب وصف التمايز والتجدد',instruction='رتّب من البداية إلى النهاية',items=sorting)),game('g_drag','dragWords',dict(title='أكمل الجملة',text=drag,extraWords=['الفلين','وحيدة']if tissue else ['عديدة','المواد'])),game('g_flash','flashcards',dict(title='مصطلحات الدرس',cards=[dict(front=a,back=b)for a,b in terms]))]
 B += [quiz('q%d'%(k+1),*x)for k,x in enumerate(q)]
 B += [game('tf%d'%(k+1),'trueFalse',dict(question=a,answer=b))for k,(a,b)in enumerate(tf)]
 B += [match('m%d'%(k+1),t,p)for k,(t,p)in enumerate(zip(['طابق المصطلح','طابق الوظيفة','طابق العلاقة'],pairs))]
 B += [game('g_type','typeAnswer',dict(question=typeq,answers=answers,hint=hint,caseSensitive=False)),game('g_balloon','balloonPop',dict(title='فرقع العبارات الصحيحة',prompt='اختر الصحيح فقط',seconds=25,correct=correct,wrong=wrong)),game('g_speed','speedQuiz',dict(title='مراجعة سريعة',seconds=45,lives=3,questions=[dict(q=x[0],options=[x[1][x[2]]]+[v for k,v in enumerate(x[1])if k!=x[2]])for x in q[:5]])),game('g_write','writing',dict(prompt=prompt,hint='ابدأ بالتعريف ثم اربط بين المصطلحات الواردة في الدرس.',sample=sample))]
 return dict(title=title,nexttitle=nexttitle,pages=pages,B=B,scenes=scenes,caps=caps,lab1=lab1names,lab1arts=lab1arts,funcs=funcs,stages=stages,pred=pred,tissue=tissue)

def build(c):
 slot=ns['slot'];sec=ns['sec'];title=c['title']
 chips=['الأجزاء','الخلايا','التنظيم','الوظيفة','التخصص','الدراسة']if not c['tissue']else ['المواضع','الانقسام','القمي','الجانبي','البيني','التجدد']
 scenes='<div class="bs" role="img" aria-label="قصة متحركة تشرح '+title+'">'+''.join('<div class="story-scene scene%d"><h2>%s</h2>%s</div>'%(k,t,a)for k,(t,a)in enumerate(c['scenes'],1))+'</div>'
 cine='<section class="bc"><div class="bc-top"><span class="bc-rec"></span><b>فيديو تفاعلي: قصة '+title+'</b><span class="bc-dur">50 ثانية</span></div><details class="bc-pause"><summary aria-label="إيقاف أو تشغيل الفيديو"></summary></details>'+scenes+'<div class="bc-subs">'+''.join('<p class="c%d">%s</p>'%(k,t)for k,t in enumerate(c['caps'],1))+'</div><div class="bc-bar"><div class="bc-prog"><i></i></div></div><div class="bc-chips">'+''.join('<span>'+x+'</span>'for x in chips)+'</div><ol class="bc-script">'+''.join('<li>'+x+'</li>'for x in c['caps'])+'</ol></section>'
 lab1='<div class="lab"><p class="lab-head"><i></i>اكتشف المصطلحات ومواقعها</p>'
 for k,(t,n)in enumerate(c['lab1'],1):lab1+='<details class="pt p1-%d"%s><summary>%s</summary><div class="note">%s</div></details>'%(k,' open'if k==1 else '',t,n)
 lab1+='<div class="concept-figure" role="img" aria-label="لوحة استكشاف مفاهيم الدرس">'+''.join('<div class="concept-part part%d">%s<b>%s</b></div>'%(k,a,t[0])for k,(a,t)in enumerate(zip(c['lab1arts'],c['lab1']),1))+'</div><p class="lab-hint">اضغط على المصطلح ليضيء موضعه. الرسوم تخطيطية وليست مقياسًا لأحجام الخلايا.</p></div>'
 lab2='<div class="lab"><p class="lab-head"><i></i>استكشف الأفكار الأساسية</p>'+''.join('<details class="pt"><summary>'+t+'</summary><div class="note">'+n+'</div><div class="mini" role="img" aria-label="'+t+'">'+a+'</div></details>'for t,n,a in c['funcs'])+'<p class="lab-hint">افتح كل بطاقة لتشاهد الرسم. تبدأ الحركة عند فتح البطاقة.</p></div>'
 lab3='<div class="lab"><p class="lab-head"><i></i>استكشف مستويات التنظيم</p>'
 for k,(t,n,a)in enumerate(c['stages'],1):lab3+='<details class="pt s%d"%s><summary>%d) %s</summary><div class="note">%s</div></details>'%(k,' open'if k==1 else '',k,t,n)
 lab3+='<div class="fig3" role="img" aria-label="مراحل التنظيم والتجدد">'+''.join('<div class="concept-state v%d">%s<b>%s</b></div>'%(k,a,t)for k,(t,n,a)in enumerate(c['stages'],1))+'</div><p class="lab-hint">افتح المرحلة الثانية ثم الثالثة وراقب تغير الرسم؛ المرحلة الأخيرة المفتوحة لها الأولوية.</p></div>'
 pr='<div class="lab"><p class="lab-head"><i></i>توقّع أولًا ثم اكتشف</p><p class="lab-q">'+c['pred'][0]+'</p>'
 for k,choice in enumerate(c['pred'][1:4]):pr+='<details class="ph-det '+('ok'if k==1 else 'no')+'"><summary>'+choice+'</summary><div class="bd">'+('إجابة صحيحة! 'if k==1 else 'ليس هذا ما يحدث. ')+c['pred'][4]+'</div></details>'
 pr+='</div>'
 h='<div class="ph-lesson ph-ar"><header class="ph-hero"><div class="ph-badge">الفصل الثاني &middot; الأنسجة</div><h1 class="ph-title">'+title+'</h1><p class="ph-sub">من الخلايا إلى الأنسجة ووظائفها</p><div class="ho" aria-hidden="true"><div class="hc"></div><div class="hn"></div><div class="hl hl1"></div><div class="hl hl2"></div><div class="hl hl3"></div></div><div class="ph-meta"><span>30 دقيقة</span><span>'+c['pages']+'</span><span>3 تجارب و22 نشاطًا</span></div></header><section class="ph-objectives"><h2 class="ph-eyebrow">بنهاية هذا الدرس ستكون قادرًا على أن</h2><ul class="ph-obj"><li>تعرّف المصطلحات الأساسية في الدرس.</li><li>تربط المكونات أو المواقع بالوظائف.</li><li>تشرح العلاقة بين الخلايا والأنسجة.</li></ul></section>'+slot('p_intro')+cine
 TB='<span class="ph-tag book">من الكتاب</span>'
 h+=sec(1,'التعريف والمكونات أو المواقع',TB,slot('p_what')+slot('p_where')+slot('c_def')+lab1+slot('g_fill'))
 h+=sec(2,'المفاهيم والوظائف',TB,slot('p_func')+lab2+slot('c_trap')+slot('g_cat'))
 h+=sec(3,'التنظيم والتخصص',TB,slot('p_meta')+pr+lab3+slot('c_auto')+slot('g_sort')+slot('g_drag'))
 if c['tissue']:
  prev=json.load(open(ROOT/'figure-layout.json'))
  start=prev['layout']['html'].index('<section class="tissue-art">');end=prev['layout']['html'].index('</section>',start)+10
  h+=prev['layout']['html'][start:end]
  localcss=prev['layout']['css'][prev['layout']['css'].index('\n.lesson-custom-scope .tissue-art'):]
 else:localcss=''
 h+=sec(4,'الخلاصة','',slot('p_sum')+slot('g_flash'))+'<section class="ph-practice"><b>اختبر نفسك</b><span>الأسئلة تأتي هنا في النهاية، بعد أن شاهدت وجرّبت</span></section>'+''.join(slot(b['id'])for b in c['B'][14:])+'<footer class="ph-closing"><b>أحسنت! أنهيت درس '+title+'</b><span>الدرس التالي: '+c['nexttitle']+'</span></footer></div>'
 return {'version':1,'blocks':c['B'],'layout':{'html':h,'css':css+'\n'+localcss}}
for tissue in ([sys.argv[1]=='02'] if len(sys.argv)>1 else [False,True]):
 c=content(tissue);j=build(c);id='lesson-g12-bio-1-2-0'+('2'if tissue else '1');(OUT/(id+'.json')).write_text(json.dumps(j,ensure_ascii=False,indent=2));print(id,len(j['blocks']),len(j['layout']['css']))

