#!/usr/bin/env python3
"""Generate original Grade 12 biology lessons from the owner's pp.20-21 scope."""
import json, math, hashlib, re
from pathlib import Path
from urllib.parse import quote

OUT = Path(__file__).resolve().parent.parent
S = '.lesson-custom-scope'

def svg(body, w=600, h=360):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">{body}</svg>'

def asset(body, w=600, h=360):
    return 'data:image/svg+xml,' + quote(svg(body, w, h), safe='')

def ring():
    # Nine peripheral triplets, no central pair: centriole/basal body, not axoneme.
    b='<circle cx="150" cy="150" r="132" fill="#082f35" stroke="#315c61" stroke-width="2"/>'
    for i in range(9):
        a=2*math.pi*i/9-math.pi/2
        x,y=150+89*math.cos(a),150+89*math.sin(a)
        for j,c in enumerate(['#5eead4','#fbbf24','#fb923c']):
            dx=(j-1)*17*math.cos(a+math.pi/2);dy=(j-1)*17*math.sin(a+math.pi/2)
            b+=f'<circle cx="{x+dx:.2f}" cy="{y+dy:.2f}" r="10" fill="{c}" stroke="#082f35" stroke-width="3"/>'
    return asset(b,300,300)

def cell(kind):
    b='<defs><radialGradient id="c"><stop stop-color="#164e63"/><stop offset="1" stop-color="#052d32"/></radialGradient></defs><path d="M95 35C200 0 475 10 545 105C617 215 487 341 310 333C143 343 13 255 40 143C48 97 63 64 95 35Z" fill="url(#c)" stroke="#5eead4" stroke-width="5"/><ellipse cx="315" cy="186" rx="73" ry="61" fill="#43386f" stroke="#c4b5fd" stroke-width="4"/><ellipse cx="326" cy="191" rx="24" ry="20" fill="#a78bfa"/>'
    if kind in ['all','filaments']:
        for j in range(7):
            b+=f'<path d="M{70+j*24} {65+j*5} Q{170+j*32} {320-j*17} {505-j*11} {95+j*26}" fill="none" stroke="#fbbf24" stroke-width="3" opacity=".78"/>'
    if kind in ['all','tubes']:
        for x,y in [(110,65),(510,65),(530,215),(490,290),(85,270),(68,155)]:
            b+=f'<path d="M245 130L{x} {y}" stroke="#22d3ee" stroke-width="9" opacity=".65"/><path d="M245 130L{x} {y}" stroke="#a5f3fc" stroke-width="2"/>'
        b+='<g fill="#fb923c" stroke="#ffedd5" stroke-width="2"><rect x="222" y="110" width="46" height="13" rx="5"/><rect x="237" y="126" width="13" height="38" rx="5"/></g>'
    return asset(b)

ASSETS={'cell_all':cell('all'),'cell_filaments':cell('filaments'),'cell_tubes':cell('tubes'),'triplets':ring()}

CSS='''
@S .bio-lesson{--ink:#133d3b;--muted:#58736d;--paper:#f1f8f5;--teal:#0f766e;--mint:#5eead4;--amber:#fbbf24;--violet:#a78bfa;--line:#d0e5dd;max-width:48rem;margin:0 auto;padding:1rem 1.1rem 3rem;color:var(--ink);background:var(--paper);font-family:"IBM Plex Sans Arabic","Noto Sans Arabic",Tahoma,Arial,sans-serif;font-size:1.03rem;line-height:1.85;direction:rtl;text-align:right}
@S .bio-lesson *{box-sizing:border-box}
@S .hero{position:relative;padding:2rem 1.4rem 1.5rem;border-radius:1.8rem;background:radial-gradient(circle at 15% 20%,#155e75,#064e46 60%,#032f32);color:#fff;overflow:hidden;text-align:center;box-shadow:0 16px 36px #064e4620}
@S .badge{display:inline-block;padding:.3rem 1rem;border:1px solid #ffffff45;background:#ffffff13;border-radius:2rem;font-size:.83rem}
@S .hero h1{font-size:2.65rem;line-height:1.5;margin:.6rem 0 .2rem;font-weight:800}
@S .hero-sub{max-width:30rem;margin:0 auto;color:#d0faf0;font-size:1.03rem}
@S .hero-meta{display:flex;justify-content:center;gap:.5rem;flex-wrap:wrap;margin:1rem 0 0;font-size:.82rem}
@S .hero-meta span{padding:.25rem .7rem;background:#ffffff12;border-radius:.7rem}
@S .hero-meta b{direction:ltr;unicode-bidi:isolate;display:inline-block;font-weight:inherit}
@S .hero-art{position:relative;width:min(100%,26rem);height:13rem;margin:.9rem auto .3rem;background-image:var(--hero-image);background-position:center;background-repeat:no-repeat;background-size:contain}
@S .hero-art::after{content:"";position:absolute;left:16%;top:29%;width:.7rem;height:.7rem;background:var(--amber);border-radius:50%;box-shadow:0 0 1.2rem var(--amber);animation:bio-travel 6s ease-in-out infinite}
@S .hero-kino{height:12rem;position:relative;max-width:26rem;margin:1rem auto .3rem;direction:ltr}
@S .hero-kino .cilium{height:9rem;bottom:1.8rem;left:calc(50% - .8rem);width:1.6rem}
@S .hero-kino .base-body{bottom:.2rem;left:calc(50% - 1.2rem);width:2.4rem;height:2.7rem}
@S .hero-kino .membrane{bottom:2.4rem}
@S .slot{margin:1.25rem 0}
@S .objectives{margin:1.5rem 0;padding:1.15rem 1.3rem;background:#fff;border:1px solid var(--line);border-radius:1.2rem}
@S .objectives h2{font-size:.95rem;margin:0 0 .6rem;color:var(--teal)}
@S .objectives ul{margin:0;padding-inline-start:1.4rem}
@S .objectives li{margin:.25rem 0}
@S .section-top{display:flex;align-items:center;gap:.7rem;margin:2rem 0 .8rem}
@S .section-num{display:grid;place-items:center;width:2.5rem;height:2.5rem;flex:none;border-radius:.85rem;background:#0f766e;color:white;font-weight:800;font-size:.9rem}
@S .section-top h2{font-size:1.35rem;margin:0;line-height:1.6}
@S .page-note{margin-inline-start:auto;font-size:.72rem;color:var(--muted);white-space:nowrap}
@S .teach{background:#fff;border-inline-start:4px solid #2dd4bf;padding:.9rem 1.2rem;border-radius:.7rem;margin:.8rem 0}
@S .teach p{margin:0;line-height:1.95}
@S .lab{padding:1.1rem;border-radius:1.3rem;background:#072f35;color:#e8fff8;margin:1.2rem 0;border:1px solid #21555a}
@S .lab h3{margin:0 0 .4rem;font-size:1.02rem;color:#fff}
@S .lab .hint{font-size:.86rem;color:#b3d8d1;margin:.5rem 0}
@S .lab .caption{font-size:.8rem;color:#b3d8d1;margin:.65rem 0 0;text-align:center}
@S .lab summary{cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;gap:.8rem;padding:.7rem .8rem;border:1px solid #ffffff35;border-radius:.7rem;color:white;font-weight:700;background:#ffffff0d}
@S .lab summary::after{content:"+";font-size:1.2rem;color:#5eead4}
@S .lab details[open] summary::after{content:"-"}
@S .lab details{margin:.7rem 0}
@S .lab details p{margin:.7rem .5rem;font-size:.95rem}
@S .lab label{display:inline-block;cursor:pointer;padding:.35rem .55rem;border-radius:.5rem;font-size:.87rem;line-height:1.6;margin:.2rem .25rem .2rem .1rem}
@S .lab input{accent-color:#2dd4bf;width:1rem;height:1rem;vertical-align:middle;margin:.2rem .15rem .2rem .35rem}
@S .lab input:focus-visible{outline:3px solid #fbbf24;outline-offset:3px}
@S .lab input:checked+label{background:#5eead4;color:#052f32;font-weight:800}
@S .cell-stage{position:relative;width:100%;height:19rem;direction:ltr;border-radius:1rem;margin-top:.5rem;overflow:hidden;background:#061f27}
@S .cell-picture{position:absolute;inset:0;background-repeat:no-repeat;background-position:center;background-size:contain;opacity:0;transition:opacity .5s}
@S .cell-stage .picture-static{opacity:1}
@S .cell-stage .cargo{position:absolute;left:39%;top:35%;width:.8rem;height:.8rem;border-radius:50%;background:#fb923c;box-shadow:0 0 1.5rem #fb923c;animation:bio-travel 6s ease-in-out infinite}
@S .legend{display:flex;justify-content:center;gap:.9rem;flex-wrap:wrap;font-size:.83rem;color:#d7f8ed;margin:.6rem 0}
@S .legend .gold{color:#fbbf24}
@S .legend .cyan{color:#67e8f9}
@S .legend .purple{color:#c4b5fd}
@S .muscle-stage{position:relative;direction:ltr;height:9rem;border:1px solid #ffffff25;border-radius:1rem;margin-top:.6rem;overflow:hidden;background:linear-gradient(90deg,#0c494a,#082f35)}
@S .actin{position:absolute;top:2.2rem;left:10%;width:35%;height:.55rem;border-radius:1rem;background:repeating-linear-gradient(90deg,#fbbf24 0 .4rem,#f59e0b .4rem .6rem);transition:transform 1s}
@S .actin.right{top:5.3rem;left:auto;right:10%}
@S .myosin{position:absolute;top:3.8rem;left:27%;width:46%;height:.9rem;border-radius:1rem;background:#a78bfa;box-shadow:0 -.6rem 0 -.3rem #c4b5fd,0 .6rem 0 -.3rem #c4b5fd}
@S .muscle-stage .m-label{position:absolute;top:6.9rem;font-size:.75rem;color:#e7f7ef;left:0;right:0;text-align:center;direction:rtl}
@S .muscle-toggle[open]~.muscle-stage .actin.left{transform:translateX(20%)}
@S .muscle-toggle[open]~.muscle-stage .actin.right{transform:translateX(-20%)}
@S .division-stage{height:15rem;position:relative;direction:ltr;border-radius:1rem;background:#06262d;overflow:hidden;margin:.6rem 0}
@S .division-stage .pole{position:absolute;top:42%;left:calc(50% - 1rem);width:2rem;height:1rem;border-radius:.3rem;background:repeating-linear-gradient(90deg,#fb923c 0 .2rem,#fed7aa .2rem .28rem);transition:left 1.2s,transform 1.2s}
@S .division-stage .pole.second{transform:rotate(90deg)}
@S .spindle{position:absolute;inset:12% 12%;opacity:0;background-image:var(--spindle-image);background-repeat:no-repeat;background-position:center;background-size:contain;transition:opacity 1s}
@S .division-toggle[open]~.division-stage .pole.first{left:9%}
@S .division-toggle[open]~.division-stage .pole.second{left:85%;transform:rotate(0deg)}
@S .division-toggle[open]~.division-stage .spindle{opacity:1}
@S .triplet-wrap{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:1rem;margin-top:.8rem}
@S .triplet-image{width:100%;aspect-ratio:1;background-image:var(--triplet-image);background-position:center;background-size:contain;background-repeat:no-repeat}
@S .triplet-copy p{margin:.4rem 0;font-size:.92rem}
@S .number-big{direction:ltr;unicode-bidi:isolate;display:inline-block;font-size:2.6rem;line-height:1.3;font-weight:800;color:#5eead4}
@S .formula{direction:ltr;text-align:center;font-size:1.3rem;color:#0f766e;font-weight:800;background:#e3f5ed;border:1px dashed #76b9a6;border-radius:.8rem;padding:.75rem;margin:.9rem 0}
@S .compare{width:100%;border-collapse:collapse;background:white;font-size:.92rem;margin:1rem 0}
@S .compare th{background:#0f766e;color:#fff;padding:.65rem;text-align:right}
@S .compare td{border-bottom:1px solid var(--line);padding:.7rem;vertical-align:top;line-height:1.8}
@S .compare tr:nth-child(even) td{background:#eaf5ef}
@S .compare th:first-child{width:28%}
@S .summary{padding:1.2rem 1.4rem;border-radius:1.2rem;background:#e0f2e8;border:1px solid #a9d7c1;margin:1.5rem 0}
@S .summary h2{font-size:1.15rem;margin:0 0 .4rem}
@S .summary ul{padding-inline-start:1.3rem;margin:0}
@S .closing-question{font-size:1.25rem;line-height:1.8;text-align:center;font-weight:800;margin:2rem 0 .8rem;color:#0b5a54}
@S .closing{background:linear-gradient(120deg,#0f766e,#082f49);padding:1.5rem;border-radius:1.3rem;text-align:center;color:#fff;margin-top:2rem}
@S .closing strong{font-size:1.15rem;display:block}
@S .closing p{font-size:.9rem;margin:.4rem 0 0;color:#d0faf0}
@S .cilia-stage{position:relative;direction:ltr;height:18rem;border:1px solid #ffffff25;border-radius:1rem;background:#06262d;margin:.6rem 0;overflow:hidden}
@S .membrane{position:absolute;bottom:4rem;left:5%;right:5%;height:.65rem;background:repeating-linear-gradient(90deg,#22d3ee 0 .35rem,#67e8f9 .35rem .6rem);border-radius:1rem}
@S .cilium{position:absolute;bottom:4.1rem;width:1.2rem;height:10rem;border:2px solid #99f6e4;background:repeating-linear-gradient(90deg,#0e7490 0 .18rem,#38bdf8 .18rem .3rem);border-radius:1rem 1rem .3rem .3rem;transform-origin:50% 100%;animation:bio-wave 2.8s ease-in-out infinite}
@S .cilium.c1{left:23%}
@S .cilium.c2{left:48%;animation-delay:-.7s}
@S .cilium.c3{left:73%;animation-delay:-1.4s}
@S .base-body{position:absolute;bottom:2.8rem;width:2rem;height:3rem;border-radius:.55rem;background:repeating-linear-gradient(90deg,#fb923c 0 .25rem,#fdba74 .25rem .4rem);border:2px solid #fed7aa;transition:filter .4s,box-shadow .4s}
@S .base-body.b1{left:calc(23% - .4rem)}
@S .base-body.b2{left:calc(48% - .4rem)}
@S .base-body.b3{left:calc(73% - .4rem)}
@S .cilia-stage .under-label{position:absolute;bottom:.8rem;left:0;right:0;text-align:center;font-size:.8rem;direction:rtl;color:#fed7aa}
@S .base-toggle[open]~.cilia-stage .base-body{box-shadow:0 0 1.5rem #fbbf24;filter:brightness(1.3)}
@S .pause-toggle[open]~.cilia-stage .cilium{animation-play-state:paused}
@S .location-grid{display:grid;grid-template-columns:1fr 1fr;gap:.8rem;margin:.8rem 0}
@S .location-card{background:#ffffff0d;border:1px solid #ffffff2b;border-radius:1rem;padding:1rem;text-align:center}
@S .location-card .mini-ring{height:7rem;max-width:7rem;margin:0 auto;background-image:var(--triplet-image);background-size:contain;background-position:center;background-repeat:no-repeat}
@S .location-card h4{font-size:.95rem;margin:.6rem 0 .4rem;color:#5eead4}
@S .location-card p{font-size:.86rem;margin:.3rem 0}
@S .prediction details p{border-inline-start:3px solid #fbbf24;padding-inline-start:.7rem}
@S .pause-note{font-size:.77rem;text-align:center;color:#a7cfc6}
@keyframes bio-travel{0%,100%{transform:translate(0,0)}50%{transform:translate(7rem,-2.7rem)}}
@keyframes bio-wave{0%,100%{transform:rotate(-13deg)}50%{transform:rotate(19deg)}}
@media(max-width:640px){
@S .bio-lesson{padding:.7rem .75rem 2rem;font-size:1rem}
@S .hero{padding:1.4rem .9rem 1rem;border-radius:1.3rem}
@S .hero h1{font-size:2rem}
@S .hero-art{height:11rem}
@S .section-top{gap:.5rem}
@S .section-top h2{font-size:1.13rem}
@S .page-note{font-size:.65rem}
@S .lab{padding:.8rem}
@S .cell-stage{height:13rem}
@S .triplet-wrap{gap:.6rem}
@S .triplet-copy p{font-size:.82rem}
@S .number-big{direction:ltr;unicode-bidi:isolate;display:inline-block;font-size:2rem}
@S .compare{font-size:.82rem}
@S .compare td{padding:.55rem .4rem}
@S .compare th{padding:.55rem .4rem}
@S .location-grid{gap:.5rem}
@S .location-card{padding:.65rem}
@S .cilia-stage{height:16rem}
@S .lab label{font-size:.8rem;padding:.3rem .4rem}
}
@media(prefers-reduced-motion:reduce){
@S .hero-art::after{animation:none}
@S .cell-stage .picture-static{opacity:1}
@S .cell-stage .cargo{animation:none}
@S .cilium{animation:none}
@S .actin{transition:none}
@S .pole{transition:none}
@S .spindle{transition:none}
@S .cell-picture{transition:none}
}
'''.replace('@S',S)

spindle='<ellipse cx="300" cy="160" rx="265" ry="135" fill="none" stroke="#3a7970" stroke-width="3"/>'
for y in [90,125,160,195,230]:
    spindle+=f'<path d="M35 160Q170 {y-50} 300 {y}Q430 {y-50} 565 160" fill="none" stroke="#5eead4" stroke-width="3"/>'
    spindle+=f'<path d="M285 {y-12}l22 24m0-24l-22 24" stroke="#c4b5fd" stroke-width="7"/>'
ASSETS['spindle']=asset(spindle,600,320)
CSS+=f'\n{S} .bio-lesson{{--hero-image:url("{ASSETS["cell_all"]}");--triplet-image:url("{ASSETS["triplets"]}");--spindle-image:url("{ASSETS["spindle"]}")}}\n'
for kind in ['all','filaments','tubes']:
    CSS+=f'{S} .picture-{kind}{{background-image:url("{ASSETS["cell_"+kind]}")}}\n'

class Lesson:
    def __init__(self, ident,title,subtitle,pages,minutes,goals,next_title):
        self.id,self.title,self.pages,self.minutes=ident,title,pages,minutes
        self.blocks=[];self.parts=[];self.goals=goals;self.next_title=next_title;self.subtitle=subtitle
    def block(self, ident,typ,props):
        self.blocks.append(dict(id=ident,type='custom.'+typ,props=props))
        self.parts.append(f'<div class="slot"><div data-block="{ident}"></div></div>')
    def q(self,i,q,opts,a,ex):
        self.block(i,'quiz',dict(question=q,options=opts,answerIndex=a,explanation=ex))
    def tf(self,i,q,a,ex):self.block(i,'trueFalse',dict(question=q,answer=a,explanation=ex))
    def teach(self,num,title,text,page,extra=''):
        self.parts.append(f'<section><div class="section-top"><span class="section-num">{num:02d}</span><h2>{title}</h2><span class="page-note">ص {page}</span></div><div class="teach"><p>{text}</p></div>{extra}</section>')
    def raw(self,x):self.parts.append(x)
    def write(self,prompt,hint,sample):self.block('reflection','writing',dict(prompt=prompt,hint=hint,sample=sample,minLength=30,maxLength=650,rows=5))
    def finish(self,closing):
        # Objectives after the hook, before the first activity.
        activity_count=sum(b['type']!='custom.callout' for b in self.blocks)
        art='<div class="hero-art" aria-hidden="true"></div>' if self.id.endswith('11') else '<div class="hero-kino" aria-hidden="true"><div class="membrane"></div><div class="cilium"></div><div class="base-body"></div></div>'
        hero=f'<header class="hero"><span class="badge">الفصل الأول · الخلية · الدرس {int(self.id[-2:])}</span><h1>{self.title}</h1><p class="hero-sub">{self.subtitle}</p>{art}<div class="hero-meta"><span>{self.minutes} دقيقة</span><span>ص <b dir="ltr">{self.pages}</b></span><span>{activity_count} نشاطًا</span></div></header>'
        obj='<section class="objectives"><h2>بنهاية هذا الدرس ستكون قادرًا على أن</h2><ul>'+''.join(f'<li>{g}</li>' for g in self.goals)+'</ul></section>'
        parts=self.parts.copy();parts.insert(1,obj)
        # Writing block is last; closing question directly precedes it.
        parts.insert(len(parts)-1,f'<h2 class="closing-question">{closing}</h2>')
        footer=f'<footer class="closing"><strong>أحسنت! أنهيت درس {self.title}</strong><p>الدرس التالي: {self.next_title}</p></footer>'
        result=dict(version=1,blocks=self.blocks,layout=dict(html='<div class="bio-lesson" dir="rtl" lang="ar">'+hero+''.join(parts)+footer+'</div>',css=CSS))
        dest=OUT/(self.id+'.json');dest.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
        return dict(id=self.id,title_ar=self.title,unit_id='unit-g12-bio-1-1',filename=dest.name,pages=self.pages,blocks=len(self.blocks),interactive_types=len({b['type'] for b in self.blocks if b['type']!='custom.callout'}),sha256=hashlib.sha256(dest.read_bytes()).hexdigest())

def build_cytoskeleton():
    l=Lesson('lesson-g12-bio-1-1-11','هيكل الخلية','شبكة تمنح الخلية دعامة وتفتح داخلها طرقًا للحركة','20–21',35,['تربط هيكل الخلية بالدعامة والحركة داخل الخلية','تميّز الخيوط الدقيقة والنبيبات الدقيقة والجسيمات المركزية','تفسّر ترتيب المريكزات ودورها أثناء الانقسام'],'الجسيم الحركي')
    l.block('hook','callout',dict(kind='info',text='تخيّل مدينة بلا أعمدة ولا طرق. كيف تحافظ الخلية على شكلها، وكيف تنتقل العضيات داخلها؟ اكتشف الشبكة التي تجمع الدعامة والحركة، ثم عد إلى هذا السؤال في النهاية.'))
    l.block('discover','mysteryBoxes',dict(title='افتح أبواب المدينة الخلوية',boxes=[dict(id='shape',label='الدعامة',reveal='شبكة هيكل الخلية تدعم الخلية وتساعدها على الاحتفاظ بشكلها.'),dict(id='motion',label='الحركة',reveal='تستعمل خلايا عديدة هيكلها في الحركة وفي انتقال العضيات داخلها.'),dict(id='division',label='الانقسام',reveal='للنبيبات الدقيقة دور في حركة الكروموسومات أثناء الانقسام.')]))
    lab='''<div class="lab"><h3>مختبر ١ · اكشف طبقات الشبكة</h3><p class="hint">افتح طبقة لتشاهدها. الأصفر خيوط دقيقة، والأزرق نبيبات دقيقة؛ الجسم البنفسجي هو النواة.</p><details open><summary>الشبكة كاملة</summary><div class="cell-stage" role="img" aria-label="رسم أصلي لشبكة هيكل الخلية حول النواة"><div class="cell-picture picture-all picture-static"></div></div></details><details><summary>الخيوط الدقيقة وحدها</summary><div class="cell-stage" role="img" aria-label="خيوط دقيقة صفراء حول النواة"><div class="cell-picture picture-filaments picture-static"></div></div></details><details><summary>النبيبات الدقيقة وحدها</summary><div class="cell-stage" role="img" aria-label="نبيبات دقيقة زرقاء حول النواة"><div class="cell-picture picture-tubes picture-static"></div></div></details><div class="legend"><span class="gold">خيوط دقيقة</span><span class="cyan">نبيبات دقيقة</span><span class="purple">نواة</span></div><p class="caption">رسم مبسّط للتوضيح، وليس مقياسًا لحجوم التراكيب أو عددها.</p></div>'''
    l.teach(1,'دعامة وطرق داخلية','للخلايا حقيقية النوى شبكة من الخيوط الدقيقة والنبيبات تُسمّى هيكل الخلية. تمنح هذه الشبكة دعامة وتحافظ على الشكل. وتستفيد منها خلايا عديدة في الحركة وفي انتقال العضيات داخل الخلية.',20,lab)
    l.block('fill-network','fillBlanks',dict(title='ابنِ الفكرة الأساسية',text='هيكل الخلية شبكة من *الخيوط الدقيقة* و*النبيبات*، تمنح الخلية *دعامة* وتحافظ على *شكلها*.',caseSensitive=False))
    l.q('check-network','أي وصف يجمع وظيفتين لهيكل الخلية؟',['دعامة للخلية ووسيلة لانتقال العضيات','هضم الطعام وصنع الإنزيمات المحلّلة','تخزين العصير الخلوي فقط','تكوين غشاء الخلية فقط'],0,'الدعامة والنقل من وظائف هيكل الخلية. الهضم يشير إلى الجسيمات الحالّة؛ أما اختزال الوظيفة في التخزين أو تكوين الغشاء فلا يصف الشبكة الواردة في ص 20.')
    muscle='''<div class="lab"><h3>مختبر ٢ · خيوط في حركة</h3><p class="hint">الرسم الأصفر يمثّل خيوط الأكتين والبنفسجي يمثّل خيوط المايوسين. بدّل بين وضعين لتقارن الحركة؛ هذا نموذج توضيحي مبسّط.</p><details class="muscle-toggle"><summary>قارن: افتح لوضع التقلص، وأغلق لوضع الانبساط</summary><p>قارن موضع الخيوط الصفراء قبل الفتح وبعده. الحركة النسبية في هذا النموذج إضافة توضيحية، وليست تفاصيل مطلوبة للحفظ من الصفحة.</p></details><div class="muscle-stage" role="img" aria-label="نموذج مبسط لحركة خيوط الأكتين بالنسبة إلى المايوسين"><div class="actin left"></div><div class="actin right"></div><div class="myosin"></div><span class="m-label">حركة نسبية للخيوط؛ ليست تقلصًا في طول كل خيط</span></div></div>'''
    l.teach(2,'الخيوط الدقيقة: الأكتين والمايوسين','يصف الكتاب الخيوط الدقيقة بأنها تراكيب رقيقة ومستقيمة، وقد لوحظت بوضوح أولًا في الخلايا العضلية. ويعرض خيوط الأكتين المكوّنة من بروتين الأكتين وخيوط المايوسين المكوّنة من بروتين المايوسين. يرتبط عمل هذين النوعين بقدرة الخلية على التقلص والانبساط.',20,muscle)
    l.block('match-proteins','matching',dict(title='صل الخيط ببروتينه',pairs=[dict(left='خيوط الأكتين',right='بروتين الأكتين'),dict(left='خيوط المايوسين',right='بروتين المايوسين')]))
    l.block('drag-muscle','dragWords',dict(title='صف الحركة العضلية',text='يرتبط الأكتين والمايوسين بقدرة الخلية على *التقلص* و*الانبساط*.',extraWords=['الهضم','البناء الضوئي']))
    l.tf('tf-filaments','يصف الكتاب الخيوط الدقيقة بأنها تراكيب أنبوبية أكبر من النبيبات الدقيقة.',False,'العكس: الخيوط الدقيقة رقيقة ومستقيمة؛ النبيبات الدقيقة تراكيب أنبوبية أكبر منها. الخلط هنا بين وصف الخيط ووصف النبيب.')
    transport='''<div class="lab"><h3>شاهد طريق النقل</h3><details><summary>افتح نموذج انتقال داخل الخلية</summary><div class="cell-stage" role="img" aria-label="نموذج مبسط لنقل على مسار من النبيبات الدقيقة"><div class="cell-picture picture-tubes picture-static"></div><div class="cargo"></div></div><p>النبيبات الدقيقة تسهم في تنظيم انتقال المواد داخل الخلية. النقطة المتحركة رمز توضيحي للنقل وليست رسمًا لآليته التفصيلية.</p></details></div>'''
    l.teach(3,'النبيبات الدقيقة: أنابيب من تيوبيولين','النبيبات الدقيقة أكبر من الخيوط الدقيقة، وهي تراكيب أنبوبية مبنية من بروتين تيوبيولين. تؤدي دورًا في حركة الكروموسومات أثناء انقسام الخلية وفي تنظيم انتقال المواد. وهي كذلك أجزاء أساسية في تركيب الأهداب والأسواط.',20,transport)
    l.block('categorize-functions','categorize',dict(title='ضع كل وصف في مكانه',groups=[dict(name='الخيوط الدقيقة في عرض الكتاب',items=['تراكيب رقيقة ومستقيمة','الأكتين والمايوسين','التقلص والانبساط']),dict(name='النبيبات الدقيقة',items=['تراكيب أنبوبية','بروتين تيوبيولين','حركة الكروموسومات','تركيب الأهداب والأسواط'])]))
    l.q('q-tubulin','طالب قال إن النبيبات الدقيقة مبنية من المايوسين. ما التصحيح؟',['تتكوّن من تيوبيولين','تتكوّن من الإنزيمات المحلّلة','هي خيوط أكتين فقط','لا ترتبط ببروتين'],0,'تيوبيولين هو بروتين النبيبات الدقيقة. المايوسين بروتين الخيوط التي عرضها الكتاب مع الأكتين؛ الإنزيمات المحلّلة تخص درس الجسيمات الحالّة، ونفي البروتين غير صحيح.')
    triplets='''<div class="lab"><h3>مختبر ٣ · تسع مجموعات، لا تسع نبيبات</h3><details><summary>افتح مقطعًا عرضيًا لمريكز</summary><div class="triplet-wrap"><div class="triplet-image" role="img" aria-label="تسع مجموعات محيطية، في كل مجموعة ثلاث نبيبات دقيقة، دون زوج مركزي"></div><div class="triplet-copy"><span class="number-big" dir="ltr">9 × 3</span><p>٩ مجموعات حول المحيط.</p><p>كل مجموعة تضم ٣ نبيبات دقيقة.</p><p>المجموع في المريكز الواحد = ٢٧ نبيبة دقيقة.</p></div></div><p class="caption">الرسم أصلي ومبسّط عن الفكرة في الشكل 1-13. العدد ٢٧ استنتاج حسابي من ٩ مجموعات ثلاثية.</p></details></div>'''
    l.teach(4,'الجسيم المركزي والمريكزان','توجد الجسيمات المركزية عادةً قرب النواة في الخلايا الحيوانية، وتوجد أيضًا في بعض الأحياء الواطئة مثل الطحالب والفطريات وفق عرض الكتاب. يحتوي الجسيم المركزي عادةً على زوج من المريكزات. كل مريكز أسطوانة من تسع مجموعات، وفي كل مجموعة ثلاث نبيبات دقيقة.',20,triplets)
    l.block('fill-centriole','fillBlanks',dict(title='ثبت ترتيب المريكز',text='يحتوي الجسيم المركزي عادةً على *زوج* من المريكزات. يتكوّن المريكز الواحد من *تسع* مجموعات، وفي كل مجموعة *ثلاث* نبيبات دقيقة.',caseSensitive=False))
    l.raw('<p class="formula">9 × 3 = 27</p>')
    l.block('count-triplets','typeAnswer',dict(question='في مريكز واحد: ٩ مجموعات، في كل مجموعة ٣ نبيبات. كم نبيبة دقيقة في المجموع؟',answers=['27','٢٧'],hint='اضرب عدد المجموعات في عدد النبيبات داخل المجموعة.',caseSensitive=False))
    division='''<div class="lab"><h3>جرّب · من الوسط إلى القطبين</h3><details class="division-toggle"><summary>افتح لتشاهد الانتقال إلى القطبين</summary><p>بعد التضاعف ينتقل الجسيمان المركزيان إلى قطبين متقابلين وترتبط بينهما خيوط المغزل. أغلق لتعيد العرض الرمزي إلى البداية.</p></details><div class="division-stage" role="img" aria-label="نموذج انتقال الجسيمين المركزيين إلى قطبين متقابلين وظهور خيوط المغزل"><div class="spindle"></div><div class="pole first"></div><div class="pole second"></div></div><p class="caption">كل علامة برتقالية تمثّل جسيمًا مركزيًا بصورة رمزية؛ الرسم ليس عدًّا لمريكزاته.</p></div>'''
    l.teach(5,'ماذا يتغير أثناء الانقسام؟','عند انقسام الخلية يتضاعف الجسيم المركزي، ثم ينتقل الجسيمان المركزيان إلى قطبين متقابلين وترتبط بينهما خيوط المغزل. يذكر الكتاب أن الخلايا النباتية لا تحتوي جسيمات مركزية، لكنها تحتوي مركزًا لتخليق النبيبات الدقيقة، كما توجد فيها خيوط دقيقة. لذلك لا يصح مساواة غياب الجسيم المركزي بغياب هيكل الخلية.',21,division)
    l.block('division-order','sortOrder',dict(title='رتّب تسلسل الجسيم المركزي',instruction='رتّب المراحل وفق تسلسل الشرح، من البداية إلى النهاية.',items=['يتضاعف الجسيم المركزي','ينتقل الجسيمان المركزيان إلى قطبين متقابلين','ترتبط بينهما خيوط المغزل']))
    l.tf('tf-plant','غياب الجسيمات المركزية في الخلايا النباتية يعني غياب الخيوط الدقيقة والنبيبات الدقيقة أيضًا.',False,'هذا استنتاج خاطئ. ص 21 تذكر مركزًا لتخليق النبيبات الدقيقة في الخلايا النباتية، وتذكر وجود خيوط دقيقة فيها.')
    l.q('q-spindle','ما الذي يربط الجسيمين المركزيين عند انتقالهما إلى قطبين متقابلين أثناء الانقسام؟',['خيوط المغزل','الإنزيمات المحلّلة','خيوط المايوسين وحدها','العصير الخلوي'],0,'خيوط المغزل هي المذكورة في ص 21. الإنزيمات المحلّلة تخص الهضم، والمايوسين يرتبط بالتقلص والانبساط، والعصير الخلوي ليس وصفًا لهذا الربط.')
    l.raw('<table class="compare"><thead><tr><th>التركيب</th><th>ما الذي يميّزه؟</th></tr></thead><tbody><tr><td>الخيوط الدقيقة</td><td>رقيقة ومستقيمة؛ الأكتين والمايوسين في عرض الكتاب، والتقلص والانبساط.</td></tr><tr><td>النبيبات الدقيقة</td><td>أنبوبية، بروتينها تيوبيولين؛ نقل المواد وحركة الكروموسومات وتركيب الأهداب والأسواط.</td></tr><tr><td>المريكز</td><td>أسطوانة من تسع مجموعات ثلاثية من النبيبات الدقيقة.</td></tr><tr><td>الجسيم المركزي</td><td>يحوي عادةً زوجًا من المريكزات، ويتضاعف عند الانقسام.</td></tr></tbody></table>')
    l.block('review-memory','memory',dict(title='طابق المصطلح بمفتاحه',pairs=[dict(a='الأكتين',b='بروتين خيوط الأكتين'),dict(a='تيوبيولين',b='بروتين النبيبات الدقيقة'),dict(a='المريكز',b='أسطوانة من تسع مجموعات ثلاثية'),dict(a='الجسيم المركزي',b='يحتوي عادةً زوجًا من المريكزات')]))
    l.block('review-flash','flashcards',dict(title='بطاقات الشبكة',cards=[dict(front='وظيفتان لهيكل الخلية',back='الدعامة والمحافظة على الشكل، والحركة وانتقال العضيات داخل الخلية.'),dict(front='النبيبات الدقيقة',back='تراكيب أنبوبية من تيوبيولين، أكبر من الخيوط الدقيقة.'),dict(front='٩ مجموعات × ٣ نبيبات',back='ترتيب المريكز الواحد؛ حاصل الضرب ٢٧ نبيبة.'),dict(front='النباتات بلا جسيمات مركزية: هل ينتهي الهيكل؟',back='لا. يوجد مركز لتخليق النبيبات الدقيقة، كما توجد خيوط دقيقة وفق ص 21.')]))
    l.block('review-balloons','balloonPop',dict(title='اختر الحقائق الصحيحة',prompt='اختر أو فرقّع العبارات الصحيحة عن هيكل الخلية.',seconds=40,correct=['هيكل الخلية يدعم شكلها','النبيبات الدقيقة مبنية من تيوبيولين','المريكز يحوي تسع مجموعات ثلاثية','للخلايا النباتية خيوط دقيقة'],wrong=['النبيبات الدقيقة أصغر من الخيوط الدقيقة','المريكز مكوّن من تسع نبيبات فقط','كل خلايا النبات تحوي زوجًا من المريكزات']))
    l.block('review-speed','speedQuiz',dict(title='مراجعة قصيرة',seconds=60,lives=3,questions=[dict(q='بروتين النبيبات الدقيقة:',options=['الأكتين','تيوبيولين','المايوسين'],answerIndex=1),dict(q='في كل مجموعة داخل المريكز:',options=['نبيبة واحدة','نبيبتان','ثلاث نبيبات'],answerIndex=2),dict(q='الجسيم المركزي يحوي عادةً:',options=['زوجًا من المريكزات','تسعة مريكزات','مريكزًا بلا نبيبات'],answerIndex=0),dict(q='الخيوط المرتبطة بالقطبين أثناء الانقسام:',options=['خيوط المغزل','خيوط المايوسين','لا توجد خيوط'],answerIndex=0)]))
    l.raw('<section class="summary"><h2>خريطة الفكرة</h2><ul><li>الشبكة تدعم الخلية وتشارك في حركتها ونقل العضيات.</li><li>الخيوط الدقيقة تختلف عن النبيبات الدقيقة في التركيب والوظائف.</li><li>الجسيم المركزي يحوي عادةً مريكزين؛ كل مريكز تسع مجموعات ثلاثية.</li><li>غياب الجسيم المركزي في النبات لا يعني غياب هيكل الخلية.</li></ul></section>')
    l.write('عد إلى مدينة الخلية: اشرح كيف يجمع هيكل الخلية بين الدعامة والحركة، ثم اذكر مثالًا لدور النبيبات الدقيقة.','اربط المحافظة على الشكل بالنقل أو الانقسام. استعمل المصطلحات بدل الاكتفاء بتشبيه المدينة.','يدعم هيكل الخلية شكلها، وتستفيد منه خلايا عديدة في الحركة وانتقال العضيات داخلها. والنبيبات الدقيقة من تيوبيولين، وتسهم مثلًا في حركة الكروموسومات أثناء الانقسام.')
    return l.finish('كيف تحافظ مدينة الخلية على شكلها وتتحرك المواد داخلها؟')

def build_kinetosome():
    l=Lesson('lesson-g12-bio-1-1-12','الجسيم الحركي','قاعدة صغيرة يرتبط بها الهدب أو السوط','21',25,['تحدّد موقع الجسيم الحركي عند قاعدة الهدب أو السوط','تقارن الجسيم الحركي بالمريكز دون الخلط بينهما','تربط اسم الجسيم القاعدي بدوره في حركة الأهداب والأسواط'],'الفجوات')
    l.block('hook','callout',dict(kind='info',text='تخيّل فرشاة دقيقة تتحرك على سطح خلية. إذا تتبعت أحد أهدابها إلى أسفله، فأي تركيب ستجد عند القاعدة؟ اكتشف الجسيم الحركي ثم عد لتفسّر أهمية هذا الموقع.'))
    l.block('discover','mysteryBoxes',dict(title='ثلاث مفاتيح قبل الاكتشاف',boxes=[dict(id='where',label='المكان',reveal='عند قاعدة الهدب أو السوط.'),dict(id='shape',label='التركيب',reveal='يشابه المريكزات في تركيبه.'),dict(id='name',label='الاسم الآخر',reveal='الجسيم القاعدي؛ الاسم يساعدك على تذكّر الموقع.')]))
    cilia='''<div class="lab"><h3>مختبر ١ · اتبع الهدب إلى قاعدته</h3><p class="hint">شغّل إضاءة القواعد البرتقالية ثم أوقف الحركة لتتأمل الموقع.</p><details class="base-toggle"><summary>افتح لإضاءة الجسيمات القاعدية</summary><p>لاحظ الأجزاء البرتقالية عند قواعد الأهداب.</p></details><details class="pause-toggle"><summary>افتح لإيقاف الحركة وتأمل الموقع</summary><p>أغلق هذه البطاقة لتعود الحركة التوضيحية.</p></details><div class="cilia-stage" role="img" aria-label="ثلاثة أهداب رمزية، عند قاعدة كل منها جسيم حركي برتقالي"><div class="membrane"></div><div class="cilium c1"></div><div class="cilium c2"></div><div class="cilium c3"></div><div class="base-body b1"></div><div class="base-body b2"></div><div class="base-body b3"></div><span class="under-label">الجسيم الحركي عند القاعدة · الخط الأزرق يمثّل الغشاء البلازمي</span></div><p class="caption">حركة تمثيلية للتوضيح؛ ليست محاكاة لآلية الضرب أو سرعته.</p></div>'''
    l.teach(1,'الموقع يفسّر الاسم','الجسيم الحركي تركيب يوجد عند قاعدة الهدب أو السوط في الخلايا التي تحمل أهدابًا أو أسواطًا. ويسمّى أيضًا الجسيم القاعدي. كلمة «قاعدي» هنا مفتاح للموقع، وليست اسمًا لعضية مختلفة.',21,cilia)
    l.block('fill-location','fillBlanks',dict(title='أكمل بطاقة الموقع',text='يوجد الجسيم الحركي عند *قاعدة* الهدب أو *السوط*، ويسمّى أيضًا الجسيم *القاعدي*.',caseSensitive=False))
    l.q('q-location','وجدت تركيبًا عند قاعدة هدب. أي اسم يوافق موقعه في هذا الدرس؟',['الجسيم الحركي','الجسيم الحالّ','النواة','البلاستيدة'],0,'الجسيم الحركي هو الموجود عند قاعدة الهدب أو السوط. الجسيم الحالّ يرتبط بالهضم، والنواة والبلاستيدة ليستا اسم القاعدة المذكورة في ص 21.')
    l.tf('tf-tip','يوجد الجسيم الحركي عند الطرف الحر للهدب بعيدًا عن قاعدته.',False,'الموقع الصحيح هو القاعدة. العبارة تخلط بين الطرف الحر وقاعدة اتصال الهدب بالخلية.')
    ringlab='''<div class="lab"><h3>مختبر ٢ · تركيب متشابه، موقع مختلف</h3><details><summary>قارن الجسيم الحركي بالمريكز</summary><div class="location-grid"><div class="location-card"><div class="mini-ring" role="img" aria-label="تسع مجموعات ثلاثية في مريكز"></div><h4>مريكز</h4><p>داخل الجسيم المركزي عادةً، كما درست في الدرس السابق.</p></div><div class="location-card"><div class="mini-ring" role="img" aria-label="تسع مجموعات ثلاثية في جسيم قاعدي"></div><h4>جسيم حركي</h4><p>عند قاعدة الهدب أو السوط.</p></div></div><p>المقطعان رسمان توضيحيان أصليان لفكرة التشابه في الشكل 1-14. التسع مجموعات الثلاثية هنا تخص المريكز والجسيم القاعدي؛ لا تُستعمل لوصف طول الهدب نفسه.</p></details></div>'''
    l.teach(2,'يشابه المريكز في التركيب','يشابه الجسيم الحركي المريكزات في تركيبه، كما يوضح الشكل 1-14. والمريكز الذي درستَه يتكوّن من مجموعات ثلاثية من النبيبات الدقيقة. تذكّر التشابه في التركيب، مع التمييز بين موضع الجسيم الحركي عند القاعدة وموضع المريكز في الجسيم المركزي.',21,ringlab)
    l.block('match-concepts','matching',dict(title='صل المصطلح بمفتاحه',pairs=[dict(left='الجسيم الحركي',right='يوجد عند قاعدة الهدب أو السوط'),dict(left='الجسيم القاعدي',right='اسم آخر للجسيم الحركي'),dict(left='المريكز',right='يشابهه الجسيم الحركي في التركيب'),dict(left='الجسيم المركزي',right='يحتوي عادةً زوجًا من المريكزات')]))
    l.block('drag-structure','dragWords',dict(title='ابنِ المقارنة',text='الجسيم الحركي يشابه *المريكزات* في التركيب، لكنه يقع عند *قاعدة* الهدب أو السوط.',extraWords=['الجسيمات الحالّة','قمة']))
    l.q('q-confusion','لماذا لا نسمّي الجسيم الحركي «جسيمًا حالًّا»؟',['لأن وظيفته وموقعه هنا مرتبطان بالأهداب والأسواط، لا بالهضم','لأنه يوجد داخل النواة','لأن الجسيم الحالّ هو نفسه المريكز','لأنه يحتوي عصيرًا خلويًا'],0,'تشابه بداية الاسمين لا يعني تطابقهما. الجسيم الحركي قاعدة مرتبطة بحركة الأهداب والأسواط، والحالّ يرتبط بالهضم. الخيارات الأخرى تنسب مواقع أو محتويات لا يذكرها هذا الدرس.')
    prediction='''<div class="lab prediction"><h3>توقّع ثم اكشف السبب</h3><p class="hint">أي ربط بين التركيب والوظيفة تدعمه الصفحة؟ افتح اختيارك.</p><details><summary>القاعدة مرتبطة بحركة الأهداب والأسواط</summary><p>صحيح. يذكر الكتاب أن للجسيم الحركي دورًا مهمًا في حركتها، وموقعه عند القاعدة يساعدك على تذكّر هذا الربط.</p></details><details><summary>القاعدة هي مركز الهضم داخل الخلية</summary><p>هذه وظيفة تربطها بالجسيمات الحالّة من الدرس السابق، لا بالجسيم الحركي.</p></details></div>'''
    l.teach(3,'قاعدة ترتبط بالحركة','للجسيم الحركي دور مهم في حركة الأهداب والأسواط. عند تلخيصه، اجمع ثلاثة مفاتيح: قاعدة، وتشابه مع المريكز، وحركة. لا يكفي ذكر الاسم وحده دون تحديد الموقع والوظيفة.',21,prediction)
    l.block('categorize','categorize',dict(title='فرّق الحركي عن الحالّ',groups=[dict(name='الجسيم الحركي',items=['قاعدة الهدب أو السوط','يشابه المريكز في التركيب','يسمّى الجسيم القاعدي','دور في حركة الأهداب والأسواط']),dict(name='الجسيم الحالّ: تذكّر الدرس السابق',items=['إنزيمات محلّلة','هضم داخل الخلية'])]))
    l.tf('tf-synonym','الجسيم القاعدي اسم آخر للجسيم الحركي.',True,'نعم؛ ص 21 تعطي هذا الاسم الآخر. لا تتعامل مع الاسمين بوصفهما تركيبين مختلفين.')
    l.q('q-function','أي وظيفة ترتبط بالجسيم الحركي في ص 21؟',['المشاركة في حركة الأهداب والأسواط','البناء الضوئي','هضم الدقائق الغذائية','تخزين العصير الخلوي'],0,'الوظيفة المذكورة هي دوره في حركة الأهداب والأسواط. البناء الضوئي يرتبط بالبلاستيدات، والهضم بالجسيمات الحالّة، والتخزين ليس وظيفة الجسيم الحركي في هذه الصفحة.')
    l.block('name-it','typeAnswer',dict(question='ما الاسم الآخر للجسيم الحركي؟',answers=['الجسيم القاعدي','جسيم قاعدي','القاعدي'],hint='اشتق الاسم من موضعه عند قاعدة الهدب أو السوط.',caseSensitive=False))
    l.raw('<table class="compare"><thead><tr><th>المفتاح</th><th>الجسيم الحركي</th></tr></thead><tbody><tr><td>الموقع</td><td>عند قاعدة الهدب أو السوط.</td></tr><tr><td>التركيب</td><td>يشابه المريكزات.</td></tr><tr><td>الدور</td><td>مهم في حركة الأهداب والأسواط.</td></tr><tr><td>الاسم الآخر</td><td>الجسيم القاعدي.</td></tr></tbody></table>')
    l.block('memory','memory',dict(title='طابق مفاتيح القاعدة',pairs=[dict(a='الموقع',b='قاعدة الهدب أو السوط'),dict(a='التركيب',b='مشابه للمريكز'),dict(a='الدور',b='حركة الأهداب والأسواط'),dict(a='الاسم الآخر',b='الجسيم القاعدي')]))
    l.block('flashcards','flashcards',dict(title='بطاقات المقارنة',cards=[dict(front='هل الجسيم القاعدي عضية أخرى؟',back='لا؛ هو اسم آخر للجسيم الحركي.'),dict(front='ما وجه الشبه مع المريكز؟',back='التركيب، كما يوضح الشكل 1-14.'),dict(front='كيف أميّز الحركي عن الحالّ؟',back='الحركي عند قاعدة الهدب أو السوط ومرتبط بحركتهما؛ الحالّ مرتبط بالهضم داخل الخلية.')]))
    l.block('speed','speedQuiz',dict(title='اختبار المفاتيح الأربعة',seconds=50,lives=3,questions=[dict(q='الجسيم الحركي عند:',options=['قاعدة الهدب','قمة الهدب','داخل النواة'],answerIndex=0),dict(q='يشابه في التركيب:',options=['البلاستيدة','المريكز','الجسيم الحالّ'],answerIndex=1),dict(q='اسمه الآخر:',options=['الجسيم القاعدي','الجسيم المركزي','الجدار الخلوي'],answerIndex=0),dict(q='يرتبط دوره بحركة:',options=['الأهداب والأسواط','العصير الخلوي','الإنزيمات المحلّلة'],answerIndex=0)]))
    l.raw('<section class="summary"><h2>احفظها في أربع كلمات</h2><p>قاعدة · مريكز · حركة · قاعدي</p></section>')
    l.write('عد إلى الهدب المتحرك: أين تجد الجسيم الحركي، وما وجه الشبه بينه وبين المريكز، وما دوره المذكور في الكتاب؟','اكتب جملتين أو ثلاثًا تربط الموقع والتركيب والوظيفة.','يوجد الجسيم الحركي عند قاعدة الهدب أو السوط، ويسمّى الجسيم القاعدي. يشابه المريكزات في التركيب، وله دور مهم في حركة الأهداب والأسواط.')
    return l.finish('إذا تتبعت الهدب إلى قاعدته، فما الذي تجده ولماذا يرتبط بالحركة؟')

def main():
    OUT.mkdir(parents=True,exist_ok=True)
    # Live server inventory: lesson 11 is cytoskeleton; lesson 12 is vacuoles.
    # Keep the two standalone design references, but import a combined lesson into 11 only.
    build_cytoskeleton(); build_kinetosome()
    cy=json.loads((OUT/'lesson-g12-bio-1-1-11.json').read_text())
    ki=json.loads((OUT/'lesson-g12-bio-1-1-12.json').read_text())
    blocks=[b for b in cy['blocks'] if b['id']!='reflection']
    for b in ki['blocks']:
        b['id']='ki-'+b['id']
        blocks.append(b)
    blocks[-1]['props']=dict(prompt='عد إلى مدينة الخلية والهدب المتحرك: كيف يحافظ هيكل الخلية على الشكل ويساعد على النقل، وأين يوجد الجسيم الحركي وما دوره؟',hint='اربط الدعامة والنقل بهيكل الخلية، ثم اذكر قاعدة الهدب أو السوط ودور الجسيم الحركي في الحركة.',sample='يدعم هيكل الخلية شكلها ويسهم في الحركة وانتقال العضيات داخلها. والنبيبات الدقيقة تشارك في النقل وحركة الكروموسومات. يوجد الجسيم الحركي عند قاعدة الهدب أو السوط، ويشابه المريكز في التركيب وله دور مهم في حركة الأهداب والأسواط.',minLength=60,maxLength=850,rows=6)
    html=cy['layout']['html']
    html=re.sub(r'<h2 class="closing-question">.*?</h2>','',html,flags=re.S)
    html=html.replace('<div class="slot"><div data-block="reflection"></div></div>','')
    html=re.sub(r'<footer class="closing">.*?</footer></div>$','',html,flags=re.S)
    html=html.replace(cy['blocks'][0]['props']['text'],cy['blocks'][0]['props']['text'])
    html=html.replace('شبكة تمنح الخلية دعامة وتفتح داخلها طرقًا للحركة','دعامة ونقل داخل الخلية، وقواعد لحركة الأهداب والأسواط')
    html=html.replace('35 دقيقة','50 دقيقة').replace('18 نشاطًا','32 نشاطًا')
    goals='<section class="objectives"><h2>بنهاية هذا الدرس ستكون قادرًا على أن</h2><ul><li>تربط هيكل الخلية بالدعامة والحركة ونقل العضيات.</li><li>تميّز الخيوط الدقيقة والنبيبات الدقيقة وترتيب المريكزات.</li><li>تفسّر دور الجسيم المركزي في الانقسام وموقع الجسيم الحركي ودوره.</li></ul></section>'
    html=re.sub(r'<section class="objectives">.*?</section>',goals,html,count=1,flags=re.S)
    extra=ki['layout']['html']
    extra=re.sub(r'^<div class="bio-lesson"[^>]*><header class="hero">.*?</header>','',extra,count=1,flags=re.S)
    extra=re.sub(r'<section class="objectives">.*?</section>','',extra,count=1,flags=re.S)
    for b in ki['blocks']:
        old=b['id'][3:]
        extra=extra.replace(f'data-block="{old}"',f'data-block="{b["id"]}"')
    for n in range(1,4):extra=extra.replace(f'<span class="section-num">{n:02d}</span>',f'<span class="section-num">{n+5:02d}</span>')
    extra=extra.replace('إذا تتبعت الهدب إلى قاعدته، فما الذي تجده ولماذا يرتبط بالحركة؟','كيف تجتمع دعامة الخلية ونقل المواد فيها مع حركة الهدب عند قاعدته؟')
    extra=extra.replace('أحسنت! أنهيت درس الجسيم الحركي','أحسنت! أنهيت هيكل الخلية والجسيم الحركي')
    html+='<div class="section-top"><span class="section-num">✦</span><h2>من هيكل الخلية إلى الجسيم الحركي</h2><span class="page-note">ص 21</span></div>'+extra
    content=dict(version=1,blocks=blocks,layout=dict(html=html,css=cy['layout']['css']))
    filename='lesson-g12-bio-1-1-11-complete.json'
    dest=OUT/filename;dest.write_text(json.dumps(content,ensure_ascii=False,indent=2)+'\n')
    lessons=[dict(id='lesson-g12-bio-1-1-11',title_ar='هيكل الخلية',unit_id='unit-g12-bio-1-1',filename=filename,pages='20–21',blocks=len(blocks),interactive_types=len({b['type'] for b in blocks if b['type']!='custom.callout'}),sha256=hashlib.sha256(dest.read_bytes()).hexdigest())]
    manifest=dict(version=2,scope='Combined pages 20-21 in existing cytoskeleton lesson 11; lesson 12 is vacuoles and is excluded',lessons=lessons)
    (OUT/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
    for item in lessons:print(item['id'],item['blocks'],'blocks',item['interactive_types'],'types')

if __name__=='__main__':main()
