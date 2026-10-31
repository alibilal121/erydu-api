require('dotenv').config();
const db = require('../config/database');

// ═══════════════════════════════════════════════════════════════
//  lesson-g12-bio-1-1-09 — البلاستيدات
//  Source: كتاب علم الأحياء — السادس الإعدادي العلمي · ص 18
//  Style: Combines cytoplasm-style visuals + cinematic video
// ═══════════════════════════════════════════════════════════════
const blocks = [
  // ── كتاب: النص حرفياً ────────────────────────────────────
  { id: 'book1', type: 'custom.callout', props: {
    kind: 'info',
    text: 'البلاستيدات (Plastids): عضيات خلوية توجد في سايتوبلازم الخلايا النباتية (شكل 1-5)، وتظهر بأشكال وأحجام وألوان مختلفة، فمنها البيضوي والكأسي والخيطوني والنجمي وغير ذلك.'
  }},
  { id: 'book2', type: 'custom.callout', props: {
    kind: 'tip',
    text: 'وتكون البلاستيدات على ثلاثة أنواع:\n\n• البلاستيدات الملوّنة: التي تحوي صبغات مختلفة تعطي ألوان الأزهار والثمار.\n\n• البلاستيدات عديمة اللون: تشكّل مراكز لتحول سكر الكلوكوز الى سكريات متعددة مثل النشاء او الى شحوم وبروتينات، فاض البطاطا على سبيل المثال ناج عن وجود بلاستيدات عديمة اللون بكميات كبيرة ومليئة بالنشاء.\n\n• البلاستيدات الخضراء: هي البلاستيدات الشائعة في النباتات.'
  }},
  { id: 'book3', type: 'custom.callout', props: {
    kind: 'info',
    text: 'تحاط البلاستيدة الخضراء بغشاء مزدوج، ويوجد داخل الغشاء تركيبان مهمان هما الحبيبة او الكرانوم (Granum) وجمعها كرانا (Grana)، والسدى او الحشوة (Stroma) (شكل 11-1).'
  }},
  { id: 'book4', type: 'custom.callout', props: {
    kind: 'tip',
    text: 'السدى هو المادة السائلة الشفافة التي تملأ الفسحة الداخلية للبلاستيدة، وتحوي داخلها الكرانا التي تحوي الكلوروفيل.'
  }},
  { id: 'book5', type: 'custom.callout', props: {
    kind: 'info',
    text: 'ويمكن ايجاز وظائف البلاستيدات الخضراء في كونها تساهم في عملية البناء الضوئي، حيث تحتاج هذه العملية الى صبغات تتمكن من اقتناص الطاقة الشمسية، وانزيمات تستطيع تكوين الكاربوهيدرات، وهذه الصبغات (الكلوروفيل على سبيل المثال) موجودة على أغشية الكرانا، ووجود الانزيمات التي تختزل ثنائي اوكسيد الكاربون (CO2) في السدى يسهّل على البلاستيدات الخضراء القيام بعملية البناء الضوئي (Photosynthesis).'
  }},
  { id: 'book6', type: 'custom.callout', props: {
    kind: 'tip',
    text: 'غشاء التايلوكويد: تركيب كيسي فرصي الشكل يتكون من الغشاء الداخلي للبلاستيدة، يحوي كلوروفيل وانزيمات تساهم في انجاز عملية البناء الضوئي.'
  }},

  // ── أسئلة صح/خطأ ─────────────────────────────────────────
  { id: 'tf1', type: 'custom.trueFalse', props: {
    question: 'البلاستيدات عضيات خلوية توجد في سايتوبلازم الخلايا النباتية.',
    answer: true,
    explanation: 'صحيح — هذا ما نصّ عليه الكتاب حرفياً.'
  }},
  { id: 'tf2', type: 'custom.trueFalse', props: {
    question: 'توجد البلاستيدات في سايتوبلازم الخلايا الحيوانية.',
    answer: false,
    explanation: 'خطأ — البلاستيدات توجد في سايتوبلازم الخلايا النباتية.'
  }},
  { id: 'tf3', type: 'custom.trueFalse', props: {
    question: 'تحاط البلاستيدة الخضراء بغشاء مزدوج.',
    answer: true,
    explanation: 'صحيح — «تحاط البلاستيدة الخضراء بغشاء مزدوج».'
  }},
  { id: 'tf4', type: 'custom.trueFalse', props: {
    question: 'الكرانا هي المادة السائلة الشفافة داخل البلاستيدة.',
    answer: false,
    explanation: 'خطأ — السدى هو المادة السائلة الشفافة، أما الكرانا فهي تراكيب تحوي الكلوروفيل.'
  }},
  { id: 'tf5', type: 'custom.trueFalse', props: {
    question: 'الكلوروفيل موجود على أغشية الكرانا.',
    answer: true,
    explanation: 'صحيح — «هذه الصبغات (الكلوروفيل على سبيل المثال) موجودة على أغشية الكرانا».'
  }},
  { id: 'tf6', type: 'custom.trueFalse', props: {
    question: 'غشاء التايلوكويد يحوي كلوروفيل وانزيمات تساهم في البناء الضوئي.',
    answer: true,
    explanation: 'صحيح — «غشاء التايلوكويد: تركيب كيسي فرصي الشكل... يحوي كلوروفيل وانزيمات تساهم في انجاز عملية البناء الضوئي».'
  }},

  // ── أسئلة اختيار من متعدد ────────────────────────────────
  { id: 'q1', type: 'custom.quiz', props: {
    question: 'على كم نوع تكون البلاستيدات؟',
    options: ['نوعان', 'ثلاثة أنواع', 'أربعة أنواع', 'خمسة أنواع'],
    answerIndex: 1,
    explanation: 'نص الكتاب: «وتكون البلاستيدات على ثلاثة أنواع».'
  }},
  { id: 'q2', type: 'custom.quiz', props: {
    question: 'ما وظيفة البلاستيدات عديمة اللون؟',
    options: [
      'تعطي ألوان الأزهار والثمار',
      'تساهم في عملية البناء الضوئي',
      'تحوّل سكر الكلوكوز الى سكريات متعددة أو شحوم أو بروتينات',
      'تخزين الماء'
    ],
    answerIndex: 2,
    explanation: 'نص الكتاب: «تشكّل مراكز لتحول سكر الكلوكوز الى سكريات متعددة مثل النشاء او الى شحوم وبروتينات».'
  }},
  { id: 'q3', type: 'custom.quiz', props: {
    question: 'ما هو السدى في البلاستيدة الخضراء؟',
    options: [
      'المادة السائلة الشفافة التي تملأ الفسحة الداخلية',
      'تركيب كيسي فرصي الشكل',
      'غشاء خارجي',
      'صبغة الكلوروفيل'
    ],
    answerIndex: 0,
    explanation: 'نص الكتاب: «السدى هو المادة السائلة الشفافة التي تملأ الفسحة الداخلية للبلاستيدة».'
  }},
  { id: 'q4', type: 'custom.quiz', props: {
    question: 'أين توجد صبغات الكلوروفيل في البلاستيدة الخضراء؟',
    options: [
      'في السدى',
      'على أغشية الكرانا',
      'في الغشاء الخارجي',
      'في الحشوة السائلة'
    ],
    answerIndex: 1,
    explanation: 'نص الكتاب: «هذه الصبغات (الكلوروفيل على سبيل المثال) موجودة على أغشية الكرانا».'
  }},
  { id: 'q5', type: 'custom.quiz', props: {
    question: 'ما وظيفة الإنزيمات الموجودة في السدى؟',
    options: [
      'اقتناص الطاقة الشمسية',
      'اختزال ثنائي اوكسيد الكاربون (CO2)',
      'تكوين الكلوروفيل',
      'تخزين النشاء'
    ],
    answerIndex: 1,
    explanation: 'نص الكتاب: «وجود الانزيمات التي تختزل ثنائي اوكسيد الكاربون (CO2) في السدى».'
  }},
  { id: 'q6', type: 'custom.quiz', props: {
    question: 'ما هو غشاء التايلوكويد؟',
    options: [
      'غشاء محيط بالخلية',
      'تركيب كيسي فرصي الشكل يتكون من الغشاء الداخلي للبلاستيدة',
      'غشاء النواة',
      'طبقة داخلية في السدى'
    ],
    answerIndex: 1,
    explanation: 'نص الكتاب: «غشاء التايلوكويد: تركيب كيسي فرصي الشكل يتكون من الغشاء الداخلي للبلاستيدة».'
  }},

  // ── نشاط كتابي ───────────────────────────────────────────
  { id: 'w', type: 'custom.writing', props: {
    prompt: 'اذكر أنواع البلاستيدات الثلاثة، مع وظيفة كل نوع كما وردت في الكتاب.',
    hint: 'النوع الأول ... / النوع الثاني ... / النوع الثالث ...',
    sample: 'النوع الأول: البلاستيدات الملوّنة، وتحوي صبغات مختلفة تعطي ألوان الأزهار والثمار. النوع الثاني: البلاستيدات عديمة اللون، وتشكّل مراكز لتحول سكر الكلوكوز الى سكريات متعددة أو شحوم أو بروتينات. النوع الثالث: البلاستيدات الخضراء، وهي الشائعة في النباتات وتساهم في عملية البناء الضوئي.',
    minLength: 50, maxLength: 500, rows: 5
  }},
  { id: 'div', type: 'divider' }
];

const html = `<div class="bio-plastids">

  <!-- ═══════════════ HERO ═══════════════ -->
  <header class="hero">
    <div class="hero-glow g1"></div>
    <div class="hero-glow g2"></div>
    <div class="hero-badge">الفصل الأول · الدرس 9</div>
    <h1 class="hero-title">البلاستيدات</h1>
    <p class="hero-sub">مصانع الطاقة في الخلية النباتية — أنواعها، تركيبها، ووظائفها</p>

    <div class="hero-chloroplast" aria-hidden="true">
      <div class="hc-outer"></div>
      <div class="hc-inner"></div>
      <div class="hc-granum g1"><span></span><span></span><span></span><span></span><span></span></div>
      <div class="hc-granum g2"><span></span><span></span><span></span><span></span><span></span></div>
      <div class="hc-granum g3"><span></span><span></span><span></span><span></span><span></span></div>
      <div class="hc-granum g4"><span></span><span></span><span></span><span></span><span></span></div>
      <div class="hc-granum g5"><span></span><span></span><span></span><span></span><span></span></div>
      <div class="hc-stroma s1"></div><div class="hc-stroma s2"></div>
      <div class="hc-stroma s3"></div><div class="hc-stroma s4"></div>
      <div class="hc-thylakoid t1"></div><div class="hc-thylakoid t2"></div>
    </div>

    <div class="hero-meta">
      <span>⏱ 35 دقيقة</span>
      <span>📖 ص 18</span>
      <span>🎬 فيديو + تجربتان</span>
    </div>
  </header>

  <!-- ═══════════════ OBJECTIVES ═══════════════ -->
  <section class="objectives">
    <h2 class="eyebrow">بنهاية هذا الدرس ستكون قادراً على</h2>
    <ul class="obj-list">
      <li>تعداد أنواع البلاستيدات الثلاثة ووظيفة كل نوع.</li>
      <li>وصف التركيب الداخلي للبلاستيدة الخضراء (الغشاء المزدوج، الكرانا، السدى).</li>
      <li>شرح وظيفة الكلوروفيل والإنزيمات في البناء الضوئي.</li>
    </ul>
  </section>

  <!-- ═══════════════ SECTION 1: WHAT ARE PLASTIDS? ═══════════════ -->
  <section class="sec">
    <div class="sec-head"><span class="sec-num">01</span><h2 class="sec-h2">ما هي البلاستيدات؟</h2></div>
    <div class="sec-tags"><span class="tag book">📖 من الكتاب</span></div>
  </section>
  <div class="sec-slot"><p>البلاستيدات عضيات خلوية توجد في سايتوبلازم الخلايا النباتية، وتظهر بأشكال وأحجام وألوان مختلفة.</p></div>

  <!-- Shapes gallery — cytoplasm style -->
  <section class="shapes-gallery">
    <h3 class="gallery-title">أشكال البلاستيدات المختلفة</h3>
    <p class="gallery-desc">منها البيضوي، الكأسي، الخيطوني، النجمي، وغير ذلك.</p>
    <div class="shapes-grid">
      <div class="shape-card">
        <div class="shape-visual">
          <div class="plastid oval">
            <div class="p-granum g1"></div><div class="p-granum g2"></div>
            <div class="p-granum g3"></div>
          </div>
        </div>
        <p class="shape-label">بيضوي</p>
      </div>
      <div class="shape-card">
        <div class="shape-visual">
          <div class="plastid cup">
            <div class="p-granum g1"></div><div class="p-granum g2"></div>
          </div>
        </div>
        <p class="shape-label">كأسي</p>
      </div>
      <div class="shape-card">
        <div class="shape-visual">
          <div class="plastid thread">
            <div class="p-granum g1"></div>
            <div class="p-granum g2"></div>
            <div class="p-granum g3"></div>
            <div class="p-granum g4"></div>
          </div>
        </div>
        <p class="shape-label">خيطوني</p>
      </div>
      <div class="shape-card">
        <div class="shape-visual">
          <div class="plastid star">
            <div class="p-granum g1"></div>
            <div class="p-ray r1"></div><div class="p-ray r2"></div>
            <div class="p-ray r3"></div><div class="p-ray r4"></div>
            <div class="p-ray r5"></div><div class="p-ray r6"></div>
          </div>
        </div>
        <p class="shape-label">نجمي</p>
      </div>
    </div>
  </section>

  <!-- ═══════════════ SECTION 2: THREE TYPES ═══════════════ -->
  <section class="sec">
    <div class="sec-head"><span class="sec-num">02</span><h2 class="sec-h2">أنواع البلاستيدات الثلاثة</h2></div>
    <div class="sec-tags"><span class="tag book">📖 من الكتاب</span></div>
  </section>

  <!-- Side-by-side comparison — cytoplasm style -->
  <section class="types-compare">
    <div class="type-card t-colored">
      <div class="type-visual">
        <div class="plastid-shape colored-shape">
          <div class="color-dot c1"></div>
          <div class="color-dot c2"></div>
          <div class="color-dot c3"></div>
          <div class="color-dot c4"></div>
          <div class="color-dot c5"></div>
          <div class="color-dot c6"></div>
        </div>
      </div>
      <div class="type-info">
        <div class="type-num">١</div>
        <h3>البلاستيدات الملوّنة</h3>
        <p class="type-latin">Chromoplasts</p>
        <div class="type-usage">
          <span class="usage-ico">🌸</span>
          <span>تحوي صبغات مختلفة تعطي <b>ألوان الأزهار والثمار</b>.</span>
        </div>
        <div class="type-example">
          <span class="ex-ico">🌺</span>
          <span class="ex-name">الورود والثمار</span>
        </div>
      </div>
    </div>

    <div class="type-card t-colorless">
      <div class="type-visual">
        <div class="plastid-shape colorless-shape">
          <div class="starch-grain sg1"></div>
          <div class="starch-grain sg2"></div>
          <div class="starch-grain sg3"></div>
          <div class="starch-grain sg4"></div>
        </div>
      </div>
      <div class="type-info">
        <div class="type-num">٢</div>
        <h3>البلاستيدات عديمة اللون</h3>
        <p class="type-latin">Leucoplasts</p>
        <div class="type-usage">
          <span class="usage-ico">🧪</span>
          <span>مراكز لتحول <b>سكر الكلوكوز</b> الى سكريات متعددة (مثل النشاء) او شحوم او بروتينات.</span>
        </div>
        <div class="type-example">
          <span class="ex-ico">🥔</span>
          <span class="ex-name">فاض البطاطا — بلاستيدات عديمة اللون مليئة بالنشاء</span>
        </div>
      </div>
    </div>

    <div class="type-card t-green">
      <div class="type-visual">
        <div class="plastid-shape green-shape">
          <div class="g-granum gg1"><span></span><span></span><span></span></div>
          <div class="g-granum gg2"><span></span><span></span><span></span></div>
          <div class="g-granum gg3"><span></span><span></span><span></span></div>
          <div class="g-granum gg4"><span></span><span></span><span></span></div>
          <div class="g-granum gg5"><span></span><span></span><span></span></div>
        </div>
      </div>
      <div class="type-info">
        <div class="type-num">٣</div>
        <h3>البلاستيدات الخضراء</h3>
        <p class="type-latin">Chloroplasts</p>
        <div class="type-usage">
          <span class="usage-ico">☀️</span>
          <span>الشائعة في النباتات، تساهم في <b>عملية البناء الضوئي</b>.</span>
        </div>
        <div class="type-example">
          <span class="ex-ico">🌿</span>
          <span class="ex-name">أوراق النباتات الخضراء</span>
        </div>
      </div>
    </div>
  </section>

  <!-- ═══════════════ SECTION 3: STRUCTURE OF CHLOROPLAST ═══════════════ -->
  <section class="sec">
    <div class="sec-head"><span class="sec-num">03</span><h2 class="sec-h2">تركيب البلاستيدة الخضراء</h2></div>
    <div class="sec-tags"><span class="tag book">📖 من الكتاب</span></div>
  </section>
  <div class="sec-slot"><p>تحاط البلاستيدة الخضراء بغشاء مزدوج، ويوجد داخل الغشاء تركيبان مهمان هما الحبيبة او الكرانوم (Granum) وجمعها كرانا (Grana)، والسدى او الحشوة (Stroma).</p></div>

  <!-- Interactive lab — الشبكة البلازمية style -->
  <section class="lab lp">
    <p class="lab-head"><em>🔍</em>اضغط على كل جزء لتتعرّف عليه</p>
    <div class="lab-ctl">
      <details class="o1" name="pt" open=""><summary>الغشاء المزدوج</summary></details>
      <details class="o2" name="pt"><summary>الكرانوم (Granum)</summary></details>
      <details class="o3" name="pt"><summary>الكرانا (Grana)</summary></details>
      <details class="o4" name="pt"><summary>السدى (Stroma)</summary></details>
      <details class="o5" name="pt"><summary>غشاء التايلوكويد</summary></details>
    </div>
    <div class="lab-screen">
      <div class="lab-scene" role="img" aria-label="رسم تفاعلي لتركيب البلاستيدة الخضراء">
        <div class="ls-outer"></div>
        <div class="ls-inner"></div>
        <div class="ls-stroma-glow"></div>

        <!-- Grana stacks -->
        <div class="ls-granum g1"><span></span><span></span><span></span><span></span><span></span></div>
        <div class="ls-granum g2"><span></span><span></span><span></span><span></span><span></span></div>
        <div class="ls-granum g3"><span></span><span></span><span></span><span></span><span></span></div>
        <div class="ls-granum g4"><span></span><span></span><span></span><span></span><span></span></div>
        <div class="ls-granum g5"><span></span><span></span><span></span><span></span><span></span></div>

        <!-- Thylakoid tubes connecting grana -->
        <div class="ls-thyl t1"></div>
        <div class="ls-thyl t2"></div>
        <div class="ls-thyl t3"></div>

        <!-- Stroma dots -->
        <div class="ls-dot d1"></div><div class="ls-dot d2"></div>
        <div class="ls-dot d3"></div><div class="ls-dot d4"></div>
        <div class="ls-dot d5"></div><div class="ls-dot d6"></div>

        <!-- Highlights -->
        <div class="hl-out hl-env"></div>
        <div class="hl-granum1"></div>
        <div class="hl-grana"></div>
        <div class="hl-stroma"></div>
        <div class="hl-thyl"></div>

        <!-- Labels -->
        <div class="lbl-out">غشاء مزدوج</div>
        <div class="lbl-granum">كرانوم</div>
        <div class="lbl-grana">كرانا</div>
        <div class="lbl-stroma">السدى</div>
        <div class="lbl-thyl">تايلوكويد</div>
      </div>
    </div>
    <div class="lab-info">
      <div class="i1">الغشاء المزدوج: البلاستيدة محاطة بغشائين — غشاء خارجي وغشاء داخلي — يفصلانها عن السايتوبلازم.</div>
      <div class="i2">الكرانوم: الحبيبة الواحدة، وهي كومة من الأقراص المرتبة فوق بعضها، وتحوي الكلوروفيل.</div>
      <div class="i3">الكرانا: جمع الكرانوم. البلاستيدة الواحدة تحوي عدة كرانا موزّعة في السدى.</div>
      <div class="i4">السدى: المادة السائلة الشفافة التي تملأ الفسحة الداخلية للبلاستيدة، وتحوي الكرانا داخلها.</div>
      <div class="i5">غشاء التايلوكويد: تركيب كيسي فرصي الشكل يتكون من الغشاء الداخلي للبلاستيدة، يحوي كلوروفيل وانزيمات تساهم في البناء الضوئي.</div>
    </div>
    <p class="lab-hint">لاحظ في كل مرة الجزء المميّز بالذهبي.</p>
  </section>

  <!-- ═══════════════ SECTION 4: PHOTOSYNTHESIS VIDEO ═══════════════ -->
  <section class="sec">
    <div class="sec-head"><span class="sec-num">04</span><h2 class="sec-h2">كيف تعمل البلاستيدة الخضراء؟</h2></div>
    <div class="sec-tags"><span class="tag book">📖 من الكتاب</span><span class="tag extra">🎬 فيديو تفاعلي</span></div>
  </section>
  <div class="sec-slot"><p>يمكن ايجاز وظائف البلاستيدات الخضراء في كونها تساهم في عملية البناء الضوئي، حيث تحتاج هذه العملية الى صبغات تتمكن من اقتناص الطاقة الشمسية، وانزيمات تستطيع تكوين الكاربوهيدرات.</p></div>

  <!-- Cinematic video -->
  <section class="cine">
    <div class="cine-top">
      <span class="rec"></span>
      <b>فيديو تفاعلي: رحلة البناء الضوئي</b>
      <span class="dur">45 ث</span>
    </div>
    <div class="cine-screen">
      <div class="ph-scene" role="img" aria-label="رسم متحرك لعملية البناء الضوئي داخل البلاستيدة الخضراء">

        <!-- Sun -->
        <div class="ph-sun">
          <div class="sun-core"></div>
          <div class="sun-ray r1"></div>
          <div class="sun-ray r2"></div>
          <div class="sun-ray r3"></div>
          <div class="sun-ray r4"></div>
          <div class="sun-ray r5"></div>
        </div>

        <!-- Light rays reaching down -->
        <div class="ph-light la"></div>
        <div class="ph-light lb"></div>
        <div class="ph-light lc"></div>

        <!-- The chloroplast (large, centered) -->
        <div class="ph-chloro">
          <div class="ph-env-out"></div>
          <div class="ph-env-in"></div>
          <div class="ph-stroma"></div>

          <!-- Grana stacks inside, they glow when light hits -->
          <div class="ph-granum g1"><span></span><span></span><span></span><span></span></div>
          <div class="ph-granum g2"><span></span><span></span><span></span><span></span></div>
          <div class="ph-granum g3"><span></span><span></span><span></span><span></span></div>
          <div class="ph-granum g4"><span></span><span></span><span></span><span></span></div>
        </div>

        <!-- Water molecules entering from bottom-left -->
        <div class="ph-water w1"><b>H₂O</b></div>
        <div class="ph-water w2"><b>H₂O</b></div>
        <div class="ph-water w3"><b>H₂O</b></div>

        <!-- CO2 molecules entering from bottom-right -->
        <div class="ph-co2 c1"><b>CO₂</b></div>
        <div class="ph-co2 c2"><b>CO₂</b></div>

        <!-- Oxygen bubbles going up -->
        <div class="ph-o2 o1"><b>O₂</b></div>
        <div class="ph-o2 o2"><b>O₂</b></div>
        <div class="ph-o2 o3"><b>O₂</b></div>

        <!-- Glucose forming inside stroma -->
        <div class="ph-glucose gl1"><b>C₆H₁₂O₆</b></div>
        <div class="ph-glucose gl2"><b>C₆H₁₂O₆</b></div>

        <!-- Chapter banner -->
        <div class="ph-chap">البناء الضوئي</div>
      </div>
    </div>
    <div class="cine-subs" aria-live="off">
      <p class="c1">☀️ ضوء الشمس يسقط على ورقة النبات.</p>
      <p class="c2">🍃 الكلوروفيل في أغشية الكرانا يقتنص الطاقة الشمسية.</p>
      <p class="c3">💧 جزيئات الماء تدخل البلاستيدة من الجذور.</p>
      <p class="c4">🌬️ ثنائي أوكسيد الكاربون يدخل الورقة من الهواء.</p>
      <p class="c5">🧪 الإنزيمات في السدى تختزل CO₂ لتكوين الكاربوهيدرات.</p>
      <p class="c6">🌱 النتيجة: كلوكوز (C₆H₁₂O₆) + أوكسجين (O₂) يخرج من الورقة.</p>
    </div>
    <div class="cine-bar">
      <details class="pausebtn"><summary aria-label="تشغيل/إيقاف"></summary></details>
      <div class="prog"><i></i></div>
    </div>
    <div class="cine-chips">
      <span>الضوء</span><span>الكلوروفيل</span><span>الماء</span>
      <span>CO₂</span><span>الإنزيمات</span><span>كلوكوز + O₂</span>
    </div>
  </section>

  <!-- ═══════════════ SECTION 5: FUNCTION LAB ═══════════════ -->
  <section class="sec">
    <div class="sec-head"><span class="sec-num">05</span><h2 class="sec-h2">دور كل جزء في البناء الضوئي</h2></div>
    <div class="sec-tags"><span class="tag book">📖 من الكتاب</span></div>
  </section>

  <section class="lab lf">
    <p class="lab-head"><em>🔬</em>اختر الجزء لتعرف دوره في البناء الضوئي</p>
    <div class="lab-ctl">
      <details class="o1" name="ft" open=""><summary>الكلوروفيل في الكرانا</summary></details>
      <details class="o2" name="ft"><summary>الإنزيمات في السدى</summary></details>
      <details class="o3" name="ft"><summary>غشاء التايلوكويد</summary></details>
    </div>
    <div class="lab-screen">
      <div class="lab-scene lf-scene">
        <div class="ls-outer"></div>
        <div class="ls-inner"></div>
        <div class="ls-stroma-glow lf-glow"></div>

        <div class="ls-granum g1"><span></span><span></span><span></span><span></span><span></span></div>
        <div class="ls-granum g2"><span></span><span></span><span></span><span></span><span></span></div>
        <div class="ls-granum g3"><span></span><span></span><span></span><span></span><span></span></div>
        <div class="ls-granum g4"><span></span><span></span><span></span><span></span><span></span></div>

        <div class="ls-thyl t1"></div>
        <div class="ls-thyl t2"></div>

        <div class="ls-dot d1"></div><div class="ls-dot d2"></div>
        <div class="ls-dot d3"></div><div class="ls-dot d4"></div>

        <!-- Function effects -->
        <div class="fx-chlorophyll">
          <div class="chlor-glow cg1"></div>
          <div class="chlor-glow cg2"></div>
          <div class="chlor-glow cg3"></div>
          <div class="chlor-glow cg4"></div>
        </div>

        <div class="fx-enzymes">
          <div class="enz-mol m1"><b>CO₂</b></div>
          <div class="enz-mol m2"><b>CO₂</b></div>
          <div class="enz-arrow">⚙️</div>
          <div class="enz-product p1"><b>سكر</b></div>
        </div>

        <div class="fx-thylakoid">
          <div class="thyl-ring th1"></div>
          <div class="thyl-ring th2"></div>
          <div class="thyl-ring th3"></div>
        </div>
      </div>
    </div>
    <div class="lab-info">
      <div class="i1">الكلوروفيل (على أغشية الكرانا): صبغة تلتقط الطاقة الشمسية وتحوّلها إلى طاقة كيميائية داخل البلاستيدة.</div>
      <div class="i2">الإنزيمات في السدى: تختزل ثنائي أوكسيد الكاربون (CO₂) لتكوين الكاربوهيدرات.</div>
      <div class="i3">غشاء التايلوكويد: يحوي كلوروفيل وإنزيمات تساهم في إنجاز عملية البناء الضوئي.</div>
    </div>
    <p class="lab-hint">تذكّر: الكلوروفيل يلتقط الضوء، والإنزيمات في السدى تحوّل CO₂ إلى سكر.</p>
  </section>

  <!-- Book callouts -->
  <div class="sec-slot" data-block="book1"></div>
  <div class="sec-slot" data-block="book2"></div>
  <div class="sec-slot" data-block="book3"></div>
  <div class="sec-slot" data-block="book4"></div>
  <div class="sec-slot" data-block="book5"></div>
  <div class="sec-slot" data-block="book6"></div>

  <!-- ═══════════════ SECTION 6: TRUE / FALSE ═══════════════ -->
  <section class="sec">
    <div class="sec-head"><span class="sec-num">06</span><h2 class="sec-h2">أسئلة صح أم خطأ</h2></div>
    <div class="sec-tags"><span class="tag book">📖 من الكتاب</span></div>
  </section>
  <div class="tf-grid">
    <div><div data-block="tf1"></div></div>
    <div><div data-block="tf2"></div></div>
    <div><div data-block="tf3"></div></div>
    <div><div data-block="tf4"></div></div>
    <div><div data-block="tf5"></div></div>
    <div><div data-block="tf6"></div></div>
  </div>

  <!-- ═══════════════ SECTION 7: QUIZ ═══════════════ -->
  <section class="sec">
    <div class="sec-head"><span class="sec-num">07</span><h2 class="sec-h2">اختر الإجابة الصحيحة</h2></div>
    <div class="sec-tags"><span class="tag book">📖 من الكتاب</span></div>
  </section>
  <div class="quiz-stack">
    <div data-block="q1"></div>
    <div data-block="q2"></div>
    <div data-block="q3"></div>
    <div data-block="q4"></div>
    <div data-block="q5"></div>
    <div data-block="q6"></div>
  </div>

  <!-- ═══════════════ SECTION 8: WRITING ═══════════════ -->
  <section class="sec">
    <div class="sec-head"><span class="sec-num">08</span><h2 class="sec-h2">نشاط كتابي</h2></div>
  </section>
  <div data-block="w"></div>

  <div data-block="div"></div>

  <footer class="closing">
    <b>أحسنت! أتممت درس البلاستيدات</b>
    <span>الدرس التالي: الجسيمات الحالة</span>
  </footer>

</div>`;

const css = `.lesson-custom-scope .bio-plastids{--em:#059669;--em-d:#047857;--gold:#d4af37;--violet:#8b5cf6;--sky:#0ea5e9;--rose:#ec4899;--amber:#f59e0b;--leaf:#16a34a;--ink:#0f172a;--paper:#F4F7FF;--card:#fff;--line:#DCE5F8;max-width:52rem;margin:0 auto;padding:0 1rem 3rem;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;color:var(--ink);line-height:1.8;direction:rtl;background:var(--paper)}
.lesson-custom-scope .bio-plastids *{box-sizing:border-box}

/* ═════════ HERO ═════════ */
.lesson-custom-scope .bio-plastids .hero{position:relative;overflow:hidden;text-align:center;color:#fff;padding:2.3rem 1.2rem 1.8rem;border-radius:1.6rem;margin:1rem 0 1.4rem;background:radial-gradient(circle at 12% 15%,rgba(252,211,77,.35),transparent 40%),radial-gradient(circle at 88% 85%,rgba(16,185,129,.4),transparent 42%),linear-gradient(135deg,#052e16 0%,#166534 55%,#047857 100%);box-shadow:0 18px 40px -18px rgba(5,46,22,.7)}
.lesson-custom-scope .bio-plastids .hero-glow{position:absolute;border-radius:50%;filter:blur(60px);pointer-events:none;opacity:.4}
.lesson-custom-scope .bio-plastids .hero-glow.g1{width:200px;height:200px;top:-60px;left:-40px;background:radial-gradient(circle,#fcd34d,transparent 70%);animation:heroGlow 8s ease-in-out infinite}
.lesson-custom-scope .bio-plastids .hero-glow.g2{width:220px;height:220px;bottom:-80px;right:-40px;background:radial-gradient(circle,#34d399,transparent 70%);animation:heroGlow 10s ease-in-out infinite reverse}
@keyframes heroGlow{0%,100%{transform:translate(0,0)}50%{transform:translate(30px,-20px)}}
.lesson-custom-scope .bio-plastids .hero-badge{display:inline-block;font-size:.76rem;padding:.3rem .9rem;border-radius:999px;margin-bottom:.8rem;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.35)}
.lesson-custom-scope .bio-plastids .hero-title{font-family:"Amiri Quran","Traditional Arabic",serif;font-size:2.4rem;font-weight:800;line-height:1.35;margin:0 0 .45rem;background:linear-gradient(90deg,#fef3c7,#a7f3d0,#fef3c7);background-size:300% auto;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:titleShimmer 6s linear infinite}
@keyframes titleShimmer{to{background-position:300% center}}
.lesson-custom-scope .bio-plastids .hero-sub{font-size:.95rem;opacity:.94;max-width:30rem;margin:0 auto 1.1rem}
.lesson-custom-scope .bio-plastids .hero-meta{display:flex;gap:1.1rem;justify-content:center;font-size:.82rem;flex-wrap:wrap;margin-top:.8rem}

/* Hero chloroplast */
.lesson-custom-scope .bio-plastids .hero-chloroplast{position:relative;width:11rem;height:6.5rem;margin:.8rem auto 1rem}
.lesson-custom-scope .bio-plastids .hc-outer{position:absolute;inset:0;border-radius:50%/50%;background:radial-gradient(ellipse at 35% 30%,rgba(167,243,208,.4),rgba(34,197,94,.35) 70%);border:2.5px solid rgba(255,255,255,.55);box-shadow:inset 0 0 30px rgba(34,197,94,.4),0 0 30px rgba(34,197,94,.5);animation:heroChloroPulse 4s ease-in-out infinite}
@keyframes heroChloroPulse{0%,100%{box-shadow:inset 0 0 30px rgba(34,197,94,.4),0 0 30px rgba(34,197,94,.5)}50%{box-shadow:inset 0 0 40px rgba(34,197,94,.6),0 0 50px rgba(34,197,94,.8)}}
.lesson-custom-scope .bio-plastids .hc-inner{position:absolute;inset:5px;border-radius:50%;border:1.5px dashed rgba(255,255,255,.4)}
.lesson-custom-scope .bio-plastids .hc-granum{position:absolute;width:.9rem;height:1.5rem;display:flex;flex-direction:column;justify-content:space-between;animation:granumGlow 2s ease-in-out infinite}
.lesson-custom-scope .bio-plastids .hc-granum span{flex:1;border-radius:1px;background:linear-gradient(90deg,#16a34a,#065f46);box-shadow:0 0 4px rgba(22,163,74,.9);margin-bottom:1px}
.lesson-custom-scope .bio-plastids .hc-granum.g1{left:15%;top:25%;animation-delay:0s}
.lesson-custom-scope .bio-plastids .hc-granum.g2{left:32%;top:45%;animation-delay:.3s}
.lesson-custom-scope .bio-plastids .hc-granum.g3{left:50%;top:20%;animation-delay:.6s}
.lesson-custom-scope .bio-plastids .hc-granum.g4{left:66%;top:50%;animation-delay:.9s}
.lesson-custom-scope .bio-plastids .hc-granum.g5{left:80%;top:30%;animation-delay:1.2s}
@keyframes granumGlow{0%,100%{filter:brightness(1)}50%{filter:brightness(1.3)}}
.lesson-custom-scope .bio-plastids .hc-stroma{position:absolute;border-radius:50%;background:radial-gradient(circle,#fcd34d,#d97706);box-shadow:0 0 10px rgba(245,158,11,.9);animation:stromaFloat 4s ease-in-out infinite}
.lesson-custom-scope .bio-plastids .hc-stroma.s1{width:6px;height:6px;left:45%;top:60%}
.lesson-custom-scope .bio-plastids .hc-stroma.s2{width:5px;height:5px;left:75%;top:75%;animation-delay:.5s}
.lesson-custom-scope .bio-plastids .hc-stroma.s3{width:4px;height:4px;left:25%;top:70%;animation-delay:1s}
.lesson-custom-scope .bio-plastids .hc-stroma.s4{width:5px;height:5px;left:55%;top:35%;animation-delay:1.5s}
@keyframes stromaFloat{0%,100%{transform:translate(0,0)}50%{transform:translate(2px,-2px)}}
.lesson-custom-scope .bio-plastids .hc-thylakoid{position:absolute;height:2px;background:linear-gradient(90deg,#0d9488,#5eead4);border-radius:2px;opacity:.75}
.lesson-custom-scope .bio-plastids .hc-thylakoid.t1{width:40%;left:20%;top:50%;transform:rotate(-8deg)}
.lesson-custom-scope .bio-plastids .hc-thylakoid.t2{width:30%;right:15%;top:40%;transform:rotate(6deg)}

/* ═════════ OBJECTIVES ═════════ */
.lesson-custom-scope .bio-plastids .objectives{background:var(--card);border:1px solid var(--line);border-radius:1.1rem;padding:1.1rem 1.3rem;margin:1.2rem 0}
.lesson-custom-scope .bio-plastids .eyebrow{font-size:.78rem;letter-spacing:.05em;color:#6b7280;margin:0 0 .6rem;font-weight:700}
.lesson-custom-scope .bio-plastids .obj-list{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:.45rem;font-size:.95rem}
.lesson-custom-scope .bio-plastids .obj-list li{padding-inline-start:1.6rem;position:relative}
.lesson-custom-scope .bio-plastids .obj-list li::before{content:"⚡";position:absolute;inset-inline-start:0;color:var(--em)}

/* ═════════ SECTIONS ═════════ */
.lesson-custom-scope .bio-plastids .sec{margin:2.4rem 0 .8rem}
.lesson-custom-scope .bio-plastids .sec-head{display:flex;align-items:center;gap:.75rem;margin-bottom:.45rem}
.lesson-custom-scope .bio-plastids .sec-num{flex:none;width:2.4rem;height:2.4rem;border-radius:.8rem;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:.9rem;background:linear-gradient(135deg,var(--leaf),var(--em-d))}
.lesson-custom-scope .bio-plastids .sec-h2{font-size:1.22rem;font-weight:800;margin:0;line-height:1.4}
.lesson-custom-scope .bio-plastids .sec-tags{display:flex;gap:.4rem;flex-wrap:wrap;margin:0 0 .7rem}
.lesson-custom-scope .bio-plastids .tag{font-size:.7rem;font-weight:700;padding:.15rem .65rem;border-radius:999px}
.lesson-custom-scope .bio-plastids .tag.book{background:rgba(22,163,74,.12);color:#166534}
.lesson-custom-scope .bio-plastids .tag.extra{background:rgba(232,98,44,.12);color:#9a3412}
.lesson-custom-scope .bio-plastids .sec-slot{margin:1rem 0}
.lesson-custom-scope .bio-plastids .sec-slot p{margin:0 0 .75rem;font-size:.99rem;line-height:1.9;color:var(--ink);background:linear-gradient(135deg,#f0fdf4,#ecfdf5);border-radius:1rem;padding:1.1rem 1.25rem;border-right:4px solid var(--gold);white-space:pre-wrap}

/* ═════════ SHAPES GALLERY ═════════ */
.lesson-custom-scope .bio-plastids .shapes-gallery{background:linear-gradient(135deg,#ecfdf5 0%,#d1fae5 50%,#fef3c7 100%);border-radius:1.3rem;padding:1.5rem 1.25rem;margin:1.2rem 0;border:1px solid rgba(22,163,74,.15)}
.lesson-custom-scope .bio-plastids .gallery-title{font-size:1.05rem;font-weight:800;margin:0 0 .3rem;color:var(--em-d)}
.lesson-custom-scope .bio-plastids .gallery-desc{font-size:.9rem;color:#475569;margin:0 0 1.25rem}
.lesson-custom-scope .bio-plastids .shapes-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:.85rem}
.lesson-custom-scope .bio-plastids .shape-card{background:#fff;border-radius:1rem;padding:1rem .5rem;text-align:center;border:2px solid rgba(22,163,74,.2);transition:transform .25s,box-shadow .25s}
.lesson-custom-scope .bio-plastids .shape-card:hover{transform:translateY(-6px);box-shadow:0 12px 28px rgba(22,163,74,.18);border-color:var(--gold)}
.lesson-custom-scope .bio-plastids .shape-visual{height:70px;display:flex;align-items:center;justify-content:center;margin-bottom:.5rem}
.lesson-custom-scope .bio-plastids .shape-label{font-size:.85rem;font-weight:700;color:var(--em-d);margin:0}

.lesson-custom-scope .bio-plastids .plastid{position:relative;background:radial-gradient(ellipse at 35% 30%,#a7f3d0,#16a34a);box-shadow:inset -3px -3px 8px rgba(5,46,22,.4),0 4px 10px rgba(22,163,74,.4)}
.lesson-custom-scope .bio-plastids .plastid.oval{width:56px;height:36px;border-radius:50%;animation:plastidFloat 3s ease-in-out infinite}
.lesson-custom-scope .bio-plastids .plastid.cup{width:40px;height:40px;clip-path:polygon(0% 0%,100% 0%,70% 100%,30% 100%);border-radius:0;animation:plastidFloat 3s ease-in-out infinite .3s}
.lesson-custom-scope .bio-plastids .plastid.thread{width:60px;height:14px;border-radius:7px;animation:plastidFloat 3s ease-in-out infinite .6s}
.lesson-custom-scope .bio-plastids .plastid.star{width:24px;height:24px;border-radius:50%;animation:plastidFloat 3s ease-in-out infinite .9s}
@keyframes plastidFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
.lesson-custom-scope .bio-plastids .p-granum{position:absolute;background:linear-gradient(180deg,#065f46,#022c22);border-radius:2px;box-shadow:0 0 5px rgba(5,150,105,.9)}
.lesson-custom-scope .bio-plastids .p-granum.g1{width:8px;height:14px;left:18%;top:30%}
.lesson-custom-scope .bio-plastids .p-granum.g2{width:8px;height:14px;left:45%;top:40%}
.lesson-custom-scope .bio-plastids .p-granum.g3{width:8px;height:14px;right:20%;top:30%}
.lesson-custom-scope .bio-plastids .p-granum.g4{width:6px;height:10px;left:50%;top:25%}
.lesson-custom-scope .bio-plastids .p-ray{position:absolute;width:3px;height:12px;background:linear-gradient(180deg,#16a34a,transparent);border-radius:2px;top:50%;left:50%;transform-origin:center -8px}
.lesson-custom-scope .bio-plastids .p-ray.r1{transform:translate(-50%,-50%) rotate(0deg) translateY(-16px)}
.lesson-custom-scope .bio-plastids .p-ray.r2{transform:translate(-50%,-50%) rotate(60deg) translateY(-16px)}
.lesson-custom-scope .bio-plastids .p-ray.r3{transform:translate(-50%,-50%) rotate(120deg) translateY(-16px)}
.lesson-custom-scope .bio-plastids .p-ray.r4{transform:translate(-50%,-50%) rotate(180deg) translateY(-16px)}
.lesson-custom-scope .bio-plastids .p-ray.r5{transform:translate(-50%,-50%) rotate(240deg) translateY(-16px)}
.lesson-custom-scope .bio-plastids .p-ray.r6{transform:translate(-50%,-50%) rotate(300deg) translateY(-16px)}

/* ═════════ TYPES COMPARISON ═════════ */
.lesson-custom-scope .bio-plastids .types-compare{display:grid;grid-template-columns:1fr;gap:1rem;margin:1rem 0}
.lesson-custom-scope .bio-plastids .type-card{background:#fff;border-radius:1.3rem;padding:1.25rem;border:2px solid;display:grid;grid-template-columns:120px 1fr;gap:1.25rem;align-items:center;transition:transform .25s,box-shadow .25s}
.lesson-custom-scope .bio-plastids .type-card:hover{transform:translateY(-6px);box-shadow:0 16px 36px rgba(15,23,42,.12)}
.lesson-custom-scope .bio-plastids .t-colored{border-color:rgba(236,72,153,.35)}
.lesson-custom-scope .bio-plastids .t-colorless{border-color:rgba(139,92,246,.35)}
.lesson-custom-scope .bio-plastids .t-green{border-color:rgba(22,163,74,.4)}
.lesson-custom-scope .bio-plastids .type-visual{height:110px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#f8fafc,#f1f5f9);border-radius:1rem;position:relative;overflow:hidden}
.lesson-custom-scope .bio-plastids .plastid-shape{position:relative;width:70px;height:50px}
.lesson-custom-scope .bio-plastids .colored-shape{border-radius:50%;background:radial-gradient(ellipse at 35% 30%,#fef3c7,#f472b6 60%,#be185d);box-shadow:inset -3px -3px 8px rgba(131,24,67,.5),0 4px 12px rgba(236,72,153,.4);animation:plastidFloat 3s ease-in-out infinite}
.lesson-custom-scope .bio-plastids .color-dot{position:absolute;border-radius:50%;box-shadow:0 0 6px rgba(255,255,255,.9)}
.lesson-custom-scope .bio-plastids .color-dot.c1{width:6px;height:6px;top:15%;left:20%;background:#fcd34d}
.lesson-custom-scope .bio-plastids .color-dot.c2{width:8px;height:8px;top:25%;right:22%;background:#fbbf24}
.lesson-custom-scope .bio-plastids .color-dot.c3{width:5px;height:5px;top:50%;left:15%;background:#a78bfa}
.lesson-custom-scope .bio-plastids .color-dot.c4{width:7px;height:7px;bottom:20%;right:30%;background:#fde68a}
.lesson-custom-scope .bio-plastids .color-dot.c5{width:4px;height:4px;bottom:35%;left:35%;background:#f87171}
.lesson-custom-scope .bio-plastids .color-dot.c6{width:6px;height:6px;top:35%;left:45%;background:#fcd34d}

.lesson-custom-scope .bio-plastids .colorless-shape{border-radius:50%;background:radial-gradient(ellipse at 35% 30%,#f8fafc,#e2e8f0 60%,#94a3b8);border:2px solid rgba(100,116,139,.5);box-shadow:inset -3px -3px 8px rgba(51,65,85,.15),0 4px 12px rgba(100,116,139,.3);animation:plastidFloat 3s ease-in-out infinite .3s}
.lesson-custom-scope .bio-plastids .starch-grain{position:absolute;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fef9e7,#fcd34d 60%,#d97706);box-shadow:inset -2px -2px 4px rgba(120,53,15,.3),0 0 6px rgba(245,158,11,.4)}
.lesson-custom-scope .bio-plastids .starch-grain.sg1{width:14px;height:14px;top:20%;left:20%}
.lesson-custom-scope .bio-plastids .starch-grain.sg2{width:12px;height:12px;top:40%;right:20%}
.lesson-custom-scope .bio-plastids .starch-grain.sg3{width:10px;height:10px;bottom:18%;left:35%}
.lesson-custom-scope .bio-plastids .starch-grain.sg4{width:8px;height:8px;top:15%;right:38%}

.lesson-custom-scope .bio-plastids .green-shape{border-radius:50%;background:radial-gradient(ellipse at 35% 30%,#a7f3d0,#16a34a 70%,#065f46);border:2px solid rgba(5,150,105,.6);box-shadow:inset -3px -3px 8px rgba(5,46,22,.5),0 4px 12px rgba(22,163,74,.5);animation:plastidFloat 3s ease-in-out infinite .6s}
.lesson-custom-scope .bio-plastids .g-granum{position:absolute;width:10px;height:20px;display:flex;flex-direction:column;justify-content:space-between;animation:granumGlow 2s ease-in-out infinite}
.lesson-custom-scope .bio-plastids .g-granum span{flex:1;border-radius:1px;background:linear-gradient(90deg,#065f46,#022c22);box-shadow:0 0 4px rgba(5,150,105,.9);margin-bottom:1px}
.lesson-custom-scope .bio-plastids .g-granum.gg1{left:10%;top:25%}
.lesson-custom-scope .bio-plastids .g-granum.gg2{left:30%;top:45%;animation-delay:.3s}
.lesson-custom-scope .bio-plastids .g-granum.gg3{left:50%;top:22%;animation-delay:.6s}
.lesson-custom-scope .bio-plastids .g-granum.gg4{left:68%;top:48%;animation-delay:.9s}
.lesson-custom-scope .bio-plastids .g-granum.gg5{right:6%;top:30%;animation-delay:1.2s}

.lesson-custom-scope .bio-plastids .type-info{position:relative}
.lesson-custom-scope .bio-plastids .type-num{position:absolute;top:-12px;right:-12px;width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:1rem;font-family:"Amiri Quran",serif;background:linear-gradient(135deg,var(--leaf),var(--em-d));box-shadow:0 4px 12px rgba(22,163,74,.5)}
.lesson-custom-scope .bio-plastids .t-colored .type-num{background:linear-gradient(135deg,#f472b6,#be185d);box-shadow:0 4px 12px rgba(236,72,153,.5)}
.lesson-custom-scope .bio-plastids .t-colorless .type-num{background:linear-gradient(135deg,#a78bfa,#6d28d9);box-shadow:0 4px 12px rgba(139,92,246,.5)}
.lesson-custom-scope .bio-plastids .type-info h3{font-size:1.1rem;font-weight:800;color:var(--em-d);margin:0 0 .15rem}
.lesson-custom-scope .bio-plastids .t-colored h3{color:#be185d}
.lesson-custom-scope .bio-plastids .t-colorless h3{color:#6d28d9}
.lesson-custom-scope .bio-plastids .type-latin{font-size:.75rem;color:#94a3b8;font-style:italic;margin:0 0 .6rem}
.lesson-custom-scope .bio-plastids .type-usage{display:flex;align-items:flex-start;gap:.5rem;background:linear-gradient(135deg,#f0fdf4,#dcfce7);border-radius:.65rem;padding:.6rem .75rem;font-size:.9rem;line-height:1.65}
.lesson-custom-scope .bio-plastids .t-colored .type-usage{background:linear-gradient(135deg,#fdf2f8,#fce7f3)}
.lesson-custom-scope .bio-plastids .t-colorless .type-usage{background:linear-gradient(135deg,#f5f3ff,#ede9fe)}
.lesson-custom-scope .bio-plastids .usage-ico{font-size:1.15rem;flex-shrink:0;margin-top:.15rem}
.lesson-custom-scope .bio-plastids .type-example{display:flex;align-items:center;gap:.5rem;margin-top:.5rem;font-size:.85rem;color:#475569}
.lesson-custom-scope .bio-plastids .ex-ico{font-size:1.1rem}
.lesson-custom-scope .bio-plastids .ex-name{font-weight:600}

/* ═════════ LAB ═════════ */
.lesson-custom-scope .bio-plastids .lab{background:var(--card);border:1px solid var(--line);border-radius:1.3rem;padding:.9rem;margin:1.2rem 0;box-shadow:0 10px 24px -18px rgba(15,23,42,.5)}
.lesson-custom-scope .bio-plastids .lab-head{display:flex;align-items:center;gap:.55rem;font-weight:800;font-size:.98rem;margin:0 0 .5rem;color:var(--em-d)}
.lesson-custom-scope .bio-plastids .lab-head em{font-style:normal;font-size:1.25rem}
.lesson-custom-scope .bio-plastids .lab-ctl{display:flex;flex-wrap:wrap;gap:.5rem;margin:.7rem 0}
.lesson-custom-scope .bio-plastids .lab-ctl summary{list-style:none;cursor:pointer;display:inline-flex;align-items:center;min-height:2.75rem;padding:.35rem 1rem;border-radius:999px;background:var(--card);border:1.5px solid var(--line);font-size:.86rem;font-weight:700;color:var(--ink);transition:transform .2s,border-color .2s,background .2s;user-select:none}
.lesson-custom-scope .bio-plastids .lab-ctl summary::-webkit-details-marker{display:none}
.lesson-custom-scope .bio-plastids .lab-ctl summary:hover{border-color:var(--em);transform:translateY(-1px)}
.lesson-custom-scope .bio-plastids .lab-ctl details[open]>summary{background:linear-gradient(135deg,var(--leaf),var(--em-d));color:#fff;border-color:transparent;box-shadow:0 8px 18px -8px rgba(22,163,74,.6)}
.lesson-custom-scope .bio-plastids .lab-screen{border-radius:1rem;overflow:hidden;background:radial-gradient(circle at 35% 30%,#052e16 0,#022c22 55%,#000 100%);padding:.4rem}
.lesson-custom-scope .bio-plastids .lab-scene{position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;border-radius:.7rem}

.lesson-custom-scope .bio-plastids .ls-outer{position:absolute;inset:6%;border-radius:50%;border:3px solid rgba(167,243,208,.5);background:radial-gradient(ellipse at 35% 30%,rgba(34,197,94,.15),rgba(5,46,22,.2))}
.lesson-custom-scope .bio-plastids .ls-inner{position:absolute;inset:9%;border-radius:50%;border:1.5px dashed rgba(167,243,208,.4)}
.lesson-custom-scope .bio-plastids .ls-stroma-glow{position:absolute;inset:9%;border-radius:50%;background:radial-gradient(circle at 40% 40%,rgba(252,211,77,.15),transparent 70%);pointer-events:none}

.lesson-custom-scope .bio-plastids .ls-granum{position:absolute;width:5.5%;height:24%;display:flex;flex-direction:column;justify-content:space-between;animation:granumGlow 2s ease-in-out infinite}
.lesson-custom-scope .bio-plastids .ls-granum span{flex:1;border-radius:2px;background:linear-gradient(90deg,#16a34a,#065f46);box-shadow:0 0 6px rgba(22,163,74,.9);margin-bottom:2px}
.lesson-custom-scope .bio-plastids .ls-granum.g1{left:18%;top:22%}
.lesson-custom-scope .bio-plastids .ls-granum.g2{left:34%;top:45%;animation-delay:.3s}
.lesson-custom-scope .bio-plastids .ls-granum.g3{left:52%;top:20%;animation-delay:.6s}
.lesson-custom-scope .bio-plastids .ls-granum.g4{left:68%;top:48%;animation-delay:.9s}
.lesson-custom-scope .bio-plastids .ls-granum.g5{right:14%;top:28%;animation-delay:1.2s}
@keyframes granumGlow{0%,100%{filter:brightness(1)}50%{filter:brightness(1.35)}}

.lesson-custom-scope .bio-plastids .ls-thyl{position:absolute;height:3px;background:linear-gradient(90deg,rgba(94,234,212,.7),#0d9488);border-radius:2px;box-shadow:0 0 6px rgba(94,234,212,.7)}
.lesson-custom-scope .bio-plastids .ls-thyl.t1{width:30%;left:22%;top:38%;transform:rotate(-6deg)}
.lesson-custom-scope .bio-plastids .ls-thyl.t2{width:26%;right:18%;top:55%;transform:rotate(5deg)}
.lesson-custom-scope .bio-plastids .ls-thyl.t3{width:22%;left:42%;bottom:22%;transform:rotate(-3deg)}

.lesson-custom-scope .bio-plastids .ls-dot{position:absolute;border-radius:50%;background:radial-gradient(circle,#fcd34d,#d97706);box-shadow:0 0 8px rgba(245,158,11,.9);animation:stromaFloat 3s ease-in-out infinite}
.lesson-custom-scope .bio-plastids .ls-dot.d1{width:2%;aspect-ratio:1;left:32%;top:60%}
.lesson-custom-scope .bio-plastids .ls-dot.d2{width:1.6%;aspect-ratio:1;left:60%;top:68%;animation-delay:.3s}
.lesson-custom-scope .bio-plastids .ls-dot.d3{width:1.8%;aspect-ratio:1;left:48%;top:35%;animation-delay:.6s}
.lesson-custom-scope .bio-plastids .ls-dot.d4{width:1.4%;aspect-ratio:1;left:76%;top:60%;animation-delay:.9s}
.lesson-custom-scope .bio-plastids .ls-dot.d5{width:1.7%;aspect-ratio:1;left:24%;top:40%;animation-delay:1.2s}
.lesson-custom-scope .bio-plastids .ls-dot.d6{width:1.5%;aspect-ratio:1;right:22%;top:40%;animation-delay:1.5s}

/* Highlight layers */
.lesson-custom-scope .bio-plastids .hl-out,
.lesson-custom-scope .bio-plastids .hl-granum1,
.lesson-custom-scope .bio-plastids .hl-grana,
.lesson-custom-scope .bio-plastids .hl-stroma,
.lesson-custom-scope .bio-plastids .hl-thyl{position:absolute;opacity:0;transition:opacity .3s;pointer-events:none}
.lesson-custom-scope .bio-plastids .hl-env{inset:6%;border-radius:50%;border:3px dashed #ffd166;box-shadow:0 0 24px rgba(255,209,102,.7);animation:ringBlink 1.5s ease-in-out infinite}
.lesson-custom-scope .bio-plastids .hl-granum1{left:16%;top:20%;width:10%;height:28%;border:2px dashed #ffd166;border-radius:.4rem;box-shadow:0 0 18px rgba(255,209,102,.7)}
.lesson-custom-scope .bio-plastids .hl-grana{inset:18% 22%;border:2px dashed #7dd3fc;border-radius:1rem;box-shadow:0 0 18px rgba(125,211,252,.6)}
.lesson-custom-scope .bio-plastids .hl-stroma{inset:9%;border-radius:50%;border:3px dotted #a78bfa;box-shadow:0 0 20px rgba(139,92,246,.6)}
.lesson-custom-scope .bio-plastids .hl-thyl{left:20%;top:36%;width:34%;height:6%;border:2px dashed #5eead4;border-radius:.4rem;box-shadow:0 0 18px rgba(94,234,212,.7)}
@keyframes ringBlink{0%,100%{opacity:1}50%{opacity:.5}}

/* Labels */
.lesson-custom-scope .bio-plastids .lbl-out,
.lesson-custom-scope .bio-plastids .lbl-granum,
.lesson-custom-scope .bio-plastids .lbl-grana,
.lesson-custom-scope .bio-plastids .lbl-stroma,
.lesson-custom-scope .bio-plastids .lbl-thyl{position:absolute;font-size:.7rem;font-weight:800;padding:.15rem .55rem;border-radius:.4rem;opacity:0;transition:opacity .3s;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,.5)}
.lesson-custom-scope .bio-plastids .lbl-out{left:44%;top:3%;background:#ffd166;color:#78350f}
.lesson-custom-scope .bio-plastids .lbl-granum{left:14%;top:60%;background:#ffd166;color:#78350f}
.lesson-custom-scope .bio-plastids .lbl-grana{left:50%;top:8%;background:#7dd3fc;color:#0c4a6e}
.lesson-custom-scope .bio-plastids .lbl-stroma{left:44%;bottom:6%;background:#a78bfa;color:#fff}
.lesson-custom-scope .bio-plastids .lbl-thyl{left:44%;top:36%;background:#5eead4;color:#064e3b}

/* Lab states */
.lesson-custom-scope .bio-plastids .lp:has(.o1[open]) .hl-env,
.lesson-custom-scope .bio-plastids .lp:has(.o1[open]) .lbl-out{opacity:1}
.lesson-custom-scope .bio-plastids .lp:has(.o2[open]) .hl-granum1,
.lesson-custom-scope .bio-plastids .lp:has(.o2[open]) .lbl-granum{opacity:1}
.lesson-custom-scope .bio-plastids .lp:has(.o3[open]) .hl-grana,
.lesson-custom-scope .bio-plastids .lp:has(.o3[open]) .lbl-grana{opacity:1}
.lesson-custom-scope .bio-plastids .lp:has(.o4[open]) .hl-stroma,
.lesson-custom-scope .bio-plastids .lp:has(.o4[open]) .lbl-stroma{opacity:1}
.lesson-custom-scope .bio-plastids .lp:has(.o5[open]) .hl-thyl,
.lesson-custom-scope .bio-plastids .lp:has(.o5[open]) .lbl-thyl{opacity:1}

.lesson-custom-scope .bio-plastids .lab-info{margin-top:.75rem}
.lesson-custom-scope .bio-plastids .lab-info>div{display:none;background:rgba(22,163,74,.07);border:1px solid var(--line);border-inline-start:.3rem solid var(--leaf);border-radius:.9rem;padding:.7rem .9rem;font-size:.93rem;line-height:1.8}
.lesson-custom-scope .bio-plastids .lp:has(.o1[open]) .lab-info .i1,
.lesson-custom-scope .bio-plastids .lp:has(.o2[open]) .lab-info .i2,
.lesson-custom-scope .bio-plastids .lp:has(.o3[open]) .lab-info .i3,
.lesson-custom-scope .bio-plastids .lp:has(.o4[open]) .lab-info .i4,
.lesson-custom-scope .bio-plastids .lp:has(.o5[open]) .lab-info .i5{display:block;animation:pop .35s ease}
.lesson-custom-scope .bio-plastids .lab-hint{font-size:.78rem;color:#6b7280;margin:.5rem 0 0}
@keyframes pop{from{opacity:0;transform:translateY(.4rem)}to{opacity:1;transform:none}}

/* ═════════ CINEMATIC VIDEO ═════════ */
.lesson-custom-scope .bio-plastids .cine{position:relative;background:#0A1330;border-radius:1.4rem;padding:.7rem .7rem .8rem;margin:1.2rem 0 2rem;box-shadow:0 18px 40px -20px rgba(15,23,42,.85);color:#fff}
.lesson-custom-scope .bio-plastids .cine-top{display:flex;align-items:center;gap:.5rem;font-size:.82rem;padding:.2rem .4rem .6rem;color:#cdd6f4}
.lesson-custom-scope .bio-plastids .cine-top b{color:#fff;font-size:.95rem}
.lesson-custom-scope .bio-plastids .rec{width:.55rem;height:.55rem;border-radius:50%;background:#ff5a5f;animation:blink 1.4s infinite}
.lesson-custom-scope .bio-plastids .dur{margin-inline-start:auto;font-size:.75rem;opacity:.8}
@keyframes blink{0%,100%{opacity:1}50%{opacity:.25}}

.lesson-custom-scope .bio-plastids .cine-screen{border-radius:1rem;overflow:hidden;background:radial-gradient(circle at 35% 30%,#052e16 0,#022c22 55%,#000 100%);padding:.4rem}
.lesson-custom-scope .bio-plastids .ph-scene{position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;border-radius:.7rem}

/* Sun */
.lesson-custom-scope .bio-plastids .ph-sun{position:absolute;top:5%;right:8%;width:12%;aspect-ratio:1;z-index:3}
.lesson-custom-scope .bio-plastids .sun-core{position:absolute;inset:25%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff7cc,#fcd34d 60%,#f59e0b);box-shadow:0 0 24px rgba(252,211,77,.9),0 0 60px rgba(245,158,11,.6);animation:sunPulse 2s ease-in-out infinite}
@keyframes sunPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}
.lesson-custom-scope .bio-plastids .sun-ray{position:absolute;top:50%;left:50%;width:2px;height:22%;background:linear-gradient(180deg,#fcd34d,transparent);border-radius:2px;transform-origin:center top;opacity:.7;animation:rayBlink 1.5s ease-in-out infinite}
.lesson-custom-scope .bio-plastids .sun-ray.r1{transform:translate(-50%,-100%) rotate(0deg)}
.lesson-custom-scope .bio-plastids .sun-ray.r2{transform:translate(-50%,-100%) rotate(72deg);animation-delay:.3s}
.lesson-custom-scope .bio-plastids .sun-ray.r3{transform:translate(-50%,-100%) rotate(144deg);animation-delay:.6s}
.lesson-custom-scope .bio-plastids .sun-ray.r4{transform:translate(-50%,-100%) rotate(216deg);animation-delay:.9s}
.lesson-custom-scope .bio-plastids .sun-ray.r5{transform:translate(-50%,-100%) rotate(288deg);animation-delay:1.2s}
@keyframes rayBlink{0%,100%{opacity:.4}50%{opacity:1}}

/* Light beams sweeping to the chloroplast */
.lesson-custom-scope .bio-plastids .ph-light{position:absolute;top:15%;width:2px;height:30%;background:linear-gradient(180deg,#fcd34d,transparent);box-shadow:0 0 8px rgba(252,211,77,.7);opacity:0;animation:lightBeam 6s ease-in-out infinite}
.lesson-custom-scope .bio-plastids .ph-light.la{right:14%;animation-delay:0s}
.lesson-custom-scope .bio-plastids .ph-light.lb{right:22%;animation-delay:1s}
.lesson-custom-scope .bio-plastids .ph-light.lc{right:30%;animation-delay:2s}
@keyframes lightBeam{0%,20%{opacity:0;transform:translateY(0)}40%,70%{opacity:1;transform:translateY(0)}90%,100%{opacity:0;transform:translateY(20%)}}

/* Chloroplast in the middle */
.lesson-custom-scope .bio-plastids .ph-chloro{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:55%;aspect-ratio:5/3}
.lesson-custom-scope .bio-plastids .ph-env-out{position:absolute;inset:0;border-radius:50%/50%;background:radial-gradient(ellipse at 35% 30%,rgba(167,243,208,.25),rgba(34,197,94,.3) 70%);border:2.5px solid rgba(255,255,255,.55);box-shadow:inset 0 0 30px rgba(34,197,94,.4),0 0 30px rgba(34,197,94,.5);animation:heroChloroPulse 4s ease-in-out infinite}
.lesson-custom-scope .bio-plastids .ph-env-in{position:absolute;inset:4%;border-radius:50%;border:1.5px dashed rgba(255,255,255,.4)}
.lesson-custom-scope .bio-plastids .ph-stroma{position:absolute;inset:4%;border-radius:50%;background:radial-gradient(circle at 40% 40%,rgba(252,211,77,.12),transparent 70%)}

.lesson-custom-scope .bio-plastids .ph-granum{position:absolute;width:6%;height:28%;display:flex;flex-direction:column;justify-content:space-between}
.lesson-custom-scope .bio-plastids .ph-granum span{flex:1;border-radius:2px;background:linear-gradient(90deg,#16a34a,#065f46);margin-bottom:2px;transition:box-shadow .5s,filter .5s}
.lesson-custom-scope .bio-plastids .ph-granum.g1{left:20%;top:22%;animation:phGranumGlow1 6s ease-in-out infinite}
.lesson-custom-scope .bio-plastids .ph-granum.g2{left:38%;top:45%;animation:phGranumGlow2 6s ease-in-out infinite .3s}
.lesson-custom-scope .bio-plastids .ph-granum.g3{left:58%;top:20%;animation:phGranumGlow3 6s ease-in-out infinite .6s}
.lesson-custom-scope .bio-plastids .ph-granum.g4{left:74%;top:48%;animation:phGranumGlow1 6s ease-in-out infinite .9s}
@keyframes phGranumGlow1{0%,20%{filter:brightness(1);box-shadow:none}35%,70%{filter:brightness(1.6) drop-shadow(0 0 6px rgba(252,211,77,.9))}90%,100%{filter:brightness(1);box-shadow:none}}
@keyframes phGranumGlow2{0%,20%{filter:brightness(1);box-shadow:none}35%,70%{filter:brightness(1.6) drop-shadow(0 0 6px rgba(252,211,77,.9))}90%,100%{filter:brightness(1);box-shadow:none}}
@keyframes phGranumGlow3{0%,20%{filter:brightness(1);box-shadow:none}35%,70%{filter:brightness(1.6) drop-shadow(0 0 6px rgba(252,211,77,.9))}90%,100%{filter:brightness(1);box-shadow:none}}

/* Water molecules */
.lesson-custom-scope .bio-plastids .ph-water{position:absolute;font-size:.75rem;font-weight:800;color:#7dd3fc;background:rgba(14,165,233,.25);border:1px solid rgba(125,211,252,.6);padding:.1rem .35rem;border-radius:.4rem;opacity:0;animation:waterIn 6s ease-in-out infinite}
.lesson-custom-scope .bio-plastids .ph-water b{color:#7dd3fc}
.lesson-custom-scope .bio-plastids .ph-water.w1{left:4%;bottom:15%}
.lesson-custom-scope .bio-plastids .ph-water.w2{left:0%;bottom:30%;animation-delay:.8s}
.lesson-custom-scope .bio-plastids .ph-water.w3{left:6%;bottom:45%;animation-delay:1.6s}
@keyframes waterIn{0%,20%{opacity:0;transform:translateX(-20px)}40%,70%{opacity:1;transform:translateX(0)}90%,100%{opacity:0;transform:translateX(30px)}}

/* CO2 */
.lesson-custom-scope .bio-plastids .ph-co2{position:absolute;font-size:.75rem;font-weight:800;color:#c4b5fd;background:rgba(139,92,246,.25);border:1px solid rgba(196,181,253,.6);padding:.1rem .35rem;border-radius:.4rem;opacity:0;animation:co2In 6s ease-in-out infinite}
.lesson-custom-scope .bio-plastids .ph-co2 b{color:#c4b5fd}
.lesson-custom-scope .bio-plastids .ph-co2.c1{right:4%;bottom:25%;animation-delay:.5s}
.lesson-custom-scope .bio-plastids .ph-co2.c2{right:0%;bottom:45%;animation-delay:1.3s}
@keyframes co2In{0%,25%{opacity:0;transform:translateX(20px)}45%,70%{opacity:1;transform:translateX(0)}90%,100%{opacity:0;transform:translateX(-30px)}}

/* O2 bubbles */
.lesson-custom-scope .bio-plastids .ph-o2{position:absolute;font-size:.7rem;font-weight:800;color:#a7f3d0;background:rgba(16,185,129,.3);border:1px solid rgba(167,243,208,.6);padding:.1rem .35rem;border-radius:50%;opacity:0;animation:o2Out 6s ease-in-out infinite}
.lesson-custom-scope .bio-plastids .ph-o2 b{color:#a7f3d0}
.lesson-custom-scope .bio-plastids .ph-o2.o1{left:46%;bottom:50%;animation-delay:1.8s}
.lesson-custom-scope .bio-plastids .ph-o2.o2{left:56%;bottom:40%;animation-delay:2.6s}
.lesson-custom-scope .bio-plastids .ph-o2.o3{left:38%;bottom:35%;animation-delay:3.4s}
@keyframes o2Out{0%,55%{opacity:0;transform:translateY(0)}70%,85%{opacity:1;transform:translateY(-50%)}100%{opacity:0;transform:translateY(-80%)}}

/* Glucose */
.lesson-custom-scope .bio-plastids .ph-glucose{position:absolute;font-size:.75rem;font-weight:800;color:#fcd34d;background:rgba(245,158,11,.3);border:1px solid rgba(252,211,77,.7);padding:.15rem .45rem;border-radius:.45rem;opacity:0;animation:glucoseShow 6s ease-in-out infinite}
.lesson-custom-scope .bio-plastids .ph-glucose b{color:#fcd34d}
.lesson-custom-scope .bio-plastids .ph-glucose.gl1{left:40%;top:60%;animation-delay:2.2s}
.lesson-custom-scope .bio-plastids .ph-glucose.gl2{left:55%;top:70%;animation-delay:3s}
@keyframes glucoseShow{0%,60%{opacity:0;transform:scale(.5)}75%,95%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(.8)}}

/* Chapter banner */
.lesson-custom-scope .bio-plastids .ph-chap{position:absolute;left:50%;bottom:3%;transform:translateX(-50%);padding:.35rem 1.1rem;border-radius:999px;background:linear-gradient(135deg,#f59e0b,#ea580c);color:#fff;font-size:.72rem;font-weight:800;box-shadow:0 4px 16px rgba(234,88,12,.6)}

/* Subtitles */
.lesson-custom-scope .bio-plastids .cine-subs{display:grid;min-height:4.8rem;padding:.8rem .8rem .2rem;text-align:center;position:relative}
.lesson-custom-scope .bio-plastids .cine-subs p{grid-area:1/1;margin:0;font-size:.95rem;line-height:1.75;color:#fff;opacity:0}
@keyframes cap1{0%,2%{opacity:0}4%,14%{opacity:1}16%,100%{opacity:0}}
@keyframes cap2{0%,16%{opacity:0}18%,28%{opacity:1}30%,100%{opacity:0}}
@keyframes cap3{0%,30%{opacity:0}32%,42%{opacity:1}44%,100%{opacity:0}}
@keyframes cap4{0%,44%{opacity:0}46%,56%{opacity:1}58%,100%{opacity:0}}
@keyframes cap5{0%,58%{opacity:0}60%,72%{opacity:1}74%,100%{opacity:0}}
@keyframes cap6{0%,74%{opacity:0}76%,98%{opacity:1}100%{opacity:0}}
.lesson-custom-scope .bio-plastids .cine-subs .c1{animation:cap1 6s ease infinite}
.lesson-custom-scope .bio-plastids .cine-subs .c2{animation:cap2 6s ease infinite}
.lesson-custom-scope .bio-plastids .cine-subs .c3{animation:cap3 6s ease infinite}
.lesson-custom-scope .bio-plastids .cine-subs .c4{animation:cap4 6s ease infinite}
.lesson-custom-scope .bio-plastids .cine-subs .c5{animation:cap5 6s ease infinite}
.lesson-custom-scope .bio-plastids .cine-subs .c6{animation:cap6 6s ease infinite}

.lesson-custom-scope .bio-plastids .cine-bar{display:flex;align-items:center;gap:.7rem;padding:.5rem .4rem 0}
.lesson-custom-scope .bio-plastids .pausebtn summary{list-style:none;flex:none;width:2.7rem;height:2.7rem;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#10b981,#047857);color:#fff;cursor:pointer;box-shadow:0 6px 16px -6px rgba(5,150,105,.8);user-select:none}
.lesson-custom-scope .bio-plastids .pausebtn summary::before{content:"";display:block;width:.3rem;height:.95rem;border-radius:.12rem;background:#fff;box-shadow:.55rem 0 0 #fff;transform:translateX(-.27rem)}
.lesson-custom-scope .bio-plastids .pausebtn[open] summary::before{width:0;height:0;border-style:solid;border-width:.55rem 0 .55rem .95rem;border-color:transparent transparent transparent #fff;background:none;box-shadow:none;border-radius:0;transform:translateX(.12rem)}
.lesson-custom-scope .bio-plastids .pausebtn summary::-webkit-details-marker{display:none}
.lesson-custom-scope .bio-plastids .prog{flex:1;height:.35rem;border-radius:999px;background:rgba(255,255,255,.18);overflow:hidden}
.lesson-custom-scope .bio-plastids .prog i{display:block;height:100%;transform-origin:100% 50%;background:linear-gradient(270deg,#10b981,#fcd34d);animation:prog 6s linear infinite}
@keyframes prog{0%{transform:scaleX(0)}100%{transform:scaleX(1)}}
.lesson-custom-scope .bio-plastids .cine:has(.pausebtn[open]) *{animation-play-state:paused!important}

.lesson-custom-scope .bio-plastids .cine-chips{display:flex;gap:.3rem;padding:.65rem .2rem 0;flex-wrap:wrap;justify-content:center}
.lesson-custom-scope .bio-plastids .cine-chips span{font-size:.7rem;padding:.2rem .6rem;border-radius:999px;background:rgba(255,255,255,.14);color:rgba(255,255,255,.7)}

/* ═════════ FUNCTION LAB ═════════ */
.lesson-custom-scope .bio-plastids .lf-scene .lf-glow{position:absolute;inset:9%;border-radius:50%;background:radial-gradient(circle at 40% 40%,rgba(252,211,77,.15),transparent 70%);pointer-events:none}

.lesson-custom-scope .bio-plastids .fx-chlorophyll,
.lesson-custom-scope .bio-plastids .fx-enzymes,
.lesson-custom-scope .bio-plastids .fx-thylakoid{position:absolute;inset:0;opacity:0;transition:opacity .4s;pointer-events:none}
.lesson-custom-scope .bio-plastids .chlor-glow{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(252,211,77,.9),transparent 70%);filter:blur(6px);animation:chlorPulse 1.8s ease-in-out infinite}
.lesson-custom-scope .bio-plastids .chlor-glow.cg1{left:20%;top:22%;width:14%;aspect-ratio:1}
.lesson-custom-scope .bio-plastids .chlor-glow.cg2{left:38%;top:45%;width:14%;aspect-ratio:1;animation-delay:.3s}
.lesson-custom-scope .bio-plastids .chlor-glow.cg3{left:58%;top:20%;width:14%;aspect-ratio:1;animation-delay:.6s}
.lesson-custom-scope .bio-plastids .chlor-glow.cg4{left:74%;top:48%;width:14%;aspect-ratio:1;animation-delay:.9s}
@keyframes chlorPulse{0%,100%{transform:scale(1);opacity:.6}50%{transform:scale(1.3);opacity:1}}

.lesson-custom-scope .bio-plastids .enz-mol{position:absolute;font-size:.7rem;font-weight:800;color:#c4b5fd;background:rgba(139,92,246,.35);padding:.15rem .4rem;border-radius:.4rem;animation:enzFlow 2.4s ease-in-out infinite}
.lesson-custom-scope .bio-plastids .enz-mol.m1{right:8%;top:40%}
.lesson-custom-scope .bio-plastids .enz-mol.m2{right:8%;top:60%;animation-delay:1.2s}
@keyframes enzFlow{0%,100%{opacity:.7;transform:translateX(0)}50%{opacity:1;transform:translateX(-30%)}}
.lesson-custom-scope .bio-plastids .enz-arrow{position:absolute;left:48%;top:50%;transform:translate(-50%,-50%);font-size:1.6rem;animation:spinGear 3s linear infinite}
@keyframes spinGear{from{transform:translate(-50%,-50%) rotate(0)}to{transform:translate(-50%,-50%) rotate(360deg)}}
.lesson-custom-scope .bio-plastids .enz-product{position:absolute;font-size:.75rem;font-weight:800;color:#fcd34d;background:rgba(245,158,11,.35);padding:.15rem .5rem;border-radius:.4rem;animation:prodPop 2s ease-in-out infinite}
.lesson-custom-scope .bio-plastids .enz-product.p1{left:14%;top:50%;animation-delay:.8s}
@keyframes prodPop{0%,100%{opacity:.7;transform:scale(1)}50%{opacity:1;transform:scale(1.1)}}

.lesson-custom-scope .bio-plastids .thyl-ring{position:absolute;border-radius:50%;border:3px solid #5eead4;box-shadow:0 0 20px rgba(94,234,212,.7);animation:ringExpand 2s ease-out infinite}
.lesson-custom-scope .bio-plastids .thyl-ring.th1{left:26%;top:36%;width:20%;aspect-ratio:1}
.lesson-custom-scope .bio-plastids .thyl-ring.th2{left:26%;top:36%;width:20%;aspect-ratio:1;animation-delay:.6s}
.lesson-custom-scope .bio-plastids .thyl-ring.th3{left:26%;top:36%;width:20%;aspect-ratio:1;animation-delay:1.2s}
@keyframes ringExpand{0%{transform:scale(.3);opacity:1}100%{transform:scale(1.4);opacity:0}}

.lesson-custom-scope .bio-plastids .lf:has(.o1[open]) .fx-chlorophyll{opacity:1}
.lesson-custom-scope .bio-plastids .lf:has(.o2[open]) .fx-enzymes{opacity:1}
.lesson-custom-scope .bio-plastids .lf:has(.o3[open]) .fx-thylakoid{opacity:1}
.lesson-custom-scope .bio-plastids .lf:has(.o1[open]) .lab-info .i1,
.lesson-custom-scope .bio-plastids .lf:has(.o2[open]) .lab-info .i2,
.lesson-custom-scope .bio-plastids .lf:has(.o3[open]) .lab-info .i3{display:block;animation:pop .35s ease}

/* ═════════ TF / QUIZ ═════════ */
.lesson-custom-scope .bio-plastids .tf-grid{display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin:1rem 0}
.lesson-custom-scope .bio-plastids .quiz-stack{display:grid;gap:1rem}

/* ═════════ CLOSING ═════════ */
.lesson-custom-scope .bio-plastids .closing{text-align:center;margin-top:2.4rem;padding:1.9rem 1.2rem;border-radius:1.3rem;color:#fff;background:linear-gradient(120deg,#052e16,#166534 55%,#f59e0b)}
.lesson-custom-scope .bio-plastids .closing b{display:block;font-size:1.15rem;font-weight:800;margin-bottom:.3rem}
.lesson-custom-scope .bio-plastids .closing span{font-size:.86rem;opacity:.92}

@media (max-width:640px){
  .lesson-custom-scope .bio-plastids .hero-title{font-size:1.9rem}
  .lesson-custom-scope .bio-plastids .tf-grid{grid-template-columns:1fr}
  .lesson-custom-scope .bio-plastids .shapes-grid{grid-template-columns:repeat(2,1fr)}
  .lesson-custom-scope .bio-plastids .type-card{grid-template-columns:1fr;text-align:center}
  .lesson-custom-scope .bio-plastids .type-info{text-align:right}
}`;

const payload = JSON.stringify({
  version: 1, blocks,
  layout: { html, css },
  i18n: { ar: { blocks, layout: { html, css } } }
});

(async () => {
  const id = 'lesson-g12-bio-1-1-09';
  const [r] = await db.query(
    `UPDATE school_lessons SET content_json = ?, content_json_published = ?,
       status = 'published', has_custom_layout = 1, exercise_block_count = 13,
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
