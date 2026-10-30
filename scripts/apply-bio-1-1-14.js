require('dotenv').config();
const db = require('../config/database');

// ═══════════════════════════════════════════════════════════════
//  lesson-g12-bio-1-1-14 — النواة (Nucleus)
//  Source: كتاب علم الأحياء · ص 22
//  ملاحظة: ص 23–24 لم تُقرأ من الملف (OCR ناقص) — الدرس مبدئي
// ═══════════════════════════════════════════════════════════════
const blocks = [
  { id: 'intro', type: 'custom.callout', props: {
    kind: 'info',
    text: 'تمثل النواة أهم مكونات الخلية في الكائنات الحية ويعد وجودها اساسي للحياة حيث ان بقاء الخلية يعتمد على المبادلات الايضية المختلفة التي تم بين النواة والسايتوبلازم، والخلية التي تفقد نواتها تعيش لفترة قصيرة ثم تتحلل كما هو الحال في خلايا الدم الحمراء الناضجة.'
  }},
  { id: 'tf1', type: 'custom.trueFalse', props: {
    question: 'بقاء الخلية يعتمد على المبادلات الأيضية المختلفة بين النواة والسايتوبلازم.',
    answer: true,
    explanation: 'صحيح — نص الكتاب: «بقاء الخلية يعتمد على المبادلات الايضية المختلفة التي تم بين النواة والسايتوبلازم».'
  }},
  { id: 'tf2', type: 'custom.trueFalse', props: {
    question: 'الخلية التي تفقد نواتها تعيش لفترة طويلة من الزمن.',
    answer: false,
    explanation: 'خطأ — «الخلية التي تفقد نواتها تعيش لفترة قصيرة ثم تتحلل».'
  }},
  { id: 'q1', type: 'custom.quiz', props: {
    question: 'ما المثال الذي ورد في الكتاب على خلايا تفقد نواتها ثم تتحلل؟',
    options: ['خلايا الدم البيضاء', 'خلايا الدم الحمراء الناضجة', 'خلايا الدماغ', 'خلايا الجلد'],
    answerIndex: 1,
    explanation: '«كما هو الحال في خلايا الدم الحمراء الناضجة».'
  }},
  { id: 'q2', type: 'custom.quiz', props: {
    question: 'تُعدّ النواة:',
    options: ['من مكونات الخلية الثانوية', 'أهم مكونات الخلية في الكائنات الحية', 'مكوّناً غير ضروري للحياة', 'تركيباً يوجد في البكتيريا فقط'],
    answerIndex: 1,
    explanation: '«تمثل النواة أهم مكونات الخلية في الكائنات الحية».'
  }},
  { id: 'w', type: 'custom.writing', props: {
    prompt: 'اشرح لماذا تعيش الخلية التي تفقد نواتها لفترة قصيرة ثم تتحلل، مع ذكر المثال الذي ورد في الكتاب.',
    hint: 'اذكر العلاقة بين النواة والسايتوبلازم أولاً...',
    sample: 'لأن بقاء الخلية يعتمد على المبادلات الأيضية بين النواة والسايتوبلازم، فعند فقدان النواة تنقطع هذه المبادلات فتعيش الخلية لفترة قصيرة ثم تتحلل، كما هو الحال في خلايا الدم الحمراء الناضجة.',
    minLength: 40, maxLength: 300, rows: 4
  }},
  { id: 'div', type: 'divider' }
];

const html = `<div class="bio-nucleus">

  <header class="hero">
    <div class="hero-bg">
      <span class="b b1"></span><span class="b b2"></span><span class="b b3"></span>
      <span class="b b4"></span><span class="b b5"></span><span class="b b6"></span>
      <span class="b b7"></span><span class="b b8"></span><span class="b b9"></span>
    </div>
    <div class="hero-left">
      <div class="badge"><span class="dot"></span> الفصل الأول · الدرس 14</div>
      <h1 class="title"><span>النواة</span></h1>
      <p class="sub">(Nucleus)</p>
      <p class="desc">مركز التحكم في الخلية — أهم مكوناتها في الكائنات الحية</p>
      <div class="meta">
        <span class="chip">⏱ 25 دقيقة</span>
        <span class="chip">📖 ص 22</span>
        <span class="chip">🧬 السادس العلمي</span>
      </div>
    </div>
    <div class="hero-right">
      <div class="nucleus-hero">
        <div class="ring r1"></div>
        <div class="ring r2"></div>
        <div class="ring r3"></div>
        <div class="core">
          <div class="nucleolus"></div>
          <span class="chrom c1"></span>
          <span class="chrom c2"></span>
          <span class="chrom c3"></span>
          <span class="chrom c4"></span>
          <span class="pore p1"></span>
          <span class="pore p2"></span>
          <span class="pore p3"></span>
          <span class="pore p4"></span>
          <span class="pore p5"></span>
          <span class="pore p6"></span>
        </div>
      </div>
    </div>
  </header>

  <section class="band band-obj">
    <h2 class="band-title">🎯 أهداف الدرس</h2>
    <div class="obj-grid">
      <div class="obj-card"><b>١</b><p>يتعرف على النواة كأهم مكونات الخلية.</p></div>
      <div class="obj-card"><b>٢</b><p>يفهم دور النواة في بقاء الخلية.</p></div>
      <div class="obj-card"><b>٣</b><p>يستنتج سبب تحلل الخلية بعد فقدان نواتها.</p></div>
    </div>
  </section>

  <section class="band band-book">
    <h2 class="band-title">📖 من الكتاب</h2>
    <div data-block="intro"></div>
  </section>

  <section class="band band-diagram">
    <h2 class="band-title">🧬 تركيب النواة</h2>
    <p class="band-desc">اضغط على أي جزء لتتعرف عليه.</p>
    <div class="diagram">
      <div class="diagram-nucleus">
        <div class="dn-envelope"></div>
        <div class="dn-cytoplasm"></div>
        <div class="dn-nucleolus"></div>
        <span class="dn-chrom ch1"></span>
        <span class="dn-chrom ch2"></span>
        <span class="dn-chrom ch3"></span>
        <span class="dn-pore pp1"></span>
        <span class="dn-pore pp2"></span>
        <span class="dn-pore pp3"></span>
        <span class="dn-pore pp4"></span>
      </div>
      <div class="labels">
        <div class="lab-row lr-env"><span class="li"></span> الغلاف النووي</div>
        <div class="lab-row lr-nuc"><span class="li"></span> النوية</div>
        <div class="lab-row lr-chr"><span class="li"></span> الكروماتين</div>
        <div class="lab-row lr-por"><span class="li"></span> الثقوب النووية</div>
      </div>
    </div>
  </section>

  <section class="band band-lab">
    <h2 class="band-title">🧪 توقّع ثم اكتشف</h2>
    <p class="band-q">ماذا يحدث لخلية تفقد نواتها؟</p>
    <details class="pl">
      <summary>١) تكبر وتصبح أقوى</summary>
      <div class="ans no">لا — لا تكبر ولا تقوى، بل تفقد القدرة على أداء وظائفها.</div>
    </details>
    <details class="pl">
      <summary>٢) تعيش لفترة قصيرة ثم تتحلل</summary>
      <div class="ans ok">إجابة صحيحة! هذا ما ورد في الكتاب: «الخلية التي تفقد نواتها تعيش لفترة قصيرة ثم تتحلل».</div>
    </details>
    <details class="pl">
      <summary>٣) تتحول إلى نوع آخر من الخلايا</summary>
      <div class="ans no">لا — الخلية لا تتحول إلى نوع آخر، بل تتوقف عن العمل ثم تتحلل.</div>
    </details>
  </section>

  <section class="band band-tf">
    <h2 class="band-title">✔️ صَحّ أَمْ خَطَأ</h2>
    <div data-block="tf1"></div>
    <div data-block="tf2"></div>
  </section>

  <section class="band band-quiz">
    <h2 class="band-title">📝 اخْتَبِرْ فَهْمَك</h2>
    <div data-block="q1"></div>
    <div data-block="q2"></div>
  </section>

  <section class="band band-write">
    <h2 class="band-title">✍️ نَشَاطٌ كِتَابِيّ</h2>
    <div data-block="w"></div>
  </section>

  <div data-block="div"></div>

  <footer class="closing">
    <div class="closing-icon">🧬</div>
    <div class="closing-text">أحسنت! أتممت درس النواة</div>
    <div class="closing-sub">الدرس التالي: مقارنة بين الخلية النباتية والحيوانية</div>
  </footer>

</div>`;

const css = `.lesson-custom-scope .bio-nucleus{--em:#059669;--em-d:#047857;--gold:#d4af37;--violet:#8b5cf6;--sky:#0ea5e9;--ink:#0f172a;width:100%;max-width:100%;margin:0;padding:0 0 3rem;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;color:var(--ink);line-height:1.75;direction:rtl}

.lesson-custom-scope .bio-nucleus .hero{position:relative;overflow:hidden;display:grid;grid-template-columns:1.3fr 1fr;align-items:center;gap:2rem;padding:3rem 2rem;background:linear-gradient(135deg,#0f172a 0%,#4c1d95 40%,#0f766e 80%,#0f172a 100%);color:#fff;border-radius:1.5rem;box-shadow:0 20px 60px rgba(15,23,42,.4);margin-bottom:2rem;min-height:340px}
.lesson-custom-scope .bio-nucleus .hero-bg{position:absolute;inset:0;pointer-events:none}
.lesson-custom-scope .bio-nucleus .b{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(167,243,208,.5),transparent 70%);animation:bf 12s ease-in-out infinite}
.lesson-custom-scope .bio-nucleus .b1{width:40px;height:40px;top:15%;left:8%}
.lesson-custom-scope .bio-nucleus .b2{width:60px;height:60px;top:60%;left:18%;animation-delay:1s;background:radial-gradient(circle,rgba(252,211,77,.4),transparent 70%)}
.lesson-custom-scope .bio-nucleus .b3{width:30px;height:30px;top:80%;left:6%;animation-delay:2s}
.lesson-custom-scope .bio-nucleus .b4{width:50px;height:50px;top:25%;left:32%;animation-delay:3s;background:radial-gradient(circle,rgba(196,181,253,.4),transparent 70%)}
.lesson-custom-scope .bio-nucleus .b5{width:20px;height:20px;top:70%;left:40%;animation-delay:4s}
.lesson-custom-scope .bio-nucleus .b6{width:70px;height:70px;top:12%;right:22%;animation-delay:5s;background:radial-gradient(circle,rgba(249,168,212,.3),transparent 70%)}
.lesson-custom-scope .bio-nucleus .b7{width:35px;height:35px;bottom:15%;right:12%;animation-delay:6s}
.lesson-custom-scope .bio-nucleus .b8{width:45px;height:45px;top:45%;left:55%;animation-delay:7s;background:radial-gradient(circle,rgba(252,211,77,.35),transparent 70%)}
.lesson-custom-scope .bio-nucleus .b9{width:25px;height:25px;top:8%;left:60%;animation-delay:8s}
@keyframes bf{0%,100%{transform:translate(0,0) scale(1);opacity:.3}50%{transform:translate(-15px,-20px) scale(1.2);opacity:.7}}

.lesson-custom-scope .bio-nucleus .hero-left{position:relative;z-index:2}
.lesson-custom-scope .bio-nucleus .badge{display:inline-flex;align-items:center;gap:.4rem;padding:.4rem 1.1rem;background:linear-gradient(135deg,var(--gold),#f59e0b);color:#451a03;border-radius:999px;font-size:.8rem;font-weight:700;margin-bottom:1rem;box-shadow:0 6px 18px rgba(212,175,55,.5)}
.lesson-custom-scope .bio-nucleus .dot{width:8px;height:8px;border-radius:50%;background:#fff;box-shadow:0 0 10px #fff;animation:bd 1.5s ease-in-out infinite}
@keyframes bd{0%,100%{opacity:1}50%{opacity:.35}}
.lesson-custom-scope .bio-nucleus .title{font-family:"Amiri Quran","Traditional Arabic",serif;font-size:3.2rem;font-weight:800;margin:0 0 .5rem;line-height:1.2}
.lesson-custom-scope .bio-nucleus .title span{background:linear-gradient(135deg,#fef3c7,#5eead4,#c4b5fd,#fef3c7);background-size:300% auto;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:sh 6s linear infinite}
@keyframes sh{to{background-position:300% center}}
.lesson-custom-scope .bio-nucleus .sub{font-size:1.1rem;color:rgba(255,255,255,.7);font-style:italic;margin:0 0 .75rem}
.lesson-custom-scope .bio-nucleus .desc{font-size:1.05rem;color:rgba(255,255,255,.85);margin:0 0 1.25rem;max-width:38rem}
.lesson-custom-scope .bio-nucleus .meta{display:flex;flex-wrap:wrap;gap:.5rem}
.lesson-custom-scope .bio-nucleus .chip{display:inline-flex;align-items:center;gap:.4rem;padding:.4rem .9rem;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);border-radius:999px;font-size:.82rem;color:#fff;backdrop-filter:blur(8px)}

.lesson-custom-scope .bio-nucleus .hero-right{position:relative;z-index:2;display:flex;justify-content:center;align-items:center;min-height:280px}
.lesson-custom-scope .bio-nucleus .nucleus-hero{position:relative;width:260px;height:260px;animation:nf 6s ease-in-out infinite}
@keyframes nf{0%,100%{transform:scale(1)}50%{transform:scale(1.04)}}
.lesson-custom-scope .bio-nucleus .ring{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);border-radius:50%;border:2px solid;opacity:.4}
.lesson-custom-scope .bio-nucleus .ring.r1{width:260px;height:260px;border-color:rgba(5,150,105,.5);animation:rr 14s linear infinite}
.lesson-custom-scope .bio-nucleus .ring.r2{width:220px;height:220px;border-color:rgba(139,92,246,.5);border-style:dashed;animation:rr 20s linear infinite reverse}
.lesson-custom-scope .bio-nucleus .ring.r3{width:180px;height:180px;border-color:rgba(251,191,36,.5);animation:rr 26s linear infinite}
@keyframes rr{from{transform:translate(-50%,-50%) rotate(0)}to{transform:translate(-50%,-50%) rotate(360deg)}}

.lesson-custom-scope .bio-nucleus .core{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:160px;height:160px;border-radius:50%;background:radial-gradient(circle at 35% 30%,rgba(167,243,208,.8),#34d399 55%,#047857);border:3px solid rgba(4,120,87,.7);box-shadow:0 0 40px rgba(16,185,129,.7),inset -6px -6px 20px rgba(4,120,87,.5)}
.lesson-custom-scope .bio-nucleus .nucleolus{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:44px;height:44px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fcd34d,#b45309);box-shadow:0 0 24px rgba(212,175,55,.9);animation:np 2.5s ease-in-out infinite}
@keyframes np{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-50%) scale(1.1)}}
.lesson-custom-scope .bio-nucleus .chrom{position:absolute;height:4px;border-radius:2px;background:linear-gradient(90deg,#7c2d12,#451a03);opacity:.75;animation:cw 4s ease-in-out infinite}
.lesson-custom-scope .bio-nucleus .chrom.c1{width:50px;top:32%;left:22%;transform:rotate(30deg);animation-delay:0s}
.lesson-custom-scope .bio-nucleus .chrom.c2{width:44px;bottom:30%;right:22%;transform:rotate(-40deg);animation-delay:.6s}
.lesson-custom-scope .bio-nucleus .chrom.c3{width:38px;top:22%;right:26%;transform:rotate(70deg);animation-delay:1.2s}
.lesson-custom-scope .bio-nucleus .chrom.c4{width:46px;bottom:24%;left:24%;transform:rotate(-20deg);animation-delay:1.8s}
@keyframes cw{0%,100%{transform:rotate(0) scaleX(1)}50%{transform:rotate(20deg) scaleX(.95)}}
.lesson-custom-scope .bio-nucleus .pore{position:absolute;width:10px;height:10px;border-radius:50%;background:radial-gradient(circle,#fef3c7,#f59e0b);box-shadow:0 0 12px rgba(245,158,11,.9)}
.lesson-custom-scope .bio-nucleus .pore.p1{top:-4px;left:50%;transform:translateX(-50%)}
.lesson-custom-scope .bio-nucleus .pore.p2{bottom:-4px;left:50%;transform:translateX(-50%)}
.lesson-custom-scope .bio-nucleus .pore.p3{top:50%;left:-4px;transform:translateY(-50%)}
.lesson-custom-scope .bio-nucleus .pore.p4{top:50%;right:-4px;transform:translateY(-50%)}
.lesson-custom-scope .bio-nucleus .pore.p5{top:20%;right:12%}
.lesson-custom-scope .bio-nucleus .pore.p6{bottom:20%;left:12%}

.lesson-custom-scope .bio-nucleus .band{padding:2rem 2rem;margin:1.75rem 0;border-radius:1.25rem}
.lesson-custom-scope .bio-nucleus .band-title{font-size:1.4rem;color:var(--em-d);margin:0 0 1rem;font-weight:800}
.lesson-custom-scope .bio-nucleus .band-desc{font-size:1rem;color:#475569;margin:0 0 1.25rem}
.lesson-custom-scope .bio-nucleus .band-q{font-size:1.05rem;font-weight:600;color:#334155;margin:0 0 1rem}

.lesson-custom-scope .bio-nucleus .band-obj{background:linear-gradient(135deg,#f0fdf4 0%,#ecfdf5 100%);border:1px solid rgba(5,150,105,.15)}
.lesson-custom-scope .bio-nucleus .obj-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1rem;margin-top:1rem}
.lesson-custom-scope .bio-nucleus .obj-card{background:#fff;border-radius:1rem;padding:1.1rem;border:2px solid rgba(5,150,105,.2);display:flex;gap:.75rem;align-items:flex-start;transition:transform .25s}
.lesson-custom-scope .bio-nucleus .obj-card:hover{transform:translateY(-4px);box-shadow:0 12px 28px rgba(5,150,105,.15)}
.lesson-custom-scope .bio-nucleus .obj-card b{flex:none;width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,var(--em),var(--em-d));color:#fff;display:flex;align-items:center;justify-content:center;font-size:1rem;font-family:"Amiri Quran",serif}
.lesson-custom-scope .bio-nucleus .obj-card p{margin:0;font-size:.94rem;color:#334155}

.lesson-custom-scope .bio-nucleus .band-book{background:linear-gradient(135deg,#fef3c7 0%,#fde68a 100%);border:1px solid rgba(212,175,55,.4)}

.lesson-custom-scope .bio-nucleus .band-diagram{background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%);color:#fff;border:1px solid rgba(148,163,184,.3);box-shadow:0 20px 50px rgba(15,23,42,.4)}
.lesson-custom-scope .bio-nucleus .band-diagram .band-title{color:#fef3c7}
.lesson-custom-scope .bio-nucleus .band-diagram .band-desc{color:rgba(255,255,255,.75)}
.lesson-custom-scope .bio-nucleus .diagram{display:grid;grid-template-columns:auto 1fr;gap:2rem;align-items:center;padding:1rem}
.lesson-custom-scope .bio-nucleus .diagram-nucleus{position:relative;width:220px;height:220px}
.lesson-custom-scope .bio-nucleus .dn-envelope{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 40% 30%,rgba(191,219,254,.5),rgba(59,130,246,.3));border:3px solid rgba(96,165,250,.8);box-shadow:inset 0 0 30px rgba(96,165,250,.5),0 0 40px rgba(96,165,250,.4)}
.lesson-custom-scope .bio-nucleus .dn-cytoplasm{position:absolute;inset:14px;border-radius:50%;background:radial-gradient(circle at 40% 30%,rgba(224,242,254,.6),rgba(147,197,253,.3))}
.lesson-custom-scope .bio-nucleus .dn-nucleolus{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:56px;height:56px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fcd34d,#b45309);box-shadow:0 0 24px rgba(212,175,55,.8);animation:np 2.5s ease-in-out infinite}
.lesson-custom-scope .bio-nucleus .dn-chrom{position:absolute;height:5px;border-radius:3px;background:linear-gradient(90deg,#7c2d12,#451a03);opacity:.8}
.lesson-custom-scope .bio-nucleus .dn-chrom.ch1{width:70px;top:32%;left:14%;transform:rotate(25deg)}
.lesson-custom-scope .bio-nucleus .dn-chrom.ch2{width:60px;bottom:32%;right:14%;transform:rotate(-35deg)}
.lesson-custom-scope .bio-nucleus .dn-chrom.ch3{width:55px;top:20%;right:20%;transform:rotate(60deg)}
.lesson-custom-scope .bio-nucleus .dn-pore{position:absolute;width:11px;height:11px;border-radius:50%;background:radial-gradient(circle,#fef3c7,#f59e0b);box-shadow:0 0 12px rgba(245,158,11,.9);animation:pp 3s ease-in-out infinite}
.lesson-custom-scope .bio-nucleus .dn-pore.pp1{top:-5px;left:50%;transform:translateX(-50%)}
.lesson-custom-scope .bio-nucleus .dn-pore.pp2{bottom:-5px;left:50%;transform:translateX(-50%);animation-delay:.7s}
.lesson-custom-scope .bio-nucleus .dn-pore.pp3{top:50%;left:-5px;transform:translateY(-50%);animation-delay:1.4s}
.lesson-custom-scope .bio-nucleus .dn-pore.pp4{top:50%;right:-5px;transform:translateY(-50%);animation-delay:2.1s}
@keyframes pp{0%,100%{filter:brightness(1)}50%{filter:brightness(1.4)}}

.lesson-custom-scope .bio-nucleus .labels{display:flex;flex-direction:column;gap:.75rem}
.lesson-custom-scope .bio-nucleus .lab-row{display:flex;align-items:center;gap:.75rem;padding:.65rem .9rem;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.15);border-radius:.75rem;backdrop-filter:blur(6px);font-size:.95rem;color:#fff;transition:transform .25s,background .25s}
.lesson-custom-scope .bio-nucleus .lab-row:hover{transform:translateX(-6px);background:rgba(255,255,255,.14)}
.lesson-custom-scope .bio-nucleus .li{width:14px;height:14px;border-radius:4px}
.lesson-custom-scope .bio-nucleus .lr-env .li{background:linear-gradient(135deg,#3b82f6,#1d4ed8)}
.lesson-custom-scope .bio-nucleus .lr-nuc .li{background:linear-gradient(135deg,#fbbf24,#b45309)}
.lesson-custom-scope .bio-nucleus .lr-chr .li{background:linear-gradient(135deg,#7c2d12,#451a03)}
.lesson-custom-scope .bio-nucleus .lr-por .li{background:radial-gradient(circle,#fef3c7,#f59e0b)}

.lesson-custom-scope .bio-nucleus .band-lab{background:linear-gradient(135deg,#f5f3ff 0%,#ede9fe 100%);border:1px solid rgba(139,92,246,.25)}
.lesson-custom-scope .bio-nucleus .pl{margin:.5rem 0}
.lesson-custom-scope .bio-nucleus .pl summary{list-style:none;cursor:pointer;padding:.85rem 1rem;background:#fff;border:2px solid rgba(139,92,246,.25);border-radius:.85rem;font-weight:700;font-size:1rem;transition:border-color .2s,transform .2s;position:relative;padding-left:2.5rem}
.lesson-custom-scope .bio-nucleus .pl summary::-webkit-details-marker{display:none}
.lesson-custom-scope .bio-nucleus .pl summary::before{content:'?';position:absolute;left:.85rem;top:50%;transform:translateY(-50%);width:22px;height:22px;border-radius:50%;background:var(--violet);color:#fff;display:flex;align-items:center;justify-content:center;font-size:.85rem;font-weight:800}
.lesson-custom-scope .bio-nucleus .pl summary:hover{border-color:var(--violet);transform:translateY(-2px)}
.lesson-custom-scope .bio-nucleus .pl[open] summary{background:linear-gradient(135deg,#8b5cf6,#6d28d9);color:#fff;border-color:transparent}
.lesson-custom-scope .bio-nucleus .pl[open] summary::before{background:#fff;color:var(--violet)}
.lesson-custom-scope .bio-nucleus .ans{padding:.85rem 1rem;margin-top:.5rem;border-radius:.75rem;font-size:.95rem;animation:pop .3s ease}
.lesson-custom-scope .bio-nucleus .ans.ok{background:linear-gradient(135deg,#dcfce7,#bbf7d0);border:1px solid rgba(22,101,52,.3);color:#166534;font-weight:600}
.lesson-custom-scope .bio-nucleus .ans.no{background:linear-gradient(135deg,#fee2e2,#fecaca);border:1px solid rgba(153,27,27,.3);color:#991b1b}
@keyframes pop{from{opacity:0;transform:translateY(.3rem)}to{opacity:1;transform:none}}

.lesson-custom-scope .bio-nucleus .band-tf{background:linear-gradient(135deg,#f0fdf4 0%,#ecfdf5 100%);border:1px solid rgba(5,150,105,.15)}
.lesson-custom-scope .bio-nucleus .band-quiz{background:linear-gradient(135deg,#eff6ff 0%,#dbeafe 100%);border:1px solid rgba(14,165,233,.2)}
.lesson-custom-scope .bio-nucleus .band-write{background:linear-gradient(135deg,#fef3c7 0%,#fde68a 100%);border:1px solid rgba(212,175,55,.4)}

.lesson-custom-scope .bio-nucleus .closing{text-align:center;margin-top:2.5rem;padding:2.5rem 1rem;background:linear-gradient(135deg,#0ea5e9 0%,#8b5cf6 50%,#047857 100%);border-radius:1.25rem;color:#fef3c7;box-shadow:0 12px 30px rgba(5,150,105,.35)}
.lesson-custom-scope .bio-nucleus .closing-icon{font-size:3rem;margin-bottom:.5rem;display:inline-block;animation:cf 3s ease-in-out infinite}
@keyframes cf{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-8px) rotate(8deg)}}
.lesson-custom-scope .bio-nucleus .closing-text{font-size:1.3rem;font-weight:800}
.lesson-custom-scope .bio-nucleus .closing-sub{font-size:.95rem;opacity:.9;margin-top:.35rem}

@media(max-width:1024px){
  .lesson-custom-scope .bio-nucleus .hero{grid-template-columns:1fr;padding:2rem 1.25rem}
  .lesson-custom-scope .bio-nucleus .title{font-size:2.2rem}
  .lesson-custom-scope .bio-nucleus .obj-grid{grid-template-columns:1fr}
  .lesson-custom-scope .bio-nucleus .diagram{grid-template-columns:1fr;justify-items:center}
  .lesson-custom-scope .bio-nucleus .band{padding:1.25rem 1rem}
}`;

const payload = JSON.stringify({
  version: 1, blocks,
  layout: { html, css },
  i18n: { ar: { blocks, layout: { html, css } } }
});

(async () => {
  const id = 'lesson-g12-bio-1-1-14';
  const [r] = await db.query(
    `UPDATE school_lessons SET content_json = ?, content_json_published = ?,
       status = 'published', has_custom_layout = 1, exercise_block_count = 4,
       published_at = COALESCE(published_at, NOW()) WHERE id = ?`,
    [payload, payload, id]
  );
  console.log('✓ Updated', r.affectedRows, 'row for', id);
  console.log('✓ Payload size:', (payload.length / 1024).toFixed(1), 'KB');
  const [c] = await db.query(
    'SELECT id, status, has_custom_layout, exercise_block_count, JSON_LENGTH(content_json_published, "$.blocks") AS nb, LENGTH(content_json_published) AS len FROM school_lessons WHERE id = ?',
    [id]
  );
  console.log('✓ Verified:', c[0]);
  process.exit(0);
})().catch(e => { console.error('✗ FAILED:', e.message); process.exit(1); });
