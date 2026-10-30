require('dotenv').config();
const db = require('../config/database');

const blocks = [
  // ── Book text, verbatim from ص 9 ─────────────────────────────
  { id: 'book1', type: 'custom.callout', props: {
    kind: 'info',
    text: 'تباين الخلايا في الحجم، وعلى سبيل المثال يصل قطر بيضة الضفدع الى ( 1 ملم ) وهي من الكبر بحيث يمكن ان ترى بالعين المجردة، ولكن معظم الخلايا تكون اصغر بكثير من ( 1 ملم ) فبيضة الانسان على سبيل المثال لايتجاوز قطرها ( 100 مايكرومتر ) وهناك من الخلايا مايكون اقل من ذلك ( شكل 1 - 3 ).'
  }},
  { id: 'book2', type: 'custom.callout', props: {
    kind: 'tip',
    text: 'كما تملك الخلايا تخصصات معينة يراد منها زيادة الكفاءة في انجاز الوظائف المختلفة وسيرد ذلك في الفصل الخاص بالنمو في هذا الكتاب.'
  }},
  { id: 'book3', type: 'custom.callout', props: {
    kind: 'info',
    text: 'نحتاج الى المجهر لترى الخلايا والكائنات الحية المجهرية ( الدقيقة )، والخلايا يمكن ان ترى بالمجهر الضوئي ولكن تفاصيل مكوناتها وعلى سبيل المثال عضيات الخلية تحتاج الى استخدام المجهر الالكتروني لمشاهدتها وكذلك لمشاهدة الفيروسات ( الروائح ) والجزيئات العضوية.'
  }},

  // ── Exercises ────────────────────────────────────────────────
  { id: 'tf1', type: 'custom.trueFalse', props: {
    question: 'يصل قطر بيضة الضفدع الى ( 1 ملم ).',
    answer: true,
    explanation: 'صحيح — بيضة الضفدع من الكبر بحيث يمكن ان ترى بالعين المجردة.'
  }},
  { id: 'tf2', type: 'custom.trueFalse', props: {
    question: 'معظم الخلايا كبيرة بحيث يمكن رؤيتها بالعين المجردة.',
    answer: false,
    explanation: 'خطأ — معظم الخلايا تكون اصغر بكثير من ( 1 ملم ).'
  }},
  { id: 'tf3', type: 'custom.trueFalse', props: {
    question: 'لايتجاوز قطر بيضة الانسان ( 100 مايكرومتر ).',
    answer: true,
    explanation: 'صحيح — فبيضة الانسان على سبيل المثال لايتجاوز قطرها ( 100 مايكرومتر ).'
  }},
  { id: 'tf4', type: 'custom.trueFalse', props: {
    question: 'يمكن رؤية عضيات الخلية بالمجهر الضوئي فقط.',
    answer: false,
    explanation: 'خطأ — تفاصيل مكونات الخلية وعضياتها تحتاج الى استخدام المجهر الالكتروني.'
  }},
  { id: 'q1', type: 'custom.quiz', props: {
    question: 'ما قطر بيضة الضفدع تقريباً؟',
    options: ['100 مايكرومتر', '1 ملم', '10 مايكرومتر', '1 سم'],
    answerIndex: 1,
    explanation: 'يصل قطر بيضة الضفدع الى ( 1 ملم ).'
  }},
  { id: 'q2', type: 'custom.quiz', props: {
    question: 'ما قطر بيضة الانسان؟',
    options: ['1 ملم', 'لايتجاوز 100 مايكرومتر', '1 سم', '10 ملم'],
    answerIndex: 1,
    explanation: 'بيضة الانسان لايتجاوز قطرها ( 100 مايكرومتر ).'
  }},
  { id: 'q3', type: 'custom.quiz', props: {
    question: 'لماذا نحتاج الى المجهر؟',
    options: [
      'لرؤية الكائنات الكبيرة',
      'لرؤية الخلايا والكائنات الحية المجهرية ( الدقيقة )',
      'لرؤية النباتات فقط',
      'لرؤية الحيوانات البحرية'
    ],
    answerIndex: 1,
    explanation: 'نحتاج الى المجهر لترى الخلايا والكائنات الحية المجهرية ( الدقيقة ).'
  }},
  { id: 'q4', type: 'custom.quiz', props: {
    question: 'لمشاهدة عضيات الخلية وتفاصيل مكوناتها نحتاج الى:',
    options: ['العين المجردة', 'المجهر الضوئي فقط', 'المجهر الالكتروني', 'المكبر اليدوي'],
    answerIndex: 2,
    explanation: 'تفاصيل مكونات الخلية تحتاج الى استخدام المجهر الالكتروني لمشاهدتها.'
  }},
  { id: 'w', type: 'custom.writing', props: {
    prompt: 'اذكر مثالاً على خلية يمكن رؤيتها بالعين المجردة، ومثالاً على خلية تحتاج الى مجهر لرؤيتها.',
    hint: 'مثال: بيضة الضفدع ... بيضة الانسان ...',
    sample: 'بيضة الضفدع يمكن رؤيتها بالعين المجردة حيث يصل قطرها الى 1 ملم، أما بيضة الانسان لايتجاوز قطرها 100 مايكرومتر فتحتاج الى مجهر لرؤيتها.',
    minLength: 40, maxLength: 400, rows: 4
  }},
  { id: 'div', type: 'divider' }
];

// ═══════════════════════════════════════════════════════════════
//  HTML — full-width layout, side to side
// ═══════════════════════════════════════════════════════════════
const html = `<div class="bio-size">

  <!-- ══════════════════════════════════════════════════════════ -->
  <!-- HERO — full-bleed banner                                   -->
  <!-- ══════════════════════════════════════════════════════════ -->
  <header class="hero">
    <div class="hero-stars">
      <span class="st s1"></span><span class="st s2"></span><span class="st s3"></span>
      <span class="st s4"></span><span class="st s5"></span><span class="st s6"></span>
      <span class="st s7"></span><span class="st s8"></span><span class="st s9"></span>
      <span class="st s10"></span><span class="st s11"></span><span class="st s12"></span>
      <span class="st s13"></span><span class="st s14"></span><span class="st s15"></span>
      <span class="st s16"></span><span class="st s17"></span><span class="st s18"></span>
    </div>

    <div class="hero-left">
      <div class="chapter-badge">
        <span class="badge-dot"></span>
        الفصل الأول · الدرس 4
      </div>
      <h1 class="hero-title">
        <span class="word w1">حجم</span>
        <span class="word w2">الخلية</span>
      </h1>
      <p class="hero-sub">من بيضة ضفدع ترى بالعين المجردة... إلى تفاصيل لا يراها إلا المجهر الإلكتروني</p>
      <div class="hero-meta">
        <span class="meta-chip">
          <span class="chip-ico">⏱</span>
          25 دقيقة
        </span>
        <span class="meta-chip">
          <span class="chip-ico">📖</span>
          ص 9 – 10
        </span>
        <span class="meta-chip">
          <span class="chip-ico">🧬</span>
          السادس العلمي
        </span>
      </div>
    </div>

    <div class="hero-right">
      <div class="scale-orbit">
        <div class="so-ring r1"></div>
        <div class="so-ring r2"></div>
        <div class="so-ring r3"></div>
        <div class="so-core">
          <div class="so-core-nucleus"></div>
          <div class="so-core-mito m1"></div>
          <div class="so-core-mito m2"></div>
        </div>
        <div class="so-orbiter o1"><span class="orb-core"></span></div>
        <div class="so-orbiter o2"><span class="orb-core teal"></span></div>
        <div class="so-orbiter o3"><span class="orb-core amber"></span></div>
        <div class="so-orbiter o4"><span class="orb-core rose"></span></div>
      </div>
    </div>
  </header>

  <!-- ══════════════════════════════════════════════════════════ -->
  <!-- OBJECTIVES — full-width horizontal band                    -->
  <!-- ══════════════════════════════════════════════════════════ -->
  <section class="band band-objectives">
    <div class="band-inner">
      <h2 class="band-title"><span class="bi-ico">🎯</span> أهداف الدرس</h2>
      <div class="obj-grid">
        <div class="obj-card">
          <div class="obj-num">١</div>
          <div class="obj-shape shape-ruler">
            <div class="ruler-body">
              <div class="ruler-tick"></div><div class="ruler-tick"></div><div class="ruler-tick"></div>
              <div class="ruler-tick"></div><div class="ruler-tick"></div><div class="ruler-tick"></div>
              <div class="ruler-tick"></div><div class="ruler-tick"></div>
            </div>
          </div>
          <p class="obj-text">يتعرف على تباين الخلايا في الحجم.</p>
        </div>
        <div class="obj-card">
          <div class="obj-num">٢</div>
          <div class="obj-shape shape-eggs">
            <div class="mini-egg a"></div>
            <div class="mini-egg b"></div>
          </div>
          <p class="obj-text">يقارن بين بيضة الضفدع وبيضة الإنسان.</p>
        </div>
        <div class="obj-card">
          <div class="obj-num">٣</div>
          <div class="obj-shape shape-scope">
            <div class="ms-tube"></div>
            <div class="ms-lens"></div>
            <div class="ms-glow"></div>
          </div>
          <p class="obj-text">يفهم متى نستخدم المجهر الضوئي والالكتروني.</p>
        </div>
      </div>
    </div>
  </section>

  <!-- ══════════════════════════════════════════════════════════ -->
  <!-- SIZE SPECTRUM — the iconic scale diagram from ص 10         -->
  <!-- ══════════════════════════════════════════════════════════ -->
  <section class="band band-spectrum">
    <div class="band-inner">
      <h2 class="band-title"><span class="bi-ico">📏</span> مقياس الأحجام في عالم الأحياء</h2>
      <p class="band-desc">من الجزيئات الصغيرة (نانومتر) إلى أكبر الكائنات الحية (متر) — كل نقطة على هذا المقياس تمثل عالماً كاملاً.</p>

      <div class="spectrum">
        <div class="spec-axis">
          <span class="axis-label">0.1 nm</span>
          <span class="axis-label">1 nm</span>
          <span class="axis-label">10 nm</span>
          <span class="axis-label">100 nm</span>
          <span class="axis-label">1 µm</span>
          <span class="axis-label">10 µm</span>
          <span class="axis-label">100 µm</span>
          <span class="axis-label">1 mm</span>
          <span class="axis-label">1 cm</span>
          <span class="axis-label">1 m</span>
        </div>

        <div class="spec-track">
          <div class="spec-grad"></div>

          <div class="spec-item" style="--pos:4%">
            <div class="spec-shape atom">
              <div class="atom-ring r1"></div>
              <div class="atom-ring r2"></div>
              <div class="atom-core"></div>
            </div>
            <div class="spec-label">ذرة</div>
          </div>

          <div class="spec-item" style="--pos:14%">
            <div class="spec-shape molecule">
              <span class="mol-dot"></span><span class="mol-dot"></span>
              <span class="mol-dot"></span><span class="mol-dot"></span>
              <span class="mol-line"></span><span class="mol-line l2"></span>
            </div>
            <div class="spec-label">جزيء عضوي</div>
          </div>

          <div class="spec-item" style="--pos:24%">
            <div class="spec-shape protein">
              <div class="prot-blob p1"></div>
              <div class="prot-blob p2"></div>
              <div class="prot-blob p3"></div>
            </div>
            <div class="spec-label">بروتين</div>
          </div>

          <div class="spec-item" style="--pos:34%">
            <div class="spec-shape virus">
              <div class="virus-head"></div>
              <div class="virus-tail"></div>
              <span class="virus-spike"></span><span class="virus-spike s2"></span>
              <span class="virus-spike s3"></span><span class="virus-spike s4"></span>
            </div>
            <div class="spec-label">فيروس</div>
          </div>

          <div class="spec-item" style="--pos:44%">
            <div class="spec-shape bacteria-shape">
              <div class="bac-body"></div>
              <div class="bac-flagellum"></div>
              <div class="bac-nucleoid"></div>
            </div>
            <div class="spec-label">بكتيريا</div>
          </div>

          <div class="spec-item" style="--pos:54%">
            <div class="spec-shape cell-shape small-cell">
              <div class="cs-membrane"></div>
              <div class="cs-nucleus"></div>
            </div>
            <div class="spec-label">خلية حيوانية</div>
          </div>

          <div class="spec-item" style="--pos:64%">
            <div class="spec-shape cell-shape big-cell">
              <div class="cs-membrane"></div>
              <div class="cs-nucleus"></div>
              <div class="cs-mito m1"></div>
              <div class="cs-mito m2"></div>
              <div class="cs-vac"></div>
            </div>
            <div class="spec-label">خلية نباتية</div>
          </div>

          <div class="spec-item" style="--pos:74%">
            <div class="spec-shape egg-frog">
              <div class="egg-outer"></div>
              <div class="egg-inner"></div>
              <div class="egg-nucleus"></div>
            </div>
            <div class="spec-label">بيضة ضفدع</div>
          </div>

          <div class="spec-item" style="--pos:86%">
            <div class="spec-shape human">
              <div class="human-head"></div>
              <div class="human-body"></div>
              <div class="human-arm a1"></div>
              <div class="human-arm a2"></div>
              <div class="human-leg g1"></div>
              <div class="human-leg g2"></div>
            </div>
            <div class="spec-label">الإنسان</div>
          </div>

          <div class="spec-item" style="--pos:97%">
            <div class="spec-shape whale">
              <div class="whale-body"></div>
              <div class="whale-tail"></div>
              <div class="whale-fin"></div>
              <div class="whale-eye"></div>
              <div class="whale-spout">
                <span class="spout s1"></span>
                <span class="spout s2"></span>
                <span class="spout s3"></span>
              </div>
            </div>
            <div class="spec-label">حوت أزرق</div>
          </div>
        </div>

        <div class="spec-tools">
          <div class="tool-chip">
            <span class="tool-ico">👁️</span>
            <span class="tool-name">العين المجردة</span>
          </div>
          <div class="tool-chip">
            <span class="tool-ico">🔬</span>
            <span class="tool-name">المجهر الضوئي</span>
          </div>
          <div class="tool-chip">
            <span class="tool-ico">⚡</span>
            <span class="tool-name">المجهر الإلكتروني</span>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- ══════════════════════════════════════════════════════════ -->
  <!-- BOOK TEXT 1 — full-width band                             -->
  <!-- ══════════════════════════════════════════════════════════ -->
  <section class="band band-book">
    <div class="band-inner">
      <div class="book-mark">
        <span class="bm-quote">❝</span>
        <div data-block="book1"></div>
        <span class="bm-quote close">❞</span>
      </div>
    </div>
  </section>

  <!-- ══════════════════════════════════════════════════════════ -->
  <!-- EGG COMPARISON — side by side full width                  -->
  <!-- ══════════════════════════════════════════════════════════ -->
  <section class="band band-eggs">
    <div class="band-inner">
      <h2 class="band-title"><span class="bi-ico">🥚</span> مقارنة بيضتين</h2>

      <div class="egg-compare">

        <div class="egg-side frog-side">
          <div class="egg-visual">
            <div class="egg-frog-large">
              <div class="efj-yolk"></div>
              <div class="efj-nucleus"></div>
              <div class="efj-jelly"></div>
              <div class="efj-shine"></div>
              <div class="efj-floating f1"></div>
              <div class="efj-floating f2"></div>
            </div>
            <div class="egg-eye">
              <div class="eye-lens"></div>
              <div class="eye-line"></div>
            </div>
          </div>
          <div class="egg-info">
            <h3>بيضة الضفدع</h3>
            <div class="egg-size"><span class="size-num">1</span> ملم</div>
            <div class="egg-tag visible">👁️ ترى بالعين المجردة</div>
          </div>
        </div>

        <div class="egg-vs">
          <div class="vs-line"></div>
          <div class="vs-text">مقابل</div>
          <div class="vs-line"></div>
        </div>

        <div class="egg-side human-side">
          <div class="egg-visual">
            <div class="egg-human-large">
              <div class="ehl-zona"></div>
              <div class="ehl-cyto"></div>
              <div class="ehl-nucleus"></div>
              <div class="ehl-pb pb1"></div>
              <div class="ehl-pb pb2"></div>
            </div>
            <div class="egg-scope">
              <div class="scope-tube"></div>
              <div class="scope-lens"></div>
              <div class="scope-beam"></div>
            </div>
          </div>
          <div class="egg-info">
            <h3>بيضة الإنسان</h3>
            <div class="egg-size">لايتجاوز قطرها <span class="size-num">100</span> مايكرومتر</div>
            <div class="egg-tag hidden">🔬 تحتاج إلى مجهر</div>
          </div>
        </div>

      </div>
    </div>
  </section>

  <!-- ══════════════════════════════════════════════════════════ -->
  <!-- BOOK TEXT 2 — bountiful callout                           -->
  <!-- ══════════════════════════════════════════════════════════ -->
  <section class="band band-book">
    <div class="band-inner">
      <div class="book-mark small">
        <span class="bm-quote">❝</span>
        <div data-block="book2"></div>
      </div>
    </div>
  </section>

  <!-- ══════════════════════════════════════════════════════════ -->
  <!-- MICROSCOPES — the two tools, full-width                   -->
  <!-- ══════════════════════════════════════════════════════════ -->
  <section class="band band-scopes">
    <div class="band-inner">
      <h2 class="band-title"><span class="bi-ico">🔬</span> رحلة داخل المجهرين</h2>
      <p class="band-desc">لكل مجهر قدرته الخاصة في الكشف عن تفاصيل عالم الخلايا.</p>

      <div class="scopes-row">

        <div class="scope-card light-card">
          <div class="scope-visual">
            <div class="scope-apparatus light-ap">
              <div class="sa-eyepiece"></div>
              <div class="sa-tube"></div>
              <div class="sa-knob"></div>
              <div class="sa-objective"></div>
              <div class="sa-stage">
                <div class="sa-slide">
                  <div class="sa-sample"></div>
                </div>
              </div>
              <div class="sa-arm"></div>
              <div class="sa-base"></div>
              <div class="sa-light">
                <div class="sa-beam"></div>
                <div class="sa-beam b2"></div>
                <div class="sa-beam b3"></div>
              </div>
            </div>
          </div>
          <div class="scope-body">
            <h3 class="scope-name">المجهر الضوئي</h3>
            <p class="scope-latin">Light Microscope</p>
            <ul class="scope-list">
              <li>يستخدم الضوء المرئي لرؤية العينة.</li>
              <li>يمكّنك من رؤية الخلايا.</li>
              <li>لا يكشف تفاصيل العضيات الداخلية.</li>
            </ul>
          </div>
        </div>

        <div class="scope-card electron-card">
          <div class="scope-visual">
            <div class="scope-apparatus em-ap">
              <div class="sa-eyepiece"></div>
              <div class="sa-tube"></div>
              <div class="sa-knob em-knob"></div>
              <div class="sa-objective"></div>
              <div class="sa-stage">
                <div class="sa-slide">
                  <div class="sa-sample em-sample"></div>
                </div>
              </div>
              <div class="sa-arm"></div>
              <div class="sa-base"></div>
              <div class="sa-light em-light">
                <div class="sa-beam"></div>
                <div class="sa-beam b2"></div>
                <div class="sa-beam b3"></div>
              </div>
            </div>
          </div>
          <div class="scope-body">
            <h3 class="scope-name em-name">المجهر الإلكتروني</h3>
            <p class="scope-latin">Electron Microscope</p>
            <ul class="scope-list em-list">
              <li>يستخدم حزمة إلكترونية دقيقة.</li>
              <li>يكشف تفاصيل مكونات الخلية وعضياتها.</li>
              <li>يرى الفيروسات والجزيئات العضوية.</li>
            </ul>
          </div>
        </div>

      </div>
    </div>
  </section>

  <!-- ══════════════════════════════════════════════════════════ -->
  <!-- BOOK TEXT 3 — final book callout                          -->
  <!-- ══════════════════════════════════════════════════════════ -->
  <section class="band band-book">
    <div class="band-inner">
      <div class="book-mark">
        <span class="bm-quote">❝</span>
        <div data-block="book3"></div>
        <span class="bm-quote close">❞</span>
      </div>
    </div>
  </section>

  <!-- ══════════════════════════════════════════════════════════ -->
  <!-- CELLS OF DIFFERENT SIZES — visual gallery                 -->
  <!-- ══════════════════════════════════════════════════════════ -->
  <section class="band band-gallery">
    <div class="band-inner">
      <h2 class="band-title"><span class="bi-ico">🧫</span> عيّنة من أحجام الخلايا</h2>
      <div class="gallery">

        <div class="g-item">
          <div class="g-shape g-virus">
            <div class="vg-head"></div>
            <div class="vg-tail"></div>
            <span class="vg-spike"></span><span class="vg-spike s2"></span>
            <span class="vg-spike s3"></span><span class="vg-spike s4"></span>
          </div>
          <p class="g-label">فيروس</p>
        </div>

        <div class="g-item">
          <div class="g-shape g-bacteria">
            <div class="bg-body"></div>
            <div class="bg-nucleoid"></div>
            <div class="bg-flag"></div>
            <div class="bg-flag f2"></div>
          </div>
          <p class="g-label">بكتيريا</p>
        </div>

        <div class="g-item">
          <div class="g-shape g-red">
            <div class="rg-disc"></div>
            <div class="rg-center"></div>
          </div>
          <p class="g-label">خلية دم حمراء</p>
        </div>

        <div class="g-item">
          <div class="g-shape g-neuron">
            <div class="ng-soma"></div>
            <div class="ng-nucleus"></div>
            <div class="ng-axon"></div>
            <div class="ng-den d1"></div><div class="ng-den d2"></div>
            <div class="ng-den d3"></div><div class="ng-den d4"></div>
          </div>
          <p class="g-label">خلية عصبية</p>
        </div>

        <div class="g-item">
          <div class="g-shape g-plant">
            <div class="plg-wall"></div>
            <div class="plg-vac"></div>
            <div class="plg-nuc"></div>
            <div class="plg-chloro c1"></div>
            <div class="plg-chloro c2"></div>
            <div class="plg-chloro c3"></div>
          </div>
          <p class="g-label">خلية نباتية</p>
        </div>

        <div class="g-item">
          <div class="g-shape g-muscle">
            <div class="mg-fiber"></div>
            <div class="mg-fiber f2"></div>
            <div class="mg-fiber f3"></div>
            <div class="mg-stripe"></div>
          </div>
          <p class="g-label">خلية عضلية</p>
        </div>

      </div>
    </div>
  </section>

  <!-- ══════════════════════════════════════════════════════════ -->
  <!-- TRUE / FALSE                                              -->
  <!-- ══════════════════════════════════════════════════════════ -->
  <section class="band band-tf">
    <div class="band-inner">
      <h2 class="band-title"><span class="bi-ico">✔️</span> صَحّ أَمْ خَطَأ</h2>
      <div class="tf-duo">
        <div class="tf-half"><div data-block="tf1"></div></div>
        <div class="tf-half"><div data-block="tf2"></div></div>
        <div class="tf-half"><div data-block="tf3"></div></div>
        <div class="tf-half"><div data-block="tf4"></div></div>
      </div>
    </div>
  </section>

  <!-- ══════════════════════════════════════════════════════════ -->
  <!-- QUIZ — one column full width                              -->
  <!-- ══════════════════════════════════════════════════════════ -->
  <section class="band band-quiz">
    <div class="band-inner">
      <h2 class="band-title"><span class="bi-ico">📝</span> اخْتَبِرْ فَهْمَك</h2>
      <div class="quiz-stack">
        <div data-block="q1"></div>
        <div data-block="q2"></div>
        <div data-block="q3"></div>
        <div data-block="q4"></div>
      </div>
    </div>
  </section>

  <!-- ══════════════════════════════════════════════════════════ -->
  <!-- WRITING                                                   -->
  <!-- ══════════════════════════════════════════════════════════ -->
  <section class="band band-write">
    <div class="band-inner">
      <h2 class="band-title"><span class="bi-ico">✍️</span> نَشَاطٌ كِتَابِيّ</h2>
      <div data-block="w"></div>
    </div>
  </section>

  <div data-block="div"></div>

  <!-- ══════════════════════════════════════════════════════════ -->
  <!-- CLOSING — full-bleed                                      -->
  <!-- ══════════════════════════════════════════════════════════ -->
  <footer class="closing">
    <div class="closing-shapes">
      <span class="cs-orb orb-1"></span>
      <span class="cs-orb orb-2"></span>
      <span class="cs-orb orb-3"></span>
      <span class="cs-orb orb-4"></span>
      <span class="cs-orb orb-5"></span>
    </div>
    <div class="closing-content">
      <div class="closing-icon">🔬</div>
      <div class="closing-text">أحسنت! أتممت درس حجم الخلية</div>
      <div class="closing-sub">الدرس التالي: الخلية بدائية النواة</div>
    </div>
  </footer>

</div>`;

// ═══════════════════════════════════════════════════════════════
//  CSS — full-width, shape-dense
// ═══════════════════════════════════════════════════════════════
const css = `.lesson-custom-scope .bio-size{--em:#059669;--em-d:#047857;--gold:#d4af37;--violet:#8b5cf6;--sky:#0ea5e9;--rose:#ec4899;--amber:#f59e0b;--ink:#0f172a;width:100%;max-width:100%;margin:0;padding:0 0 3rem;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;color:var(--ink);line-height:1.75;direction:rtl}

/* ═══════════ HERO — full bleed ═══════════ */
.lesson-custom-scope .bio-size .hero{position:relative;overflow:hidden;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:2rem;padding:3rem 2rem;background:linear-gradient(135deg,#0f172a 0%,#0f766e 40%,#7c3aed 75%,#0f172a 100%);color:#fff;box-shadow:0 20px 60px rgba(15,23,42,.35);margin-bottom:2rem}
.lesson-custom-scope .bio-size .hero-stars{position:absolute;inset:0;pointer-events:none}
.lesson-custom-scope .bio-size .st{position:absolute;width:3px;height:3px;border-radius:50%;background:#fff;opacity:.7;animation:twinkle 4s ease-in-out infinite}
.lesson-custom-scope .bio-size .st.s1{top:8%;left:5%;animation-delay:0s}
.lesson-custom-scope .bio-size .st.s2{top:22%;left:12%;animation-delay:.4s;background:#fcd34d}
.lesson-custom-scope .bio-size .st.s3{top:70%;left:8%;animation-delay:.8s;background:#a7f3d0}
.lesson-custom-scope .bio-size .st.s4{top:88%;left:18%;animation-delay:1.2s}
.lesson-custom-scope .bio-size .st.s5{top:14%;left:28%;animation-delay:1.6s}
.lesson-custom-scope .bio-size .st.s6{top:50%;left:22%;animation-delay:2s;background:#f9a8d4}
.lesson-custom-scope .bio-size .st.s7{top:80%;left:38%;animation-delay:2.4s}
.lesson-custom-scope .bio-size .st.s8{top:10%;right:32%;animation-delay:2.8s;background:#a7f3d0}
.lesson-custom-scope .bio-size .st.s9{top:30%;right:22%;animation-delay:3.2s}
.lesson-custom-scope .bio-size .st.s10{top:65%;right:12%;animation-delay:3.6s;background:#fcd34d}
.lesson-custom-scope .bio-size .st.s11{top:86%;right:8%;animation-delay:4s}
.lesson-custom-scope .bio-size .st.s12{top:18%;right:5%;animation-delay:4.4s}
.lesson-custom-scope .bio-size .st.s13{top:40%;left:48%;animation-delay:4.8s}
.lesson-custom-scope .bio-size .st.s14{top:55%;left:56%;animation-delay:5.2s;background:#f9a8d4}
.lesson-custom-scope .bio-size .st.s15{top:75%;left:48%;animation-delay:5.6s}
.lesson-custom-scope .bio-size .st.s16{top:25%;right:42%;animation-delay:6s;background:#a7f3d0}
.lesson-custom-scope .bio-size .st.s17{top:60%;right:48%;animation-delay:6.4s}
.lesson-custom-scope .bio-size .st.s18{top:92%;left:60%;animation-delay:6.8s;background:#fcd34d}
@keyframes twinkle{0%,100%{opacity:.3;transform:scale(.8)}50%{opacity:1;transform:scale(1.4)}}

.lesson-custom-scope .bio-size .hero-left{position:relative;z-index:2;text-align:right}
.lesson-custom-scope .bio-size .chapter-badge{display:inline-flex;align-items:center;gap:.4rem;padding:.4rem 1.1rem;background:linear-gradient(135deg,var(--gold),var(--amber));color:#451a03;border-radius:999px;font-size:.8rem;font-weight:700;letter-spacing:.03em;margin-bottom:1rem;box-shadow:0 6px 18px rgba(212,175,55,.5)}
.lesson-custom-scope .bio-size .badge-dot{width:8px;height:8px;border-radius:50%;background:#fff;box-shadow:0 0 10px #fff;animation:badgeBlink 1.5s ease-in-out infinite}
@keyframes badgeBlink{0%,100%{opacity:1}50%{opacity:.35}}

.lesson-custom-scope .bio-size .hero-title{font-family:"Amiri Quran","Traditional Arabic",serif;font-size:3.4rem;font-weight:800;margin:0 0 .75rem;line-height:1.15;display:flex;flex-wrap:wrap;gap:.75rem;justify-content:flex-end}
.lesson-custom-scope .bio-size .hero-title .word{background:linear-gradient(135deg,#fef3c7,#fcd34d,#a7f3d0,#fef3c7);background-size:300% auto;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:shimmer 5s linear infinite}
.lesson-custom-scope .bio-size .hero-title .word.w2{animation-delay:1.5s}
@keyframes shimmer{to{background-position:300% center}}

.lesson-custom-scope .bio-size .hero-sub{font-size:1.05rem;color:rgba(255,255,255,.85);margin:0 0 1.25rem;max-width:38rem;margin-right:auto}
.lesson-custom-scope .bio-size .hero-meta{display:flex;flex-wrap:wrap;gap:.5rem;justify-content:flex-end}
.lesson-custom-scope .bio-size .meta-chip{display:inline-flex;align-items:center;gap:.4rem;padding:.4rem .9rem;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);border-radius:999px;font-size:.82rem;color:#fff;backdrop-filter:blur(8px)}
.lesson-custom-scope .bio-size .chip-ico{font-size:.95rem}

.lesson-custom-scope .bio-size .hero-right{position:relative;z-index:2;display:flex;justify-content:center;align-items:center;min-width:280px}
.lesson-custom-scope .bio-size .scale-orbit{position:relative;width:260px;height:260px}
.lesson-custom-scope .bio-size .so-ring{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);border-radius:50%;border:2px solid rgba(255,255,255,.2)}
.lesson-custom-scope .bio-size .so-ring.r1{width:120px;height:120px;animation:soSpin 12s linear infinite;border-style:solid}
.lesson-custom-scope .bio-size .so-ring.r2{width:190px;height:190px;animation:soSpin 20s linear infinite reverse;border-style:dashed}
.lesson-custom-scope .bio-size .so-ring.r3{width:250px;height:250px;animation:soSpin 30s linear infinite;border-color:rgba(252,211,77,.25)}
@keyframes soSpin{from{transform:translate(-50%,-50%) rotate(0)}to{transform:translate(-50%,-50%) rotate(360deg)}}

.lesson-custom-scope .bio-size .so-core{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:90px;height:90px;border-radius:50%;background:radial-gradient(circle at 35% 30%,rgba(167,243,208,.9),#10b981 60%,#047857);box-shadow:0 0 40px rgba(16,185,129,.7),inset -6px -6px 20px rgba(4,120,87,.5);animation:corePulse 4s ease-in-out infinite}
@keyframes corePulse{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-50%) scale(1.06)}}
.lesson-custom-scope .bio-size .so-core-nucleus{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:32px;height:32px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fcd34d,#b45309);box-shadow:0 0 20px rgba(212,175,55,.9);animation:nucPulse 2.5s ease-in-out infinite}
@keyframes nucPulse{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-50%) scale(1.12)}}
.lesson-custom-scope .bio-size .so-core-mito{position:absolute;width:16px;height:7px;border-radius:4px;background:linear-gradient(135deg,#0ea5e9,#0369a1);box-shadow:0 2px 6px rgba(3,105,161,.7)}
.lesson-custom-scope .bio-size .so-core-mito.m1{top:18px;left:14px}
.lesson-custom-scope .bio-size .so-core-mito.m2{bottom:18px;right:14px}

.lesson-custom-scope .bio-size .so-orbiter{position:absolute;top:50%;left:50%;width:0;height:0}
.lesson-custom-scope .bio-size .so-orbiter.o1{animation:orbSpin 8s linear infinite}
.lesson-custom-scope .bio-size .so-orbiter.o2{animation:orbSpin 12s linear infinite reverse}
.lesson-custom-scope .bio-size .so-orbiter.o3{animation:orbSpin 16s linear infinite}
.lesson-custom-scope .bio-size .so-orbiter.o4{animation:orbSpin 20s linear infinite reverse}
@keyframes orbSpin{from{transform:rotate(0) translateX(70px) rotate(0)}to{transform:rotate(360deg) translateX(70px) rotate(-360deg)}}
.lesson-custom-scope .bio-size .orb-core{display:block;width:16px;height:16px;border-radius:50%;background:radial-gradient(circle,#a78bfa,#6d28d9);box-shadow:0 0 16px rgba(139,92,246,.9)}
.lesson-custom-scope .bio-size .orb-core.teal{background:radial-gradient(circle,#5eead4,#0d9488);box-shadow:0 0 16px rgba(20,184,166,.9)}
.lesson-custom-scope .bio-size .orb-core.amber{background:radial-gradient(circle,#fcd34d,#d97706);box-shadow:0 0 16px rgba(245,158,11,.9)}
.lesson-custom-scope .bio-size .orb-core.rose{background:radial-gradient(circle,#f9a8d4,#be185d);box-shadow:0 0 16px rgba(236,72,153,.9)}

/* ═══════════ FULL-WIDTH BANDS ═══════════ */
.lesson-custom-scope .bio-size .band{padding:2rem 2rem;margin:1.75rem 0;border-radius:1.25rem}
.lesson-custom-scope .bio-size .band-inner{width:100%;max-width:96rem;margin:0 auto}
.lesson-custom-scope .bio-size .band-title{font-size:1.4rem;color:var(--em-d);margin:0 0 1rem;display:flex;align-items:center;gap:.6rem;font-weight:800}
.lesson-custom-scope .bio-size .bi-ico{font-size:1.5rem}
.lesson-custom-scope .bio-size .band-desc{font-size:1rem;color:#475569;margin:0 0 1.25rem;max-width:70rem}

/* ═══════════ OBJECTIVES BAND ═══════════ */
.lesson-custom-scope .bio-size .band-objectives{background:linear-gradient(135deg,#f0fdf4 0%,#ecfdf5 100%);border:1px solid rgba(5,150,105,.15)}
.lesson-custom-scope .bio-size .obj-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1rem}
.lesson-custom-scope .bio-size .obj-card{position:relative;background:#fff;border-radius:1rem;padding:1.25rem 1rem;text-align:center;border:2px solid rgba(5,150,105,.2);transition:transform .25s,box-shadow .25s}
.lesson-custom-scope .bio-size .obj-card:hover{transform:translateY(-6px);box-shadow:0 14px 32px rgba(5,150,105,.18)}
.lesson-custom-scope .bio-size .obj-num{position:absolute;top:-12px;right:-12px;width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,var(--em),var(--em-d));color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1rem;font-family:"Amiri Quran",serif;box-shadow:0 6px 16px rgba(5,150,105,.4)}
.lesson-custom-scope .bio-size .obj-shape{height:70px;display:flex;justify-content:center;align-items:center;margin-bottom:.75rem;position:relative}

.lesson-custom-scope .bio-size .shape-ruler{width:100%}
.lesson-custom-scope .bio-size .ruler-body{position:relative;width:120px;height:20px;background:linear-gradient(180deg,#fcd34d,#f59e0b);border-radius:3px;box-shadow:0 3px 10px rgba(217,119,6,.4)}
.lesson-custom-scope .bio-size .ruler-tick{position:absolute;top:0;width:2px;height:8px;background:#451a03;border-radius:1px}
.lesson-custom-scope .bio-size .ruler-tick:nth-child(1){left:8%}
.lesson-custom-scope .bio-size .ruler-tick:nth-child(2){left:20%}
.lesson-custom-scope .bio-size .ruler-tick:nth-child(3){left:32%}
.lesson-custom-scope .bio-size .ruler-tick:nth-child(4){left:44%}
.lesson-custom-scope .bio-size .ruler-tick:nth-child(5){left:56%}
.lesson-custom-scope .bio-size .ruler-tick:nth-child(6){left:68%}
.lesson-custom-scope .bio-size .ruler-tick:nth-child(7){left:80%}
.lesson-custom-scope .bio-size .ruler-tick:nth-child(8){left:92%}

.lesson-custom-scope .bio-size .shape-eggs{display:flex;justify-content:center;gap:.75rem}
.lesson-custom-scope .bio-size .mini-egg{width:26px;height:26px;border-radius:50%;position:relative}
.lesson-custom-scope .bio-size .mini-egg::after{content:'';position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:8px;height:8px;border-radius:50%;background:radial-gradient(circle,#fcd34d,#d97706)}
.lesson-custom-scope .bio-size .mini-egg.a{background:radial-gradient(circle at 35% 30%,#fef3c7,#22c55e);box-shadow:0 4px 12px rgba(34,197,94,.4);animation:miniEggFloat 3s ease-in-out infinite}
.lesson-custom-scope .bio-size .mini-egg.b{background:radial-gradient(circle at 35% 30%,#fef3c7,#0ea5e9);box-shadow:0 4px 12px rgba(14,165,233,.4);animation:miniEggFloat 3s ease-in-out infinite .5s;transform:scale(.6)}
@keyframes miniEggFloat{0%,100%{transform:translateY(0) scale(var(--s,1))}50%{transform:translateY(-6px) scale(var(--s,1))}}
.lesson-custom-scope .bio-size .mini-egg.b{--s:.6}

.lesson-custom-scope .bio-size .shape-scope{position:relative}
.lesson-custom-scope .bio-size .ms-tube{width:6px;height:40px;background:linear-gradient(180deg,#94a3b8,#475569);border-radius:3px;position:relative}
.lesson-custom-scope .bio-size .ms-lens{width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fef3c7,#f59e0b);box-shadow:0 0 16px rgba(245,158,11,.9);position:absolute;bottom:0;left:50%;transform:translateX(-50%)}
.lesson-custom-scope .bio-size .ms-glow{position:absolute;bottom:-8px;left:50%;transform:translateX(-50%);width:30px;height:16px;background:radial-gradient(ellipse,rgba(252,211,77,.7),transparent 70%);border-radius:50%;animation:msGlow 2s ease-in-out infinite}
@keyframes msGlow{0%,100%{opacity:.5;transform:translateX(-50%) scale(1)}50%{opacity:1;transform:translateX(-50%) scale(1.3)}}
.lesson-custom-scope .bio-size .obj-text{font-size:.92rem;color:#334155;margin:0;line-height:1.7}

/* ═══════════ SPECTRUM BAND ═══════════ */
.lesson-custom-scope .bio-size .band-spectrum{background:linear-gradient(135deg,#0f172a 0%,#1e293b 60%,#0f766e 100%);color:#fff;border:1px solid rgba(148,163,184,.3);box-shadow:0 20px 50px rgba(15,23,42,.3)}
.lesson-custom-scope .bio-size .band-spectrum .band-title{color:#fef3c7}
.lesson-custom-scope .bio-size .band-spectrum .band-desc{color:rgba(255,255,255,.75)}

.lesson-custom-scope .bio-size .spectrum{position:relative;margin-top:1rem}
.lesson-custom-scope .bio-size .spec-axis{display:grid;grid-template-columns:repeat(10,1fr);font-size:.7rem;color:rgba(255,255,255,.7);text-align:center;margin-bottom:.5rem;font-family:"Courier New",monospace}
.lesson-custom-scope .bio-size .axis-label{padding:.15rem 0}

.lesson-custom-scope .bio-size .spec-track{position:relative;height:170px;background:linear-gradient(90deg,rgba(139,92,246,.08),rgba(5,150,105,.08),rgba(212,175,55,.08));border-radius:1rem;border:1px solid rgba(148,163,184,.2);overflow:visible}
.lesson-custom-scope .bio-size .spec-grad{position:absolute;top:50%;left:2%;right:2%;height:2px;background:linear-gradient(90deg,#8b5cf6,#0ea5e9,#10b981,#d4af37,#f59e0b,#dc2626);border-radius:2px;opacity:.7;transform:translateY(-50%)}

.lesson-custom-scope .bio-size .spec-item{position:absolute;left:var(--pos);top:50%;transform:translate(-50%,-50%);text-align:center;transition:transform .3s;cursor:pointer}
.lesson-custom-scope .bio-size .spec-item:hover{transform:translate(-50%,-60%) scale(1.15);z-index:5}
.lesson-custom-scope .bio-size .spec-label{margin-top:.75rem;font-size:.7rem;color:rgba(255,255,255,.9);white-space:nowrap;font-weight:600}

.lesson-custom-scope .bio-size .spec-shape{position:relative;width:44px;height:44px;margin:0 auto}

.lesson-custom-scope .bio-size .atom{width:44px;height:44px}
.lesson-custom-scope .bio-size .atom-ring{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);border-radius:50%;border:1.5px solid rgba(139,92,246,.7)}
.lesson-custom-scope .bio-size .atom-ring.r1{width:34px;height:34px;animation:atomSpin 3s linear infinite}
.lesson-custom-scope .bio-size .atom-ring.r2{width:22px;height:22px;animation:atomSpin 4s linear infinite reverse;border-style:dashed}
@keyframes atomSpin{from{transform:translate(-50%,-50%) rotate(0)}to{transform:translate(-50%,-50%) rotate(360deg)}}
.lesson-custom-scope .bio-size .atom-core{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:12px;height:12px;border-radius:50%;background:radial-gradient(circle,#c4b5fd,#6d28d9);box-shadow:0 0 12px rgba(139,92,246,.9)}

.lesson-custom-scope .bio-size .molecule{width:44px;height:44px;position:relative}
.lesson-custom-scope .bio-size .mol-dot{position:absolute;width:10px;height:10px;border-radius:50%;background:radial-gradient(circle,#5eead4,#0d9488);box-shadow:0 0 8px rgba(20,184,166,.8)}
.lesson-custom-scope .bio-size .mol-dot:nth-child(1){top:4px;left:16px}
.lesson-custom-scope .bio-size .mol-dot:nth-child(2){top:18px;left:4px}
.lesson-custom-scope .bio-size .mol-dot:nth-child(3){top:22px;right:4px}
.lesson-custom-scope .bio-size .mol-dot:nth-child(4){bottom:4px;left:18px}
.lesson-custom-scope .bio-size .mol-line{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) rotate(45deg);width:26px;height:2px;background:linear-gradient(90deg,transparent,rgba(94,234,212,.8),transparent)}
.lesson-custom-scope .bio-size .mol-line.l2{transform:translate(-50%,-50%) rotate(-45deg)}

.lesson-custom-scope .bio-size .protein{width:44px;height:44px;position:relative}
.lesson-custom-scope .bio-size .prot-blob{position:absolute;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fecaca,#dc2626);box-shadow:0 0 10px rgba(220,38,38,.6);animation:protWiggle 3s ease-in-out infinite}
.lesson-custom-scope .bio-size .prot-blob.p1{width:24px;height:24px;top:8px;left:8px}
.lesson-custom-scope .bio-size .prot-blob.p2{width:20px;height:20px;top:2px;right:6px;animation-delay:.5s}
.lesson-custom-scope .bio-size .prot-blob.p3{width:22px;height:22px;bottom:4px;right:2px;animation-delay:1s}
@keyframes protWiggle{0%,100%{transform:translate(0,0)}50%{transform:translate(2px,-2px)}}

.lesson-custom-scope .bio-size .virus{position:relative;width:40px;height:44px;margin:0 auto}
.lesson-custom-scope .bio-size .virus-head{position:absolute;top:0;left:50%;transform:translateX(-50%);width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fef3c7,#f59e0b);box-shadow:0 0 12px rgba(245,158,11,.8);border:2px solid #d97706}
.lesson-custom-scope .bio-size .virus-tail{position:absolute;bottom:0;left:50%;transform:translateX(-50%);width:6px;height:16px;background:linear-gradient(180deg,#d97706,#78350f);border-radius:0 0 3px 3px}
.lesson-custom-scope .bio-size .virus-spike{position:absolute;width:6px;height:8px;background:#f59e0b;border-radius:3px 3px 0 0}
.lesson-custom-scope .bio-size .virus-spike:nth-child(3){top:-4px;left:6px;transform:rotate(-30deg)}
.lesson-custom-scope .bio-size .virus-spike:nth-child(4){top:-4px;right:6px;transform:rotate(30deg)}
.lesson-custom-scope .bio-size .virus-spike:nth-child(5){top:6px;left:-4px;transform:rotate(-70deg)}
.lesson-custom-scope .bio-size .virus-spike:nth-child(6){top:6px;right:-4px;transform:rotate(70deg)}

.lesson-custom-scope .bio-size .bacteria-shape{position:relative;width:48px;height:32px}
.lesson-custom-scope .bio-size .bac-body{position:absolute;inset:4px 8px;border-radius:50%;background:linear-gradient(180deg,#fecaca,#dc2626);box-shadow:inset 0 0 12px rgba(127,29,29,.4),0 3px 8px rgba(220,38,38,.4)}
.lesson-custom-scope .bio-size .bac-nucleoid{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:20px;height:12px;border-radius:50%;background:repeating-linear-gradient(45deg,#7f1d1d 0 2px,#991b1b 2px 4px);opacity:.7}
.lesson-custom-scope .bio-size .bac-flagellum{position:absolute;right:-6px;top:50%;transform:translateY(-50%);width:14px;height:6px;border:2px solid #7f1d1d;border-top:none;border-radius:0 0 30px 30px;animation:flagWave 2s ease-in-out infinite}
@keyframes flagWave{0%,100%{transform:translateY(-50%) rotate(-6deg)}50%{transform:translateY(-50%) rotate(6deg)}}

.lesson-custom-scope .bio-size .cell-shape{position:relative}
.lesson-custom-scope .bio-size .small-cell{width:44px;height:44px}
.lesson-custom-scope .bio-size .big-cell{width:48px;height:48px}
.lesson-custom-scope .bio-size .cs-membrane{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 35% 30%,#bbf7d0,#34d399);border:2px solid rgba(5,150,105,.6);box-shadow:0 0 16px rgba(16,185,129,.5)}
.lesson-custom-scope .bio-size .cs-nucleus{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fcd34d,#b45309);box-shadow:0 0 10px rgba(212,175,55,.8)}
.lesson-custom-scope .bio-size .cs-mito{position:absolute;width:10px;height:5px;border-radius:2px;background:#0ea5e9}
.lesson-custom-scope .bio-size .cs-mito.m1{top:6px;left:6px}
.lesson-custom-scope .bio-size .cs-mito.m2{bottom:8px;right:6px}
.lesson-custom-scope .bio-size .cs-vac{position:absolute;top:50%;right:8px;transform:translateY(-50%);width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.8)}

.lesson-custom-scope .bio-size .egg-frog{position:relative;width:44px;height:44px}
.lesson-custom-scope .bio-size .egg-outer{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 35% 30%,rgba(254,243,199,.9),rgba(34,197,94,.7));border:2px solid rgba(22,101,52,.5);animation:eggPulse 3s ease-in-out infinite}
@keyframes eggPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
.lesson-custom-scope .bio-size .egg-inner{position:absolute;inset:8px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fef3c7,#fcd34d)}
.lesson-custom-scope .bio-size .egg-nucleus{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:8px;height:8px;border-radius:50%;background:radial-gradient(circle,#f97316,#7c2d12);box-shadow:0 0 8px rgba(124,45,18,.7)}

.lesson-custom-scope .bio-size .human{position:relative;width:26px;height:44px}
.lesson-custom-scope .bio-size .human-head{position:absolute;top:0;left:50%;transform:translateX(-50%);width:14px;height:14px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fcd34d,#d97706)}
.lesson-custom-scope .bio-size .human-body{position:absolute;top:14px;left:50%;transform:translateX(-50%);width:12px;height:16px;background:linear-gradient(180deg,#0ea5e9,#0369a1);border-radius:6px 6px 4px 4px}
.lesson-custom-scope .bio-size .human-arm{position:absolute;top:16px;width:4px;height:14px;background:linear-gradient(180deg,#fcd34d,#d97706);border-radius:2px}
.lesson-custom-scope .bio-size .human-arm.a1{left:0;transform:rotate(15deg)}
.lesson-custom-scope .bio-size .human-arm.a2{right:0;transform:rotate(-15deg)}
.lesson-custom-scope .bio-size .human-leg{position:absolute;bottom:0;width:5px;height:16px;background:#334155;border-radius:2px}
.lesson-custom-scope .bio-size .human-leg.g1{left:5px}
.lesson-custom-scope .bio-size .human-leg.g2{right:5px}

.lesson-custom-scope .bio-size .whale{position:relative;width:64px;height:34px}
.lesson-custom-scope .bio-size .whale-body{position:absolute;inset:6px 8px 6px 0;border-radius:50% 30% 30% 50%;background:linear-gradient(135deg,#0ea5e9,#0369a1,#0f172a);box-shadow:inset 0 -4px 8px rgba(15,23,42,.5),0 4px 12px rgba(14,165,233,.4)}
.lesson-custom-scope .bio-size .whale-tail{position:absolute;left:0;top:50%;transform:translateY(-50%);width:12px;height:24px;background:linear-gradient(135deg,#0369a1,#0f172a);clip-path:polygon(100% 50%,0% 0%,20% 50%,0% 100%);animation:whaleTail 3s ease-in-out infinite}
@keyframes whaleTail{0%,100%{transform:translateY(-50%) rotate(-8deg)}50%{transform:translateY(-50%) rotate(8deg)}}
.lesson-custom-scope .bio-size .whale-fin{position:absolute;bottom:2px;right:22px;width:10px;height:6px;background:#0369a1;border-radius:50%;transform:rotate(-20deg)}
.lesson-custom-scope .bio-size .whale-eye{position:absolute;top:14px;right:14px;width:4px;height:4px;border-radius:50%;background:#fff;box-shadow:0 0 4px #fff}
.lesson-custom-scope .bio-size .whale-spout{position:absolute;top:-8px;right:24px;width:12px;height:12px}
.lesson-custom-scope .bio-size .spout{position:absolute;width:4px;height:8px;background:rgba(191,219,254,.9);border-radius:50% 50% 50% 50% / 80% 80% 20% 20%;animation:spoutUp 2s ease-in-out infinite}
.lesson-custom-scope .bio-size .spout.s1{bottom:0;left:0}
.lesson-custom-scope .bio-size .spout.s2{bottom:2px;left:4px;animation-delay:.3s}
.lesson-custom-scope .bio-size .spout.s3{bottom:0;left:8px;animation-delay:.6s}
@keyframes spoutUp{0%,100%{transform:translateY(0);opacity:.6}50%{transform:translateY(-6px);opacity:1}}

.lesson-custom-scope .bio-size .spec-tools{display:flex;flex-wrap:wrap;justify-content:center;gap:.75rem;margin-top:1.25rem}
.lesson-custom-scope .bio-size .tool-chip{display:inline-flex;align-items:center;gap:.5rem;padding:.55rem 1.1rem;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2);border-radius:999px;font-size:.85rem;color:#fff;backdrop-filter:blur(6px)}
.lesson-custom-scope .bio-size .tool-ico{font-size:1.1rem}

/* ═══════════ BOOK BAND ═══════════ */
.lesson-custom-scope .bio-size .band-book{background:linear-gradient(135deg,#fef3c7 0%,#fde68a 100%);border:1px solid rgba(212,175,55,.4);position:relative}
.lesson-custom-scope .bio-size .book-mark{position:relative;padding:1rem 3rem}
.lesson-custom-scope .bio-size .book-mark.small{padding:1rem 3rem}
.lesson-custom-scope .bio-size .bm-quote{position:absolute;top:-.5rem;right:.5rem;font-size:3.5rem;color:rgba(212,175,55,.7);font-family:serif;line-height:1}
.lesson-custom-scope .bio-size .bm-quote.close{top:auto;bottom:-1.5rem;right:auto;left:.5rem}

/* ═══════════ EGGS BAND ═══════════ */
.lesson-custom-scope .bio-size .band-eggs{background:linear-gradient(135deg,#ecfdf5 0%,#dbeafe 100%);border:1px solid rgba(5,150,105,.15)}
.lesson-custom-scope .bio-size .egg-compare{display:grid;grid-template-columns:1fr auto 1fr;gap:2rem;align-items:center}
.lesson-custom-scope .bio-size .egg-side{background:#fff;border-radius:1.25rem;padding:1.5rem;border:2px solid;text-align:center;transition:transform .3s,box-shadow .3s}
.lesson-custom-scope .bio-size .egg-side:hover{transform:translateY(-6px);box-shadow:0 16px 36px rgba(15,23,42,.15)}
.lesson-custom-scope .bio-size .frog-side{border-color:rgba(34,197,94,.4)}
.lesson-custom-scope .bio-size .human-side{border-color:rgba(14,165,233,.4)}
.lesson-custom-scope .bio-size .egg-visual{position:relative;height:180px;display:flex;justify-content:center;align-items:center;margin-bottom:.75rem}
.lesson-custom-scope .bio-size .egg-frog-large{position:relative;width:130px;height:130px}
.lesson-custom-scope .bio-size .efj-yolk{position:absolute;inset:10px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fef3c7,#f59e0b 70%,#b45309);box-shadow:0 8px 24px rgba(180,83,9,.4),inset -6px -6px 16px rgba(120,53,15,.4);animation:eggFrogPulse 3s ease-in-out infinite}
@keyframes eggFrogPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.04)}}
.lesson-custom-scope .bio-size .efj-nucleus{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:24px;height:24px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#7c2d12,#451a03);box-shadow:0 0 16px rgba(69,26,3,.9);animation:nucPulse 2.5s ease-in-out infinite}
.lesson-custom-scope .bio-size .efj-jelly{position:absolute;inset:0;border-radius:50%;border:3px dashed rgba(34,197,94,.5);animation:jellySpin 20s linear infinite}
@keyframes jellySpin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
.lesson-custom-scope .bio-size .efj-shine{position:absolute;top:22%;left:24%;width:22px;height:22px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.9),transparent 70%);filter:blur(2px)}
.lesson-custom-scope .bio-size .efj-floating{position:absolute;width:10px;height:10px;border-radius:50%;background:radial-gradient(circle,#5eead4,#0d9488);box-shadow:0 0 10px rgba(20,184,166,.8);animation:efjFloat 4s ease-in-out infinite}
.lesson-custom-scope .bio-size .efj-floating.f1{top:10%;right:8%;animation-delay:0s}
.lesson-custom-scope .bio-size .efj-floating.f2{bottom:8%;left:6%;animation-delay:2s}
@keyframes efjFloat{0%,100%{transform:translate(0,0);opacity:.6}50%{transform:translate(8px,-8px);opacity:1}}

.lesson-custom-scope .bio-size .egg-eye{position:absolute;bottom:-10px;right:10px;width:50px;height:50px;display:flex;align-items:center;justify-content:center}
.lesson-custom-scope .bio-size .eye-lens{width:40px;height:40px;border-radius:50%;background:radial-gradient(circle at 40% 40%,#fff,#cbd5e1 60%,#475569);box-shadow:0 4px 12px rgba(15,23,42,.3),inset -3px -3px 8px rgba(15,23,42,.2);animation:eyeBlink 4s ease-in-out infinite}
@keyframes eyeBlink{0%,45%,55%,100%{transform:scaleY(1)}50%{transform:scaleY(.15)}}
.lesson-custom-scope .bio-size .eye-line{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:12px;height:12px;border-radius:50%;background:radial-gradient(circle,#0f172a,#000);box-shadow:0 0 8px rgba(0,0,0,.7)}

.lesson-custom-scope .bio-size .egg-human-large{position:relative;width:60px;height:60px}
.lesson-custom-scope .bio-size .ehl-zona{position:absolute;inset:0;border-radius:50%;border:2px dashed rgba(14,165,233,.5);animation:jellySpin 15s linear infinite reverse}
.lesson-custom-scope .bio-size .ehl-cyto{position:absolute;inset:8px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#e0f2fe,#0ea5e9 70%,#0369a1);box-shadow:0 6px 16px rgba(14,165,233,.4),inset -4px -4px 10px rgba(3,105,161,.4);animation:eggFrogPulse 3s ease-in-out infinite}
.lesson-custom-scope .bio-size .ehl-nucleus{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fcd34d,#b45309);box-shadow:0 0 12px rgba(212,175,55,.7)}
.lesson-custom-scope .bio-size .ehl-pb{position:absolute;width:8px;height:8px;border-radius:50%;background:radial-gradient(circle,#c4b5fd,#6d28d9)}
.lesson-custom-scope .bio-size .ehl-pb.pb1{top:6px;right:6px}
.lesson-custom-scope .bio-size .ehl-pb.pb2{bottom:8px;right:12px}

.lesson-custom-scope .bio-size .egg-scope{position:absolute;top:20px;right:10px;width:60px;height:80px;opacity:.6}
.lesson-custom-scope .bio-size .scope-tube{position:absolute;top:0;left:50%;transform:translateX(-50%);width:8px;height:50px;background:linear-gradient(180deg,#94a3b8,#334155);border-radius:3px}
.lesson-custom-scope .bio-size .scope-lens{position:absolute;bottom:16px;left:50%;transform:translateX(-50%);width:20px;height:20px;border-radius:50%;background:radial-gradient(circle,#fef3c7,#f59e0b);box-shadow:0 0 12px rgba(245,158,11,.9)}
.lesson-custom-scope .bio-size .scope-beam{position:absolute;bottom:0;left:50%;transform:translateX(-50%);width:14px;height:14px;background:radial-gradient(ellipse,rgba(252,211,77,.7),transparent 70%);border-radius:50%;animation:msGlow 2s ease-in-out infinite}

.lesson-custom-scope .bio-size .egg-info h3{font-size:1.25rem;font-weight:800;color:var(--em-d);margin:.5rem 0 .35rem}
.lesson-custom-scope .bio-size .human-side .egg-info h3{color:#0369a1}
.lesson-custom-scope .bio-size .egg-size{font-size:1rem;color:#334155;margin:0 0 .5rem}
.lesson-custom-scope .bio-size .size-num{display:inline-block;padding:.1rem .55rem;background:linear-gradient(135deg,var(--gold),var(--amber));color:#451a03;font-weight:800;border-radius:.4rem;font-family:"Courier New",monospace;margin:0 .25rem;box-shadow:0 2px 8px rgba(212,175,55,.5)}
.lesson-custom-scope .bio-size .egg-tag{display:inline-block;padding:.35rem .9rem;border-radius:999px;font-size:.82rem;font-weight:600}
.lesson-custom-scope .bio-size .egg-tag.visible{background:linear-gradient(135deg,#dcfce7,#bbf7d0);color:#166534;border:1px solid rgba(22,101,52,.3)}
.lesson-custom-scope .bio-size .egg-tag.hidden{background:linear-gradient(135deg,#dbeafe,#bfdbfe);color:#1e40af;border:1px solid rgba(30,64,175,.3)}

.lesson-custom-scope .bio-size .egg-vs{display:flex;flex-direction:column;align-items:center;gap:.5rem}
.lesson-custom-scope .bio-size .vs-line{width:2px;height:30px;background:linear-gradient(180deg,transparent,var(--gold),transparent)}
.lesson-custom-scope .bio-size .vs-text{font-family:"Amiri Quran",serif;font-size:1.2rem;font-weight:800;color:var(--gold);padding:.4rem .85rem;background:#fff;border-radius:999px;box-shadow:0 6px 16px rgba(15,23,42,.15);border:2px solid rgba(212,175,55,.4)}

/* ═══════════ SCOPES BAND ═══════════ */
.lesson-custom-scope .bio-size .band-scopes{background:linear-gradient(135deg,#f1f5f9 0%,#e2e8f0 100%);border:1px solid rgba(100,116,139,.2)}
.lesson-custom-scope .bio-size .scopes-row{display:grid;grid-template-columns:1fr 1fr;gap:1.5rem;margin-top:1rem}

.lesson-custom-scope .bio-size .scope-card{position:relative;background:#fff;border-radius:1.25rem;overflow:hidden;border:2px solid;display:grid;grid-template-columns:1fr 1fr;transition:transform .3s,box-shadow .3s}
.lesson-custom-scope .bio-size .scope-card:hover{transform:translateY(-5px);box-shadow:0 16px 36px rgba(15,23,42,.15)}
.lesson-custom-scope .bio-size .light-card{border-color:rgba(251,191,36,.5)}
.lesson-custom-scope .bio-size .electron-card{border-color:rgba(139,92,246,.5)}

.lesson-custom-scope .bio-size .scope-visual{position:relative;padding:1.25rem;background:linear-gradient(135deg,#fef3c7,#fed7aa);display:flex;align-items:center;justify-content:center;min-height:220px}
.lesson-custom-scope .bio-size .electron-card .scope-visual{background:linear-gradient(135deg,#ede9fe,#ddd6fe)}

.lesson-custom-scope .bio-size .scope-apparatus{position:relative;width:120px;height:180px}
.lesson-custom-scope .bio-size .sa-eyepiece{position:absolute;top:0;left:50%;transform:translateX(-50%);width:26px;height:16px;background:linear-gradient(180deg,#94a3b8,#475569);border-radius:8px 8px 3px 3px;box-shadow:0 3px 8px rgba(15,23,42,.4)}
.lesson-custom-scope .bio-size .sa-tube{position:absolute;top:14px;left:50%;transform:translateX(-50%);width:20px;height:80px;background:linear-gradient(180deg,#cbd5e1,#475569);border-radius:4px}
.lesson-custom-scope .bio-size .sa-knob{position:absolute;top:40px;right:8px;width:14px;height:14px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#94a3b8,#334155);box-shadow:0 2px 6px rgba(15,23,42,.4)}
.lesson-custom-scope .bio-size .sa-knob.em-knob{background:radial-gradient(circle at 35% 30%,#a78bfa,#6d28d9);box-shadow:0 0 12px rgba(139,92,246,.6)}
.lesson-custom-scope .bio-size .sa-objective{position:absolute;top:92px;left:50%;transform:translateX(-50%);width:26px;height:16px;background:linear-gradient(180deg,#475569,#0f172a);border-radius:3px}
.lesson-custom-scope .bio-size .sa-stage{position:absolute;top:110px;left:50%;transform:translateX(-50%);width:90px;height:8px;background:#334155;border-radius:3px}
.lesson-custom-scope .bio-size .sa-slide{position:absolute;top:-6px;left:50%;transform:translateX(-50%);width:28px;height:6px;background:#fcd34d;border-radius:2px;box-shadow:0 0 12px rgba(251,191,36,.9);animation:slideGlow 2.5s ease-in-out infinite}
.lesson-custom-scope .bio-size .sa-sample{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:8px;height:8px;border-radius:50%;background:#10b981;box-shadow:0 0 8px rgba(16,185,129,.9)}
.lesson-custom-scope .bio-size .sa-sample.em-sample{background:#8b5cf6;box-shadow:0 0 8px rgba(139,92,246,.9)}
@keyframes slideGlow{0%,100%{opacity:.6;box-shadow:0 0 10px rgba(251,191,36,.6)}50%{opacity:1;box-shadow:0 0 22px rgba(251,191,36,1)}}
.lesson-custom-scope .bio-size .sa-arm{position:absolute;top:14px;right:0;width:14px;height:120px;background:linear-gradient(90deg,#64748b,#334155);border-radius:4px}
.lesson-custom-scope .bio-size .sa-base{position:absolute;bottom:0;left:50%;transform:translateX(-50%);width:100px;height:12px;background:linear-gradient(180deg,#475569,#1e293b);border-radius:6px}
.lesson-custom-scope .bio-size .sa-light{position:absolute;top:130px;left:50%;transform:translateX(-50%);width:28px;height:24px}
.lesson-custom-scope .bio-size .sa-beam{position:absolute;bottom:0;left:50%;transform:translateX(-50%);width:2px;height:22px;background:linear-gradient(0deg,rgba(251,191,36,.9),transparent);animation:beamUp 1.5s ease-out infinite}
.lesson-custom-scope .bio-size .sa-beam.b2{left:35%;animation-delay:.4s}
.lesson-custom-scope .bio-size .sa-beam.b3{left:65%;animation-delay:.8s}
.lesson-custom-scope .bio-size .em-light .sa-beam{background:linear-gradient(0deg,rgba(139,92,246,.9),transparent)}
@keyframes beamUp{0%{opacity:0;height:4px}40%{opacity:1;height:22px}100%{opacity:0;height:4px}}

.lesson-custom-scope .bio-size .scope-body{padding:1.25rem;text-align:right;display:flex;flex-direction:column;justify-content:center}
.lesson-custom-scope .bio-size .scope-name{font-size:1.15rem;font-weight:800;color:var(--em-d);margin:0 0 .2rem}
.lesson-custom-scope .bio-size .scope-name.em-name{color:#6d28d9}
.lesson-custom-scope .bio-size .scope-latin{font-size:.78rem;color:#94a3b8;font-style:italic;margin:0 0 .75rem}
.lesson-custom-scope .bio-size .scope-list{padding:0 1rem 0 0;margin:0;list-style:none;font-size:.9rem;color:#475569;line-height:1.75}
.lesson-custom-scope .bio-size .scope-list li{position:relative;padding-right:1.25rem;margin-bottom:.4rem}
.lesson-custom-scope .bio-size .scope-list li::before{content:'✦';position:absolute;right:0;top:0;color:var(--gold);font-weight:700}
.lesson-custom-scope .bio-size .em-list li::before{color:#8b5cf6}

/* ═══════════ GALLERY BAND ═══════════ */
.lesson-custom-scope .bio-size .band-gallery{background:linear-gradient(135deg,#f0fdf4 0%,#fef3c7 50%,#ede9fe 100%);border:1px solid rgba(5,150,105,.15)}
.lesson-custom-scope .bio-size .gallery{display:grid;grid-template-columns:repeat(6,1fr);gap:1rem;margin-top:1rem}

.lesson-custom-scope .bio-size .g-item{background:#fff;border-radius:1rem;padding:1.25rem .75rem;text-align:center;border:2px solid rgba(5,150,105,.2);transition:transform .25s,box-shadow .25s}
.lesson-custom-scope .bio-size .g-item:hover{transform:translateY(-6px) scale(1.02);box-shadow:0 12px 28px rgba(15,23,42,.15);border-color:var(--gold)}
.lesson-custom-scope .bio-size .g-shape{height:70px;position:relative;display:flex;align-items:center;justify-content:center;margin-bottom:.75rem}
.lesson-custom-scope .bio-size .g-label{font-size:.85rem;font-weight:600;color:var(--em-d);margin:0}

.lesson-custom-scope .bio-size .g-virus{position:relative;width:44px;height:44px}
.lesson-custom-scope .bio-size .vg-head{position:absolute;top:0;left:50%;transform:translateX(-50%);width:28px;height:28px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fef3c7,#f59e0b);box-shadow:0 0 14px rgba(245,158,11,.8);border:2px solid #d97706;animation:pulseSoft 3s ease-in-out infinite}
.lesson-custom-scope .bio-size .vg-tail{position:absolute;bottom:0;left:50%;transform:translateX(-50%);width:6px;height:14px;background:linear-gradient(180deg,#d97706,#78350f);border-radius:0 0 3px 3px}
.lesson-custom-scope .bio-size .vg-spike{position:absolute;width:6px;height:8px;background:#f59e0b;border-radius:3px 3px 0 0}
.lesson-custom-scope .bio-size .vg-spike:nth-child(3){top:-4px;left:8px;transform:rotate(-30deg)}
.lesson-custom-scope .bio-size .vg-spike:nth-child(4){top:-4px;right:8px;transform:rotate(30deg)}
.lesson-custom-scope .bio-size .vg-spike:nth-child(5){top:8px;left:-4px;transform:rotate(-70deg)}
.lesson-custom-scope .bio-size .vg-spike:nth-child(6){top:8px;right:-4px;transform:rotate(70deg)}

.lesson-custom-scope .bio-size .g-bacteria{position:relative;width:52px;height:34px}
.lesson-custom-scope .bio-size .bg-body{position:absolute;inset:4px 10px;border-radius:50%;background:linear-gradient(180deg,#fecaca,#dc2626);box-shadow:inset 0 0 12px rgba(127,29,29,.4),0 3px 8px rgba(220,38,38,.4)}
.lesson-custom-scope .bio-size .bg-nucleoid{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:22px;height:12px;border-radius:50%;background:repeating-linear-gradient(45deg,#7f1d1d 0 2px,#991b1b 2px 4px);opacity:.7}
.lesson-custom-scope .bio-size .bg-flag{position:absolute;right:-8px;top:50%;transform:translateY(-50%);width:14px;height:6px;border:2px solid #7f1d1d;border-top:none;border-radius:0 0 30px 30px;animation:flagWave 2s ease-in-out infinite}
.lesson-custom-scope .bio-size .bg-flag.f2{right:auto;left:-8px;border-radius:0 0 30px 30px;transform:translateY(-50%) scaleX(-1)}

.lesson-custom-scope .bio-size .g-red{position:relative;width:52px;height:52px}
.lesson-custom-scope .bio-size .rg-disc{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 40% 40%,#fecaca,#dc2626 70%,#7f1d1d);box-shadow:inset -4px -4px 10px rgba(120,53,15,.4),0 4px 12px rgba(220,38,38,.4);animation:pulseSoft 3s ease-in-out infinite}
.lesson-custom-scope .bio-size .rg-center{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:22px;height:22px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.6),transparent 70%)}
@keyframes pulseSoft{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}

.lesson-custom-scope .bio-size .g-neuron{position:relative;width:60px;height:60px}
.lesson-custom-scope .bio-size .ng-soma{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fef3c7,#f59e0b);box-shadow:0 0 14px rgba(245,158,11,.7);border:2px solid #d97706}
.lesson-custom-scope .bio-size .ng-nucleus{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:12px;height:12px;border-radius:50%;background:radial-gradient(circle,#7c2d12,#451a03);box-shadow:0 0 8px rgba(69,26,3,.9)}
.lesson-custom-scope .bio-size .ng-axon{position:absolute;top:50%;right:-2px;transform:translateY(-50%);width:22px;height:3px;background:linear-gradient(90deg,#d97706,transparent);border-radius:2px;animation:axonPulse 2s ease-in-out infinite}
@keyframes axonPulse{0%,100%{opacity:.6}50%{opacity:1}}
.lesson-custom-scope .bio-size .ng-den{position:absolute;width:14px;height:3px;background:#d97706;border-radius:2px}
.lesson-custom-scope .bio-size .ng-den.d1{top:14px;left:0;transform:rotate(-30deg)}
.lesson-custom-scope .bio-size .ng-den.d2{top:22px;left:-2px;transform:rotate(-10deg)}
.lesson-custom-scope .bio-size .ng-den.d3{bottom:14px;left:0;transform:rotate(30deg)}
.lesson-custom-scope .bio-size .ng-den.d4{bottom:22px;left:-2px;transform:rotate(10deg)}

.lesson-custom-scope .bio-size .g-plant{position:relative;width:56px;height:56px}
.lesson-custom-scope .bio-size .plg-wall{position:absolute;inset:0;border-radius:8px;background:linear-gradient(135deg,#bbf7d0,#4ade80);border:3px solid #166534;box-shadow:inset 0 0 16px rgba(22,101,52,.3)}
.lesson-custom-scope .bio-size .plg-vac{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:26px;height:26px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.9),rgba(191,219,254,.4))}
.lesson-custom-scope .bio-size .plg-nuc{position:absolute;top:10px;left:10px;width:12px;height:12px;border-radius:50%;background:radial-gradient(circle,#fcd34d,#b45309);box-shadow:0 0 8px rgba(212,175,55,.7)}
.lesson-custom-scope .bio-size .plg-chloro{position:absolute;width:10px;height:6px;border-radius:50%;background:radial-gradient(circle,#22c55e,#15803d);box-shadow:0 0 6px rgba(22,163,74,.7)}
.lesson-custom-scope .bio-size .plg-chloro.c1{top:26px;right:8px}
.lesson-custom-scope .bio-size .plg-chloro.c2{bottom:8px;right:14px}
.lesson-custom-scope .bio-size .plg-chloro.c3{bottom:8px;left:14px}

.lesson-custom-scope .bio-size .g-muscle{position:relative;width:56px;height:56px}
.lesson-custom-scope .bio-size .mg-fiber{position:absolute;left:50%;transform:translateX(-50%);width:8px;height:44px;background:linear-gradient(180deg,#fca5a5,#dc2626 70%,#7f1d1d);border-radius:4px;box-shadow:0 3px 8px rgba(220,38,38,.4)}
.lesson-custom-scope .bio-size .mg-fiber.f2{left:38%}
.lesson-custom-scope .bio-size .mg-fiber.f3{left:62%}
.lesson-custom-scope .bio-size .mg-stripe{position:absolute;inset:0;background:repeating-linear-gradient(0deg,transparent 0 4px,rgba(255,255,255,.4) 4px 6px,transparent 6px 12px);border-radius:4px;opacity:.5;animation:stripeMove 3s linear infinite}
@keyframes stripeMove{from{background-position:0 0}to{background-position:0 24px}}

/* ═══════════ TRUE/FALSE / QUIZ / WRITE ═══════════ */
.lesson-custom-scope .bio-size .band-tf{background:linear-gradient(135deg,#f0fdf4 0%,#ecfdf5 100%);border:1px solid rgba(5,150,105,.15)}
.lesson-custom-scope .bio-size .tf-duo{display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-top:.75rem}
.lesson-custom-scope .bio-size .tf-half{display:flex}

.lesson-custom-scope .bio-size .band-quiz{background:linear-gradient(135deg,#eff6ff 0%,#dbeafe 100%);border:1px solid rgba(14,165,233,.2)}
.lesson-custom-scope .bio-size .quiz-stack{display:grid;gap:1rem}

.lesson-custom-scope .bio-size .band-write{background:linear-gradient(135deg,#fef3c7 0%,#fde68a 100%);border:1px solid rgba(212,175,55,.4)}

/* ═══════════ CLOSING ═══════════ */
.lesson-custom-scope .bio-size .closing{position:relative;text-align:center;padding:3rem 2rem;background:linear-gradient(135deg,#0ea5e9 0%,#8b5cf6 50%,#047857 100%);color:#fef3c7;overflow:hidden;margin-top:2rem}
.lesson-custom-scope .bio-size .closing-shapes{position:absolute;inset:0;pointer-events:none}
.lesson-custom-scope .bio-size .cs-orb{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.4),transparent 70%);filter:blur(20px)}
.lesson-custom-scope .bio-size .cs-orb.orb-1{width:180px;height:180px;top:-40px;right:8%;animation:orbFloat1 8s ease-in-out infinite}
.lesson-custom-scope .bio-size .cs-orb.orb-2{width:220px;height:220px;bottom:-80px;left:6%;animation:orbFloat2 10s ease-in-out infinite}
.lesson-custom-scope .bio-size .cs-orb.orb-3{width:100px;height:100px;top:30%;left:35%;animation:orbFloat1 6s ease-in-out infinite .5s}
.lesson-custom-scope .bio-size .cs-orb.orb-4{width:140px;height:140px;bottom:10%;right:20%;animation:orbFloat2 7s ease-in-out infinite 1s}
.lesson-custom-scope .bio-size .cs-orb.orb-5{width:80px;height:80px;top:10%;left:15%;animation:orbFloat1 9s ease-in-out infinite 1.5s}
@keyframes orbFloat1{0%,100%{transform:translate(0,0)}50%{transform:translate(30px,-20px)}}
@keyframes orbFloat2{0%,100%{transform:translate(0,0)}50%{transform:translate(-20px,25px)}}

.lesson-custom-scope .bio-size .closing-content{position:relative;z-index:2}
.lesson-custom-scope .bio-size .closing-icon{font-size:3.5rem;margin-bottom:.5rem;display:inline-block;animation:closingFloat 3s ease-in-out infinite}
@keyframes closingFloat{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-8px) rotate(8deg)}}
.lesson-custom-scope .bio-size .closing-text{font-size:1.35rem;font-weight:800}
.lesson-custom-scope .bio-size .closing-sub{font-size:1rem;opacity:.9;margin-top:.35rem}

/* ═══════════ RESPONSIVE ═══════════ */
@media(max-width:1024px){
  .lesson-custom-scope .bio-size .hero{grid-template-columns:1fr;gap:1.5rem;padding:2rem 1.25rem}
  .lesson-custom-scope .bio-size .hero-title{justify-content:center;font-size:2.4rem}
  .lesson-custom-scope .bio-size .hero-sub{text-align:center}
  .lesson-custom-scope .bio-size .hero-meta{justify-content:center}
  .lesson-custom-scope .bio-size .scale-orbit{width:200px;height:200px}
  .lesson-custom-scope .bio-size .obj-grid{grid-template-columns:1fr}
  .lesson-custom-scope .bio-size .egg-compare{grid-template-columns:1fr;gap:1rem}
  .lesson-custom-scope .bio-size .scopes-row{grid-template-columns:1fr}
  .lesson-custom-scope .bio-size .scope-card{grid-template-columns:1fr}
  .lesson-custom-scope .bio-size .gallery{grid-template-columns:repeat(2,1fr)}
  .lesson-custom-scope .bio-size .tf-duo{grid-template-columns:1fr}
  .lesson-custom-scope .bio-size .band{padding:1.25rem 1rem;margin:1rem 0}
  .lesson-custom-scope .bio-size .book-mark{padding:.75rem 2rem}
  .lesson-custom-scope .bio-size .spec-axis{font-size:.55rem}
  .lesson-custom-scope .bio-size .spec-label{font-size:.55rem}
  .lesson-custom-scope .bio-size .spec-shape{transform:scale(.75)}
}`;

const payload = JSON.stringify({
  version: 1, blocks,
  layout: { html, css },
  i18n: { ar: { blocks, layout: { html, css } } }
});

(async () => {
  const id = 'lesson-g12-bio-1-1-04';
  const [r] = await db.query(
    `UPDATE school_lessons SET content_json = ?, content_json_published = ?,
       status = 'published', has_custom_layout = 1, exercise_block_count = 9,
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
