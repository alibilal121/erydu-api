import pathlib,json,sys
ROOT=pathlib.Path(__file__).resolve().parent
base=(ROOT/'base-template.py').read_text()
n={'__file__':str(ROOT/'base-template.py'),'sys':sys};exec(base[:base.index('def content(tissue):')]+base[base.index('def build(c):'):base.index('for tissue in ([sys.argv')],n)
src=json.load(open(ROOT/'source-arabic.json'));OUT=pathlib.Path(sys.argv[2]) if len(sys.argv)>2 else ROOT/'generated';OUT.mkdir(parents=True,exist_ok=True)
para,call,game,quiz,match,art,plant,pc=[n[x] for x in ['para','call','game','quiz','match','art','plant','pc']]
S='.lesson-custom-scope'
ARTCSS='''
@S .ground-panel{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:1em;width:24em;height:16em;position:relative}
@S .ground-cell{width:6em;height:6em;border:.25em solid #166534;border-radius:35%;background:linear-gradient(135deg,#ecfccb,#bef264);position:relative;box-sizing:border-box;flex:none}
@S .ground-cell .vacuole{position:absolute;inset:1em;background:#dbeafe;border:.15em solid #2563eb;border-radius:30%}
@S .ground-cell .nucleus{position:absolute;left:.4em;top:.6em;width:.7em;height:.7em;background:#6a55c7;border-radius:50%}
@S .ground-cell.col{border-radius:.5em;width:5em;height:8em;background:#ecfccb}
@S .ground-cell.col .corner{position:absolute;width:1.3em;height:1.3em;background:#166534;border-radius:25%}
@S .ground-cell.col .c1{top:-.2em;left:-.2em}@S .ground-cell.col .c2{top:-.2em;right:-.2em}@S .ground-cell.col .c3{bottom:-.2em;left:-.2em}@S .ground-cell.col .c4{bottom:-.2em;right:-.2em}
@S .ground-cell.scl{border:1.5em solid #b45309;background:#fff7ed;border-radius:25%}
@S .ground-cell.fibre{width:2em;height:12em;border:.6em solid #b45309;background:#fff7ed;border-radius:100%}
@S .ground-cell.stone{width:7em;height:6em;border:1.4em solid #b45309;background:#fff7ed;border-radius:35%}
@S .concept-part .ground-panel{font-size:.3rem}
@S .concept-state .ground-panel{font-size:.45rem}
@S .pt[open] .mini .ground-panel{animation:ph-pulse 3s ease infinite}
@S .classification-row{background:var(--card);border:1px solid var(--line);border-radius:1rem;padding:1rem;margin:.7rem 0;line-height:2}
@S .classification-row h2{font-size:1.15rem;margin:0 0 .3rem}
@S .book-figures{padding:1rem;background:var(--card);border:1px solid var(--line);border-radius:1rem;margin:1rem 0}
@S .book-figures .ground-panel{font-size:.65rem;margin:1rem auto;max-width:100%}
@S .book-figures p{font-size:1.04rem;line-height:2}
'''.replace('@S',S)
def gc(kind='par'):
 inside='<i class="vacuole"></i><i class="nucleus"></i>' if kind=='par' else ''.join('<i class="corner c%d"></i>'%k for k in range(1,5))+'<i class="nucleus"></i>' if kind=='col' else ''
 return '<div class="ground-cell '+kind+'">'+inside+'</div>'
def panel(kind='par',count=4):return '<div class="ground-panel">'+gc(kind)*count+'</div>'
def rowtext(row):return row[0]+'\nالموقع: '+row[1]+'\nالوظيفة: '+row[2]
def content(code):
 t=src[code];ground=code=='04';r=src['03']['rows'];title=t['title'];nexttitle='نسيج البشرة' if ground else 'النسيج الأساس'
 if not ground:
  ps=[t['intro'],rowtext(r[0]),rowtext(r[1]),r[2][0]+'\nالموقع: '+r[2][1],r[2][2],rowtext(r[3]),t['caption'],'النسيج الوعائي يشمل نسيجي الخشب واللحاء.', '\n\n'.join(rowtext(x)for x in r)]
  terms=[('النسيج المرستيمي','انقسام الخلايا والنمو'),('النسيج الأساس','كتل نسيجية داخلية'),('نسيج البشرة','الطبقة الخارجية'),('النسيج الوعائي','الخشب واللحاء'),('الخشب واللحاء','نسيجان ضمن النسيج الوعائي')]
  scenes=[('أربعة أنواع رئيسة',art(plant('tip base side node'),'الأنسجة النباتية')),('النسيج المرستيمي',art(pc()+'<div class="divide">'+pc()+'</div>','انقسام الخلايا والنمو')),('النسيج الأساس',art(panel(),'كتل نسيجية داخلية')),('نسيج البشرة',art(plant(),'الطبقة الخارجية')),('النسيج الوعائي',art(plant('side'),'الخشب واللحاء')),('موقع ووظيفة',art(plant('tip base side'),'تصنيف الأنسجة النباتية'))]
  caps=['تقسم الأنسجة المكونة لجسم النبات إلى أربعة أنواع رئيسة.','النسيج المرستيمي يوجد في أجزاء النبات ذات النشاط الانقسامي الخلوي العالي.','النسيج الأساس يشكل كتلًا نسيجية داخلية في الجذور والسيقان والأوراق.','يوجد نسيج البشرة في الطبقة الخارجية لأجزاء النبات المختلفة.','يشمل النسيج الوعائي نسيجي الخشب واللحاء.','يبيّن الجدول موقع كل نوع من الأنسجة النباتية ووظيفته.']
  q=[('ص 52: تقسم الأنسجة المكونة لجسم النبات إلى كم نوع رئيس؟',['ثلاثة','خمسة','أربعة','نوعين'],2,'تقسم إلى أربعة أنواع رئيسة من الأنسجة.'),('ص 52: يشمل النسيج الوعائي أي نسيجين؟',['الخشب واللحاء','القشرة واللب','البشرة والمرستيمي','اللب والأشعة اللبية'],0,'يشمل نسيجي الخشب واللحاء.'),('ص 52: أي نسيج يوجد في الطبقة الخارجية لأجزاء النبات؟',['النسيج الأساس','النسيج الوعائي','النسيج المرستيمي','نسيج البشرة'],3,'يوجد نسيج البشرة في الطبقة الخارجية لأجزاء النبات المختلفة.'),('ص 52: أي وظيفة تخص النسيج المرستيمي؟',['نقل الماء فقط','انقسام الخلايا والنمو','تكوين طبقة البشرة','الخزن فقط'],1,'الوظيفة الواردة للنسيج المرستيمي هي انقسام الخلايا والنمو.'),('ص 52: أي نسيج يشكل كتلًا نسيجية داخلية؟',['نسيج البشرة','النسيج الوعائي','النسيج الأساس','النسيج المرستيمي'],2,'يشكل النسيج الأساس كتلًا نسيجية داخلية في الجذور والسيقان والأوراق.'),('ص 52: نقل الماء والمواد الغذائية المذابة إضافة إلى الخزن والإسناد وظيفة أي نسيج؟',['النسيج الوعائي','نسيج البشرة','النسيج المرستيمي','النسيج الأساس'],0,'هذه الوظائف واردة لنسيجي الخشب واللحاء ضمن النسيج الوعائي.')]
  tf=[('ص 52: النسيج المرستيمي يوجد في أجزاء النبات ذات النشاط الانقسامي الخلوي العالي.',True),('ص 52: يوجد نسيج البشرة في الطبقات الداخلية فقط.',False),('ص 52: النسيج الوعائي يشمل نسيجي الخشب واللحاء.',True),('ص 52: النسيج الأساس لا يشكل كتلًا نسيجية داخلية.',False)]
  groups=[dict(name='النسيج المرستيمي',items=['انقسام الخلايا','النمو']),dict(name='نسيج البشرة',items=['حماية النبات','السيطرة على تبادل الغازات','امتصاص الماء'])]
  sorting=['النسيج المرستيمي','النسيج الأساس','نسيج البشرة','النسيج الوعائي'];sorttitle='رتّب كما ورد في جدول ص 52'
  pairs=[[('النسيج المرستيمي','انقسام الخلايا والنمو'),('النسيج الأساس','كتل نسيجية داخلية'),('نسيج البشرة','حماية النبات'),('النسيج الوعائي','نقل الماء والمواد الغذائية')],[('المرستيمي','أجزاء ذات نشاط انقسامي عالٍ'),('الأساس','القشرة واللب والأشعة اللبية'),('البشرة','الطبقة الخارجية'),('الوعائي','أجزاء تحوي الخشب واللحاء')],[('النمو','النسيج المرستيمي'),('الكتل الداخلية','النسيج الأساس'),('تبادل الغازات','نسيج البشرة'),('الخزن والإسناد','النسيج الوعائي')]]
  fill='تقسم الأنسجة المكونة لجسم *النبات* إلى *أربعة* أنواع *رئيسة* من الأنسجة.'
  drag='النسيج *الوعائي* يشمل نسيجي *الخشب* و*اللحاء*، ويسهم في نقل *الماء*.';extra=['البشرة','المرستيمي']
  typeq='ص 52: ما اسم النسيج الذي يشمل الخشب واللحاء؟';answers=['النسيج الوعائي','نسيج وعائي','الوعائي'];hint='ارجع إلى النوع الرابع في جدول الصفحة.'
  correct=['النسيج المرستيمي يسهم في النمو','البشرة طبقة خارجية','الوعائي يشمل الخشب واللحاء'];wrong=['المرستيمي لا يسهم في النمو','البشرة لا توجد خارجياً','الوعائي لا يشمل الخشب واللحاء']
  prompt='ص 52: اكتب الأنواع الأربعة للأنسجة النباتية، ثم بيّن موقع كل نوع ووظيفته كما ورد في الجدول.';sample='\n\n'.join(rowtext(x)for x in r)
  lab1=terms;arts=[pc()*2,panel(),plant(),plant('side'),plant('side')]
  funcs=[(x[0],x[2],a)for x,a in zip(r,[pc()+'<div class="divide">'+pc()+'</div>',panel(),plant(),plant('side')])]
  stages=[('النسيج المرستيمي',r[0][1],pc()*2),('النسيج الأساس',r[1][1],panel()),('نسيج البشرة',r[2][1],plant())]
  pred=['ص 52: أي نوع يوجد في الطبقة الخارجية لأجزاء النبات؟','النسيج الأساس','نسيج البشرة','النسيج الوعائي','يوجد نسيج البشرة في الطبقة الخارجية لأجزاء النبات المختلفة.']
 else:
  ps=[t['intro']+'\n'+t['transition'], '1. النسيج البرنكيمي\n'+t['parenchyma'], '2. النسيج الكولنكيمي\n'+t['collenchyma'], '3. النسيج السكلرنكيمي\n'+t['sclerenchyma'],t['subtypes']+'\n'+t['fibres']+'\n'+t['sclereids'],t['table58'], t['fibres']+'\n'+t['sclereids'], 'تتلخص وظيفة النسيج السكلرنكيمي الأساسية بالدعم والتقوية.',t['table58']]
  terms=[('النسيج البرنكيمي','خلاياه حية رقيقة الجدران'),('النسيج الكولنكيمي','خلاياه حية وجدرانها متغلظة بشكل غير منتظم'),('النسيج السكلرنكيمي','خلاياه ميتة ذات جدران مغلظة'),('الألياف','طويلة ومدببة النهايات'),('الخلايا الصخرية','خلايا قصيرة في بعض الثمار')]
  scenes=[('النسيج الأساس',art(panel(),'كتل نسيجية داخلية')),('النسيج البرنكيمي',art(panel(),'خلايا حية رقيقة الجدران')),('النسيج الكولنكيمي',art(panel('col',3),'تغلظ غير منتظم')),('النسيج السكلرنكيمي',art(panel('scl',4),'خلايا ميتة مغلظة الجدران')),('الألياف',art(panel('fibre',5),'طويلة ومدببة النهايات')),('الخلايا الصخرية',art(panel('stone',3),'خلايا قصيرة'))]
  caps=['يشكل النسيج الأساس كتلًا نسيجية داخلية في الجذور والسيقان والأوراق.','تكون الخلايا البرنكيمية حية رقيقة الجدران وفي كل منها فجوة عصارية كبيرة.','تكون الخلايا الكولنكيمية حية متطاولة وجدرانها متغلظة بشكل غير منتظم.','تكون الخلايا السكلرنكيمية ميتة ذات جدران مغلظة لاحتوائها على الخشبين أو اللكنين.','تكون الألياف طويلة ومدببة النهايات وتوجد منفردة أو بشكل حزم.','تكون الخلايا الصخرية قصيرة وتوجد في بعض الثمار مثل الكمثرى.']
  q=[('ص 55: ما صفة جدران الخلايا البرنكيمية؟',['متغلظة بشكل غير منتظم','ميتة جميعها','رقيقة الجدران','طويلة ومدببة النهايات'],2,'تكون خلاياه حية رقيقة الجدران.'),('ص 56: كم نوعًا من الخلايا السكلرنكيمية يذكر الكتاب؟',['نوعان','ثلاثة','أربعة','نوع واحد'],0,'النوعان هما الألياف والخلايا الصخرية أو الحجرية.'),('ص 55: بماذا يتمثل النسيج الأساس في الجذور والسيقان والأوراق؟',['الألياف وحدها','البشرة وحدها','الخشب واللحاء فقط','القشرة واللب والأشعة اللبية'],3,'يمثل بالقشرة واللب والأشعة اللبية.'),('ص 55: ما الذي يساعد النسيج الكولنكيمي على الدعم والتقوية؟',['رقة جميع الجدران','تغلظ الجدران وطريقة توزيع الخلايا','موت جميع خلاياه','انعدام الجدران'],1,'يساعدها في ذلك تغلظ جدران خلاياها وطريقة توزيعها في النبات.'),('ص 56: ما وظيفة النسيج السكلرنكيمي الأساسية؟',['امتصاص الماء وحده','الانقسام المستمر','الدعم والتقوية','التهوية وحدها'],2,'تتلخص وظيفته الأساسية بالدعم والتقوية.'),('ص 55: ما اسم الخلايا البرنكيمية عندما تحوي بلاستيدات خضر؟',['الخلايا الكلورنكيمية','الخلايا الصخرية','الألياف','الخلايا السكلرنكيمية'],0,'في هذه الحالة تعرف الخلايا البرنكيمية بالخلايا الكلورنكيمية.')]
  tf=[('ص 55: الخلايا البرنكيمية حية رقيقة الجدران.',True),('ص 55: جدران الخلايا الكولنكيمية متغلظة بشكل منتظم.',False),('ص 56: الألياف طويلة ومدببة النهايات.',True),('ص 56: الخلايا السكلرنكيمية حية عند اكتمالها كما يصفها الكتاب.',False)]
  groups=[dict(name='خلايا حية',items=['خلايا برنكيمية','خلايا كولنكيمية']),dict(name='خلايا سكلرنكيمية',items=['الألياف','الخلايا الصخرية'])]
  sorting=['النسيج البرنكيمي','النسيج الكولنكيمي','النسيج السكلرنكيمي','الألياف','الخلايا الصخرية'];sorttitle='رتّب ورود العناوين في ص 55–56'
  pairs=[[('البرنكيمي','جدران رقيقة'),('الكولنكيمي','تغلظ غير منتظم'),('السكلرنكيمي','خلايا ميتة مغلظة الجدران'),('الكلورنكيمي','خلايا برنكيمية ببلاستيدات خضر')],[('الألياف','طويلة ومدببة النهايات'),('الخلايا الصخرية','خلايا قصيرة'),('البرنكيمي','التهوية وخزن الغذاء وتوصيله'),('الكولنكيمي','الدعم والتقوية')],[('الخلايا البرنكيمية','فجوة عصارية كبيرة'),('الخلايا الكولنكيمية','حية متطاولة'),('الخلايا السكلرنكيمية','جدران تحوي الخشبين'),('الخلايا الصخرية','توجد في الكمثرى')]]
  fill='تكون الخلايا البرنكيمية *حية* رقيقة *الجدران*، وفي كل منها فجوة عصارية *كبيرة*.'
  drag='تكون خلايا النسيج *السكلرنكيمي* *ميتة* ذات جدران *مغلظة*، وتتلخص وظيفته بالدعم و*التقوية*.';extra=['البرنكيمي','حية']
  typeq='ص 56: ما اسم الخلايا القصيرة التي توجد في بعض الثمار مثل الكمثرى؟';answers=['الخلايا الصخرية','الخلايا الحجرية','الصخرية','الحجرية','خلايا صخرية'];hint='راجع النوع الثاني بعد الألياف.'
  correct=['الخلايا البرنكيمية حية','الكولنكيمي يدعم النبات','الألياف طويلة ومدببة النهايات'];wrong=['الخلايا البرنكيمية ميتة','الكولنكيمي لا يدعم النبات','الألياف قصيرة غير مدببة']
  prompt='ص 55–56: قارن صفات الخلايا البرنكيمية والكولنكيمية والسكلرنكيمية ووظائفها، ثم اذكر نوعي الخلايا السكلرنكيمية.';sample=t['parenchyma']+'\n'+t['collenchyma']+'\n'+t['sclerenchyma']+'\n'+t['fibres']+'\n'+t['sclereids']
  lab1=terms;arts=[panel(),panel('col',3),panel('scl'),panel('fibre',5),panel('stone',3)]
  funcs=[('البرنكيمي','التهوية وخزن الغذاء وتوصيله.',panel()),('الكولنكيمي','الدعم والتقوية؛ تغلظ الجدران وطريقة توزيعها في النبات.',panel('col',3)),('السكلرنكيمي','الدعم والتقوية.',panel('scl')),('الألياف والخلايا الصخرية',t['fibres']+' '+t['sclereids'],panel('fibre',3))]
  stages=[('البرنكيمي','حية رقيقة الجدران.',panel()),('الكولنكيمي','حية متطاولة وتغلظ غير منتظم.',panel('col',3)),('السكلرنكيمي','ميتة ذات جدران مغلظة.',panel('scl'))]
  pred=['ص 55: أي صفة تخص جدران الخلايا الكولنكيمية؟','رقيقة دائمًا','متغلظة بشكل غير منتظم','منعدمة','تكون خلاياه حية متطاولة وجدرانها متغلظة بشكل غير منتظم.']
 ids=['p_intro','p_what','p_where','c_def','p_func','c_trap','p_meta','c_auto','p_sum'];B=[call(i,'info' if i=='c_def' else 'warning' if i=='c_trap' else 'tip',x)if i.startswith('c_')else para(i,x)for i,x in zip(ids,ps)]
 B += [game('g_fill','fillBlanks',dict(title='أكمل العبارة من الكتاب',text=fill,caseSensitive=False)),game('g_cat','categorize',dict(title='صنّف عبارات الكتاب',groups=groups)),game('g_sort','sortOrder',dict(title=sorttitle,instruction='رتّب حسب ورودها في الكتاب؛ ليست مراحل تحول بين أنواع الأنسجة.',items=sorting)),game('g_drag','dragWords',dict(title='أكمل العبارة',text=drag,extraWords=extra)),game('g_flash','flashcards',dict(title='مصطلحات الدرس',cards=[dict(front=a,back=b)for a,b in terms]))]
 B += [quiz('q%d'%(k+1),*x)for k,x in enumerate(q)]+[game('tf%d'%(k+1),'trueFalse',dict(question=a,answer=b))for k,(a,b)in enumerate(tf)]+[match('m%d'%(k+1),title,p)for k,(title,p)in enumerate(zip(['طابق المصطلح','طابق الصفة أو الموقع','طابق العلاقة'],pairs))]
 B += [game('g_type','typeAnswer',dict(question=typeq,answers=answers,hint=hint,caseSensitive=False)),game('g_balloon','balloonPop',dict(title='فرقع العبارات الصحيحة',prompt='اختر الصحيح من حقائق الكتاب',seconds=25,correct=correct,wrong=wrong)),game('g_speed','speedQuiz',dict(title='مراجعة سريعة',seconds=45,lives=3,questions=[dict(q=x[0],options=[x[1][x[2]]]+[v for k,v in enumerate(x[1])if k!=x[2]])for x in q[:5]])),game('g_write','writing',dict(prompt=prompt,hint='ارجع إلى صفات الخلايا والمواقع والوظائف المذكورة في الكتاب.',sample=sample,minLength=30,maxLength=2400,rows=6))]
 return dict(title=title,nexttitle=nexttitle,pages='ص '+t['pages'],B=B,scenes=scenes,caps=caps,lab1=lab1,lab1arts=arts,funcs=funcs,stages=stages,pred=pred,tissue=False)
for code in ([sys.argv[1]] if len(sys.argv)>1 else ['03','04']):
 c=content(code);j=n['build'](c);h=j['layout']['html']
 h=h.replace('استكشف مستويات التنظيم','قارن المواقع والصفات').replace('مراحل التنظيم والتجدد','مقارنة أنواع الأنسجة').replace('افتح المرحلة الثانية ثم الثالثة وراقب تغير الرسم؛ المرحلة الأخيرة المفتوحة لها الأولوية.','افتح النوع الثاني ثم الثالث وراقب تغير الرسم؛ النوع الأخير المفتوح له الأولوية. ليست هذه مراحل زمنية.')
 chips=['التصنيف','المرستيمي','الأساس','البشرة','الوعائي','الوظيفة']if code=='03' else ['الأساس','البرنكيمي','الكولنكيمي','السكلرنكيمي','الألياف','الصخرية']
 old='<div class="bc-chips">'+''.join('<span>'+x+'</span>'for x in ['الأجزاء','الخلايا','التنظيم','الوظيفة','التخصص','الدراسة'])+'</div>'
 h=h.replace(old,'<div class="bc-chips">'+''.join('<span>'+x+'</span>'for x in chips)+'</div>')
 if code=='04':
  figs='<section class="book-figures"><h2>رسوم الكتاب — للاطلاع</h2>'+''.join(panel(k,4 if k!='col' else 3)+'<p>'+cap+'</p>'for k,cap in zip(['par','col','scl'],src['04']['figures']))+'<p>ص 55–56. رسوم تخطيطية معاد رسمها، وليست صورًا مجهرية أو مقياسًا لأحجام الخلايا.</p></section>'
  h=h.replace('<section class="ph-practice">',figs+'<section class="ph-practice">')
 j['layout']['html']=h;j['layout']['css']+='\n'+ARTCSS
 filename='lesson-g12-bio-1-2-'+code
 (OUT/(filename+'.json')).write_text(json.dumps(j,ensure_ascii=False,indent=2))
 preview='<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+j['layout']['css']+'</style></head><body><div class="lesson-custom-scope">'+h+'</div><script type="application/json" id="lesson-data">'+json.dumps(j,ensure_ascii=False).replace('</','<\\/')+'</script><script>const j=JSON.parse(document.getElementById("lesson-data").textContent);for(const b of j.blocks){const e=document.querySelector("[data-block="+b.id+"]");const p=document.createElement("p");p.style.whiteSpace="pre-line";p.textContent=b.content?b.content.map(x=>x.text).join("\\n"):b.props.text||b.props.question||b.props.title||b.props.prompt;e.append(p)}<\/script></body></html>'
 # Preview uses platform-independent prose only; React activities are tested in the isolated student reader.
 preview=preview.replace('<\\/script>','</script>')
 (OUT/(filename+'-preview.html')).write_text(preview)
 print(filename,len(j['blocks']),len(j['layout']['css']))
