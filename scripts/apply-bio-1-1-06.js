require('dotenv').config();
const db = require('../config/database');

// ═══════════════════════════════════════════════════════════════
//  lesson-g12-bio-1-1-06 — الخلية حقيقية النواة
//  Source: كتاب علم الأحياء — السادس الإعدادي العلمي · ص 12–13
//  كل نص الكتاب والأسئلة مُستمدة حرفياً من المتن
// ═══════════════════════════════════════════════════════════════
const blocks = [
  // ── نص الكتاب، حرفياً ─────────────────────────────────────
  { id: 'book1', type: 'custom.callout', props: {
    kind: 'info',
    text: 'وهي الخلية التي تمتلك نواة حقيقية، وتوجد في ممالك (عوالم) الطليعيات (Protista) والفطريات (Fungi) والنباتات (Plantae) والحيوانات (Animalia).'
  }},
  { id: 'book2', type: 'custom.callout', props: {
    kind: 'tip',
    text: 'تختلف الخلايا حقيقية النوى من حيث الشكل فلبعضها أشكال ثابتة منها الكروية والهرمية والأنبوبية والمكعبة والعمودية والبيضوية والمسطحة والنجمية والغزلية... الخ.'
  }},
  { id: 'book3', type: 'custom.callout', props: {
    kind: 'tip',
    text: 'وللبعض الآخر شكل غير ثابت حيث يتغير من حين لآخر كالأميبا مثلا، ويمكن أن يعزى التغير في الشكل الى الوظيفة التي تقوم بها الخلايا فغالباً ما يكون للخلايا شكل يلائم الوظيفة التي تؤديها.'
  }},
  { id: 'book4', type: 'custom.callout', props: {
    kind: 'info',
    text: 'وأغلب الخلايا حقيقية النوى صغيرة، وتحتاج الى استخدام مجهر لرؤيتها إلا أنها من دون شك أكبر حجماً من الخلايا بدائية النوى.'
  }},
  { id: 'book5', type: 'custom.callout', props: {
    kind: 'tip',
    text: 'وعموماً تحتاج الخلية الى مساحة سطحية (الغشاء البلازمي) لتستطيع من خلالها القيام بعملية تبادل المواد مع محيطها بشكل ملائم.'
  }},

  // ── أسئلة صح/خطأ — كل إجابة من نص الكتاب ─────────────────
  { id: 'tf1', type: 'custom.trueFalse', props: {
    question: 'الخلية حقيقية النواة هي الخلية التي تمتلك نواة حقيقية.',
    answer: true,
    explanation: 'صحيح — نص الكتاب: «وهي الخلية التي تمتلك نواة حقيقية».'
  }},
  { id: 'tf2', type: 'custom.trueFalse', props: {
    question: 'توجد الخلايا حقيقية النواة في ممالك الطليعيات والفطريات والنباتات والحيوانات.',
    answer: true,
    explanation: 'صحيح — هذا ما نصّ عليه الكتاب حرفياً.'
  }},
  { id: 'tf3', type: 'custom.trueFalse', props: {
    question: 'جميع الخلايا حقيقية النوى لها شكل ثابت لا يتغير.',
    answer: false,
    explanation: 'خطأ — «وللبعض الآخر شكل غير ثابت حيث يتغير من حين لآخر كالأميبا مثلا».'
  }},
  { id: 'tf4', type: 'custom.trueFalse', props: {
    question: 'الأميبا مثال على خلية حقيقية النواة ذات شكل غير ثابت.',
    answer: true,
    explanation: 'صحيح — «كالاميبا مثلا».'
  }},
  { id: 'tf5', type: 'custom.trueFalse', props: {
    question: 'أغلب الخلايا حقيقية النوى كبيرة ويمكن رؤيتها بالعين المجردة.',
    answer: false,
    explanation: 'خطأ — «وأغلب الخلايا حقيقية النوى صغيرة، وتحتاج الى استخدام مجهر لرؤيتها».'
  }},
  { id: 'tf6', type: 'custom.trueFalse', props: {
    question: 'الخلايا حقيقية النوى أصغر حجماً من الخلايا بدائية النوى.',
    answer: false,
    explanation: 'خطأ — «إلا أنها من دون شك أكبر حجماً من الخلايا بدائية النوى».'
  }},
  { id: 'tf7', type: 'custom.trueFalse', props: {
    question: 'تحتاج الخلية الى مساحة سطحية (الغشاء البلازمي) للقيام بعملية تبادل المواد مع محيطها.',
    answer: true,
    explanation: 'صحيح — «وعموماً تحتاج الخلية الى مساحة سطحية (الغشاء البلازمي) لتستطيع من خلالها القيام بعملية تبادل المواد مع محيطها بشكل ملائم».'
  }},

  // ── أسئلة اختيار من متعدد — كل خيار من الكتاب ─────────────
  { id: 'q1', type: 'custom.quiz', props: {
    question: 'في أي الممالك (العوالم) توجد الخلايا حقيقية النواة؟',
    options: [
      'البكتيريا والطحالب الخضر المزرقة فقط',
      'الطليعيات والفطريات والنباتات والحيوانات',
      'البدائيات فقط',
      'الفيروسات والبكتيريا'
    ],
    answerIndex: 1,
    explanation: 'نص الكتاب: «وتوجد في ممالك (عوالم) الطليعيات (Protista) والفطريات (Fungi) والنباتات (Plantae) والحيوانات (Animalia)».'
  }},
  { id: 'q2', type: 'custom.quiz', props: {
    question: 'أي من الأشكال التالية ورد في الكتاب كشكل ثابت للخلايا حقيقية النوى؟',
    options: ['النجمية', 'الحلزونية', 'القرنية', 'الرأسية'],
    answerIndex: 0,
    explanation: 'نص الكتاب: «فلبعضها أشكال ثابتة منها الكروية والهرمية والأنبوبية والمكعبة والعمودية والبيضوية والمسطحة والنجمية والغزلية».'
  }},
  { id: 'q3', type: 'custom.quiz', props: {
    question: 'ما المثال الذي ذكره الكتاب على خلية حقيقية النواة ذات شكل غير ثابت؟',
    options: ['البكتيريا', 'الأميبا', 'الطحالب الخضر المزرقة', 'الفطريات'],
    answerIndex: 1,
    explanation: 'نص الكتاب: «وللبعض الآخر شكل غير ثابت حيث يتغير من حين لآخر كالأميبا مثلا».'
  }},
  { id: 'q4', type: 'custom.quiz', props: {
    question: 'لماذا تحتاج الخلية الى مساحة سطحية (الغشاء البلازمي)؟',
    options: [
      'لتخزين الغذاء',
      'للقيام بعملية تبادل المواد مع محيطها',
      'للانقسام',
      'لصنع البروتينات فقط'
    ],
    answerIndex: 1,
    explanation: 'نص الكتاب: «تحتاج الخلية الى مساحة سطحية (الغشاء البلازمي) لتستطيع من خلالها القيام بعملية تبادل المواد مع محيطها بشكل ملائم».'
  }},
  { id: 'q5', type: 'custom.quiz', props: {
    question: 'كيف يمكن رؤية أغلب الخلايا حقيقية النوى؟',
    options: ['بالعين المجردة', 'باستخدام مجهر', 'باستخدام تلسكوب', 'بدون أي أداة'],
    answerIndex: 1,
    explanation: 'نص الكتاب: «وأغلب الخلايا حقيقية النوى صغيرة، وتحتاج الى استخدام مجهر لرؤيتها».'
  }},
  { id: 'q6', type: 'custom.quiz', props: {
    question: 'أيُّ العبارات التالية صحيحة كما وردت في الكتاب؟',
    options: [
      'الخلايا حقيقية النوى أصغر من بدائية النوى',
      'الخلايا حقيقية النوى أكبر حجماً من بدائية النوى',
      'الخلايا حقيقية النوى مساوية لبدائية النوى في الحجم',
      'لا يمكن مقارنتهما في الحجم'
    ],
    answerIndex: 1,
    explanation: 'نص الكتاب: «إلا أنها من دون شك أكبر حجماً من الخلايا بدائية النوى».'
  }},

  // ── نشاط كتابي ───────────────────────────────────────────
  { id: 'w', type: 'custom.writing', props: {
    prompt: 'اذكر ممالك (عوالم) الكائنات التي تحتوي خلاياها على نواة حقيقية، ثم اذكر مثالاً واحداً على خلية ذات شكل غير ثابت.',
    hint: 'الممالك الأربع: ... / مثال على خلية غير ثابتة الشكل: ...',
    sample: 'الممالك هي: الطليعيات والفطريات والنباتات والحيوانات. ومثال على خلية ذات شكل غير ثابت هي الأميبا.',
    minLength: 40, maxLength: 400, rows: 4
  }},
  { id: 'div', type: 'divider' }
];

// ═══════════════════════════════════════════════════════════════
//  HTML — full-width, dense
// ═══════════════════════════════════════════════════════════════
const html = `<div class="bio-eukaryote">

  <!-- ═══════════ HERO — full bleed ═══════════ -->
  <header class="hero">
    <div class="hero-pattern"></div>

    <div class="hero-left">
      <div class="chapter-badge">
        <span class="badge-dot"></span>
        الفصل الأول · الدرس 6
      </div>
      <h1 class="hero-title">
        <span class="word w1">الخلية</span>
        <span class="word w2">حقيقية النواة</span>
      </h1>
      <p class="hero-sub">خلية بنواة حقيقية، لها أشكال ثابتة وأخرى متغيرة، توجد في أربع ممالك من عوالم الحياة</p>
      <div class="hero-meta">
        <span class="meta-chip"><span class="chip-ico">⏱</span>30 دقيقة</span>
        <span class="meta-chip"><span class="chip-ico">📖</span>ص 12 – 13</span>
        <span class="meta-chip"><span class="chip-ico">🧬</span>السادس العلمي</span>
      </div>
    </div>

    <div class="hero-right">
      <div class="hero-cell">
        <div class="hc-outer"></div>
        <div class="hc-cyto"></div>
        <div class="hc-nucleus">
          <div class="hc-nucleolus"></div>
          <div class="hc-chromatin ch1"></div>
          <div class="hc-chromatin ch2"></div>
          <div class="hc-chromatin ch3"></div>
        </div>
        <div class="hc-organelle om1"></div>
        <div class="hc-organelle om2"></div>
        <div class="hc-organelle om3"></div>
        <div class="hc-organelle og1"></div>
        <div class="hc-organelle oe1"></div>
        <div class="hc-ribo hr1"></div>
        <div class="hc-ribo hr2"></div>
        <div class="hc-ribo hr3"></div>
        <div class="hc-ribo hr4"></div>
        <div class="hc-orbit o1"></div>
        <div class="hc-orbit o2"></div>
        <div class="hc-orbit o3"></div>
      </div>
    </div>

    <div class="hero-glow g1"></div>
    <div class="hero-glow g2"></div>
    <div class="hero-glow g3"></div>
  </header>

  <!-- ═══════════ OBJECTIVES ═══════════ -->
  <section class="band band-objectives">
    <div class="band-inner">
      <h2 class="band-title"><span class="bi-ico">🎯</span> أهداف الدرس</h2>
      <div class="obj-grid">
        <div class="obj-card">
          <div class="obj-num">١</div>
          <div class="obj-shape">
            <div class="os-kernel"></div>
            <div class="os-ring r1"></div>
            <div class="os-ring r2"></div>
          </div>
          <p class="obj-text">يعرف الخلية حقيقية النواة بأنها الخلية التي تمتلك نواة حقيقية.</p>
        </div>
        <div class="obj-card">
          <div class="obj-num">٢</div>
          <div class="obj-shape shape-4k">
            <div class="k-icon k1"></div>
            <div class="k-icon k2"></div>
            <div class="k-icon k3"></div>
            <div class="k-icon k4"></div>
          </div>
          <p class="obj-text">يذكر ممالك الكائنات التي تحتوي على خلايا حقيقية النواة.</p>
        </div>
        <div class="obj-card">
          <div class="obj-num">٣</div>
          <div class="obj-shape shape-shapes">
            <div class="ss-shape s1"></div>
            <div class="ss-shape s2"></div>
            <div class="ss-shape s3"></div>
            <div class="ss-shape s4"></div>
          </div>
          <p class="obj-text">يميّز بين الأشكال الثابتة وغير الثابتة للخلايا حقيقية النوى.</p>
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
        <span class="bm-quote close">❞</span>
      </div>
    </div>
  </section>

  <!-- ═══════════ 4 KINGDOMS ═══════════ -->
  <section class="band band-kingdoms">
    <div class="band-inner">
      <h2 class="band-title"><span class="bi-ico">👑</span> الممالك الأربع التي توجد فيها الخلايا حقيقية النواة</h2>
      <p class="band-desc">أربع عوالم من عوالم الحياة خلاياها تحتوي على نواة حقيقية محاطة بغلاف نووي.</p>

      <div class="kingdoms">

        <!-- Protista -->
        <div class="kingdom k-protista">
          <div class="k-visual">
            <div class="amoeba-shape">
              <div class="amoeba-core"></div>
              <div class="amoeba-vac v1"></div>
              <div class="amoeba-vac v2"></div>
              <div class="amoeba-pseudo p1"></div>
              <div class="amoeba-pseudo p2"></div>
              <div class="amoeba-pseudo p3"></div>
              <div class="amoeba-pseudo p4"></div>
            </div>
          </div>
          <div class="k-info">
            <h3>الطليعيات</h3>
            <p class="k-latin">Protista</p>
            <div class="k-badge">كائنات وحيدة الخلية</div>
          </div>
        </div>

        <!-- Fungi -->
        <div class="kingdom k-fungi">
          <div class="k-visual">
            <div class="fungus-shape">
              <div class="fungus-cap"></div>
              <div class="fungus-cap-spot sp1"></div>
              <div class="fungus-cap-spot sp2"></div>
              <div class="fungus-cap-spot sp3"></div>
              <div class="fungus-stem"></div>
              <div class="fungus-hyphae hy1"></div>
              <div class="fungus-hyphae hy2"></div>
              <div class="fungus-spore sp-a"></div>
              <div class="fungus-spore sp-b"></div>
            </div>
          </div>
          <div class="k-info">
            <h3>الفطريات</h3>
            <p class="k-latin">Fungi</p>
            <div class="k-badge">التغذية بالامتصاص</div>
          </div>
        </div>

        <!-- Plantae -->
        <div class="kingdom k-plantae">
          <div class="k-visual">
            <div class="plant-shape">
              <div class="plant-leaf lb1"></div>
              <div class="plant-leaf lb2"></div>
              <div class="plant-leaf lb3"></div>
              <div class="plant-stem-main"></div>
              <div class="plant-flower"></div>
              <div class="plant-chloro c1"></div>
              <div class="plant-chloro c2"></div>
            </div>
          </div>
          <div class="k-info">
            <h3>النباتات</h3>
            <p class="k-latin">Plantae</p>
            <div class="k-badge">البناء الضوئي</div>
          </div>
        </div>

        <!-- Animalia -->
        <div class="kingdom k-animalia">
          <div class="k-visual">
            <div class="animal-shape">
              <div class="animal-body"></div>
              <div class="animal-head">
                <div class="animal-eye e1"></div>
                <div class="animal-eye e2"></div>
              </div>
              <div class="animal-ear e1"></div>
              <div class="animal-ear e2"></div>
              <div class="animal-leg l1"></div>
              <div class="animal-leg l2"></div>
              <div class="animal-leg l3"></div>
              <div class="animal-leg l4"></div>
              <div class="animal-tail"></div>
            </div>
          </div>
          <div class="k-info">
            <h3>الحيوانات</h3>
            <p class="k-latin">Animalia</p>
            <div class="k-badge">متعددة الخلايا</div>
          </div>
        </div>

      </div>
    </div>
  </section>

  <!-- ═══════════ BOOK QUOTE 2 ═══════════ -->
  <section class="band band-book">
    <div class="band-inner">
      <div class="book-mark">
        <span class="bm-quote">❝</span>
        <div data-block="book2"></div>
      </div>
    </div>
  </section>

  <!-- ═══════════ 9 FIXED SHAPES GALLERY ═══════════ -->
  <section class="band band-shapes-gallery">
    <div class="band-inner">
      <h2 class="band-title"><span class="bi-ico">🔷</span> الأشكال الثابتة للخلايا حقيقية النوى</h2>
      <p class="band-desc">تسعة أشكال وردت في الكتاب — كل شكل يميّز نوعاً معيناً من الخلايا بحسب وظيفتها.</p>

      <div class="shape-gallery">

        <div class="sg-item">
          <div class="sg-visual">
            <div class="sg-shape cell-round">
              <div class="sg-nucleus"></div>
              <div class="sg-shine"></div>
            </div>
          </div>
          <div class="sg-label">كروية</div>
        </div>

        <div class="sg-item">
          <div class="sg-visual">
            <div class="sg-shape cell-cone">
              <div class="sg-nucleus"></div>
            </div>
          </div>
          <div class="sg-label">هرمية</div>
        </div>

        <div class="sg-item">
          <div class="sg-visual">
            <div class="sg-shape cell-tubular">
              <div class="sg-nucleus top"></div>
            </div>
          </div>
          <div class="sg-label">أنبوبية</div>
        </div>

        <div class="sg-item">
          <div class="sg-visual">
            <div class="sg-shape cell-cubic">
              <div class="sg-nucleus"></div>
              <div class="sg-face front"></div>
              <div class="sg-face side"></div>
              <div class="sg-face top"></div>
            </div>
          </div>
          <div class="sg-label">مكعبة</div>
        </div>

        <div class="sg-item">
          <div class="sg-visual">
            <div class="sg-shape cell-columnar">
              <div class="sg-nucleus bottom"></div>
            </div>
          </div>
          <div class="sg-label">عمودية</div>
        </div>

        <div class="sg-item">
          <div class="sg-visual">
            <div class="sg-shape cell-oval">
              <div class="sg-nucleus"></div>
            </div>
          </div>
          <div class="sg-label">بيضوية</div>
        </div>

        <div class="sg-item">
          <div class="sg-visual">
            <div class="sg-shape cell-flat">
              <div class="sg-nucleus"></div>
            </div>
          </div>
          <div class="sg-label">مسطحة</div>
        </div>

        <div class="sg-item">
          <div class="sg-visual">
            <div class="sg-shape cell-starry">
              <div class="sg-nucleus"></div>
              <div class="ray r1"></div>
              <div class="ray r2"></div>
              <div class="ray r3"></div>
              <div class="ray r4"></div>
              <div class="ray r5"></div>
              <div class="ray r6"></div>
            </div>
          </div>
          <div class="sg-label">نجمية</div>
        </div>

        <div class="sg-item">
          <div class="sg-visual">
            <div class="sg-shape cell-fusiform">
              <div class="sg-nucleus"></div>
              <div class="fusiform-line l1"></div>
              <div class="fusiform-line l2"></div>
            </div>
          </div>
          <div class="sg-label">غزلية</div>
        </div>

      </div>
    </div>
  </section>

  <!-- ═══════════ BOOK QUOTE 3 ═══════════ -->
  <section class="band band-book">
    <div class="band-inner">
      <div class="book-mark">
        <span class="bm-quote">❝</span>
        <div data-block="book3"></div>
      </div>
    </div>
  </section>

  <!-- ═══════════ AMOEBA — SHAPE CHANGE ═══════════ -->
  <section class="band band-amoeba">
    <div class="band-inner">
      <h2 class="band-title"><span class="bi-ico">🦠</span> مثال على الشكل غير الثابت: الأميبا</h2>
      <p class="band-desc">تتغير الأميبا في الشكل من حين لآخر بإرسال أقدام كاذبة (أرجل مؤقتة) تستعملها في الحركة والتغذية.</p>

      <div class="amoeba-showcase">
        <div class="amoeba-frame a1">
          <div class="af-label">اللحظة ١</div>
          <div class="af-body">
            <div class="af-core"></div>
            <div class="af-vac v1"></div>
            <div class="af-vac v2"></div>
            <div class="af-ps p1"></div>
            <div class="af-ps p2"></div>
          </div>
        </div>

        <div class="amoeba-arrow">←</div>

        <div class="amoeba-frame a2">
          <div class="af-label">اللحظة ٢</div>
          <div class="af-body">
            <div class="af-core"></div>
            <div class="af-vac v1"></div>
            <div class="af-vac v2"></div>
            <div class="af-ps p1"></div>
            <div class="af-ps p2"></div>
            <div class="af-ps p3"></div>
          </div>
        </div>

        <div class="amoeba-arrow">←</div>

        <div class="amoeba-frame a3">
          <div class="af-label">اللحظة ٣</div>
          <div class="af-body">
            <div class="af-core"></div>
            <div class="af-vac v1"></div>
            <div class="af-vac v2"></div>
            <div class="af-vac v3"></div>
            <div class="af-ps p1"></div>
            <div class="af-ps p2"></div>
            <div class="af-ps p3"></div>
            <div class="af-ps p4"></div>
          </div>
        </div>
      </div>

      <div class="amoeba-note">
        <span class="an-ico">💡</span>
        <p>الخلية تغيّر شكلها لأن الشكل يلائم الوظيفة — كما ورد في الكتاب.</p>
      </div>
    </div>
  </section>

  <!-- ═══════════ SIZE COMPARISON ═══════════ -->
  <section class="band band-size">
    <div class="band-inner">
      <h2 class="band-title"><span class="bi-ico">📏</span> مقارنة الحجم: حقيقية النواة مقابل بدائية النواة</h2>

      <div class="size-compare">
        <div class="size-item small">
          <div class="sz-visual">
            <div class="sz-shape prok-cell">
              <div class="sz-nucleoid"></div>
              <div class="sz-ribo sr1"></div>
              <div class="sz-ribo sr2"></div>
              <div class="sz-flag"></div>
            </div>
          </div>
          <h3>بدائية النواة</h3>
          <div class="sz-bar small-bar"></div>
          <p class="sz-text">أصغر حجماً</p>
        </div>

        <div class="size-vs">
          <span class="vs-arrow">←</span>
          <span class="vs-word">أكبر</span>
        </div>

        <div class="size-item big">
          <div class="sz-visual">
            <div class="sz-shape euk-cell">
              <div class="sz-nucleus"></div>
              <div class="sz-nucleolus"></div>
              <div class="sz-organelle om1"></div>
              <div class="sz-organelle om2"></div>
              <div class="sz-organelle og"></div>
              <div class="sz-organelle oe"></div>
              <div class="sz-ribo er1"></div>
              <div class="sz-ribo er2"></div>
            </div>
          </div>
          <h3>حقيقية النواة</h3>
          <div class="sz-bar big-bar"></div>
          <p class="sz-text">أكبر حجماً</p>
        </div>
      </div>
    </div>
  </section>

  <!-- ═══════════ BOOK QUOTE 4 ═══════════ -->
  <section class="band band-book">
    <div class="band-inner">
      <div class="book-mark">
        <span class="bm-quote">❝</span>
        <div data-block="book4"></div>
      </div>
    </div>
  </section>

  <!-- ═══════════ SURFACE AREA / MEMBRANE EXCHANGE ═══════════ -->
  <section class="band band-surface">
    <div class="band-inner">
      <h2 class="band-title"><span class="bi-ico">🔄</span> تبادل المواد عبر الغشاء البلازمي</h2>
      <p class="band-desc">تحتاج الخلية الى مساحة سطحية لتقوم بتبادل المواد مع محيطها.</p>

      <div class="surface-visual">
        <div class="surface-cell">
          <div class="sc-membrane">
            <div class="molecule mo1"></div>
            <div class="molecule mo2"></div>
            <div class="molecule mo3"></div>
            <div class="molecule mo4"></div>
            <div class="molecule mo5"></div>
            <div class="molecule mo6"></div>
            <div class="molecule out ou1"></div>
            <div class="molecule out ou2"></div>
            <div class="molecule out ou3"></div>
          </div>
          <div class="sc-inside">
            <div class="sc-nucleus"></div>
            <div class="inside-dot id1"></div>
            <div class="inside-dot id2"></div>
          </div>
        </div>

        <div class="surface-labels">
          <div class="sl-item">
            <span class="sl-ico in">◄</span>
            <span>دخول المواد الغذائية</span>
          </div>
          <div class="sl-item">
            <span class="sl-ico out">►</span>
            <span>خروج الفضلات</span>
          </div>
          <div class="sl-item">
            <span class="sl-ico membrane">▣</span>
            <span>الغشاء البلازمي</span>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- ═══════════ BOOK QUOTE 5 ═══════════ -->
  <section class="band band-book">
    <div class="band-inner">
      <div class="book-mark">
        <span class="bm-quote">❝</span>
        <div data-block="book5"></div>
        <span class="bm-quote close">❞</span>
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
    <div class="closing-cells">
      <div class="cc-shape cs1"></div>
      <div class="cc-shape cs2"></div>
      <div class="cc-shape cs3"></div>
      <div class="cc-shape cs4"></div>
      <div class="cc-shape cs5"></div>
    </div>
    <div class="closing-content">
      <div class="closing-icon">🧬</div>
      <div class="closing-text">أحسنت! أتممت درس الخلية حقيقية النواة</div>
      <div class="closing-sub">الدرس التالي: السايتوبلازم</div>
    </div>
  </footer>

</div>`;

// ═══════════════════════════════════════════════════════════════
//  CSS — full-width, dense, animated
// ═══════════════════════════════════════════════════════════════
const css = `.lesson-custom-scope .bio-eukaryote{--em:#059669;--em-d:#047857;--gold:#d4af37;--violet:#8b5cf6;--sky:#0ea5e9;--rose:#ec4899;--amber:#f59e0b;--indigo:#4f46e5;--ink:#0f172a;width:100%;max-width:100%;margin:0;padding:0 0 3rem;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;color:var(--ink);line-height:1.75;direction:rtl}

/* ═══════════ HERO ═══════════ */
.lesson-custom-scope .bio-eukaryote .hero{position:relative;overflow:hidden;display:grid;grid-template-columns:1.2fr 1fr;align-items:center;gap:2rem;padding:3rem 2rem;background:linear-gradient(135deg,#0f172a 0%,#4f46e5 35%,#7c3aed 60%,#047857 100%);color:#fff;box-shadow:0 20px 60px rgba(15,23,42,.4);margin-bottom:2rem;min-height:360px}
.lesson-custom-scope .bio-eukaryote .hero-pattern{position:absolute;inset:0;background-image:radial-gradient(circle,rgba(255,255,255,.08) 1px,transparent 1px);background-size:30px 30px;pointer-events:none;opacity:.6}

.lesson-custom-scope .bio-eukaryote .hero-glow{position:absolute;border-radius:50%;filter:blur(60px);pointer-events:none;opacity:.5}
.lesson-custom-scope .bio-eukaryote .hero-glow.g1{width:300px;height:300px;top:-100px;left:-80px;background:radial-gradient(circle,#a78bfa,transparent 70%);animation:glowDrift 12s ease-in-out infinite}
.lesson-custom-scope .bio-eukaryote .hero-glow.g2{width:250px;height:250px;bottom:-80px;right:10%;background:radial-gradient(circle,#5eead4,transparent 70%);animation:glowDrift 15s ease-in-out infinite reverse}
.lesson-custom-scope .bio-eukaryote .hero-glow.g3{width:200px;height:200px;top:30%;left:40%;background:radial-gradient(circle,#fcd34d,transparent 70%);animation:glowDrift 10s ease-in-out infinite .5s}
@keyframes glowDrift{0%,100%{transform:translate(0,0)}50%{transform:translate(30px,-20px)}}

.lesson-custom-scope .bio-eukaryote .hero-left{position:relative;z-index:2;text-align:right}
.lesson-custom-scope .bio-eukaryote .chapter-badge{display:inline-flex;align-items:center;gap:.4rem;padding:.4rem 1.1rem;background:linear-gradient(135deg,var(--gold),var(--amber));color:#451a03;border-radius:999px;font-size:.8rem;font-weight:700;letter-spacing:.03em;margin-bottom:1rem;box-shadow:0 6px 18px rgba(212,175,55,.5)}
.lesson-custom-scope .bio-eukaryote .badge-dot{width:8px;height:8px;border-radius:50%;background:#fff;box-shadow:0 0 10px #fff;animation:badgeBlink 1.5s ease-in-out infinite}
@keyframes badgeBlink{0%,100%{opacity:1}50%{opacity:.35}}

.lesson-custom-scope .bio-eukaryote .hero-title{font-family:"Amiri Quran","Traditional Arabic",serif;font-size:3.2rem;font-weight:800;margin:0 0 .75rem;line-height:1.2;display:flex;flex-wrap:wrap;gap:.65rem;justify-content:flex-end}
.lesson-custom-scope .bio-eukaryote .hero-title .word{background:linear-gradient(135deg,#fef3c7,#5eead4,#c4b5fd,#fef3c7);background-size:300% auto;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:shimmer 6s linear infinite}
.lesson-custom-scope .bio-eukaryote .hero-title .word.w2{animation-delay:1.5s}
@keyframes shimmer{to{background-position:300% center}}

.lesson-custom-scope .bio-eukaryote .hero-sub{font-size:1.05rem;color:rgba(255,255,255,.9);margin:0 0 1.25rem;max-width:40rem}
.lesson-custom-scope .bio-eukaryote .hero-meta{display:flex;flex-wrap:wrap;gap:.5rem;justify-content:flex-end}
.lesson-custom-scope .bio-eukaryote .meta-chip{display:inline-flex;align-items:center;gap:.4rem;padding:.4rem .9rem;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.25);border-radius:999px;font-size:.82rem;color:#fff;backdrop-filter:blur(8px)}
.lesson-custom-scope .bio-eukaryote .chip-ico{font-size:.95rem}

.lesson-custom-scope .bio-eukaryote .hero-right{position:relative;z-index:2;display:flex;justify-content:center;align-items:center;min-height:280px}
.lesson-custom-scope .bio-eukaryote .hero-cell{position:relative;width:240px;height:240px;animation:heroCellFloat 6s ease-in-out infinite}
@keyframes heroCellFloat{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-10px) rotate(2deg)}}

.lesson-custom-scope .bio-eukaryote .hc-outer{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 35% 30%,rgba(167,243,208,.4),rgba(52,211,153,.3) 60%,rgba(5,150,105,.4));border:3px solid rgba(255,255,255,.6);box-shadow:0 0 60px rgba(94,234,212,.6),inset 0 0 40px rgba(5,150,105,.3)}
.lesson-custom-scope .bio-eukaryote .hc-cyto{position:absolute;inset:14px;border-radius:50%;background:radial-gradient(circle at 40% 35%,rgba(224,242,254,.4),rgba(191,219,254,.2));animation:cytoPulse 5s ease-in-out infinite}
@keyframes cytoPulse{0%,100%{opacity:.7}50%{opacity:1}}

.lesson-custom-scope .bio-eukaryote .hc-nucleus{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:80px;height:80px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fef3c7,#f59e0b 60%,#b45309);box-shadow:0 0 40px rgba(245,158,11,.9),inset -6px -6px 18px rgba(146,64,14,.5);animation:nucPulse 3s ease-in-out infinite}
@keyframes nucPulse{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-50%) scale(1.06)}}
.lesson-custom-scope .bio-eukaryote .hc-nucleolus{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:24px;height:24px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#7c2d12,#451a03);box-shadow:0 0 12px rgba(69,26,3,.9)}
.lesson-custom-scope .bio-eukaryote .hc-chromatin{position:absolute;width:10px;height:3px;border-radius:2px;background:#7c2d12;opacity:.8}
.lesson-custom-scope .bio-eukaryote .hc-chromatin.ch1{top:30%;left:25%;transform:rotate(30deg);animation:chromMove 4s ease-in-out infinite}
.lesson-custom-scope .bio-eukaryote .hc-chromatin.ch2{top:65%;right:20%;transform:rotate(-40deg);animation:chromMove 4s ease-in-out infinite .7s}
.lesson-custom-scope .bio-eukaryote .hc-chromatin.ch3{bottom:20%;left:40%;transform:rotate(70deg);animation:chromMove 4s ease-in-out infinite 1.4s}
@keyframes chromMove{0%,100%{transform:rotate(0) translate(0,0)}50%{transform:rotate(180deg) translate(2px,-2px)}}

.lesson-custom-scope .bio-eukaryote .hc-organelle{position:absolute}
.lesson-custom-scope .bio-eukaryote .hc-organelle.om1{width:32px;height:14px;border-radius:7px;background:linear-gradient(135deg,#0ea5e9,#0369a1);box-shadow:0 3px 10px rgba(3,105,161,.6);top:16%;right:16%;animation:mitoFloat 3s ease-in-out infinite}
.lesson-custom-scope .bio-eukaryote .hc-organelle.om2{width:26px;height:12px;border-radius:6px;background:linear-gradient(135deg,#0ea5e9,#0369a1);box-shadow:0 3px 10px rgba(3,105,161,.6);bottom:20%;left:14%;animation:mitoFloat 3s ease-in-out infinite .5s}
.lesson-custom-scope .bio-eukaryote .hc-organelle.om3{width:24px;height:11px;border-radius:5px;background:linear-gradient(135deg,#0ea5e9,#0369a1);box-shadow:0 3px 10px rgba(3,105,161,.6);top:70%;right:24%;animation:mitoFloat 3s ease-in-out infinite 1s}
@keyframes mitoFloat{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}
.lesson-custom-scope .bio-eukaryote .hc-organelle.og1{width:26px;height:7px;border-radius:3px;background:linear-gradient(90deg,#c4b5fd,#8b5cf6);box-shadow:0 3px 10px rgba(109,40,217,.5);top:24%;left:18%}
.lesson-custom-scope .bio-eukaryote .hc-organelle.oe1{width:22px;height:22px;border-radius:6px;border:2px solid rgba(255,255,255,.7);background:repeating-linear-gradient(0deg,rgba(255,255,255,.5) 0 3px,transparent 3px 6px);bottom:16%;right:20%}

.lesson-custom-scope .bio-eukaryote .hc-ribo{position:absolute;width:6px;height:6px;border-radius:50%;background:radial-gradient(circle,#fcd34d,#d97706);box-shadow:0 0 8px rgba(245,158,11,.9);animation:riboFloat 3s ease-in-out infinite}
.lesson-custom-scope .bio-eukaryote .hc-ribo.hr1{top:12%;left:36%}
.lesson-custom-scope .bio-eukaryote .hc-ribo.hr2{bottom:12%;right:36%;animation-delay:.4s}
.lesson-custom-scope .bio-eukaryote .hc-ribo.hr3{top:40%;left:8%;animation-delay:.8s}
.lesson-custom-scope .bio-eukaryote .hc-ribo.hr4{bottom:40%;right:8%;animation-delay:1.2s}
@keyframes riboFloat{0%,100%{transform:translate(0,0)}50%{transform:translate(3px,-3px)}}

.lesson-custom-scope .bio-eukaryote .hc-orbit{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);border-radius:50%;border:1.5px solid rgba(255,255,255,.2);pointer-events:none}
.lesson-custom-scope .bio-eukaryote .hc-orbit.o1{width:280px;height:280px;border-style:dashed;animation:orbSpin 20s linear infinite}
.lesson-custom-scope .bio-eukaryote .hc-orbit.o2{width:320px;height:320px;border-color:rgba(252,211,77,.25);animation:orbSpin 30s linear infinite reverse}
.lesson-custom-scope .bio-eukaryote .hc-orbit.o3{width:360px;height:360px;border-color:rgba(167,243,208,.2);border-style:dotted;animation:orbSpin 40s linear infinite}
@keyframes orbSpin{from{transform:translate(-50%,-50%) rotate(0)}to{transform:translate(-50%,-50%) rotate(360deg)}}

/* ═══════════ BANDS ═══════════ */
.lesson-custom-scope .bio-eukaryote .band{padding:2rem 2rem;margin:1.75rem 0;border-radius:1.25rem}
.lesson-custom-scope .bio-eukaryote .band-inner{width:100%;max-width:96rem;margin:0 auto}
.lesson-custom-scope .bio-eukaryote .band-title{font-size:1.4rem;color:var(--em-d);margin:0 0 1rem;display:flex;align-items:center;gap:.6rem;font-weight:800}
.lesson-custom-scope .bio-eukaryote .bi-ico{font-size:1.5rem}
.lesson-custom-scope .bio-eukaryote .band-desc{font-size:1rem;color:#475569;margin:0 0 1.25rem;max-width:70rem}

/* ═══════════ OBJECTIVES ═══════════ */
.lesson-custom-scope .bio-eukaryote .band-objectives{background:linear-gradient(135deg,#f0fdf4 0%,#ecfdf5 100%);border:1px solid rgba(5,150,105,.15)}
.lesson-custom-scope .bio-eukaryote .obj-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1rem}
.lesson-custom-scope .bio-eukaryote .obj-card{position:relative;background:#fff;border-radius:1rem;padding:1.25rem 1rem;text-align:center;border:2px solid rgba(5,150,105,.2);transition:transform .25s,box-shadow .25s}
.lesson-custom-scope .bio-eukaryote .obj-card:hover{transform:translateY(-6px);box-shadow:0 14px 32px rgba(5,150,105,.18)}
.lesson-custom-scope .bio-eukaryote .obj-num{position:absolute;top:-12px;right:-12px;width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,var(--em),var(--em-d));color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1rem;font-family:"Amiri Quran",serif;box-shadow:0 6px 16px rgba(5,150,105,.4);z-index:2}
.lesson-custom-scope .bio-eukaryote .obj-shape{height:70px;display:flex;justify-content:center;align-items:center;margin-bottom:.75rem;position:relative}

.lesson-custom-scope .bio-eukaryote .os-kernel{position:relative;width:38px;height:38px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fcd34d,#b45309);box-shadow:0 0 20px rgba(212,175,55,.8);animation:nucPulse 2.5s ease-in-out infinite}
.lesson-custom-scope .bio-eukaryote .os-ring{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);border-radius:50%;border:2px solid rgba(139,92,246,.5);animation:ringExpand 2s ease-out infinite}
.lesson-custom-scope .bio-eukaryote .os-ring.r1{width:50px;height:50px}
.lesson-custom-scope .bio-eukaryote .os-ring.r2{width:50px;height:50px;animation-delay:1s}
@keyframes ringExpand{0%{transform:translate(-50%,-50%) scale(.7);opacity:1}100%{transform:translate(-50%,-50%) scale(1.6);opacity:0}}

.lesson-custom-scope .bio-eukaryote .shape-4k{display:flex;gap:.5rem;justify-content:center}
.lesson-custom-scope .bio-eukaryote .k-icon{width:22px;height:22px;border-radius:50%;box-shadow:0 4px 10px rgba(15,23,42,.2)}
.lesson-custom-scope .bio-eukaryote .k-icon.k1{background:radial-gradient(circle at 35% 30%,#fcd34d,#d97706)}
.lesson-custom-scope .bio-eukaryote .k-icon.k2{background:radial-gradient(circle at 35% 30%,#c4b5fd,#6d28d9)}
.lesson-custom-scope .bio-eukaryote .k-icon.k3{background:radial-gradient(circle at 35% 30%,#a7f3d0,#059669)}
.lesson-custom-scope .bio-eukaryote .k-icon.k4{background:radial-gradient(circle at 35% 30%,#f9a8d4,#be185d)}

.lesson-custom-scope .bio-eukaryote .shape-shapes{display:flex;gap:.4rem;justify-content:center;align-items:center}
.lesson-custom-scope .bio-eukaryote .ss-shape{background:linear-gradient(135deg,#5eead4,#0d9488);box-shadow:0 4px 10px rgba(13,148,136,.4)}
.lesson-custom-scope .bio-eukaryote .ss-shape.s1{width:18px;height:18px;border-radius:50%}
.lesson-custom-scope .bio-eukaryote .ss-shape.s2{width:16px;height:22px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%}
.lesson-custom-scope .bio-eukaryote .ss-shape.s3{width:20px;height:20px;border-radius:6px}
.lesson-custom-scope .bio-eukaryote .ss-shape.s4{width:22px;height:16px;border-radius:50%}
.lesson-custom-scope .bio-eukaryote .obj-text{font-size:.92rem;color:#334155;margin:0;line-height:1.7}

/* ═══════════ BOOK BAND ═══════════ */
.lesson-custom-scope .bio-eukaryote .band-book{background:linear-gradient(135deg,#fef3c7 0%,#fde68a 100%);border:1px solid rgba(212,175,55,.4)}
.lesson-custom-scope .bio-eukaryote .book-mark{position:relative;padding:1rem 3rem}
.lesson-custom-scope .bio-eukaryote .bm-quote{position:absolute;top:-.5rem;right:.5rem;font-size:3.5rem;color:rgba(212,175,55,.7);font-family:serif;line-height:1}
.lesson-custom-scope .bio-eukaryote .bm-quote.close{top:auto;bottom:-1.5rem;right:auto;left:.5rem}

/* ═══════════ KINGDOMS BAND ═══════════ */
.lesson-custom-scope .bio-eukaryote .band-kingdoms{background:linear-gradient(135deg,#eff6ff 0%,#e0e7ff 50%,#ecfdf5 100%);border:1px solid rgba(79,70,229,.2)}
.lesson-custom-scope .bio-eukaryote .kingdoms{display:grid;grid-template-columns:repeat(4,1fr);gap:1rem;margin-top:1rem}

.lesson-custom-scope .bio-eukaryote .kingdom{position:relative;background:#fff;border-radius:1.25rem;padding:1rem;border:2px solid;transition:transform .3s,box-shadow .3s;text-align:center;overflow:hidden}
.lesson-custom-scope .bio-eukaryote .kingdom:hover{transform:translateY(-8px);box-shadow:0 18px 40px rgba(15,23,42,.15)}
.lesson-custom-scope .bio-eukaryote .k-protista{border-color:rgba(212,175,55,.5)}
.lesson-custom-scope .bio-eukaryote .k-fungi{border-color:rgba(139,92,246,.5)}
.lesson-custom-scope .bio-eukaryote .k-plantae{border-color:rgba(5,150,105,.5)}
.lesson-custom-scope .bio-eukaryote .k-animalia{border-color:rgba(236,72,153,.5)}

.lesson-custom-scope .bio-eukaryote .k-visual{height:140px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#f8fafc,#f1f5f9);border-radius:.85rem;margin-bottom:.85rem;position:relative;overflow:hidden}
.lesson-custom-scope .bio-eukaryote .k-visual::before{content:'';position:absolute;inset:0;background-image:radial-gradient(circle,rgba(148,163,184,.15) 1px,transparent 1px);background-size:14px 14px;pointer-events:none}

/* Amoeba */
.lesson-custom-scope .bio-eukaryote .amoeba-shape{position:relative;width:90px;height:90px;animation:amoebaMorph 8s ease-in-out infinite}
@keyframes amoebaMorph{0%,100%{border-radius:60% 40% 45% 55%}25%{border-radius:50% 50% 35% 65%}50%{border-radius:55% 45% 55% 45%}75%{border-radius:45% 55% 50% 50%}}
.lesson-custom-scope .bio-eukaryote .amoeba-shape::before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 35% 30%,#fcd34d,#f59e0b 60%,#b45309);border-radius:inherit;box-shadow:0 6px 20px rgba(180,83,9,.4),inset -4px -4px 12px rgba(120,53,15,.3)}
.lesson-custom-scope .bio-eukaryote .amoeba-core{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#c4b5fd,#6d28d9);box-shadow:0 0 12px rgba(139,92,246,.7);animation:nucPulse 3s ease-in-out infinite}
.lesson-custom-scope .bio-eukaryote .amoeba-vac{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.9),rgba(191,219,254,.5));box-shadow:inset 0 0 6px rgba(14,165,233,.3)}
.lesson-custom-scope .bio-eukaryote .amoeba-vac.v1{width:14px;height:14px;top:22%;left:22%}
.lesson-custom-scope .bio-eukaryote .amoeba-vac.v2{width:12px;height:12px;bottom:20%;right:24%}
.lesson-custom-scope .bio-eukaryote .amoeba-pseudo{position:absolute;border-radius:50%;background:inherit;opacity:.9}
.lesson-custom-scope .bio-eukaryote .amoeba-pseudo.p1{width:20px;height:20px;top:-6px;left:50%;transform:translateX(-50%);background:radial-gradient(circle at 35% 30%,#fcd34d,#f59e0b);border-radius:50%;animation:pseudoPulse 3s ease-in-out infinite}
.lesson-custom-scope .bio-eukaryote .amoeba-pseudo.p2{width:18px;height:18px;top:50%;right:-6px;transform:translateY(-50%);background:radial-gradient(circle at 35% 30%,#fcd34d,#f59e0b);border-radius:50%;animation:pseudoPulse 3s ease-in-out infinite .5s}
.lesson-custom-scope .bio-eukaryote .amoeba-pseudo.p3{width:16px;height:16px;bottom:-4px;left:40%;background:radial-gradient(circle at 35% 30%,#fcd34d,#f59e0b);border-radius:50%;animation:pseudoPulse 3s ease-in-out infinite 1s}
.lesson-custom-scope .bio-eukaryote .amoeba-pseudo.p4{width:14px;height:14px;top:30%;left:-4px;background:radial-gradient(circle at 35% 30%,#fcd34d,#f59e0b);border-radius:50%;animation:pseudoPulse 3s ease-in-out infinite 1.5s}
@keyframes pseudoPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.2)}}

/* Fungus */
.lesson-custom-scope .bio-eukaryote .fungus-shape{position:relative;width:80px;height:90px;animation:fungusGrow 4s ease-in-out infinite}
@keyframes fungusGrow{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
.lesson-custom-scope .bio-eukaryote .fungus-cap{position:absolute;top:0;left:50%;transform:translateX(-50%);width:80px;height:40px;border-radius:50% 50% 20% 20%/100% 100% 20% 20%;background:radial-gradient(circle at 30% 30%,#f87171,#dc2626 70%,#991b1b);box-shadow:inset 0 -4px 12px rgba(127,29,29,.4),0 4px 12px rgba(220,38,38,.4)}
.lesson-custom-scope .bio-eukaryote .fungus-cap-spot{position:absolute;border-radius:50%;background:rgba(255,255,255,.85);box-shadow:0 0 6px rgba(255,255,255,.5)}
.lesson-custom-scope .bio-eukaryote .fungus-cap-spot.sp1{width:10px;height:10px;top:10px;left:22px}
.lesson-custom-scope .bio-eukaryote .fungus-cap-spot.sp2{width:8px;height:8px;top:18px;right:24px}
.lesson-custom-scope .bio-eukaryote .fungus-cap-spot.sp3{width:6px;height:6px;top:8px;right:44px}
.lesson-custom-scope .bio-eukaryote .fungus-stem{position:absolute;top:32px;left:50%;transform:translateX(-50%);width:20px;height:44px;background:linear-gradient(90deg,#fef3c7,#fcd34d,#fef3c7);border-radius:0 0 30% 30%;box-shadow:inset 0 0 8px rgba(212,175,55,.5)}
.lesson-custom-scope .bio-eukaryote .fungus-hyphae{position:absolute;bottom:0;width:40px;height:3px;background:linear-gradient(90deg,#c4b5fd,#6d28d9);border-radius:2px}
.lesson-custom-scope .bio-eukaryote .fungus-hyphae.hy1{left:10px;transform:rotate(-10deg);transform-origin:right center}
.lesson-custom-scope .bio-eukaryote .fungus-hyphae.hy2{right:10px;transform:rotate(10deg);transform-origin:left center}
.lesson-custom-scope .bio-eukaryote .fungus-spore{position:absolute;width:4px;height:4px;border-radius:50%;background:#fcd34d;box-shadow:0 0 6px #fcd34d;animation:sporeFloat 3s ease-in-out infinite}
.lesson-custom-scope .bio-eukaryote .fungus-spore.sp-a{top:20px;left:4px}
.lesson-custom-scope .bio-eukaryote .fungus-spore.sp-b{top:10px;right:6px;animation-delay:1s}
@keyframes sporeFloat{0%,100%{transform:translateY(0);opacity:.7}50%{transform:translateY(-8px);opacity:1}}

/* Plant */
.lesson-custom-scope .bio-eukaryote .plant-shape{position:relative;width:80px;height:90px}
.lesson-custom-scope .bio-eukaryote .plant-stem-main{position:absolute;bottom:0;left:50%;transform:translateX(-50%);width:4px;height:70px;background:linear-gradient(180deg,#4ade80,#15803d);border-radius:2px}
.lesson-custom-scope .bio-eukaryote .plant-leaf{position:absolute;width:26px;height:14px;background:linear-gradient(90deg,#4ade80,#15803d);box-shadow:0 3px 6px rgba(20,83,45,.3)}
.lesson-custom-scope .bio-eukaryote .plant-leaf.lb1{bottom:26px;left:10px;border-radius:50% 0 50% 0;transform:rotate(-30deg);animation:leafSway 3s ease-in-out infinite}
.lesson-custom-scope .bio-eukaryote .plant-leaf.lb2{bottom:42px;right:10px;border-radius:0 50% 0 50%;transform:rotate(30deg);animation:leafSway 3s ease-in-out infinite .5s}
.lesson-custom-scope .bio-eukaryote .plant-leaf.lb3{bottom:56px;left:14px;border-radius:50% 0 50% 0;transform:rotate(-25deg);animation:leafSway 3s ease-in-out infinite 1s}
@keyframes leafSway{0%,100%{transform:rotate(var(--r,-30deg))}50%{transform:rotate(calc(var(--r,-30deg) + 8deg))}}
.lesson-custom-scope .bio-eukaryote .plant-flower{position:absolute;top:6px;left:50%;transform:translateX(-50%);width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fef3c7,#f472b6);box-shadow:0 0 16px rgba(244,114,182,.7);animation:flowerBloom 3s ease-in-out infinite}
@keyframes flowerBloom{0%,100%{transform:translateX(-50%) scale(1)}50%{transform:translateX(-50%) scale(1.15)}}
.lesson-custom-scope .bio-eukaryote .plant-chloro{position:absolute;width:10px;height:6px;border-radius:50%;background:linear-gradient(90deg,#22c55e,#15803d);box-shadow:0 0 6px rgba(22,163,74,.6)}
.lesson-custom-scope .bio-eukaryote .plant-chloro.c1{bottom:14px;left:6px;transform:rotate(-40deg)}
.lesson-custom-scope .bio-eukaryote .plant-chloro.c2{bottom:14px;right:6px;transform:rotate(40deg)}

/* Animal */
.lesson-custom-scope .bio-eukaryote .animal-shape{position:relative;width:90px;height:80px}
.lesson-custom-scope .bio-eukaryote .animal-body{position:absolute;bottom:16px;left:14px;right:14px;height:32px;border-radius:50% 50% 40% 40%;background:linear-gradient(135deg,#f9a8d4,#be185d);box-shadow:inset 0 -4px 8px rgba(190,24,93,.4),0 6px 16px rgba(190,24,93,.4)}
.lesson-custom-scope .bio-eukaryote .animal-head{position:absolute;top:6px;left:50%;transform:translateX(-50%);width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#f9a8d4,#be185d);box-shadow:0 4px 10px rgba(190,24,93,.4)}
.lesson-custom-scope .bio-eukaryote .animal-eye{position:absolute;width:6px;height:6px;border-radius:50%;background:#fff;box-shadow:0 0 4px #fff,inset 0 0 3px #0f172a}
.lesson-custom-scope .bio-eukaryote .animal-eye.e1{top:12px;left:8px}
.lesson-custom-scope .bio-eukaryote .animal-eye.e2{top:12px;right:8px}
.lesson-custom-scope .bio-eukaryote .animal-ear{position:absolute;top:0;width:14px;height:20px;border-radius:50% 50% 0 0;background:linear-gradient(135deg,#f9a8d4,#be185d)}
.lesson-custom-scope .bio-eukaryote .animal-ear.e1{left:50%;transform:translateX(-190%) rotate(-20deg)}
.lesson-custom-scope .bio-eukaryote .animal-ear.e2{right:50%;transform:translateX(90%) rotate(20deg)}
.lesson-custom-scope .bio-eukaryote .animal-leg{position:absolute;bottom:0;width:8px;height:20px;border-radius:4px;background:linear-gradient(180deg,#be185d,#831843)}
.lesson-custom-scope .bio-eukaryote .animal-leg.l1{left:18px}
.lesson-custom-scope .bio-eukaryote .animal-leg.l2{left:34px}
.lesson-custom-scope .bio-eukaryote .animal-leg.l3{right:34px}
.lesson-custom-scope .bio-eukaryote .animal-leg.l4{right:18px}
.lesson-custom-scope .bio-eukaryote .animal-tail{position:absolute;bottom:34px;right:-8px;width:20px;height:10px;background:#be185d;border-radius:50%;animation:tailWag 1.5s ease-in-out infinite}
@keyframes tailWag{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}}

.lesson-custom-scope .bio-eukaryote .k-info h3{font-size:1.15rem;font-weight:800;margin:.25rem 0 .15rem;color:var(--em-d)}
.lesson-custom-scope .bio-eukaryote .k-protista .k-info h3{color:#92400e}
.lesson-custom-scope .bio-eukaryote .k-fungi .k-info h3{color:#6d28d9}
.lesson-custom-scope .bio-eukaryote .k-plantae .k-info h3{color:#047857}
.lesson-custom-scope .bio-eukaryote .k-animalia .k-info h3{color:#be185d}
.lesson-custom-scope .bio-eukaryote .k-latin{font-size:.75rem;color:#94a3b8;font-style:italic;margin:0 0 .6rem}
.lesson-custom-scope .bio-eukaryote .k-badge{display:inline-block;padding:.25rem .75rem;background:rgba(15,23,42,.05);color:#475569;font-size:.75rem;font-weight:600;border-radius:999px;border:1px solid rgba(15,23,42,.1)}

/* ═══════════ SHAPES GALLERY ═══════════ */
.lesson-custom-scope .bio-eukaryote .band-shapes-gallery{background:linear-gradient(135deg,#f0fdfa 0%,#dbeafe 50%,#ede9fe 100%);border:1px solid rgba(13,148,136,.2)}
.lesson-custom-scope .bio-eukaryote .shape-gallery{display:grid;grid-template-columns:repeat(3,1fr);gap:1rem;margin-top:1rem}

.lesson-custom-scope .bio-eukaryote .sg-item{background:#fff;border-radius:1rem;padding:1rem .75rem;text-align:center;border:2px solid rgba(13,148,136,.2);transition:transform .25s,box-shadow .25s}
.lesson-custom-scope .bio-eukaryote .sg-item:hover{transform:translateY(-6px) scale(1.03);box-shadow:0 12px 28px rgba(15,23,42,.12);border-color:var(--gold)}
.lesson-custom-scope .bio-eukaryote .sg-visual{height:90px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#f8fafc,#f1f5f9);border-radius:.65rem;margin-bottom:.6rem;position:relative;overflow:hidden}

.lesson-custom-scope .bio-eukaryote .sg-shape{position:relative;background:linear-gradient(135deg,#a7f3d0,#10b981);box-shadow:inset -3px -3px 8px rgba(4,120,87,.3),0 4px 10px rgba(5,150,105,.35)}
.lesson-custom-scope .bio-eukaryote .sg-nucleus{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:12px;height:12px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fcd34d,#b45309);box-shadow:0 0 8px rgba(212,175,55,.7)}
.lesson-custom-scope .bio-eukaryote .sg-nucleus.top{top:30%}
.lesson-custom-scope .bio-eukaryote .sg-nucleus.bottom{top:70%}
.lesson-custom-scope .bio-eukaryote .sg-shine{position:absolute;top:20%;left:22%;width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.9);filter:blur(1px)}

.lesson-custom-scope .bio-eukaryote .cell-round{width:46px;height:46px;border-radius:50%;animation:cellFloat 3s ease-in-out infinite}
.lesson-custom-scope .bio-eukaryote .cell-cone{width:40px;height:46px;clip-path:polygon(50% 0%,100% 100%,0% 100%);border-radius:0;animation:cellFloat 3s ease-in-out infinite .2s}
.lesson-custom-scope .bio-eukaryote .cell-tubular{width:22px;height:56px;border-radius:11px;animation:cellFloat 3s ease-in-out infinite .4s}
.lesson-custom-scope .bio-eukaryote .cell-cubic{width:42px;height:42px;border-radius:4px;transform:perspective(60px) rotateX(-12deg) rotateY(-12deg);animation:cellFloat 3s ease-in-out infinite .6s}
.lesson-custom-scope .bio-eukaryote .cell-columnar{width:22px;height:50px;border-radius:11px;animation:cellFloat 3s ease-in-out infinite .8s}
.lesson-custom-scope .bio-eukaryote .cell-oval{width:50px;height:32px;border-radius:50%;animation:cellFloat 3s ease-in-out infinite 1s}
.lesson-custom-scope .bio-eukaryote .cell-flat{width:54px;height:20px;border-radius:10px;animation:cellFloat 3s ease-in-out infinite 1.2s}
.lesson-custom-scope .bio-eukaryote .cell-starry{width:24px;height:24px;border-radius:50%;animation:cellFloat 3s ease-in-out infinite 1.4s}
.lesson-custom-scope .bio-eukaryote .cell-starry .ray{position:absolute;width:3px;height:14px;background:linear-gradient(180deg,#10b981,transparent);border-radius:2px;top:50%;left:50%;transform-origin:center -8px}
.lesson-custom-scope .bio-eukaryote .cell-starry .ray.r1{transform:translate(-50%,-50%) rotate(0deg) translateY(-16px)}
.lesson-custom-scope .bio-eukaryote .cell-starry .ray.r2{transform:translate(-50%,-50%) rotate(60deg) translateY(-16px)}
.lesson-custom-scope .bio-eukaryote .cell-starry .ray.r3{transform:translate(-50%,-50%) rotate(120deg) translateY(-16px)}
.lesson-custom-scope .bio-eukaryote .cell-starry .ray.r4{transform:translate(-50%,-50%) rotate(180deg) translateY(-16px)}
.lesson-custom-scope .bio-eukaryote .cell-starry .ray.r5{transform:translate(-50%,-50%) rotate(240deg) translateY(-16px)}
.lesson-custom-scope .bio-eukaryote .cell-starry .ray.r6{transform:translate(-50%,-50%) rotate(300deg) translateY(-16px)}
.lesson-custom-scope .bio-eukaryote .cell-fusiform{width:50px;height:22px;border-radius:50%;animation:cellFloat 3s ease-in-out infinite 1.6s}
.lesson-custom-scope .bio-eukaryote .fusiform-line{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:44px;height:2px;background:rgba(255,255,255,.5)}
.lesson-custom-scope .bio-eukaryote .fusiform-line.l2{width:2px;height:18px}
@keyframes cellFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}

.lesson-custom-scope .bio-eukaryote .sg-label{font-size:.85rem;font-weight:700;color:var(--em-d);margin:0}

/* ═══════════ AMOEBA SHOWCASE ═══════════ */
.lesson-custom-scope .bio-eukaryote .band-amoeba{background:linear-gradient(135deg,#fef3c7 0%,#fed7aa 50%,#fce7f3 100%);border:1px solid rgba(212,175,55,.35)}
.lesson-custom-scope .bio-eukaryote .amoeba-showcase{display:grid;grid-template-columns:1fr auto 1fr auto 1fr;gap:1rem;align-items:center;margin-top:1rem}
.lesson-custom-scope .bio-eukaryote .amoeba-frame{background:#fff;border-radius:1rem;padding:1rem;text-align:center;border:2px solid rgba(212,175,55,.3);transition:transform .25s}
.lesson-custom-scope .bio-eukaryote .amoeba-frame:hover{transform:translateY(-4px);box-shadow:0 12px 28px rgba(15,23,42,.12)}
.lesson-custom-scope .bio-eukaryote .af-label{font-size:.85rem;font-weight:700;color:#78350f;margin-bottom:.5rem}
.lesson-custom-scope .bio-eukaryote .af-body{position:relative;width:100px;height:100px;margin:0 auto;animation:amoebaMorph 6s ease-in-out infinite}
.lesson-custom-scope .bio-eukaryote .af-body::before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 35% 30%,#fcd34d,#f59e0b 60%,#b45309);border-radius:inherit;box-shadow:0 4px 14px rgba(180,83,9,.4)}
.lesson-custom-scope .bio-eukaryote .af-core{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#c4b5fd,#6d28d9);box-shadow:0 0 12px rgba(139,92,246,.7);animation:nucPulse 3s ease-in-out infinite}
.lesson-custom-scope .bio-eukaryote .af-vac{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.9),rgba(191,219,254,.5));box-shadow:inset 0 0 6px rgba(14,165,233,.3)}
.lesson-custom-scope .bio-eukaryote .af-vac.v1{width:14px;height:14px;top:20%;left:20%}
.lesson-custom-scope .bio-eukaryote .af-vac.v2{width:12px;height:12px;bottom:18%;right:22%}
.lesson-custom-scope .bio-eukaryote .af-vac.v3{width:10px;height:10px;top:60%;left:35%}
.lesson-custom-scope .bio-eukaryote .af-ps{position:absolute;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fcd34d,#f59e0b);box-shadow:0 3px 8px rgba(180,83,9,.4);animation:pseudoPulse 3s ease-in-out infinite}
.lesson-custom-scope .bio-eukaryote .af-ps.p1{width:20px;height:20px;top:-6px;left:50%;transform:translateX(-50%)}
.lesson-custom-scope .bio-eukaryote .af-ps.p2{width:18px;height:18px;top:50%;right:-6px;transform:translateY(-50%);animation-delay:.5s}
.lesson-custom-scope .bio-eukaryote .af-ps.p3{width:16px;height:16px;bottom:-4px;left:40%;animation-delay:1s}
.lesson-custom-scope .bio-eukaryote .af-ps.p4{width:14px;height:14px;top:30%;left:-4px;animation-delay:1.5s}

.lesson-custom-scope .bio-eukaryote .amoeba-arrow{font-size:1.75rem;font-weight:800;color:var(--gold);animation:arrowPulse 1.5s ease-in-out infinite}
@keyframes arrowPulse{0%,100%{opacity:.6;transform:scale(1)}50%{opacity:1;transform:scale(1.15)}}

.lesson-custom-scope .bio-eukaryote .amoeba-note{display:flex;align-items:center;gap:.75rem;margin-top:1.25rem;padding:.85rem 1.15rem;background:rgba(255,255,255,.85);border-right:4px solid var(--gold);border-radius:.75rem;font-size:.95rem;color:#334155}
.lesson-custom-scope .bio-eukaryote .an-ico{font-size:1.4rem}

/* ═══════════ SIZE COMPARE ═══════════ */
.lesson-custom-scope .bio-eukaryote .band-size{background:linear-gradient(135deg,#eff6ff 0%,#dbeafe 100%);border:1px solid rgba(14,165,233,.2)}
.lesson-custom-scope .bio-eukaryote .size-compare{display:grid;grid-template-columns:1fr auto 1.5fr;gap:1.5rem;align-items:center;margin-top:1rem}
.lesson-custom-scope .bio-eukaryote .size-item{background:#fff;border-radius:1.25rem;padding:1.5rem;text-align:center;border:2px solid;transition:transform .25s}
.lesson-custom-scope .bio-eukaryote .size-item:hover{transform:translateY(-4px);box-shadow:0 12px 28px rgba(15,23,42,.1)}
.lesson-custom-scope .bio-eukaryote .size-item.small{border-color:rgba(220,38,38,.35)}
.lesson-custom-scope .bio-eukaryote .size-item.big{border-color:rgba(5,150,105,.45)}
.lesson-custom-scope .bio-eukaryote .sz-visual{height:150px;display:flex;align-items:center;justify-content:center}
.lesson-custom-scope .bio-eukaryote .sz-shape{position:relative}

.lesson-custom-scope .bio-eukaryote .prok-cell{width:60px;height:100px;border-radius:30px;background:linear-gradient(180deg,#fecaca,#f87171,#dc2626);box-shadow:inset 0 -4px 12px rgba(127,29,29,.3),0 4px 12px rgba(220,38,38,.4)}
.lesson-custom-scope .bio-eukaryote .prok-cell .sz-nucleoid{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:34px;height:22px;border-radius:50% 40% 60% 35%;background:linear-gradient(45deg,#7c2d12,#451a03);opacity:.8;animation:tangleSpin 6s linear infinite}
.lesson-custom-scope .bio-eukaryote .prok-cell .sz-ribo{position:absolute;width:4px;height:4px;border-radius:50%;background:radial-gradient(circle,#fcd34d,#d97706);box-shadow:0 0 4px rgba(245,158,11,.9)}
.lesson-custom-scope .bio-eukaryote .prok-cell .sz-ribo.sr1{top:14px;left:14px}
.lesson-custom-scope .bio-eukaryote .prok-cell .sz-ribo.sr2{bottom:14px;right:14px}
.lesson-custom-scope .bio-eukaryote .prok-cell .sz-flag{position:absolute;bottom:-16px;left:50%;transform:translateX(-50%);width:2px;height:16px;background:#ec4899;border-radius:1px;animation:flagWhip 1.8s ease-in-out infinite}
@keyframes flagWhip{0%,100%{transform:translateX(-50%) rotate(-8deg)}50%{transform:translateX(-50%) rotate(8deg)}}

.lesson-custom-scope .bio-eukaryote .euk-cell{width:140px;height:140px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#bbf7d0,#34d399 60%,#059669);border:3px solid rgba(4,120,87,.55);box-shadow:inset 0 0 24px rgba(4,120,87,.3),0 8px 24px rgba(5,150,105,.4);animation:cellFloat 4s ease-in-out infinite}
.lesson-custom-scope .bio-eukaryote .euk-cell .sz-nucleus{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:44px;height:44px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fcd34d,#b45309);box-shadow:0 0 20px rgba(212,175,55,.8);animation:nucPulse 3s ease-in-out infinite}
.lesson-custom-scope .bio-eukaryote .euk-cell .sz-nucleolus{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:14px;height:14px;border-radius:50%;background:radial-gradient(circle,#7c2d12,#451a03)}
.lesson-custom-scope .bio-eukaryote .euk-cell .sz-organelle{position:absolute}
.lesson-custom-scope .bio-eukaryote .euk-cell .sz-organelle.om1{width:18px;height:8px;border-radius:4px;background:linear-gradient(135deg,#0ea5e9,#0369a1);top:20px;left:22px}
.lesson-custom-scope .bio-eukaryote .euk-cell .sz-organelle.om2{width:16px;height:7px;border-radius:4px;background:linear-gradient(135deg,#0ea5e9,#0369a1);bottom:24px;right:26px}
.lesson-custom-scope .bio-eukaryote .euk-cell .sz-organelle.og{width:18px;height:5px;border-radius:3px;background:linear-gradient(90deg,#c4b5fd,#8b5cf6);bottom:20px;left:22px}
.lesson-custom-scope .bio-eukaryote .euk-cell .sz-organelle.oe{width:16px;height:16px;border-radius:4px;border:2px solid rgba(255,255,255,.7);background:repeating-linear-gradient(0deg,rgba(255,255,255,.4) 0 2px,transparent 2px 4px);top:24px;right:22px}
.lesson-custom-scope .bio-eukaryote .euk-cell .sz-ribo{position:absolute;width:5px;height:5px;border-radius:50%;background:radial-gradient(circle,#fcd34d,#d97706);box-shadow:0 0 6px rgba(245,158,11,.9)}
.lesson-custom-scope .bio-eukaryote .euk-cell .sz-ribo.er1{top:36px;left:18px}
.lesson-custom-scope .bio-eukaryote .euk-cell .sz-ribo.er2{bottom:38px;right:22px}

.lesson-custom-scope .bio-eukaryote .size-item h3{font-size:1.05rem;font-weight:800;margin:.5rem 0 .5rem;color:var(--em-d)}
.lesson-custom-scope .bio-eukaryote .size-item.small h3{color:#991b1b}
.lesson-custom-scope .bio-eukaryote .sz-bar{height:8px;border-radius:4px;margin:0 auto .5rem}
.lesson-custom-scope .bio-eukaryote .small-bar{width:30%;background:linear-gradient(90deg,#dc2626,#991b1b)}
.lesson-custom-scope .bio-eukaryote .big-bar{width:80%;background:linear-gradient(90deg,#34d399,#047857)}
.lesson-custom-scope .bio-eukaryote .sz-text{font-size:.9rem;color:#475569;margin:0;font-weight:600}

.lesson-custom-scope .bio-eukaryote .size-vs{display:flex;flex-direction:column;align-items:center;gap:.5rem}
.lesson-custom-scope .bio-eukaryote .vs-arrow{font-size:2.5rem;color:var(--gold);font-weight:800;animation:arrowPulse 1.5s ease-in-out infinite}
.lesson-custom-scope .bio-eukaryote .vs-word{font-family:"Amiri Quran",serif;font-size:1rem;font-weight:800;color:var(--gold);padding:.35rem .85rem;background:#fff;border-radius:999px;box-shadow:0 4px 12px rgba(15,23,42,.1);border:2px solid rgba(212,175,55,.4)}

/* ═══════════ SURFACE VISUAL ═══════════ */
.lesson-custom-scope .bio-eukaryote .band-surface{background:linear-gradient(135deg,#0f172a 0%,#134e4a 60%,#0f766e 100%);color:#fff;border:1px solid rgba(94,234,212,.3);box-shadow:0 20px 50px rgba(15,23,42,.4)}
.lesson-custom-scope .bio-eukaryote .band-surface .band-title{color:#5eead4}
.lesson-custom-scope .bio-eukaryote .band-surface .band-desc{color:rgba(255,255,255,.85)}

.lesson-custom-scope .bio-eukaryote .surface-visual{display:grid;grid-template-columns:auto 1fr;gap:2rem;align-items:center;margin-top:1rem;padding:1rem}

.lesson-custom-scope .bio-eukaryote .surface-cell{position:relative;width:220px;height:220px;flex-shrink:0}
.lesson-custom-scope .bio-eukaryote .sc-membrane{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 35% 30%,rgba(94,234,212,.3),rgba(13,148,136,.4));border:3px dashed rgba(94,234,212,.7);box-shadow:0 0 40px rgba(94,234,212,.4);animation:membranePulse 4s ease-in-out infinite}
@keyframes membranePulse{0%,100%{box-shadow:0 0 40px rgba(94,234,212,.4)}50%{box-shadow:0 0 60px rgba(94,234,212,.7)}}

.lesson-custom-scope .bio-eukaryote .molecule{position:absolute;width:14px;height:14px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#5eead4,#0d9488);box-shadow:0 0 12px rgba(94,234,212,.9)}
.lesson-custom-scope .bio-eukaryote .molecule.mo1{top:0;left:50%;animation:molIn 4s ease-in-out infinite}
.lesson-custom-scope .bio-eukaryote .molecule.mo2{top:50%;right:0;animation:molIn 4s ease-in-out infinite .5s}
.lesson-custom-scope .bio-eukaryote .molecule.mo3{bottom:20%;left:10%;animation:molIn 4s ease-in-out infinite 1s}
.lesson-custom-scope .bio-eukaryote .molecule.mo4{top:30%;right:15%;animation:molIn 4s ease-in-out infinite 1.5s}
.lesson-custom-scope .bio-eukaryote .molecule.mo5{bottom:0;right:40%;animation:molIn 4s ease-in-out infinite 2s}
.lesson-custom-scope .bio-eukaryote .molecule.mo6{top:15%;left:20%;animation:molIn 4s ease-in-out infinite 2.5s}
.lesson-custom-scope .bio-eukaryote .molecule.out{background:radial-gradient(circle at 35% 30%,#f9a8d4,#be185d);box-shadow:0 0 12px rgba(236,72,153,.9)}
.lesson-custom-scope .bio-eukaryote .molecule.out.ou1{top:-2px;left:35%;animation:molOut 5s ease-in-out infinite}
.lesson-custom-scope .bio-eukaryote .molecule.out.ou2{top:50%;left:-4px;animation:molOut 5s ease-in-out infinite 1.5s}
.lesson-custom-scope .bio-eukaryote .molecule.out.ou3{bottom:15%;right:-4px;animation:molOut 5s ease-in-out infinite 3s}
@keyframes molIn{0%,100%{opacity:.4;transform:scale(.9)}50%{opacity:1;transform:scale(1.15)}}
@keyframes molOut{0%,100%{opacity:.4;transform:scale(1)}50%{opacity:1;transform:scale(1.2)}}

.lesson-custom-scope .bio-eukaryote .sc-inside{position:absolute;inset:20px;border-radius:50%;background:radial-gradient(circle at 40% 35%,rgba(224,242,254,.3),rgba(15,23,42,.4));display:flex;align-items:center;justify-content:center;position:relative}
.lesson-custom-scope .bio-eukaryote .sc-nucleus{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:50px;height:50px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fcd34d,#b45309);box-shadow:0 0 24px rgba(212,175,55,.9);animation:nucPulse 3s ease-in-out infinite}
.lesson-custom-scope .bio-eukaryote .inside-dot{position:absolute;width:5px;height:5px;border-radius:50%;background:radial-gradient(circle,#fcd34d,#d97706);box-shadow:0 0 6px rgba(245,158,11,.9);animation:riboFloat 3s ease-in-out infinite}
.lesson-custom-scope .bio-eukaryote .inside-dot.id1{top:24%;left:30%}
.lesson-custom-scope .bio-eukaryote .inside-dot.id2{bottom:26%;right:30%;animation-delay:.8s}

.lesson-custom-scope .bio-eukaryote .surface-labels{display:flex;flex-direction:column;gap:.85rem}
.lesson-custom-scope .bio-eukaryote .sl-item{display:flex;align-items:center;gap:.75rem;padding:.6rem .9rem;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.15);border-radius:.75rem;backdrop-filter:blur(6px);font-size:.95rem;color:#fff}
.lesson-custom-scope .bio-eukaryote .sl-ico{font-size:1.2rem;width:28px;text-align:center}
.lesson-custom-scope .bio-eukaryote .sl-ico.in{color:#5eead4}
.lesson-custom-scope .bio-eukaryote .sl-ico.out{color:#f9a8d4}
.lesson-custom-scope .bio-eukaryote .sl-ico.membrane{color:#fcd34d}

/* ═══════════ TRUE/FALSE ═══════════ */
.lesson-custom-scope .bio-eukaryote .band-tf{background:linear-gradient(135deg,#f0fdf4 0%,#ecfdf5 100%);border:1px solid rgba(5,150,105,.15)}
.lesson-custom-scope .bio-eukaryote .tf-duo{display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-top:.75rem}
.lesson-custom-scope .bio-eukaryote .tf-half{display:flex}

/* ═══════════ QUIZ / WRITE ═══════════ */
.lesson-custom-scope .bio-eukaryote .band-quiz{background:linear-gradient(135deg,#eff6ff 0%,#dbeafe 100%);border:1px solid rgba(14,165,233,.2)}
.lesson-custom-scope .bio-eukaryote .quiz-stack{display:grid;gap:1rem}
.lesson-custom-scope .bio-eukaryote .band-write{background:linear-gradient(135deg,#fef3c7 0%,#fde68a 100%);border:1px solid rgba(212,175,55,.4)}

/* ═══════════ CLOSING ═══════════ */
.lesson-custom-scope .bio-eukaryote .closing{position:relative;text-align:center;padding:3rem 2rem;background:linear-gradient(135deg,#4f46e5 0%,#8b5cf6 40%,#047857 100%);color:#fef3c7;overflow:hidden;margin-top:2rem}
.lesson-custom-scope .bio-eukaryote .closing-cells{position:absolute;inset:0;pointer-events:none}
.lesson-custom-scope .bio-eukaryote .cc-shape{position:absolute;border-radius:50%;background:radial-gradient(circle at 35% 30%,rgba(252,211,77,.6),rgba(180,83,9,.3));filter:blur(2px)}
.lesson-custom-scope .bio-eukaryote .cc-shape.cs1{width:50px;height:50px;top:10%;left:8%;animation:cellFloat 5s ease-in-out infinite}
.lesson-custom-scope .bio-eukaryote .cc-shape.cs2{width:70px;height:70px;bottom:15%;right:10%;animation:cellFloat 6s ease-in-out infinite 1s}
.lesson-custom-scope .bio-eukaryote .cc-shape.cs3{width:40px;height:40px;top:60%;left:15%;animation:cellFloat 4s ease-in-out infinite .5s}
.lesson-custom-scope .bio-eukaryote .cc-shape.cs4{width:60px;height:60px;top:20%;right:20%;animation:cellFloat 5s ease-in-out infinite 1.5s}
.lesson-custom-scope .bio-eukaryote .cc-shape.cs5{width:35px;height:35px;bottom:25%;left:45%;animation:cellFloat 4s ease-in-out infinite 2s}
.lesson-custom-scope .bio-eukaryote .closing-content{position:relative;z-index:2}
.lesson-custom-scope .bio-eukaryote .closing-icon{font-size:3.5rem;margin-bottom:.5rem;display:inline-block;animation:closingFloat 3s ease-in-out infinite}
@keyframes closingFloat{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-8px) rotate(8deg)}}
.lesson-custom-scope .bio-eukaryote .closing-text{font-size:1.35rem;font-weight:800}
.lesson-custom-scope .bio-eukaryote .closing-sub{font-size:1rem;opacity:.9;margin-top:.35rem}

/* ═══════════ RESPONSIVE ═══════════ */
@media(max-width:1024px){
  .lesson-custom-scope .bio-eukaryote .hero{grid-template-columns:1fr;gap:1.5rem;padding:2rem 1.25rem}
  .lesson-custom-scope .bio-eukaryote .hero-title{justify-content:center;font-size:2.2rem}
  .lesson-custom-scope .bio-eukaryote .hero-sub{text-align:center}
  .lesson-custom-scope .bio-eukaryote .hero-meta{justify-content:center}
  .lesson-custom-scope .bio-eukaryote .obj-grid{grid-template-columns:1fr}
  .lesson-custom-scope .bio-eukaryote .kingdoms{grid-template-columns:1fr 1fr}
  .lesson-custom-scope .bio-eukaryote .shape-gallery{grid-template-columns:1fr 1fr}
  .lesson-custom-scope .bio-eukaryote .amoeba-showcase{grid-template-columns:1fr}
  .lesson-custom-scope .bio-eukaryote .amoeba-arrow{transform:rotate(-90deg);justify-self:center}
  .lesson-custom-scope .bio-eukaryote .size-compare{grid-template-columns:1fr;gap:1.25rem}
  .lesson-custom-scope .bio-eukaryote .size-vs{flex-direction:row}
  .lesson-custom-scope .bio-eukaryote .vs-arrow{transform:rotate(-90deg)}
  .lesson-custom-scope .bio-eukaryote .surface-visual{grid-template-columns:1fr;justify-items:center}
  .lesson-custom-scope .bio-eukaryote .tf-duo{grid-template-columns:1fr}
  .lesson-custom-scope .bio-eukaryote .band{padding:1.25rem 1rem}
  .lesson-custom-scope .bio-eukaryote .book-mark{padding:.75rem 2rem}
}`;

const payload = JSON.stringify({
  version: 1, blocks,
  layout: { html, css },
  i18n: { ar: { blocks, layout: { html, css } } }
});

(async () => {
  const id = 'lesson-g12-bio-1-1-06';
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
