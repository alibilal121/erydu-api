require('dotenv').config();
const db = require('../config/database');

// ═══════════════════════════════════════════════════════════════
//  lesson-g12-bio-1-1-07 — السايتوبلازم
//  Source: كتاب علم الأحياء — السادس الإعدادي العلمي · ص 15
//  كل نص الكتاب والأسئلة مُستمدة حرفياً من المتن (تم تصحيح أخطاء OCR)
// ═══════════════════════════════════════════════════════════════
const blocks = [
  // ── نص الكتاب، حرفياً ────────────────────────────────────
  { id: 'book1', type: 'custom.callout', props: {
    kind: 'info',
    text: 'يشكّل السايتوبلازم جزء الخلية الذي يقع بين الغشاء البلازمي والنواة. وهو مادة معقدة يشكل الماء (80%) من مكوناته، والبروتينات (15%)، وما تبقى (5%) يتمثل بالشحوم والسكريات والأملاح متنوعة.'
  }},
  { id: 'book2', type: 'custom.callout', props: {
    kind: 'tip',
    text: 'يحوي السايتوبلازم العديد من العضيات الخلوية التي تمثل التراكيب الحية في السايتوبلازم، كما يحتوي على مكونات غير حية ممثلة بجسيمات تتكون نتيجة لنشاط عضيات الخلية.'
  }},
  { id: 'book3', type: 'custom.callout', props: {
    kind: 'info',
    text: 'أولاً: العضيات الحية — الشبكة البلازمية الداخلية (Endoplasmic Reticulum): تتمثل الشبكة البلازمية بنظام شبكي مترابط من نبيبات وحويصلات، ترتبط بالغشاء البلازمي في مناطق معينة ومع الغشاء النووي في مناطق أخرى (شكل 1-8). تمثل الشبكة البلازمية الداخلية موقعاً لصنع الدهون والكاربوهيدرات والبروتينات.'
  }},
  { id: 'book4', type: 'custom.callout', props: {
    kind: 'tip',
    text: 'وقد اكتسبت الشبكة البلازمية الداخلية اسمها نتيجة لتفرعاتها وتشابكاتها مع بعضها، ويمكن تقسيم الشبكة البلازمية الداخلية الى نوعين هما:'
  }},

  // ── أسئلة صح/خطأ — كل إجابة من نص الكتاب ─────────────────
  { id: 'tf1', type: 'custom.trueFalse', props: {
    question: 'يقع السايتوبلازم بين الغشاء البلازمي والنواة.',
    answer: true,
    explanation: 'صحيح — نص الكتاب: «يشكّل السايتوبلازم جزء الخلية الذي يقع بين الغشاء البلازمي والنواة».'
  }},
  { id: 'tf2', type: 'custom.trueFalse', props: {
    question: 'يشكّل الماء (80%) من مكونات السايتوبلازم.',
    answer: true,
    explanation: 'صحيح — «وهو مادة معقدة يشكل الماء (80%) من مكوناته».'
  }},
  { id: 'tf3', type: 'custom.trueFalse', props: {
    question: 'يشكّل البروتين (15%) من مكونات السايتوبلازم.',
    answer: true,
    explanation: 'صحيح — «والبروتينات (15%)».'
  }},
  { id: 'tf4', type: 'custom.trueFalse', props: {
    question: 'يشكّل الماء نصف مكونات السايتوبلازم فقط.',
    answer: false,
    explanation: 'خطأ — الماء يشكّل (80%) من مكونات السايتوبلازم.'
  }},
  { id: 'tf5', type: 'custom.trueFalse', props: {
    question: 'يحتوي السايتوبلازم على مكونات حية فقط.',
    answer: false,
    explanation: 'خطأ — يحتوي على العضيات الحية بالإضافة إلى مكونات غير حية ممثلة بجسيمات تتكون نتيجة لنشاط عضيات الخلية.'
  }},
  { id: 'tf6', type: 'custom.trueFalse', props: {
    question: 'تمثل الشبكة البلازمية الداخلية موقعاً لصنع الدهون والكاربوهيدرات والبروتينات.',
    answer: true,
    explanation: 'صحيح — هذا ما ورد حرفياً في الكتاب.'
  }},
  { id: 'tf7', type: 'custom.trueFalse', props: {
    question: 'ترتبط الشبكة البلازمية بالغشاء البلازمي فقط، ولا ترتبط بالغشاء النووي.',
    answer: false,
    explanation: 'خطأ — «ترتبط بالغشاء البلازمي في مناطق معينة ومع الغشاء النووي في مناطق أخرى».'
  }},

  // ── أسئلة اختيار من متعدد — كل خيار من الكتاب ─────────────
  { id: 'q1', type: 'custom.quiz', props: {
    question: 'ما نسبة الماء في مكونات السايتوبلازم؟',
    options: ['15%', '5%', '80%', '50%'],
    answerIndex: 2,
    explanation: 'نص الكتاب: «يشكل الماء (80%) من مكوناته».'
  }},
  { id: 'q2', type: 'custom.quiz', props: {
    question: 'أين يقع السايتوبلازم في الخلية؟',
    options: [
      'داخل النواة',
      'بين الغشاء البلازمي والنواة',
      'خارج الخلية',
      'داخل المايتوكوندريا'
    ],
    answerIndex: 1,
    explanation: 'نص الكتاب: «يشكّل السايتوبلازم جزء الخلية الذي يقع بين الغشاء البلازمي والنواة».'
  }},
  { id: 'q3', type: 'custom.quiz', props: {
    question: 'ما نسبة البروتينات في مكونات السايتوبلازم؟',
    options: ['15%', '80%', '5%', '25%'],
    answerIndex: 0,
    explanation: 'نص الكتاب: «والبروتينات (15%)».'
  }},
  { id: 'q4', type: 'custom.quiz', props: {
    question: 'المكونات غير الحية في السايتوبلازم تتمثل بـ:',
    options: [
      'النواة',
      'المايتوكوندريا',
      'جسيمات تتكون نتيجة لنشاط عضيات الخلية',
      'الشبكة البلازمية'
    ],
    answerIndex: 2,
    explanation: 'نص الكتاب: «كما يحتوي على مكونات غير حية ممثلة بجسيمات تتكون نتيجة لنشاط عضيات الخلية».'
  }},
  { id: 'q5', type: 'custom.quiz', props: {
    question: 'الشبكة البلازمية الداخلية هي عبارة عن:',
    options: [
      'غشاء محيط بالخلية',
      'نظام شبكي مترابط من نبيبات وحويصلات',
      'حويصلة واحدة',
      'نقطة صغيرة داخل النواة'
    ],
    answerIndex: 1,
    explanation: 'نص الكتاب: «تتمثل الشبكة البلازمية بنظام شبكي مترابط من نبيبات وحويصلات».'
  }},
  { id: 'q6', type: 'custom.quiz', props: {
    question: 'ما وظيفة الشبكة البلازمية الداخلية كما وردت في الكتاب؟',
    options: [
      'تخزين الماء',
      'موقع لصنع الدهون والكاربوهيدرات والبروتينات',
      'نقل الإشارات العصبية',
      'إنتاج الطاقة'
    ],
    answerIndex: 1,
    explanation: 'نص الكتاب: «تمثل الشبكة البلازمية الداخلية موقعاً لصنع الدهون والكاربو هيدرات والبروتينات».'
  }},
  { id: 'q7', type: 'custom.quiz', props: {
    question: 'بماذا ترتبط الشبكة البلازمية الداخلية؟',
    options: [
      'بالغشاء البلازمي فقط',
      'بالغشاء النووي فقط',
      'بالغشاء البلازمي والغشاء النووي',
      'بالمايتوكوندريا'
    ],
    answerIndex: 2,
    explanation: 'نص الكتاب: «ترتبط بالغشاء البلازمي في مناطق معينة ومع الغشاء النووي في مناطق أخرى».'
  }},

  // ── نشاط كتابي ──────────────────────────────────────────
  { id: 'w', type: 'custom.writing', props: {
    prompt: 'اذكر المكونات الرئيسية للسايتوبلازم مع نسبة كل مكون كما وردت في الكتاب.',
    hint: 'الماء ... البروتينات ... والباقي ...',
    sample: 'الماء يشكّل 80% من مكونات السايتوبلازم، والبروتينات 15%، وما تبقى 5% يتمثل بالشحوم والسكريات والأملاح.',
    minLength: 40, maxLength: 300, rows: 4
  }},
  { id: 'div', type: 'divider' }
];

// ═══════════════════════════════════════════════════════════════
//  HTML — full-width, shape-dense
// ═══════════════════════════════════════════════════════════════
const html = `<div class="bio-cytoplasm">

  <!-- ═══════════ HERO — full bleed ═══════════ -->
  <header class="hero">
    <div class="hero-particles">
      <span class="hp"></span><span class="hp"></span><span class="hp"></span>
      <span class="hp"></span><span class="hp"></span><span class="hp"></span>
      <span class="hp"></span><span class="hp"></span><span class="hp"></span>
      <span class="hp"></span><span class="hp"></span><span class="hp"></span>
      <span class="hp"></span><span class="hp"></span><span class="hp"></span>
      <span class="hp"></span><span class="hp"></span><span class="hp"></span>
      <span class="hp"></span><span class="hp"></span><span class="hp"></span>
      <span class="hp"></span><span class="hp"></span><span class="hp"></span>
    </div>

    <div class="hero-left">
      <div class="chapter-badge">
        <span class="badge-dot"></span>
        الفصل الأول · الدرس 7
      </div>
      <h1 class="hero-title">
        <span class="word w1">السايتوبلازم</span>
      </h1>
      <p class="hero-sub">الوسط المائي المعقد الذي يقع بين الغشاء البلازمي والنواة</p>
      <div class="hero-meta">
        <span class="meta-chip"><span class="chip-ico">⏱</span>25 دقيقة</span>
        <span class="meta-chip"><span class="chip-ico">📖</span>ص 15</span>
        <span class="meta-chip"><span class="chip-ico">🧬</span>السادس العلمي</span>
      </div>
    </div>

    <div class="hero-right">
      <div class="cell-cross-section">
        <div class="ccs-membrane"></div>
        <div class="ccs-cytoplasm">
          <div class="ccs-nucleus">
            <div class="ccs-nucleolus"></div>
            <div class="ccs-chromatin c1"></div>
            <div class="ccs-chromatin c2"></div>
            <div class="ccs-chromatin c3"></div>
          </div>
          <div class="ccs-organelle ccs-mito m1"></div>
          <div class="ccs-organelle ccs-mito m2"></div>
          <div class="ccs-organelle ccs-mito m3"></div>
          <div class="ccs-organelle ccs-er er1"></div>
          <div class="ccs-organelle ccs-er er2"></div>
          <div class="ccs-organelle ccs-golgi"></div>
          <div class="ccs-organelle ccs-vac v1"></div>
          <div class="ccs-organelle ccs-vac v2"></div>
          <div class="ccs-ribosome cr1"></div>
          <div class="ccs-ribosome cr2"></div>
          <div class="ccs-ribosome cr3"></div>
          <div class="ccs-ribosome cr4"></div>
          <div class="ccs-ribosome cr5"></div>
          <div class="ccs-ribosome cr6"></div>
          <div class="ccs-ribosome cr7"></div>
          <div class="ccs-ribosome cr8"></div>
          <div class="ccs-particle p1"></div>
          <div class="ccs-particle p2"></div>
          <div class="ccs-particle p3"></div>
        </div>
        <div class="ccs-halo"></div>
      </div>
    </div>

    <div class="hero-glow g1"></div>
    <div class="hero-glow g2"></div>
  </header>

  <!-- ═══════════ OBJECTIVES ═══════════ -->
  <section class="band band-objectives">
    <div class="band-inner">
      <h2 class="band-title"><span class="bi-ico">🎯</span> أهداف الدرس</h2>
      <div class="obj-grid">
        <div class="obj-card">
          <div class="obj-num">١</div>
          <div class="obj-shape">
            <div class="os-membrane"></div>
            <div class="os-nucleus"></div>
            <div class="os-arrow a1">↔</div>
          </div>
          <p class="obj-text">يحدد موقع السايتوبلازم بالنسبة للغشاء البلازمي والنواة.</p>
        </div>
        <div class="obj-card">
          <div class="obj-num">٢</div>
          <div class="obj-shape">
            <div class="os-pie">
              <div class="pie-slice water"></div>
              <div class="pie-slice protein"></div>
              <div class="pie-slice rest"></div>
            </div>
          </div>
          <p class="obj-text">يذكر المكونات الرئيسية للسايتوبلازم ونسبها.</p>
        </div>
        <div class="obj-card">
          <div class="obj-num">٣</div>
          <div class="obj-shape">
            <div class="os-er-net">
              <span class="ern n1"></span><span class="ern n2"></span>
              <span class="ern n3"></span><span class="ern n4"></span>
              <span class="ern n5"></span><span class="ern n6"></span>
              <span class="ern l1"></span><span class="ern l2"></span>
              <span class="ern l3"></span><span class="ern l4"></span>
            </div>
          </div>
          <p class="obj-text">يتعرف على الشبكة البلازمية الداخلية ووظائفها.</p>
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

  <!-- ═══════════ COMPOSITION — pie + bars ═══════════ -->
  <section class="band band-composition">
    <div class="band-inner">
      <h2 class="band-title"><span class="bi-ico">💧</span> مكوّنات السايتوبلازم</h2>
      <p class="band-desc">مادة معقدة — الماء يشكّل الجزء الأكبر منها، يليه البروتين، ثم بقية المكونات.</p>

      <div class="composition-grid">

        <!-- Pie chart -->
        <div class="comp-pie">
          <div class="pie-visual">
            <div class="pie-ring">
              <div class="pie-wedge water-wedge">
                <span class="wedge-label wl-water">80%</span>
                <span class="wedge-name wn-water">ماء</span>
              </div>
              <div class="pie-wedge protein-wedge">
                <span class="wedge-label wl-protein">15%</span>
              </div>
              <div class="pie-wedge rest-wedge">
                <span class="wedge-label wl-rest">5%</span>
              </div>
            </div>
            <div class="pie-center">
              <div class="pc-inner"></div>
              <div class="pc-label">السايتوبلازم</div>
            </div>
          </div>
        </div>

        <!-- Bars -->
        <div class="comp-bars">
          <div class="comp-row">
            <div class="comp-label">
              <span class="comp-dot water-dot"></span>
              <span>الماء</span>
            </div>
            <div class="comp-bar-track">
              <div class="comp-bar-fill water-fill" style="--w:80%">
                <span class="cbf-value">80%</span>
              </div>
            </div>
          </div>
          <div class="comp-row">
            <div class="comp-label">
              <span class="comp-dot protein-dot"></span>
              <span>البروتينات</span>
            </div>
            <div class="comp-bar-track">
              <div class="comp-bar-fill protein-fill" style="--w:15%">
                <span class="cbf-value">15%</span>
              </div>
            </div>
          </div>
          <div class="comp-row">
            <div class="comp-label">
              <span class="comp-dot rest-dot"></span>
              <span>الشحوم والسكريات والأملاح</span>
            </div>
            <div class="comp-bar-track">
              <div class="comp-bar-fill rest-fill" style="--w:5%">
                <span class="cbf-value">5%</span>
              </div>
            </div>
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

  <!-- ═══════════ LIVING vs NON-LIVING SPLIT ═══════════ -->
  <section class="band band-split">
    <div class="band-inner">
      <h2 class="band-title"><span class="bi-ico">🔬</span> مكونات السايتوبلازم: حيّة وغير حيّة</h2>

      <div class="split-visual">

        <!-- Left: living organelles -->
        <div class="split-side living-side">
          <div class="split-badge">حيّة</div>
          <div class="split-visual-area">
            <div class="living-org mito-a">
              <div class="lo-mito"></div>
              <div class="lo-cristae c1"></div>
              <div class="lo-cristae c2"></div>
            </div>
            <div class="living-org ribo-a">
              <span class="lo-ribo-dot"></span>
              <span class="lo-ribo-dot"></span>
              <span class="lo-ribo-dot"></span>
              <span class="lo-ribo-dot"></span>
            </div>
            <div class="living-org golgi-a">
              <div class="lo-golgi s1"></div>
              <div class="lo-golgi s2"></div>
              <div class="lo-golgi s3"></div>
            </div>
            <div class="living-org er-a">
              <div class="lo-er t1"></div>
              <div class="lo-er t2"></div>
              <div class="lo-er t3"></div>
            </div>
          </div>
          <div class="split-note">
            <span class="sn-ico">🧬</span>
            <p>العضيات الخلوية</p>
          </div>
        </div>

        <!-- VS divider -->
        <div class="split-vs">
          <div class="vs-line"></div>
          <div class="vs-diamond">
            <span>مقابل</span>
          </div>
          <div class="vs-line"></div>
        </div>

        <!-- Right: non-living particles -->
        <div class="split-side dead-side">
          <div class="split-badge">غير حيّة</div>
          <div class="split-visual-area">
            <div class="dead-particle dp1">
              <div class="dp-shape"></div>
              <div class="dp-label">جسيم</div>
            </div>
            <div class="dead-particle dp2">
              <div class="dp-shape s2"></div>
              <div class="dp-label">جسيم</div>
            </div>
            <div class="dead-particle dp3">
              <div class="dp-shape s3"></div>
              <div class="dp-label">جسيم</div>
            </div>
            <div class="dead-particle dp4">
              <div class="dp-shape s4"></div>
              <div class="dp-label">جسيم</div>
            </div>
            <div class="dead-particle dp5">
              <div class="dp-shape s5"></div>
              <div class="dp-label">جسيم</div>
            </div>
          </div>
          <div class="split-note">
            <span class="sn-ico">💠</span>
            <p>جسيمات ناتجة عن نشاط العضيات</p>
          </div>
        </div>

      </div>
    </div>
  </section>

  <!-- ═══════════ BOOK QUOTE 3 + ER ═══════════ -->
  <section class="band band-book">
    <div class="band-inner">
      <div class="book-mark">
        <span class="bm-quote">❝</span>
        <div data-block="book3"></div>
      </div>
    </div>
  </section>

  <!-- ═══════════ ER NETWORK — animated full-width ═══════════ -->
  <section class="band band-er">
    <div class="band-inner">
      <h2 class="band-title"><span class="bi-ico">🕸️</span> الشبكة البلازمية الداخلية (Endoplasmic Reticulum)</h2>
      <p class="band-desc">نظام شبكي مترابط من نبيبات وحويصلات — يربط الغشاء البلازمي بالغشاء النووي في مناطق متعددة.</p>

      <div class="er-visual">
        <div class="er-cell">
          <!-- Outer membrane -->
          <div class="er-outer"></div>

          <!-- Nucleus -->
          <div class="er-nucleus">
            <div class="er-nucleolus"></div>
          </div>

          <!-- ER network — SVG-less, pure CSS -->
          <div class="er-network">
            <div class="er-tube t1"></div>
            <div class="er-tube t2"></div>
            <div class="er-tube t3"></div>
            <div class="er-tube t4"></div>
            <div class="er-tube t5"></div>
            <div class="er-tube t6"></div>
            <div class="er-tube t7"></div>
            <div class="er-tube t8"></div>
            <div class="er-tube t9"></div>
            <div class="er-tube t10"></div>

            <div class="er-vesicle v1"></div>
            <div class="er-vesicle v2"></div>
            <div class="er-vesicle v3"></div>
            <div class="er-vesicle v4"></div>
            <div class="er-vesicle v5"></div>
            <div class="er-vesicle v6"></div>

            <div class="er-ribosome er-r1"></div>
            <div class="er-ribosome er-r2"></div>
            <div class="er-ribosome er-r3"></div>
            <div class="er-ribosome er-r4"></div>
            <div class="er-ribosome er-r5"></div>
            <div class="er-ribosome er-r6"></div>
            <div class="er-ribosome er-r7"></div>
            <div class="er-ribosome er-r8"></div>
          </div>

          <!-- Connection arrows -->
          <div class="er-connect membrane-connect">
            <span>↔</span>
            <span class="conn-label">الغشاء البلازمي</span>
          </div>
          <div class="er-connect nucleus-connect">
            <span>↔</span>
            <span class="conn-label">الغشاء النووي</span>
          </div>
        </div>

        <!-- Function cards -->
        <div class="er-functions">
          <div class="erf-card">
            <div class="erf-ico">🧈</div>
            <h4>الدهون</h4>
          </div>
          <div class="erf-card">
            <div class="erf-ico">🍞</div>
            <h4>الكاربوهيدرات</h4>
          </div>
          <div class="erf-card">
            <div class="erf-ico">🥩</div>
            <h4>البروتينات</h4>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- ═══════════ BOOK QUOTE 4 ═══════════ -->
  <section class="band band-book">
    <div class="band-inner">
      <div class="book-mark small">
        <span class="bm-quote">❝</span>
        <div data-block="book4"></div>
      </div>
    </div>
  </section>

  <!-- ═══════════ ER NAMING — two branching types ═══════════ -->
  <section class="band band-er-types">
    <div class="band-inner">
      <h2 class="band-title"><span class="bi-ico">🌿</span> لماذا سُميت «الشبكة البلازمية»؟</h2>
      <p class="band-desc">اكتسبت الشبكة البلازمية الداخلية اسمها نتيجة لتفرعاتها وتشابكاتها مع بعضها.</p>

      <div class="branching">
        <div class="branching-center">
          <div class="bc-nucleus"></div>
          <div class="bc-label">النواة</div>
        </div>

        <div class="branch-line bl1"></div>
        <div class="branch-line bl2"></div>
        <div class="branch-line bl3"></div>
        <div class="branch-line bl4"></div>
        <div class="branch-line bl5"></div>
        <div class="branch-line bl6"></div>

        <div class="branch-tip t1"></div>
        <div class="branch-tip t2"></div>
        <div class="branch-tip t3"></div>
        <div class="branch-tip t4"></div>
        <div class="branch-tip t5"></div>
        <div class="branch-tip t6"></div>

        <div class="branch-caption">
          <span class="bc-text">تفرعات وتشابكات مع بعضها</span>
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
    <div class="closing-bubbles">
      <span class="cb"></span><span class="cb"></span><span class="cb"></span>
      <span class="cb"></span><span class="cb"></span><span class="cb"></span>
      <span class="cb"></span><span class="cb"></span><span class="cb"></span>
      <span class="cb"></span><span class="cb"></span><span class="cb"></span>
    </div>
    <div class="closing-content">
      <div class="closing-icon">💧</div>
      <div class="closing-text">أحسنت! أتممت درس السايتوبلازم</div>
      <div class="closing-sub">الدرس التالي: الشبكة البلازمية الداخلية</div>
    </div>
  </footer>

</div>`;

// ═══════════════════════════════════════════════════════════════
//  CSS — full-width, animated, richly shaped
// ═══════════════════════════════════════════════════════════════
const css = `.lesson-custom-scope .bio-cytoplasm{--em:#059669;--em-d:#047857;--gold:#d4af37;--violet:#8b5cf6;--sky:#0ea5e9;--rose:#ec4899;--amber:#f59e0b;--water:#0ea5e9;--protein:#10b981;--ink:#0f172a;width:100%;max-width:100%;margin:0;padding:0 0 3rem;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;color:var(--ink);line-height:1.75;direction:rtl}

/* ═══════════ HERO ═══════════ */
.lesson-custom-scope .bio-cytoplasm .hero{position:relative;overflow:hidden;display:grid;grid-template-columns:1.3fr 1fr;align-items:center;gap:2rem;padding:3rem 2rem;background:linear-gradient(135deg,#0f172a 0%,#0c4a6e 35%,#0f766e 65%,#134e4a 100%);color:#fff;box-shadow:0 20px 60px rgba(15,23,42,.4);margin-bottom:2rem;min-height:360px}

.lesson-custom-scope .bio-cytoplasm .hero-particles{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.lesson-custom-scope .bio-cytoplasm .hp{position:absolute;width:4px;height:4px;border-radius:50%;background:rgba(125,211,252,.8);box-shadow:0 0 12px rgba(125,211,252,.9);animation:hpFloat 8s ease-in-out infinite}
.lesson-custom-scope .bio-cytoplasm .hp:nth-child(1){top:10%;left:5%;animation-delay:0s}
.lesson-custom-scope .bio-cytoplasm .hp:nth-child(2){top:20%;left:15%;animation-delay:.5s;background:rgba(94,234,212,.8)}
.lesson-custom-scope .bio-cytoplasm .hp:nth-child(3){top:40%;left:8%;animation-delay:1s}
.lesson-custom-scope .bio-cytoplasm .hp:nth-child(4){top:60%;left:22%;animation-delay:1.5s;background:rgba(252,211,77,.8)}
.lesson-custom-scope .bio-cytoplasm .hp:nth-child(5){top:80%;left:12%;animation-delay:2s}
.lesson-custom-scope .bio-cytoplasm .hp:nth-child(6){top:15%;left:35%;animation-delay:2.5s;background:rgba(94,234,212,.8)}
.lesson-custom-scope .bio-cytoplasm .hp:nth-child(7){top:50%;left:42%;animation-delay:3s}
.lesson-custom-scope .bio-cytoplasm .hp:nth-child(8){top:75%;left:30%;animation-delay:3.5s;background:rgba(252,211,77,.8)}
.lesson-custom-scope .bio-cytoplasm .hp:nth-child(9){top:25%;right:22%;animation-delay:4s}
.lesson-custom-scope .bio-cytoplasm .hp:nth-child(10){top:60%;right:15%;animation-delay:4.5s;background:rgba(94,234,212,.8)}
.lesson-custom-scope .bio-cytoplasm .hp:nth-child(11){top:85%;right:25%;animation-delay:5s}
.lesson-custom-scope .bio-cytoplasm .hp:nth-child(12){top:35%;right:5%;animation-delay:5.5s;background:rgba(252,211,77,.8)}
.lesson-custom-scope .bio-cytoplasm .hp:nth-child(13){top:5%;right:40%;animation-delay:6s}
.lesson-custom-scope .bio-cytoplasm .hp:nth-child(14){top:55%;left:52%;animation-delay:6.5s;background:rgba(94,234,212,.8)}
.lesson-custom-scope .bio-cytoplasm .hp:nth-child(15){top:88%;left:48%;animation-delay:7s}
.lesson-custom-scope .bio-cytoplasm .hp:nth-child(16){top:12%;left:60%;animation-delay:7.5s}
.lesson-custom-scope .bio-cytoplasm .hp:nth-child(17){top:45%;left:70%;animation-delay:8s;background:rgba(252,211,77,.8)}
.lesson-custom-scope .bio-cytoplasm .hp:nth-child(18){top:70%;left:78%;animation-delay:8.5s}
.lesson-custom-scope .bio-cytoplasm .hp:nth-child(19){top:28%;right:32%;animation-delay:9s;background:rgba(94,234,212,.8)}
.lesson-custom-scope .bio-cytoplasm .hp:nth-child(20){top:65%;right:42%;animation-delay:9.5s}
.lesson-custom-scope .bio-cytoplasm .hp:nth-child(21){top:38%;left:25%;animation-delay:10s}
.lesson-custom-scope .bio-cytoplasm .hp:nth-child(22){top:78%;right:52%;animation-delay:10.5s;background:rgba(94,234,212,.8)}
.lesson-custom-scope .bio-cytoplasm .hp:nth-child(23){top:22%;left:82%;animation-delay:11s}
.lesson-custom-scope .bio-cytoplasm .hp:nth-child(24){top:52%;right:60%;animation-delay:11.5s;background:rgba(252,211,77,.8)}
@keyframes hpFloat{0%,100%{transform:translate(0,0);opacity:.4}50%{transform:translate(-15px,-25px);opacity:1}}

.lesson-custom-scope .bio-cytoplasm .hero-glow{position:absolute;border-radius:50%;filter:blur(60px);pointer-events:none;opacity:.4}
.lesson-custom-scope .bio-cytoplasm .hero-glow.g1{width:280px;height:280px;top:-80px;left:-80px;background:radial-gradient(circle,#5eead4,transparent 70%);animation:glowDrift 12s ease-in-out infinite}
.lesson-custom-scope .bio-cytoplasm .hero-glow.g2{width:240px;height:240px;bottom:-80px;right:5%;background:radial-gradient(circle,#7dd3fc,transparent 70%);animation:glowDrift 15s ease-in-out infinite reverse}
@keyframes glowDrift{0%,100%{transform:translate(0,0)}50%{transform:translate(30px,-20px)}}

.lesson-custom-scope .bio-cytoplasm .hero-left{position:relative;z-index:2;text-align:right}
.lesson-custom-scope .bio-cytoplasm .chapter-badge{display:inline-flex;align-items:center;gap:.4rem;padding:.4rem 1.1rem;background:linear-gradient(135deg,var(--gold),var(--amber));color:#451a03;border-radius:999px;font-size:.8rem;font-weight:700;letter-spacing:.03em;margin-bottom:1rem;box-shadow:0 6px 18px rgba(212,175,55,.5)}
.lesson-custom-scope .bio-cytoplasm .badge-dot{width:8px;height:8px;border-radius:50%;background:#fff;box-shadow:0 0 10px #fff;animation:badgeBlink 1.5s ease-in-out infinite}
@keyframes badgeBlink{0%,100%{opacity:1}50%{opacity:.35}}

.lesson-custom-scope .bio-cytoplasm .hero-title{font-family:"Amiri Quran","Traditional Arabic",serif;font-size:3.6rem;font-weight:800;margin:0 0 .75rem;line-height:1.2;display:flex;flex-wrap:wrap;gap:.65rem;justify-content:flex-end}
.lesson-custom-scope .bio-cytoplasm .hero-title .word{background:linear-gradient(135deg,#fef3c7,#7dd3fc,#5eead4,#fef3c7);background-size:300% auto;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:shimmer 6s linear infinite}
@keyframes shimmer{to{background-position:300% center}}

.lesson-custom-scope .bio-cytoplasm .hero-sub{font-size:1.05rem;color:rgba(255,255,255,.9);margin:0 0 1.25rem;max-width:40rem}
.lesson-custom-scope .bio-cytoplasm .hero-meta{display:flex;flex-wrap:wrap;gap:.5rem;justify-content:flex-end}
.lesson-custom-scope .bio-cytoplasm .meta-chip{display:inline-flex;align-items:center;gap:.4rem;padding:.4rem .9rem;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.25);border-radius:999px;font-size:.82rem;color:#fff;backdrop-filter:blur(8px)}
.lesson-custom-scope .bio-cytoplasm .chip-ico{font-size:.95rem}

/* Cell cross-section in hero */
.lesson-custom-scope .bio-cytoplasm .hero-right{position:relative;z-index:2;display:flex;justify-content:center;align-items:center;min-height:300px}
.lesson-custom-scope .bio-cytoplasm .cell-cross-section{position:relative;width:260px;height:260px;animation:cellFloat 6s ease-in-out infinite}
@keyframes cellFloat{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-10px) rotate(2deg)}}

.lesson-custom-scope .bio-cytoplasm .ccs-halo{position:absolute;inset:-30px;border-radius:50%;background:radial-gradient(circle,rgba(94,234,212,.3),transparent 60%);animation:haloPulse 4s ease-in-out infinite;pointer-events:none}
@keyframes haloPulse{0%,100%{transform:scale(1);opacity:.4}50%{transform:scale(1.15);opacity:.7}}

.lesson-custom-scope .bio-cytoplasm .ccs-membrane{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 35% 30%,rgba(167,243,208,.4),rgba(52,211,153,.3) 60%,rgba(5,150,105,.4));border:3px solid rgba(255,255,255,.65);box-shadow:0 0 60px rgba(94,234,212,.6),inset 0 0 40px rgba(5,150,105,.3)}
.lesson-custom-scope .bio-cytoplasm .ccs-cytoplasm{position:absolute;inset:14px;border-radius:50%;background:radial-gradient(circle at 40% 35%,rgba(224,242,254,.5),rgba(186,230,253,.3));overflow:hidden;animation:cytoPulse 5s ease-in-out infinite}
@keyframes cytoPulse{0%,100%{opacity:.8}50%{opacity:1}}

.lesson-custom-scope .bio-cytoplasm .ccs-nucleus{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:80px;height:80px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fef3c7,#f59e0b 60%,#b45309);box-shadow:0 0 40px rgba(245,158,11,.9),inset -6px -6px 18px rgba(146,64,14,.5);animation:nucPulse 3s ease-in-out infinite}
@keyframes nucPulse{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-50%) scale(1.06)}}
.lesson-custom-scope .bio-cytoplasm .ccs-nucleolus{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#7c2d12,#451a03);box-shadow:0 0 12px rgba(69,26,3,.9)}
.lesson-custom-scope .bio-cytoplasm .ccs-chromatin{position:absolute;width:9px;height:3px;border-radius:2px;background:#7c2d12;opacity:.85}
.lesson-custom-scope .bio-cytoplasm .ccs-chromatin.c1{top:30%;left:25%;transform:rotate(30deg);animation:chromMove 4s ease-in-out infinite}
.lesson-custom-scope .bio-cytoplasm .ccs-chromatin.c2{top:65%;right:20%;transform:rotate(-40deg);animation:chromMove 4s ease-in-out infinite .7s}
.lesson-custom-scope .bio-cytoplasm .ccs-chromatin.c3{bottom:20%;left:40%;transform:rotate(70deg);animation:chromMove 4s ease-in-out infinite 1.4s}
@keyframes chromMove{0%,100%{transform:rotate(0) translate(0,0)}50%{transform:rotate(180deg) translate(2px,-2px)}}

.lesson-custom-scope .bio-cytoplasm .ccs-organelle{position:absolute}
.lesson-custom-scope .bio-cytoplasm .ccs-mito{width:30px;height:13px;border-radius:7px;background:linear-gradient(135deg,#0ea5e9,#0369a1);box-shadow:0 3px 10px rgba(3,105,161,.6);animation:mitoFloat 3s ease-in-out infinite}
.lesson-custom-scope .bio-cytoplasm .ccs-mito.m1{top:14%;right:20%}
.lesson-custom-scope .bio-cytoplasm .ccs-mito.m2{bottom:22%;left:16%;animation-delay:.5s}
.lesson-custom-scope .bio-cytoplasm .ccs-mito.m3{top:72%;right:28%;animation-delay:1s}
@keyframes mitoFloat{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}

.lesson-custom-scope .bio-cytoplasm .ccs-er{width:26px;height:6px;border-radius:3px;background:repeating-linear-gradient(90deg,#5eead4 0 4px,transparent 4px 8px);border:1px solid rgba(13,148,136,.5)}
.lesson-custom-scope .bio-cytoplasm .ccs-er.er1{top:30%;left:14%}
.lesson-custom-scope .bio-cytoplasm .ccs-er.er2{bottom:34%;right:14%}

.lesson-custom-scope .bio-cytoplasm .ccs-golgi{width:24px;height:18px;background:repeating-linear-gradient(0deg,#c4b5fd 0 3px,transparent 3px 6px);top:18%;left:26%;border-radius:3px}

.lesson-custom-scope .bio-cytoplasm .ccs-vac{width:16px;height:16px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.9),rgba(191,219,254,.6));box-shadow:inset 0 0 6px rgba(14,165,233,.3)}
.lesson-custom-scope .bio-cytoplasm .ccs-vac.v1{bottom:14%;right:20%}
.lesson-custom-scope .bio-cytoplasm .ccs-vac.v2{top:48%;right:6%}

.lesson-custom-scope .bio-cytoplasm .ccs-ribosome{position:absolute;width:5px;height:5px;border-radius:50%;background:radial-gradient(circle,#fcd34d,#d97706);box-shadow:0 0 6px rgba(245,158,11,.9);animation:riboFloat 3s ease-in-out infinite}
.lesson-custom-scope .bio-cytoplasm .ccs-ribosome.cr1{top:22%;left:36%}
.lesson-custom-scope .bio-cytoplasm .ccs-ribosome.cr2{bottom:18%;right:36%;animation-delay:.4s}
.lesson-custom-scope .bio-cytoplasm .ccs-ribosome.cr3{top:42%;left:10%;animation-delay:.8s}
.lesson-custom-scope .bio-cytoplasm .ccs-ribosome.cr4{bottom:42%;right:10%;animation-delay:1.2s}
.lesson-custom-scope .bio-cytoplasm .ccs-ribosome.cr5{top:12%;left:50%;animation-delay:1.6s}
.lesson-custom-scope .bio-cytoplasm .ccs-ribosome.cr6{bottom:12%;left:50%;animation-delay:2s}
.lesson-custom-scope .bio-cytoplasm .ccs-ribosome.cr7{top:60%;left:36%;animation-delay:2.4s}
.lesson-custom-scope .bio-cytoplasm .ccs-ribosome.cr8{top:32%;right:36%;animation-delay:2.8s}
@keyframes riboFloat{0%,100%{transform:translate(0,0)}50%{transform:translate(2px,-2px)}}

.lesson-custom-scope .bio-cytoplasm .ccs-particle{position:absolute;width:4px;height:4px;border-radius:50%;background:radial-gradient(circle,#c4b5fd,#6d28d9);box-shadow:0 0 6px rgba(139,92,246,.9);animation:hpFloat 5s ease-in-out infinite}
.lesson-custom-scope .bio-cytoplasm .ccs-particle.p1{top:70%;left:14%}
.lesson-custom-scope .bio-cytoplasm .ccs-particle.p2{bottom:8%;right:40%;animation-delay:1.5s}
.lesson-custom-scope .bio-cytoplasm .ccs-particle.p3{top:8%;right:34%;animation-delay:3s}

/* ═══════════ BANDS ═══════════ */
.lesson-custom-scope .bio-cytoplasm .band{padding:2rem 2rem;margin:1.75rem 0;border-radius:1.25rem}
.lesson-custom-scope .bio-cytoplasm .band-inner{width:100%;max-width:96rem;margin:0 auto}
.lesson-custom-scope .bio-cytoplasm .band-title{font-size:1.4rem;color:var(--em-d);margin:0 0 1rem;display:flex;align-items:center;gap:.6rem;font-weight:800}
.lesson-custom-scope .bio-cytoplasm .bi-ico{font-size:1.5rem}
.lesson-custom-scope .bio-cytoplasm .band-desc{font-size:1rem;color:#475569;margin:0 0 1.25rem;max-width:70rem}

/* ═══════════ OBJECTIVES ═══════════ */
.lesson-custom-scope .bio-cytoplasm .band-objectives{background:linear-gradient(135deg,#f0fdf4 0%,#ecfdf5 100%);border:1px solid rgba(5,150,105,.15)}
.lesson-custom-scope .bio-cytoplasm .obj-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1rem}
.lesson-custom-scope .bio-cytoplasm .obj-card{position:relative;background:#fff;border-radius:1rem;padding:1.25rem 1rem;text-align:center;border:2px solid rgba(5,150,105,.2);transition:transform .25s,box-shadow .25s}
.lesson-custom-scope .bio-cytoplasm .obj-card:hover{transform:translateY(-6px);box-shadow:0 14px 32px rgba(5,150,105,.18)}
.lesson-custom-scope .bio-cytoplasm .obj-num{position:absolute;top:-12px;right:-12px;width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,var(--em),var(--em-d));color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1rem;font-family:"Amiri Quran",serif;box-shadow:0 6px 16px rgba(5,150,105,.4);z-index:2}
.lesson-custom-scope .bio-cytoplasm .obj-shape{height:70px;display:flex;justify-content:center;align-items:center;margin-bottom:.75rem;position:relative}

/* Obj 1: membrane + nucleus + arrows */
.lesson-custom-scope .bio-cytoplasm .os-membrane{position:absolute;width:60px;height:60px;border-radius:50%;border:2.5px solid rgba(5,150,105,.6);background:radial-gradient(circle at 35% 30%,rgba(167,243,208,.4),rgba(52,211,153,.2));animation:membPulse 3s ease-in-out infinite}
@keyframes membPulse{0%,100%{box-shadow:0 0 0 0 rgba(5,150,105,.3)}50%{box-shadow:0 0 0 8px rgba(5,150,105,0)}}
.lesson-custom-scope .bio-cytoplasm .os-nucleus{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fcd34d,#b45309);box-shadow:0 0 10px rgba(212,175,55,.8);z-index:2}
.lesson-custom-scope .bio-cytoplasm .os-arrow{position:absolute;font-size:1rem;color:var(--gold);font-weight:800;animation:arrowPulse 1.5s ease-in-out infinite}
.lesson-custom-scope .bio-cytoplasm .os-arrow.a1{top:50%;left:5%;transform:translateY(-50%)}
@keyframes arrowPulse{0%,100%{opacity:.5;transform:scale(1)}50%{opacity:1;transform:scale(1.2)}}

/* Obj 2: pie chart mini */
.lesson-custom-scope .bio-cytoplasm .os-pie{position:relative;width:56px;height:56px}
.lesson-custom-scope .bio-cytoplasm .pie-slice{position:absolute;inset:0;border-radius:50%}
.lesson-custom-scope .bio-cytoplasm .pie-slice.water{background:conic-gradient(from 0deg,#0ea5e9 0deg 288deg,transparent 288deg 360deg);animation:pieWaterSpin 4s ease-in-out infinite}
.lesson-custom-scope .bio-cytoplasm .pie-slice.protein{background:conic-gradient(from 288deg,#10b981 0deg 54deg,transparent 54deg 360deg);animation:pieProtSpin 4s ease-in-out infinite}
.lesson-custom-scope .bio-cytoplasm .pie-slice.rest{background:conic-gradient(from 342deg,#f59e0b 0deg 18deg,transparent 18deg 360deg);animation:pieRestSpin 4s ease-in-out infinite}
@keyframes pieWaterSpin{0%,100%{opacity:.85}50%{opacity:1}}
@keyframes pieProtSpin{0%,100%{opacity:.85}50%{opacity:1}}
@keyframes pieRestSpin{0%,100%{opacity:.85}50%{opacity:1}}
.lesson-custom-scope .bio-cytoplasm .os-pie::before{content:'';position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:60%;height:60%;background:#fff;border-radius:50%;z-index:1}

/* Obj 3: ER network */
.lesson-custom-scope .bio-cytoplasm .os-er-net{position:relative;width:60px;height:60px}
.lesson-custom-scope .bio-cytoplasm .ern{position:absolute;background:linear-gradient(90deg,#5eead4,#0d9488);border-radius:3px;box-shadow:0 0 8px rgba(94,234,212,.5)}
.lesson-custom-scope .bio-cytoplasm .ern.n1{width:14px;height:14px;border-radius:50%;background:radial-gradient(circle,#5eead4,#0d9488);top:8px;left:8px}
.lesson-custom-scope .bio-cytoplasm .ern.n2{width:12px;height:12px;border-radius:50%;background:radial-gradient(circle,#5eead4,#0d9488);top:8px;right:8px}
.lesson-custom-scope .bio-cytoplasm .ern.n3{width:10px;height:10px;border-radius:50%;background:radial-gradient(circle,#5eead4,#0d9488);bottom:8px;left:50%;transform:translateX(-50%)}
.lesson-custom-scope .bio-cytoplasm .ern.n4{width:8px;height:8px;border-radius:50%;background:radial-gradient(circle,#5eead4,#0d9488);top:50%;left:6px;transform:translateY(-50%)}
.lesson-custom-scope .bio-cytoplasm .ern.n5{width:8px;height:8px;border-radius:50%;background:radial-gradient(circle,#5eead4,#0d9488);top:50%;right:6px;transform:translateY(-50%)}
.lesson-custom-scope .bio-cytoplasm .ern.n6{width:6px;height:6px;border-radius:50%;background:radial-gradient(circle,#5eead4,#0d9488);top:50%;left:50%;transform:translate(-50%,-50%)}
.lesson-custom-scope .bio-cytoplasm .ern.l1{width:22px;height:2px;top:16px;left:18px;transform:rotate(45deg)}
.lesson-custom-scope .bio-cytoplasm .ern.l2{width:22px;height:2px;top:44px;left:18px;transform:rotate(-45deg)}
.lesson-custom-scope .bio-cytoplasm .ern.l3{width:2px;height:22px;top:18px;left:28px}
.lesson-custom-scope .bio-cytoplasm .ern.l4{width:18px;height:2px;top:28px;left:22px;transform:rotate(-30deg);animation:ernFlicker 2s ease-in-out infinite}
@keyframes ernFlicker{0%,100%{opacity:.6}50%{opacity:1}}
.lesson-custom-scope .bio-cytoplasm .obj-text{font-size:.92rem;color:#334155;margin:0;line-height:1.7}

/* ═══════════ BOOK BAND ═══════════ */
.lesson-custom-scope .bio-cytoplasm .band-book{background:linear-gradient(135deg,#fef3c7 0%,#fde68a 100%);border:1px solid rgba(212,175,55,.4)}
.lesson-custom-scope .bio-cytoplasm .book-mark{position:relative;padding:1rem 3rem}
.lesson-custom-scope .bio-cytoplasm .book-mark.small{padding:.75rem 3rem}
.lesson-custom-scope .bio-cytoplasm .bm-quote{position:absolute;top:-.5rem;right:.5rem;font-size:3.5rem;color:rgba(212,175,55,.7);font-family:serif;line-height:1}
.lesson-custom-scope .bio-cytoplasm .bm-quote.close{top:auto;bottom:-1.5rem;right:auto;left:.5rem}

/* ═══════════ COMPOSITION ═══════════ */
.lesson-custom-scope .bio-cytoplasm .band-composition{background:linear-gradient(135deg,#eff6ff 0%,#e0f2fe 50%,#ecfdf5 100%);border:1px solid rgba(14,165,233,.25)}
.lesson-custom-scope .bio-cytoplasm .composition-grid{display:grid;grid-template-columns:1fr 2fr;gap:2rem;align-items:center;margin-top:1rem}

.lesson-custom-scope .bio-cytoplasm .comp-pie{display:flex;justify-content:center}
.lesson-custom-scope .bio-cytoplasm .pie-visual{position:relative;width:220px;height:220px}
.lesson-custom-scope .bio-cytoplasm .pie-ring{position:absolute;inset:0;border-radius:50%;background:conic-gradient(from -90deg,#0ea5e9 0deg 288deg,#10b981 288deg 342deg,#f59e0b 342deg 360deg);box-shadow:0 8px 30px rgba(15,23,42,.15),inset 0 0 30px rgba(0,0,0,.1);animation:pieSpin 20s linear infinite}
@keyframes pieSpin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
.lesson-custom-scope .bio-cytoplasm .pie-ring::after{content:'';position:absolute;inset:40px;background:#fff;border-radius:50%;box-shadow:inset 0 2px 12px rgba(15,23,42,.1)}

.lesson-custom-scope .bio-cytoplasm .pie-wedge{position:absolute;inset:0}
.lesson-custom-scope .bio-cytoplasm .wedge-label{position:absolute;font-weight:800;font-size:1.05rem;color:#fff;text-shadow:0 2px 6px rgba(0,0,0,.4);font-family:"Courier New",monospace}
.lesson-custom-scope .bio-cytoplasm .wl-water{top:20%;left:20%}
.lesson-custom-scope .bio-cytoplasm .wl-protein{top:50%;right:12%}
.lesson-custom-scope .bio-cytoplasm .wl-rest{top:75%;right:32%;font-size:.85rem}
.lesson-custom-scope .bio-cytoplasm .wedge-name{position:absolute;font-size:.78rem;color:#fff;text-shadow:0 2px 6px rgba(0,0,0,.5);font-weight:600}
.lesson-custom-scope .bio-cytoplasm .wn-water{top:30%;left:22%}

.lesson-custom-scope .bio-cytoplasm .pie-center{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);z-index:3;text-align:center}
.lesson-custom-scope .bio-cytoplasm .pc-inner{width:80px;height:80px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#f0fdf4,#dcfce7);box-shadow:inset 0 2px 8px rgba(5,150,105,.2)}
.lesson-custom-scope .bio-cytoplasm .pc-label{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:.75rem;font-weight:700;color:var(--em-d);white-space:nowrap}

.lesson-custom-scope .bio-cytoplasm .comp-bars{display:flex;flex-direction:column;gap:1rem}
.lesson-custom-scope .bio-cytoplasm .comp-row{display:flex;flex-direction:column;gap:.4rem}
.lesson-custom-scope .bio-cytoplasm .comp-label{display:flex;align-items:center;gap:.5rem;font-weight:700;color:var(--em-d);font-size:.95rem}
.lesson-custom-scope .bio-cytoplasm .comp-dot{width:14px;height:14px;border-radius:4px;box-shadow:0 2px 6px rgba(15,23,42,.2)}
.lesson-custom-scope .bio-cytoplasm .water-dot{background:linear-gradient(135deg,#38bdf8,#0ea5e9)}
.lesson-custom-scope .bio-cytoplasm .protein-dot{background:linear-gradient(135deg,#34d399,#10b981)}
.lesson-custom-scope .bio-cytoplasm .rest-dot{background:linear-gradient(135deg,#fcd34d,#f59e0b)}
.lesson-custom-scope .bio-cytoplasm .comp-bar-track{height:24px;background:rgba(148,163,184,.15);border-radius:12px;overflow:hidden;position:relative;box-shadow:inset 0 2px 6px rgba(15,23,42,.08)}
.lesson-custom-scope .bio-cytoplasm .comp-bar-fill{height:100%;width:var(--w);border-radius:12px;display:flex;align-items:center;justify-content:flex-start;padding:0 .75rem;animation:barGrow 1.5s ease-out both;position:relative}
.lesson-custom-scope .bio-cytoplasm .water-fill{background:linear-gradient(90deg,#38bdf8,#0284c7);box-shadow:inset 0 -2px 0 rgba(0,0,0,.1)}
.lesson-custom-scope .bio-cytoplasm .protein-fill{background:linear-gradient(90deg,#34d399,#059669);box-shadow:inset 0 -2px 0 rgba(0,0,0,.1)}
.lesson-custom-scope .bio-cytoplasm .rest-fill{background:linear-gradient(90deg,#fcd34d,#d97706);box-shadow:inset 0 -2px 0 rgba(0,0,0,.1)}
.lesson-custom-scope .bio-cytoplasm .cbf-value{color:#fff;font-weight:800;font-size:.9rem;text-shadow:0 1px 3px rgba(0,0,0,.3);font-family:"Courier New",monospace}
@keyframes barGrow{from{width:0}to{width:var(--w)}}

/* ═══════════ SPLIT (living vs non-living) ═══════════ */
.lesson-custom-scope .bio-cytoplasm .band-split{background:linear-gradient(135deg,#f0fdf4 0%,#e0e7ff 50%,#fef3c7 100%);border:1px solid rgba(139,92,246,.2)}
.lesson-custom-scope .bio-cytoplasm .split-visual{display:grid;grid-template-columns:1fr auto 1fr;gap:1.25rem;align-items:stretch;margin-top:1rem}

.lesson-custom-scope .bio-cytoplasm .split-side{background:#fff;border-radius:1.25rem;padding:1.25rem;border:2px solid;transition:transform .25s;display:flex;flex-direction:column}
.lesson-custom-scope .bio-cytoplasm .split-side:hover{transform:translateY(-6px);box-shadow:0 14px 32px rgba(15,23,42,.12)}
.lesson-custom-scope .bio-cytoplasm .living-side{border-color:rgba(5,150,105,.4)}
.lesson-custom-scope .bio-cytoplasm .dead-side{border-color:rgba(139,92,246,.4)}

.lesson-custom-scope .bio-cytoplasm .split-badge{display:inline-block;padding:.35rem 1rem;border-radius:999px;font-size:.85rem;font-weight:800;color:#fff;margin-bottom:1rem;align-self:flex-start}
.lesson-custom-scope .bio-cytoplasm .living-side .split-badge{background:linear-gradient(135deg,var(--em),var(--em-d))}
.lesson-custom-scope .bio-cytoplasm .dead-side .split-badge{background:linear-gradient(135deg,var(--violet),#6d28d9)}

.lesson-custom-scope .bio-cytoplasm .split-visual-area{height:180px;display:grid;grid-template-columns:1fr 1fr;gap:.75rem;padding:.5rem;background:linear-gradient(135deg,#f8fafc,#f1f5f9);border-radius:.75rem;margin-bottom:.75rem}

.lesson-custom-scope .bio-cytoplasm .living-org{display:flex;align-items:center;justify-content:center;position:relative}
.lesson-custom-scope .bio-cytoplasm .lo-mito{width:44px;height:20px;border-radius:10px;background:linear-gradient(135deg,#0ea5e9,#0369a1);box-shadow:inset 0 -3px 8px rgba(3,105,161,.3),0 4px 10px rgba(3,105,161,.4);position:relative;overflow:hidden;animation:mitoFloat 3s ease-in-out infinite}
.lesson-custom-scope .bio-cytoplasm .lo-cristae{position:absolute;width:2px;height:14px;background:rgba(255,255,255,.6);border-radius:1px}
.lesson-custom-scope .bio-cytoplasm .lo-cristae.c1{top:3px;left:12px}
.lesson-custom-scope .bio-cytoplasm .lo-cristae.c2{top:3px;left:26px}

.lesson-custom-scope .bio-cytoplasm .ribo-a{display:flex;flex-wrap:wrap;gap:3px;justify-content:center;width:44px}
.lesson-custom-scope .bio-cytoplasm .lo-ribo-dot{width:9px;height:9px;border-radius:50%;background:radial-gradient(circle,#fcd34d,#d97706);box-shadow:0 0 6px rgba(245,158,11,.8);animation:riboFloat 2s ease-in-out infinite}
.lesson-custom-scope .bio-cytoplasm .lo-ribo-dot:nth-child(2){animation-delay:.3s}
.lesson-custom-scope .bio-cytoplasm .lo-ribo-dot:nth-child(3){animation-delay:.6s}
.lesson-custom-scope .bio-cytoplasm .lo-ribo-dot:nth-child(4){animation-delay:.9s}

.lesson-custom-scope .bio-cytoplasm .golgi-a{display:flex;flex-direction:column;gap:3px;align-items:center}
.lesson-custom-scope .bio-cytoplasm .lo-golgi{height:5px;background:linear-gradient(90deg,#a78bfa,#6d28d9);border-radius:3px}
.lesson-custom-scope .bio-cytoplasm .lo-golgi.s1{width:44px}
.lesson-custom-scope .bio-cytoplasm .lo-golgi.s2{width:36px}
.lesson-custom-scope .bio-cytoplasm .lo-golgi.s3{width:28px}

.lesson-custom-scope .bio-cytoplasm .er-a{display:flex;flex-direction:column;gap:3px;align-items:center}
.lesson-custom-scope .bio-cytoplasm .lo-er{height:4px;background:linear-gradient(90deg,#5eead4,#0d9488);border-radius:2px}
.lesson-custom-scope .bio-cytoplasm .lo-er.t1{width:44px}
.lesson-custom-scope .bio-cytoplasm .lo-er.t2{width:32px;margin-left:8px}
.lesson-custom-scope .bio-cytoplasm .lo-er.t3{width:38px;margin-right:6px}

.lesson-custom-scope .bio-cytoplasm .split-note{display:flex;align-items:center;gap:.6rem;padding:.6rem .85rem;background:rgba(5,150,105,.08);border-radius:.75rem}
.lesson-custom-scope .bio-cytoplasm .dead-side .split-note{background:rgba(139,92,246,.08)}
.lesson-custom-scope .bio-cytoplasm .sn-ico{font-size:1.4rem}
.lesson-custom-scope .bio-cytoplasm .split-note p{margin:0;font-size:.9rem;font-weight:700;color:var(--em-d)}
.lesson-custom-scope .bio-cytoplasm .dead-side .split-note p{color:#6d28d9}

.lesson-custom-scope .bio-cytoplasm .dead-particle{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.35rem}
.lesson-custom-scope .bio-cytoplasm .dp-shape{width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ddd6fe,#8b5cf6);box-shadow:0 4px 10px rgba(139,92,246,.4);animation:dpFloat 3s ease-in-out infinite}
.lesson-custom-scope .bio-cytoplasm .dp-shape.s2{width:22px;height:22px;border-radius:30% 70% 70% 30%;animation-delay:.4s}
.lesson-custom-scope .bio-cytoplasm .dp-shape.s3{width:20px;height:20px;border-radius:50% 20% 50% 20%;animation-delay:.8s}
.lesson-custom-scope .bio-cytoplasm .dp-shape.s4{width:24px;height:18px;border-radius:50%;animation-delay:1.2s}
.lesson-custom-scope .bio-cytoplasm .dp-shape.s5{width:18px;height:18px;border-radius:50% 30% 50% 30%;animation-delay:1.6s}
@keyframes dpFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
.lesson-custom-scope .bio-cytoplasm .dp-label{font-size:.7rem;font-weight:700;color:#6d28d9}

.lesson-custom-scope .bio-cytoplasm .split-vs{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.5rem}
.lesson-custom-scope .bio-cytoplasm .vs-line{width:2px;height:40px;background:linear-gradient(180deg,transparent,var(--gold),transparent)}
.lesson-custom-scope .bio-cytoplasm .vs-diamond{width:60px;height:60px;background:linear-gradient(135deg,var(--gold),var(--amber));transform:rotate(45deg);display:flex;align-items:center;justify-content:center;border-radius:8px;box-shadow:0 8px 20px rgba(212,175,55,.4)}
.lesson-custom-scope .bio-cytoplasm .vs-diamond span{transform:rotate(-45deg);color:#451a03;font-weight:800;font-size:.85rem}

/* ═══════════ ER NETWORK ═══════════ */
.lesson-custom-scope .bio-cytoplasm .band-er{background:linear-gradient(135deg,#0f172a 0%,#134e4a 60%,#0f766e 100%);color:#fff;border:1px solid rgba(94,234,212,.3);box-shadow:0 20px 50px rgba(15,23,42,.4)}
.lesson-custom-scope .bio-cytoplasm .band-er .band-title{color:#5eead4}
.lesson-custom-scope .bio-cytoplasm .band-er .band-desc{color:rgba(255,255,255,.85)}

.lesson-custom-scope .bio-cytoplasm .er-visual{display:grid;grid-template-columns:2fr 1fr;gap:2rem;align-items:center;margin-top:1rem}

.lesson-custom-scope .bio-cytoplasm .er-cell{position:relative;width:100%;max-width:420px;aspect-ratio:1;margin:0 auto}
.lesson-custom-scope .bio-cytoplasm .er-outer{position:absolute;inset:0;border-radius:50%;border:3px dashed rgba(94,234,212,.7);background:radial-gradient(circle at 35% 30%,rgba(94,234,212,.15),rgba(13,148,136,.2));box-shadow:0 0 60px rgba(94,234,212,.4),inset 0 0 60px rgba(94,234,212,.15);animation:membPulse 4s ease-in-out infinite}

.lesson-custom-scope .bio-cytoplasm .er-nucleus{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:80px;height:80px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fcd34d,#b45309);box-shadow:0 0 40px rgba(212,175,55,.8),inset -6px -6px 16px rgba(120,53,15,.5);animation:nucPulse 3s ease-in-out infinite;z-index:3}
.lesson-custom-scope .bio-cytoplasm .er-nucleolus{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#7c2d12,#451a03);box-shadow:0 0 12px rgba(69,26,3,.9)}

.lesson-custom-scope .bio-cytoplasm .er-network{position:absolute;inset:0}
.lesson-custom-scope .bio-cytoplasm .er-tube{position:absolute;background:linear-gradient(90deg,rgba(94,234,212,.9),rgba(13,148,136,.9));border-radius:4px;box-shadow:0 0 10px rgba(94,234,212,.6);animation:erTubeFlow 3s ease-in-out infinite}
.lesson-custom-scope .bio-cytoplasm .er-tube.t1{width:140px;height:4px;top:15%;left:10%;transform:rotate(15deg)}
.lesson-custom-scope .bio-cytoplasm .er-tube.t2{width:150px;height:4px;top:22%;right:8%;transform:rotate(-12deg);animation-delay:.3s}
.lesson-custom-scope .bio-cytoplasm .er-tube.t3{width:120px;height:4px;top:38%;left:5%;transform:rotate(-8deg);animation-delay:.6s}
.lesson-custom-scope .bio-cytoplasm .er-tube.t4{width:130px;height:4px;top:45%;right:6%;transform:rotate(10deg);animation-delay:.9s}
.lesson-custom-scope .bio-cytoplasm .er-tube.t5{width:110px;height:4px;top:62%;left:8%;transform:rotate(20deg);animation-delay:1.2s}
.lesson-custom-scope .bio-cytoplasm .er-tube.t6{width:140px;height:4px;bottom:18%;right:10%;transform:rotate(-15deg);animation-delay:1.5s}
.lesson-custom-scope .bio-cytoplasm .er-tube.t7{width:4px;height:100px;top:15%;left:18%;transform:rotate(-5deg);animation-delay:1.8s}
.lesson-custom-scope .bio-cytoplasm .er-tube.t8{width:4px;height:110px;top:20%;right:18%;transform:rotate(6deg);animation-delay:2.1s}
.lesson-custom-scope .bio-cytoplasm .er-tube.t9{width:4px;height:90px;bottom:15%;left:22%;transform:rotate(3deg);animation-delay:2.4s}
.lesson-custom-scope .bio-cytoplasm .er-tube.t10{width:4px;height:95px;bottom:18%;right:24%;transform:rotate(-4deg);animation-delay:2.7s}
@keyframes erTubeFlow{0%,100%{opacity:.6;box-shadow:0 0 10px rgba(94,234,212,.6)}50%{opacity:1;box-shadow:0 0 20px rgba(94,234,212,1)}}

.lesson-custom-scope .bio-cytoplasm .er-vesicle{position:absolute;border-radius:50%;background:radial-gradient(circle at 35% 30%,#7dd3fc,#0ea5e9);box-shadow:0 0 12px rgba(125,211,252,.9);animation:erVesicleFloat 4s ease-in-out infinite}
.lesson-custom-scope .bio-cytoplasm .er-vesicle.v1{width:14px;height:14px;top:14%;right:34%}
.lesson-custom-scope .bio-cytoplasm .er-vesicle.v2{width:12px;height:12px;top:30%;left:22%;animation-delay:.5s}
.lesson-custom-scope .bio-cytoplasm .er-vesicle.v3{width:16px;height:16px;bottom:26%;right:22%;animation-delay:1s}
.lesson-custom-scope .bio-cytoplasm .er-vesicle.v4{width:10px;height:10px;top:60%;left:14%;animation-delay:1.5s}
.lesson-custom-scope .bio-cytoplasm .er-vesicle.v5{width:13px;height:13px;top:24%;left:44%;animation-delay:2s}
.lesson-custom-scope .bio-cytoplasm .er-vesicle.v6{width:11px;height:11px;bottom:22%;left:36%;animation-delay:2.5s}
@keyframes erVesicleFloat{0%,100%{transform:translate(0,0)}50%{transform:translate(6px,-6px)}}

.lesson-custom-scope .bio-cytoplasm .er-ribosome{position:absolute;width:6px;height:6px;border-radius:50%;background:radial-gradient(circle,#fcd34d,#d97706);box-shadow:0 0 8px rgba(245,158,11,.9);animation:riboFloat 3s ease-in-out infinite}
.lesson-custom-scope .bio-cytoplasm .er-ribosome.er-r1{top:20%;left:30%}
.lesson-custom-scope .bio-cytoplasm .er-ribosome.er-r2{top:32%;right:26%;animation-delay:.4s}
.lesson-custom-scope .bio-cytoplasm .er-ribosome.er-r3{top:52%;left:18%;animation-delay:.8s}
.lesson-custom-scope .bio-cytoplasm .er-ribosome.er-r4{top:58%;right:16%;animation-delay:1.2s}
.lesson-custom-scope .bio-cytoplasm .er-ribosome.er-r5{bottom:22%;left:26%;animation-delay:1.6s}
.lesson-custom-scope .bio-cytoplasm .er-ribosome.er-r6{bottom:30%;right:32%;animation-delay:2s}
.lesson-custom-scope .bio-cytoplasm .er-ribosome.er-r7{top:38%;left:40%;animation-delay:2.4s}
.lesson-custom-scope .bio-cytoplasm .er-ribosome.er-r8{bottom:38%;right:40%;animation-delay:2.8s}

.lesson-custom-scope .bio-cytoplasm .er-connect{position:absolute;display:flex;flex-direction:column;align-items:center;gap:.35rem;font-size:.8rem;color:#5eead4;font-weight:700}
.lesson-custom-scope .bio-cytoplasm .membrane-connect{top:-28px;left:20%}
.lesson-custom-scope .bio-cytoplasm .nucleus-connect{top:50%;right:-32px;transform:translateY(-50%)}
.lesson-custom-scope .bio-cytoplasm .er-connect span:first-child{font-size:1.4rem;animation:arrowPulse 1.5s ease-in-out infinite}
.lesson-custom-scope .bio-cytoplasm .conn-label{font-size:.7rem;background:rgba(94,234,212,.15);padding:.15rem .5rem;border-radius:6px;white-space:nowrap}

.lesson-custom-scope .bio-cytoplasm .er-functions{display:flex;flex-direction:column;gap:.85rem}
.lesson-custom-scope .bio-cytoplasm .erf-card{display:flex;align-items:center;gap:.85rem;padding:1rem 1.25rem;background:rgba(255,255,255,.08);border:1px solid rgba(94,234,212,.3);border-radius:1rem;backdrop-filter:blur(6px);transition:transform .25s,background .25s}
.lesson-custom-scope .bio-cytoplasm .erf-card:hover{transform:translateX(-6px);background:rgba(255,255,255,.15)}
.lesson-custom-scope .bio-cytoplasm .erf-ico{font-size:1.8rem}
.lesson-custom-scope .bio-cytoplasm .erf-card h4{margin:0;font-size:1.05rem;font-weight:800;color:#fff}

/* ═══════════ ER TYPES (branching) ═══════════ */
.lesson-custom-scope .bio-cytoplasm .band-er-types{background:linear-gradient(135deg,#f0fdfa 0%,#dbeafe 50%,#ede9fe 100%);border:1px solid rgba(13,148,136,.2)}
.lesson-custom-scope .bio-cytoplasm .branching{position:relative;width:100%;max-width:520px;height:280px;margin:1rem auto 0}
.lesson-custom-scope .bio-cytoplasm .branching-center{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);text-align:center;z-index:3}
.lesson-custom-scope .bio-cytoplasm .bc-nucleus{width:70px;height:70px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fcd34d,#b45309);box-shadow:0 0 30px rgba(212,175,55,.8),inset -5px -5px 14px rgba(120,53,15,.5);animation:nucPulse 3s ease-in-out infinite}
.lesson-custom-scope .bio-cytoplasm .bc-label{margin-top:.35rem;font-size:.85rem;font-weight:800;color:var(--em-d)}

.lesson-custom-scope .bio-cytoplasm .branch-line{position:absolute;background:linear-gradient(90deg,#5eead4,#0d9488);border-radius:2px;animation:branchDraw 1.5s ease-out both}
.lesson-custom-scope .bio-cytoplasm .bl1{top:50%;left:50%;width:120px;height:3px;transform-origin:left center;transform:translate(-100%,-50%) rotate(-40deg)}
.lesson-custom-scope .bio-cytoplasm .bl2{top:50%;left:50%;width:120px;height:3px;transform-origin:left center;transform:translate(-100%,-50%) rotate(40deg)}
.lesson-custom-scope .bio-cytoplasm .bl3{top:50%;left:50%;width:120px;height:3px;transform-origin:left center;transform:translate(-100%,-50%) rotate(-75deg)}
.lesson-custom-scope .bio-cytoplasm .bl4{top:50%;left:50%;width:120px;height:3px;transform-origin:left center;transform:translate(-100%,-50%) rotate(75deg)}
.lesson-custom-scope .bio-cytoplasm .bl5{top:50%;left:50%;width:120px;height:3px;transform-origin:left center;transform:translate(-100%,-50%) rotate(-10deg)}
.lesson-custom-scope .bio-cytoplasm .bl6{top:50%;left:50%;width:120px;height:3px;transform-origin:left center;transform:translate(-100%,-50%) rotate(10deg)}
@keyframes branchDraw{from{transform:translate(-100%,-50%) scaleX(0)}}

.lesson-custom-scope .bio-cytoplasm .branch-tip{position:absolute;width:20px;height:20px;border-radius:50%;background:radial-gradient(circle,#5eead4,#0d9488);box-shadow:0 0 14px rgba(94,234,212,.9);animation:pseudoPulse 3s ease-in-out infinite}
.lesson-custom-scope .bio-cytoplasm .branch-tip.t1{top:14%;left:14%;animation-delay:0s}
.lesson-custom-scope .bio-cytoplasm .branch-tip.t2{top:14%;right:14%;animation-delay:.3s}
.lesson-custom-scope .bio-cytoplasm .branch-tip.t3{bottom:20%;left:8%;animation-delay:.6s}
.lesson-custom-scope .bio-cytoplasm .branch-tip.t4{bottom:20%;right:8%;animation-delay:.9s}
.lesson-custom-scope .bio-cytoplasm .branch-tip.t5{top:50%;left:4%;transform:translateY(-50%);animation-delay:1.2s}
.lesson-custom-scope .bio-cytoplasm .branch-tip.t6{top:50%;right:4%;transform:translateY(-50%);animation-delay:1.5s}
@keyframes pseudoPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.15)}}

.lesson-custom-scope .bio-cytoplasm .branch-caption{position:absolute;bottom:0;left:50%;transform:translateX(-50%);text-align:center}
.lesson-custom-scope .bio-cytoplasm .bc-text{display:inline-block;padding:.4rem 1rem;background:#fff;border:2px solid rgba(13,148,136,.4);border-radius:999px;font-size:.85rem;font-weight:800;color:var(--em-d);box-shadow:0 4px 12px rgba(15,23,42,.1)}

/* ═══════════ TRUE/FALSE ═══════════ */
.lesson-custom-scope .bio-cytoplasm .band-tf{background:linear-gradient(135deg,#f0fdf4 0%,#ecfdf5 100%);border:1px solid rgba(5,150,105,.15)}
.lesson-custom-scope .bio-cytoplasm .tf-duo{display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-top:.75rem}
.lesson-custom-scope .bio-cytoplasm .tf-half{display:flex}

/* ═══════════ QUIZ / WRITE ═══════════ */
.lesson-custom-scope .bio-cytoplasm .band-quiz{background:linear-gradient(135deg,#eff6ff 0%,#dbeafe 100%);border:1px solid rgba(14,165,233,.2)}
.lesson-custom-scope .bio-cytoplasm .quiz-stack{display:grid;gap:1rem}
.lesson-custom-scope .bio-cytoplasm .band-write{background:linear-gradient(135deg,#fef3c7 0%,#fde68a 100%);border:1px solid rgba(212,175,55,.4)}

/* ═══════════ CLOSING ═══════════ */
.lesson-custom-scope .bio-cytoplasm .closing{position:relative;text-align:center;padding:3rem 2rem;background:linear-gradient(135deg,#0ea5e9 0%,#0d9488 40%,#047857 100%);color:#fef3c7;overflow:hidden;margin-top:2rem}
.lesson-custom-scope .bio-cytoplasm .closing-bubbles{position:absolute;inset:0;pointer-events:none}
.lesson-custom-scope .bio-cytoplasm .cb{position:absolute;width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.5),transparent 70%);animation:cbFloat 6s ease-in-out infinite}
.lesson-custom-scope .bio-cytoplasm .cb:nth-child(1){top:10%;left:5%;animation-delay:0s;width:30px;height:30px}
.lesson-custom-scope .bio-cytoplasm .cb:nth-child(2){top:25%;left:15%;animation-delay:.5s;width:15px;height:15px}
.lesson-custom-scope .bio-cytoplasm .cb:nth-child(3){top:60%;left:8%;animation-delay:1s}
.lesson-custom-scope .bio-cytoplasm .cb:nth-child(4){top:80%;left:22%;animation-delay:1.5s;width:25px;height:25px}
.lesson-custom-scope .bio-cytoplasm .cb:nth-child(5){top:15%;right:12%;animation-delay:2s}
.lesson-custom-scope .bio-cytoplasm .cb:nth-child(6){top:40%;right:8%;animation-delay:2.5s;width:35px;height:35px}
.lesson-custom-scope .bio-cytoplasm .cb:nth-child(7){top:70%;right:18%;animation-delay:3s;width:22px;height:22px}
.lesson-custom-scope .bio-cytoplasm .cb:nth-child(8){top:30%;left:42%;animation-delay:3.5s}
.lesson-custom-scope .bio-cytoplasm .cb:nth-child(9){top:60%;right:40%;animation-delay:4s;width:18px;height:18px}
.lesson-custom-scope .bio-cytoplasm .cb:nth-child(10){top:85%;right:45%;animation-delay:4.5s}
.lesson-custom-scope .bio-cytoplasm .cb:nth-child(11){top:20%;left:60%;animation-delay:5s;width:28px;height:28px}
.lesson-custom-scope .bio-cytoplasm .cb:nth-child(12){top:75%;left:55%;animation-delay:5.5s}
@keyframes cbFloat{0%,100%{transform:translateY(0) scale(1);opacity:.5}50%{transform:translateY(-15px) scale(1.15);opacity:1}}

.lesson-custom-scope .bio-cytoplasm .closing-content{position:relative;z-index:2}
.lesson-custom-scope .bio-cytoplasm .closing-icon{font-size:3.5rem;margin-bottom:.5rem;display:inline-block;animation:closingFloat 3s ease-in-out infinite}
@keyframes closingFloat{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-8px) rotate(8deg)}}
.lesson-custom-scope .bio-cytoplasm .closing-text{font-size:1.35rem;font-weight:800}
.lesson-custom-scope .bio-cytoplasm .closing-sub{font-size:1rem;opacity:.9;margin-top:.35rem}

/* ═══════════ RESPONSIVE ═══════════ */
@media(max-width:1024px){
  .lesson-custom-scope .bio-cytoplasm .hero{grid-template-columns:1fr;gap:1.5rem;padding:2rem 1.25rem}
  .lesson-custom-scope .bio-cytoplasm .hero-title{justify-content:center;font-size:2.4rem}
  .lesson-custom-scope .bio-cytoplasm .hero-sub{text-align:center}
  .lesson-custom-scope .bio-cytoplasm .hero-meta{justify-content:center}
  .lesson-custom-scope .bio-cytoplasm .cell-cross-section{width:200px;height:200px}
  .lesson-custom-scope .bio-cytoplasm .obj-grid{grid-template-columns:1fr}
  .lesson-custom-scope .bio-cytoplasm .composition-grid{grid-template-columns:1fr;gap:1.25rem}
  .lesson-custom-scope .bio-cytoplasm .split-visual{grid-template-columns:1fr}
  .lesson-custom-scope .bio-cytoplasm .split-vs{flex-direction:row}
  .lesson-custom-scope .bio-cytoplasm .vs-line{width:40px;height:2px;background:linear-gradient(90deg,transparent,var(--gold),transparent)}
  .lesson-custom-scope .bio-cytoplasm .er-visual{grid-template-columns:1fr;gap:1.25rem}
  .lesson-custom-scope .bio-cytoplasm .tf-duo{grid-template-columns:1fr}
  .lesson-custom-scope .bio-cytoplasm .band{padding:1.25rem 1rem}
  .lesson-custom-scope .bio-cytoplasm .book-mark{padding:.75rem 2rem}
  .lesson-custom-scope .bio-cytoplasm .branching{height:220px}
}`;

const payload = JSON.stringify({
  version: 1, blocks,
  layout: { html, css },
  i18n: { ar: { blocks, layout: { html, css } } }
});

(async () => {
  const id = 'lesson-g12-bio-1-1-07';
  const [r] = await db.query(
    `UPDATE school_lessons SET content_json = ?, content_json_published = ?,
       status = 'published', has_custom_layout = 1, exercise_block_count = 14,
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
