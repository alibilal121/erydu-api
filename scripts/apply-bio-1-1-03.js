require('dotenv').config();
const db = require('../config/database');

const blocks = [
  { id: 'intro', type: 'custom.callout', props: {
    kind: 'info',
    text: '🧬 تستند نظرية الخلية إلى العمل الذي قدمه كل من ماثياس شلايدن (M. Schleidin) وتيودور شوان (T. Schwann).'
  }},
  { id: 'p1', type: 'custom.callout', props: {
    kind: 'tip',
    text: '١) جميع الكائنات الحية تتكون من خلايا.'
  }},
  { id: 'p2', type: 'custom.callout', props: {
    kind: 'tip',
    text: '٢) الخلايا هي الوحدات الأساسية التركيبية والوظيفية للكائنات الحية.'
  }},
  { id: 'p3', type: 'custom.callout', props: {
    kind: 'tip',
    text: '٣) الخلايا تنشأ من خلايا أخرى من خلال انقسامها.'
  }},
  { id: 'tf1', type: 'custom.trueFalse', props: {
    question: 'جميع الكائنات الحية تتكون من خلايا.',
    answer: true,
    explanation: 'صحيح — هذا هو المبدأ الأول من مبادئ نظرية الخلية.'
  }},
  { id: 'tf2', type: 'custom.trueFalse', props: {
    question: 'الخلايا هي الوحدات الأساسية التركيبية والوظيفية للكائنات الحية.',
    answer: true,
    explanation: 'صحيح — هذا هو المبدأ الثاني.'
  }},
  { id: 'tf3', type: 'custom.trueFalse', props: {
    question: 'تتكون الخلايا من مواد غير حية بطريقة تلقائية.',
    answer: false,
    explanation: 'خطأ — الخلايا تنشأ من خلايا أخرى من خلال انقسامها.'
  }},
  { id: 'tf4', type: 'custom.trueFalse', props: {
    question: 'ماثياس شلايدن وتيودور شوان هما العالمان اللذان ساهمت أعمالهما في تأسيس نظرية الخلية.',
    answer: true,
    explanation: 'صحيح — نظرية الخلية تستند إلى العمل الذي قدمه كل منهما.'
  }},
  { id: 'q1', type: 'custom.quiz', props: {
    question: 'على العمل الذي قدمه أي عالمين تستند نظرية الخلية؟',
    options: ['ليفنهوك وهوك', 'براون وليفنهوك', 'ماثياس شلايدن وتيودور شوان', 'شوان وهوك'],
    answerIndex: 2,
    explanation: 'نظرية الخلية تستند إلى العمل الذي قدمه ماثياس شلايدن وتيودور شوان.'
  }},
  { id: 'q2', type: 'custom.quiz', props: {
    question: 'الخلايا تنشأ من خلايا أخرى من خلال:',
    options: ['التحلل', 'الانقسام', 'الاندماج', 'الانفجار'],
    answerIndex: 1,
    explanation: 'الخلايا تنشأ من خلايا أخرى من خلال انقسامها.'
  }},
  { id: 'q3', type: 'custom.quiz', props: {
    question: 'الخلايا هي الوحدات:',
    options: [
      'الكيميائية فقط',
      'الأساسية التركيبية والوظيفية للكائنات الحية',
      'الفرعية فقط',
      'الغير ضرورية للكائن الحي'
    ],
    answerIndex: 1,
    explanation: 'الخلايا هي الوحدات الأساسية التركيبية والوظيفية للكائنات الحية.'
  }},
  { id: 'w', type: 'custom.writing', props: {
    prompt: 'اذكر مبادئ نظرية الخلية الثلاثة.',
    hint: 'المبدأ الأول: ... المبدأ الثاني: ... المبدأ الثالث: ...',
    sample: 'المبدأ الأول: جميع الكائنات الحية تتكون من خلايا. المبدأ الثاني: الخلايا هي الوحدات الأساسية التركيبية والوظيفية للكائنات الحية. المبدأ الثالث: الخلايا تنشأ من خلايا أخرى من خلال انقسامها.',
    minLength: 40, maxLength: 400, rows: 5
  }},
  { id: 'div', type: 'divider' }
];

const html = `<div class="bio-theory">

  <!-- ══════ HERO ══════ -->
  <header class="hero">
    <div class="hero-bg-particles">
      <span class="particle p1"></span><span class="particle p2"></span><span class="particle p3"></span>
      <span class="particle p4"></span><span class="particle p5"></span><span class="particle p6"></span>
      <span class="particle p7"></span><span class="particle p8"></span><span class="particle p9"></span>
      <span class="particle p10"></span><span class="particle p11"></span><span class="particle p12"></span>
    </div>

    <div class="hero-cells">
      <div class="big-cell">
        <div class="cell-ring r-out"></div>
        <div class="cell-ring r-mid"></div>
        <div class="cell-membrane"></div>
        <div class="cell-cytoplasm"></div>
        <div class="nucleus-core"></div>
        <div class="nucleus-ring n1"></div>
        <div class="nucleus-ring n2"></div>
        <div class="chromatin c1"></div>
        <div class="chromatin c2"></div>
        <div class="chromatin c3"></div>
        <div class="organelle mito-1"></div>
        <div class="organelle mito-2"></div>
        <div class="organelle mito-3"></div>
        <div class="organelle vacuole-1"></div>
        <div class="organelle golgi-1"></div>
        <div class="ribosome rs1"></div><div class="ribosome rs2"></div>
        <div class="ribosome rs3"></div><div class="ribosome rs4"></div>
        <div class="ribosome rs5"></div><div class="ribosome rs6"></div>
      </div>
      <div class="orbit orbit-1"><div class="orbiter"></div></div>
      <div class="orbit orbit-2"><div class="orbiter em"></div></div>
      <div class="orbit orbit-3"><div class="orbiter gold"></div></div>
    </div>

    <div class="chapter-badge">
      <span class="badge-dot"></span>
      الفصل الأول · الدرس 3
    </div>
    <h1 class="hero-title">نظرية الخلية</h1>
    <p class="hero-sub">الأساس العلمي لدراسة الكائنات الحية</p>
    <div class="hero-meta">
      <span>⏱ 25 دقيقة</span>
      <span>📖 ص 9</span>
      <span>🧬 السادس العلمي</span>
    </div>

    <div class="hero-glow-orb g1"></div>
    <div class="hero-glow-orb g2"></div>
  </header>

  <!-- ══════ OBJECTIVES ══════ -->
  <section class="section objectives">
    <h2 class="section-title"><span class="title-ico">🎯</span> أهداف الدرس</h2>
    <ol class="obj-list">
      <li>يتعرف على العالِمين اللذين تستند إليهما نظرية الخلية.</li>
      <li>يذكر مبادئ نظرية الخلية الثلاثة.</li>
      <li>يفهم أن الخلايا تنشأ من خلايا أخرى بالانقسام.</li>
    </ol>
  </section>

  <!-- ══════ THE TWO SCIENTISTS ══════ -->
  <section class="section scientists-section">
    <h2 class="section-title"><span class="title-ico">👨‍🔬</span> العالمان اللذان تستند إليهما نظرية الخلية</h2>
    <div class="scientists-row">

      <div class="sci-card sci-schleiden">
        <div class="sci-glow"></div>
        <div class="sci-portrait">
          <div class="sci-head"></div>
          <div class="sci-body"></div>
          <div class="sci-hair"></div>
          <div class="sci-plant">
            <div class="plant-pot"></div>
            <div class="plant-stem"></div>
            <div class="plant-leaf lf1"></div>
            <div class="plant-leaf lf2"></div>
            <div class="plant-flower"></div>
          </div>
        </div>
        <h3>ماثياس شلايدن</h3>
        <p class="sci-latin">M. Schleidin</p>
        <p class="sci-year">١٨٣٨</p>
        <div class="sci-tag">🌿 عالم النبات</div>
      </div>

      <div class="sci-plus">
        <div class="plus-line v"></div>
        <div class="plus-line h"></div>
      </div>

      <div class="sci-card sci-schwann">
        <div class="sci-glow"></div>
        <div class="sci-portrait">
          <div class="sci-head"></div>
          <div class="sci-body"></div>
          <div class="sci-hair"></div>
          <div class="sci-animal">
            <div class="animal-body"></div>
            <div class="animal-head"></div>
            <div class="animal-tail"></div>
            <div class="animal-leg la1"></div>
            <div class="animal-leg la2"></div>
          </div>
        </div>
        <h3>تيودور شوان</h3>
        <p class="sci-latin">T. Schwann</p>
        <p class="sci-year">١٨٣٩</p>
        <div class="sci-tag">🐸 عالم الحيوان</div>
      </div>

    </div>
  </section>

  <!-- ══════ PRINCIPLES (3 CARDS) ══════ -->
  <section class="section principles-section">
    <h2 class="section-title"><span class="title-ico">📜</span> مبادئ نظرية الخلية</h2>
    <p class="section-desc">تستند نظرية الخلية إلى العمل الذي قدمه كل من ماثياس شلايدن وتيودور شوان.</p>

    <div class="principles">

      <div class="principle-card p-1">
        <div class="pc-shapes">
          <div class="mini-cell mc1"></div>
          <div class="mini-cell mc2"></div>
          <div class="mini-cell mc3"></div>
          <div class="mini-cell mc4"></div>
          <div class="mini-cell mc5"></div>
          <div class="mini-cell mc6"></div>
        </div>
        <div class="pc-num">١</div>
        <h3 class="pc-title">جميع الكائنات الحية تتكون من خلايا</h3>
        <p class="pc-desc">من أصغر البكتيريا إلى أكبر الحيوانات — كل كائن حي مبني من خلايا.</p>
      </div>

      <div class="principle-card p-2">
        <div class="pc-shapes">
          <div class="unit-cell">
            <div class="uc-nucleus"></div>
            <div class="uc-mito m-a"></div>
            <div class="uc-mito m-b"></div>
            <div class="uc-vacuole"></div>
          </div>
          <div class="uc-arrow">←</div>
          <div class="uc-tool">
            <div class="tool-wrench"></div>
            <div class="tool-gear"></div>
          </div>
        </div>
        <div class="pc-num">٢</div>
        <h3 class="pc-title">الخلايا هي الوحدات الأساسية التركيبية والوظيفية</h3>
        <p class="pc-desc">كما أن الطوبة وحدة البناء في الجدار، فالخلية وحدة البناء والوظيفة في الكائن الحي.</p>
      </div>

      <div class="principle-card p-3">
        <div class="pc-shapes">
          <div class="div-parent">
            <div class="div-nucleus"></div>
          </div>
          <div class="div-split-arrows">
            <span class="arrow a1">↓</span>
            <span class="arrow a2">↓</span>
          </div>
          <div class="div-children">
            <div class="div-child c1"><div class="child-nucleus"></div></div>
            <div class="div-child c2"><div class="child-nucleus"></div></div>
          </div>
        </div>
        <div class="pc-num">٣</div>
        <h3 class="pc-title">الخلايا تنشأ من خلايا أخرى بالانقسام</h3>
        <p class="pc-desc">لا تتكون الخلايا من مواد غير حية، بل تنشأ من خلايا سابقة عبر الانقسام.</p>
      </div>

    </div>
  </section>

  <section class="section"><div data-block="intro"></div></section>

  <!-- ══════ INTERACTIVE VISUAL — DNA + DIVISION ══════ -->
  <section class="section dna-section">
    <h2 class="section-title"><span class="title-ico">🧬</span> من خلية... إلى خليتين</h2>
    <p class="section-desc">انقسام الخلية هو الطريقة التي تنشأ بها الخلايا الجديدة من الخلايا السابقة.</p>

    <div class="dna-visual">
      <div class="dna-helix">
        <span class="dna-rung r1"></span><span class="dna-rung r2"></span>
        <span class="dna-rung r3"></span><span class="dna-rung r4"></span>
        <span class="dna-rung r5"></span><span class="dna-rung r6"></span>
        <span class="dna-rung r7"></span><span class="dna-rung r8"></span>
        <span class="dna-rung r9"></span><span class="dna-rung r10"></span>
      </div>
      <div class="dna-label">DNA</div>
    </div>

    <div class="division-flow">
      <div class="stage stage-1">
        <div class="stage-cell one-cell">
          <div class="stage-nucleus"></div>
        </div>
        <div class="stage-label">خلية واحدة</div>
      </div>

      <div class="flow-arrow">
        <div class="arrow-line"></div>
        <div class="arrow-head">◄</div>
      </div>

      <div class="stage stage-2">
        <div class="stage-cell dividing-cell">
          <div class="stage-nucleus n-a"></div>
          <div class="stage-nucleus n-b"></div>
        </div>
        <div class="stage-label">انقسام</div>
      </div>

      <div class="flow-arrow">
        <div class="arrow-line"></div>
        <div class="arrow-head">◄</div>
      </div>

      <div class="stage stage-3">
        <div class="stage-cells-row">
          <div class="stage-cell small"><div class="stage-nucleus"></div></div>
          <div class="stage-cell small"><div class="stage-nucleus"></div></div>
        </div>
        <div class="stage-label">خليتان</div>
      </div>
    </div>
  </section>

  <section class="section"><div data-block="p1"></div></section>
  <section class="section"><div data-block="p2"></div></section>
  <section class="section"><div data-block="p3"></div></section>

  <!-- ══════ TRUE / FALSE ══════ -->
  <section class="section tf-grid-section">
    <h2 class="section-title"><span class="title-ico">✔️</span> صَحّ أَمْ خَطَأ</h2>
    <div class="tf-grid">
      <div class="tf-item"><div data-block="tf1"></div></div>
      <div class="tf-item"><div data-block="tf2"></div></div>
      <div class="tf-item"><div data-block="tf3"></div></div>
      <div class="tf-item"><div data-block="tf4"></div></div>
    </div>
  </section>

  <!-- ══════ QUIZ ══════ -->
  <section class="section quiz-section">
    <h2 class="section-title"><span class="title-ico">📝</span> اخْتَبِرْ فَهْمَك</h2>
    <div data-block="q1"></div>
    <div data-block="q2"></div>
    <div data-block="q3"></div>
  </section>

  <!-- ══════ WRITING ══════ -->
  <section class="section write-section">
    <h2 class="section-title"><span class="title-ico">✍️</span> نَشَاطٌ كِتَابِيّ</h2>
    <div data-block="w"></div>
  </section>

  <div data-block="div"></div>

  <footer class="closing">
    <div class="closing-orbits">
      <div class="co-1"></div>
      <div class="co-2"></div>
      <div class="co-3"></div>
    </div>
    <div class="closing-icon">🧬</div>
    <div class="closing-text">أحسنت! أتممت درس نظرية الخلية</div>
    <div class="closing-sub">الدرس التالي: حجم الخلية</div>
  </footer>

</div>`;

const css = `.lesson-custom-scope .bio-theory{--em:#059669;--em-d:#047857;--gold:#d4af37;--violet:#8b5cf6;--sky:#0ea5e9;--rose:#ec4899;--ink:#0f172a;max-width:52rem;margin:0 auto;padding:1rem 1rem 3rem;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;color:var(--ink);line-height:1.75;direction:rtl}

/* ═══ HERO ═══ */
.lesson-custom-scope .bio-theory .hero{position:relative;overflow:hidden;padding:3rem 1rem 2.5rem;background:linear-gradient(135deg,#dbeafe 0%,#e0e7ff 40%,#fce7f3 70%,#fef3c7 100%);border-radius:1.5rem;border:2px solid rgba(5,150,105,.2);text-align:center;box-shadow:0 12px 40px rgba(30,64,175,.2);margin-bottom:2rem}
.lesson-custom-scope .bio-theory .hero-bg-particles{position:absolute;inset:0;pointer-events:none}
.lesson-custom-scope .bio-theory .particle{position:absolute;width:6px;height:6px;border-radius:50%;background:radial-gradient(circle,#a7f3d0,#10b981);box-shadow:0 0 12px rgba(16,185,129,.8);animation:drift 12s linear infinite}
.lesson-custom-scope .bio-theory .particle.p1{top:10%;left:5%;animation-delay:0s}
.lesson-custom-scope .bio-theory .particle.p2{top:70%;left:12%;animation-delay:-2s;background:radial-gradient(circle,#fcd34d,#f59e0b);box-shadow:0 0 12px rgba(245,158,11,.8)}
.lesson-custom-scope .bio-theory .particle.p3{top:20%;right:8%;animation-delay:-4s}
.lesson-custom-scope .bio-theory .particle.p4{top:80%;right:15%;animation-delay:-6s;background:radial-gradient(circle,#c4b5fd,#8b5cf6);box-shadow:0 0 12px rgba(139,92,246,.8)}
.lesson-custom-scope .bio-theory .particle.p5{top:45%;left:3%;animation-delay:-8s}
.lesson-custom-scope .bio-theory .particle.p6{top:35%;right:5%;animation-delay:-10s;background:radial-gradient(circle,#f9a8d4,#ec4899);box-shadow:0 0 12px rgba(236,72,153,.8)}
.lesson-custom-scope .bio-theory .particle.p7{top:5%;left:45%;animation-delay:-3s}
.lesson-custom-scope .bio-theory .particle.p8{top:90%;left:50%;animation-delay:-7s;background:radial-gradient(circle,#fcd34d,#f59e0b)}
.lesson-custom-scope .bio-theory .particle.p9{top:55%;left:25%;animation-delay:-11s}
.lesson-custom-scope .bio-theory .particle.p10{top:25%;left:70%;animation-delay:-5s;background:radial-gradient(circle,#c4b5fd,#8b5cf6)}
.lesson-custom-scope .bio-theory .particle.p11{top:65%;right:35%;animation-delay:-9s}
.lesson-custom-scope .bio-theory .particle.p12{top:15%;right:25%;animation-delay:-1s;background:radial-gradient(circle,#f9a8d4,#ec4899)}
@keyframes drift{0%,100%{transform:translate(0,0) scale(1);opacity:.6}25%{transform:translate(20px,-15px) scale(1.2);opacity:1}50%{transform:translate(-10px,20px) scale(.9);opacity:.7}75%{transform:translate(15px,10px) scale(1.1);opacity:.9}}

.lesson-custom-scope .bio-theory .hero-glow-orb{position:absolute;width:180px;height:180px;border-radius:50%;pointer-events:none;filter:blur(40px);opacity:.5}
.lesson-custom-scope .bio-theory .hero-glow-orb.g1{top:-50px;left:-50px;background:radial-gradient(circle,#34d399,transparent 70%);animation:orbFloat 8s ease-in-out infinite}
.lesson-custom-scope .bio-theory .hero-glow-orb.g2{bottom:-50px;right:-50px;background:radial-gradient(circle,#fbbf24,transparent 70%);animation:orbFloat 10s ease-in-out infinite reverse}
@keyframes orbFloat{0%,100%{transform:translate(0,0)}50%{transform:translate(30px,-20px)}}

.lesson-custom-scope .bio-theory .hero-cells{position:relative;height:220px;display:flex;justify-content:center;align-items:center;margin-bottom:.5rem}

.lesson-custom-scope .bio-theory .big-cell{position:relative;width:170px;height:170px;animation:cellFloat 5s ease-in-out infinite}
@keyframes cellFloat{0%,100%{transform:translateY(0) rotate(0deg)}50%{transform:translateY(-8px) rotate(2deg)}}

.lesson-custom-scope .bio-theory .cell-ring{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);border-radius:50%;border:2px solid;opacity:.4}
.lesson-custom-scope .bio-theory .cell-ring.r-out{width:170px;height:170px;border-color:rgba(5,150,105,.5);animation:ringRotate 12s linear infinite}
.lesson-custom-scope .bio-theory .cell-ring.r-mid{width:150px;height:150px;border-color:rgba(212,175,55,.4);animation:ringRotate 18s linear infinite reverse;border-style:dashed}
@keyframes ringRotate{from{transform:translate(-50%,-50%) rotate(0)}to{transform:translate(-50%,-50%) rotate(360deg)}}

.lesson-custom-scope .bio-theory .cell-membrane{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:140px;height:140px;border-radius:50%;background:linear-gradient(135deg,rgba(167,243,208,.5),rgba(52,211,153,.35));border:3px solid rgba(5,150,105,.6);box-shadow:0 8px 40px rgba(5,150,105,.4),inset 0 0 40px rgba(5,150,105,.25)}
.lesson-custom-scope .bio-theory .cell-cytoplasm{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:130px;height:130px;border-radius:50%;background:radial-gradient(circle at 35% 35%,rgba(255,255,255,.6),rgba(16,185,129,.25))}

.lesson-custom-scope .bio-theory .nucleus-core{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:52px;height:52px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fef3c7,#f59e0b 55%,#b45309);box-shadow:0 0 30px rgba(212,175,55,.9),inset -4px -4px 12px rgba(146,64,14,.4);animation:nucPulse 3s ease-in-out infinite}
@keyframes nucPulse{0%,100%{transform:translate(-50%,-50%) scale(1);box-shadow:0 0 30px rgba(212,175,55,.9)}50%{transform:translate(-50%,-50%) scale(1.08);box-shadow:0 0 45px rgba(212,175,55,1)}}
.lesson-custom-scope .bio-theory .nucleus-ring{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);border-radius:50%;border:1.5px solid rgba(251,191,36,.7);animation:ringExpand 3s ease-out infinite}
.lesson-custom-scope .bio-theory .nucleus-ring.n1{width:60px;height:60px}
.lesson-custom-scope .bio-theory .nucleus-ring.n2{width:60px;height:60px;animation-delay:1.5s}
@keyframes ringExpand{0%{transform:translate(-50%,-50%) scale(.8);opacity:1}100%{transform:translate(-50%,-50%) scale(1.6);opacity:0}}

.lesson-custom-scope .bio-theory .chromatin{position:absolute;width:8px;height:3px;border-radius:2px;background:#7c2d12;opacity:.7}
.lesson-custom-scope .bio-theory .chromatin.c1{top:52%;left:46%;transform:rotate(30deg);animation:chromMove 4s ease-in-out infinite}
.lesson-custom-scope .bio-theory .chromatin.c2{top:47%;left:48%;transform:rotate(-45deg);animation:chromMove 4s ease-in-out infinite .5s}
.lesson-custom-scope .bio-theory .chromatin.c3{top:50%;left:51%;transform:rotate(70deg);animation:chromMove 4s ease-in-out infinite 1s}
@keyframes chromMove{0%,100%{transform:rotate(0) translate(0,0)}50%{transform:rotate(180deg) translate(2px,-2px)}}

.lesson-custom-scope .bio-theory .organelle{position:absolute}
.lesson-custom-scope .bio-theory .mito-1{top:32px;left:36px;width:26px;height:12px;border-radius:6px;background:linear-gradient(135deg,#0ea5e9,#0369a1);box-shadow:0 2px 8px rgba(3,105,161,.6);animation:mitoWiggle 3s ease-in-out infinite}
.lesson-custom-scope .bio-theory .mito-2{bottom:38px;right:42px;width:22px;height:10px;border-radius:5px;background:linear-gradient(135deg,#0ea5e9,#0369a1);box-shadow:0 2px 8px rgba(3,105,161,.6);animation:mitoWiggle 3s ease-in-out infinite .5s}
.lesson-custom-scope .bio-theory .mito-3{top:70px;right:26px;width:20px;height:9px;border-radius:5px;background:linear-gradient(135deg,#0ea5e9,#0369a1);box-shadow:0 2px 8px rgba(3,105,161,.6);animation:mitoWiggle 3s ease-in-out infinite 1s}
@keyframes mitoWiggle{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}}
.lesson-custom-scope .bio-theory .vacuole-1{top:44px;right:52px;width:20px;height:20px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.8),rgba(147,197,253,.5));box-shadow:inset 0 0 8px rgba(59,130,246,.4)}
.lesson-custom-scope .bio-theory .golgi-1{bottom:34px;left:42px;width:24px;height:6px;border-radius:3px;background:linear-gradient(90deg,#c4b5fd,#8b5cf6);box-shadow:0 3px 8px rgba(109,40,217,.5)}

.lesson-custom-scope .bio-theory .ribosome{position:absolute;width:6px;height:6px;border-radius:50%;background:radial-gradient(circle,#f87171,#dc2626);box-shadow:0 0 8px rgba(220,38,38,.7);animation:riboFloat 3s ease-in-out infinite}
.lesson-custom-scope .bio-theory .ribosome.rs1{top:30%;left:25%}
.lesson-custom-scope .bio-theory .ribosome.rs2{top:65%;left:30%;animation-delay:.4s}
.lesson-custom-scope .bio-theory .ribosome.rs3{bottom:30%;left:48%;animation-delay:.8s}
.lesson-custom-scope .bio-theory .ribosome.rs4{top:28%;right:30%;animation-delay:1.2s}
.lesson-custom-scope .bio-theory .ribosome.rs5{bottom:28%;right:30%;animation-delay:1.6s}
.lesson-custom-scope .bio-theory .ribosome.rs6{top:55%;right:22%;animation-delay:2s}
@keyframes riboFloat{0%,100%{transform:translate(0,0)}50%{transform:translate(3px,-3px)}}

.lesson-custom-scope .bio-theory .orbit{position:absolute;top:50%;left:50%;border-radius:50%;transform:translate(-50%,-50%);pointer-events:none}
.lesson-custom-scope .bio-theory .orbit-1{width:210px;height:210px;animation:orbitSpin 10s linear infinite}
.lesson-custom-scope .bio-theory .orbit-2{width:250px;height:250px;animation:orbitSpin 14s linear infinite reverse}
.lesson-custom-scope .bio-theory .orbit-3{width:290px;height:290px;animation:orbitSpin 18s linear infinite}
@keyframes orbitSpin{from{transform:translate(-50%,-50%) rotate(0)}to{transform:translate(-50%,-50%) rotate(360deg)}}
.lesson-custom-scope .bio-theory .orbiter{position:absolute;top:-6px;left:50%;width:14px;height:14px;border-radius:50%;background:radial-gradient(circle,#a7f3d0,#10b981);box-shadow:0 0 16px rgba(16,185,129,.9);transform:translateX(-50%)}
.lesson-custom-scope .bio-theory .orbiter.em{background:radial-gradient(circle,#c4b5fd,#8b5cf6);box-shadow:0 0 16px rgba(139,92,246,.9)}
.lesson-custom-scope .bio-theory .orbiter.gold{background:radial-gradient(circle,#fcd34d,#f59e0b);box-shadow:0 0 16px rgba(245,158,11,.9)}

.lesson-custom-scope .bio-theory .chapter-badge{display:inline-flex;align-items:center;gap:.4rem;padding:.4rem 1rem;background:linear-gradient(135deg,var(--em),var(--sky));color:#fff;border-radius:999px;font-size:.8rem;font-weight:600;letter-spacing:.05em;margin-bottom:.75rem;box-shadow:0 4px 16px rgba(5,150,105,.4)}
.lesson-custom-scope .bio-theory .badge-dot{width:8px;height:8px;border-radius:50%;background:#fef3c7;box-shadow:0 0 8px #fef3c7;animation:badgeBlink 1.5s ease-in-out infinite}
@keyframes badgeBlink{0%,100%{opacity:1}50%{opacity:.4}}

.lesson-custom-scope .bio-theory .hero-title{font-family:"Amiri Quran","Traditional Arabic",serif;font-size:2.8rem;font-weight:700;color:var(--em-d);margin:.5rem 0;line-height:1.25;background:linear-gradient(90deg,var(--em-d),var(--gold),var(--violet),var(--em-d));background-size:400% auto;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:shimmer 8s linear infinite}
@keyframes shimmer{to{background-position:400% center}}

.lesson-custom-scope .bio-theory .hero-sub{color:#475569;font-size:1.05rem;margin:.5rem 0 1rem}
.lesson-custom-scope .bio-theory .hero-meta{display:flex;flex-wrap:wrap;justify-content:center;gap:.5rem;font-size:.85rem;color:#64748b}
.lesson-custom-scope .bio-theory .hero-meta span{padding:.3rem .75rem;background:rgba(255,255,255,.8);border-radius:999px;border:1px solid rgba(5,150,105,.2);backdrop-filter:blur(6px)}

/* ═══ SECTION BASE ═══ */
.lesson-custom-scope .bio-theory .section{margin:2rem 0}
.lesson-custom-scope .bio-theory .section-title{font-size:1.25rem;color:var(--em-d);margin:0 0 1rem;display:flex;align-items:center;gap:.5rem;font-weight:700}
.lesson-custom-scope .bio-theory .title-ico{font-size:1.4rem}
.lesson-custom-scope .bio-theory .section-desc{background:rgba(255,255,255,.75);border-radius:.75rem;padding:.85rem 1rem;margin-bottom:1rem;font-size:.95rem;color:#334155;border-right:4px solid var(--gold);backdrop-filter:blur(6px)}

/* ═══ OBJECTIVES ═══ */
.lesson-custom-scope .bio-theory .objectives{background:linear-gradient(135deg,#f0fdf4 0%,#ecfdf5 100%);border-left:5px solid var(--em);border-radius:1rem;padding:1.5rem 1.25rem}
.lesson-custom-scope .bio-theory .obj-list{padding:0;margin:0;display:flex;flex-direction:column;gap:.6rem;list-style:none;counter-reset:obj}
.lesson-custom-scope .bio-theory .obj-list li{padding:.6rem .9rem .6rem 3rem;position:relative;font-size:.98rem;background:rgba(255,255,255,.75);border-radius:.5rem;transition:transform .2s,background .2s;counter-increment:obj}
.lesson-custom-scope .bio-theory .obj-list li:hover{transform:translateX(-6px);background:#fff;box-shadow:0 4px 12px rgba(5,150,105,.15)}
.lesson-custom-scope .bio-theory .obj-list li::before{content:counter(obj);position:absolute;left:.6rem;top:.6rem;width:26px;height:26px;background:var(--em);color:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:.8rem;box-shadow:0 2px 6px rgba(5,150,105,.4)}

/* ═══ SCIENTISTS ═══ */
.lesson-custom-scope .bio-theory .scientists-section{background:linear-gradient(135deg,#fef3c7 0%,#fce7f3 50%,#e0e7ff 100%);border-radius:1.25rem;padding:1.5rem 1.25rem;border:1px solid rgba(212,175,55,.3)}
.lesson-custom-scope .bio-theory .scientists-row{display:grid;grid-template-columns:1fr 60px 1fr;gap:.75rem;align-items:center;margin-top:1rem}

.lesson-custom-scope .bio-theory .sci-card{position:relative;background:#fff;border-radius:1.25rem;padding:1.25rem 1rem;text-align:center;border:2px solid;overflow:hidden;transition:transform .3s,box-shadow .3s}
.lesson-custom-scope .bio-theory .sci-card:hover{transform:translateY(-6px);box-shadow:0 16px 36px rgba(15,23,42,.15)}
.lesson-custom-scope .bio-theory .sci-schleiden{border-color:rgba(16,185,129,.4)}
.lesson-custom-scope .bio-theory .sci-schwann{border-color:rgba(139,92,246,.4)}
.lesson-custom-scope .bio-theory .sci-glow{position:absolute;top:-30px;left:50%;transform:translateX(-50%);width:140px;height:140px;border-radius:50%;filter:blur(30px);opacity:.5;pointer-events:none}
.lesson-custom-scope .bio-theory .sci-schleiden .sci-glow{background:radial-gradient(circle,#34d399,transparent 70%)}
.lesson-custom-scope .bio-theory .sci-schwann .sci-glow{background:radial-gradient(circle,#a78bfa,transparent 70%)}

.lesson-custom-scope .bio-theory .sci-portrait{position:relative;height:130px;margin-bottom:.75rem}

.lesson-custom-scope .bio-theory .sci-head{position:absolute;top:0;left:50%;transform:translateX(-50%);width:34px;height:38px;border-radius:50% 50% 45% 45%;background:linear-gradient(135deg,#fcd34d,#d97706);box-shadow:inset -3px -3px 8px rgba(146,64,14,.4),0 3px 8px rgba(146,64,14,.3);z-index:2}
.lesson-custom-scope .bio-theory .sci-hair{position:absolute;top:-4px;left:50%;transform:translateX(-50%);width:40px;height:16px;border-radius:50% 50% 0 0;background:linear-gradient(180deg,#78350f,#451a03);z-index:3}
.lesson-custom-scope .bio-theory .sci-body{position:absolute;top:40px;left:50%;transform:translateX(-50%);width:56px;height:56px;border-radius:28px 28px 8px 8px;background:linear-gradient(180deg,#64748b,#334155);box-shadow:inset 0 -4px 12px rgba(15,23,42,.4)}

.lesson-custom-scope .bio-theory .sci-plant{position:absolute;bottom:0;left:8px;width:60px;height:80px}
.lesson-custom-scope .bio-theory .plant-pot{position:absolute;bottom:0;left:50%;transform:translateX(-50%);width:34px;height:24px;background:linear-gradient(180deg,#a16207,#78350f);border-radius:0 0 8px 8px;box-shadow:inset 0 -3px 8px rgba(69,26,3,.5)}
.lesson-custom-scope .bio-theory .plant-pot::before{content:'';position:absolute;top:-4px;left:50%;transform:translateX(-50%);width:40px;height:6px;background:linear-gradient(90deg,#a16207,#d97706,#a16207);border-radius:3px}
.lesson-custom-scope .bio-theory .plant-stem{position:absolute;bottom:20px;left:50%;transform:translateX(-50%);width:3px;height:44px;background:linear-gradient(180deg,#4ade80,#15803d);border-radius:2px;animation:stemGrow 4s ease-in-out infinite}
@keyframes stemGrow{0%,100%{height:44px}50%{height:48px}}
.lesson-custom-scope .bio-theory .plant-leaf{position:absolute;width:18px;height:10px;background:linear-gradient(90deg,#4ade80,#15803d);box-shadow:0 2px 4px rgba(20,83,45,.3)}
.lesson-custom-scope .bio-theory .plant-leaf.lf1{bottom:44px;left:14px;border-radius:50% 0 50% 0;transform:rotate(-35deg)}
.lesson-custom-scope .bio-theory .plant-leaf.lf2{bottom:56px;right:12px;border-radius:0 50% 0 50%;transform:rotate(35deg)}
.lesson-custom-scope .bio-theory .plant-flower{position:absolute;top:4px;left:50%;transform:translateX(-50%);width:14px;height:14px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fef3c7,#ec4899);box-shadow:0 0 12px rgba(236,72,153,.6);animation:flowerBloom 3s ease-in-out infinite}
@keyframes flowerBloom{0%,100%{transform:translateX(-50%) scale(1)}50%{transform:translateX(-50%) scale(1.15)}}

.lesson-custom-scope .bio-theory .sci-animal{position:absolute;bottom:4px;right:6px;width:56px;height:52px}
.lesson-custom-scope .bio-theory .animal-body{position:absolute;bottom:8px;left:4px;width:38px;height:28px;border-radius:50% 50% 40% 40%;background:linear-gradient(135deg,#a7f3d0,#10b981);box-shadow:0 3px 8px rgba(5,150,105,.4)}
.lesson-custom-scope .bio-theory .animal-head{position:absolute;bottom:24px;left:30px;width:18px;height:18px;border-radius:50%;background:linear-gradient(135deg,#a7f3d0,#10b981);box-shadow:0 3px 6px rgba(5,150,105,.4)}
.lesson-custom-scope .bio-theory .animal-head::before,.lesson-custom-scope .bio-theory .animal-head::after{content:'';position:absolute;top:-6px;width:6px;height:8px;border-radius:50% 50% 0 0;background:#10b981}
.lesson-custom-scope .bio-theory .animal-head::before{left:2px}
.lesson-custom-scope .bio-theory .animal-head::after{right:2px}
.lesson-custom-scope .bio-theory .animal-tail{position:absolute;bottom:20px;left:-6px;width:14px;height:8px;background:#10b981;border-radius:4px;animation:tailWag 1.5s ease-in-out infinite}
@keyframes tailWag{0%,100%{transform:rotate(-12deg)}50%{transform:rotate(12deg)}}
.lesson-custom-scope .bio-theory .animal-leg{position:absolute;bottom:0;width:5px;height:10px;background:#059669;border-radius:3px}
.lesson-custom-scope .bio-theory .animal-leg.la1{left:12px}
.lesson-custom-scope .bio-theory .animal-leg.la2{right:12px}

.lesson-custom-scope .bio-theory .sci-card h3{font-size:1.05rem;font-weight:700;color:var(--em-d);margin:.5rem 0 .15rem}
.lesson-custom-scope .bio-theory .sci-schwann h3{color:#6d28d9}
.lesson-custom-scope .bio-theory .sci-latin{font-size:.78rem;color:#94a3b8;font-style:italic;margin:0 0 .5rem}
.lesson-custom-scope .bio-theory .sci-year{display:inline-block;padding:.2rem .8rem;background:linear-gradient(135deg,var(--gold),#f59e0b);color:#451a03;font-weight:700;font-size:.85rem;border-radius:999px;margin:0 0 .5rem;font-family:"Courier New",monospace;box-shadow:0 2px 8px rgba(212,175,55,.5)}
.lesson-custom-scope .bio-theory .sci-tag{display:inline-block;padding:.25rem .75rem;background:rgba(5,150,105,.1);color:var(--em-d);font-size:.78rem;font-weight:600;border-radius:999px;border:1px solid rgba(5,150,105,.25)}
.lesson-custom-scope .bio-theory .sci-schwann .sci-tag{background:rgba(139,92,246,.1);color:#6d28d9;border-color:rgba(139,92,246,.25)}

.lesson-custom-scope .bio-theory .sci-plus{position:relative;width:60px;height:60px;justify-self:center}
.lesson-custom-scope .bio-theory .plus-line{position:absolute;top:50%;left:50%;background:linear-gradient(90deg,var(--em),var(--violet));border-radius:3px;box-shadow:0 0 12px rgba(139,92,246,.5)}
.lesson-custom-scope .bio-theory .plus-line.v{width:4px;height:40px;transform:translate(-50%,-50%)}
.lesson-custom-scope .bio-theory .plus-line.h{width:40px;height:4px;transform:translate(-50%,-50%)}

/* ═══ PRINCIPLES ═══ */
.lesson-custom-scope .bio-theory .principles-section{background:linear-gradient(135deg,#eff6ff 0%,#ecfdf5 100%);border-radius:1.25rem;padding:1.5rem 1.25rem;border:1px solid rgba(5,150,105,.15)}
.lesson-custom-scope .bio-theory .principles{display:grid;grid-template-columns:1fr;gap:1rem;margin-top:1rem}

.lesson-custom-scope .bio-theory .principle-card{position:relative;background:#fff;border-radius:1.25rem;padding:1.5rem 1.25rem;border:2px solid;overflow:hidden;transition:transform .3s,box-shadow .3s}
.lesson-custom-scope .bio-theory .principle-card:hover{transform:translateY(-5px);box-shadow:0 14px 32px rgba(15,23,42,.12)}
.lesson-custom-scope .bio-theory .p-1{border-color:rgba(5,150,105,.35)}
.lesson-custom-scope .bio-theory .p-2{border-color:rgba(251,191,36,.4)}
.lesson-custom-scope .bio-theory .p-3{border-color:rgba(139,92,246,.35)}

.lesson-custom-scope .bio-theory .pc-num{position:absolute;top:-10px;right:-10px;width:60px;height:60px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:1.6rem;font-weight:800;color:#fff;font-family:"Amiri Quran",serif;box-shadow:0 6px 16px rgba(15,23,42,.2);z-index:3}
.lesson-custom-scope .bio-theory .p-1 .pc-num{background:linear-gradient(135deg,#10b981,#047857)}
.lesson-custom-scope .bio-theory .p-2 .pc-num{background:linear-gradient(135deg,#fbbf24,#d97706)}
.lesson-custom-scope .bio-theory .p-3 .pc-num{background:linear-gradient(135deg,#a78bfa,#6d28d9)}

.lesson-custom-scope .bio-theory .pc-shapes{height:120px;position:relative;margin-bottom:.75rem;background:linear-gradient(135deg,rgba(240,253,244,.6),rgba(254,243,199,.6));border-radius:.85rem;padding:.75rem;overflow:hidden}
.lesson-custom-scope .bio-theory .p-2 .pc-shapes{background:linear-gradient(135deg,rgba(254,243,199,.6),rgba(254,215,170,.6))}
.lesson-custom-scope .bio-theory .p-3 .pc-shapes{background:linear-gradient(135deg,rgba(237,233,254,.6),rgba(250,245,255,.6))}

.lesson-custom-scope .bio-theory .mini-cell{position:absolute;width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#a7f3d0,#10b981);border:2px solid rgba(4,120,87,.6);box-shadow:0 3px 8px rgba(5,150,105,.4);animation:miniFloat 4s ease-in-out infinite}
.lesson-custom-scope .bio-theory .mini-cell::after{content:'';position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:8px;height:8px;border-radius:50%;background:radial-gradient(circle,#fcd34d,#d97706);box-shadow:0 0 6px rgba(212,175,55,.7)}
.lesson-custom-scope .bio-theory .mc1{top:10px;left:15px}
.lesson-custom-scope .bio-theory .mc2{top:20px;left:55px;animation-delay:.5s}
.lesson-custom-scope .bio-theory .mc3{top:6px;left:100px;animation-delay:1s}
.lesson-custom-scope .bio-theory .mc4{top:14px;right:15px;animation-delay:1.5s}
.lesson-custom-scope .bio-theory .mc5{bottom:14px;left:35px;animation-delay:2s}
.lesson-custom-scope .bio-theory .mc6{bottom:14px;right:45px;animation-delay:2.5s}
@keyframes miniFloat{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(0,-8px) scale(1.08)}}

.lesson-custom-scope .bio-theory .unit-cell{position:absolute;top:50%;left:20px;transform:translateY(-50%);width:60px;height:60px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#bbf7d0,#34d399);border:3px solid rgba(5,150,105,.6);box-shadow:0 5px 14px rgba(5,150,105,.4);animation:unitPulse 3s ease-in-out infinite}
@keyframes unitPulse{0%,100%{transform:translateY(-50%) scale(1)}50%{transform:translateY(-50%) scale(1.06)}}
.lesson-custom-scope .bio-theory .uc-nucleus{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fcd34d,#b45309);box-shadow:0 0 12px rgba(212,175,55,.7);animation:nucPulse 2.5s ease-in-out infinite}
.lesson-custom-scope .bio-theory .uc-mito{position:absolute;width:14px;height:6px;border-radius:3px;background:#0ea5e9}
.lesson-custom-scope .bio-theory .uc-mito.m-a{top:14px;left:8px}
.lesson-custom-scope .bio-theory .uc-mito.m-b{bottom:12px;right:10px}
.lesson-custom-scope .bio-theory .uc-vacuole{position:absolute;top:50%;right:14px;transform:translateY(-50%);width:10px;height:10px;border-radius:50%;background:rgba(255,255,255,.8)}

.lesson-custom-scope .bio-theory .uc-arrow{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:1.8rem;color:var(--gold);animation:arrowBlink 1.5s ease-in-out infinite;font-weight:700}
@keyframes arrowBlink{0%,100%{opacity:.5;transform:translate(-50%,-50%) scale(1)}50%{opacity:1;transform:translate(-50%,-50%) scale(1.15)}}

.lesson-custom-scope .bio-theory .uc-tool{position:absolute;top:50%;right:20px;transform:translateY(-50%);width:60px;height:60px}
.lesson-custom-scope .bio-theory .tool-wrench{position:absolute;top:0;left:0;width:20px;height:44px;background:linear-gradient(180deg,#94a3b8,#475569);border-radius:3px 3px 8px 8px;transform:rotate(-35deg);box-shadow:0 3px 8px rgba(15,23,42,.3)}
.lesson-custom-scope .bio-theory .tool-wrench::before{content:'';position:absolute;top:-8px;left:50%;transform:translateX(-50%);width:26px;height:16px;border-radius:8px 8px 0 0;background:#64748b}
.lesson-custom-scope .bio-theory .tool-gear{position:absolute;bottom:0;right:0;width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 40% 40%,#fbbf24,#d97706);box-shadow:0 3px 8px rgba(146,64,14,.4);animation:gearSpin 4s linear infinite}
.lesson-custom-scope .bio-theory .tool-gear::before{content:'';position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:12px;height:12px;border-radius:50%;background:#fff}
.lesson-custom-scope .bio-theory .tool-gear::after{content:'';position:absolute;inset:-4px;border-radius:50%;background:conic-gradient(#d97706 0 20deg,transparent 20deg 40deg,#d97706 40deg 60deg,transparent 60deg 80deg,#d97706 80deg 100deg,transparent 100deg 120deg,#d97706 120deg 140deg,transparent 140deg 160deg,#d97706 160deg 180deg,transparent 180deg 200deg,#d97706 200deg 220deg,transparent 220deg 240deg,#d97706 240deg 260deg,transparent 260deg 280deg,#d97706 280deg 300deg,transparent 300deg 320deg,#d97706 320deg 340deg,transparent 340deg 360deg);z-index:-1;filter:blur(1px)}
@keyframes gearSpin{from{transform:rotate(0)}to{transform:rotate(360deg)}}

.lesson-custom-scope .bio-theory .div-parent{position:absolute;top:15px;left:50%;transform:translateX(-50%);width:50px;height:50px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ddd6fe,#8b5cf6);border:3px solid rgba(109,40,217,.6);box-shadow:0 5px 14px rgba(139,92,246,.4)}
.lesson-custom-scope .bio-theory .div-nucleus{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fcd34d,#d97706);box-shadow:0 0 10px rgba(212,175,55,.7);animation:nucPulse 2s ease-in-out infinite}
.lesson-custom-scope .bio-theory .div-split-arrows{position:absolute;top:65px;left:0;right:0;display:flex;justify-content:space-around;padding:0 30%}
.lesson-custom-scope .bio-theory .arrow{color:var(--violet);font-size:1.2rem;font-weight:700;animation:arrowDown 1.5s ease-in-out infinite}
.lesson-custom-scope .bio-theory .arrow.a1{animation-delay:0s}
.lesson-custom-scope .bio-theory .arrow.a2{animation-delay:.5s}
@keyframes arrowDown{0%,100%{transform:translateY(0);opacity:.4}50%{transform:translateY(4px);opacity:1}}
.lesson-custom-scope .bio-theory .div-children{position:absolute;bottom:10px;left:0;right:0;display:flex;justify-content:space-around;padding:0 22%}
.lesson-custom-scope .bio-theory .div-child{position:relative;width:38px;height:38px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ddd6fe,#a78bfa);border:2px solid rgba(109,40,217,.5);box-shadow:0 4px 10px rgba(139,92,246,.35);animation:childPop 3s ease-in-out infinite}
.lesson-custom-scope .bio-theory .div-child.c2{animation-delay:.4s}
@keyframes childPop{0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}
.lesson-custom-scope .bio-theory .child-nucleus{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:14px;height:14px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fcd34d,#d97706);box-shadow:0 0 8px rgba(212,175,55,.7)}

.lesson-custom-scope .bio-theory .pc-title{font-size:1.1rem;font-weight:700;color:var(--em-d);margin:.25rem 0 .5rem;line-height:1.5}
.lesson-custom-scope .bio-theory .pc-desc{font-size:.92rem;color:#475569;margin:0;line-height:1.75}

/* ═══ DNA SECTION ═══ */
.lesson-custom-scope .bio-theory .dna-section{background:linear-gradient(135deg,#f5f3ff 0%,#ede9fe 50%,#fce7f3 100%);border-radius:1.25rem;padding:1.5rem 1.25rem;border:1px solid rgba(139,92,246,.25)}
.lesson-custom-scope .bio-theory .dna-visual{display:flex;justify-content:center;align-items:center;height:120px;margin-bottom:1.25rem;position:relative}
.lesson-custom-scope .bio-theory .dna-helix{position:relative;width:200px;height:100px;display:flex;flex-direction:column;justify-content:space-between;align-items:center}
.lesson-custom-scope .bio-theory .dna-rung{position:relative;width:100%;height:4px;background:linear-gradient(90deg,transparent,var(--violet),var(--rose),var(--violet),transparent);border-radius:2px;box-shadow:0 0 8px rgba(139,92,246,.5);animation:dnaRung 2s ease-in-out infinite}
.lesson-custom-scope .bio-theory .dna-rung::before,.lesson-custom-scope .bio-theory .dna-rung::after{content:'';position:absolute;top:50%;transform:translateY(-50%);width:8px;height:8px;border-radius:50%;background:radial-gradient(circle,#a78bfa,#6d28d9);box-shadow:0 0 8px rgba(139,92,246,.8)}
.lesson-custom-scope .bio-theory .dna-rung::before{left:-4px}
.lesson-custom-scope .bio-theory .dna-rung::after{right:-4px;background:radial-gradient(circle,#f9a8d4,#ec4899);box-shadow:0 0 8px rgba(236,72,153,.8)}
.lesson-custom-scope .bio-theory .dna-rung.r1{animation-delay:0s}
.lesson-custom-scope .bio-theory .dna-rung.r2{animation-delay:.15s}
.lesson-custom-scope .bio-theory .dna-rung.r3{animation-delay:.3s}
.lesson-custom-scope .bio-theory .dna-rung.r4{animation-delay:.45s}
.lesson-custom-scope .bio-theory .dna-rung.r5{animation-delay:.6s}
.lesson-custom-scope .bio-theory .dna-rung.r6{animation-delay:.75s}
.lesson-custom-scope .bio-theory .dna-rung.r7{animation-delay:.9s}
.lesson-custom-scope .bio-theory .dna-rung.r8{animation-delay:1.05s}
.lesson-custom-scope .bio-theory .dna-rung.r9{animation-delay:1.2s}
.lesson-custom-scope .bio-theory .dna-rung.r10{animation-delay:1.35s}
@keyframes dnaRung{0%,100%{transform:scaleX(1);opacity:.7}50%{transform:scaleX(.85);opacity:1}}
.lesson-custom-scope .bio-theory .dna-label{position:absolute;bottom:-4px;left:50%;transform:translateX(-50%);font-family:"Courier New",monospace;font-weight:700;font-size:.8rem;color:#6d28d9;letter-spacing:.15em}

.lesson-custom-scope .bio-theory .division-flow{display:grid;grid-template-columns:1fr 50px 1fr 50px 1fr;gap:.5rem;align-items:center;margin-top:1rem}
.lesson-custom-scope .bio-theory .stage{text-align:center;background:#fff;border-radius:1rem;padding:.75rem .5rem;border:1px solid rgba(139,92,246,.2);box-shadow:0 4px 12px rgba(15,23,42,.06)}
.lesson-custom-scope .bio-theory .stage-cell{position:relative;width:56px;height:56px;margin:0 auto;border-radius:50%;background:radial-gradient(circle at 35% 30%,#bbf7d0,#34d399);border:2px solid rgba(5,150,105,.6);box-shadow:0 4px 10px rgba(5,150,105,.3)}
.lesson-custom-scope .bio-theory .stage-cell.small{width:44px;height:44px}
.lesson-custom-scope .bio-theory .one-cell{animation:oneCellPulse 2s ease-in-out infinite}
@keyframes oneCellPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
.lesson-custom-scope .bio-theory .dividing-cell{animation:dividingPulse 2s ease-in-out infinite}
@keyframes dividingPulse{0%,100%{transform:scaleX(1)}50%{transform:scaleX(1.25)}}
.lesson-custom-scope .bio-theory .stage-nucleus{position:absolute;width:18px;height:18px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fcd34d,#d97706);box-shadow:0 0 8px rgba(212,175,55,.7)}
.lesson-custom-scope .bio-theory .one-cell .stage-nucleus{top:50%;left:50%;transform:translate(-50%,-50%)}
.lesson-custom-scope .bio-theory .dividing-cell .stage-nucleus.n-a{top:50%;left:20%;transform:translate(-50%,-50%)}
.lesson-custom-scope .bio-theory .dividing-cell .stage-nucleus.n-b{top:50%;right:20%;transform:translate(50%,-50%)}
.lesson-custom-scope .bio-theory .small .stage-nucleus{top:50%;left:50%;transform:translate(-50%,-50%);width:14px;height:14px}
.lesson-custom-scope .bio-theory .stage-cells-row{display:flex;justify-content:center;gap:6px}
.lesson-custom-scope .bio-theory .stage-label{font-size:.8rem;color:#475569;font-weight:600;margin-top:.5rem}

.lesson-custom-scope .bio-theory .flow-arrow{position:relative;height:40px;display:flex;align-items:center}
.lesson-custom-scope .bio-theory .arrow-line{flex:1;height:2px;background:linear-gradient(90deg,rgba(139,92,246,.2),rgba(139,92,246,.6))}
.lesson-custom-scope .bio-theory .arrow-head{color:var(--violet);font-size:1.1rem;font-weight:700;animation:arrowSlide 1.5s ease-in-out infinite}
@keyframes arrowSlide{0%,100%{transform:translateX(0)}50%{transform:translateX(-4px)}}

/* ═══ TRUE/FALSE GRID ═══ */
.lesson-custom-scope .bio-theory .tf-grid-section{background:linear-gradient(135deg,#ecfdf5 0%,#f0fdf4 100%);border-radius:1.25rem;padding:1.5rem 1.25rem;border:1px solid rgba(5,150,105,.15)}
.lesson-custom-scope .bio-theory .tf-grid{display:grid;grid-template-columns:1fr;gap:.75rem;margin-top:.75rem}

/* ═══ QUIZ / WRITING ═══ */
.lesson-custom-scope .bio-theory .quiz-section,.lesson-custom-scope .bio-theory .write-section{background:#fff;border:1px solid rgba(5,150,105,.15);border-radius:1.25rem;padding:1.5rem 1.25rem;box-shadow:0 2px 12px rgba(0,0,0,.05)}

/* ═══ CLOSING ═══ */
.lesson-custom-scope .bio-theory .closing{position:relative;text-align:center;margin-top:2.5rem;padding:2rem 1rem;background:linear-gradient(135deg,#0ea5e9 0%,#8b5cf6 50%,#047857 100%);border-radius:1.25rem;color:#fef3c7;box-shadow:0 12px 30px rgba(5,150,105,.35);overflow:hidden}
.lesson-custom-scope .bio-theory .closing-orbits{position:absolute;inset:0;pointer-events:none}
.lesson-custom-scope .bio-theory .closing-orbits>div{position:absolute;border-radius:50%;border:1px dashed rgba(255,255,255,.3)}
.lesson-custom-scope .bio-theory .co-1{width:80px;height:80px;top:-20px;left:5%;animation:coSpin 8s linear infinite}
.lesson-custom-scope .bio-theory .co-2{width:120px;height:120px;bottom:-40px;right:8%;animation:coSpin 12s linear infinite reverse}
.lesson-custom-scope .bio-theory .co-3{width:60px;height:60px;top:30%;right:20%;animation:coSpin 6s linear infinite}
@keyframes coSpin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
.lesson-custom-scope .bio-theory .closing-icon{font-size:3rem;margin-bottom:.5rem;position:relative;animation:closingFloat 3s ease-in-out infinite}
@keyframes closingFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
.lesson-custom-scope .bio-theory .closing-text{font-size:1.15rem;font-weight:600;position:relative}
.lesson-custom-scope .bio-theory .closing-sub{font-size:.9rem;opacity:.9;margin-top:.35rem;position:relative}

/* ═══ RESPONSIVE ═══ */
@media(max-width:640px){
  .lesson-custom-scope .bio-theory .hero-title{font-size:1.8rem}
  .lesson-custom-scope .bio-theory .big-cell{width:120px;height:120px}
  .lesson-custom-scope .bio-theory .cell-membrane{width:100px;height:100px}
  .lesson-custom-scope .bio-theory .cell-cytoplasm{width:92px;height:92px}
  .lesson-custom-scope .bio-theory .nucleus-core{width:38px;height:38px}
  .lesson-custom-scope .bio-theory .orbit-1{width:150px;height:150px}
  .lesson-custom-scope .bio-theory .orbit-2{width:180px;height:180px}
  .lesson-custom-scope .bio-theory .orbit-3{width:210px;height:210px}
  .lesson-custom-scope .bio-theory .scientists-row{grid-template-columns:1fr;gap:1.5rem}
  .lesson-custom-scope .bio-theory .sci-plus{display:none}
  .lesson-custom-scope .bio-theory .division-flow{grid-template-columns:1fr;gap:.75rem}
  .lesson-custom-scope .bio-theory .flow-arrow{transform:rotate(90deg);height:30px}
}`;

const payload = JSON.stringify({
  version: 1, blocks,
  layout: { html, css },
  i18n: { ar: { blocks, layout: { html, css } } }
});

(async () => {
  const id = 'lesson-g12-bio-1-1-03';
  const [r] = await db.query(
    `UPDATE school_lessons SET content_json = ?, content_json_published = ?,
       status = 'published', has_custom_layout = 1, exercise_block_count = 8,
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
