require('dotenv').config();
const db = require('../config/database');

// ═══════════════════════════════════════════════════════════════
//  lesson-g12-bio-1-1-05 — الخلية بدائية النواة
//  Source: كتاب علم الأحياء — السادس الإعدادي العلمي · ص 11–12
//  كل الأسئلة مُستمدة حرفياً من نص الكتاب
// ═══════════════════════════════════════════════════════════════
const blocks = [
  // ── نص الكتاب، حرفياً ─────────────────────────────────────
  { id: 'book1', type: 'custom.callout', props: {
    kind: 'info',
    text: 'تعد الخلية بدائية النواة أقل الخلايا تطوراً، كونها أكثرها بدائية من حيث الشكل والتركيب وتتميز بالآتي:'
  }},
  { id: 'book2', type: 'custom.callout', props: {
    kind: 'tip',
    text: '• لهذه الخلية نواة بدون غشاء نووي وتدعى بمنطقة النواة أو المنطقة النووية (Nucleoid).'
  }},
  { id: 'book3', type: 'custom.callout', props: {
    kind: 'tip',
    text: '• يفتقد سايتوبلازم الخلية بدائية النواة عضيات غشائية كأجسام كولجي (Golgi Bodies) والمايتوكوندريا (Mitochondria)، إلا أنه يحوي رايبوسومات تظهر بهيئة حبيبات صغيرة كثيرة العدد تقوم ببناء البروتينات.'
  }},
  { id: 'book4', type: 'custom.callout', props: {
    kind: 'tip',
    text: '• تتمثل الخلية بدائية النواة بالطحالب الخضر المزرقة (Blue Green Algae) والبكتيريا.'
  }},
  { id: 'book5', type: 'custom.callout', props: {
    kind: 'info',
    text: 'تمثل كل خلية بكتيرية كائناً بدائي النواة، ويحيط بها جدار صلب مؤلف من مركبات كيميائية (البروتين والدهون وعديد السكريد)، وإلى الداخل من هذا الجدار الصلب يوجد الغشاء البلازمي (Plasma Membrane). وهو غشاء نصف ناضح يحيط بالسايتوبلازم الذي يحوي المنطقة النووية (Nucleoid) حيث ينعدم الغلاف النووي والنوية على خلاف ما هو موجود في الخلايا حقيقية النواة، كما يحوي السايتوبلازم على الرايبوسومات وقد تمتلك بعض أنواع البكتيريا المتحركة أسواط (Flagella).'
  }},

  // ── أسئلة صح/خطأ — كل إجابة من نص الكتاب ─────────────────
  { id: 'tf1', type: 'custom.trueFalse', props: {
    question: 'تعد الخلية بدائية النواة أقل الخلايا تطوراً.',
    answer: true,
    explanation: 'صحيح — هكذا يبدأ الدرس في الكتاب: «تعد الخلية بدائية النواة أقل الخلايا تطوراً، كونها أكثرها بدائية من حيث الشكل والتركيب».'
  }},
  { id: 'tf2', type: 'custom.trueFalse', props: {
    question: 'للخلية بدائية النواة نواة واضحة محاطة بغشاء نووي.',
    answer: false,
    explanation: 'خطأ — للخلية بدائية النواة نواة بدون غشاء نووي وتدعى بمنطقة النواة أو المنطقة النووية (Nucleoid).'
  }},
  { id: 'tf3', type: 'custom.trueFalse', props: {
    question: 'يفتقد سايتوبلازم الخلية بدائية النواة عضيات غشائية كأجسام كولجي والمايتوكوندريا.',
    answer: true,
    explanation: 'صحيح — نص الكتاب: «يفتقد سايتوبلازم الخلية بدائية النواة عضيات غشائية كأجسام كولجي والمايتوكوندريا».'
  }},
  { id: 'tf4', type: 'custom.trueFalse', props: {
    question: 'يحتوي سايتوبلازم الخلية بدائية النواة على رايبوسومات تقوم ببناء البروتينات.',
    answer: true,
    explanation: 'صحيح — «إلا أنه يحوي رايبوسومات تظهر بهيئة حبيبات صغيرة كثيرة العدد تقوم ببناء البروتينات».'
  }},
  { id: 'tf5', type: 'custom.trueFalse', props: {
    question: 'الجدار الصلب للخلية البكتيرية مؤلف من مركبات كيميائية هي: البروتين والدهون وعديد السكريد.',
    answer: true,
    explanation: 'صحيح — «ويحيط بها جدار صلب مؤلف من مركبات كيميائية (البروتين والدهون وعديد السكريد)».'
  }},
  { id: 'tf6', type: 'custom.trueFalse', props: {
    question: 'الغشاء البلازمي في الخلية البكتيرية غشاء تام النفاذية.',
    answer: false,
    explanation: 'خطأ — «وهو غشاء نصف ناضح يحيط بالسايتوبلازم».'
  }},
  { id: 'tf7', type: 'custom.trueFalse', props: {
    question: 'قد تمتلك بعض أنواع البكتيريا المتحركة أسواط (Flagella).',
    answer: true,
    explanation: 'صحيح — نص الكتاب: «وقد تمتلك بعض أنواع البكتيريا المتحركة أسواط (Flagella)».'
  }},

  // ── أسئلة اختيار من متعدد — كل خيار من الكتاب ─────────────
  { id: 'q1', type: 'custom.quiz', props: {
    question: 'تُدعى نواة الخلية بدائية النواة (التي تفتقد الغشاء النووي):',
    options: ['النوية', 'المنطقة النووية (Nucleoid)', 'الغلاف النووي', 'الجسيم المركزي'],
    answerIndex: 1,
    explanation: 'نص الكتاب: «لهذه الخلية نواة بدون غشاء نووي وتدعى بمنطقة النواة أو المنطقة النووية (Nucleoid)».'
  }},
  { id: 'q2', type: 'custom.quiz', props: {
    question: 'أيُّ العضيات التالية تفتقدها الخلية بدائية النواة؟',
    options: ['الرايبوسومات', 'المايتوكوندريا وأجسام كولجي', 'المنطقة النووية', 'الغشاء البلازمي'],
    answerIndex: 1,
    explanation: 'نص الكتاب: «يفتقد سايتوبلازم الخلية بدائية النواة عضيات غشائية كأجسام كولجي (Golgi Bodies) والمايتوكوندريا (Mitochondria)».'
  }},
  { id: 'q3', type: 'custom.quiz', props: {
    question: 'من الأمثلة على الخلايا بدائية النواة:',
    options: ['خلايا النبات', 'خلايا الحيوان', 'الطحالب الخضر المزرقة والبكتيريا', 'خلايا الفطريات'],
    answerIndex: 2,
    explanation: 'نص الكتاب: «تتمثل الخلية بدائية النواة بالطحالب الخضر المزرقة (Blue Green Algae) والبكتيريا».'
  }},
  { id: 'q4', type: 'custom.quiz', props: {
    question: 'ما التركيب الذي يحيط بالخلية البكتيرية من الخارج ويؤلف من البروتين والدهون وعديد السكريد؟',
    options: ['الغشاء البلازمي', 'المنطقة النووية', 'الجدار الصلب (جدار الخلية)', 'السايتوبلازم'],
    answerIndex: 2,
    explanation: 'نص الكتاب: «ويحيط بها جدار صلب مؤلف من مركبات كيميائية (البروتين والدهون وعديد السكريد)».'
  }},
  { id: 'q5', type: 'custom.quiz', props: {
    question: 'ما وظيفة الرايبوسومات في الخلية بدائية النواة؟',
    options: ['بناء الدهون', 'بناء البروتينات', 'تخزين الطاقة', 'نقل المواد'],
    answerIndex: 1,
    explanation: 'نص الكتاب: الرايبوسومات «تقوم ببناء البروتينات».'
  }},
  { id: 'q6', type: 'custom.quiz', props: {
    question: 'ما وصف الغشاء البلازمي في الخلية البكتيرية؟',
    options: ['غشاء تام النفاذية', 'غشاء غير نافذ', 'غشاء نصف ناضح', 'غشاء اختياري النفاذية التامة'],
    answerIndex: 2,
    explanation: 'نص الكتاب: «وهو غشاء نصف ناضح يحيط بالسايتوبلازم».'
  }},
  { id: 'q7', type: 'custom.quiz', props: {
    question: 'ما الذي يمكّن بعض أنواع البكتيريا من الحركة؟',
    options: ['الأهداب', 'الأهلب الجنسية', 'الأسواط (Flagella)', 'المحفظة'],
    answerIndex: 2,
    explanation: 'نص الكتاب: «وقد تمتلك بعض أنواع البكتيريا المتحركة أسواط (Flagella)».'
  }},

  // ── نشاط كتابي ───────────────────────────────────────────
  { id: 'w', type: 'custom.writing', props: {
    prompt: 'اذكر ثلاثاً من خصائص الخلية بدائية النواة كما وردت في الكتاب.',
    hint: 'تحدث عن: النواة، العضيات، الأمثلة.',
    sample: 'الخصيصة الأولى: نواتها بدون غشاء نووي وتدعى بالمنطقة النووية. الثانية: تفتقد عضيات غشائية كأجسام كولجي والمايتوكوندريا لكنها تحوي رايبوسومات. الثالثة: تتمثل بالطحالب الخضر المزرقة والبكتيريا.',
    minLength: 40, maxLength: 400, rows: 5
  }},
  { id: 'div', type: 'divider' }
];

// ═══════════════════════════════════════════════════════════════
//  HTML — full-width with detailed bacterial cell
// ═══════════════════════════════════════════════════════════════
const html = `<div class="bio-prokaryote">

  <!-- ═══════════ HERO — full bleed ═══════════ -->
  <header class="hero">
    <div class="hero-bubbles">
      <span class="hb b1"></span><span class="hb b2"></span><span class="hb b3"></span>
      <span class="hb b4"></span><span class="hb b5"></span><span class="hb b6"></span>
      <span class="hb b7"></span><span class="hb b8"></span><span class="hb b9"></span>
      <span class="hb b10"></span><span class="hb b11"></span><span class="hb b12"></span>
    </div>

    <div class="hero-left">
      <div class="chapter-badge">
        <span class="badge-dot"></span>
        الفصل الأول · الدرس 5
      </div>
      <h1 class="hero-title">
        <span class="word w1">الخلية</span>
        <span class="word w2">بدائية النواة</span>
      </h1>
      <p class="hero-sub">أبسط أنواع الخلايا — بلا نواة حقيقية، بلا عضيات غشائية، لكنها قادرة على الحياة</p>
      <div class="hero-meta">
        <span class="meta-chip"><span class="chip-ico">⏱</span>35 دقيقة</span>
        <span class="meta-chip"><span class="chip-ico">📖</span>ص 11 – 12</span>
        <span class="meta-chip"><span class="chip-ico">🧬</span>السادس العلمي</span>
      </div>
    </div>

    <div class="hero-right">
      <div class="hero-bacteria">
        <div class="hb-capsule"></div>
        <div class="hb-wall"></div>
        <div class="hb-membrane"></div>
        <div class="hb-cytoplasm">
          <div class="hb-nucleoid">
            <div class="nuc-tangle n1"></div>
            <div class="nuc-tangle n2"></div>
            <div class="nuc-tangle n3"></div>
            <div class="nuc-tangle n4"></div>
          </div>
          <div class="hb-ribosome r1"></div><div class="hb-ribosome r2"></div>
          <div class="hb-ribosome r3"></div><div class="hb-ribosome r4"></div>
          <div class="hb-ribosome r5"></div><div class="hb-ribosome r6"></div>
          <div class="hb-ribosome r7"></div><div class="hb-ribosome r8"></div>
          <div class="hb-ribosome r9"></div><div class="hb-ribosome r10"></div>
        </div>
        <div class="hb-pili">
          <span class="pilus pl1"></span><span class="pilus pl2"></span>
          <span class="pilus pl3"></span><span class="pilus pl4"></span>
          <span class="pilus pl5"></span><span class="pilus pl6"></span>
          <span class="pilus pl7"></span><span class="pilus pl8"></span>
          <span class="pilus pl9"></span><span class="pilus pl10"></span>
        </div>
        <div class="hb-flagella">
          <div class="flagellum fg1"></div>
          <div class="flagellum fg2"></div>
          <div class="flagellum fg3"></div>
        </div>
      </div>
    </div>
  </header>

  <!-- ═══════════ OBJECTIVES ═══════════ -->
  <section class="band band-objectives">
    <div class="band-inner">
      <h2 class="band-title"><span class="bi-ico">🎯</span> أهداف الدرس</h2>
      <div class="obj-grid">
        <div class="obj-card">
          <div class="obj-num">١</div>
          <div class="obj-shape shape-nucleoid">
            <div class="nc-inner"></div>
            <div class="nc-ripple"></div>
          </div>
          <p class="obj-text">يتعرف على نواة الخلية بدائية النواة ويسمّيها.</p>
        </div>
        <div class="obj-card">
          <div class="obj-num">٢</div>
          <div class="obj-shape shape-org">
            <div class="og-x"></div>
            <div class="og-r"></div>
          </div>
          <p class="obj-text">يميّز بين العضيات الموجودة والمفقودة في هذه الخلية.</p>
        </div>
        <div class="obj-card">
          <div class="obj-num">٣</div>
          <div class="obj-shape shape-flage">
            <div class="flg-line"></div>
          </div>
          <p class="obj-text">يتعرف على تركيب الخلية البكتيرية ووظائف أجزائها.</p>
        </div>
      </div>
    </div>
  </section>

  <!-- ═══════════ BOOK QUOTE 1 ═══════════ -->
  <section class="band band-book">
    <div class="band-inner">
      <div class="book-mark">
        <span class="bm-quote">❝</span>
        <div data-block="book1"></div>
      </div>
    </div>
  </section>

  <!-- ═══════════ THE 3 CHARACTERISTICS ═══════════ -->
  <section class="band band-features">
    <div class="band-inner">
      <h2 class="band-title"><span class="bi-ico">🔍</span> خصائص الخلية بدائية النواة</h2>

      <div class="features">

        <div class="feature">
          <div class="f-visual">
            <div class="fv-nucleus">
              <div class="fv-nuc-tangle t1"></div>
              <div class="fv-nuc-tangle t2"></div>
              <div class="fv-nuc-tangle t3"></div>
            </div>
          </div>
          <div class="f-num">١</div>
          <h3 class="f-title">النواة بدون غشاء نووي</h3>
          <div data-block="book2"></div>
        </div>

        <div class="feature">
          <div class="f-visual">
            <div class="fv-organelles">
              <div class="fv-org missing mito">
                <div class="org-mito"></div>
                <div class="org-mark-x">✕</div>
              </div>
              <div class="fv-org missing golgi">
                <div class="org-golgi"></div>
                <div class="org-mark-x">✕</div>
              </div>
              <div class="fv-org present ribo">
                <div class="org-ribo"></div>
                <div class="org-mark-ok">✓</div>
              </div>
            </div>
          </div>
          <div class="f-num">٢</div>
          <h3 class="f-title">لا عضيات غشائية، لكن فيها رايبوسومات</h3>
          <div data-block="book3"></div>
        </div>

        <div class="feature">
          <div class="f-visual">
            <div class="fv-examples">
              <div class="fv-ex bacteria-ex">
                <div class="bac-ex-body"></div>
                <div class="bac-ex-flag"></div>
              </div>
              <div class="fv-ex algae-ex">
                <div class="algae-core"></div>
                <div class="algae-ring r1"></div>
                <div class="algae-ring r2"></div>
              </div>
            </div>
          </div>
          <div class="f-num">٣</div>
          <h3 class="f-title">من أمثلتها: الطحالب الخضر المزرقة والبكتيريا</h3>
          <div data-block="book4"></div>
        </div>

      </div>
    </div>
  </section>

  <!-- ═══════════ INTERACTIVE BACTERIAL CELL DIAGRAM ═══════════ -->
  <section class="band band-diagram">
    <div class="band-inner">
      <h2 class="band-title"><span class="bi-ico">🧫</span> تركيب الخلية البكتيرية</h2>
      <p class="band-desc">شكل (1-4) من الكتاب — الخلية بدائية النواة (البكتيريا) وتتضح فيها المنطقة النووية التي تعد موقع الـ DNA.</p>

      <div class="diagram">
        <div class="diagram-cell">
          <div class="dc-capsule"></div>
          <div class="dc-wall"></div>
          <div class="dc-membrane"></div>
          <div class="dc-cytoplasm">
            <div class="dc-nucleoid">
              <div class="dna-strand ds1"></div>
              <div class="dna-strand ds2"></div>
              <div class="dna-strand ds3"></div>
              <div class="dna-strand ds4"></div>
              <div class="dna-strand ds5"></div>
            </div>
            <div class="dc-ribosome dr1"></div><div class="dc-ribosome dr2"></div>
            <div class="dc-ribosome dr3"></div><div class="dc-ribosome dr4"></div>
            <div class="dc-ribosome dr5"></div><div class="dc-ribosome dr6"></div>
            <div class="dc-ribosome dr7"></div><div class="dc-ribosome dr8"></div>
          </div>
          <div class="dc-pili">
            <div class="dc-pilus p1"></div><div class="dc-pilus p2"></div>
            <div class="dc-pilus p3"></div><div class="dc-pilus p4"></div>
            <div class="dc-pilus p5"></div><div class="dc-pilus p6"></div>
            <div class="dc-pilus p7"></div><div class="dc-pilus p8"></div>
            <div class="dc-pilus p9"></div><div class="dc-pilus p10"></div>
            <div class="dc-pilus p11"></div><div class="dc-pilus p12"></div>
          </div>
          <div class="dc-sex-pili">
            <div class="sex-pilus sp1"></div>
            <div class="sex-pilus sp2"></div>
          </div>
          <div class="dc-flagella">
            <div class="dc-flagellum df1"></div>
            <div class="dc-flagellum df2"></div>
            <div class="dc-flagellum df3"></div>
            <div class="dc-flagellum df4"></div>
          </div>
        </div>

        <div class="diagram-labels">
          <div class="dl dl-capsule"><span class="dl-line"></span><span class="dl-text">المحفظة</span></div>
          <div class="dl dl-wall"><span class="dl-line"></span><span class="dl-text">جدار الخلية</span></div>
          <div class="dl dl-membrane"><span class="dl-line"></span><span class="dl-text">الغشاء البلازمي</span></div>
          <div class="dl dl-cyto"><span class="dl-line"></span><span class="dl-text">السايتوبلازم</span></div>
          <div class="dl dl-nucleoid"><span class="dl-line"></span><span class="dl-text">المنطقة النووية (Nucleoid)</span></div>
          <div class="dl dl-ribo"><span class="dl-line"></span><span class="dl-text">الرايبوسومات</span></div>
          <div class="dl dl-pili"><span class="dl-line"></span><span class="dl-text">الأهداب / الأشعار</span></div>
          <div class="dl dl-flag"><span class="dl-line"></span><span class="dl-text">الأسواط (Flagella)</span></div>
          <div class="dl dl-sex"><span class="dl-line"></span><span class="dl-text">الأهلب الجنسية</span></div>
        </div>
      </div>
    </div>
  </section>

  <!-- ═══════════ BOOK QUOTE 2 ═══════════ -->
  <section class="band band-book">
    <div class="band-inner">
      <div class="book-mark">
        <span class="bm-quote">❝</span>
        <div data-block="book5"></div>
        <span class="bm-quote close">❞</span>
      </div>
    </div>
  </section>

  <!-- ═══════════ TABLE 1-1 — interactive structure breakdown ═══════════ -->
  <section class="band band-table">
    <div class="band-inner">
      <h2 class="band-title"><span class="bi-ico">📊</span> جدول (1 – 1) — الهيكل العام للخلية البكتيرية</h2>

      <div class="struct-grid">

        <div class="struct-card s-envelope">
          <div class="sc-head">
            <div class="sc-num">١</div>
            <h3>غلاف الخلية</h3>
          </div>
          <ul class="sc-list">
            <li><span class="bullet-layer wall"></span> جدار الخلية</li>
            <li><span class="bullet-layer memb"></span> غشاء بلازمي</li>
          </ul>
        </div>

        <div class="struct-card s-cytoplasm">
          <div class="sc-head">
            <div class="sc-num">٢</div>
            <h3>السايتوبلازم</h3>
          </div>
          <ul class="sc-list">
            <li><span class="bullet-layer nuc"></span> منطقة نووية</li>
            <li><span class="bullet-layer ribo"></span> رايبوسومات</li>
          </ul>
        </div>

        <div class="struct-card s-appendages">
          <div class="sc-head">
            <div class="sc-num">٣</div>
            <h3>اللواحق</h3>
          </div>
          <ul class="sc-list">
            <li><span class="bullet-layer flag"></span> الأسواط (Flagella)</li>
            <li><span class="bullet-layer fimb"></span> الأهداب (Fimbriae)</li>
            <li><span class="bullet-layer sex"></span> الأهلب الجنسية (Sex pili)</li>
          </ul>
        </div>

      </div>
    </div>
  </section>

  <!-- ═══════════ COMPARISON: Prokaryote vs Eukaryote ═══════════ -->
  <section class="band band-compare">
    <div class="band-inner">
      <h2 class="band-title"><span class="bi-ico">⚖️</span> مقارنة سريعة</h2>
      <div class="compare-grid">

        <div class="compare-card prok">
          <div class="cc-visual">
            <div class="cc-bacteria">
              <div class="ccb-nucleoid"></div>
              <div class="ccb-ribo c1"></div>
              <div class="ccb-ribo c2"></div>
              <div class="ccb-ribo c3"></div>
              <div class="ccb-flag"></div>
            </div>
          </div>
          <h3>بدائية النواة</h3>
          <div class="cc-items">
            <div class="cc-item no"><span class="cc-mark">✕</span> بدون غشاء نووي</div>
            <div class="cc-item no"><span class="cc-mark">✕</span> بدون عضيات غشائية</div>
            <div class="cc-item yes"><span class="cc-mark">✓</span> فيها رايبوسومات</div>
            <div class="cc-item yes"><span class="cc-mark">✓</span> قد تمتلك أسواط</div>
          </div>
        </div>

        <div class="compare-card euk">
          <div class="cc-visual">
            <div class="cc-euk">
              <div class="cce-nucleus"></div>
              <div class="cce-nucleolus"></div>
              <div class="cce-mito m1"></div>
              <div class="cce-mito m2"></div>
              <div class="cce-golgi"></div>
              <div class="cce-er"></div>
            </div>
          </div>
          <h3>حقيقية النواة</h3>
          <div class="cc-items">
            <div class="cc-item yes"><span class="cc-mark">✓</span> نواة حقيقية بغشاء نووي</div>
            <div class="cc-item yes"><span class="cc-mark">✓</span> فيها عضيات غشائية</div>
            <div class="cc-item yes"><span class="cc-mark">✓</span> فيها رايبوسومات</div>
            <div class="cc-item yes"><span class="cc-mark">✓</span> فيها نوية</div>
          </div>
        </div>

      </div>
    </div>
  </section>

  <!-- ═══════════ TRUE / FALSE ═══════════ -->
  <section class="band band-tf">
    <div class="band-inner">
      <h2 class="band-title"><span class="bi-ico">✔️</span> صَحّ أَمْ خَطَأ</h2>
      <div class="tf-duo">
        <div class="tf-half"><div data-block="tf1"></div></div>
        <div class="tf-half"><div data-block="tf2"></div></div>
        <div class="tf-half"><div data-block="tf3"></div></div>
        <div class="tf-half"><div data-block="tf4"></div></div>
        <div class="tf-half"><div data-block="tf5"></div></div>
        <div class="tf-half"><div data-block="tf6"></div></div>
        <div class="tf-half"><div data-block="tf7"></div></div>
      </div>
    </div>
  </section>

  <!-- ═══════════ QUIZ ═══════════ -->
  <section class="band band-quiz">
    <div class="band-inner">
      <h2 class="band-title"><span class="bi-ico">📝</span> اخْتَبِرْ فَهْمَك</h2>
      <div class="quiz-stack">
        <div data-block="q1"></div>
        <div data-block="q2"></div>
        <div data-block="q3"></div>
        <div data-block="q4"></div>
        <div data-block="q5"></div>
        <div data-block="q6"></div>
        <div data-block="q7"></div>
      </div>
    </div>
  </section>

  <!-- ═══════════ WRITING ═══════════ -->
  <section class="band band-write">
    <div class="band-inner">
      <h2 class="band-title"><span class="bi-ico">✍️</span> نَشَاطٌ كِتَابِيّ</h2>
      <div data-block="w"></div>
    </div>
  </section>

  <div data-block="div"></div>

  <!-- ═══════════ CLOSING ═══════════ -->
  <footer class="closing">
    <div class="closing-wave"></div>
    <div class="closing-content">
      <div class="closing-icon">🦠</div>
      <div class="closing-text">أحسنت! أتممت درس الخلية بدائية النواة</div>
      <div class="closing-sub">الدرس التالي: الخلية حقيقية النواة</div>
    </div>
  </footer>

</div>`;

// ═══════════════════════════════════════════════════════════════
//  CSS — full-width, rich
// ═══════════════════════════════════════════════════════════════
const css = `.lesson-custom-scope .bio-prokaryote{--em:#059669;--em-d:#047857;--gold:#d4af37;--violet:#8b5cf6;--sky:#0ea5e9;--rose:#ec4899;--amber:#f59e0b;--ink:#0f172a;width:100%;max-width:100%;margin:0;padding:0 0 3rem;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;color:var(--ink);line-height:1.75;direction:rtl}

/* ═══════════ HERO ═══════════ */
.lesson-custom-scope .bio-prokaryote .hero{position:relative;overflow:hidden;display:grid;grid-template-columns:1.3fr 1fr;align-items:center;gap:2rem;padding:3rem 2rem;background:linear-gradient(135deg,#0f172a 0%,#3b0764 40%,#0f766e 80%,#0f172a 100%);color:#fff;box-shadow:0 20px 60px rgba(15,23,42,.4);margin-bottom:2rem;min-height:340px}
.lesson-custom-scope .bio-prokaryote .hero-bubbles{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.lesson-custom-scope .bio-prokaryote .hb{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(94,234,212,.6),transparent 70%);animation:hbFloat 12s ease-in-out infinite}
.lesson-custom-scope .bio-prokaryote .hb.b1{width:40px;height:40px;top:15%;left:8%;animation-delay:0s}
.lesson-custom-scope .bio-prokaryote .hb.b2{width:60px;height:60px;top:60%;left:18%;animation-delay:1s;background:radial-gradient(circle,rgba(252,211,77,.5),transparent 70%)}
.lesson-custom-scope .bio-prokaryote .hb.b3{width:30px;height:30px;top:80%;left:6%;animation-delay:2s}
.lesson-custom-scope .bio-prokaryote .hb.b4{width:50px;height:50px;top:25%;left:32%;animation-delay:3s;background:radial-gradient(circle,rgba(196,181,253,.5),transparent 70%)}
.lesson-custom-scope .bio-prokaryote .hb.b5{width:20px;height:20px;top:70%;left:40%;animation-delay:4s}
.lesson-custom-scope .bio-prokaryote .hb.b6{width:70px;height:70px;top:12%;right:22%;animation-delay:5s;background:radial-gradient(circle,rgba(249,168,212,.4),transparent 70%)}
.lesson-custom-scope .bio-prokaryote .hb.b7{width:35px;height:35px;bottom:15%;right:12%;animation-delay:6s}
.lesson-custom-scope .bio-prokaryote .hb.b8{width:45px;height:45px;top:45%;left:55%;animation-delay:7s;background:radial-gradient(circle,rgba(252,211,77,.4),transparent 70%)}
.lesson-custom-scope .bio-prokaryote .hb.b9{width:25px;height:25px;top:8%;left:60%;animation-delay:8s}
.lesson-custom-scope .bio-prokaryote .hb.b10{width:55px;height:55px;top:78%;left:70%;animation-delay:9s;background:radial-gradient(circle,rgba(196,181,253,.4),transparent 70%)}
.lesson-custom-scope .bio-prokaryote .hb.b11{width:30px;height:30px;top:55%;right:40%;animation-delay:10s}
.lesson-custom-scope .bio-prokaryote .hb.b12{width:40px;height:40px;top:30%;right:8%;animation-delay:11s;background:radial-gradient(circle,rgba(252,211,77,.4),transparent 70%)}
@keyframes hbFloat{0%,100%{transform:translate(0,0) scale(1);opacity:.3}50%{transform:translate(-15px,-20px) scale(1.2);opacity:.7}}

.lesson-custom-scope .bio-prokaryote .hero-left{position:relative;z-index:2;text-align:right}
.lesson-custom-scope .bio-prokaryote .chapter-badge{display:inline-flex;align-items:center;gap:.4rem;padding:.4rem 1.1rem;background:linear-gradient(135deg,var(--gold),var(--amber));color:#451a03;border-radius:999px;font-size:.8rem;font-weight:700;letter-spacing:.03em;margin-bottom:1rem;box-shadow:0 6px 18px rgba(212,175,55,.5)}
.lesson-custom-scope .bio-prokaryote .badge-dot{width:8px;height:8px;border-radius:50%;background:#fff;box-shadow:0 0 10px #fff;animation:badgeBlink 1.5s ease-in-out infinite}
@keyframes badgeBlink{0%,100%{opacity:1}50%{opacity:.35}}

.lesson-custom-scope .bio-prokaryote .hero-title{font-family:"Amiri Quran","Traditional Arabic",serif;font-size:3.2rem;font-weight:800;margin:0 0 .75rem;line-height:1.2;display:flex;flex-wrap:wrap;gap:.65rem;justify-content:flex-end}
.lesson-custom-scope .bio-prokaryote .hero-title .word{background:linear-gradient(135deg,#fef3c7,#5eead4,#c4b5fd,#fef3c7);background-size:300% auto;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:shimmer 6s linear infinite}
.lesson-custom-scope .bio-prokaryote .hero-title .word.w2{animation-delay:1.5s}
@keyframes shimmer{to{background-position:300% center}}

.lesson-custom-scope .bio-prokaryote .hero-sub{font-size:1.05rem;color:rgba(255,255,255,.85);margin:0 0 1.25rem;max-width:38rem}
.lesson-custom-scope .bio-prokaryote .hero-meta{display:flex;flex-wrap:wrap;gap:.5rem;justify-content:flex-end}
.lesson-custom-scope .bio-prokaryote .meta-chip{display:inline-flex;align-items:center;gap:.4rem;padding:.4rem .9rem;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);border-radius:999px;font-size:.82rem;color:#fff;backdrop-filter:blur(8px)}
.lesson-custom-scope .bio-prokaryote .chip-ico{font-size:.95rem}

.lesson-custom-scope .bio-prokaryote .hero-right{position:relative;z-index:2;display:flex;justify-content:center;align-items:center;min-height:280px}
.lesson-custom-scope .bio-prokaryote .hero-bacteria{position:relative;width:140px;height:280px;animation:bacWiggle 5s ease-in-out infinite}
@keyframes bacWiggle{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}

.lesson-custom-scope .bio-prokaryote .hb-capsule{position:absolute;inset:0;border-radius:70px;background:linear-gradient(180deg,rgba(249,168,212,.35),rgba(196,181,253,.35),rgba(94,234,212,.35));border:2px dashed rgba(255,255,255,.5);animation:capsulePulse 4s ease-in-out infinite}
@keyframes capsulePulse{0%,100%{opacity:.7}50%{opacity:1}}
.lesson-custom-scope .bio-prokaryote .hb-wall{position:absolute;inset:10px;border-radius:60px;background:linear-gradient(180deg,#059669,#065f46);box-shadow:inset 0 0 24px rgba(0,0,0,.3),0 8px 24px rgba(5,150,105,.5)}
.lesson-custom-scope .bio-prokaryote .hb-membrane{position:absolute;inset:18px;border-radius:52px;background:linear-gradient(180deg,rgba(14,165,233,.4),rgba(3,105,161,.5));border:2px solid rgba(56,189,248,.6)}
.lesson-custom-scope .bio-prokaryote .hb-cytoplasm{position:absolute;inset:22px;border-radius:48px;background:radial-gradient(ellipse at 40% 30%,rgba(224,242,254,.55),rgba(191,219,254,.35));overflow:hidden}

.lesson-custom-scope .bio-prokaryote .hb-nucleoid{position:absolute;top:30%;left:50%;transform:translate(-50%,-50%);width:70px;height:55px}
.lesson-custom-scope .bio-prokaryote .nuc-tangle{position:absolute;border-radius:50% 40% 60% 30%;background:linear-gradient(45deg,#7c2d12,#451a03);opacity:.75;animation:tangleSpin 8s linear infinite}
.lesson-custom-scope .bio-prokaryote .nuc-tangle.n1{width:40px;height:26px;top:0;left:10px}
.lesson-custom-scope .bio-prokaryote .nuc-tangle.n2{width:36px;height:22px;bottom:6px;left:20px;animation-delay:-2s}
.lesson-custom-scope .bio-prokaryote .nuc-tangle.n3{width:30px;height:20px;top:14px;right:8px;animation-delay:-4s}
.lesson-custom-scope .bio-prokaryote .nuc-tangle.n4{width:28px;height:18px;bottom:4px;left:0;animation-delay:-6s}
@keyframes tangleSpin{from{transform:rotate(0)}to{transform:rotate(360deg)}}

.lesson-custom-scope .bio-prokaryote .hb-ribosome{position:absolute;width:5px;height:5px;border-radius:50%;background:radial-gradient(circle,#fcd34d,#d97706);box-shadow:0 0 6px rgba(245,158,11,.9);animation:riboFloat 4s ease-in-out infinite}
.lesson-custom-scope .bio-prokaryote .hb-ribosome.r1{bottom:80px;left:30px}
.lesson-custom-scope .bio-prokaryote .hb-ribosome.r2{bottom:70px;right:28px;animation-delay:.4s}
.lesson-custom-scope .bio-prokaryote .hb-ribosome.r3{bottom:95px;left:48px;animation-delay:.8s}
.lesson-custom-scope .bio-prokaryote .hb-ribosome.r4{bottom:120px;right:36px;animation-delay:1.2s}
.lesson-custom-scope .bio-prokaryote .hb-ribosome.r5{bottom:140px;left:34px;animation-delay:1.6s}
.lesson-custom-scope .bio-prokaryote .hb-ribosome.r6{bottom:160px;right:42px;animation-delay:2s}
.lesson-custom-scope .bio-prokaryote .hb-ribosome.r7{bottom:180px;left:52px;animation-delay:2.4s}
.lesson-custom-scope .bio-prokaryote .hb-ribosome.r8{bottom:200px;right:34px;animation-delay:2.8s}
.lesson-custom-scope .bio-prokaryote .hb-ribosome.r9{bottom:110px;left:60px;animation-delay:3.2s}
.lesson-custom-scope .bio-prokaryote .hb-ribosome.r10{bottom:130px;right:60px;animation-delay:3.6s}
@keyframes riboFloat{0%,100%{transform:translate(0,0);opacity:.75}50%{transform:translate(-3px,-3px);opacity:1}}

.lesson-custom-scope .bio-prokaryote .hb-pili{position:absolute;inset:0}
.lesson-custom-scope .bio-prokaryote .pilus{position:absolute;width:2px;height:14px;background:linear-gradient(180deg,rgba(249,168,212,.8),rgba(236,72,153,.6));border-radius:1px;animation:piliWiggle 3s ease-in-out infinite}
.lesson-custom-scope .bio-prokaryote .pl1{top:8%;left:14%;transform:rotate(-40deg)}
.lesson-custom-scope .bio-prokaryote .pl2{top:14%;left:8%;transform:rotate(-60deg);animation-delay:.3s}
.lesson-custom-scope .bio-prokaryote .pl3{top:22%;left:4%;transform:rotate(-75deg);animation-delay:.6s}
.lesson-custom-scope .bio-prokaryote .pl4{top:32%;left:2%;transform:rotate(-85deg);animation-delay:.9s}
.lesson-custom-scope .bio-prokaryote .pl5{top:50%;left:0%;transform:rotate(-90deg);animation-delay:1.2s}
.lesson-custom-scope .bio-prokaryote .pl6{top:66%;left:2%;transform:rotate(-95deg);animation-delay:1.5s}
.lesson-custom-scope .bio-prokaryote .pl7{top:78%;left:6%;transform:rotate(-110deg);animation-delay:1.8s}
.lesson-custom-scope .bio-prokaryote .pl8{top:86%;left:12%;transform:rotate(-125deg);animation-delay:2.1s}
.lesson-custom-scope .bio-prokaryote .pl9{top:30%;right:4%;transform:rotate(75deg);animation-delay:.4s}
.lesson-custom-scope .bio-prokaryote .pl10{top:60%;right:2%;transform:rotate(95deg);animation-delay:1s}
@keyframes piliWiggle{0%,100%{transform:var(--r,rotate(-40deg)) scaleY(1)}50%{transform:var(--r,rotate(-40deg)) scaleY(1.25)}}

.lesson-custom-scope .bio-prokaryote .hb-flagella{position:absolute;bottom:-30px;left:50%;transform:translateX(-50%);width:100%;height:40px}
.lesson-custom-scope .bio-prokaryote .flagellum{position:absolute;bottom:0;left:50%;width:3px;height:44px;background:linear-gradient(0deg,rgba(236,72,153,.9),rgba(244,114,182,.3));border-radius:2px;transform-origin:bottom center;box-shadow:0 0 8px rgba(236,72,153,.7)}
.lesson-custom-scope .bio-prokaryote .flagellum.fg1{transform:rotate(-30deg) translateX(-50%);animation:flagWhip1 2s ease-in-out infinite}
.lesson-custom-scope .bio-prokaryote .flagellum.fg2{transform:rotate(0deg) translateX(-50%);animation:flagWhip2 2.3s ease-in-out infinite}
.lesson-custom-scope .bio-prokaryote .flagellum.fg3{transform:rotate(30deg) translateX(-50%);animation:flagWhip3 2.6s ease-in-out infinite}
@keyframes flagWhip1{0%,100%{transform:rotate(-30deg) translateX(-50%) scaleY(1)}50%{transform:rotate(-45deg) translateX(-50%) scaleY(1.15)}}
@keyframes flagWhip2{0%,100%{transform:rotate(0deg) translateX(-50%) scaleY(1)}50%{transform:rotate(-8deg) translateX(-50%) scaleY(1.2)}}
@keyframes flagWhip3{0%,100%{transform:rotate(30deg) translateX(-50%) scaleY(1)}50%{transform:rotate(45deg) translateX(-50%) scaleY(1.15)}}

/* ═══════════ FULL-WIDTH BANDS ═══════════ */
.lesson-custom-scope .bio-prokaryote .band{padding:2rem 2rem;margin:1.75rem 0;border-radius:1.25rem}
.lesson-custom-scope .bio-prokaryote .band-inner{width:100%;max-width:96rem;margin:0 auto}
.lesson-custom-scope .bio-prokaryote .band-title{font-size:1.4rem;color:var(--em-d);margin:0 0 1rem;display:flex;align-items:center;gap:.6rem;font-weight:800}
.lesson-custom-scope .bio-prokaryote .bi-ico{font-size:1.5rem}
.lesson-custom-scope .bio-prokaryote .band-desc{font-size:1rem;color:#475569;margin:0 0 1.25rem;max-width:70rem}

/* ═══════════ OBJECTIVES ═══════════ */
.lesson-custom-scope .bio-prokaryote .band-objectives{background:linear-gradient(135deg,#f0fdf4 0%,#ecfdf5 100%);border:1px solid rgba(5,150,105,.15)}
.lesson-custom-scope .bio-prokaryote .obj-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1rem}
.lesson-custom-scope .bio-prokaryote .obj-card{position:relative;background:#fff;border-radius:1rem;padding:1.25rem 1rem;text-align:center;border:2px solid rgba(5,150,105,.2);transition:transform .25s,box-shadow .25s}
.lesson-custom-scope .bio-prokaryote .obj-card:hover{transform:translateY(-6px);box-shadow:0 14px 32px rgba(5,150,105,.18)}
.lesson-custom-scope .bio-prokaryote .obj-num{position:absolute;top:-12px;right:-12px;width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,var(--em),var(--em-d));color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1rem;font-family:"Amiri Quran",serif;box-shadow:0 6px 16px rgba(5,150,105,.4)}
.lesson-custom-scope .bio-prokaryote .obj-shape{height:70px;display:flex;justify-content:center;align-items:center;margin-bottom:.75rem;position:relative}

.lesson-custom-scope .bio-prokaryote .shape-nucleoid{position:relative}
.lesson-custom-scope .bio-prokaryote .nc-inner{width:44px;height:32px;border-radius:50% 40% 60% 35%;background:linear-gradient(45deg,#7c2d12,#451a03);animation:tangleSpin 6s linear infinite}
.lesson-custom-scope .bio-prokaryote .nc-ripple{position:absolute;inset:-8px;border:2px dashed rgba(212,175,55,.6);border-radius:50%;animation:ncRipple 3s ease-in-out infinite}
@keyframes ncRipple{0%,100%{transform:scale(1);opacity:.5}50%{transform:scale(1.15);opacity:1}}

.lesson-custom-scope .bio-prokaryote .shape-org{display:flex;gap:1rem;align-items:center}
.lesson-custom-scope .bio-prokaryote .og-x{position:relative;width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#fecaca,#dc2626);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:900;font-size:1.2rem;box-shadow:0 4px 12px rgba(220,38,38,.4)}
.lesson-custom-scope .bio-prokaryote .og-x::before{content:'✕'}
.lesson-custom-scope .bio-prokaryote .og-r{position:relative;width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#a7f3d0,#10b981);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:900;font-size:1.2rem;box-shadow:0 4px 12px rgba(16,185,129,.4);animation:orgPulse 2s ease-in-out infinite}
.lesson-custom-scope .bio-prokaryote .og-r::before{content:'✓'}
@keyframes orgPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}

.lesson-custom-scope .bio-prokaryote .shape-flage{position:relative}
.lesson-custom-scope .bio-prokaryote .flg-line{width:4px;height:50px;background:linear-gradient(180deg,#ec4899,transparent);border-radius:3px;transform-origin:bottom center;animation:flgDemo 2s ease-in-out infinite}
@keyframes flgDemo{0%,100%{transform:rotate(-20deg)}50%{transform:rotate(20deg)}}
.lesson-custom-scope .bio-prokaryote .obj-text{font-size:.92rem;color:#334155;margin:0;line-height:1.7}

/* ═══════════ BOOK BAND ═══════════ */
.lesson-custom-scope .bio-prokaryote .band-book{background:linear-gradient(135deg,#fef3c7 0%,#fde68a 100%);border:1px solid rgba(212,175,55,.4)}
.lesson-custom-scope .bio-prokaryote .book-mark{position:relative;padding:1rem 3rem}
.lesson-custom-scope .bio-prokaryote .bm-quote{position:absolute;top:-.5rem;right:.5rem;font-size:3.5rem;color:rgba(212,175,55,.7);font-family:serif;line-height:1}
.lesson-custom-scope .bio-prokaryote .bm-quote.close{top:auto;bottom:-1.5rem;right:auto;left:.5rem}

/* ═══════════ FEATURES BAND ═══════════ */
.lesson-custom-scope .bio-prokaryote .band-features{background:linear-gradient(135deg,#f5f3ff 0%,#ede9fe 50%,#ecfdf5 100%);border:1px solid rgba(139,92,246,.2)}
.lesson-custom-scope .bio-prokaryote .features{display:grid;grid-template-columns:1fr;gap:1.25rem;margin-top:1rem}
.lesson-custom-scope .bio-prokaryote .feature{position:relative;background:#fff;border-radius:1.25rem;padding:1.5rem 1.25rem 1.25rem;border:2px solid rgba(139,92,246,.25);display:grid;grid-template-columns:120px 1fr;gap:1.25rem;align-items:center;transition:transform .25s,box-shadow .25s}
.lesson-custom-scope .bio-prokaryote .feature:hover{transform:translateY(-4px);box-shadow:0 14px 32px rgba(15,23,42,.12)}
.lesson-custom-scope .bio-prokaryote .f-visual{height:110px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,rgba(237,233,254,.6),rgba(240,253,244,.6));border-radius:.85rem;padding:.75rem}
.lesson-custom-scope .bio-prokaryote .f-num{position:absolute;top:-12px;right:-12px;width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,var(--violet),#6d28d9);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1rem;font-family:"Amiri Quran",serif;box-shadow:0 6px 16px rgba(139,92,246,.4)}
.lesson-custom-scope .bio-prokaryote .f-title{font-size:1.05rem;font-weight:800;color:#6d28d9;margin:0 0 .5rem}

.lesson-custom-scope .bio-prokaryote .fv-nucleus{position:relative;width:70px;height:60px}
.lesson-custom-scope .bio-prokaryote .fv-nuc-tangle{position:absolute;border-radius:50% 40% 60% 35%;background:linear-gradient(45deg,#7c2d12,#451a03);opacity:.8}
.lesson-custom-scope .bio-prokaryote .fv-nuc-tangle.t1{width:40px;height:28px;top:0;left:12px;animation:tangleSpin 6s linear infinite}
.lesson-custom-scope .bio-prokaryote .fv-nuc-tangle.t2{width:34px;height:24px;bottom:6px;left:0;animation:tangleSpin 7s linear infinite reverse}
.lesson-custom-scope .bio-prokaryote .fv-nuc-tangle.t3{width:30px;height:22px;bottom:2px;right:4px;animation:tangleSpin 5s linear infinite}

.lesson-custom-scope .bio-prokaryote .fv-organelles{display:flex;gap:.5rem;align-items:center;justify-content:center;flex-wrap:wrap}
.lesson-custom-scope .bio-prokaryote .fv-org{position:relative;width:44px;height:44px;display:flex;align-items:center;justify-content:center}
.lesson-custom-scope .bio-prokaryote .org-mito{width:32px;height:14px;border-radius:7px;background:linear-gradient(135deg,#0ea5e9,#0369a1);box-shadow:0 2px 6px rgba(3,105,161,.5)}
.lesson-custom-scope .bio-prokaryote .org-golgi{width:28px;height:20px;background:repeating-linear-gradient(0deg,#c4b5fd 0 3px,transparent 3px 6px)}
.lesson-custom-scope .bio-prokaryote .org-ribo{width:14px;height:14px;border-radius:50%;background:radial-gradient(circle,#fcd34d,#d97706);box-shadow:0 0 10px rgba(245,158,11,.8)}
.lesson-custom-scope .bio-prokaryote .org-mark-x{position:absolute;top:-4px;right:-4px;width:20px;height:20px;border-radius:50%;background:#dc2626;color:#fff;display:flex;align-items:center;justify-content:center;font-size:.8rem;font-weight:900;box-shadow:0 3px 8px rgba(220,38,38,.5)}
.lesson-custom-scope .bio-prokaryote .org-mark-ok{position:absolute;top:-4px;right:-4px;width:20px;height:20px;border-radius:50%;background:#10b981;color:#fff;display:flex;align-items:center;justify-content:center;font-size:.8rem;font-weight:900;box-shadow:0 3px 8px rgba(16,185,129,.5)}

.lesson-custom-scope .bio-prokaryote .fv-examples{display:flex;gap:1rem;align-items:center;justify-content:center}
.lesson-custom-scope .bio-prokaryote .fv-ex{position:relative}
.lesson-custom-scope .bio-prokaryote .bacteria-ex{width:40px;height:60px}
.lesson-custom-scope .bio-prokaryote .bac-ex-body{position:absolute;inset:0;border-radius:20px;background:linear-gradient(180deg,#fecaca,#dc2626);box-shadow:0 4px 12px rgba(220,38,38,.4)}
.lesson-custom-scope .bio-prokaryote .bac-ex-flag{position:absolute;bottom:-14px;left:50%;transform:translateX(-50%);width:2px;height:14px;background:#ec4899;border-radius:1px;animation:flagWhip2 1.8s ease-in-out infinite}
.lesson-custom-scope .bio-prokaryote .algae-ex{width:60px;height:60px;position:relative}
.lesson-custom-scope .bio-prokaryote .algae-core{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:24px;height:24px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#34d399,#065f46);box-shadow:0 0 12px rgba(5,150,105,.7)}
.lesson-custom-scope .bio-prokaryote .algae-ring{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);border-radius:50%;border:2px solid;opacity:.6}
.lesson-custom-scope .bio-prokaryote .algae-ring.r1{width:44px;height:44px;border-color:rgba(16,185,129,.6);animation:algaeSpin 8s linear infinite}
.lesson-custom-scope .bio-prokaryote .algae-ring.r2{width:56px;height:56px;border-color:rgba(94,234,212,.6);border-style:dashed;animation:algaeSpin 12s linear infinite reverse}
@keyframes algaeSpin{from{transform:translate(-50%,-50%) rotate(0)}to{transform:translate(-50%,-50%) rotate(360deg)}}

/* ═══════════ DIAGRAM BAND ═══════════ */
.lesson-custom-scope .bio-prokaryote .band-diagram{background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%);color:#fff;border:1px solid rgba(148,163,184,.3);box-shadow:0 20px 50px rgba(15,23,42,.4)}
.lesson-custom-scope .bio-prokaryote .band-diagram .band-title{color:#fef3c7}
.lesson-custom-scope .bio-prokaryote .band-diagram .band-desc{color:rgba(255,255,255,.75)}

.lesson-custom-scope .bio-prokaryote .diagram{display:grid;grid-template-columns:auto 1fr;gap:2rem;align-items:center;margin-top:1rem;padding:1rem}

.lesson-custom-scope .bio-prokaryote .diagram-cell{position:relative;width:200px;height:340px;flex-shrink:0}
.lesson-custom-scope .bio-prokaryote .dc-capsule{position:absolute;inset:0;border-radius:100px;background:linear-gradient(180deg,rgba(249,168,212,.25),rgba(196,181,253,.25));border:2px dashed rgba(255,255,255,.4);animation:capsulePulse 4s ease-in-out infinite}
.lesson-custom-scope .bio-prokaryote .dc-wall{position:absolute;inset:14px;border-radius:86px;background:linear-gradient(180deg,#059669,#065f46);box-shadow:inset 0 0 30px rgba(0,0,0,.3),0 12px 30px rgba(5,150,105,.5)}
.lesson-custom-scope .bio-prokaryote .dc-membrane{position:absolute;inset:24px;border-radius:76px;background:linear-gradient(180deg,rgba(14,165,233,.4),rgba(3,105,161,.5));border:2px solid rgba(56,189,248,.6)}
.lesson-custom-scope .bio-prokaryote .dc-cytoplasm{position:absolute;inset:30px;border-radius:70px;background:radial-gradient(ellipse at 40% 30%,rgba(224,242,254,.6),rgba(191,219,254,.4));overflow:hidden}

.lesson-custom-scope .bio-prokaryote .dc-nucleoid{position:absolute;top:35%;left:50%;transform:translate(-50%,-50%);width:100px;height:80px}
.lesson-custom-scope .bio-prokaryote .dna-strand{position:absolute;height:6px;border-radius:3px;background:linear-gradient(90deg,#7c2d12,#451a03);opacity:.8;animation:dnaWave 4s ease-in-out infinite}
.lesson-custom-scope .bio-prokaryote .ds1{width:80px;top:10px;left:10px;animation-delay:0s}
.lesson-custom-scope .bio-prokaryote .ds2{width:70px;top:28px;left:0;animation-delay:.5s}
.lesson-custom-scope .bio-prokaryote .ds3{width:75px;top:46px;left:15px;animation-delay:1s}
.lesson-custom-scope .bio-prokaryote .ds4{width:60px;top:64px;left:8px;animation-delay:1.5s}
.lesson-custom-scope .bio-prokaryote .ds5{width:65px;top:22px;left:20px;animation-delay:2s}
@keyframes dnaWave{0%,100%{transform:translateX(0) scaleX(1)}50%{transform:translateX(4px) scaleX(.95)}}

.lesson-custom-scope .bio-prokaryote .dc-ribosome{position:absolute;width:6px;height:6px;border-radius:50%;background:radial-gradient(circle,#fcd34d,#d97706);box-shadow:0 0 8px rgba(245,158,11,.9);animation:riboFloat 4s ease-in-out infinite}
.lesson-custom-scope .bio-prokaryote .dr1{bottom:40px;left:40px}
.lesson-custom-scope .bio-prokaryote .dr2{bottom:60px;right:36px;animation-delay:.4s}
.lesson-custom-scope .bio-prokaryote .dr3{bottom:80px;left:58px;animation-delay:.8s}
.lesson-custom-scope .bio-prokaryote .dr4{bottom:100px;right:48px;animation-delay:1.2s}
.lesson-custom-scope .bio-prokaryote .dr5{bottom:120px;left:44px;animation-delay:1.6s}
.lesson-custom-scope .bio-prokaryote .dr6{bottom:140px;right:56px;animation-delay:2s}
.lesson-custom-scope .bio-prokaryote .dr7{bottom:160px;left:62px;animation-delay:2.4s}
.lesson-custom-scope .bio-prokaryote .dr8{bottom:180px;right:44px;animation-delay:2.8s}

.lesson-custom-scope .bio-prokaryote .dc-pili{position:absolute;inset:0;pointer-events:none}
.lesson-custom-scope .bio-prokaryote .dc-pilus{position:absolute;width:2px;height:18px;background:linear-gradient(180deg,rgba(249,168,212,.9),rgba(236,72,153,.7));border-radius:1px;animation:piliWiggle 3s ease-in-out infinite}
.lesson-custom-scope .bio-prokaryote .dc-pilus.p1{top:6%;left:14%;transform:rotate(-40deg)}
.lesson-custom-scope .bio-prokaryote .dc-pilus.p2{top:10%;left:8%;transform:rotate(-60deg);animation-delay:.2s}
.lesson-custom-scope .bio-prokaryote .dc-pilus.p3{top:18%;left:4%;transform:rotate(-75deg);animation-delay:.4s}
.lesson-custom-scope .bio-prokaryote .dc-pilus.p4{top:28%;left:2%;transform:rotate(-85deg);animation-delay:.6s}
.lesson-custom-scope .bio-prokaryote .dc-pilus.p5{top:42%;left:0%;transform:rotate(-90deg);animation-delay:.8s}
.lesson-custom-scope .bio-prokaryote .dc-pilus.p6{top:56%;left:0%;transform:rotate(-90deg);animation-delay:1s}
.lesson-custom-scope .bio-prokaryote .dc-pilus.p7{top:68%;left:2%;transform:rotate(-95deg);animation-delay:1.2s}
.lesson-custom-scope .bio-prokaryote .dc-pilus.p8{top:78%;left:6%;transform:rotate(-105deg);animation-delay:1.4s}
.lesson-custom-scope .bio-prokaryote .dc-pilus.p9{top:86%;left:12%;transform:rotate(-120deg);animation-delay:1.6s}
.lesson-custom-scope .bio-prokaryote .dc-pilus.p10{top:20%;right:4%;transform:rotate(75deg);animation-delay:.5s}
.lesson-custom-scope .bio-prokaryote .dc-pilus.p11{top:50%;right:0%;transform:rotate(90deg);animation-delay:1.1s}
.lesson-custom-scope .bio-prokaryote .dc-pilus.p12{top:78%;right:6%;transform:rotate(105deg);animation-delay:1.7s}

.lesson-custom-scope .bio-prokaryote .dc-sex-pili{position:absolute;inset:0;pointer-events:none}
.lesson-custom-scope .bio-prokaryote .sex-pilus{position:absolute;width:4px;height:30px;background:linear-gradient(180deg,#a78bfa,#6d28d9);border-radius:2px;box-shadow:0 0 8px rgba(139,92,246,.7)}
.lesson-custom-scope .bio-prokaryote .sex-pilus.sp1{top:22%;right:2%;transform:rotate(60deg);animation:piliWiggle 4s ease-in-out infinite}
.lesson-custom-scope .bio-prokaryote .sex-pilus.sp2{top:60%;right:0%;transform:rotate(80deg);animation:piliWiggle 4s ease-in-out infinite 2s}

.lesson-custom-scope .bio-prokaryote .dc-flagella{position:absolute;bottom:-60px;left:50%;transform:translateX(-50%);width:200px;height:60px}
.lesson-custom-scope .bio-prokaryote .dc-flagellum{position:absolute;bottom:0;left:50%;width:4px;height:60px;background:linear-gradient(0deg,rgba(236,72,153,.9),rgba(244,114,182,.3));border-radius:3px;transform-origin:bottom center;box-shadow:0 0 10px rgba(236,72,153,.7)}
.lesson-custom-scope .bio-prokaryote .dc-flagellum.df1{transform:rotate(-40deg) translateX(-50%);animation:flagWhip1 2s ease-in-out infinite}
.lesson-custom-scope .bio-prokaryote .dc-flagellum.df2{transform:rotate(-20deg) translateX(-50%);animation:flagWhip2 2.3s ease-in-out infinite .3s}
.lesson-custom-scope .bio-prokaryote .dc-flagellum.df3{transform:rotate(20deg) translateX(-50%);animation:flagWhip3 2.6s ease-in-out infinite .6s}
.lesson-custom-scope .bio-prokaryote .dc-flagellum.df4{transform:rotate(40deg) translateX(-50%);animation:flagWhip1 2.9s ease-in-out infinite .9s}

.lesson-custom-scope .bio-prokaryote .diagram-labels{display:flex;flex-direction:column;gap:.85rem}
.lesson-custom-scope .bio-prokaryote .dl{display:flex;align-items:center;gap:.75rem;padding:.5rem .75rem;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.15);border-radius:.75rem;backdrop-filter:blur(6px);transition:transform .25s,background .25s}
.lesson-custom-scope .bio-prokaryote .dl:hover{transform:translateX(-6px);background:rgba(255,255,255,.15)}
.lesson-custom-scope .bio-prokaryote .dl-line{width:18px;height:2px;background:linear-gradient(90deg,var(--gold),transparent)}
.lesson-custom-scope .bio-prokaryote .dl-text{font-size:.92rem;color:#fff;font-weight:600}

/* ═══════════ TABLE BAND ═══════════ */
.lesson-custom-scope .bio-prokaryote .band-table{background:linear-gradient(135deg,#eff6ff 0%,#dbeafe 50%,#ecfdf5 100%);border:1px solid rgba(14,165,233,.2)}
.lesson-custom-scope .bio-prokaryote .struct-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1rem;margin-top:1rem}
.lesson-custom-scope .bio-prokaryote .struct-card{position:relative;background:#fff;border-radius:1.25rem;padding:1.5rem 1.25rem;border:2px solid;transition:transform .25s,box-shadow .25s}
.lesson-custom-scope .bio-prokaryote .struct-card:hover{transform:translateY(-6px);box-shadow:0 16px 36px rgba(15,23,42,.15)}
.lesson-custom-scope .bio-prokaryote .s-envelope{border-color:rgba(5,150,105,.4)}
.lesson-custom-scope .bio-prokaryote .s-cytoplasm{border-color:rgba(251,191,36,.4)}
.lesson-custom-scope .bio-prokaryote .s-appendages{border-color:rgba(139,92,246,.4)}
.lesson-custom-scope .bio-prokaryote .sc-head{display:flex;align-items:center;gap:.75rem;margin-bottom:1rem;padding-bottom:.85rem;border-bottom:2px dashed rgba(15,23,42,.1)}
.lesson-custom-scope .bio-prokaryote .sc-num{width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;font-family:"Amiri Quran",serif;color:#fff}
.lesson-custom-scope .bio-prokaryote .s-envelope .sc-num{background:linear-gradient(135deg,#10b981,#047857)}
.lesson-custom-scope .bio-prokaryote .s-cytoplasm .sc-num{background:linear-gradient(135deg,#fbbf24,#d97706)}
.lesson-custom-scope .bio-prokaryote .s-appendages .sc-num{background:linear-gradient(135deg,#a78bfa,#6d28d9)}
.lesson-custom-scope .bio-prokaryote .sc-head h3{margin:0;font-size:1.05rem;font-weight:800;color:var(--em-d)}
.lesson-custom-scope .bio-prokaryote .sc-list{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:.5rem}
.lesson-custom-scope .bio-prokaryote .sc-list li{display:flex;align-items:center;gap:.6rem;padding:.5rem .75rem;background:rgba(240,253,244,.6);border-radius:.5rem;font-size:.92rem;color:#334155;transition:transform .2s}
.lesson-custom-scope .bio-prokaryote .sc-list li:hover{transform:translateX(-6px);background:rgba(240,253,244,.95)}
.lesson-custom-scope .bio-prokaryote .bullet-layer{width:14px;height:14px;border-radius:4px;flex-shrink:0}
.lesson-custom-scope .bio-prokaryote .bullet-layer.wall{background:linear-gradient(135deg,#065f46,#047857)}
.lesson-custom-scope .bio-prokaryote .bullet-layer.memb{background:linear-gradient(135deg,#0ea5e9,#0369a1)}
.lesson-custom-scope .bio-prokaryote .bullet-layer.nuc{background:linear-gradient(135deg,#7c2d12,#451a03)}
.lesson-custom-scope .bio-prokaryote .bullet-layer.ribo{background:radial-gradient(circle,#fcd34d,#d97706)}
.lesson-custom-scope .bio-prokaryote .bullet-layer.flag{background:linear-gradient(90deg,#ec4899,#be185d);border-radius:7px}
.lesson-custom-scope .bio-prokaryote .bullet-layer.fimb{background:linear-gradient(90deg,#f9a8d4,#ec4899);border-radius:3px}
.lesson-custom-scope .bio-prokaryote .bullet-layer.sex{background:linear-gradient(90deg,#a78bfa,#6d28d9);border-radius:3px}

/* ═══════════ COMPARE BAND ═══════════ */
.lesson-custom-scope .bio-prokaryote .band-compare{background:linear-gradient(135deg,#fef3c7 0%,#fce7f3 50%,#ede9fe 100%);border:1px solid rgba(212,175,55,.3)}
.lesson-custom-scope .bio-prokaryote .compare-grid{display:grid;grid-template-columns:1fr 1fr;gap:1.25rem;margin-top:1rem}
.lesson-custom-scope .bio-prokaryote .compare-card{position:relative;background:#fff;border-radius:1.25rem;padding:1.5rem;border:2px solid;transition:transform .3s,box-shadow .3s}
.lesson-custom-scope .bio-prokaryote .compare-card:hover{transform:translateY(-6px);box-shadow:0 16px 36px rgba(15,23,42,.15)}
.lesson-custom-scope .bio-prokaryote .compare-card.prok{border-color:rgba(5,150,105,.4)}
.lesson-custom-scope .bio-prokaryote .compare-card.euk{border-color:rgba(139,92,246,.4)}
.lesson-custom-scope .bio-prokaryote .cc-visual{height:120px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,rgba(240,253,244,.6),rgba(237,233,254,.6));border-radius:.85rem;margin-bottom:1rem}
.lesson-custom-scope .bio-prokaryote .cc-bacteria{position:relative;width:50px;height:80px}
.lesson-custom-scope .bio-prokaryote .ccb-nucleoid{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:28px;height:20px;border-radius:50% 40% 60% 35%;background:linear-gradient(45deg,#7c2d12,#451a03);animation:tangleSpin 5s linear infinite}
.lesson-custom-scope .bio-prokaryote .ccb-ribo{position:absolute;width:5px;height:5px;border-radius:50%;background:radial-gradient(circle,#fcd34d,#d97706);box-shadow:0 0 6px rgba(245,158,11,.9)}
.lesson-custom-scope .bio-prokaryote .ccb-ribo.c1{top:16px;left:8px}
.lesson-custom-scope .bio-prokaryote .ccb-ribo.c2{bottom:16px;right:8px}
.lesson-custom-scope .bio-prokaryote .ccb-ribo.c3{bottom:26px;left:14px}
.lesson-custom-scope .bio-prokaryote .ccb-flag{position:absolute;bottom:-16px;left:50%;transform:translateX(-50%);width:2px;height:16px;background:#ec4899;border-radius:1px;animation:flagWhip2 1.8s ease-in-out infinite}
.lesson-custom-scope .bio-prokaryote .cc-euk{position:relative;width:80px;height:80px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#bbf7d0,#34d399 60%,#059669);border:3px solid rgba(4,120,87,.55);box-shadow:inset 0 0 20px rgba(4,120,87,.3)}
.lesson-custom-scope .bio-prokaryote .cce-nucleus{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:32px;height:32px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fcd34d,#b45309);box-shadow:0 0 16px rgba(212,175,55,.7)}
.lesson-custom-scope .bio-prokaryote .cce-nucleolus{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:10px;height:10px;border-radius:50%;background:radial-gradient(circle,#7c2d12,#451a03)}
.lesson-custom-scope .bio-prokaryote .cce-mito{position:absolute;width:14px;height:7px;border-radius:4px;background:#0ea5e9}
.lesson-custom-scope .bio-prokaryote .cce-mito.m1{top:14px;left:14px}
.lesson-custom-scope .bio-prokaryote .cce-mito.m2{bottom:18px;right:16px}
.lesson-custom-scope .bio-prokaryote .cce-golgi{position:absolute;bottom:14px;left:12px;width:18px;height:5px;border-radius:3px;background:linear-gradient(90deg,#c4b5fd,#8b5cf6)}
.lesson-custom-scope .bio-prokaryote .cce-er{position:absolute;top:16px;right:12px;width:16px;height:18px;border-radius:3px;border:2px solid rgba(255,255,255,.7);background:repeating-linear-gradient(0deg,rgba(255,255,255,.4) 0 2px,transparent 2px 4px)}
.lesson-custom-scope .bio-prokaryote .compare-card h3{font-size:1.15rem;font-weight:800;text-align:center;color:var(--em-d);margin:0 0 1rem}
.lesson-custom-scope .bio-prokaryote .compare-card.euk h3{color:#6d28d9}
.lesson-custom-scope .bio-prokaryote .cc-items{display:flex;flex-direction:column;gap:.5rem}
.lesson-custom-scope .bio-prokaryote .cc-item{display:flex;align-items:center;gap:.6rem;padding:.5rem .75rem;border-radius:.5rem;font-size:.9rem}
.lesson-custom-scope .bio-prokaryote .cc-item.yes{background:linear-gradient(90deg,rgba(220,252,231,.6),transparent);color:#166534}
.lesson-custom-scope .bio-prokaryote .cc-item.no{background:linear-gradient(90deg,rgba(254,226,226,.6),transparent);color:#991b1b}
.lesson-custom-scope .bio-prokaryote .cc-mark{width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:.85rem;color:#fff;flex-shrink:0}
.lesson-custom-scope .bio-prokaryote .cc-item.yes .cc-mark{background:#10b981}
.lesson-custom-scope .bio-prokaryote .cc-item.no .cc-mark{background:#dc2626}

/* ═══════════ TRUE/FALSE ═══════════ */
.lesson-custom-scope .bio-prokaryote .band-tf{background:linear-gradient(135deg,#f0fdf4 0%,#ecfdf5 100%);border:1px solid rgba(5,150,105,.15)}
.lesson-custom-scope .bio-prokaryote .tf-duo{display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-top:.75rem}
.lesson-custom-scope .bio-prokaryote .tf-half{display:flex}

/* ═══════════ QUIZ / WRITE ═══════════ */
.lesson-custom-scope .bio-prokaryote .band-quiz{background:linear-gradient(135deg,#eff6ff 0%,#dbeafe 100%);border:1px solid rgba(14,165,233,.2)}
.lesson-custom-scope .bio-prokaryote .quiz-stack{display:grid;gap:1rem}
.lesson-custom-scope .bio-prokaryote .band-write{background:linear-gradient(135deg,#fef3c7 0%,#fde68a 100%);border:1px solid rgba(212,175,55,.4)}

/* ═══════════ CLOSING ═══════════ */
.lesson-custom-scope .bio-prokaryote .closing{position:relative;text-align:center;padding:3rem 2rem;background:linear-gradient(135deg,#0ea5e9 0%,#8b5cf6 50%,#047857 100%);color:#fef3c7;overflow:hidden;margin-top:2rem}
.lesson-custom-scope .bio-prokaryote .closing-wave{position:absolute;inset:0;background:repeating-linear-gradient(45deg,transparent 0 40px,rgba(255,255,255,.05) 40px 80px);animation:waveMove 15s linear infinite}
@keyframes waveMove{from{background-position:0 0}to{background-position:80px 80px}}
.lesson-custom-scope .bio-prokaryote .closing-content{position:relative;z-index:2}
.lesson-custom-scope .bio-prokaryote .closing-icon{font-size:3.5rem;margin-bottom:.5rem;display:inline-block;animation:closingFloat 3s ease-in-out infinite}
@keyframes closingFloat{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-8px) rotate(8deg)}}
.lesson-custom-scope .bio-prokaryote .closing-text{font-size:1.35rem;font-weight:800}
.lesson-custom-scope .bio-prokaryote .closing-sub{font-size:1rem;opacity:.9;margin-top:.35rem}

/* ═══════════ RESPONSIVE ═══════════ */
@media(max-width:1024px){
  .lesson-custom-scope .bio-prokaryote .hero{grid-template-columns:1fr;gap:1.5rem;padding:2rem 1.25rem}
  .lesson-custom-scope .bio-prokaryote .hero-title{justify-content:center;font-size:2.2rem}
  .lesson-custom-scope .bio-prokaryote .hero-sub{text-align:center}
  .lesson-custom-scope .bio-prokaryote .hero-meta{justify-content:center}
  .lesson-custom-scope .bio-prokaryote .obj-grid{grid-template-columns:1fr}
  .lesson-custom-scope .bio-prokaryote .feature{grid-template-columns:1fr}
  .lesson-custom-scope .bio-prokaryote .diagram{grid-template-columns:1fr;justify-items:center}
  .lesson-custom-scope .bio-prokaryote .struct-grid{grid-template-columns:1fr}
  .lesson-custom-scope .bio-prokaryote .compare-grid{grid-template-columns:1fr}
  .lesson-custom-scope .bio-prokaryote .tf-duo{grid-template-columns:1fr}
  .lesson-custom-scope .bio-prokaryote .band{padding:1.25rem 1rem}
  .lesson-custom-scope .bio-prokaryote .book-mark{padding:.75rem 2rem}
  .lesson-custom-scope .bio-prokaryote .diagram-cell{width:150px;height:260px}
}`;

const payload = JSON.stringify({
  version: 1, blocks,
  layout: { html, css },
  i18n: { ar: { blocks, layout: { html, css } } }
});

(async () => {
  const id = 'lesson-g12-bio-1-1-05';
  const [r] = await db.query(
    `UPDATE school_lessons SET content_json = ?, content_json_published = ?,
       status = 'published', has_custom_layout = 1, exercise_block_count = 15,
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
