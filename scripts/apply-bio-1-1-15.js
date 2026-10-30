require('dotenv').config();
const db = require('../config/database');

// ═══════════════════════════════════════════════════════════════
//  lesson-g12-bio-1-1-15 — مقارنة بين الخلية النباتية والحيوانية
//  Source: كتاب علم الأحياء · ص 25 — جدول (1 – 2)
// ═══════════════════════════════════════════════════════════════
const blocks = [
  { id: 'intro', type: 'custom.callout', props: {
    kind: 'info',
    text: 'تظهر الخلايا النباتية والحيوانية بعض جوانب الاختلاف فيما بينها، والجدول (1 - 2) يوضح أهم جوانب الاختلاف والتشابه بين الخلايا النباتية والحيوانية من الناحية التركيبية.'
  }},
  { id: 'wall', type: 'custom.callout', props: {
    kind: 'tip',
    text: 'الغلاف الخلوي — الخلية النباتية: يكون على هيئة غشاء بلازمي رقيق بالإضافة إلى جدار سيللوزي سميك يحوي الخشبين أو اللكين أحياناً مما يعطي الخلية شكلاً ثابتاً. الخلية الحيوانية: يكون على هيئة غشاء بلازمي رقيق فقط.'
  }},
  { id: 'plastids', type: 'custom.callout', props: {
    kind: 'tip',
    text: 'البلاستيدات — الخلية النباتية: توجد بلاستيدات خضراء ترتبط غالباً بالتمثيل الضوئي، ويوجد منها عديمة اللون أو البيضاء وتلك ذات الألوان المختلفة.'
  }},
  { id: 'centro', type: 'custom.callout', props: {
    kind: 'tip',
    text: 'الجسميات المركزية — توجد في معظم الخلايا الحيوانية ولها دور في انقسام الخلية.'
  }},
  { id: 'tf1', type: 'custom.trueFalse', props: {
    question: 'تحتوي الخلية النباتية على جدار سيللوزي سميك يحوي الخشبين أو اللكين.',
    answer: true, explanation: 'نص الجدول (1-2): «يكون على هيئة غشاء بلازمي رقيق بالإضافة إلى جدار سيللوزي سميك يحوي الخشبين أو اللكين احياناً».'
  }},
  { id: 'tf2', type: 'custom.trueFalse', props: {
    question: 'توجد البلاستيدات في الخلايا الحيوانية بكثرة.',
    answer: false, explanation: 'خطأ — البلاستيدات توجد في الخلية النباتية: خضراء وعديمة اللون وملوّنة.'
  }},
  { id: 'tf3', type: 'custom.trueFalse', props: {
    question: 'توجد الجسميات المركزية في معظم الخلايا الحيوانية.',
    answer: true, explanation: 'نص الجدول: «توجد في معظم الخلايا الحيوانية ولها دور في انقسام الخلية».'
  }},
  { id: 'tf4', type: 'custom.trueFalse', props: {
    question: 'الغلاف الخلوي في الخلية الحيوانية جدار سيللوزي سميك.',
    answer: false, explanation: 'خطأ — غلاف الخلية الحيوانية غشاء بلازمي رقيق فقط، بلا جدار سيللوزي.'
  }},
  { id: 'q1', type: 'custom.quiz', props: {
    question: 'ما الذي يميز الغلاف الخلوي في الخلية النباتية عن الخلية الحيوانية؟',
    options: [
      'الغشاء البلازمي فقط',
      'جدار سيللوزي سميك يحوي الخشبين أو اللكين',
      'جدار من الدهون',
      'لا يوجد غلاف'
    ],
    answerIndex: 1,
    explanation: 'نص الجدول: جدار سيللوزي سميك يحوي الخشبين أو اللكين احياناً مما يعطي الخلية شكلاً ثابتاً.'
  }},
  { id: 'q2', type: 'custom.quiz', props: {
    question: 'أين توجد البلاستيدات الخضراء غالباً؟',
    options: ['في الخلية الحيوانية', 'في الخلية النباتية', 'في كلا النوعين', 'في البكتيريا'],
    answerIndex: 1,
    explanation: 'نص الجدول: «توجد بلاستيدات خضراء ترتبط غالباً بالتمثيل الضوئي».'
  }},
  { id: 'q3', type: 'custom.quiz', props: {
    question: 'ما وظيفة الجسميات المركزية؟',
    options: ['التنفس', 'التمثيل الضوئي', 'دور في انقسام الخلية', 'الهضم'],
    answerIndex: 2,
    explanation: 'نص الجدول: «توجد في معظم الخلايا الحيوانية ولها دور في انقسام الخلية».'
  }},
  { id: 'q4', type: 'custom.quiz', props: {
    question: 'أيُّ التراكيب التالية يمنح الخلية النباتية شكلاً ثابتاً؟',
    options: ['الغشاء البلازمي', 'الجدار السيللوزي السميك', 'النواة', 'السايتوبلازم'],
    answerIndex: 1,
    explanation: '«مما يعطي الخلية شكلاً ثابتاً» — يصف الجدار السيللوزي.'
  }},
  { id: 'q5', type: 'custom.quiz', props: {
    question: 'أنواع البلاستيدات المذكورة في الجدول:',
    options: [
      'الحمراء فقط',
      'الخضراء وعديمة اللون وذات الألوان المختلفة',
      'الصفراء فقط',
      'الزرقاء فقط'
    ],
    answerIndex: 1,
    explanation: '«بلاستيدات خضراء... ويوجد منها عديمة اللون أو البيضاء وتلك ذات الألوان المختلفة».'
  }},
  { id: 'w', type: 'custom.writing', props: {
    prompt: 'قارن بين الخلية النباتية والخلية الحيوانية من حيث: الغلاف الخلوي، البلاستيدات، الجسميات المركزية.',
    hint: 'الغلاف: ... / البلاستيدات: ... / الجسميات المركزية: ...',
    sample: 'الغلاف: الخلية النباتية لها غشاء بلازمي رقيق وجدار سيللوزي سميك يحوي الخشبين أو اللكين، أما الخلية الحيوانية فلها غشاء بلازمي رقيق فقط. البلاستيدات: توجد في الخلية النباتية فقط — خضراء، عديمة اللون، وذات ألوان مختلفة. الجسميات المركزية: توجد في معظم الخلايا الحيوانية ولها دور في انقسام الخلية.',
    minLength: 60, maxLength: 500, rows: 6
  }},
  { id: 'div', type: 'divider' }
];

// ═══════════════════════════════════════════════════════════════
//  HTML — with a 100-second cinematic block as the hero
// ═══════════════════════════════════════════════════════════════
const html = `<div class="bio-compare">

  <header class="hero">
    <div class="hero-bg">
      <span class="hb b1"></span><span class="hb b2"></span><span class="hb b3"></span>
      <span class="hb b4"></span><span class="hb b5"></span><span class="hb b6"></span>
      <span class="hb b7"></span><span class="hb b8"></span><span class="hb b9"></span>
    </div>
    <div class="hero-left">
      <div class="badge"><span class="dot"></span> الفصل الأول · الدرس 15</div>
      <h1 class="title"><span>مقارنة بين الخلية</span> <span class="w2">النباتية والحيوانية</span></h1>
      <p class="sub">(Plant vs Animal Cell)</p>
      <p class="desc">جانبان من الخلايا حقيقية النواة — كل واحدة تخصصت لتؤدي وظيفتها على أكمل وجه</p>
      <div class="meta">
        <span class="chip">⏱ 35 دقيقة</span>
        <span class="chip">📖 ص 25</span>
        <span class="chip">🧬 السادس العلمي</span>
      </div>
    </div>
    <div class="hero-right">
      <div class="hero-duo">
        <div class="hd-cell hd-plant">
          <div class="hd-wall"></div>
          <div class="hd-memb"></div>
          <div class="hd-vac"></div>
          <div class="hd-nuc"></div>
          <span class="hd-chloro c1"></span><span class="hd-chloro c2"></span><span class="hd-chloro c3"></span>
        </div>
        <div class="hd-cell hd-animal">
          <div class="hd-memb"></div>
          <div class="hd-nuc"></div>
          <div class="hd-mito m1"></div>
          <div class="hd-mito m2"></div>
          <div class="hd-cent"></div>
        </div>
      </div>
    </div>
  </header>

  <section class="band band-obj">
    <h2 class="band-title">🎯 أهداف الدرس</h2>
    <div class="obj-grid">
      <div class="obj-card"><b>١</b><p>يقارن بين الغلاف الخلوي في الخليتين.</p></div>
      <div class="obj-card"><b>٢</b><p>يميز بين أنواع البلاستيدات ووظائفها.</p></div>
      <div class="obj-card"><b>٣</b><p>يتعرف على الجسميات المركزية ودورها.</p></div>
    </div>
  </section>

  <!-- ══════════════ LONG CINEMATIC VIDEO — 100 seconds ══════════════ -->
  <section class="bc">

    <div class="bc-top">
      <span class="bc-rec"></span>
      <b>فيديو تفاعلي: مقارنة بين الخلية النباتية والحيوانية</b>
      <span class="bc-dur">100 ثانية</span>
    </div>

    <details class="bc-pause">
      <summary aria-label="إيقاف أو تشغيل الفيديو"></summary>
    </details>

    <div class="bs" role="img" aria-label="رسم متحرك طويل يقارن الخلية النباتية والخلية الحيوانية">

      <!-- Ambient backdrop layers -->
      <div class="bg-grid"></div>
      <div class="bg-glow g1"></div>
      <div class="bg-glow g2"></div>

      <!-- ====== INTRO STAGE (0-10s) — title card ====== -->
      <div class="intro-card">
        <div class="ic-title">الخلية النباتية × الخلية الحيوانية</div>
        <div class="ic-sub">رحلة داخل الفروق التركيبية</div>
        <div class="ic-line"></div>
      </div>

      <!-- ====== PLANT CELL (appears 10s, stays visible) ====== -->
      <div class="plant">
        <div class="p-wall"></div>
        <div class="p-wall-shine"></div>
        <div class="p-membrane"></div>
        <div class="p-cyto"></div>
        <div class="p-vac"></div>
        <div class="p-nucleus">
          <div class="p-nucleolus"></div>
        </div>
        <span class="chloro c1"></span>
        <span class="chloro c2"></span>
        <span class="chloro c3"></span>
        <span class="chloro c4"></span>
        <span class="chloro c5"></span>
        <span class="chloro c6"></span>
        <span class="chloro c7"></span>
        <span class="chloro c8"></span>
        <div class="p-label">خلية نباتية</div>
      </div>

      <!-- ====== ANIMAL CELL (appears 10s, stays visible) ====== -->
      <div class="animal">
        <div class="a-membrane"></div>
        <div class="a-cyto"></div>
        <div class="a-nucleus">
          <div class="a-nucleolus"></div>
        </div>
        <span class="a-mito m1"></span>
        <span class="a-mito m2"></span>
        <span class="a-mito m3"></span>
        <span class="a-vac v1"></span>
        <span class="a-vac v2"></span>
        <div class="a-centrioles">
          <div class="ct-c c1"></div>
          <div class="ct-c c2"></div>
        </div>
        <div class="a-label">خلية حيوانية</div>
      </div>

      <!-- ====== TAGS (fade in/out per scene) ====== -->
      <div class="tag tg-plant">الخلية النباتية</div>
      <div class="tag tg-animal">الخلية الحيوانية</div>

      <div class="tag tg-wall1">جدار سيللوزي سميك</div>
      <div class="tag tg-wall2">يحوي الخشبين أو اللكين</div>
      <div class="tag tg-memb1">غشاء بلازمي رقيق فقط</div>

      <div class="tag tg-chloro">بلاستيدات خضراء</div>
      <div class="tag tg-photo">ترتبط غالباً بالتمثيل الضوئي</div>
      <div class="tag tg-other">عديمة اللون أو ذات ألوان مختلفة</div>

      <div class="tag tg-cent">جسميات مركزية</div>
      <div class="tag tg-cent2">توجد في معظم الخلايا الحيوانية</div>
      <div class="tag tg-divide">دور في انقسام الخلية</div>

      <div class="tag tg-vac">فجوة كبيرة</div>
      <div class="tag tg-vacs">فجوات صغيرة</div>

      <div class="tag tg-final">الغلاف الخلوي</div>
      <div class="tag tg-final2">البلاستيدات</div>
      <div class="tag tg-final3">الجسميات المركزية</div>

      <!-- ====== BANNERS (comparison headlines) ====== -->
      <div class="banner b1">الغلاف الخلوي</div>
      <div class="banner b2">البلاستيدات</div>
      <div class="banner b3">الجسميات المركزية</div>
      <div class="banner b4">الفجوات الخلوية</div>
      <div class="banner b5">انقسام الخلية</div>

      <!-- ====== FOCUS RINGS (yellow highlights) ====== -->
      <div class="focus f-wall"></div>
      <div class="focus f-memb"></div>
      <div class="focus f-chloro"></div>
      <div class="focus f-cent"></div>
      <div class="focus f-vac"></div>

      <!-- ====== FINAL GLOW ====== -->
      <div class="final-glow"></div>
    </div>

    <!-- 14 subtitles — cycling across 100 seconds -->
    <div class="bc-subs">
      <p class="c1">مرحباً بك في رحلة مقارنة بين نوعين من الخلايا: الخلية النباتية والخلية الحيوانية.</p>
      <p class="c2">كلتاهما من الخلايا حقيقية النواة، لكن لكل واحدة ميزات تركيبية خاصة.</p>
      <p class="c3">نبدأ بالغلاف الخلوي — في الخلية النباتية: غشاء بلازمي رقيق، بالإضافة إلى جدار سيللوزي سميك.</p>
      <p class="c4">هذا الجدار يحوي الخشبين أو اللكين أحياناً، مما يعطي الخلية النباتية شكلاً ثابتاً.</p>
      <p class="c5">في الخلية الحيوانية: الغلاف الخلوي غشاء بلازمي رقيق فقط، بلا جدار سيللوزي.</p>
      <p class="c6">الآن ننتقل إلى البلاستيدات — وهي من أهم الفروق التركيبية بين النوعين.</p>
      <p class="c7">توجد في الخلية النباتية بلاستيدات خضراء ترتبط غالباً بالتمثيل الضوئي.</p>
      <p class="c8">وهناك أيضاً بلاستيدات عديمة اللون، وأخرى ذات ألوان مختلفة تعطي الإزهار والثمار ألوانها.</p>
      <p class="c9">نأتي إلى الجسميات المركزية — وهي تركيب يوجد في معظم الخلايا الحيوانية.</p>
      <p class="c10">للجسميات المركزية دور مهم في عملية انقسام الخلية.</p>
      <p class="c11">أما الفجوات الخلوية: في الخلية النباتية فجوة كبيرة واضحة، وفي الخلية الحيوانية فجوات صغيرة.</p>
      <p class="c12">انقسام الخلية: تختلف الطريقة في بعض الجوانب بين الخليتين النباتية والحيوانية.</p>
      <p class="c13">خلاصة المقارنة: كل خلية تخصصت لتؤدي وظيفتها على أكمل وجه في الكائن الذي تنتمي إليه.</p>
      <p class="c14">وإلى هنا نكون قد أتممنا المقارنة بين الخلية النباتية والخلية الحيوانية.</p>
    </div>

    <div class="bc-bar">
      <div class="bc-prog"><i></i></div>
    </div>

    <div class="bc-chips">
      <span>الغلاف الخلوي</span>
      <span>الجدار السيللوزي</span>
      <span>البلاستيدات</span>
      <span>التمثيل الضوئي</span>
      <span>الجسميات المركزية</span>
      <span>انقسام الخلية</span>
      <span>الفجوات</span>
    </div>

    <ol class="bc-script">
      <li>مقدمة عن نوعي الخلايا.</li>
      <li>الغلاف الخلوي في الخلية النباتية.</li>
      <li>الغلاف الخلوي في الخلية الحيوانية.</li>
      <li>البلاستيدات الخضراء والتمثيل الضوئي.</li>
      <li>أنواع البلاستيدات الأخرى.</li>
      <li>الجسميات المركزية ودورها في الانقسام.</li>
      <li>الفجوات الخلوية.</li>
      <li>انقسام الخلية.</li>
      <li>الخلاصة.</li>
    </ol>

  </section>

  <section class="band band-book">
    <h2 class="band-title">📖 من الكتاب</h2>
    <div data-block="intro"></div>
  </section>

  <section class="band band-book">
    <h2 class="band-title">📖 الغلاف الخلوي</h2>
    <div data-block="wall"></div>
  </section>

  <section class="band band-book">
    <h2 class="band-title">📖 البلاستيدات</h2>
    <div data-block="plastids"></div>
  </section>

  <section class="band band-book">
    <h2 class="band-title">📖 الجسميات المركزية</h2>
    <div data-block="centro"></div>
  </section>

  <section class="band band-tf">
    <h2 class="band-title">✔️ صَحّ أَمْ خَطَأ</h2>
    <div data-block="tf1"></div>
    <div data-block="tf2"></div>
    <div data-block="tf3"></div>
    <div data-block="tf4"></div>
  </section>

  <section class="band band-quiz">
    <h2 class="band-title">📝 اخْتَبِرْ فَهْمَك</h2>
    <div data-block="q1"></div>
    <div data-block="q2"></div>
    <div data-block="q3"></div>
    <div data-block="q4"></div>
    <div data-block="q5"></div>
  </section>

  <section class="band band-write">
    <h2 class="band-title">✍️ نَشَاطٌ كِتَابِيّ</h2>
    <div data-block="w"></div>
  </section>

  <div data-block="div"></div>

  <footer class="closing">
    <div class="closing-icon">🌱🐾</div>
    <div class="closing-text">أحسنت! أتممت درس المقارنة بين الخلية النباتية والحيوانية</div>
    <div class="closing-sub">الدرس التالي: الانتشار</div>
  </footer>

</div>`;

// ═══════════════════════════════════════════════════════════════
//  CSS — cinematic 100s with 9 scenes
// ═══════════════════════════════════════════════════════════════
const css = `.lesson-custom-scope .bio-compare{--em:#059669;--em-d:#047857;--gold:#d4af37;--violet:#8b5cf6;--sky:#0ea5e9;--rose:#ec4899;--ink:#0f172a;width:100%;max-width:100%;margin:0;padding:0 0 3rem;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;color:var(--ink);line-height:1.75;direction:rtl}

/* ═══ HERO ═══ */
.lesson-custom-scope .bio-compare .hero{position:relative;overflow:hidden;display:grid;grid-template-columns:1.3fr 1fr;align-items:center;gap:2rem;padding:3rem 2rem;background:linear-gradient(135deg,#0f172a 0%,#064e3b 40%,#1e40af 75%,#0f172a 100%);color:#fff;border-radius:1.5rem;box-shadow:0 20px 60px rgba(15,23,42,.4);margin-bottom:2rem;min-height:340px}
.lesson-custom-scope .bio-compare .hero-bg{position:absolute;inset:0;pointer-events:none}
.lesson-custom-scope .bio-compare .hb{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(167,243,208,.5),transparent 70%);animation:hbf 12s ease-in-out infinite}
.lesson-custom-scope .bio-compare .hb.b1{width:40px;height:40px;top:15%;left:8%}
.lesson-custom-scope .bio-compare .hb.b2{width:60px;height:60px;top:60%;left:18%;animation-delay:1s;background:radial-gradient(circle,rgba(147,197,253,.4),transparent 70%)}
.lesson-custom-scope .bio-compare .hb.b3{width:30px;height:30px;top:80%;left:6%;animation-delay:2s}
.lesson-custom-scope .bio-compare .hb.b4{width:50px;height:50px;top:25%;left:32%;animation-delay:3s;background:radial-gradient(circle,rgba(196,181,253,.4),transparent 70%)}
.lesson-custom-scope .bio-compare .hb.b5{width:20px;height:20px;top:70%;left:40%;animation-delay:4s}
.lesson-custom-scope .bio-compare .hb.b6{width:70px;height:70px;top:12%;right:22%;animation-delay:5s;background:radial-gradient(circle,rgba(249,168,212,.3),transparent 70%)}
.lesson-custom-scope .bio-compare .hb.b7{width:35px;height:35px;bottom:15%;right:12%;animation-delay:6s}
.lesson-custom-scope .bio-compare .hb.b8{width:45px;height:45px;top:45%;left:55%;animation-delay:7s;background:radial-gradient(circle,rgba(252,211,77,.35),transparent 70%)}
.lesson-custom-scope .bio-compare .hb.b9{width:25px;height:25px;top:8%;left:60%;animation-delay:8s}
@keyframes hbf{0%,100%{transform:translate(0,0) scale(1);opacity:.3}50%{transform:translate(-15px,-20px) scale(1.2);opacity:.7}}

.lesson-custom-scope .bio-compare .hero-left{position:relative;z-index:2}
.lesson-custom-scope .bio-compare .badge{display:inline-flex;align-items:center;gap:.4rem;padding:.4rem 1.1rem;background:linear-gradient(135deg,var(--gold),#f59e0b);color:#451a03;border-radius:999px;font-size:.8rem;font-weight:700;margin-bottom:1rem;box-shadow:0 6px 18px rgba(212,175,55,.5)}
.lesson-custom-scope .bio-compare .dot{width:8px;height:8px;border-radius:50%;background:#fff;box-shadow:0 0 10px #fff;animation:bd 1.5s ease-in-out infinite}
@keyframes bd{0%,100%{opacity:1}50%{opacity:.35}}
.lesson-custom-scope .bio-compare .title{font-family:"Amiri Quran","Traditional Arabic",serif;font-size:2.6rem;font-weight:800;margin:0 0 .5rem;line-height:1.25;display:flex;flex-wrap:wrap;gap:.5rem;justify-content:flex-end}
.lesson-custom-scope .bio-compare .title span{background:linear-gradient(135deg,#fef3c7,#5eead4,#c4b5fd,#fef3c7);background-size:300% auto;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:sh 6s linear infinite}
.lesson-custom-scope .bio-compare .title .w2{animation-delay:1.5s}
@keyframes sh{to{background-position:300% center}}
.lesson-custom-scope .bio-compare .sub{font-size:1rem;color:rgba(255,255,255,.7);font-style:italic;margin:0 0 .75rem}
.lesson-custom-scope .bio-compare .desc{font-size:1rem;color:rgba(255,255,255,.85);margin:0 0 1.25rem;max-width:38rem}
.lesson-custom-scope .bio-compare .meta{display:flex;flex-wrap:wrap;gap:.5rem}
.lesson-custom-scope .bio-compare .chip{display:inline-flex;align-items:center;gap:.4rem;padding:.4rem .9rem;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);border-radius:999px;font-size:.82rem;color:#fff;backdrop-filter:blur(8px)}

.lesson-custom-scope .bio-compare .hero-right{position:relative;z-index:2;display:flex;justify-content:center;align-items:center;min-height:260px}
.lesson-custom-scope .bio-compare .hero-duo{display:flex;gap:1.5rem;align-items:center}
.lesson-custom-scope .bio-compare .hd-cell{position:relative;width:110px;height:110px;animation:hdf 5s ease-in-out infinite}
.lesson-custom-scope .bio-compare .hd-cell.hd-animal{animation-delay:1s}
@keyframes hdf{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-6px) scale(1.04)}}
.lesson-custom-scope .bio-compare .hd-plant .hd-wall{position:absolute;inset:0;border-radius:50% 50% 46% 54% / 55% 45% 55% 45%;background:linear-gradient(135deg,#15803d,#166534);box-shadow:inset 0 0 20px rgba(0,0,0,.4),0 0 24px rgba(34,197,94,.5)}
.lesson-custom-scope .bio-compare .hd-plant .hd-memb{position:absolute;inset:8px;border-radius:50% 50% 46% 54% / 55% 45% 55% 45%;background:radial-gradient(circle at 35% 30%,#bbf7d0,#34d399 65%,#059669)}
.lesson-custom-scope .bio-compare .hd-plant .hd-vac{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:46px;height:40px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#f0f9ff,#bfdbfe);animation:hdv 3s ease-in-out infinite}
@keyframes hdv{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-50%) scale(1.06)}}
.lesson-custom-scope .bio-compare .hd-plant .hd-nuc{position:absolute;top:32%;left:60%;width:18px;height:18px;border-radius:50%;background:radial-gradient(circle,#fcd34d,#b45309);box-shadow:0 0 8px rgba(212,175,55,.8)}
.lesson-custom-scope .bio-compare .hd-chloro{position:absolute;width:14px;height:7px;border-radius:50%;background:linear-gradient(135deg,#22c55e,#15803d);box-shadow:0 0 6px rgba(34,197,94,.8);animation:hdw 3s ease-in-out infinite}
.lesson-custom-scope .bio-compare .hd-chloro.c1{top:14%;left:16%}
.lesson-custom-scope .bio-compare .hd-chloro.c2{bottom:22%;left:20%;animation-delay:.5s}
.lesson-custom-scope .bio-compare .hd-chloro.c3{bottom:14%;right:22%;animation-delay:1s}
@keyframes hdw{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}}

.lesson-custom-scope .bio-compare .hd-animal .hd-memb{position:absolute;inset:0;border-radius:45% 55% 48% 52%;background:radial-gradient(circle at 38% 32%,#e0f2fe,#7dd3fc 60%,#0284c7);box-shadow:inset 0 0 20px rgba(3,105,161,.4),0 0 22px rgba(14,165,233,.4)}
.lesson-custom-scope .bio-compare .hd-animal .hd-nuc{position:absolute;top:38%;left:58%;width:18px;height:18px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#c4b5fd,#6d28d9);box-shadow:0 0 8px rgba(139,92,246,.8)}
.lesson-custom-scope .bio-compare .hd-mito{position:absolute;width:16px;height:7px;border-radius:50%;background:linear-gradient(135deg,#0ea5e9,#0369a1);box-shadow:0 0 5px rgba(3,105,161,.6)}
.lesson-custom-scope .bio-compare .hd-mito.m1{top:22%;left:20%}
.lesson-custom-scope .bio-compare .hd-mito.m2{bottom:22%;left:26%}
.lesson-custom-scope .bio-compare .hd-cent{position:absolute;top:20%;right:22%;width:14px;height:14px;border:2px solid #fbbf24;border-radius:50%;box-shadow:0 0 8px rgba(245,158,11,.8);animation:hdcs 5s linear infinite}
@keyframes hdcs{from{transform:rotate(0)}to{transform:rotate(360deg)}}

/* ═══ BANDS ═══ */
.lesson-custom-scope .bio-compare .band{padding:2rem;margin:1.75rem 0;border-radius:1.25rem}
.lesson-custom-scope .bio-compare .band-title{font-size:1.4rem;color:var(--em-d);margin:0 0 1rem;font-weight:800}
.lesson-custom-scope .bio-compare .band-obj{background:linear-gradient(135deg,#f0fdf4 0%,#ecfdf5 100%);border:1px solid rgba(5,150,105,.15)}
.lesson-custom-scope .bio-compare .obj-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1rem;margin-top:1rem}
.lesson-custom-scope .bio-compare .obj-card{background:#fff;border-radius:1rem;padding:1.1rem;border:2px solid rgba(5,150,105,.2);display:flex;gap:.75rem;align-items:flex-start}
.lesson-custom-scope .bio-compare .obj-card b{flex:none;width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,var(--em),var(--em-d));color:#fff;display:flex;align-items:center;justify-content:center;font-size:1rem;font-family:"Amiri Quran",serif}
.lesson-custom-scope .bio-compare .obj-card p{margin:0;font-size:.94rem;color:#334155}
.lesson-custom-scope .bio-compare .band-book{background:linear-gradient(135deg,#fef3c7 0%,#fde68a 100%);border:1px solid rgba(212,175,55,.4)}
.lesson-custom-scope .bio-compare .band-tf{background:linear-gradient(135deg,#f0fdf4 0%,#ecfdf5 100%);border:1px solid rgba(5,150,105,.15)}
.lesson-custom-scope .bio-compare .band-quiz{background:linear-gradient(135deg,#eff6ff 0%,#dbeafe 100%);border:1px solid rgba(14,165,233,.2)}
.lesson-custom-scope .bio-compare .band-write{background:linear-gradient(135deg,#fef3c7 0%,#fde68a 100%);border:1px solid rgba(212,175,55,.4)}

.lesson-custom-scope .bio-compare .closing{text-align:center;margin-top:2.5rem;padding:2.5rem 1rem;background:linear-gradient(135deg,#22c55e 0%,#0ea5e9 50%,#8b5cf6 100%);border-radius:1.25rem;color:#fef3c7;box-shadow:0 12px 30px rgba(5,150,105,.35)}
.lesson-custom-scope .bio-compare .closing-icon{font-size:3rem;margin-bottom:.5rem;display:inline-block;animation:cf 3s ease-in-out infinite}
@keyframes cf{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-8px) rotate(6deg)}}
.lesson-custom-scope .bio-compare .closing-text{font-size:1.25rem;font-weight:800}
.lesson-custom-scope .bio-compare .closing-sub{font-size:.95rem;opacity:.9;margin-top:.35rem}

/* ═════════════════════════════════════════════════════════════
   CINEMATIC BLOCK — 100 seconds, 9 scenes
   ═════════════════════════════════════════════════════════════ */
.lesson-custom-scope .bio-compare .bc{display:grid;grid-template-columns:minmax(0,1fr);position:relative;background:linear-gradient(135deg,#061a22 0%,#0a2330 55%,#0f172a 100%);border-radius:1.5rem;padding:.85rem;margin:1.5rem 0 2rem;box-shadow:0 20px 60px rgba(0,0,0,.6);color:#fff;direction:ltr}
.lesson-custom-scope .bio-compare .bc>*{grid-column:1}

.lesson-custom-scope .bio-compare .bc-top{grid-row:1;direction:rtl;display:flex;align-items:center;gap:.6rem;padding:.35rem .5rem .7rem;color:#d6f5ec;font-size:.9rem}
.lesson-custom-scope .bio-compare .bc-top b{color:#fff;font-weight:800}
.lesson-custom-scope .bio-compare .bc-rec{width:.55rem;height:.55rem;border-radius:50%;background:#ff4d4d;box-shadow:0 0 10px #ff4d4d;animation:bcb 1.4s infinite}
@keyframes bcb{0%,100%{opacity:1}50%{opacity:.25}}
.lesson-custom-scope .bio-compare .bc-dur{margin-inline-start:auto;font-size:.78rem;opacity:.85;font-family:"Courier New",monospace}

.lesson-custom-scope .bio-compare .bc-pause{grid-row:4;align-self:center;justify-self:start;z-index:9;margin-left:.4rem}
.lesson-custom-scope .bio-compare .bc-pause summary{list-style:none;cursor:pointer;width:2.8rem;height:2.1rem;display:flex;align-items:center;justify-content:center;border-radius:.65rem;background:#fbbf24;box-shadow:0 .25rem .8rem rgba(0,0,0,.35)}
.lesson-custom-scope .bio-compare .bc-pause summary::-webkit-details-marker{display:none}
.lesson-custom-scope .bio-compare .bc-pause summary::before,.lesson-custom-scope .bio-compare .bc-pause summary::after{content:"";width:.28rem;height:.95rem;border-radius:.1rem;background:#3b2100}
.lesson-custom-scope .bio-compare .bc-pause summary::before{margin-right:.28rem}
.lesson-custom-scope .bio-compare .bc-pause[open] summary::before{width:0;height:0;margin:0;border-style:solid;border-width:.55rem 0 .55rem .95rem;border-color:transparent transparent transparent #3b2100;background:none;border-radius:0;transform:translateX(.12rem)}
.lesson-custom-scope .bio-compare .bc-pause[open] summary::after{display:none}

/* ═══ SCENE — 100 second timeline ═══ */
.lesson-custom-scope .bio-compare .bs{grid-row:2;position:relative;width:100%;aspect-ratio:16/10;max-height:78vh;margin:0 auto;border-radius:1.1rem;overflow:hidden;background:radial-gradient(circle at 50% 45%,#0d2b38 0%,#05161f 70%,#020a10 100%);direction:rtl;font-size:min(1.55vh,1.75vw)}
.lesson-custom-scope .bio-compare .bs>*{position:absolute}

/* Ambient background */
.lesson-custom-scope .bio-compare .bg-grid{position:absolute;inset:0;background-image:linear-gradient(rgba(45,212,191,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(45,212,191,.04) 1px,transparent 1px);background-size:3em 3em;pointer-events:none;animation:gridShift 30s linear infinite}
@keyframes gridShift{to{background-position:3em 3em}}
.lesson-custom-scope .bio-compare .bg-glow{position:absolute;width:25em;height:25em;border-radius:50%;filter:blur(3em);pointer-events:none;opacity:.35}
.lesson-custom-scope .bio-compare .bg-glow.g1{top:-8em;left:-8em;background:radial-gradient(circle,#22c55e,transparent 70%);animation:glowFloat 20s ease-in-out infinite}
.lesson-custom-scope .bio-compare .bg-glow.g2{bottom:-8em;right:-8em;background:radial-gradient(circle,#0ea5e9,transparent 70%);animation:glowFloat 24s ease-in-out infinite reverse}
@keyframes glowFloat{0%,100%{transform:translate(0,0)}50%{transform:translate(3em,2em)}}

/* INTRO CARD (0-10s) */
.lesson-custom-scope .bio-compare .intro-card{top:50%;left:50%;transform:translate(-50%,-50%);text-align:center;opacity:0;animation:introFlow 100s linear infinite}
.lesson-custom-scope .bio-compare .intro-card .ic-title{font-family:"Amiri Quran",serif;font-size:3.2em;font-weight:800;background:linear-gradient(135deg,#fef3c7,#5eead4,#c4b5fd,#fef3c7);background-size:300% auto;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:titleSh 6s linear infinite;line-height:1.3;white-space:nowrap}
@keyframes titleSh{to{background-position:300% center}}
.lesson-custom-scope .bio-compare .intro-card .ic-sub{margin-top:1em;font-size:1.6em;color:rgba(255,255,255,.7);letter-spacing:.05em}
.lesson-custom-scope .bio-compare .intro-card .ic-line{width:8em;height:.15em;margin:1.5em auto 0;background:linear-gradient(90deg,transparent,var(--gold,#d4af37),transparent);border-radius:1px}
@keyframes introFlow{
  0%{opacity:0;transform:translate(-50%,-50%) scale(.9)}
  2%,8%{opacity:1;transform:translate(-50%,-50%) scale(1)}
  10%,100%{opacity:0;transform:translate(-50%,-50%) scale(1.1)}
}

/* ═══ PLANT CELL — 9 scenes in 100s ═══ */
.lesson-custom-scope .bio-compare .plant{top:50%;left:50%;width:18em;height:16em;transform:translate(-50%,-50%) scale(0);animation:plantFlow 100s ease-in-out infinite;will-change:transform,opacity,left,top}
.lesson-custom-scope .bio-compare .plant .p-wall{position:absolute;inset:0;border-radius:50% 50% 45% 55% / 55% 45% 55% 45%;background:linear-gradient(135deg,#15803d,#166534 70%);box-shadow:inset 0 0 1.4em rgba(0,0,0,.5),0 0 1.6em rgba(34,197,94,.55)}
.lesson-custom-scope .bio-compare .plant .p-wall-shine{position:absolute;inset:-.15em;border-radius:50% 50% 45% 55% / 55% 45% 55% 45%;border:.15em solid transparent;background:linear-gradient(135deg,rgba(253,224,71,.6),transparent 60%) border-box;-webkit-mask:linear-gradient(#fff 0 0) padding-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask-composite:exclude;opacity:0;animation:wallShine 100s linear infinite}
@keyframes wallShine{
  0%,18%{opacity:0}
  20%,26%{opacity:1}
  28%,100%{opacity:0}
}
.lesson-custom-scope .bio-compare .plant .p-membrane{position:absolute;inset:.9em;border-radius:50% 50% 45% 55% / 55% 45% 55% 45%;background:radial-gradient(circle at 35% 30%,#bbf7d0,#34d399 65%,#059669);box-shadow:inset 0 0 1.5em rgba(4,120,87,.5)}
.lesson-custom-scope .bio-compare .plant .p-cyto{position:absolute;inset:1.4em;border-radius:50% 50% 45% 55% / 55% 45% 55% 45%;background:radial-gradient(circle at 40% 30%,rgba(255,255,255,.5),rgba(52,211,153,.25))}
.lesson-custom-scope .bio-compare .plant .p-vac{position:absolute;top:52%;left:50%;transform:translate(-50%,-50%);width:7em;height:6em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#f0f9ff,#bfdbfe 80%);box-shadow:inset 0 0 .8em rgba(30,64,175,.3);animation:vacP 6s ease-in-out infinite}
@keyframes vacP{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-50%) scale(1.05)}}
.lesson-custom-scope .bio-compare .plant .p-nucleus{position:absolute;top:30%;left:64%;width:2.8em;height:2.8em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fcd34d,#b45309);box-shadow:0 0 .6em rgba(212,175,55,.9)}
.lesson-custom-scope .bio-compare .plant .p-nucleolus{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:1em;height:1em;border-radius:50%;background:radial-gradient(circle,#7c2d12,#451a03)}
.lesson-custom-scope .bio-compare .plant .chloro{position:absolute;width:2.1em;height:1.05em;border-radius:50%;background:linear-gradient(135deg,#22c55e,#15803d);box-shadow:0 0 .5em rgba(34,197,94,.85);animation:chlW 3s ease-in-out infinite}
.lesson-custom-scope .bio-compare .plant .chloro.c1{top:16%;left:16%;animation-delay:0s}
.lesson-custom-scope .bio-compare .plant .chloro.c2{top:20%;left:42%;animation-delay:.4s}
.lesson-custom-scope .bio-compare .plant .chloro.c3{top:13%;right:20%;animation-delay:.8s}
.lesson-custom-scope .bio-compare .plant .chloro.c4{bottom:24%;left:14%;animation-delay:1.2s}
.lesson-custom-scope .bio-compare .plant .chloro.c5{bottom:18%;right:18%;animation-delay:1.6s}
.lesson-custom-scope .bio-compare .plant .chloro.c6{bottom:28%;right:36%;animation-delay:2s}
.lesson-custom-scope .bio-compare .plant .chloro.c7{top:44%;left:10%;animation-delay:2.4s}
.lesson-custom-scope .bio-compare .plant .chloro.c8{bottom:42%;right:8%;animation-delay:2.8s}
@keyframes chlW{0%,100%{transform:rotate(-8deg) scale(1)}50%{transform:rotate(8deg) scale(1.05)}}
.lesson-custom-scope .bio-compare .plant .p-label{position:absolute;top:calc(100% + .5em);left:50%;transform:translateX(-50%);padding:.25em .9em;background:linear-gradient(135deg,#22c55e,#15803d);color:#fff;font-size:.85em;font-weight:700;border-radius:999px;box-shadow:0 .3em .6em rgba(0,0,0,.4);white-space:nowrap}

/* Plant movement across 9 scenes */
@keyframes plantFlow{
  0%,10%{transform:translate(-50%,-50%) scale(0);opacity:0;left:50%;top:50%}
  13%,18%{transform:translate(-50%,-50%) scale(1);opacity:1;left:50%;top:50%}
  20%,28%{transform:translate(-50%,-50%) scale(1);opacity:1;left:50%;top:50%}
  31%,38%{transform:translate(-50%,-50%) scale(.95);opacity:1;left:50%;top:50%}
  41%,50%{transform:translate(-50%,-50%) scale(.62);opacity:1;left:28%;top:52%}
  53%,62%{transform:translate(-50%,-50%) scale(.62);opacity:1;left:28%;top:52%}
  65%,80%{transform:translate(-50%,-50%) scale(.62);opacity:1;left:28%;top:52%}
  83%,88%{transform:translate(-50%,-50%) scale(.62);opacity:1;left:28%;top:52%}
  92%,100%{transform:translate(-50%,-50%) scale(.5);opacity:.9;left:28%;top:52%}
}

/* ═══ ANIMAL CELL ═══ */
.lesson-custom-scope .bio-compare .animal{top:50%;left:50%;width:16em;height:14em;transform:translate(-50%,-50%) scale(0);animation:animalFlow 100s ease-in-out infinite;will-change:transform,opacity,left,top}
.lesson-custom-scope .bio-compare .animal .a-membrane{position:absolute;inset:0;border-radius:45% 55% 48% 52% / 50% 50% 50% 50%;background:radial-gradient(circle at 38% 32%,#e0f2fe,#7dd3fc 60%,#0284c7);box-shadow:inset 0 0 1.4em rgba(3,105,161,.4),0 0 1.4em rgba(14,165,233,.4)}
.lesson-custom-scope .bio-compare .animal .a-cyto{position:absolute;inset:.7em;border-radius:45% 55% 48% 52% / 50% 50% 50% 50%;background:radial-gradient(circle at 40% 30%,rgba(255,255,255,.6),rgba(125,211,252,.3))}
.lesson-custom-scope .bio-compare .animal .a-nucleus{position:absolute;top:36%;left:58%;width:3em;height:3em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#c4b5fd,#6d28d9);box-shadow:0 0 .6em rgba(139,92,246,.9)}
.lesson-custom-scope .bio-compare .animal .a-nucleolus{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:1em;height:1em;border-radius:50%;background:radial-gradient(circle,#4c1d95,#1e1b4b)}
.lesson-custom-scope .bio-compare .animal .a-mito{position:absolute;width:2.4em;height:1.1em;border-radius:50%;background:linear-gradient(135deg,#0ea5e9,#0369a1);box-shadow:0 0 .5em rgba(3,105,161,.8);animation:mitoW 4s ease-in-out infinite}
.lesson-custom-scope .bio-compare .animal .a-mito.m1{top:18%;left:18%;animation-delay:0s}
.lesson-custom-scope .bio-compare .animal .a-mito.m2{bottom:22%;left:26%;animation-delay:.6s}
.lesson-custom-scope .bio-compare .animal .a-mito.m3{top:56%;left:14%;animation-delay:1.2s}
@keyframes mitoW{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}
.lesson-custom-scope .bio-compare .animal .a-vac{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.9),rgba(191,219,254,.6))}
.lesson-custom-scope .bio-compare .animal .a-vac.v1{top:60%;left:22%;width:1.3em;height:1.3em}
.lesson-custom-scope .bio-compare .animal .a-vac.v2{bottom:36%;right:16%;width:1em;height:1em}
.lesson-custom-scope .bio-compare .animal .a-centrioles{position:absolute;top:16%;right:20%;width:3em;height:3em;animation:centSpin 8s linear infinite}
@keyframes centSpin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
.lesson-custom-scope .bio-compare .animal .ct-c{position:absolute;width:1.4em;height:.55em;background:linear-gradient(90deg,#fbbf24,#f59e0b);border-radius:.2em;box-shadow:0 0 .5em rgba(245,158,11,.9)}
.lesson-custom-scope .bio-compare .animal .ct-c.c1{top:20%;left:0}
.lesson-custom-scope .bio-compare .animal .ct-c.c2{bottom:20%;right:0}
.lesson-custom-scope .bio-compare .animal .a-label{position:absolute;top:calc(100% + .5em);left:50%;transform:translateX(-50%);padding:.25em .9em;background:linear-gradient(135deg,#0ea5e9,#0369a1);color:#fff;font-size:.85em;font-weight:700;border-radius:999px;box-shadow:0 .3em .6em rgba(0,0,0,.4);white-space:nowrap}

@keyframes animalFlow{
  0%,38%{transform:translate(-50%,-50%) scale(0);opacity:0;left:50%;top:50%}
  41%,44%{transform:translate(-50%,-50%) scale(1);opacity:1;left:50%;top:50%}
  46%,54%{transform:translate(-50%,-50%) scale(1);opacity:1;left:50%;top:50%}
  56%,65%{transform:translate(-50%,-50%) scale(.95);opacity:1;left:50%;top:50%}
  68%,78%{transform:translate(-50%,-50%) scale(.62);opacity:1;left:72%;top:52%}
  80%,90%{transform:translate(-50%,-50%) scale(.62);opacity:1;left:72%;top:52%}
  92%,100%{transform:translate(-50%,-50%) scale(.5);opacity:.9;left:72%;top:52%}
}

/* ═══ TAGS — 14 tags timed ═══ */
.lesson-custom-scope .bio-compare .tag{padding:.35em .9em;background:rgba(5,24,26,.9);border:.14em solid rgba(255,255,255,.42);border-radius:1em;white-space:nowrap;font-size:1.55em;color:#fde7b0;font-weight:700;box-shadow:0 .35em .8em rgba(0,0,0,.5);opacity:0;pointer-events:none}

.lesson-custom-scope .bio-compare .tg-plant{top:14%;left:50%;transform:translateX(-50%);animation:tgA 100s linear infinite}
@keyframes tgA{0%,12%{opacity:0;transform:translateX(-50%) translateY(1em)}14%,18%{opacity:1;transform:translateX(-50%) translateY(0)}20%,100%{opacity:0}}
.lesson-custom-scope .bio-compare .tg-wall1{top:calc(50% + 8.5em);left:50%;transform:translateX(-50%);animation:tgB 100s linear infinite}
@keyframes tgB{0%,20%{opacity:0}22%,26%{opacity:1}28%,100%{opacity:0}}
.lesson-custom-scope .bio-compare .tg-wall2{top:calc(50% + 10.5em);left:50%;transform:translateX(-50%);animation:tgB2 100s linear infinite}
@keyframes tgB2{0%,24%{opacity:0}26%,29%{opacity:1}31%,100%{opacity:0}}
.lesson-custom-scope .bio-compare .tg-animal{top:14%;left:50%;transform:translateX(-50%);animation:tgC 100s linear infinite}
@keyframes tgC{0%,40%{opacity:0;transform:translateX(-50%) translateY(1em)}42%,46%{opacity:1;transform:translateX(-50%) translateY(0)}48%,100%{opacity:0}}
.lesson-custom-scope .bio-compare .tg-memb1{top:calc(50% + 8.5em);left:50%;transform:translateX(-50%);animation:tgC2 100s linear infinite}
@keyframes tgC2{0%,48%{opacity:0}50%,54%{opacity:1}56%,100%{opacity:0}}
.lesson-custom-scope .bio-compare .tg-chloro{top:22%;left:6%;animation:tgD 100s linear infinite}
@keyframes tgD{0%,52%{opacity:0;transform:translateX(-1em)}54%,60%{opacity:1;transform:translateX(0)}62%,100%{opacity:0}}
.lesson-custom-scope .bio-compare .tg-photo{top:32%;left:6%;animation:tgD2 100s linear infinite}
@keyframes tgD2{0%,56%{opacity:0}58%,62%{opacity:1}64%,100%{opacity:0}}
.lesson-custom-scope .bio-compare .tg-other{top:42%;left:6%;animation:tgD3 100s linear infinite}
@keyframes tgD3{0%,60%{opacity:0}62%,66%{opacity:1}68%,100%{opacity:0}}
.lesson-custom-scope .bio-compare .tg-cent{top:22%;right:6%;animation:tgE 100s linear infinite}
@keyframes tgE{0%,64%{opacity:0;transform:translateX(1em)}66%,70%{opacity:1;transform:translateX(0)}72%,100%{opacity:0}}
.lesson-custom-scope .bio-compare .tg-cent2{top:32%;right:6%;animation:tgE2 100s linear infinite}
@keyframes tgE2{0%,68%{opacity:0}70%,73%{opacity:1}75%,100%{opacity:0}}
.lesson-custom-scope .bio-compare .tg-divide{top:42%;right:6%;animation:tgE3 100s linear infinite}
@keyframes tgE3{0%,71%{opacity:0}73%,76%{opacity:1}78%,100%{opacity:0}}
.lesson-custom-scope .bio-compare .tg-vac{top:calc(50% + 12.5em);left:32%;transform:translateX(-50%);animation:tgF 100s linear infinite}
@keyframes tgF{0%,76%{opacity:0}78%,82%{opacity:1}84%,100%{opacity:0}}
.lesson-custom-scope .bio-compare .tg-vacs{top:calc(50% + 12.5em);left:68%;transform:translateX(-50%);animation:tgF2 100s linear infinite}
@keyframes tgF2{0%,79%{opacity:0}81%,84%{opacity:1}86%,100%{opacity:0}}
.lesson-custom-scope .bio-compare .tg-final{top:88%;left:22%;transform:translateX(-50%);animation:tgG 100s linear infinite}
@keyframes tgG{0%,83%{opacity:0}85%,88%{opacity:1}90%,100%{opacity:0}}
.lesson-custom-scope .bio-compare .tg-final2{top:88%;left:50%;transform:translateX(-50%);animation:tgG2 100s linear infinite}
@keyframes tgG2{0%,85%{opacity:0}87%,90%{opacity:1}92%,100%{opacity:0}}
.lesson-custom-scope .bio-compare .tg-final3{top:88%;left:78%;transform:translateX(-50%);animation:tgG3 100s linear infinite}
@keyframes tgG3{0%,87%{opacity:0}89%,92%{opacity:1}94%,100%{opacity:0}}

/* ═══ BANNERS — comparison headlines ═══ */
.lesson-custom-scope .bio-compare .banner{top:5%;left:50%;transform:translateX(-50%);padding:.5em 1.5em;border-radius:1em;font-size:2em;font-weight:800;box-shadow:0 .4em 1.2em rgba(0,0,0,.4);opacity:0;white-space:nowrap}
.lesson-custom-scope .bio-compare .banner.b1{background:linear-gradient(135deg,#fbbf24,#d97706);color:#451a03;animation:bA 100s linear infinite}
@keyframes bA{0%,18%{opacity:0;transform:translateX(-50%) translateY(-1em)}20%,28%{opacity:1;transform:translateX(-50%) translateY(0)}30%,100%{opacity:0}}
.lesson-custom-scope .bio-compare .banner.b2{background:linear-gradient(135deg,#22c55e,#15803d);color:#fff;animation:bB 100s linear infinite}
@keyframes bB{0%,52%{opacity:0;transform:translateX(-50%) translateY(-1em)}54%,60%{opacity:1;transform:translateX(-50%) translateY(0)}62%,100%{opacity:0}}
.lesson-custom-scope .bio-compare .banner.b3{background:linear-gradient(135deg,#a78bfa,#6d28d9);color:#fff;animation:bC 100s linear infinite}
@keyframes bC{0%,64%{opacity:0;transform:translateX(-50%) translateY(-1em)}66%,72%{opacity:1;transform:translateX(-50%) translateY(0)}74%,100%{opacity:0}}
.lesson-custom-scope .bio-compare .banner.b4{background:linear-gradient(135deg,#38bdf8,#0284c7);color:#fff;animation:bD 100s linear infinite}
@keyframes bD{0%,76%{opacity:0;transform:translateX(-50%) translateY(-1em)}78%,84%{opacity:1;transform:translateX(-50%) translateY(0)}86%,100%{opacity:0}}
.lesson-custom-scope .bio-compare .banner.b5{background:linear-gradient(135deg,#fb7185,#e11d48);color:#fff;animation:bE 100s linear infinite}
@keyframes bE{0%,86%{opacity:0;transform:translateX(-50%) translateY(-1em)}88%,92%{opacity:1;transform:translateX(-50%) translateY(0)}94%,100%{opacity:0}}

/* ═══ FOCUS RINGS ═══ */
.lesson-custom-scope .bio-compare .focus{border-radius:50%;border:.25em solid #fde047;box-shadow:0 0 1.5em rgba(253,224,71,.9),inset 0 0 1em rgba(253,224,71,.4);opacity:0;pointer-events:none}
.lesson-custom-scope .bio-compare .focus.f-wall{top:calc(50% - 5.8em);left:calc(28% - 5.8em);width:11.6em;height:11.6em;animation:fA 100s linear infinite}
@keyframes fA{0%,20%{opacity:0;transform:scale(.7)}22%,28%{opacity:1;transform:scale(1)}30%,100%{opacity:0}}
.lesson-custom-scope .bio-compare .focus.f-memb{top:calc(50% - 4em);left:calc(72% - 4em);width:8em;height:8em;animation:fB 100s linear infinite}
@keyframes fB{0%,48%{opacity:0;transform:scale(.7)}50%,56%{opacity:1;transform:scale(1)}58%,100%{opacity:0}}
.lesson-custom-scope .bio-compare .focus.f-chloro{top:calc(50% - 4em);left:calc(28% - 4em);width:8em;height:8em;animation:fC 100s linear infinite}
@keyframes fC{0%,52%{opacity:0;transform:scale(.7)}54%,62%{opacity:1;transform:scale(1)}64%,100%{opacity:0}}
.lesson-custom-scope .bio-compare .focus.f-cent{top:calc(50% - 3em);left:calc(72% - 3em);width:6em;height:6em;animation:fD 100s linear infinite}
@keyframes fD{0%,64%{opacity:0;transform:scale(.7)}66%,72%{opacity:1;transform:scale(1)}74%,100%{opacity:0}}
.lesson-custom-scope .bio-compare .focus.f-vac{top:calc(50% - 4em);left:calc(28% - 4em);width:8em;height:8em;border-color:#7dd3fc;box-shadow:0 0 1.5em rgba(125,211,252,.9),inset 0 0 1em rgba(125,211,252,.4);animation:fE 100s linear infinite}
@keyframes fE{0%,76%{opacity:0;transform:scale(.7)}78%,84%{opacity:1;transform:scale(1)}86%,100%{opacity:0}}

/* ═══ FINAL GLOW ═══ */
.lesson-custom-scope .bio-compare .final-glow{top:50%;left:50%;width:35em;height:35em;border-radius:50%;transform:translate(-50%,-50%) scale(0);background:radial-gradient(circle,rgba(251,191,36,.45),transparent 70%);filter:blur(1.5em);opacity:0;pointer-events:none;animation:fg 100s linear infinite}
@keyframes fg{0%,90%{opacity:0;transform:translate(-50%,-50%) scale(.5)}93%,98%{opacity:1;transform:translate(-50%,-50%) scale(1.3)}100%{opacity:0}}

/* ═══ SUBTITLES ═══ */
.lesson-custom-scope .bio-compare .bc-subs{grid-row:3;position:relative;min-height:5.5rem;margin-top:.7rem;padding:.9rem .7rem .5rem;text-align:center;overflow:hidden;direction:rtl}
.lesson-custom-scope .bio-compare .bc-subs p{position:absolute;inset:.5rem 1rem auto;margin:0;font-size:1.02rem;font-weight:600;line-height:1.85;color:#f4fff9;opacity:0;animation:subC 100s linear infinite;text-shadow:0 1px 3px rgba(0,0,0,.6)}
.lesson-custom-scope .bio-compare .bc-subs .c1{animation-delay:0s}
.lesson-custom-scope .bio-compare .bc-subs .c2{animation-delay:-92.857s}
.lesson-custom-scope .bio-compare .bc-subs .c3{animation-delay:-85.714s}
.lesson-custom-scope .bio-compare .bc-subs .c4{animation-delay:-78.571s}
.lesson-custom-scope .bio-compare .bc-subs .c5{animation-delay:-71.428s}
.lesson-custom-scope .bio-compare .bc-subs .c6{animation-delay:-64.285s}
.lesson-custom-scope .bio-compare .bc-subs .c7{animation-delay:-57.142s}
.lesson-custom-scope .bio-compare .bc-subs .c8{animation-delay:-50s}
.lesson-custom-scope .bio-compare .bc-subs .c9{animation-delay:-42.857s}
.lesson-custom-scope .bio-compare .bc-subs .c10{animation-delay:-35.714s}
.lesson-custom-scope .bio-compare .bc-subs .c11{animation-delay:-28.571s}
.lesson-custom-scope .bio-compare .bc-subs .c12{animation-delay:-21.428s}
.lesson-custom-scope .bio-compare .bc-subs .c13{animation-delay:-14.285s}
.lesson-custom-scope .bio-compare .bc-subs .c14{animation-delay:-7.142s}
@keyframes subC{
  0%,2%{opacity:0;transform:translateY(.3rem)}
  3%,5%{opacity:1;transform:translateY(0)}
  6%,100%{opacity:0;transform:translateY(-.3rem)}
}

/* ═══ PROGRESS ═══ */
.lesson-custom-scope .bio-compare .bc-bar{grid-row:4;display:flex;align-items:center;min-height:2.2rem;padding:0 .25rem;direction:ltr}
.lesson-custom-scope .bio-compare .bc-prog{flex:1;height:.4rem;border-radius:999px;background:rgba(255,255,255,.18);overflow:hidden;margin-left:3.8rem;direction:rtl}
.lesson-custom-scope .bio-compare .bc-prog i{display:block;height:100%;width:100%;transform-origin:100% 50%;background:linear-gradient(270deg,#fbbf24,#2dd4bf);animation:progF 100s linear infinite}
@keyframes progF{from{transform:scaleX(0)}to{transform:scaleX(1)}}

.lesson-custom-scope .bio-compare .bc-chips{grid-row:5;display:flex;gap:.35rem;flex-wrap:wrap;justify-content:center;padding:.7rem .2rem .1rem;direction:rtl}
.lesson-custom-scope .bio-compare .bc-chips span{font-size:.78rem;padding:.2rem .8rem;border-radius:999px;background:rgba(255,255,255,.13);color:rgba(255,255,255,.85);border:1px solid rgba(255,255,255,.08)}

.lesson-custom-scope .bio-compare .bc-script{grid-row:6;display:none;margin:.6rem 0 0;padding-right:1.3rem;color:#dff5ef;direction:rtl}

/* ═══ PAUSE :has ═══ */
.lesson-custom-scope .bio-compare .bc:has(.bc-pause[open]) .bs *,
.lesson-custom-scope .bio-compare .bc:has(.bc-pause[open]) .bs,
.lesson-custom-scope .bio-compare .bc:has(.bc-pause[open]) .bc-subs p,
.lesson-custom-scope .bio-compare .bc:has(.bc-pause[open]) .bc-prog i,
.lesson-custom-scope .bio-compare .bc:has(.bc-pause[open]) .bc-rec{animation-play-state:paused}

/* ═══ MOBILE ═══ */
@media(max-width:1024px){
  .lesson-custom-scope .bio-compare .hero{grid-template-columns:1fr;padding:2rem 1.25rem}
  .lesson-custom-scope .bio-compare .title{font-size:2rem;justify-content:center}
  .lesson-custom-scope .bio-compare .obj-grid{grid-template-columns:1fr}
  .lesson-custom-scope .bio-compare .band{padding:1.25rem 1rem}
}
@media(max-width:640px){
  .lesson-custom-scope .bio-compare .bs{font-size:min(1.35vh,2.3vw);aspect-ratio:4/5;max-height:75vh}
  .lesson-custom-scope .bio-compare .bc-subs{min-height:7rem}
  .lesson-custom-scope .bio-compare .bc-subs p{font-size:.86rem;line-height:1.7}
  .lesson-custom-scope .bio-compare .bc-chips span{font-size:.7rem}
}`;

const payload = JSON.stringify({
  version: 1, blocks,
  layout: { html, css },
  i18n: { ar: { blocks, layout: { html, css } } }
});

(async () => {
  const id = 'lesson-g12-bio-1-1-15';
  const [r] = await db.query(
    `UPDATE school_lessons SET content_json = ?, content_json_published = ?,
       status = 'published', has_custom_layout = 1, exercise_block_count = 10,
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
