"""Fill the fixed full Biology kit with book-only facts and native CSS diagrams."""
import json, pathlib, sys, html
ROOT=pathlib.Path(__file__).resolve().parent
base=(ROOT/'base-template.py').read_text()
n={'__file__':str(ROOT/'base-template.py'),'sys':sys}
exec(base[:base.index('def content(tissue):')]+base[base.index('def build(c):'):base.index('for tissue in ([sys.argv')],n)
para,call,game,quiz,match=[n[x] for x in ['para','call','game','quiz','match']]

ARTCSS='''
@S .nk-art{position:relative;width:26em;height:17em;flex:none;direction:ltr;box-sizing:border-box}
@S .nk-label{position:absolute;bottom:0;left:0;right:0;text-align:center;direction:rtl;font-size:1.15em;line-height:1.6;color:#fde7b0}
@S .nk-vessels{position:absolute;left:3em;right:3em;top:.5em;bottom:3em;display:flex;justify-content:center;gap:2em}
@S .nk-tube{position:relative;width:5em;display:flex;flex-direction:column;border:.4em solid #b45309;background:#fef3c7;border-radius:.4em;overflow:hidden}
@S .nk-segment{position:relative;flex:1;border-bottom:.2em solid #b45309;box-sizing:border-box}
@S .nk-tube.nk-tracheid{border-radius:100% 100% 100% 100%;width:3em}
@S .nk-pit{position:absolute;width:.5em;height:.5em;border:.12em solid #b45309;border-radius:50%;background:#fffbeb;left:0;top:1em}
@S .nk-pit.p2{top:2.3em;left:auto;right:0}
@S .nk-pit.p3{top:3.4em}
@S .nk-sieve{background:#dcfce7;border-color:#166534}
@S .nk-sieve .nk-segment{border-color:#166534;background-image:radial-gradient(circle,#166534 .08em,transparent .1em);background-position:0 100%;background-size:.6em .35em;background-repeat:repeat-x}
@S .nk-companion{position:absolute;right:2em;top:1em;bottom:3.5em;width:2.5em;background:#bbf7d0;border:.25em solid #166534;border-radius:1em;display:flex;flex-direction:column;justify-content:space-around;align-items:center}
@S .nk-nucleus{display:block;width:1em;height:1em;background:#6a55c7;border-radius:50%;flex:none}
@S .nk-dot{position:absolute;left:2em;top:1em;width:.6em;height:.6em;background:#38bdf8;border-radius:50%;animation:nk-flow 4s linear infinite;animation-play-state:paused}
@S .nk-sieve .nk-dot{background:#fbbf24}
@S .story-scene .nk-dot,@S .pt[open] .nk-dot{animation-play-state:running}
@S .nk-cells{position:absolute;left:1em;right:1em;top:2em;bottom:4em;display:flex;align-items:flex-end;gap:.3em}
@S .nk-cell{position:relative;flex:1;height:6em;border:.18em solid #a85591;background:linear-gradient(135deg,#fce7f3,#f9a8d4);display:flex;align-items:center;justify-content:center;border-radius:.5em;box-sizing:border-box}
@S .nk-flat .nk-cell{height:2em}
@S .nk-cube .nk-cell{height:4em}
@S .nk-column .nk-cell{height:9em}
@S .nk-pseudo .nk-cell{height:9em}
@S .nk-pseudo .nk-cell:nth-child(2n){height:6em}
@S .nk-pseudo .nk-cell:nth-child(3n){height:4em}
@S .nk-flat .nk-nucleus{height:.55em;width:1.4em}
@S .nk-column:not(.nk-layered) .nk-nucleus{position:absolute;bottom:1em;height:1.4em;width:.8em}
@S .nk-pseudo .nk-cell:first-child .nk-nucleus{position:absolute;bottom:2em}
@S .nk-pseudo .nk-cell:nth-child(2n) .nk-nucleus{position:absolute;bottom:1em}
@S .nk-pseudo .nk-cell:nth-child(3n) .nk-nucleus{position:absolute;bottom:.5em}
@S .nk-column:not(.nk-layered) .nk-cell:before,@S .nk-pseudo .nk-cell:before{content:'';position:absolute;left:0;right:0;top:-.9em;height:.8em;background:repeating-linear-gradient(90deg,#a85591 0,#a85591 .1em,transparent .1em,transparent .4em)}
@S .nk-layered .nk-cell:nth-child(n+6){height:2.6em}
@S .nk-layered.nk-flat .nk-cell:nth-child(n+11){height:3em}
@S .nk-basement{position:absolute;left:1em;right:1em;bottom:3.5em;height:.5em;background:#fbbf24;border:.1em solid #b45309}
@S .nk-layered .nk-cells{flex-wrap:wrap;align-content:flex-end;gap:.15em}
@S .nk-layered .nk-cell{flex:0 0 18%;height:2.7em}
@S .nk-layered.nk-flat .nk-cell:nth-child(-n+5){height:1.3em}
@S .nk-layered.nk-column .nk-cell:nth-child(-n+5){height:5em}
@S .nk-transition .nk-cell:nth-child(-n+5){border-radius:55% 55% .4em .4em;height:4em}
@S .nk-loose .nk-cells{justify-content:space-around;align-items:center;flex-wrap:wrap;gap:2em}
@S .nk-loose .nk-cell{flex:none;width:3em;height:3em;border-radius:50%}
@S .nk-fibre{position:absolute;left:2em;right:2em;top:4em;height:.45em;background:#e5e7eb;border:.1em solid #6b7280;border-radius:50%;transform:rotate(20deg)}
@S .nk-fibre.f2{top:8em;transform:rotate(-25deg)}
@S .nk-fibre.f3{top:11em;transform:rotate(10deg);background:#fbbf24;border-color:#b45309}
@S .nk-dense .nk-fibre{height:1.4em;top:2em;transform:none}
@S .nk-dense .nk-fibre.f2{top:5em}
@S .nk-dense .nk-fibre.f3{top:8em}
@S .nk-dense .nk-fibre.f4{top:11em}
@S .nk-fat .nk-cell{border-radius:50%;background:#fef08a;width:4em;height:4em;flex:none}
@S .nk-fibro .nk-cells,@S .nk-macro .nk-cells,@S .nk-plasma .nk-cells,@S .nk-mast .nk-cells,@S .nk-mesench .nk-cells{align-items:center;justify-content:center}
@S .nk-fibro .nk-cell,@S .nk-macro .nk-cell,@S .nk-plasma .nk-cell,@S .nk-mast .nk-cell,@S .nk-mesench .nk-cell{flex:none;width:11em;height:8em}
@S .nk-fibro .nk-cell{border-radius:100%;width:21em;height:5em}
@S .nk-fibro .nk-nucleus,@S .nk-mesench .nk-nucleus{width:2em;height:1.3em}
@S .nk-macro .nk-cell{border-radius:30% 60% 35% 65%;box-shadow:2em .5em 0 -1em #f9a8d4,-2em -1em 0 -1em #f9a8d4}
@S .nk-macro .nk-nucleus,@S .nk-plasma .nk-nucleus,@S .nk-mast .nk-nucleus{position:absolute;left:2em;bottom:2em}
@S .nk-plasma .nk-cell,@S .nk-mast .nk-cell{border-radius:50%}
@S .nk-plasma .nk-nucleus{width:2em;height:2em;background:repeating-conic-gradient(#4c1d95 0 15deg,#c4b5fd 15deg 45deg)}
@S .nk-mast .nk-cell{background:radial-gradient(circle,#a85591 .12em,transparent .17em),#fce7f3;background-size:.7em .7em}
@S .nk-mesench .nk-cell{border-radius:25%;transform:rotate(45deg)}
@S .nk-fat .nk-cells{align-items:center;justify-content:center}
@S .nk-fat .nk-cell .nk-nucleus{position:absolute;left:.1em;bottom:1em;width:.35em;height:1.2em}
@S .nk-reticular .nk-cells,@S .nk-mucoid .nk-cells{flex-wrap:wrap;align-items:center;justify-content:space-around;gap:2em}
@S .nk-reticular .nk-cell,@S .nk-mucoid .nk-cell{flex:none;width:3em;height:3em;border-radius:25%;transform:rotate(45deg)}
@S .nk-reticular{background-image:repeating-linear-gradient(35deg,transparent 0,transparent 2em,#a85591 2.1em,transparent 2.2em),repeating-linear-gradient(-35deg,transparent 0,transparent 2em,#a85591 2.1em,transparent 2.2em);border-radius:1em}
@S .nk-mucoid{background:radial-gradient(ellipse,#fef3c7 0,#fef3c7 40%,transparent 75%)}
@S .nk-mesench .nk-cell:before,@S .nk-reticular .nk-cell:before,@S .nk-mucoid .nk-cell:before{content:'';position:absolute;width:150%;height:.3em;background:#a85591;left:-25%;top:50%}
@S .nk-mesench .nk-cell:after,@S .nk-reticular .nk-cell:after,@S .nk-mucoid .nk-cell:after{content:'';position:absolute;height:150%;width:.3em;background:#a85591;top:-25%;left:50%}
@S .nk-blood .nk-cell{border-radius:50%;background:radial-gradient(circle,#fecaca 25%,#dc2626 70%);border-color:#b91c1c;flex:none;width:3em;height:3em}
@S .nk-blood .nk-cell .nk-nucleus{display:none}
@S .nk-blood .nk-cell:nth-child(3n){width:4em;height:4em;background:#e9d5ff;border-color:#7e22ce}
@S .nk-blood .nk-cell:nth-child(3n) .nk-nucleus{display:block}
@S .nk-blood .nk-cell:last-child{width:1em;height:1em;background:#6a55c7;border-color:#6a55c7}
@S .nk-muscle .nk-cells{flex-direction:column;align-items:stretch;justify-content:center}
@S .nk-muscle .nk-cell{flex:none;height:3em;border-radius:2em;background:#fdba74;border-color:#c2410c}
@S .nk-striped .nk-cell{background:repeating-linear-gradient(90deg,#fdba74 0,#fdba74 1em,#c2410c 1.1em,#fdba74 1.3em)}
@S .nk-smooth .nk-cell{border-radius:100%}
@S .nk-neuron-body{position:absolute;left:3em;top:5em;width:5em;height:5em;background:#fbbf24;border:.25em solid #b45309;border-radius:40%;display:flex;align-items:center;justify-content:center}
@S .nk-axon{position:absolute;left:8em;top:7em;width:15em;height:.6em;background:#fbbf24}
@S .nk-myelin{position:absolute;left:10em;top:6.3em;width:10em;height:2em;background:repeating-linear-gradient(90deg,#a78bfa 0,#a78bfa 2em,transparent 2em,transparent 2.5em);border-radius:1em}
@S .nk-dendrite{position:absolute;left:.6em;top:4em;width:5em;height:.4em;background:#fbbf24;transform:rotate(35deg);transform-origin:right center}
@S .nk-dendrite.d2{top:9em;transform:rotate(-35deg)}
@S .nk-neuron .nk-dot{left:4em;top:7em;background:#fff;animation:nk-impulse 4s linear infinite}
@S .concept-part .nk-art{font-size:.3rem}
@S .concept-state .nk-art{font-size:.42rem}
@S .mini .nk-art{font-size:.6rem}
@S .nk-hero{width:26em;margin:1rem auto;font-size:.45rem}
@S .nk-hero .nk-label{color:#fff}
@S .nk-figures{background:var(--card);border:1px solid var(--line);border-radius:1rem;padding:1rem;margin:1rem 0}
@S .nk-figures .nk-art{font-size:.65rem;margin:auto;max-width:100%}
@S .nk-figures .nk-label{color:var(--ink)}
@S .nk-figure-labels{line-height:2;font-size:1rem}
@S .nk-figures p{line-height:2}
@keyframes nk-flow{0%{transform:translateY(11em);opacity:0}15%{opacity:1}85%{opacity:1}100%{transform:translateY(0);opacity:0}}
@keyframes nk-impulse{0%{transform:translateX(0);opacity:0}15%{opacity:1}85%{opacity:1}100%{transform:translateX(18em);opacity:0}}
@media(max-width:600px){@S .concept-state .nk-art{font-size:.3rem}@S .mini .nk-art{font-size:.48rem}@S .nk-figures .nk-art{font-size:.55rem}}
@media(prefers-reduced-motion:reduce){@S .nk-dot{animation:none!important}}
'''.replace('@S','.lesson-custom-scope')

def art(kind,label):
    cells=''.join('<i class="nk-cell"><i class="nk-nucleus"></i></i>' for _ in range(15 if 'layered' in kind else 6))
    if kind in ['xylem','tracheid','phloem']:
        segments=''.join('<i class="nk-segment"><i class="nk-pit"></i><i class="nk-pit p2"></i><i class="nk-pit p3"></i></i>' for _ in range(3))
        inside='<div class="nk-vessels"><div class="nk-tube '+('nk-sieve' if kind=='phloem' else '')+'">'+segments+'<i class="nk-dot"></i></div><div class="nk-tube nk-tracheid">'+segments+'</div></div>'
        if kind=='phloem':
            inside='<div class="nk-vessels"><div class="nk-tube nk-sieve">'+segments+'<i class="nk-dot"></i></div></div><div class="nk-companion">'+ '<i class="nk-nucleus"></i>'*3+'</div>'
    elif kind in ['fibro','macro','plasma','mast','mesench']:
        inside='<div class="nk-cells"><i class="nk-cell"><i class="nk-nucleus"></i></i></div>'
    elif kind=='neuron':
        inside='<i class="nk-dendrite"></i><i class="nk-dendrite d2"></i><div class="nk-neuron-body"><i class="nk-nucleus"></i></div><i class="nk-axon"></i><i class="nk-myelin"></i><i class="nk-dot"></i>'
    else:
        inside='<div class="nk-cells">'+cells+'</div>'
        if any(x in kind for x in ['flat','cube','column','pseudo','transition']):inside+='<i class="nk-basement"></i>'
        if any(x in kind for x in ['loose','dense']):inside+=''.join('<i class="nk-fibre f%d"></i>'%i for i in range(1,5))
    return '<div class="nk-art nk-'+kind.replace(' ',' nk-')+'" role="img" aria-label="رسم تخطيطي: '+label+'">'+inside+'<span class="nk-label">'+label+'</span></div>'

def generate(code,t,out):
    terms=t['terms'];qs=t['quiz'];book=t['book'];texts=t['blocks']
    ids=['p_intro','p_what','p_where','c_def','p_func','c_trap','p_meta','c_auto','p_sum']
    B=[call(i,'info' if i=='c_def' else 'warning' if i=='c_trap' else 'tip',x) if i.startswith('c_') else para(i,x) for i,x in zip(ids,texts)]
    B += [game('g_fill','fillBlanks',dict(title='أكمل عبارة الكتاب',text=t['fill'],caseSensitive=False)),game('g_cat','categorize',dict(title='صنّف عبارات الكتاب',groups=[dict(name=g[0],items=g[1]) for g in t['groups']])),game('g_sort','sortOrder',dict(title='رتّب كما ورد في الكتاب',instruction='رتّب حسب ورود العبارات في الكتاب؛ ليست مراحل زمنية.',items=t['sort'])),game('g_drag','dragWords',dict(title='أكمل العبارة',text=t['drag'],extraWords=t['extra'])),game('g_flash','flashcards',dict(title='مصطلحات الدرس',cards=[dict(front=x[0],back=x[1]) for x in terms]))]
    B += [quiz('q%d'%(i+1),*q) for i,q in enumerate(qs)]
    B += [game('tf%d'%(i+1),'trueFalse',dict(question=x[0],answer=x[1])) for i,x in enumerate(t['tf'])]
    B += [match('m%d'%(i+1),'طابق من '+t['pages'],x) for i,x in enumerate(t['matching'])]
    B += [game('g_type','typeAnswer',dict(question=t['type'][0],answers=t['type'][1],hint=t['type'][2],caseSensitive=False)),game('g_balloon','balloonPop',dict(title='فرقع العبارات الصحيحة',prompt='اختر الصحيح من حقائق الكتاب',seconds=25,correct=t['correct'],wrong=t['wrong'])),game('g_speed','speedQuiz',dict(title='مراجعة سريعة',seconds=45,lives=3,questions=[dict(q=x[0],options=[x[1][x[2]]]+[v for i,v in enumerate(x[1]) if i!=x[2]]) for x in qs[:5]])),game('g_write','writing',dict(prompt=t['writing'],hint='ارجع إلى عبارات الكتاب في هذا الدرس.',sample='\n\n'.join(b['text'] for b in book if b['kind']=='paragraph'),minLength=30,maxLength=t.get('maxLength',6000),rows=8))]
    cfg=dict(title=t['title'],nexttitle=t['next'],pages=t['pages'],B=B,tissue=False,scenes=[(s[0],art(s[2],s[0])) for s in t['scenes']],caps=[s[1] for s in t['scenes']],lab1=[(x[0],x[1]) for x in terms],lab1arts=[art(x[2],x[0]) for x in terms],funcs=[(x[0],x[1],art(x[2],x[0])) for x in t['roles']],stages=[(x[0],x[1],art(x[2],x[0])) for x in t['states']],pred=t['predict'])
    j=n['build'](cfg);h=j['layout']['html']
    h=h.replace('استكشف مستويات التنظيم','قارن الصفات والمكونات').replace('مراحل التنظيم والتجدد','مقارنة الصفات والمكونات').replace('افتح المرحلة الثانية ثم الثالثة وراقب تغير الرسم؛ المرحلة الأخيرة المفتوحة لها الأولوية.','افتح البطاقة الثانية ثم الثالثة للمقارنة؛ البطاقة الأخيرة المفتوحة لها الأولوية. ليست هذه مراحل زمنية.')
    old='<div class="bc-chips">'+''.join('<span>'+x+'</span>' for x in ['الأجزاء','الخلايا','التنظيم','الوظيفة','التخصص','الدراسة'])+'</div>'
    h=h.replace(old,'<div class="bc-chips">'+''.join('<span>'+s[0]+'</span>' for s in t['scenes'])+'</div>')
    hero='<div class="ho" aria-hidden="true"><div class="hc"></div><div class="hn"></div><div class="hl hl1"></div><div class="hl hl2"></div><div class="hl hl3"></div></div>'
    h=h.replace(hero,'<div class="nk-hero">'+art(t['hero'],t['title'])+'</div>')
    if t.get('figures'):
        figures='<section class="nk-figures"><h2>رسوم الكتاب — للاطلاع</h2>'+''.join(art(x['art'],x['title'])+'<p class="nk-figure-labels">'+ ' · '.join(x['labels'])+'</p><p>'+x['caption']+'</p><p>'+x['page']+'</p>' for x in t['figures'])+'<p>رسوم تخطيطية معاد رسمها بالنظام؛ ليست صورًا مجهرية أو مقياسًا لأحجام الخلايا. لا توجد أسئلة مقوّمة عن التعرف إلى الرسوم.</p></section>'
        h=h.replace('<section class="ph-practice">',figures+'<section class="ph-practice">')
    j['layout']={'html':h,'css':j['layout']['css']+'\n'+ARTCSS}
    assert len(B)==31 and len(qs)==6 and len(terms)==5 and len(t['roles'])==4 and len(t['states'])==3 and len(t['scenes'])==6
    teaching='\n'.join(texts)
    for b in book:
        if b['kind']!='caption':assert b['text'] in teaching, 'Missing source unit '+b['text'][:50]
        else:assert b['text'] in h,'Missing caption'
    assert '/school-media/' not in j['layout']['css'] and 'http' not in j['layout']['html']
    name='lesson-g12-bio-1-2-'+code
    out.mkdir(parents=True,exist_ok=True)
    (out/(name+'.json')).write_text(json.dumps(j,ensure_ascii=False,indent=2))
    preview=h
    for b in B:
        p=b.get('props',{});txt='\n'.join(x['text'] for x in b['content']) if 'content' in b else p.get('text',p.get('question',p.get('prompt',p.get('title',''))))
        preview=preview.replace('<div data-block="'+b['id']+'"></div>','<div data-block="'+b['id']+'"><p>'+html.escape(txt)+'</p></div>')
    (out/(name+'-preview.html')).write_text('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+t['title']+'</title><style>body{margin:0;padding:1rem;background:#f3f8f5}body>.lesson-custom-scope{max-width:1000px;margin:auto}p{white-space:pre-line}'+j['layout']['css']+'</style><div class="lesson-custom-scope">'+preview+'</div></html>')
    print(name,'source units',len(book),'blocks',len(B),'css',len(j['layout']['css']))

if __name__=='__main__':
    data=json.loads((ROOT/'source-arabic.json').read_text());out=pathlib.Path(sys.argv[2]) if len(sys.argv)>2 else ROOT/'generated'
    for code in ([sys.argv[1]] if len(sys.argv)>1 and sys.argv[1]!='all' else data):generate(code,data[code],out)
