require('dotenv').config();
const db = require('../config/database');

// ═══════════════════════════════════════════════════════════════
//  lesson-g12-bio-1-1-08 — الشبكة البلازمية الداخلية
//  Source: كتاب علم الأحياء — السادس الإعدادي العلمي · ص 15–16
//  Style: cinematic CSS video + interactive labs (physics-lesson pattern)
// ═══════════════════════════════════════════════════════════════
const blocks = [
  // ── Book text, verbatim ─────────────────────────────────
  { id: 'book1', type: 'custom.callout', props: {
    kind: 'info',
    text: 'أولاً: العضيات الحية — الشبكة البلازمية الداخلية (Endoplasmic Reticulum): تتمثل الشبكة البلازمية بنظام شبكي مترابط من نبيبات وحويصلات، ترتبط بالغشاء البلازمي في مناطق معينة ومع الغشاء النووي في مناطق أخرى (شكل 1-8).'
  }},
  { id: 'book2', type: 'custom.callout', props: {
    kind: 'tip',
    text: 'تمثل الشبكة البلازمية الداخلية موقعاً لصنع الدهون والكاربوهيدرات والبروتينات.'
  }},
  { id: 'book3', type: 'custom.callout', props: {
    kind: 'info',
    text: 'وقد اكتسبت الشبكة البلازمية الداخلية اسمها نتيجة لتفرعاتها وتشابكاتها مع بعضها، ويمكن تقسيم الشبكة البلازمية الداخلية الى نوعين هما:'
  }},

  // ── True/False — from the book text ────────────────────
  { id: 'tf1', type: 'custom.trueFalse', props: {
    question: 'الشبكة البلازمية الداخلية نظام شبكي مترابط من نبيبات وحويصلات.',
    answer: true,
    explanation: 'صحيح — نص الكتاب: «تتمثل الشبكة البلازمية بنظام شبكي مترابط من نبيبات وحويصلات».'
  }},
  { id: 'tf2', type: 'custom.trueFalse', props: {
    question: 'ترتبط الشبكة البلازمية الداخلية بالغشاء البلازمي فقط.',
    answer: false,
    explanation: 'خطأ — «ترتبط بالغشاء البلازمي في مناطق معينة ومع الغشاء النووي في مناطق أخرى».'
  }},
  { id: 'tf3', type: 'custom.trueFalse', props: {
    question: 'الشبكة البلازمية الداخلية موقع لصنع الدهون والكاربوهيدرات والبروتينات.',
    answer: true,
    explanation: 'صحيح — هذا ما نصّ عليه الكتاب حرفياً.'
  }},
  { id: 'tf4', type: 'custom.trueFalse', props: {
    question: 'اكتسبت الشبكة البلازمية الداخلية اسمها نتيجة لصغر حجمها.',
    answer: false,
    explanation: 'خطأ — «اكتسبت الشبكة البلازمية الداخلية اسمها نتيجة لتفرعاتها وتشابكاتها مع بعضها».'
  }},

  // ── MCQs — from the book text ──────────────────────────
  { id: 'q1', type: 'custom.quiz', props: {
    question: 'ما تركيب الشبكة البلازمية الداخلية؟',
    options: [
      'نظام شبكي من نبيبات وحويصلات',
      'حويصلة واحدة كبيرة',
      'غشاء دائري مغلق',
      'خيوط بروتينية منفصلة'
    ],
    answerIndex: 0,
    explanation: 'نص الكتاب: «تتمثل الشبكة البلازمية بنظام شبكي مترابط من نبيبات وحويصلات».'
  }},
  { id: 'q2', type: 'custom.quiz', props: {
    question: 'بماذا ترتبط الشبكة البلازمية الداخلية؟',
    options: [
      'بالغشاء النووي فقط',
      'بالغشاء البلازمي فقط',
      'بالغشاء البلازمي والغشاء النووي',
      'بالمايتوكوندريا'
    ],
    answerIndex: 2,
    explanation: 'نص الكتاب: «ترتبط بالغشاء البلازمي في مناطق معينة ومع الغشاء النووي في مناطق أخرى».'
  }},
  { id: 'q3', type: 'custom.quiz', props: {
    question: 'لماذا سُميت الشبكة البلازمية الداخلية بهذا الاسم؟',
    options: [
      'لصغر حجمها',
      'لتفرعاتها وتشابكاتها مع بعضها',
      'لقربها من الغشاء البلازمي فقط',
      'لأنها داخل النواة'
    ],
    answerIndex: 1,
    explanation: 'نص الكتاب: «اكتسبت الشبكة البلازمية الداخلية اسمها نتيجة لتفرعاتها وتشابكاتها مع بعضها».'
  }},
  { id: 'q4', type: 'custom.quiz', props: {
    question: 'ما وظيفة الشبكة البلازمية الداخلية؟',
    options: [
      'نقل الإشارات العصبية',
      'موقع لصنع الدهون والكاربوهيدرات والبروتينات',
      'إنتاج الطاقة',
      'تخزين الماء فقط'
    ],
    answerIndex: 1,
    explanation: 'نص الكتاب: «تمثل الشبكة البلازمية الداخلية موقعاً لصنع الدهون والكاربو هيدرات والبروتينات».'
  }},

  // ── Writing ────────────────────────────────────────────
  { id: 'w', type: 'custom.writing', props: {
    prompt: 'صف تركيب الشبكة البلازمية الداخلية كما ورد في الكتاب، ثم اذكر بماذا ترتبط.',
    hint: 'ابدأ بـ: تتمثل الشبكة البلازمية بنظام...',
    sample: 'تتمثل الشبكة البلازمية بنظام شبكي مترابط من نبيبات وحويصلات، ترتبط بالغشاء البلازمي في مناطق معينة ومع الغشاء النووي في مناطق أخرى.',
    minLength: 40, maxLength: 400, rows: 4
  }},
  { id: 'div', type: 'divider' }
];

const html = `<div class="bio-er">

  <header class="hero">
    <div class="hero-badge">الفصل الأول · الدرس 8</div>
    <h1 class="hero-title">الشبكة البلازمية الداخلية</h1>
    <p class="hero-sub">شاهد كيف تنتشر شبكة النبيبات والحويصلات في الخلية، ثم جرّب بنفسك</p>
    <div class="hero-art" aria-hidden="true">
      <span class="ha-node n1"></span><span class="ha-node n2"></span>
      <span class="ha-node n3"></span><span class="ha-node n4"></span>
      <span class="ha-tube t1"></span><span class="ha-tube t2"></span>
      <span class="ha-tube t3"></span><span class="ha-tube t4"></span>
    </div>
    <div class="hero-meta">
      <span>⏱ 35 دقيقة</span>
      <span>📖 ص 15 – 16</span>
      <span>🎬 فيديو تفاعلي + تجربتان</span>
    </div>
  </header>

  <section class="objectives">
    <h2 class="eyebrow">بنهاية هذا الدرس ستكون قادراً على</h2>
    <ul class="obj-list">
      <li>وصف تركيب الشبكة البلازمية الداخلية (نبيبات وحويصلات).</li>
      <li>بيان المناطق التي ترتبط بها الشبكة داخل الخلية.</li>
      <li>تعداد المواد التي تُصنع في الشبكة البلازمية الداخلية.</li>
    </ul>
  </section>

  <!-- ═══════════ CINEMATIC VIDEO ═══════════ -->
  <section class="cine">
    <div class="cine-top">
      <span class="rec"></span>
      <b>فيديو تفاعلي: رحلة داخل الشبكة البلازمية</b>
      <span class="dur">50 ث</span>
    </div>
    <div class="cine-screen">
      <div class="er-scene" role="img" aria-label="رسم متحرك يوضح الشبكة البلازمية الداخلية وارتباطاتها ووظائفها">
        <!-- Outer cell membrane -->
        <div class="er-cell"></div>

        <!-- Nucleus -->
        <div class="er-nuc">
          <div class="er-nuc-core"></div>
          <div class="er-nuc-label">النواة</div>
        </div>

        <!-- ER tubes: each grows in on the timeline -->
        <div class="er-tube tb1"></div>
        <div class="er-tube tb2"></div>
        <div class="er-tube tb3"></div>
        <div class="er-tube tb4"></div>
        <div class="er-tube tb5"></div>
        <div class="er-tube tb6"></div>
        <div class="er-tube tb7"></div>
        <div class="er-tube tb8"></div>

        <!-- Vesicles -->
        <div class="er-ves v1"></div>
        <div class="er-ves v2"></div>
        <div class="er-ves v3"></div>
        <div class="er-ves v4"></div>

        <!-- Ribosomes (appear later) -->
        <div class="er-ribo r1"></div><div class="er-ribo r2"></div>
        <div class="er-ribo r3"></div><div class="er-ribo r4"></div>
        <div class="er-ribo r5"></div><div class="er-ribo r6"></div>
        <div class="er-ribo r7"></div><div class="er-ribo r8"></div>

        <!-- Connection arrows -->
        <div class="er-conn c-nuc">
          <i></i><b>↔ الغشاء النووي</b>
        </div>
        <div class="er-conn c-pls">
          <i></i><b>↔ الغشاء البلازمي</b>
        </div>

        <!-- Function labels appear at the end -->
        <div class="er-func f-lipid">
          <b>🧈</b><span>الدهون</span>
        </div>
        <div class="er-func f-carb">
          <b>🍞</b><span>الكاربوهيدرات</span>
        </div>
        <div class="er-func f-prot">
          <b>🥩</b><span>البروتينات</span>
        </div>

        <!-- Chapter banner that changes -->
        <div class="er-chap">تعرّف على الشبكة</div>
      </div>
    </div>
    <div class="cine-subs" aria-live="off">
      <p class="c1">تتمثل الشبكة البلازمية بنظام شبكي مترابط من نبيبات وحويصلات.</p>
      <p class="c2">تمتد هذه الشبكة في السايتوبلازم وتتفرّع في كل اتجاه.</p>
      <p class="c3">ترتبط بالغشاء النووي في مناطق معينة.</p>
      <p class="c4">وترتبط أيضاً بالغشاء البلازمي في مناطق أخرى.</p>
      <p class="c5">على سطح بعض أنواعها تحمل رايبوسومات صغيرة.</p>
      <p class="c6">تمثل الشبكة البلازمية الداخلية موقعاً لصنع الدهون والكاربوهيدرات والبروتينات.</p>
    </div>
    <div class="cine-bar">
      <details class="pausebtn"><summary aria-label="تشغيل/إيقاف"></summary></details>
      <div class="prog"><i></i></div>
    </div>
    <div class="cine-chips">
      <span>النظام الشبكي</span><span>التفرعات</span><span>الغشاء النووي</span>
      <span>الغشاء البلازمي</span><span>الرايبوسومات</span><span>الوظائف</span>
    </div>
  </section>

  <section class="sec">
    <div class="sec-head"><span class="sec-num">01</span><h2 class="sec-h2">تركيب الشبكة البلازمية</h2></div>
    <div class="sec-tags"><span class="tag book">📖 من الكتاب</span></div>
  </section>
  <div class="sec-slot"><p>تتمثل الشبكة البلازمية بنظام شبكي مترابط من نبيبات وحويصلات، ترتبط بالغشاء البلازمي في مناطق معينة ومع الغشاء النووي في مناطق أخرى (شكل 1-8).</p></div>

  <section class="lab lp">
    <p class="lab-head"><em>🔍</em>اضغط على كل جزء لتتعرّف عليه</p>
    <div class="lab-ctl">
      <details class="o1" name="pt" open=""><summary>النبيبات</summary></details>
      <details class="o2" name="pt"><summary>الحويصلات</summary></details>
      <details class="o3" name="pt"><summary>الارتباط بالغشاء النووي</summary></details>
      <details class="o4" name="pt"><summary>الارتباط بالغشاء البلازمي</summary></details>
      <details class="o5" name="pt"><summary>التفرعات</summary></details>
    </div>
    <div class="lab-screen">
      <div class="er-scene static">
        <div class="er-cell"></div>
        <div class="er-nuc"><div class="er-nuc-core"></div><div class="er-nuc-label">النواة</div></div>
        <div class="er-tube tb1"></div><div class="er-tube tb2"></div>
        <div class="er-tube tb3"></div><div class="er-tube tb4"></div>
        <div class="er-tube tb5"></div><div class="er-tube tb6"></div>
        <div class="er-tube tb7"></div><div class="er-tube tb8"></div>
        <div class="er-ves v1"></div><div class="er-ves v2"></div>
        <div class="er-ves v3"></div><div class="er-ves v4"></div>
        <div class="hl-tubes"></div>
        <div class="hl-ves"></div>
        <div class="hl-nuc-ring"></div>
        <div class="hl-pls-ring"></div>
        <div class="hl-branches"></div>
        <div class="lb1-lbl">نبيبات</div>
        <div class="lb2-lbl">حويصلات</div>
      </div>
    </div>
    <div class="lab-info">
      <div class="i1">النبيبات: أنابيب دقيقة متصلة تشكّل الجزء الأنبوبي من الشبكة.</div>
      <div class="i2">الحويصلات: أكياس صغيرة منفصلة، تتكون من تفريعات الشبكة.</div>
      <div class="i3">الارتباط بالغشاء النووي: الشبكة ترتبط بغلاف النواة في مناطق معينة، وهذا ما يوحّد تركيب الخلية الداخلي.</div>
      <div class="i4">الارتباط بالغشاء البلازمي: الشبكة ترتبط بغشاء الخلية في مناطق أخرى، فتربط بذلك السطح بالعمق.</div>
      <div class="i5">التفرعات: تفرعات الشبكة وتشابكاتها مع نفسها هي التي أعطتها اسمها «الشبكة».</div>
    </div>
    <p class="lab-hint">لاحظ في كل مرة الجزء المميّز بالذهبي في الرسم.</p>
  </section>

  <section class="sec">
    <div class="sec-head"><span class="sec-num">02</span><h2 class="sec-h2">وظائفها</h2></div>
    <div class="sec-tags"><span class="tag book">📖 من الكتاب</span></div>
  </section>
  <div class="sec-slot"><p>تمثل الشبكة البلازمية الداخلية موقعاً لصنع الدهون والكاربوهيدرات والبروتينات.</p></div>

  <section class="lab lf">
    <p class="lab-head"><em>🏭</em>اختر المادة لترى أين تُصنع</p>
    <div class="lab-ctl">
      <details class="o1" name="ft" open=""><summary>الدهون</summary></details>
      <details class="o2" name="ft"><summary>الكاربوهيدرات</summary></details>
      <details class="o3" name="ft"><summary>البروتينات</summary></details>
    </div>
    <div class="lab-screen">
      <div class="er-scene static">
        <div class="er-cell"></div>
        <div class="er-nuc"><div class="er-nuc-core"></div><div class="er-nuc-label">النواة</div></div>
        <div class="er-tube tb1"></div><div class="er-tube tb2"></div>
        <div class="er-tube tb3"></div><div class="er-tube tb4"></div>
        <div class="er-tube tb5"></div><div class="er-tube tb6"></div>
        <div class="er-tube tb7"></div><div class="er-tube tb8"></div>
        <div class="er-ribo r1"></div><div class="er-ribo r2"></div>
        <div class="er-ribo r3"></div><div class="er-ribo r4"></div>
        <div class="er-ribo r5"></div><div class="er-ribo r6"></div>
        <div class="er-glow glow-lipid"></div>
        <div class="er-glow glow-carb"></div>
        <div class="er-glow glow-prot"></div>
        <div class="er-prod prod1">🧈</div>
        <div class="er-prod prod2">🍞</div>
        <div class="er-prod prod3">🥩</div>
      </div>
    </div>
    <div class="lab-info">
      <div class="i1">الدهون تُصنع على أغشية الشبكة الداخلية، وهي المكوّن الأساسي لكل الأغشية الخلوية.</div>
      <div class="i2">الكاربوهيدرات تُصنع كذلك على الشبكة، وترتبط بالبروتينات لتكوين بروتينات سكرية.</div>
      <div class="i3">البروتينات تُبنى بواسطة الرايبوسومات المرتبطة بسطح الشبكة الخشنة.</div>
    </div>
    <p class="lab-hint">الشبكة البلازمية الداخلية مصنع مركزي في الخلية — هنا تُصنع الدهون والكاربوهيدرات والبروتينات.</p>
  </section>

  <section class="sec">
    <div class="sec-head"><span class="sec-num">03</span><h2 class="sec-h2">الاسم يشرح نفسه</h2></div>
    <div class="sec-tags"><span class="tag book">📖 من الكتاب</span></div>
  </section>
  <div class="sec-slot"><p>وقد اكتسبت الشبكة البلازمية الداخلية اسمها نتيجة لتفرعاتها وتشابكاتها مع بعضها، ويمكن تقسيم الشبكة البلازمية الداخلية الى نوعين هما:</p></div>
  <details class="det">
    <summary>لماذا سميت «شبكة بلازمية داخلية»؟</summary>
    <div class="det-body">
      <p>من كلمة «شبكة» لأنها تتفرّع وتتشابك مع نفسها، ومن كلمة «بلازمية» لأنها تنتشر داخل السايتوبلازم، ومن كلمة «داخلية» لأنها تقع داخل الخلية بين النواة والغشاء البلازمي.</p>
      <div class="branch-demo" aria-hidden="true">
        <div class="bd-center"></div>
        <div class="bd-line bl-a"></div>
        <div class="bd-line bl-b"></div>
        <div class="bd-line bl-c"></div>
        <div class="bd-line bl-d"></div>
        <div class="bd-line bl-e"></div>
        <div class="bd-line bl-f"></div>
        <div class="bd-tip t1"></div><div class="bd-tip t2"></div><div class="bd-tip t3"></div>
        <div class="bd-tip t4"></div><div class="bd-tip t5"></div><div class="bd-tip t6"></div>
      </div>
    </div>
  </details>

  <!-- Book callouts (hidden as real blocks) -->
  <div class="sec-slot" data-block="book1"></div>
  <div class="sec-slot" data-block="book2"></div>
  <div class="sec-slot" data-block="book3"></div>

  <section class="sec">
    <div class="sec-head"><span class="sec-num">04</span><h2 class="sec-h2">أسئلة صح أم خطأ</h2></div>
    <div class="sec-tags"><span class="tag book">📖 من الكتاب</span></div>
  </section>
  <div class="tf-grid">
    <div><div data-block="tf1"></div></div>
    <div><div data-block="tf2"></div></div>
    <div><div data-block="tf3"></div></div>
    <div><div data-block="tf4"></div></div>
  </div>

  <section class="sec">
    <div class="sec-head"><span class="sec-num">05</span><h2 class="sec-h2">اختر الإجابة الصحيحة</h2></div>
    <div class="sec-tags"><span class="tag book">📖 من الكتاب</span></div>
  </section>
  <div class="quiz-stack">
    <div data-block="q1"></div>
    <div data-block="q2"></div>
    <div data-block="q3"></div>
    <div data-block="q4"></div>
  </div>

  <section class="sec">
    <div class="sec-head"><span class="sec-num">06</span><h2 class="sec-h2">نشاط كتابي</h2></div>
  </section>
  <div data-block="w"></div>

  <div data-block="div"></div>

  <footer class="closing">
    <b>أحسنت! أتممت درس الشبكة البلازمية الداخلية</b>
    <span>الدرس التالي: البلاستيدات</span>
  </footer>

</div>`;

const css = `.lesson-custom-scope .bio-er{--em:#059669;--em-d:#047857;--gold:#d4af37;--violet:#8b5cf6;--sky:#0ea5e9;--rose:#ec4899;--amber:#f59e0b;--ink:#0f172a;--paper:#F4F7FF;--card:#fff;--line:#DCE5F8;max-width:52rem;margin:0 auto;padding:0 1rem 3rem;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;color:var(--ink);line-height:1.8;direction:rtl;background:var(--paper)}

.lesson-custom-scope .bio-er *{box-sizing:border-box}

/* ═══════ HERO ═══════ */
.lesson-custom-scope .bio-er .hero{position:relative;overflow:hidden;text-align:center;color:#fff;padding:2.3rem 1.2rem 1.8rem;border-radius:1.6rem;margin:1rem 0 1.4rem;background:radial-gradient(circle at 12% 12%,rgba(139,92,246,.4),transparent 40%),radial-gradient(circle at 90% 90%,rgba(94,234,212,.4),transparent 42%),linear-gradient(135deg,#0f172a 0%,#047857 55%,#0ea5e9 100%);box-shadow:0 18px 40px -18px rgba(15,23,42,.65)}
.lesson-custom-scope .bio-er .hero-badge{display:inline-block;font-size:.76rem;padding:.3rem .9rem;border-radius:999px;margin-bottom:.8rem;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.35)}
.lesson-custom-scope .bio-er .hero-title{font-family:"Amiri Quran","Traditional Arabic",serif;font-size:2.2rem;font-weight:800;line-height:1.35;margin:0 0 .45rem}
.lesson-custom-scope .bio-er .hero-sub{font-size:.95rem;opacity:.94;max-width:30rem;margin:0 auto 1.1rem}
.lesson-custom-scope .bio-er .hero-meta{display:flex;gap:1.1rem;justify-content:center;font-size:.82rem;flex-wrap:wrap;margin-top:1rem}
.lesson-custom-scope .bio-er .hero-art{display:flex;justify-content:center;align-items:center;gap:.4rem;height:4.2rem;margin-bottom:.6rem;position:relative}
.lesson-custom-scope .bio-er .ha-node{width:1.4rem;height:1.4rem;border-radius:50%;background:radial-gradient(circle at 35% 30%,#5eead4,#0d9488);box-shadow:0 0 12px rgba(94,234,212,.9);animation:heroNode 3s ease-in-out infinite}
.lesson-custom-scope .bio-er .ha-node.n2{animation-delay:.4s;background:radial-gradient(circle at 35% 30%,#a78bfa,#6d28d9);box-shadow:0 0 12px rgba(139,92,246,.9)}
.lesson-custom-scope .bio-er .ha-node.n3{animation-delay:.8s;background:radial-gradient(circle at 35% 30%,#fcd34d,#d97706);box-shadow:0 0 12px rgba(245,158,11,.9)}
.lesson-custom-scope .bio-er .ha-node.n4{animation-delay:1.2s}
.lesson-custom-scope .bio-er .ha-tube{width:1.8rem;height:3px;border-radius:2px;background:linear-gradient(90deg,rgba(94,234,212,.6),rgba(13,148,136,.9))}
@keyframes heroNode{0%,100%{transform:scale(1)}50%{transform:scale(1.22)}}

/* ═══════ OBJECTIVES ═══════ */
.lesson-custom-scope .bio-er .objectives{background:var(--card);border:1px solid var(--line);border-radius:1.1rem;padding:1.1rem 1.3rem;margin:1.2rem 0}
.lesson-custom-scope .bio-er .eyebrow{font-size:.78rem;letter-spacing:.05em;color:#6b7280;margin:0 0 .6rem;font-weight:700}
.lesson-custom-scope .bio-er .obj-list{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:.45rem;font-size:.95rem}
.lesson-custom-scope .bio-er .obj-list li{padding-inline-start:1.6rem;position:relative}
.lesson-custom-scope .bio-er .obj-list li::before{content:"⚡";position:absolute;inset-inline-start:0;color:var(--em)}

/* ═══════ CINEMATIC VIDEO ═══════ */
.lesson-custom-scope .bio-er .cine{position:relative;background:#0A1330;border-radius:1.4rem;padding:.7rem .7rem .8rem;margin:1.2rem 0 2rem;box-shadow:0 18px 40px -20px rgba(15,23,42,.85);color:#fff}
.lesson-custom-scope .bio-er .cine-top{display:flex;align-items:center;gap:.5rem;font-size:.82rem;padding:.2rem .4rem .6rem;color:#cdd6f4}
.lesson-custom-scope .bio-er .cine-top b{color:#fff;font-size:.95rem}
.lesson-custom-scope .bio-er .rec{width:.55rem;height:.55rem;border-radius:50%;background:#ff5a5f;animation:blink 1.4s infinite}
.lesson-custom-scope .bio-er .dur{margin-inline-start:auto;font-size:.75rem;opacity:.8}
@keyframes blink{0%,100%{opacity:1}50%{opacity:.25}}

.lesson-custom-scope .bio-er .cine-screen{border-radius:1rem;overflow:hidden;background:radial-gradient(circle at 18% 8%,#22357a 0,#0c1738 55%,#080f26 100%);padding:.4rem}
.lesson-custom-scope .bio-er .er-scene{position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;border-radius:.7rem}

/* Cell membrane */
.lesson-custom-scope .bio-er .er-cell{position:absolute;inset:6%;border-radius:50%;border:3px solid rgba(94,234,212,.55);background:radial-gradient(circle at 35% 30%,rgba(94,234,212,.08),rgba(13,148,136,.04));box-shadow:inset 0 0 60px rgba(94,234,212,.15),0 0 40px rgba(94,234,212,.2)}
.lesson-custom-scope .bio-er .er-scene.static .er-cell{border-color:rgba(94,234,212,.5)}

/* Nucleus */
.lesson-custom-scope .bio-er .er-nuc{position:absolute;left:20%;top:50%;transform:translate(-50%,-50%);width:18%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fcd34d,#b45309);box-shadow:0 0 30px rgba(212,175,55,.85),inset -5px -5px 14px rgba(120,53,15,.5);animation:nucPulse 3s ease-in-out infinite}
.lesson-custom-scope .bio-er .er-nuc-core{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:34%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,#7c2d12,#451a03);box-shadow:0 0 14px rgba(69,26,3,.9)}
.lesson-custom-scope .bio-er .er-nuc-label{position:absolute;bottom:-1.6rem;left:50%;transform:translateX(-50%);font-size:.72rem;font-weight:700;color:#fcd34d;white-space:nowrap}
@keyframes nucPulse{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-50%) scale(1.06)}}

/* ER tubes — each animates in on the timeline */
.lesson-custom-scope .bio-er .er-tube{position:absolute;height:5px;border-radius:3px;background:linear-gradient(90deg,rgba(94,234,212,.7),#0d9488);box-shadow:0 0 10px rgba(94,234,212,.8);opacity:0;transform:scaleX(0);transform-origin:0 50%;animation:tubeGrow 50s cubic-bezier(.25,.8,.25,1) infinite}
@keyframes tubeGrow{
  0%{opacity:0;transform:scaleX(0)}
  8%{opacity:0;transform:scaleX(0)}
  14%{opacity:1;transform:scaleX(1)}
  100%{opacity:1;transform:scaleX(1)}
}
.lesson-custom-scope .bio-er .er-tube.tb1{left:32%;top:32%;width:26%;transform-origin:0 50%;animation-delay:0s}
.lesson-custom-scope .bio-er .er-tube.tb2{left:32%;top:52%;width:32%;animation-delay:.6s}
.lesson-custom-scope .bio-er .er-tube.tb3{left:42%;top:70%;width:24%;animation-delay:1.2s}
.lesson-custom-scope .bio-er .er-tube.tb4{left:52%;top:24%;width:22%;animation-delay:1.8s}
.lesson-custom-scope .bio-er .er-tube.tb5{left:48%;top:44%;width:28%;animation-delay:2.4s;transform-origin:0 50%}
.lesson-custom-scope .bio-er .er-tube.tb6{left:36%;top:66%;width:20%;animation-delay:3s}
.lesson-custom-scope .bio-er .er-tube.tb7{left:56%;top:60%;width:22%;animation-delay:3.6s}
.lesson-custom-scope .bio-er .er-tube.tb8{left:44%;top:38%;width:34%;animation-delay:4.2s}

.lesson-custom-scope .bio-er .er-ves{position:absolute;border-radius:50%;background:radial-gradient(circle at 35% 30%,#7dd3fc,#0ea5e9);box-shadow:0 0 12px rgba(125,211,252,.9);opacity:0;animation:vesAppear 50s ease infinite}
@keyframes vesAppear{0%,18%{opacity:0;transform:scale(.5)}22%{opacity:1;transform:scale(1)}100%{opacity:1;transform:scale(1)}}
.lesson-custom-scope .bio-er .er-ves.v1{left:62%;top:30%;width:2.5%;aspect-ratio:1;animation-delay:0s}
.lesson-custom-scope .bio-er .er-ves.v2{left:68%;top:50%;width:2%;aspect-ratio:1;animation-delay:.5s}
.lesson-custom-scope .bio-er .er-ves.v3{left:58%;top:70%;width:2.2%;aspect-ratio:1;animation-delay:1s}
.lesson-custom-scope .bio-er .er-ves.v4{left:48%;top:80%;width:1.8%;aspect-ratio:1;animation-delay:1.5s}

/* Ribosomes — appear mid-video */
.lesson-custom-scope .bio-er .er-ribo{position:absolute;width:1.6%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,#fcd34d,#d97706);box-shadow:0 0 8px rgba(245,158,11,.9);opacity:0;animation:riboAppear 50s ease infinite}
@keyframes riboAppear{0%,44%{opacity:0;transform:scale(.3)}48%{opacity:1;transform:scale(1)}100%{opacity:1;transform:scale(1)}}
.lesson-custom-scope .bio-er .er-ribo.r1{left:38%;top:28%}
.lesson-custom-scope .bio-er .er-ribo.r2{left:44%;top:48%;animation-delay:.4s}
.lesson-custom-scope .bio-er .er-ribo.r3{left:52%;top:28%;animation-delay:.8s}
.lesson-custom-scope .bio-er .er-ribo.r4{left:56%;top:52%;animation-delay:1.2s}
.lesson-custom-scope .bio-er .er-ribo.r5{left:48%;top:66%;animation-delay:1.6s}
.lesson-custom-scope .bio-er .er-ribo.r6{left:62%;top:44%;animation-delay:2s}
.lesson-custom-scope .bio-er .er-ribo.r7{left:40%;top:56%;animation-delay:2.4s}
.lesson-custom-scope .bio-er .er-ribo.r8{left:66%;top:64%;animation-delay:2.8s}

/* Connection arrows */
.lesson-custom-scope .bio-er .er-conn{position:absolute;display:flex;align-items:center;gap:.4rem;font-size:.72rem;font-weight:700;color:#fcd34d;opacity:0;animation:connAppear 50s ease infinite}
@keyframes connAppear{0%,22%{opacity:0}28%{opacity:1}100%{opacity:1}}
.lesson-custom-scope .bio-er .er-conn i{width:1.8rem;height:2px;background:#fcd34d;position:relative;box-shadow:0 0 6px rgba(252,211,77,.9);animation:arrowPulse 2s ease-in-out infinite}
.lesson-custom-scope .bio-er .er-conn i::after{content:'';position:absolute;right:-3px;top:-3px;border:.4rem solid transparent;border-left:.5rem solid #fcd34d}
.lesson-custom-scope .bio-er .er-conn b{white-space:nowrap}
.lesson-custom-scope .bio-er .er-conn.c-nuc{left:6%;top:38%}
.lesson-custom-scope .bio-er .er-conn.c-nuc i{transform:rotate(180deg)}
.lesson-custom-scope .bio-er .er-conn.c-nuc i::after{right:auto;left:-3px;border-left:none;border-right:.5rem solid #fcd34d}
.lesson-custom-scope .bio-er .er-conn.c-pls{right:6%;top:32%}
@keyframes arrowPulse{0%,100%{opacity:.6}50%{opacity:1}}

/* Function labels */
.lesson-custom-scope .bio-er .er-func{position:absolute;display:flex;flex-direction:column;align-items:center;gap:.2rem;padding:.5rem .75rem;border-radius:.7rem;background:rgba(15,23,42,.85);border:1px solid rgba(252,211,77,.5);opacity:0;animation:funcAppear 50s ease infinite}
@keyframes funcAppear{0%,68%{opacity:0;transform:translateY(.6rem)}74%{opacity:1;transform:translateY(0)}100%{opacity:1}}
.lesson-custom-scope .bio-er .er-func b{font-size:1.4rem}
.lesson-custom-scope .bio-er .er-func span{font-size:.72rem;font-weight:700;color:#fcd34d}
.lesson-custom-scope .bio-er .er-func.f-lipid{left:70%;top:32%;animation-delay:0s}
.lesson-custom-scope .bio-er .er-func.f-carb{left:76%;top:48%;animation-delay:.6s}
.lesson-custom-scope .bio-er .er-func.f-prot{left:72%;top:64%;animation-delay:1.2s}

/* Chapter banner */
.lesson-custom-scope .bio-er .er-chap{position:absolute;left:50%;bottom:4%;transform:translateX(-50%);padding:.35rem 1.1rem;border-radius:999px;background:linear-gradient(135deg,var(--em),var(--sky));color:#fff;font-size:.75rem;font-weight:700;box-shadow:0 4px 16px rgba(5,150,105,.5);animation:chapChange 50s steps(1) infinite}
@keyframes chapChange{0%{}}

/* Subtitles */
.lesson-custom-scope .bio-er .cine-subs{display:grid;min-height:4.8rem;padding:.8rem .8rem .2rem;text-align:center;position:relative}
.lesson-custom-scope .bio-er .cine-subs p{grid-area:1/1;margin:0;font-size:.95rem;line-height:1.75;color:#fff;opacity:0}
@keyframes cap1{0%,2%{opacity:0}4%,14%{opacity:1}16%,100%{opacity:0}}
@keyframes cap2{0%,16%{opacity:0}18%,28%{opacity:1}30%,100%{opacity:0}}
@keyframes cap3{0%,30%{opacity:0}32%,42%{opacity:1}44%,100%{opacity:0}}
@keyframes cap4{0%,44%{opacity:0}46%,56%{opacity:1}58%,100%{opacity:0}}
@keyframes cap5{0%,58%{opacity:0}60%,72%{opacity:1}74%,100%{opacity:0}}
@keyframes cap6{0%,74%{opacity:0}76%,99%{opacity:1}100%{opacity:0}}
.lesson-custom-scope .bio-er .cine-subs .c1{animation:cap1 50s ease infinite}
.lesson-custom-scope .bio-er .cine-subs .c2{animation:cap2 50s ease infinite}
.lesson-custom-scope .bio-er .cine-subs .c3{animation:cap3 50s ease infinite}
.lesson-custom-scope .bio-er .cine-subs .c4{animation:cap4 50s ease infinite}
.lesson-custom-scope .bio-er .cine-subs .c5{animation:cap5 50s ease infinite}
.lesson-custom-scope .bio-er .cine-subs .c6{animation:cap6 50s ease infinite}

.lesson-custom-scope .bio-er .cine-bar{display:flex;align-items:center;gap:.7rem;padding:.5rem .4rem 0}
.lesson-custom-scope .bio-er .pausebtn summary{list-style:none;flex:none;width:2.7rem;height:2.7rem;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#10b981,#047857);color:#fff;cursor:pointer;box-shadow:0 6px 16px -6px rgba(5,150,105,.8);user-select:none}
.lesson-custom-scope .bio-er .pausebtn summary::before{content:"";display:block;width:.3rem;height:.95rem;border-radius:.12rem;background:#fff;box-shadow:.55rem 0 0 #fff;transform:translateX(-.27rem)}
.lesson-custom-scope .bio-er .pausebtn[open] summary::before{width:0;height:0;border-style:solid;border-width:.55rem 0 .55rem .95rem;border-color:transparent transparent transparent #fff;background:none;box-shadow:none;border-radius:0;transform:translateX(.12rem)}
.lesson-custom-scope .bio-er .pausebtn summary::-webkit-details-marker{display:none}
.lesson-custom-scope .bio-er .prog{flex:1;height:.35rem;border-radius:999px;background:rgba(255,255,255,.18);overflow:hidden}
.lesson-custom-scope .bio-er .prog i{display:block;height:100%;transform-origin:100% 50%;background:linear-gradient(270deg,#10b981,#5eead4);animation:prog 50s linear infinite}
@keyframes prog{0%{transform:scaleX(0)}100%{transform:scaleX(1)}}
.lesson-custom-scope .bio-er .cine:has(.pausebtn[open]) *{animation-play-state:paused!important}

.lesson-custom-scope .bio-er .cine-chips{display:flex;gap:.3rem;padding:.65rem .2rem 0;flex-wrap:wrap;justify-content:center}
.lesson-custom-scope .bio-er .cine-chips span{font-size:.7rem;padding:.2rem .6rem;border-radius:999px;background:rgba(255,255,255,.14);color:rgba(255,255,255,.7)}

/* ═══════ SECTIONS ═══════ */
.lesson-custom-scope .bio-er .sec{margin:2.4rem 0 .8rem}
.lesson-custom-scope .bio-er .sec-head{display:flex;align-items:center;gap:.75rem;margin-bottom:.45rem}
.lesson-custom-scope .bio-er .sec-num{flex:none;width:2.4rem;height:2.4rem;border-radius:.8rem;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:.9rem;background:linear-gradient(135deg,var(--em),var(--sky))}
.lesson-custom-scope .bio-er .sec-h2{font-size:1.22rem;font-weight:800;margin:0;line-height:1.4}
.lesson-custom-scope .bio-er .sec-tags{display:flex;gap:.4rem;flex-wrap:wrap;margin:0 0 .7rem}
.lesson-custom-scope .bio-er .tag{font-size:.7rem;font-weight:700;padding:.15rem .65rem;border-radius:999px}
.lesson-custom-scope .bio-er .tag.book{background:rgba(14,165,233,.1);color:#0369a1}
.lesson-custom-scope .bio-er .sec-slot{margin:1rem 0}
.lesson-custom-scope .bio-er .sec-slot p{margin:0 0 .75rem;font-size:.99rem;line-height:1.9;color:var(--ink);background:linear-gradient(135deg,#f0fdf4,#ecfdf5);border-radius:1rem;padding:1.1rem 1.25rem;border-right:4px solid var(--gold);white-space:pre-wrap}

/* ═══════ INTERACTIVE LAB ═══════ */
.lesson-custom-scope .bio-er .lab{background:var(--card);border:1px solid var(--line);border-radius:1.3rem;padding:.9rem;margin:1.2rem 0;box-shadow:0 10px 24px -18px rgba(15,23,42,.5)}
.lesson-custom-scope .bio-er .lab-head{display:flex;align-items:center;gap:.55rem;font-weight:800;font-size:.98rem;margin:0 0 .5rem;color:var(--em-d)}
.lesson-custom-scope .bio-er .lab-head em{font-style:normal;font-size:1.25rem}
.lesson-custom-scope .bio-er .lab-ctl{display:flex;flex-wrap:wrap;gap:.5rem;margin:.7rem 0}
.lesson-custom-scope .bio-er .lab-ctl summary{list-style:none;cursor:pointer;display:inline-flex;align-items:center;min-height:2.75rem;padding:.35rem 1rem;border-radius:999px;background:var(--card);border:1.5px solid var(--line);font-size:.86rem;font-weight:700;color:var(--ink);transition:transform .2s,border-color .2s,background .2s;user-select:none}
.lesson-custom-scope .bio-er .lab-ctl summary::-webkit-details-marker{display:none}
.lesson-custom-scope .bio-er .lab-ctl summary:hover{border-color:var(--em);transform:translateY(-1px)}
.lesson-custom-scope .bio-er .lab-ctl details[open]>summary{background:linear-gradient(135deg,var(--em),var(--sky));color:#fff;border-color:transparent;box-shadow:0 8px 18px -8px rgba(5,150,105,.6)}
.lesson-custom-scope .bio-er .lab-screen{border-radius:1rem;overflow:hidden;background:radial-gradient(circle at 18% 8%,#22357a 0,#0c1738 55%,#080f26 100%);padding:.4rem}
.lesson-custom-scope .bio-er .lab-info{margin-top:.75rem}
.lesson-custom-scope .bio-er .lab-info>div{display:none;background:rgba(5,150,105,.07);border:1px solid var(--line);border-inline-start:.3rem solid var(--em);border-radius:.9rem;padding:.7rem .9rem;font-size:.93rem;line-height:1.8}
.lesson-custom-scope .bio-er .lab-hint{font-size:.78rem;color:#6b7280;margin:.5rem 0 0}

/* Highlight layers for the "parts" lab */
.lesson-custom-scope .bio-er .er-scene.static .er-tube,
.lesson-custom-scope .bio-er .er-scene.static .er-ves,
.lesson-custom-scope .bio-er .er-scene.static .er-ribo,
.lesson-custom-scope .bio-er .er-scene.static .er-conn,
.lesson-custom-scope .bio-er .er-scene.static .er-func{opacity:1;transform:none;animation:none}
.lesson-custom-scope .bio-er .er-scene.static .er-tube{transform:scaleX(1)}

.lesson-custom-scope .bio-er .hl-tubes,
.lesson-custom-scope .bio-er .hl-ves,
.lesson-custom-scope .bio-er .hl-nuc-ring,
.lesson-custom-scope .bio-er .hl-pls-ring,
.lesson-custom-scope .bio-er .hl-branches{position:absolute;opacity:0;transition:opacity .3s}
.lesson-custom-scope .bio-er .hl-tubes{inset:20% 25% 20% 35%;border:3px dashed #ffd166;border-radius:1rem;box-shadow:0 0 20px rgba(255,209,102,.6)}
.lesson-custom-scope .bio-er .hl-ves{left:56%;top:26%;width:16%;height:56%;border:3px dashed #7dd3fc;border-radius:1rem;box-shadow:0 0 20px rgba(125,211,252,.6)}
.lesson-custom-scope .bio-er .hl-nuc-ring{left:11%;top:38%;width:18%;aspect-ratio:1;border:3px solid #ffd166;border-radius:50%;box-shadow:0 0 24px rgba(255,209,102,.9);animation:ringBlink 1.5s ease-in-out infinite}
.lesson-custom-scope .bio-er .hl-pls-ring{inset:6%;border:4px solid #7dd3fc;border-radius:50%;box-shadow:0 0 24px rgba(125,211,252,.9);animation:ringBlink 1.5s ease-in-out infinite}
.lesson-custom-scope .bio-er .hl-branches{inset:22% 12% 22% 28%;border:3px dotted #a78bfa;border-radius:1.5rem;box-shadow:0 0 20px rgba(139,92,246,.6)}
@keyframes ringBlink{0%,100%{opacity:1}50%{opacity:.5}}

.lesson-custom-scope .bio-er .lb1-lbl,
.lesson-custom-scope .bio-er .lb2-lbl{position:absolute;font-size:.72rem;font-weight:800;color:#0A1330;background:#ffd166;padding:.15rem .55rem;border-radius:.4rem;box-shadow:0 2px 8px rgba(0,0,0,.4);opacity:0;transition:opacity .3s}
.lesson-custom-scope .bio-er .lb1-lbl{left:46%;top:14%;color:#78350f}
.lesson-custom-scope .bio-er .lb2-lbl{left:62%;top:86%;color:#0c4a6e;background:#7dd3fc}

/* Lab state switches via :has() */
.lesson-custom-scope .bio-er .lp:has(.o1[open]) .hl-tubes,
.lesson-custom-scope .bio-er .lp:has(.o1[open]) .lb1-lbl{opacity:1}
.lesson-custom-scope .bio-er .lp:has(.o2[open]) .hl-ves,
.lesson-custom-scope .bio-er .lp:has(.o2[open]) .lb2-lbl{opacity:1}
.lesson-custom-scope .bio-er .lp:has(.o3[open]) .hl-nuc-ring{opacity:1}
.lesson-custom-scope .bio-er .lp:has(.o4[open]) .hl-pls-ring{opacity:1}
.lesson-custom-scope .bio-er .lp:has(.o5[open]) .hl-branches{opacity:1}

.lesson-custom-scope .bio-er .lp:has(.o1[open]) .lab-info .i1,
.lesson-custom-scope .bio-er .lp:has(.o2[open]) .lab-info .i2,
.lesson-custom-scope .bio-er .lp:has(.o3[open]) .lab-info .i3,
.lesson-custom-scope .bio-er .lp:has(.o4[open]) .lab-info .i4,
.lesson-custom-scope .bio-er .lp:has(.o5[open]) .lab-info .i5{display:block;animation:pop .35s ease}
@keyframes pop{from{opacity:0;transform:translateY(.4rem)}to{opacity:1;transform:none}}

/* Function lab */
.lesson-custom-scope .bio-er .er-glow{position:absolute;border-radius:50%;filter:blur(20px);opacity:0;transition:opacity .4s;pointer-events:none}
.lesson-custom-scope .bio-er .glow-lipid{inset:20%;background:radial-gradient(circle,rgba(245,158,11,.5),transparent 70%)}
.lesson-custom-scope .bio-er .glow-carb{inset:22%;background:radial-gradient(circle,rgba(16,185,129,.5),transparent 70%)}
.lesson-custom-scope .bio-er .glow-prot{inset:22%;background:radial-gradient(circle,rgba(236,72,153,.5),transparent 70%)}
.lesson-custom-scope .bio-er .er-prod{position:absolute;font-size:1.6rem;opacity:0;transition:opacity .4s,transform .4s}
.lesson-custom-scope .bio-er .er-prod.prod1{left:60%;top:30%}
.lesson-custom-scope .bio-er .er-prod.prod2{left:66%;top:50%}
.lesson-custom-scope .bio-er .er-prod.prod3{left:62%;top:70%}
.lesson-custom-scope .bio-er .lf:has(.o1[open]) .glow-lipid,
.lesson-custom-scope .bio-er .lf:has(.o1[open]) .prod1{opacity:1;animation:pop .4s ease}
.lesson-custom-scope .bio-er .lf:has(.o2[open]) .glow-carb,
.lesson-custom-scope .bio-er .lf:has(.o2[open]) .prod2{opacity:1;animation:pop .4s ease}
.lesson-custom-scope .bio-er .lf:has(.o3[open]) .glow-prot,
.lesson-custom-scope .bio-er .lf:has(.o3[open]) .prod3{opacity:1;animation:pop .4s ease}
.lesson-custom-scope .bio-er .lf:has(.o1[open]) .lab-info .i1,
.lesson-custom-scope .bio-er .lf:has(.o2[open]) .lab-info .i2,
.lesson-custom-scope .bio-er .lf:has(.o3[open]) .lab-info .i3{display:block;animation:pop .35s ease}

/* ═══════ DETAILS ═══════ */
.lesson-custom-scope .bio-er .det{background:var(--card);border:1px solid var(--line);border-radius:1.1rem;margin:1rem 0;overflow:hidden}
.lesson-custom-scope .bio-er .det summary{cursor:pointer;padding:.9rem 1rem;font-weight:800;font-size:.95rem;list-style:none;display:flex;align-items:center;gap:.6rem;min-height:2.75rem}
.lesson-custom-scope .bio-er .det summary::-webkit-details-marker{display:none}
.lesson-custom-scope .bio-er .det summary::before{content:"🤔";font-size:1.2rem}
.lesson-custom-scope .bio-er .det[open] summary{background:rgba(5,150,105,.08)}
.lesson-custom-scope .bio-er .det-body{padding:.4rem 1rem 1rem;font-size:.96rem}
.lesson-custom-scope .bio-er .branch-demo{position:relative;height:8rem;margin:.6rem 0 .2rem;background:radial-gradient(circle at 50% 50%,#0A1330,#050a1e);border-radius:.9rem;overflow:hidden}
.lesson-custom-scope .bio-er .bd-center{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:1.6rem;height:1.6rem;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fcd34d,#b45309);box-shadow:0 0 20px rgba(212,175,55,.9);animation:nucPulse 3s ease-in-out infinite}
.lesson-custom-scope .bio-er .bd-line{position:absolute;left:50%;top:50%;height:2px;background:linear-gradient(90deg,#5eead4,#0d9488);box-shadow:0 0 8px rgba(94,234,212,.7);transform-origin:0 50%}
.lesson-custom-scope .bio-er .bd-line.bl-a{width:5rem;transform:translate(0,-50%) rotate(-40deg)}
.lesson-custom-scope .bio-er .bd-line.bl-b{width:5rem;transform:translate(0,-50%) rotate(-15deg)}
.lesson-custom-scope .bio-er .bd-line.bl-c{width:5rem;transform:translate(0,-50%) rotate(15deg)}
.lesson-custom-scope .bio-er .bd-line.bl-d{width:5rem;transform:translate(0,-50%) rotate(45deg)}
.lesson-custom-scope .bio-er .bd-line.bl-e{width:5rem;transform:translate(0,-50%) rotate(140deg)}
.lesson-custom-scope .bio-er .bd-line.bl-f{width:5rem;transform:translate(0,-50%) rotate(210deg)}
.lesson-custom-scope .bio-er .bd-tip{position:absolute;width:.9rem;height:.9rem;border-radius:50%;background:radial-gradient(circle,#5eead4,#0d9488);box-shadow:0 0 10px rgba(94,234,212,.9)}
.lesson-custom-scope .bio-er .bd-tip.t1{left:20%;top:22%}
.lesson-custom-scope .bio-er .bd-tip.t2{left:30%;top:50%}
.lesson-custom-scope .bio-er .bd-tip.t3{left:22%;top:76%}
.lesson-custom-scope .bio-er .bd-tip.t4{right:20%;top:22%}
.lesson-custom-scope .bio-er .bd-tip.t5{right:30%;top:50%}
.lesson-custom-scope .bio-er .bd-tip.t6{right:22%;top:76%}

/* ═══════ TF / QUIZ ═══════ */
.lesson-custom-scope .bio-er .tf-grid{display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin:1rem 0}
.lesson-custom-scope .bio-er .quiz-stack{display:grid;gap:1rem}

/* ═══════ CLOSING ═══════ */
.lesson-custom-scope .bio-er .closing{text-align:center;margin-top:2.4rem;padding:1.9rem 1.2rem;border-radius:1.3rem;color:#fff;background:linear-gradient(120deg,#0f172a,#047857 55%,#0ea5e9)}
.lesson-custom-scope .bio-er .closing b{display:block;font-size:1.15rem;font-weight:800;margin-bottom:.3rem}
.lesson-custom-scope .bio-er .closing span{font-size:.86rem;opacity:.92}

@media (max-width:640px){
  .lesson-custom-scope .bio-er .hero-title{font-size:1.65rem}
  .lesson-custom-scope .bio-er .tf-grid{grid-template-columns:1fr}
  .lesson-custom-scope .bio-er .hero-meta{gap:.7rem;font-size:.77rem}
}`;

const payload = JSON.stringify({
  version: 1, blocks,
  layout: { html, css },
  i18n: { ar: { blocks, layout: { html, css } } }
});

(async () => {
  const id = 'lesson-g12-bio-1-1-08';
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
