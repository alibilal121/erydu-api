// ═══════════════════════════════════════════════════════════════
//  lesson-g12-bio-1-1-11 — هيكل الخلية (Cytoskeleton)
//  Source: كتاب علم الأحياء — السادس الإعدادي العلمي · ص 20
//  Arabic only · كل النصوص حرفية من الكتاب
// ═══════════════════════════════════════════════════════════════
require('dotenv').config();
const db = require('../config/database');

// ── Blocks — كل نص من الكتاب حرفياً ──────────────────────────
const blocks = [
  // هيكل الخلية — النص الأساسي
  { id: 'callout_core', type: 'custom.callout', props: {
    kind: 'info',
    text: 'للخلايا حقيقية النوى جهاز مميز من الخيوط الدقيقة والنبيبات التي تكون هيكل الخلية، وهذه تعطي دعامة للخلية، وتحافظ على شكلها، ويستعمل هذا الجهاز من قبل العديد من الخلايا كوسائل حركة وانتقال للعضيات داخل الخلية.'
  }},
  { id: 'callout_microfilaments', type: 'custom.callout', props: {
    kind: 'tip',
    text: 'الخيوط الدقيقة (Microfilaments): هي تراكيب رقيقة ومستقيمة لوحظت لأول مرة بوضوح في الخلايا العضلية، وهي تتمثل بخيوط الأكتين المكونة من بروتين الأكتين وخيوط المايوسين وهي الأخرى مكونة من بروتين المايوسين وكلا النوعين مسؤول عن قدرة الخلية في التقلص والانبساط.'
  }},
  { id: 'callout_microtubules', type: 'custom.callout', props: {
    kind: 'tip',
    text: 'النبيبات الدقيقة (Microtubules): هي أكبر من الخيوط الدقيقة وتمثل تراكيب أنبوبية مكونة من بروتين يدعى تيوبيولين (Tubulin). وللنبيبات الدقيقة دور حيوي في حركة الكروموسومات أثناء انقسام الخلية وتعد مهمة بالنسبة للهيكل الخلوي، والتنظيم وانتقال المواد، فضلاً عن كونها تكون أجزاء أساسية في تركيب الأهداب والأسواط. والنبيبات الدقيقة التي توجد في سايتوبلازم الخلايا الحيوانية عادة وفي بعض الأحياء الواطئة مثل الطحالب والفطريات تقع بالقرب من النواة وتشكل الجسيمات المركزية (Centrosomes).'
  }},

  // ── صح / خطأ — كل إجابة مذكورة حرفياً في الكتاب ───────────
  { id: 'tf1', type: 'custom.trueFalse', props: {
    question: 'للخلايا حقيقية النوى جهاز مميز من الخيوط الدقيقة والنبيبات التي تكون هيكل الخلية.',
    answer: true,
    explanation: 'صحيح — هذا نص الكتاب حرفياً في بداية الدرس.'
  }},
  { id: 'tf2', type: 'custom.trueFalse', props: {
    question: 'هيكل الخلية يعطي دعامة للخلية ويحافظ على شكلها.',
    answer: true,
    explanation: 'صحيح — «وهذه تعطي دعامة للخلية، وتحافظ على شكلها».'
  }},
  { id: 'tf3', type: 'custom.trueFalse', props: {
    question: 'الخيوط الدقيقة تتمثل بخيوط الأكتين وخيوط المايوسين.',
    answer: true,
    explanation: 'صحيح — «وهي تتمثل بخيوط الأكتين المكونة من بروتين الأكتين وخيوط المايوسين وهي الأخرى مكونة من بروتين المايوسين».'
  }},
  { id: 'tf4', type: 'custom.trueFalse', props: {
    question: 'خيوط الأكتين وخيوط المايوسين مسؤولة عن قدرة الخلية في التقلص والانبساط.',
    answer: true,
    explanation: 'صحيح — «وكلا النوعين مسؤول عن قدرة الخلية في التقلص والانبساط».'
  }},
  { id: 'tf5', type: 'custom.trueFalse', props: {
    question: 'النبيبات الدقيقة أصغر من الخيوط الدقيقة.',
    answer: false,
    explanation: 'خطأ — «هي أكبر من الخيوط الدقيقة وتمثل تراكيب أنبوبية».'
  }},
  { id: 'tf6', type: 'custom.trueFalse', props: {
    question: 'النبيبات الدقيقة توجد في سايتوبلازم الخلايا الحيوانية وتشكل الجسيمات المركزية.',
    answer: true,
    explanation: 'صحيح — «والنبيبات الدقيقة التي توجد في سايتوبلازم الخلايا الحيوانية عادة... تقع بالقرب من النواة وتشكل الجسيمات المركزية (Centrosomes)».'
  }},

  // ── اختيار من متعدد — كل خيار مستمد من الكتاب ─────────────
  { id: 'q1', type: 'custom.quiz', props: {
    question: 'ما مكوّن هيكل الخلية كما ورد في الكتاب؟',
    options: [
      'الخيوط الدقيقة والنبيبات',
      'المايتوكوندريا والرايبوسومات',
      'الغشاء البلازمي والنواة',
      'أجسام كولجي والجسيمات الحالة'
    ],
    answerIndex: 0,
    explanation: 'نص الكتاب: «جهاز مميز من الخيوط الدقيقة والنبيبات التي تكون هيكل الخلية».'
  }},
  { id: 'q2', type: 'custom.quiz', props: {
    question: 'من أين اكتُشفت الخيوط الدقيقة لأول مرة بوضوح؟',
    options: ['الخلايا العصبية', 'الخلايا العضلية', 'الخلايا الجلدية', 'الخلايا النباتية'],
    answerIndex: 1,
    explanation: 'نص الكتاب: «لوحظت لأول مرة بوضوح في الخلايا العضلية».'
  }},
  { id: 'q3', type: 'custom.quiz', props: {
    question: 'ما وظيفة خيوط الأكتين والمايوسين معاً؟',
    options: [
      'تنظيم دخول الماء للخلية',
      'حركة الكروموسومات',
      'قدرة الخلية على التقلص والانبساط',
      'بناء البروتينات'
    ],
    answerIndex: 2,
    explanation: 'نص الكتاب: «كلا النوعين مسؤول عن قدرة الخلية في التقلص والانبساط».'
  }},
  { id: 'q4', type: 'custom.quiz', props: {
    question: 'ما البروتين الذي تتكون منه النبيبات الدقيقة؟',
    options: ['الأكتين', 'المايوسين', 'التيوبيولين (Tubulin)', 'الكولاجين'],
    answerIndex: 2,
    explanation: 'نص الكتاب: «مكونة من بروتين يدعى تيوبيولين (Tubulin)».'
  }},
  { id: 'q5', type: 'custom.quiz', props: {
    question: 'ما الدور الحيوي للنبيبات الدقيقة أثناء انقسام الخلية؟',
    options: [
      'بناء جدار الخلية الجديد',
      'حركة الكروموسومات',
      'إنتاج الطاقة',
      'تخزين المواد الغذائية'
    ],
    answerIndex: 1,
    explanation: 'نص الكتاب: «وللنبيبات الدقيقة دور حيوي في حركة الكروموسومات أثناء انقسام الخلية».'
  }},
  { id: 'q6', type: 'custom.quiz', props: {
    question: 'النبيبات الدقيقة تكون أجزاء أساسية في تركيب أيّ من الآتي؟',
    options: [
      'الغشاء البلازمي والنواة',
      'الرايبوسومات والمايتوكوندريا',
      'الأهداب والأسواط',
      'الفجوات والجسيمات الحالة'
    ],
    answerIndex: 2,
    explanation: 'نص الكتاب: «فضلًا عن كونها تكون أجزاء أساسية في تركيب الأهداب والأسواط».'
  }},

  // ── نشاط كتابي ────────────────────────────────────────────
  { id: 'writing1', type: 'custom.writing', props: {
    prompt: 'قارن بين الخيوط الدقيقة والنبيبات الدقيقة من حيث: التركيب والبروتين المكوّن والوظيفة.',
    hint: 'الخيوط الدقيقة: ... / النبيبات الدقيقة: ...',
    sample: 'الخيوط الدقيقة: تراكيب رقيقة ومستقيمة، مكونة من الأكتين والمايوسين، ووظيفتها التقلص والانبساط. النبيبات الدقيقة: تراكيب أنبوبية أكبر، مكونة من التيوبيولين، ولها دور في حركة الكروموسومات وانتقال المواد وتركيب الأهداب والأسواط.',
    minLength: 60,
    maxLength: 500,
    rows: 5
  }},
  { id: 'div', type: 'divider' }
];

// ═══════════════════════════════════════════════════════════════
//  HTML — التخطيط الكامل من البطاقة
// ═══════════════════════════════════════════════════════════════
const html = `<div class="bio-cytoskeleton ph-lesson ph-ar">

  <header class="ph-hero">
    <div class="ph-badge">الفصل الأول · الخلية</div>
    <h1 class="ph-title">هيكل الخلية</h1>
    <p class="ph-sub">(Cytoskeleton)</p>

    <div class="ho" aria-hidden="true">
      <div class="hc"></div>
      <div class="hn"></div>
      <i class="hf hf1"></i>
      <i class="hf hf2"></i>
      <i class="hf hf3"></i>
      <i class="hf hf4"></i>
      <i class="hf hf5"></i>
      <i class="ht ht1"></i>
      <i class="ht ht2"></i>
      <i class="ht ht3"></i>
      <i class="ht ht4"></i>
    </div>

    <div class="ph-meta">
      <span>ص 20</span>
      <span>الخيوط الدقيقة</span>
      <span>النبيبات الدقيقة</span>
    </div>
  </header>

  <section class="ph-objectives">
    <h2 class="ph-eyebrow">في هذا الدرس</h2>
    <ul class="ph-obj">
      <li>تعطي دعامة للخلية، وتحافظ على شكلها</li>
      <li>وسائل حركة وانتقال للعضيات داخل الخلية</li>
      <li>الخيوط الدقيقة والنبيبات الدقيقة</li>
    </ul>
  </section>

  <section class="ph-sec">
    <div class="ph-sec-head">
      <span class="ph-num">01</span>
      <h2 class="ph-h2">هيكل الخلية</h2>
    </div>
    <div class="ph-tags"><span class="ph-tag book">من الكتاب</span></div>
  </section>

  <div class="book-quote">
    للخلايا حقيقية النوى جهاز مميز من الخيوط الدقيقة والنبيبات التي تكون
    هيكل الخلية، وهذه تعطي دعامة للخلية، وتحافظ على شكلها، ويستعمل هذا
    الجهاز من قبل العديد من الخلايا كوسائل حركة وانتقال للعضيات داخل
    الخلية ويتكون من التراكيب الآتية:
  </div>

  <div class="ph-slot"><div data-block="callout_core"></div></div>

  <div class="shape-grid">
    <article class="shape-card">
      <div class="shape-stage support-stage" aria-hidden="true">
        <span class="support-cell"></span>
        <i class="support-line sl1"></i>
        <i class="support-line sl2"></i>
        <i class="support-line sl3"></i>
        <i class="support-line sl4"></i>
      </div>
      <b>دعامة للخلية</b>
      <p>وتحافظ على شكلها</p>
    </article>

    <article class="shape-card">
      <div class="shape-stage transport-stage" aria-hidden="true">
        <i class="transport-track tt1"></i>
        <i class="transport-track tt2"></i>
        <span class="transport-dot td1"></span>
        <span class="transport-dot td2"></span>
        <span class="transport-dot td3"></span>
      </div>
      <b>وسائل حركة</b>
      <p>وانتقال للعضيات داخل الخلية</p>
    </article>

    <article class="shape-card">
      <div class="shape-stage types-stage" aria-hidden="true">
        <i class="thin-line tl1"></i>
        <i class="thin-line tl2"></i>
        <i class="tube-line tub1"></i>
        <i class="tube-line tub2"></i>
      </div>
      <b>يتكون من</b>
      <p>الخيوط الدقيقة والنبيبات الدقيقة</p>
    </article>
  </div>

  <section class="bc">
    <div class="bc-top">
      <span class="bc-rec"></span>
      <b>مشهد متحرك: هيكل الخلية</b>
      <span class="bc-dur">8 ثوانٍ</span>
    </div>

    <details class="bc-pause">
      <summary aria-label="إيقاف أو تشغيل المشهد"></summary>
    </details>

    <div class="bs" role="img" aria-label="رسم متحرك للخيوط الدقيقة والنبيبات داخل الخلية">
      <div class="cs-cell"></div>
      <div class="cs-nucleus"></div>

      <i class="cs-fil cf1"></i>
      <i class="cs-fil cf2"></i>
      <i class="cs-fil cf3"></i>
      <i class="cs-fil cf4"></i>
      <i class="cs-fil cf5"></i>
      <i class="cs-fil cf6"></i>

      <i class="cs-tube ct1"></i>
      <i class="cs-tube ct2"></i>
      <i class="cs-tube ct3"></i>
      <i class="cs-tube ct4"></i>

      <div class="cs-org co1"></div>
      <div class="cs-org co2"></div>
      <div class="cs-org co3"></div>

      <div class="cs-chromosome cc1"></div>
      <div class="cs-chromosome cc2"></div>

      <div class="tg tag-a"><b>الخيوط الدقيقة</b></div>
      <div class="tg tag-b"><b>النبيبات الدقيقة</b></div>
      <div class="tg tag-c"><b>دعامة للخلية</b></div>
      <div class="tg tag-d"><b>انتقال للعضيات</b></div>
      <div class="tg tag-e"><b>حركة الكروموسومات</b></div>
    </div>

    <div class="bc-subs">
      <p class="c1">الخيوط الدقيقة والنبيبات تكون هيكل الخلية.</p>
      <p class="c2">تعطي دعامة للخلية وتحافظ على شكلها.</p>
      <p class="c3">ويستعمل هذا الجهاز كوسائل حركة وانتقال للعضيات داخل الخلية.</p>
      <p class="c4">وللنبيبات الدقيقة دور حيوي في حركة الكروموسومات أثناء انقسام الخلية.</p>
    </div>

    <div class="bc-bar"><div class="bc-prog"><i></i></div></div>

    <div class="bc-chips">
      <span>الدعامة</span>
      <span>الشكل</span>
      <span>الحركة</span>
      <span>العضيات</span>
      <span>الخيوط الدقيقة</span>
      <span>النبيبات الدقيقة</span>
    </div>

    <ol class="bc-script">
      <li>الخيوط الدقيقة والنبيبات تكون هيكل الخلية.</li>
      <li>تعطي دعامة للخلية وتحافظ على شكلها.</li>
      <li>ويستعمل هذا الجهاز كوسائل حركة وانتقال للعضيات داخل الخلية.</li>
      <li>وللنبيبات الدقيقة دور حيوي في حركة الكروموسومات أثناء انقسام الخلية.</li>
    </ol>
  </section>

  <section class="ph-sec">
    <div class="ph-sec-head">
      <span class="ph-num">02</span>
      <h2 class="ph-h2">الخيوط الدقيقة <span class="latin">(Microfilaments)</span></h2>
    </div>
    <div class="ph-tags"><span class="ph-tag book">من الكتاب</span></div>
  </section>

  <div class="book-quote">
    هي تراكيب رقيقة ومستقيمة لوحظت لأول مرة بوضوح في الخلايا العضلية،
    وهي تتمثل بخيوط الأكتين المكونة من بروتين الأكتين وخيوط المايوسين
    وهي الأخرى مكونة من بروتين المايوسين وكلا النوعين مسؤول عن قدرة
    الخلية في التقلص والانبساط.
  </div>

  <div class="ph-slot"><div data-block="callout_microfilaments"></div></div>

  <div class="micro-gallery">
    <article class="micro-card">
      <div class="micro-view straight-view" aria-hidden="true">
        <i></i><i></i><i></i><i></i><i></i>
      </div>
      <b>تراكيب رقيقة ومستقيمة</b>
    </article>

    <article class="micro-card">
      <div class="micro-view actin-view" aria-hidden="true">
        <span class="actin-chain ac1"></span>
        <span class="actin-chain ac2"></span>
      </div>
      <b>خيوط الأكتين</b>
      <p>مكونة من بروتين الأكتين</p>
    </article>

    <article class="micro-card">
      <div class="micro-view myosin-view" aria-hidden="true">
        <i class="myo-core"></i>
        <i class="myo-head mh1"></i>
        <i class="myo-head mh2"></i>
        <i class="myo-head mh3"></i>
        <i class="myo-head mh4"></i>
      </div>
      <b>خيوط المايوسين</b>
      <p>مكونة من بروتين المايوسين</p>
    </article>
  </div>

  <div class="lab micro-lab">
    <p class="lab-head"><i></i> اكتشف الخيوط الدقيقة</p>

    <details class="pt mfa">
      <summary>رقيقة ومستقيمة</summary>
      <div class="note">هي تراكيب رقيقة ومستقيمة لوحظت لأول مرة بوضوح في الخلايا العضلية.</div>
    </details>

    <details class="pt mfb">
      <summary>خيوط الأكتين</summary>
      <div class="note">خيوط الأكتين المكونة من بروتين الأكتين.</div>
    </details>

    <details class="pt mfc">
      <summary>خيوط المايوسين</summary>
      <div class="note">خيوط المايوسين وهي الأخرى مكونة من بروتين المايوسين.</div>
    </details>

    <details class="pt mfd">
      <summary>التقلص والانبساط</summary>
      <div class="note">كلا النوعين مسؤول عن قدرة الخلية في التقلص والانبساط.</div>
    </details>

    <div class="micro-fig" role="img" aria-label="رسم توضيحي للخيوط الدقيقة">
      <div class="muscle-cell"></div>
      <div class="actin-row ar1"></div>
      <div class="actin-row ar2"></div>
      <div class="actin-row ar3"></div>
      <div class="myosin-row mr1"></div>
      <div class="myosin-row mr2"></div>
      <span class="mf-highlight h-a"></span>
      <span class="mf-highlight h-b"></span>
      <span class="mf-highlight h-c"></span>
      <span class="mf-highlight h-d"></span>
      <div class="contract-arrow ca1"></div>
      <div class="contract-arrow ca2"></div>
    </div>

    <p class="lab-hint">افتح الأسماء واحدًا بعد الآخر لتمييز كل جزء في الشكل.</p>
  </div>

  <section class="ph-sec">
    <div class="ph-sec-head">
      <span class="ph-num">03</span>
      <h2 class="ph-h2">النبيبات الدقيقة <span class="latin">(Microtubules)</span></h2>
    </div>
    <div class="ph-tags"><span class="ph-tag book">من الكتاب</span></div>
  </section>

  <div class="book-quote">
    هي أكبر من الخيوط الدقيقة وتمثل تراكيب أنبوبية مكونة من بروتين يدعى
    تيوبيولين (Tubulin)، وللنبيبات الدقيقة دور حيوي في حركة الكروموسومات
    أثناء انقسام الخلية وتعد مهمة بالنسبة للهيكل الخلوي، والتنظيم وانتقال
    المواد، فضلًا عن كونها تكون أجزاء أساسية في تركيب الأهداب والأسواط،
    والنبيبات الدقيقة التي توجد في سايتوبلازم الخلايا الحيوانية عادة وفي
    بعض الأحياء الواطئة مثل الطحالب والفطريات تقع بالقرب من النواة وتشكل
    الجسيمات المركزية (Centrosomes).
  </div>

  <div class="ph-slot"><div data-block="callout_microtubules"></div></div>

  <div class="tube-gallery">
    <article class="tube-card">
      <div class="tube-view hollow-tube" aria-hidden="true">
        <div class="tube-body"></div>
        <div class="tube-mouth"></div>
      </div>
      <b>تراكيب أنبوبية</b>
      <p>مكونة من بروتين يدعى تيوبيولين (Tubulin)</p>
    </article>

    <article class="tube-card">
      <div class="tube-view chromosome-view" aria-hidden="true">
        <i class="spindle-line sp1"></i>
        <i class="spindle-line sp2"></i>
        <span class="chrom ch1"></span>
        <span class="chrom ch2"></span>
      </div>
      <b>حركة الكروموسومات</b>
      <p>أثناء انقسام الخلية</p>
    </article>

    <article class="tube-card">
      <div class="tube-view cilia-view" aria-hidden="true">
        <span class="cilia-base"></span>
        <i></i><i></i><i></i><i></i><i></i><i></i>
      </div>
      <b>الأهداب والأسواط</b>
      <p>تكون أجزاء أساسية في تركيبها</p>
    </article>
  </div>

  <div class="lab tube-lab">
    <p class="lab-head"><i></i> اكتشف النبيبات الدقيقة</p>

    <details class="pt mta">
      <summary>تراكيب أنبوبية</summary>
      <div class="note">هي أكبر من الخيوط الدقيقة وتمثل تراكيب أنبوبية.</div>
    </details>

    <details class="pt mtb">
      <summary>تيوبيولين (Tubulin)</summary>
      <div class="note">مكونة من بروتين يدعى تيوبيولين (Tubulin).</div>
    </details>

    <details class="pt mtc">
      <summary>حركة الكروموسومات</summary>
      <div class="note">للنبيبات الدقيقة دور حيوي في حركة الكروموسومات أثناء انقسام الخلية.</div>
    </details>

    <details class="pt mtd">
      <summary>التنظيم وانتقال المواد</summary>
      <div class="note">تعد مهمة بالنسبة للهيكل الخلوي، والتنظيم وانتقال المواد.</div>
    </details>

    <details class="pt mte">
      <summary>الأهداب والأسواط</summary>
      <div class="note">تكون أجزاء أساسية في تركيب الأهداب والأسواط.</div>
    </details>

    <div class="tube-fig" role="img" aria-label="رسم توضيحي للنبيبات الدقيقة">
      <div class="tf-cell"></div>
      <div class="tf-nucleus"></div>
      <i class="tf-tube tft1"></i>
      <i class="tf-tube tft2"></i>
      <i class="tf-tube tft3"></i>
      <i class="tf-tube tft4"></i>
      <i class="tf-tube tft5"></i>
      <span class="tf-org o1"></span>
      <span class="tf-org o2"></span>
      <span class="tf-chrom tc1"></span>
      <span class="tf-chrom tc2"></span>
      <div class="tf-cilia">
        <i></i><i></i><i></i><i></i><i></i>
      </div>
      <span class="tf-highlight th-a"></span>
      <span class="tf-highlight th-b"></span>
      <span class="tf-highlight th-c"></span>
      <span class="tf-highlight th-d"></span>
      <span class="tf-highlight th-e"></span>
    </div>

    <p class="lab-hint">افتح كل عنوان ليظهر موضعه أو وظيفته في المشهد.</p>
  </div>

  <section class="ph-sec">
    <div class="ph-sec-head">
      <span class="ph-num">04</span>
      <h2 class="ph-h2">قارن بين التركيبين</h2>
    </div>
    <div class="ph-tags"><span class="ph-tag book">من الكتاب</span></div>
  </section>

  <div class="compare-grid">
    <article class="compare-card">
      <div class="compare-icon filaments-icon" aria-hidden="true">
        <i></i><i></i><i></i><i></i>
      </div>
      <h3>الخيوط الدقيقة <small>(Microfilaments)</small></h3>
      <p>تراكيب رقيقة ومستقيمة.</p>
      <p>خيوط الأكتين وخيوط المايوسين.</p>
      <p>التقلص والانبساط.</p>
    </article>

    <article class="compare-card">
      <div class="compare-icon tubes-icon" aria-hidden="true">
        <i></i><i></i><i></i>
      </div>
      <h3>النبيبات الدقيقة <small>(Microtubules)</small></h3>
      <p>أكبر من الخيوط الدقيقة وتمثل تراكيب أنبوبية.</p>
      <p>مكونة من بروتين يدعى تيوبيولين (Tubulin).</p>
      <p>حركة الكروموسومات والتنظيم وانتقال المواد.</p>
    </article>
  </div>

  <section class="ph-sec">
    <div class="ph-sec-head">
      <span class="ph-num">05</span>
      <h2 class="ph-h2">الخلاصة</h2>
    </div>
  </section>

  <div class="summary-card">
    <p><b>هيكل الخلية:</b> الخيوط الدقيقة والنبيبات التي تكون هيكل الخلية تعطي دعامة للخلية، وتحافظ على شكلها، وتستعمل كوسائل حركة وانتقال للعضيات داخل الخلية.</p>
    <p><b>الخيوط الدقيقة:</b> خيوط الأكتين وخيوط المايوسين، وكلا النوعين مسؤول عن قدرة الخلية في التقلص والانبساط.</p>
    <p><b>النبيبات الدقيقة:</b> تراكيب أنبوبية مكونة من بروتين يدعى تيوبيولين (Tubulin)، ولها دور حيوي في حركة الكروموسومات أثناء انقسام الخلية، والتنظيم وانتقال المواد، وتكون أجزاء أساسية في تركيب الأهداب والأسواط.</p>
  </div>

  <section class="ph-practice">
    <b>اختبر نفسك</b>
    <span>راجع ما شاهدته في الدرس ثم أجب</span>
  </section>

  <div class="ph-slot"><div data-block="tf1"></div></div>
  <div class="ph-slot"><div data-block="tf2"></div></div>
  <div class="ph-slot"><div data-block="tf3"></div></div>
  <div class="ph-slot"><div data-block="tf4"></div></div>
  <div class="ph-slot"><div data-block="tf5"></div></div>
  <div class="ph-slot"><div data-block="tf6"></div></div>

  <div class="question-divider"><span>اختيار من متعدد</span></div>

  <div class="ph-slot"><div data-block="q1"></div></div>
  <div class="ph-slot"><div data-block="q2"></div></div>
  <div class="ph-slot"><div data-block="q3"></div></div>
  <div class="ph-slot"><div data-block="q4"></div></div>
  <div class="ph-slot"><div data-block="q5"></div></div>
  <div class="ph-slot"><div data-block="q6"></div></div>

  <div class="question-divider"><span>نشاط كتابي</span></div>

  <div class="ph-slot"><div data-block="writing1"></div></div>

  <footer class="ph-closing">
    <b>أحسنت! أنهيت درس هيكل الخلية</b>
    <span>الدرس التالي: الجسيمات المركزية</span>
  </footer>

</div>`;

// ═══════════════════════════════════════════════════════════════
//  CSS — الأنماط الكاملة من البطاقة
// ═══════════════════════════════════════════════════════════════
const css = `.lesson-custom-scope .bio-cytoskeleton{--ink:#10302B;--muted:#48675F;--paper:#F2FAF6;--card:#FFFFFF;--line:#D3E9E1;--teal:#0F766E;--teald:#0B5A54;--mint:#2DD4BF;--amber:#F59E0B;--amberd:#B45309;--violet:#6D58C9;--cyan:#0891B2;max-width:44rem;margin:0 auto;padding:0 1rem 3rem;font-family:"IBM Plex Sans Arabic","Noto Sans Arabic","Noto Naskh Arabic","Segoe UI",Tahoma,Arial,sans-serif;font-size:1.04rem;color:var(--ink);line-height:2;letter-spacing:0;background:var(--paper);direction:rtl;text-align:right}
.lesson-custom-scope .bio-cytoskeleton *{box-sizing:border-box;letter-spacing:0}

.lesson-custom-scope .bio-cytoskeleton .ph-hero{position:relative;overflow:hidden;text-align:center;color:#fff;padding:2.2rem 1.2rem 1.7rem;border-radius:1.7rem;margin:1rem 0 1.4rem;background:radial-gradient(circle at 12% 10%,rgba(251,191,36,.38),transparent 38%),radial-gradient(circle at 92% 92%,rgba(45,212,191,.4),transparent 42%),linear-gradient(140deg,#0A332F 0%,#0F766E 58%,#16A394 100%);box-shadow:0 18px 40px -18px rgba(10,51,47,.7)}
.lesson-custom-scope .bio-cytoskeleton .ph-hero::before{content:"";position:absolute;inset:-30%;pointer-events:none;background:repeating-linear-gradient(65deg,transparent 0 38px,rgba(255,255,255,.028) 39px 40px);animation:bio11-hero-grid 15s linear infinite}
.lesson-custom-scope .bio-cytoskeleton .ph-badge{position:relative;z-index:2;display:inline-block;font-size:.82rem;padding:.25rem 1rem;border-radius:999px;margin-bottom:.7rem;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.35)}
.lesson-custom-scope .bio-cytoskeleton .ph-title{position:relative;z-index:2;font-size:2.35rem;font-weight:800;line-height:1.5;margin:0 0 .2rem}
.lesson-custom-scope .bio-cytoskeleton .ph-sub{position:relative;z-index:2;font-size:1rem;opacity:.95;max-width:30rem;margin:0 auto .6rem;line-height:1.9}
.lesson-custom-scope .bio-cytoskeleton .ph-meta{position:relative;z-index:2;display:flex;gap:1.1rem;justify-content:center;flex-wrap:wrap;font-size:.86rem;margin-top:.4rem}

.lesson-custom-scope .bio-cytoskeleton .ho{position:relative;z-index:2;width:13rem;height:9rem;margin:0 auto .5rem;direction:ltr}
.lesson-custom-scope .bio-cytoskeleton .ho .hc{position:absolute;left:1.1rem;top:.4rem;width:10.6rem;height:8rem;border-radius:48% 52% 46% 54% / 55% 45% 55% 45%;background:radial-gradient(circle at 38% 28%,#e3f8ef,#86d3bb);border:.2rem solid #2c9a83;box-shadow:0 0 2rem rgba(45,212,191,.55);animation:bio11-breath 4s ease-in-out infinite}
.lesson-custom-scope .bio-cytoskeleton .ho .hn{position:absolute;left:4.85rem;top:2.6rem;width:3rem;height:3rem;border-radius:50%;background:radial-gradient(circle at 35% 30%,#c8bcf8,#6a55c7);border:.12rem solid #4a39a8}
.lesson-custom-scope .bio-cytoskeleton .ho .hf,.lesson-custom-scope .bio-cytoskeleton .ho .ht{position:absolute;left:6.2rem;top:4.1rem;display:block;transform-origin:left center}
.lesson-custom-scope .bio-cytoskeleton .ho .hf{width:4.8rem;height:.13rem;border-radius:999px;background:#F8D477;box-shadow:0 0 .4rem rgba(248,212,119,.7);animation:bio11-filament-glow 2.8s ease-in-out infinite alternate}
.lesson-custom-scope .bio-cytoskeleton .ho .hf1{transform:rotate(18deg)}
.lesson-custom-scope .bio-cytoskeleton .ho .hf2{transform:rotate(74deg);animation-delay:-.6s}
.lesson-custom-scope .bio-cytoskeleton .ho .hf3{transform:rotate(148deg);animation-delay:-1.2s}
.lesson-custom-scope .bio-cytoskeleton .ho .hf4{transform:rotate(220deg);animation-delay:-1.8s}
.lesson-custom-scope .bio-cytoskeleton .ho .hf5{transform:rotate(302deg);animation-delay:-2.2s}
.lesson-custom-scope .bio-cytoskeleton .ho .ht{width:4rem;height:.46rem;border-radius:999px;background:repeating-linear-gradient(90deg,#67E8F9 0 .55rem,#0891B2 .55rem 1rem);border:.1rem solid #087F99;box-shadow:0 0 .55rem rgba(103,232,249,.45);animation:bio11-tube-glow 3.2s ease-in-out infinite alternate}
.lesson-custom-scope .bio-cytoskeleton .ho .ht1{transform:rotate(-24deg)}
.lesson-custom-scope .bio-cytoskeleton .ho .ht2{transform:rotate(105deg);animation-delay:-.8s}
.lesson-custom-scope .bio-cytoskeleton .ho .ht3{transform:rotate(182deg);animation-delay:-1.6s}
.lesson-custom-scope .bio-cytoskeleton .ho .ht4{transform:rotate(258deg);animation-delay:-2.4s}

.lesson-custom-scope .bio-cytoskeleton .ph-objectives{background:var(--card);border:1px solid var(--line);border-radius:1.1rem;padding:1.1rem 1.3rem;margin:1.2rem 0}
.lesson-custom-scope .bio-cytoskeleton .ph-eyebrow{font-size:.9rem;color:var(--muted);margin:0 0 .5rem;font-weight:700}
.lesson-custom-scope .bio-cytoskeleton .ph-obj{list-style:none;padding:0;margin:0;font-size:1rem}
.lesson-custom-scope .bio-cytoskeleton .ph-obj li{position:relative;padding:.1rem 1.7rem .1rem 0}
.lesson-custom-scope .bio-cytoskeleton .ph-obj li::before{content:"";position:absolute;right:0;top:.75rem;width:.7rem;height:.7rem;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe3a8,#f59e0b)}
.lesson-custom-scope .bio-cytoskeleton .ph-slot{margin:1rem 0}
.lesson-custom-scope .bio-cytoskeleton .ph-slot p{margin:0 0 .7rem;font-size:1.04rem;line-height:2.05;color:var(--ink);white-space:pre-wrap}
.lesson-custom-scope .bio-cytoskeleton .ph-sec{margin:2.4rem 0 .8rem}
.lesson-custom-scope .bio-cytoskeleton .ph-sec-head{display:flex;align-items:center;gap:.75rem;margin-bottom:.45rem}
.lesson-custom-scope .bio-cytoskeleton .ph-num{flex:none;width:2.5rem;height:2.5rem;border-radius:.85rem;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:.95rem;background:linear-gradient(135deg,#F59E0B,#0F766E)}
.lesson-custom-scope .bio-cytoskeleton .ph-h2{font-size:1.4rem;font-weight:800;margin:0;line-height:1.6}
.lesson-custom-scope .bio-cytoskeleton .ph-h2 .latin{color:var(--teal);font-size:.72em;font-weight:700;white-space:nowrap}
.lesson-custom-scope .bio-cytoskeleton .ph-tags{display:flex;gap:.4rem;flex-wrap:wrap;margin:0 0 .6rem}
.lesson-custom-scope .bio-cytoskeleton .ph-tag{font-size:.78rem;font-weight:700;padding:.1rem .75rem;border-radius:999px}
.lesson-custom-scope .bio-cytoskeleton .ph-tag.book{background:rgba(15,118,110,.12);color:var(--teald)}

.lesson-custom-scope .bio-cytoskeleton .book-quote{position:relative;margin:.8rem 0 1.1rem;padding:1rem 1.1rem;background:#FFFDF7;border:1px solid #F3E3B9;border-right:.32rem solid #D59B24;border-radius:1rem;color:#453819;font-size:1rem;line-height:2.1;box-shadow:0 10px 24px -20px rgba(91,61,10,.45)}
.lesson-custom-scope .bio-cytoskeleton .book-quote::before{content:"";position:absolute;right:.9rem;top:-.35rem;width:2.7rem;height:.14rem;border-radius:999px;background:#F59E0B}

.lesson-custom-scope .bio-cytoskeleton .shape-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.75rem;margin:1.2rem 0 1.8rem}
.lesson-custom-scope .bio-cytoskeleton .shape-card{padding:.75rem;background:#fff;border:1px solid var(--line);border-radius:1.1rem;box-shadow:0 10px 24px -20px rgba(10,51,47,.5)}
.lesson-custom-scope .bio-cytoskeleton .shape-card > b{display:block;margin-top:.55rem;font-size:.95rem}
.lesson-custom-scope .bio-cytoskeleton .shape-card > p{margin:.1rem 0 0;color:var(--muted);font-size:.82rem;line-height:1.7}
.lesson-custom-scope .bio-cytoskeleton .shape-stage{position:relative;height:7.2rem;overflow:hidden;border-radius:.85rem;background:radial-gradient(circle at 50% 42%,#E9F9F2,#D8F2E8)}

.lesson-custom-scope .bio-cytoskeleton .support-cell{position:absolute;right:29%;top:18%;width:43%;height:64%;border-radius:50% 45% 51% 49% / 45% 54% 46% 55%;background:#9ADAC6;border:.15rem solid #2C9A83}
.lesson-custom-scope .bio-cytoskeleton .support-line{position:absolute;right:50%;top:50%;display:block;width:42%;height:.16rem;transform-origin:right center;background:#D59B24;border-radius:999px;animation:bio11-support-pulse 2.6s ease-in-out infinite alternate}
.lesson-custom-scope .bio-cytoskeleton .sl1{transform:rotate(10deg)}
.lesson-custom-scope .bio-cytoskeleton .sl2{transform:rotate(95deg);animation-delay:-.5s}
.lesson-custom-scope .bio-cytoskeleton .sl3{transform:rotate(185deg);animation-delay:-1s}
.lesson-custom-scope .bio-cytoskeleton .sl4{transform:rotate(278deg);animation-delay:-1.5s}

.lesson-custom-scope .bio-cytoskeleton .transport-track{position:absolute;right:10%;width:80%;height:.22rem;border-radius:999px;background:repeating-linear-gradient(90deg,#0891B2 0 .7rem,transparent .7rem 1rem)}
.lesson-custom-scope .bio-cytoskeleton .tt1{top:35%}
.lesson-custom-scope .bio-cytoskeleton .tt2{top:65%}
.lesson-custom-scope .bio-cytoskeleton .transport-dot{position:absolute;width:1rem;height:1rem;border-radius:50%;background:#F59E0B;box-shadow:0 0 .8rem rgba(245,158,11,.5)}
.lesson-custom-scope .bio-cytoskeleton .td1{right:14%;top:calc(35% - .38rem);animation:bio11-transport-a 3.4s ease-in-out infinite}
.lesson-custom-scope .bio-cytoskeleton .td2{right:30%;top:calc(65% - .38rem);animation:bio11-transport-b 3.1s ease-in-out infinite}
.lesson-custom-scope .bio-cytoskeleton .td3{right:57%;top:calc(35% - .38rem);animation:bio11-transport-c 2.8s ease-in-out infinite}

.lesson-custom-scope .bio-cytoskeleton .thin-line{position:absolute;right:12%;width:76%;height:.14rem;background:#D59B24;border-radius:999px}
.lesson-custom-scope .bio-cytoskeleton .tl1{top:29%;transform:rotate(7deg)}
.lesson-custom-scope .bio-cytoskeleton .tl2{top:43%;transform:rotate(-6deg)}
.lesson-custom-scope .bio-cytoskeleton .tube-line{position:absolute;right:12%;width:76%;height:.65rem;border:.12rem solid #087F99;border-radius:999px;background:repeating-linear-gradient(90deg,#67E8F9 0 .55rem,#0891B2 .55rem .95rem)}
.lesson-custom-scope .bio-cytoskeleton .tub1{top:60%;transform:rotate(5deg)}
.lesson-custom-scope .bio-cytoskeleton .tub2{top:73%;transform:rotate(-5deg)}

.lesson-custom-scope .bio-cytoskeleton .bc{display:grid;grid-template-columns:minmax(0,1fr);direction:ltr;position:relative;background:#06201f;border-radius:1.5rem;padding:.7rem .7rem .9rem;margin:1.2rem 0 2rem;box-shadow:0 18px 40px -20px rgba(6,32,31,.9);color:#fff}
.lesson-custom-scope .bio-cytoskeleton .bc > *{grid-column:1}
.lesson-custom-scope .bio-cytoskeleton .bc-top{grid-row:1;direction:rtl;display:flex;align-items:center;gap:.5rem;font-size:.9rem;padding:.2rem .4rem .6rem;color:#CFEEE6}
.lesson-custom-scope .bio-cytoskeleton .bc-top b{color:#fff}
.lesson-custom-scope .bio-cytoskeleton .bc-rec{width:.55rem;height:.55rem;border-radius:50%;background:#FF6B6B;animation:bio11-blink 1.4s infinite}
.lesson-custom-scope .bio-cytoskeleton .bc-dur{margin-inline-start:auto;font-size:.8rem;opacity:.85}
.lesson-custom-scope .bio-cytoskeleton .bs{grid-row:2;justify-self:center;position:relative;width:60em;height:34em;margin:0 auto;font-size:min(calc((100vw - 4.2rem)/60),.66rem);color:#fff;direction:ltr;border-radius:1.2em;overflow:hidden;background:radial-gradient(circle at 50% 45%,#14524D 0,#0A2F2C 55%,#05181A 100%);line-height:1.3;box-shadow:inset 0 0 6em rgba(0,0,0,.65)}
.lesson-custom-scope .bio-cytoskeleton .bs::before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 20% 20%,rgba(255,255,255,.05),transparent 30%),radial-gradient(circle at 80% 78%,rgba(255,255,255,.04),transparent 26%)}
.lesson-custom-scope .bio-cytoskeleton .bs > *{position:absolute}
.lesson-custom-scope .bio-cytoskeleton .bs b{font-weight:700;direction:rtl}
.lesson-custom-scope .bio-cytoskeleton .cs-cell{left:8em;top:2.8em;width:44em;height:28.5em;border-radius:48% 52% 46% 54% / 55% 45% 55% 45%;background:radial-gradient(circle at 38% 28%,#E3F8EF,#86D3BB);border:.55em solid #2C9A83;box-shadow:inset 0 0 3em rgba(15,118,110,.22);opacity:.9;animation:bio11-scene-cell 8s linear infinite}
.lesson-custom-scope .bio-cytoskeleton .cs-nucleus{left:24em;top:11em;width:10em;height:10em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#C8BCF8,#6A55C7);border:.35em solid #4A39A8;box-shadow:0 0 2em rgba(106,85,199,.35)}
.lesson-custom-scope .bio-cytoskeleton .cs-fil,.lesson-custom-scope .bio-cytoskeleton .cs-tube{left:29em;top:16em;transform-origin:left center}
.lesson-custom-scope .bio-cytoskeleton .cs-fil{width:19em;height:.3em;border-radius:999px;background:linear-gradient(90deg,#C88717,#FFE4A2,#D59B24);box-shadow:0 0 .8em rgba(255,222,145,.65);opacity:0;animation:bio11-cinema-fil 8s linear infinite}
.lesson-custom-scope .bio-cytoskeleton .cf1{transform:rotate(12deg)}
.lesson-custom-scope .bio-cytoskeleton .cf2{transform:rotate(61deg);animation-delay:-.15s}
.lesson-custom-scope .bio-cytoskeleton .cf3{transform:rotate(118deg);animation-delay:-.3s}
.lesson-custom-scope .bio-cytoskeleton .cf4{transform:rotate(176deg);animation-delay:-.45s}
.lesson-custom-scope .bio-cytoskeleton .cf5{transform:rotate(238deg);animation-delay:-.6s}
.lesson-custom-scope .bio-cytoskeleton .cf6{transform:rotate(303deg);animation-delay:-.75s}
.lesson-custom-scope .bio-cytoskeleton .cs-tube{width:17em;height:1.35em;border:.25em solid #087F99;border-radius:999px;background:repeating-linear-gradient(90deg,#67E8F9 0 1.4em,#0891B2 1.4em 2.35em);box-shadow:0 0 1.1em rgba(103,232,249,.35);opacity:0;animation:bio11-cinema-tube 8s linear infinite}
.lesson-custom-scope .bio-cytoskeleton .ct1{transform:rotate(-25deg)}
.lesson-custom-scope .bio-cytoskeleton .ct2{transform:rotate(82deg);animation-delay:-.2s}
.lesson-custom-scope .bio-cytoskeleton .ct3{transform:rotate(165deg);animation-delay:-.4s}
.lesson-custom-scope .bio-cytoskeleton .ct4{transform:rotate(265deg);animation-delay:-.6s}
.lesson-custom-scope .bio-cytoskeleton .cs-org{width:2.4em;height:2.4em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFE3A8,#F59E0B 60%,#B45309);border:.14em solid #7C3A06;opacity:0;animation:bio11-org-move 8s linear infinite}
.lesson-custom-scope .bio-cytoskeleton .co1{left:41em;top:9em}
.lesson-custom-scope .bio-cytoskeleton .co2{left:39em;top:22em;animation-delay:-.25s}
.lesson-custom-scope .bio-cytoskeleton .co3{left:12em;top:16em;animation-delay:-.5s}
.lesson-custom-scope .bio-cytoskeleton .cs-chromosome{left:27em;top:13.5em;width:2em;height:5.5em;opacity:0;animation:bio11-chromosome-move 8s linear infinite}
.lesson-custom-scope .bio-cytoskeleton .cs-chromosome::before,.lesson-custom-scope .bio-cytoskeleton .cs-chromosome::after{content:"";position:absolute;left:.75em;top:0;width:.55em;height:5.4em;border-radius:999px;background:#D8B4FE;box-shadow:0 0 .8em rgba(216,180,254,.35)}
.lesson-custom-scope .bio-cytoskeleton .cs-chromosome::before{transform:rotate(33deg)}
.lesson-custom-scope .bio-cytoskeleton .cs-chromosome::after{transform:rotate(-33deg)}
.lesson-custom-scope .bio-cytoskeleton .cc2{left:31em;top:14.5em;animation-delay:-.25s}
.lesson-custom-scope .bio-cytoskeleton .tg{background:rgba(5,24,26,.82);border:.15em solid rgba(255,255,255,.45);border-radius:1em;padding:.35em 1em;white-space:nowrap;opacity:0}
.lesson-custom-scope .bio-cytoskeleton .tg b{font-size:1.8em;color:#FDE7B0;line-height:1.4}
.lesson-custom-scope .bio-cytoskeleton .tag-a{left:3em;top:4em;animation:bio11-tag-a 8s linear infinite}
.lesson-custom-scope .bio-cytoskeleton .tag-b{right:3em;top:4em;animation:bio11-tag-b 8s linear infinite}
.lesson-custom-scope .bio-cytoskeleton .tag-c{left:4em;bottom:3em;animation:bio11-tag-c 8s linear infinite}
.lesson-custom-scope .bio-cytoskeleton .tag-d{right:4em;bottom:3em;animation:bio11-tag-d 8s linear infinite}
.lesson-custom-scope .bio-cytoskeleton .tag-e{left:21em;bottom:2em;animation:bio11-tag-e 8s linear infinite}
.lesson-custom-scope .bio-cytoskeleton .bc-subs{grid-row:3;position:relative;min-height:4.3rem;margin-top:.6rem;padding:.6rem .6rem .2rem;direction:rtl;text-align:center;overflow:hidden}
.lesson-custom-scope .bio-cytoskeleton .bc-subs p{position:absolute;inset:.3rem .7rem auto;margin:0;color:#F4FFF9;font-size:.92rem;font-weight:700;line-height:1.8;opacity:0;animation:bio11-subtitle 8s linear infinite}
.lesson-custom-scope .bio-cytoskeleton .bc-subs .c2{animation-delay:-6s}
.lesson-custom-scope .bio-cytoskeleton .bc-subs .c3{animation-delay:-4s}
.lesson-custom-scope .bio-cytoskeleton .bc-subs .c4{animation-delay:-2s}
.lesson-custom-scope .bio-cytoskeleton .bc-bar{grid-row:4;display:flex;align-items:center;min-height:2.2rem;direction:ltr;padding:0 .25rem}
.lesson-custom-scope .bio-cytoskeleton .bc-pause{grid-row:4;align-self:center;justify-self:start;z-index:7;margin-left:.3rem}
.lesson-custom-scope .bio-cytoskeleton .bc-pause summary{list-style:none;cursor:pointer;width:2.7rem;height:2.05rem;display:flex;align-items:center;justify-content:center;border:0;border-radius:.65rem;background:#FBBF24;box-shadow:0 .25rem .8rem rgba(0,0,0,.28)}
.lesson-custom-scope .bio-cytoskeleton .bc-pause summary::-webkit-details-marker{display:none}
.lesson-custom-scope .bio-cytoskeleton .bc-pause summary::before,.lesson-custom-scope .bio-cytoskeleton .bc-pause summary::after{content:"";width:.26rem;height:.9rem;border-radius:.1rem;background:#3B2100}
.lesson-custom-scope .bio-cytoskeleton .bc-pause summary::before{margin-left:.28rem}
.lesson-custom-scope .bio-cytoskeleton .bc-pause[open] summary::before{width:0;height:0;margin:0;border-style:solid;border-width:.55rem 0 .55rem .95rem;border-color:transparent transparent transparent #3B2100;background:none;border-radius:0;transform:translateX(.12rem)}
.lesson-custom-scope .bio-cytoskeleton .bc-pause[open] summary::after{display:none}
.lesson-custom-scope .bio-cytoskeleton .bc-pause summary:focus-visible{outline:3px solid #fff;outline-offset:2px}
.lesson-custom-scope .bio-cytoskeleton .bc-prog{flex:1;height:.4rem;border-radius:999px;background:rgba(255,255,255,.2);overflow:hidden;margin-left:3.6rem;direction:rtl}
.lesson-custom-scope .bio-cytoskeleton .bc-prog i{display:block;height:100%;width:100%;transform-origin:100% 50%;background:linear-gradient(270deg,#FBBF24,#2DD4BF);animation:bio11-progress 8s linear infinite}
.lesson-custom-scope .bio-cytoskeleton .bc-chips{grid-row:5;display:flex;gap:.3rem;padding:.65rem .2rem 0;flex-wrap:wrap;justify-content:center;direction:rtl}
.lesson-custom-scope .bio-cytoskeleton .bc-chips span{font-size:.8rem;padding:.15rem .7rem;border-radius:999px;background:rgba(255,255,255,.14);color:rgba(255,255,255,.78)}
.lesson-custom-scope .bio-cytoskeleton .bc-script{grid-row:6;display:none;margin:.6rem 0 0;padding-right:1.3rem;font-size:.95rem;color:#DFF5EF;direction:rtl}
.lesson-custom-scope .bio-cytoskeleton .bc:has(.bc-pause[open]) .bs *,.lesson-custom-scope .bio-cytoskeleton .bc:has(.bc-pause[open]) .bs,.lesson-custom-scope .bio-cytoskeleton .bc:has(.bc-pause[open]) .bc-subs p,.lesson-custom-scope .bio-cytoskeleton .bc:has(.bc-pause[open]) .bc-prog i,.lesson-custom-scope .bio-cytoskeleton .bc:has(.bc-pause[open]) .bc-rec{animation-play-state:paused!important}

.lesson-custom-scope .bio-cytoskeleton .micro-gallery,.lesson-custom-scope .bio-cytoskeleton .tube-gallery{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.75rem;margin:1rem 0 1.3rem}
.lesson-custom-scope .bio-cytoskeleton .micro-card,.lesson-custom-scope .bio-cytoskeleton .tube-card{background:#fff;border:1px solid var(--line);border-radius:1.1rem;padding:.72rem;box-shadow:0 10px 24px -20px rgba(10,51,47,.5)}
.lesson-custom-scope .bio-cytoskeleton .micro-card > b,.lesson-custom-scope .bio-cytoskeleton .tube-card > b{display:block;margin-top:.55rem;font-size:.92rem}
.lesson-custom-scope .bio-cytoskeleton .micro-card > p,.lesson-custom-scope .bio-cytoskeleton .tube-card > p{margin:.1rem 0 0;color:var(--muted);font-size:.78rem;line-height:1.7}
.lesson-custom-scope .bio-cytoskeleton .micro-view,.lesson-custom-scope .bio-cytoskeleton .tube-view{position:relative;height:7.2rem;overflow:hidden;border-radius:.85rem;background:radial-gradient(circle at 50% 45%,#FAF8EC,#F5F2DF)}

.lesson-custom-scope .bio-cytoskeleton .straight-view i{position:absolute;right:10%;width:80%;height:.18rem;border-radius:999px;background:linear-gradient(90deg,#B77717,#FFE3A2,#C98A20);animation:bio11-straight-wave 3s ease-in-out infinite alternate}
.lesson-custom-scope .bio-cytoskeleton .straight-view i:nth-child(1){top:18%}
.lesson-custom-scope .bio-cytoskeleton .straight-view i:nth-child(2){top:34%;animation-delay:-.4s}
.lesson-custom-scope .bio-cytoskeleton .straight-view i:nth-child(3){top:50%;animation-delay:-.8s}
.lesson-custom-scope .bio-cytoskeleton .straight-view i:nth-child(4){top:66%;animation-delay:-1.2s}
.lesson-custom-scope .bio-cytoskeleton .straight-view i:nth-child(5){top:82%;animation-delay:-1.6s}

.lesson-custom-scope .bio-cytoskeleton .actin-chain{position:absolute;right:9%;width:82%;height:1.25rem;background:radial-gradient(circle,#EAA83F 0 .32rem,transparent .34rem) 0 0 / 1rem 1rem repeat-x;animation:bio11-actin-shift 3.2s linear infinite}
.lesson-custom-scope .bio-cytoskeleton .ac1{top:32%}
.lesson-custom-scope .bio-cytoskeleton .ac2{top:54%;transform:translateX(.5rem);animation-direction:reverse}

.lesson-custom-scope .bio-cytoskeleton .myo-core{position:absolute;right:13%;left:13%;top:48%;height:.35rem;border-radius:999px;background:#6D58C9}
.lesson-custom-scope .bio-cytoskeleton .myo-head{position:absolute;width:1.2rem;height:1.2rem;border-radius:50%;border:.22rem solid #6D58C9;border-bottom-color:transparent;animation:bio11-myosin-head 1.8s ease-in-out infinite alternate}
.lesson-custom-scope .bio-cytoskeleton .mh1{right:21%;top:26%}
.lesson-custom-scope .bio-cytoskeleton .mh2{right:39%;top:52%;transform:rotate(180deg);animation-delay:-.4s}
.lesson-custom-scope .bio-cytoskeleton .mh3{left:28%;top:25%;animation-delay:-.8s}
.lesson-custom-scope .bio-cytoskeleton .mh4{left:12%;top:52%;transform:rotate(180deg);animation-delay:-1.2s}

.lesson-custom-scope .bio-cytoskeleton .lab{display:flex;flex-direction:column;gap:.55rem;background:var(--card);border:1px solid var(--line);border-radius:1.3rem;padding:.9rem;margin:1.2rem 0;box-shadow:0 10px 24px -18px rgba(10,51,47,.5)}
.lesson-custom-scope .bio-cytoskeleton .lab-head{order:-2;display:flex;align-items:center;gap:.55rem;font-weight:800;font-size:1.05rem;margin:0}
.lesson-custom-scope .bio-cytoskeleton .lab-head i{flex:none;width:1.1rem;height:1.1rem;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFE3A8,#F59E0B 60%,#B45309)}
.lesson-custom-scope .bio-cytoskeleton .lab-hint{order:5;font-size:.85rem;color:var(--muted);margin:.2rem 0 0;line-height:1.8}
.lesson-custom-scope .bio-cytoskeleton .pt{margin:0}
.lesson-custom-scope .bio-cytoskeleton .pt summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:.6rem;min-height:2.9rem;padding:.35rem 1rem;border:1.5px solid var(--line);border-radius:.95rem;font-weight:700;font-size:1rem;background:var(--card);transition:border-color .2s,transform .2s}
.lesson-custom-scope .bio-cytoskeleton .pt summary::-webkit-details-marker{display:none}
.lesson-custom-scope .bio-cytoskeleton .pt summary:hover{border-color:var(--teal);transform:translateY(-1px)}
.lesson-custom-scope .bio-cytoskeleton .pt summary::after{content:"";margin-right:auto;width:.55rem;height:.55rem;border:solid var(--teal);border-width:0 0 2.5px 2.5px;transform:rotate(-45deg);transition:transform .25s}
.lesson-custom-scope .bio-cytoskeleton .pt summary:focus-visible{outline:3px solid #FBBF24;outline-offset:2px}
.lesson-custom-scope .bio-cytoskeleton .pt[open] summary{background:linear-gradient(135deg,#0F766E,#0B5A54);color:#fff;border-color:transparent}
.lesson-custom-scope .bio-cytoskeleton .pt[open] summary::after{border-color:#fff;transform:rotate(135deg)}
.lesson-custom-scope .bio-cytoskeleton .pt .note{padding:.7rem 1rem .5rem;font-size:1rem;line-height:2;animation:bio11-pop .3s ease}

.lesson-custom-scope .bio-cytoskeleton .micro-fig{order:-1;position:relative;width:100%;height:20rem;overflow:hidden;border-radius:1rem;background:radial-gradient(circle at 50% 45%,#174D47,#082A28 63%,#05191A)}
.lesson-custom-scope .bio-cytoskeleton .muscle-cell{position:absolute;right:9%;left:9%;top:16%;height:68%;border-radius:45%;background:repeating-linear-gradient(90deg,rgba(255,234,179,.16) 0 1.8rem,rgba(255,255,255,.04) 1.8rem 2.3rem),linear-gradient(135deg,#9D6D56,#744938);border:.18rem solid rgba(255,226,177,.35)}
.lesson-custom-scope .bio-cytoskeleton .actin-row,.lesson-custom-scope .bio-cytoskeleton .myosin-row{position:absolute;right:18%;left:18%;transition:opacity .3s,filter .3s,transform .3s}
.lesson-custom-scope .bio-cytoskeleton .actin-row{height:.9rem;background:radial-gradient(circle,#FFD27A 0 .27rem,transparent .29rem) 0 0 / .85rem .85rem repeat-x;opacity:.45}
.lesson-custom-scope .bio-cytoskeleton .ar1{top:31%}
.lesson-custom-scope .bio-cytoskeleton .ar2{top:47%}
.lesson-custom-scope .bio-cytoskeleton .ar3{top:63%}
.lesson-custom-scope .bio-cytoskeleton .myosin-row{height:.35rem;background:#B8A9FF;border-radius:999px;opacity:.42}
.lesson-custom-scope .bio-cytoskeleton .mr1{top:40%}
.lesson-custom-scope .bio-cytoskeleton .mr2{top:56%}
.lesson-custom-scope .bio-cytoskeleton .mf-highlight{position:absolute;opacity:0;border:.22rem solid #FDE047;border-radius:1rem;box-shadow:0 0 1rem rgba(253,224,71,.9),inset 0 0 .7rem rgba(253,224,71,.35);pointer-events:none;transition:opacity .3s}
.lesson-custom-scope .bio-cytoskeleton .h-a{right:11%;left:11%;top:19%;bottom:19%}
.lesson-custom-scope .bio-cytoskeleton .h-b{right:15%;left:15%;top:26%;height:45%}
.lesson-custom-scope .bio-cytoskeleton .h-c{right:15%;left:15%;top:34%;height:30%}
.lesson-custom-scope .bio-cytoskeleton .h-d{right:7%;left:7%;top:13%;bottom:13%;border-style:dashed}
.lesson-custom-scope .bio-cytoskeleton .contract-arrow{position:absolute;top:8%;width:12%;height:.16rem;background:#FDE047;opacity:0;transition:opacity .3s}
.lesson-custom-scope .bio-cytoskeleton .contract-arrow::after{content:"";position:absolute;top:-.27rem;width:.55rem;height:.55rem;border-top:.15rem solid #FDE047;border-right:.15rem solid #FDE047}
.lesson-custom-scope .bio-cytoskeleton .ca1{right:35%}
.lesson-custom-scope .bio-cytoskeleton .ca1::after{right:-.05rem;transform:rotate(45deg)}
.lesson-custom-scope .bio-cytoskeleton .ca2{left:35%}
.lesson-custom-scope .bio-cytoskeleton .ca2::after{left:-.05rem;transform:rotate(-135deg)}
.lesson-custom-scope .bio-cytoskeleton .micro-lab:has(.mfa[open]) .h-a{opacity:1}
.lesson-custom-scope .bio-cytoskeleton .micro-lab:has(.mfb[open]) .h-b{opacity:1}
.lesson-custom-scope .bio-cytoskeleton .micro-lab:has(.mfb[open]) .actin-row{opacity:1;filter:drop-shadow(0 0 .45rem #F6C561)}
.lesson-custom-scope .bio-cytoskeleton .micro-lab:has(.mfc[open]) .h-c{opacity:1}
.lesson-custom-scope .bio-cytoskeleton .micro-lab:has(.mfc[open]) .myosin-row{opacity:1;filter:drop-shadow(0 0 .45rem #C7BAFF)}
.lesson-custom-scope .bio-cytoskeleton .micro-lab:has(.mfd[open]) .h-d,.lesson-custom-scope .bio-cytoskeleton .micro-lab:has(.mfd[open]) .contract-arrow{opacity:1}
.lesson-custom-scope .bio-cytoskeleton .micro-lab:has(.mfd[open]) .actin-row{animation:bio11-contract-a 1.7s ease-in-out infinite alternate}
.lesson-custom-scope .bio-cytoskeleton .micro-lab:has(.mfd[open]) .myosin-row{animation:bio11-contract-b 1.7s ease-in-out infinite alternate}

.lesson-custom-scope .bio-cytoskeleton .tube-view{background:radial-gradient(circle at 50% 45%,#EAFBFD,#DDF5F7)}
.lesson-custom-scope .bio-cytoskeleton .tube-body{position:absolute;right:16%;top:40%;width:68%;height:1.5rem;transform:rotate(-7deg);border:.22rem solid #087F99;border-radius:999px;background:repeating-linear-gradient(90deg,#67E8F9 0 .7rem,#0891B2 .7rem 1.18rem);box-shadow:0 0 .8rem rgba(8,145,178,.2)}
.lesson-custom-scope .bio-cytoskeleton .tube-mouth{position:absolute;right:14%;top:calc(40% - .05rem);width:1.6rem;height:1.6rem;border:.25rem solid #087F99;border-radius:50%;background:#DDF5F7;transform:rotate(-7deg);animation:bio11-mouth-pulse 2s ease-in-out infinite alternate}
.lesson-custom-scope .bio-cytoskeleton .spindle-line{position:absolute;top:50%;width:46%;height:.18rem;background:#0891B2}
.lesson-custom-scope .bio-cytoskeleton .sp1{right:5%;transform:rotate(12deg)}
.lesson-custom-scope .bio-cytoskeleton .sp2{left:5%;transform:rotate(-12deg)}
.lesson-custom-scope .bio-cytoskeleton .chrom{position:absolute;top:34%;width:1rem;height:2.8rem}
.lesson-custom-scope .bio-cytoskeleton .chrom::before,.lesson-custom-scope .bio-cytoskeleton .chrom::after{content:"";position:absolute;left:.37rem;top:0;width:.28rem;height:2.8rem;border-radius:999px;background:#6D58C9}
.lesson-custom-scope .bio-cytoskeleton .chrom::before{transform:rotate(35deg)}
.lesson-custom-scope .bio-cytoskeleton .chrom::after{transform:rotate(-35deg)}
.lesson-custom-scope .bio-cytoskeleton .ch1{right:43%;animation:bio11-chrom-mini-a 2.8s ease-in-out infinite alternate}
.lesson-custom-scope .bio-cytoskeleton .ch2{left:43%;animation:bio11-chrom-mini-b 2.8s ease-in-out infinite alternate}
.lesson-custom-scope .bio-cytoskeleton .cilia-base{position:absolute;right:12%;left:12%;bottom:17%;height:.7rem;border-radius:999px;background:#347C70}
.lesson-custom-scope .bio-cytoskeleton .cilia-view i{position:absolute;bottom:27%;width:.22rem;height:4rem;border-radius:999px;background:#0891B2;transform-origin:bottom;animation:bio11-cilia 1.4s ease-in-out infinite alternate}
.lesson-custom-scope .bio-cytoskeleton .cilia-view i:nth-of-type(1){right:17%}
.lesson-custom-scope .bio-cytoskeleton .cilia-view i:nth-of-type(2){right:30%;animation-delay:-.2s}
.lesson-custom-scope .bio-cytoskeleton .cilia-view i:nth-of-type(3){right:43%;animation-delay:-.4s}
.lesson-custom-scope .bio-cytoskeleton .cilia-view i:nth-of-type(4){right:56%;animation-delay:-.6s}
.lesson-custom-scope .bio-cytoskeleton .cilia-view i:nth-of-type(5){right:69%;animation-delay:-.8s}
.lesson-custom-scope .bio-cytoskeleton .cilia-view i:nth-of-type(6){right:82%;animation-delay:-1s}

.lesson-custom-scope .bio-cytoskeleton .tube-fig{order:-1;position:relative;width:100%;height:22rem;overflow:hidden;border-radius:1rem;background:radial-gradient(circle at 50% 46%,#174D47,#082A28 63%,#05191A)}
.lesson-custom-scope .bio-cytoskeleton .tf-cell{position:absolute;right:7%;left:7%;top:10%;bottom:10%;border-radius:48% 52% 46% 54% / 55% 45% 55% 45%;background:radial-gradient(circle at 40% 30%,rgba(216,248,238,.92),rgba(115,197,173,.92));border:.2rem solid #2C9A83}
.lesson-custom-scope .bio-cytoskeleton .tf-nucleus{position:absolute;right:41%;top:35%;width:6rem;height:6rem;border-radius:50%;background:radial-gradient(circle at 35% 30%,#C8BCF8,#6A55C7);border:.15rem solid #4A39A8}
.lesson-custom-scope .bio-cytoskeleton .tf-tube{position:absolute;right:50%;top:49%;display:block;width:37%;height:.72rem;transform-origin:right center;border:.13rem solid #087F99;border-radius:999px;background:repeating-linear-gradient(90deg,#67E8F9 0 .65rem,#0891B2 .65rem 1.05rem);opacity:.38;transition:opacity .3s,filter .3s;animation:bio11-tf-breathe 3.2s ease-in-out infinite alternate}
.lesson-custom-scope .bio-cytoskeleton .tft1{transform:rotate(-25deg)}
.lesson-custom-scope .bio-cytoskeleton .tft2{transform:rotate(36deg);animation-delay:-.4s}
.lesson-custom-scope .bio-cytoskeleton .tft3{transform:rotate(110deg);animation-delay:-.8s}
.lesson-custom-scope .bio-cytoskeleton .tft4{transform:rotate(190deg);animation-delay:-1.2s}
.lesson-custom-scope .bio-cytoskeleton .tft5{transform:rotate(275deg);animation-delay:-1.6s}
.lesson-custom-scope .bio-cytoskeleton .tf-org{position:absolute;width:1.5rem;height:1.5rem;border-radius:50%;background:#F59E0B;border:.1rem solid #A85E08;box-shadow:0 0 .7rem rgba(245,158,11,.35)}
.lesson-custom-scope .bio-cytoskeleton .tf-org.o1{right:21%;top:27%;animation:bio11-org-mini-a 2.8s ease-in-out infinite alternate}
.lesson-custom-scope .bio-cytoskeleton .tf-org.o2{left:20%;bottom:27%;animation:bio11-org-mini-b 2.8s ease-in-out infinite alternate}
.lesson-custom-scope .bio-cytoskeleton .tf-chrom{position:absolute;width:1.1rem;height:3rem;top:41%}
.lesson-custom-scope .bio-cytoskeleton .tf-chrom::before,.lesson-custom-scope .bio-cytoskeleton .tf-chrom::after{content:"";position:absolute;left:.4rem;top:0;width:.3rem;height:3rem;border-radius:999px;background:#4A39A8}
.lesson-custom-scope .bio-cytoskeleton .tf-chrom::before{transform:rotate(34deg)}
.lesson-custom-scope .bio-cytoskeleton .tf-chrom::after{transform:rotate(-34deg)}
.lesson-custom-scope .bio-cytoskeleton .tc1{right:47%}
.lesson-custom-scope .bio-cytoskeleton .tc2{left:47%}
.lesson-custom-scope .bio-cytoskeleton .tf-cilia{position:absolute;left:10%;bottom:9%;width:9rem;height:5rem;display:flex;align-items:flex-end;justify-content:center;gap:.45rem}
.lesson-custom-scope .bio-cytoskeleton .tf-cilia::after{content:"";position:absolute;left:.5rem;right:.5rem;bottom:.1rem;height:.55rem;background:#347C70;border-radius:999px}
.lesson-custom-scope .bio-cytoskeleton .tf-cilia i{display:block;width:.2rem;height:4.2rem;border-radius:999px;background:#087F99;transform-origin:bottom;animation:bio11-cilia 1.4s ease-in-out infinite alternate}
.lesson-custom-scope .bio-cytoskeleton .tf-cilia i:nth-child(2){animation-delay:-.2s}
.lesson-custom-scope .bio-cytoskeleton .tf-cilia i:nth-child(3){animation-delay:-.4s}
.lesson-custom-scope .bio-cytoskeleton .tf-cilia i:nth-child(4){animation-delay:-.6s}
.lesson-custom-scope .bio-cytoskeleton .tf-cilia i:nth-child(5){animation-delay:-.8s}
.lesson-custom-scope .bio-cytoskeleton .tf-highlight{position:absolute;opacity:0;border:.22rem solid #FDE047;border-radius:1rem;box-shadow:0 0 1rem rgba(253,224,71,.9),inset 0 0 .7rem rgba(253,224,71,.35);pointer-events:none;transition:opacity .3s}
.lesson-custom-scope .bio-cytoskeleton .th-a{right:10%;left:10%;top:14%;bottom:14%}
.lesson-custom-scope .bio-cytoskeleton .th-b{right:18%;left:18%;top:20%;bottom:20%;border-style:dashed}
.lesson-custom-scope .bio-cytoskeleton .th-c{right:38%;left:38%;top:31%;height:39%}
.lesson-custom-scope .bio-cytoskeleton .th-d{right:14%;left:14%;top:17%;bottom:17%;border-color:#67E8F9}
.lesson-custom-scope .bio-cytoskeleton .th-e{left:6%;bottom:5%;width:11rem;height:6.3rem}
.lesson-custom-scope .bio-cytoskeleton .tube-lab:has(.mta[open]) .th-a{opacity:1}
.lesson-custom-scope .bio-cytoskeleton .tube-lab:has(.mta[open]) .tf-tube{opacity:1}
.lesson-custom-scope .bio-cytoskeleton .tube-lab:has(.mtb[open]) .th-b{opacity:1}
.lesson-custom-scope .bio-cytoskeleton .tube-lab:has(.mtb[open]) .tf-tube{opacity:1;filter:drop-shadow(0 0 .55rem rgba(103,232,249,.7))}
.lesson-custom-scope .bio-cytoskeleton .tube-lab:has(.mtc[open]) .th-c{opacity:1}
.lesson-custom-scope .bio-cytoskeleton .tube-lab:has(.mtc[open]) .tf-chrom{animation:bio11-chrom-lab 1.8s ease-in-out infinite alternate}
.lesson-custom-scope .bio-cytoskeleton .tube-lab:has(.mtd[open]) .th-d{opacity:1}
.lesson-custom-scope .bio-cytoskeleton .tube-lab:has(.mtd[open]) .tf-org{animation-duration:1.4s}
.lesson-custom-scope .bio-cytoskeleton .tube-lab:has(.mte[open]) .th-e{opacity:1}

.lesson-custom-scope .bio-cytoskeleton .compare-grid{display:grid;grid-template-columns:1fr 1fr;gap:.8rem;margin:1rem 0 1.6rem}
.lesson-custom-scope .bio-cytoskeleton .compare-card{padding:.9rem;background:#fff;border:1px solid var(--line);border-radius:1.15rem;box-shadow:0 10px 24px -20px rgba(10,51,47,.5)}
.lesson-custom-scope .bio-cytoskeleton .compare-card h3{margin:.6rem 0 .45rem;color:var(--teald);font-size:1.05rem}
.lesson-custom-scope .bio-cytoskeleton .compare-card h3 small{display:block;color:var(--muted);font-size:.75rem;font-weight:700}
.lesson-custom-scope .bio-cytoskeleton .compare-card p{position:relative;margin:.28rem 0;padding-right:1rem;color:#355C53;font-size:.87rem;line-height:1.75}
.lesson-custom-scope .bio-cytoskeleton .compare-card p::before{content:"";position:absolute;right:0;top:.72rem;width:.4rem;height:.4rem;border-radius:50%;background:#F59E0B}
.lesson-custom-scope .bio-cytoskeleton .compare-icon{position:relative;height:7rem;border-radius:.85rem;overflow:hidden;background:linear-gradient(145deg,#EDF9F4,#E4F4EE)}
.lesson-custom-scope .bio-cytoskeleton .filaments-icon i{position:absolute;right:12%;left:12%;height:.18rem;background:#D59B24;border-radius:999px;animation:bio11-straight-wave 2.8s ease-in-out infinite alternate}
.lesson-custom-scope .bio-cytoskeleton .filaments-icon i:nth-child(1){top:24%}
.lesson-custom-scope .bio-cytoskeleton .filaments-icon i:nth-child(2){top:42%;animation-delay:-.5s}
.lesson-custom-scope .bio-cytoskeleton .filaments-icon i:nth-child(3){top:60%;animation-delay:-1s}
.lesson-custom-scope .bio-cytoskeleton .filaments-icon i:nth-child(4){top:78%;animation-delay:-1.5s}
.lesson-custom-scope .bio-cytoskeleton .tubes-icon i{position:absolute;right:12%;width:76%;height:.75rem;border:.12rem solid #087F99;border-radius:999px;background:repeating-linear-gradient(90deg,#67E8F9 0 .65rem,#0891B2 .65rem 1.05rem);animation:bio11-tf-breathe 2.8s ease-in-out infinite alternate}
.lesson-custom-scope .bio-cytoskeleton .tubes-icon i:nth-child(1){top:22%}
.lesson-custom-scope .bio-cytoskeleton .tubes-icon i:nth-child(2){top:46%;animation-delay:-.6s}
.lesson-custom-scope .bio-cytoskeleton .tubes-icon i:nth-child(3){top:70%;animation-delay:-1.2s}

.lesson-custom-scope .bio-cytoskeleton .summary-card{padding:1rem 1.05rem;border:1px solid var(--line);border-radius:1.1rem;background:#fff;box-shadow:0 10px 24px -20px rgba(10,51,47,.5)}
.lesson-custom-scope .bio-cytoskeleton .summary-card p{margin:.3rem 0 .85rem;font-size:.94rem;line-height:2}
.lesson-custom-scope .bio-cytoskeleton .summary-card p:last-child{margin-bottom:.1rem}
.lesson-custom-scope .bio-cytoskeleton .summary-card b{color:var(--teald)}
.lesson-custom-scope .bio-cytoskeleton .ph-practice{display:flex;flex-direction:column;gap:.1rem;margin:2.3rem 0 1rem;padding:1rem 1.1rem;border-radius:1.15rem;background:linear-gradient(135deg,#0F766E,#0B5A54);color:#fff}
.lesson-custom-scope .bio-cytoskeleton .ph-practice b{font-size:1.16rem}
.lesson-custom-scope .bio-cytoskeleton .ph-practice span{color:#D6F5EC;font-size:.85rem}
.lesson-custom-scope .bio-cytoskeleton .question-divider{display:flex;align-items:center;gap:.7rem;margin:1.7rem 0 .9rem;color:var(--teal);font-size:.9rem;font-weight:800}
.lesson-custom-scope .bio-cytoskeleton .question-divider::before,.lesson-custom-scope .bio-cytoskeleton .question-divider::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,transparent,#9FCFC0,transparent)}
.lesson-custom-scope .bio-cytoskeleton .ph-closing{display:flex;flex-direction:column;gap:.15rem;margin-top:2rem;padding:1.1rem;border-radius:1.2rem;text-align:center;background:linear-gradient(135deg,#0A332F,#0F766E);color:#fff}
.lesson-custom-scope .bio-cytoskeleton .ph-closing span{color:#CFEFE6;font-size:.85rem}

@keyframes bio11-hero-grid{to{transform:translate3d(120px,45px,0)}}
@keyframes bio11-breath{0%,100%{transform:scale(1)}50%{transform:scale(1.035)}}
@keyframes bio11-filament-glow{from{opacity:.55}to{opacity:1;filter:brightness(1.3)}}
@keyframes bio11-tube-glow{from{opacity:.55}to{opacity:1;filter:brightness(1.25)}}
@keyframes bio11-support-pulse{to{filter:drop-shadow(0 0 .35rem rgba(213,155,36,.65));opacity:.75}}
@keyframes bio11-transport-a{0%,100%{transform:translateX(0)}50%{transform:translateX(-5rem)}}
@keyframes bio11-transport-b{0%,100%{transform:translateX(0)}50%{transform:translateX(-4rem)}}
@keyframes bio11-transport-c{0%,100%{transform:translateX(0)}50%{transform:translateX(3.2rem)}}
@keyframes bio11-blink{0%,100%{opacity:1}50%{opacity:.25}}
@keyframes bio11-pop{from{opacity:0;transform:translateY(.4rem)}to{opacity:1;transform:none}}
@keyframes bio11-scene-cell{0%,100%{transform:scale(1)}50%{transform:scale(1.018)}}
@keyframes bio11-cinema-fil{0%,7%{opacity:0}10%,32%{opacity:.95}38%,100%{opacity:.2}}
@keyframes bio11-cinema-tube{0%,18%{opacity:0}22%,100%{opacity:.92}}
@keyframes bio11-org-move{0%,43%{opacity:0;transform:translateX(0)}49%,72%{opacity:1}72%{transform:translateX(-10em)}78%,100%{opacity:0}}
@keyframes bio11-chromosome-move{0%,70%{opacity:0;transform:translateX(0)}75%,96%{opacity:1;transform:translateX(-3em)}100%{opacity:0}}
@keyframes bio11-tag-a{0%,5%{opacity:0}7%,22%{opacity:1}25%,100%{opacity:0}}
@keyframes bio11-tag-b{0%,20%{opacity:0}24%,43%{opacity:1}47%,100%{opacity:0}}
@keyframes bio11-tag-c{0%,38%{opacity:0}42%,58%{opacity:1}62%,100%{opacity:0}}
@keyframes bio11-tag-d{0%,55%{opacity:0}59%,75%{opacity:1}79%,100%{opacity:0}}
@keyframes bio11-tag-e{0%,72%{opacity:0}76%,96%{opacity:1}100%{opacity:0}}
@keyframes bio11-subtitle{0%,22%{opacity:1;transform:translateY(0)}25%,100%{opacity:0;transform:translateY(.3rem)}}
@keyframes bio11-progress{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes bio11-straight-wave{to{right:15%;width:73%}}
@keyframes bio11-actin-shift{to{background-position:1rem 0}}
@keyframes bio11-myosin-head{to{transform:translateY(.25rem) rotate(12deg)}}
@keyframes bio11-contract-a{to{right:26%;left:26%}}
@keyframes bio11-contract-b{to{right:22%;left:22%}}
@keyframes bio11-mouth-pulse{to{transform:rotate(-7deg) scale(1.08)}}
@keyframes bio11-chrom-mini-a{to{transform:translateX(-1rem)}}
@keyframes bio11-chrom-mini-b{to{transform:translateX(1rem)}}
@keyframes bio11-cilia{from{transform:rotate(-7deg)}to{transform:rotate(10deg)}}
@keyframes bio11-tf-breathe{to{filter:brightness(1.25);opacity:.68}}
@keyframes bio11-org-mini-a{to{transform:translate(-2.4rem,1.4rem)}}
@keyframes bio11-org-mini-b{to{transform:translate(2rem,-1.2rem)}}
@keyframes bio11-chrom-lab{to{transform:translateX(1rem)}}

@media (max-width:640px){
  .lesson-custom-scope .bio-cytoskeleton{padding:0 .72rem 2.5rem;font-size:.98rem}
  .lesson-custom-scope .bio-cytoskeleton .ph-hero{padding:1.7rem .8rem 1.25rem;border-radius:1.35rem}
  .lesson-custom-scope .bio-cytoskeleton .ph-title{font-size:2rem}
  .lesson-custom-scope .bio-cytoskeleton .ho{transform:scale(.9);margin-top:-.25rem;margin-bottom:-.15rem}
  .lesson-custom-scope .bio-cytoskeleton .ph-meta{gap:.45rem .9rem;font-size:.78rem}
  .lesson-custom-scope .bio-cytoskeleton .ph-objectives{padding:.9rem 1rem}
  .lesson-custom-scope .bio-cytoskeleton .ph-num{width:2.35rem;height:2.35rem;border-radius:.75rem;font-size:.85rem}
  .lesson-custom-scope .bio-cytoskeleton .ph-h2{font-size:1.2rem}
  .lesson-custom-scope .bio-cytoskeleton .shape-grid,.lesson-custom-scope .bio-cytoskeleton .micro-gallery,.lesson-custom-scope .bio-cytoskeleton .tube-gallery,.lesson-custom-scope .bio-cytoskeleton .compare-grid{grid-template-columns:1fr}
  .lesson-custom-scope .bio-cytoskeleton .shape-stage,.lesson-custom-scope .bio-cytoskeleton .micro-view,.lesson-custom-scope .bio-cytoskeleton .tube-view{height:8rem}
  .lesson-custom-scope .bio-cytoskeleton .bc{margin-right:-.2rem;margin-left:-.2rem;padding:.55rem}
  .lesson-custom-scope .bio-cytoskeleton .bc-top{font-size:.78rem}
  .lesson-custom-scope .bio-cytoskeleton .bs{font-size:min(calc((100vw - 2.9rem)/60),.66rem)}
  .lesson-custom-scope .bio-cytoskeleton .bc-subs{min-height:5.1rem}
  .lesson-custom-scope .bio-cytoskeleton .bc-subs p{font-size:.82rem;line-height:1.7}
  .lesson-custom-scope .bio-cytoskeleton .bc-chips span{font-size:.72rem}
  .lesson-custom-scope .bio-cytoskeleton .micro-fig,.lesson-custom-scope .bio-cytoskeleton .tube-fig{height:17rem}
  .lesson-custom-scope .bio-cytoskeleton .tf-nucleus{right:39%;width:5rem;height:5rem}
  .lesson-custom-scope .bio-cytoskeleton .tf-tube{width:35%}
  .lesson-custom-scope .bio-cytoskeleton .tf-cilia{width:7rem;height:4rem}
  .lesson-custom-scope .bio-cytoskeleton .tf-cilia i{height:3.2rem}
  .lesson-custom-scope .bio-cytoskeleton .pt summary{min-height:3rem;padding:.4rem .8rem;font-size:.92rem}
  .lesson-custom-scope .bio-cytoskeleton .pt .note{font-size:.92rem;padding:.65rem .75rem}
  .lesson-custom-scope .bio-cytoskeleton .book-quote{padding:.9rem;font-size:.94rem}
}

@media (prefers-reduced-motion:reduce){
  .lesson-custom-scope .bio-cytoskeleton *,.lesson-custom-scope .bio-cytoskeleton *::before,.lesson-custom-scope .bio-cytoskeleton *::after{animation-duration:.001ms!important;animation-iteration-count:1!important;scroll-behavior:auto!important}
}`;

// ═══════════════════════════════════════════════════════════════
//  PAYLOAD + APPLY
// ═══════════════════════════════════════════════════════════════
const payload = JSON.stringify({
  version: 1,
  blocks,
  layout: { html, css },
  i18n: { ar: { blocks, layout: { html, css } } }
});

(async () => {
  const id = 'lesson-g12-bio-1-1-11';
  const [r] = await db.query(
    `UPDATE school_lessons
     SET content_json = ?, content_json_published = ?,
         status = 'published', has_custom_layout = 1, exercise_block_count = 13,
         published_at = COALESCE(published_at, NOW())
     WHERE id = ?`,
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
