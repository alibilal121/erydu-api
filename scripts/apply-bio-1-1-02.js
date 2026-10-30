require('dotenv').config();
const db = require('../config/database');

const blocks = [
  { id: 'intro', type: 'custom.callout', props: {
    kind: 'info',
    text: '📜 لقد كانت الخلية ومنذ المد ليس بالقريب محور اهتمام كبير من قبل العديد من العلماء، وكان لاكتشافاتهم دور كبير في نشوء وتطور علم الخلية (Cytology) — ونعني به: دراسة الخلايا.'
  }},
  { id: 'summary', type: 'custom.callout', props: {
    kind: 'tip',
    text: '🔎 يمكن إيجاز مراحل تطور الاكتشافات في مجال الخلية كما يأتي:\n\n• لم تكن الخلية معروفة قبل قيام العالم أنتوني فان ليفنهوك بصنع مجهره.\n• ثم وصف روبرت هوك الخلية وأعطاها اسمها.\n• ثم اكتشف روبرت براون نواة الخلية عام 1831.\n• ثم ساهم كل من ماثياس شلايدن وتيودور شوان في تأسيس نظرية الخلية (1838–1839).'
  }},
  { id: 'tf1', type: 'custom.trueFalse', props: {
    question: 'أنتوني فان ليفنهوك هو أول من استخدم كلمة «خلية» (Cell).',
    answer: false,
    explanation: 'خطأ — ليفنهوك هو أول من استطاع أن يرى الخلية، لكن أول من استخدم كلمة «خلية» هو روبرت هوك.'
  }},
  { id: 'tf2', type: 'custom.trueFalse', props: {
    question: 'وصف روبرت هوك الوحدات الفلينية في نسيج الفلين بأنها تشبه جتوب خلية شمع العسل.',
    answer: true,
    explanation: 'صحيح — هذا الوصف هو ما جعله يسميها «خلية» (Cell).'
  }},
  { id: 'tf3', type: 'custom.trueFalse', props: {
    question: 'اكتشف روبرت براون نواة الخلية عام 1831.',
    answer: true,
    explanation: 'صحيح — العالم الاسكتلندي روبرت براون اكتشف نواة الخلية عام 1831 وقدم وصفاً لها.'
  }},
  { id: 'tf4', type: 'custom.trueFalse', props: {
    question: 'تطور المجهر الضوئي وظهور المجهر الإلكتروني لم يؤثرا في دراسة الخلية.',
    answer: false,
    explanation: 'خطأ — بعد تطور المجهر الضوئي وظهور المجهر الإلكتروني، توسعت الدراسات والأبحاث في مجال علم الخلية وأصبحت فرعاً رئيساً من فروع علوم الحياة.'
  }},
  { id: 'q1', type: 'custom.quiz', props: {
    question: 'من العالم الذي يُعد أول من استطاع أن يرى الخلية؟',
    options: ['روبرت هوك', 'أنتوني فان ليفنهوك', 'روبرت براون', 'تيودور شوان'],
    answerIndex: 1,
    explanation: 'ليفنهوك (1632–1723) صنع مجهره، وهو ربما أول شخص استطاع أن يرى الخلية.'
  }},
  { id: 'q2', type: 'custom.quiz', props: {
    question: 'ما التركيب الذي استخدمه روبرت هوك لوصف الخلايا أول مرة؟',
    options: ['قشرة شجر البلوط', 'ورقة نبات', 'دم ضفدع', 'قشرة بيضة'],
    answerIndex: 0,
    explanation: 'هوك فحص تركيب قشرة شجر البلوط ووصف الوحدات الفلينية في نسيج الفلين.'
  }},
  { id: 'q3', type: 'custom.quiz', props: {
    question: 'في أي عام اكتشف روبرت براون نواة الخلية؟',
    options: ['1632', '1703', '1831', '1839'],
    answerIndex: 2,
    explanation: 'اكتشف روبرت براون نواة الخلية عام 1831.'
  }},
  { id: 'q4', type: 'custom.quiz', props: {
    question: 'ما العالمان اللذان ساهمت أعمالهما في تأسيس نظرية الخلية؟',
    options: [
      'ليفنهوك وهوك',
      'براون وشوان',
      'ماثياس شلايدن وتيودور شوان',
      'ليفنهوك وبراون'
    ],
    answerIndex: 2,
    explanation: 'شلايدن (1838) وشوان (1839) هما العالمان اللذان ساهمت أعمالهما في تأسيس نظرية الخلية.'
  }},
  { id: 'w', type: 'custom.writing', props: {
    prompt: 'اذكر بالترتيب الزمني مراحل تطور علم الخلية من ليفنهوك حتى نظرية الخلية.',
    hint: 'ابدأ بـ: في البداية... ثم... ثم... وأخيراً...',
    sample: 'في البداية صنع ليفنهوك مجهره ورأى الخلية، ثم استخدم هوك كلمة «خلية» بعد فحص الفلين، ثم اكتشف براون النواة، وأخيراً ساهم شلايدن وشوان في تأسيس نظرية الخلية.',
    minLength: 40, maxLength: 400, rows: 4
  }},
  { id: 'div', type: 'divider' }
];

const html = `<div class="bio-history">

  <header class="hero">
    <div class="microscope-hero">
      <div class="microscope">
        <div class="eye-piece"></div>
        <div class="tube"></div>
        <div class="objective"></div>
        <div class="stage">
          <div class="slide"></div>
        </div>
        <div class="light-source">
          <div class="light-beam"></div>
          <div class="light-beam b2"></div>
          <div class="light-beam b3"></div>
        </div>
        <div class="arm"></div>
      </div>
      <div class="cell-float c1"></div>
      <div class="cell-float c2"></div>
      <div class="cell-float c3"></div>
    </div>
    <div class="chapter-badge">الفصل الأول · الدرس 2</div>
    <h1 class="hero-title">مراحل تطور علم الخلية</h1>
    <p class="hero-sub">من أول نظرة في المجهر إلى تأسيس نظرية الخلية</p>
    <div class="hero-meta">
      <span>⏱ 30 دقيقة</span>
      <span>📖 ص 7 – 8</span>
      <span>🧬 السادس العلمي</span>
    </div>
  </header>

  <section class="section objectives">
    <h2 class="section-title">🎯 أهداف الدرس</h2>
    <ol class="obj-list">
      <li>يتعرف على أول من استطاع رؤية الخلية.</li>
      <li>يعرف من أول من استخدم كلمة «خلية» ولماذا.</li>
      <li>يتعرف على من اكتشف نواة الخلية.</li>
      <li>يعرف أهمية تطوير المجهر في تقدم علم الخلية.</li>
    </ol>
  </section>

  <section class="section"><div data-block="intro"></div></section>

  <section class="section cork-section">
    <h2 class="section-title">🪵 تجربة روبرت هوك — نسيج الفلين</h2>
    <p class="section-desc">فحص روبرت هوك قشرة شجر البلوط، ووصف الوحدات الفلينية في نسيج الفلين، وعرف الخلية بأنها: <strong>«ردهة هوائية تشبه جتوب خلية شمع العسل»</strong>.</p>
    <div class="cork-view">
      <div class="cork-slice">
        <div class="cork-grid">
          <div class="cell hex"></div><div class="cell hex"></div><div class="cell hex"></div><div class="cell hex"></div>
          <div class="cell hex"></div><div class="cell hex"></div><div class="cell hex"></div><div class="cell hex"></div>
          <div class="cell hex"></div><div class="cell hex"></div><div class="cell hex"></div><div class="cell hex"></div>
          <div class="cell hex"></div><div class="cell hex"></div><div class="cell hex"></div><div class="cell hex"></div>
          <div class="cell hex"></div><div class="cell hex"></div><div class="cell hex"></div><div class="cell hex"></div>
          <div class="cell hex"></div><div class="cell hex"></div><div class="cell hex"></div><div class="cell hex"></div>
        </div>
        <div class="magnifier">
          <div class="magnifier-glass"></div>
          <div class="magnifier-handle"></div>
        </div>
      </div>
      <div class="cork-caption">
        <div class="caption-row"><span class="ico">🔬</span><span>قشرة شجر البلوط</span></div>
        <div class="caption-row"><span class="ico">🍯</span><span>الوحدات تشبه خلية شمع العسل</span></div>
        <div class="caption-row"><span class="ico">💡</span><span>سمّاها: خلية (Cell)</span></div>
      </div>
    </div>
  </section>

  <section class="section timeline-section">
    <h2 class="section-title">📜 خط زمني — علماء الخلية</h2>
    <div class="timeline">

      <div class="tl-item">
        <div class="tl-year">1632 – 1723</div>
        <div class="tl-marker m1"><span>١</span></div>
        <div class="tl-content">
          <div class="scientist-avatar leeuwenhoek">
            <div class="avatar-head"></div>
            <div class="avatar-body"></div>
            <div class="avatar-microscope">
              <div class="mini-tube"></div>
              <div class="mini-lens"></div>
            </div>
          </div>
          <div class="scientist-text">
            <h4>أنتوني فان ليفنهوك</h4>
            <p class="latin">Antonio Van Leeuwenhoek</p>
            <p>صنع مجهره، وهو ربما أول شخص استطاع أن يرى الخلية.</p>
            <span class="badge-icon">👁️ أول من رأى الخلية</span>
          </div>
        </div>
      </div>

      <div class="tl-item">
        <div class="tl-year">1635 – 1703</div>
        <div class="tl-marker m2"><span>٢</span></div>
        <div class="tl-content">
          <div class="scientist-avatar hooke">
            <div class="avatar-head"></div>
            <div class="avatar-body"></div>
            <div class="avatar-cork">
              <div class="cork-hex"></div>
              <div class="cork-hex"></div>
              <div class="cork-hex"></div>
              <div class="cork-hex"></div>
            </div>
          </div>
          <div class="scientist-text">
            <h4>روبرت هوك</h4>
            <p class="latin">Robert Hooke</p>
            <p>توصل إلى نفس ملاحظات ليفنهوك، وهو أول شخص استخدم كلمة «خلية» (Cell) بعد أن قام بفحص تركيب قشرة شجر البلوط، ووصف الوحدات الفلينية في نسيج الفلين، وعرف الخلية بأنها ردهة هوائية تشبه جتوب خلية شمع العسل.</p>
            <span class="badge-icon">🪵 صاحب كلمة «خلية»</span>
          </div>
        </div>
      </div>

      <div class="tl-item">
        <div class="tl-year">1831</div>
        <div class="tl-marker m3"><span>٣</span></div>
        <div class="tl-content">
          <div class="scientist-avatar brown">
            <div class="avatar-head"></div>
            <div class="avatar-body"></div>
            <div class="avatar-nucleus">
              <div class="nucleus-core"></div>
              <div class="nucleus-ring"></div>
              <div class="nucleus-ring r2"></div>
            </div>
          </div>
          <div class="scientist-text">
            <h4>روبرت براون</h4>
            <p class="latin">Robert Brown</p>
            <p>اكتشف العالم الاسكتلندي روبرت براون عام 1831 نواة الخلية وقدم وصفًا لها.</p>
            <span class="badge-icon">⚛️ مكتشف النواة</span>
          </div>
        </div>
      </div>

      <div class="tl-item">
        <div class="tl-year">1838</div>
        <div class="tl-marker m4"><span>٤</span></div>
        <div class="tl-content">
          <div class="scientist-avatar schleiden">
            <div class="avatar-head"></div>
            <div class="avatar-body"></div>
            <div class="avatar-plant">
              <div class="plant-stem"></div>
              <div class="plant-leaf l1"></div>
              <div class="plant-leaf l2"></div>
            </div>
          </div>
          <div class="scientist-text">
            <h4>ماثياس شلايدن</h4>
            <p class="latin">Mathias Schleiden</p>
            <p>من العلماء الذين ساهمت أعمالهم في تأسيس نظرية الخلية.</p>
            <span class="badge-icon">🌱 في عام 1838</span>
          </div>
        </div>
      </div>

      <div class="tl-item">
        <div class="tl-year">1839</div>
        <div class="tl-marker m5"><span>٥</span></div>
        <div class="tl-content">
          <div class="scientist-avatar schwann">
            <div class="avatar-head"></div>
            <div class="avatar-body"></div>
            <div class="avatar-animal">
              <div class="animal-body"></div>
              <div class="animal-tail"></div>
            </div>
          </div>
          <div class="scientist-text">
            <h4>تيودور شوان</h4>
            <p class="latin">Theodor Schwann</p>
            <p>من العلماء الذين ساهمت أعمالهم في تأسيس نظرية الخلية.</p>
            <span class="badge-icon">🐸 في عام 1839</span>
          </div>
        </div>
      </div>

    </div>
  </section>

  <section class="section"><div data-block="summary"></div></section>

  <section class="section microscope-compare">
    <h2 class="section-title">🔬 تطور المجهر — أثر كبير في علم الخلية</h2>
    <p class="section-desc">لقد توسعت الدراسات والأبحاث في مجال علم الخلية، لاسيما بعد تطور <strong>المجهر الضوئي</strong> وظهور <strong>المجهر الإلكتروني</strong>، وأصبحت دراستها فرعاً رئيساً من فروع علوم الحياة يعرف بعلم الخلية.</p>
    <div class="microscopes">
      <div class="micro light-micro">
        <div class="micro-lens">
          <div class="lens-glow"></div>
          <div class="lens-arrow"></div>
        </div>
        <div class="micro-body">
          <div class="micro-tube"></div>
          <div class="micro-knob"></div>
        </div>
        <div class="micro-light">
          <div class="beam b1"></div>
          <div class="beam b2"></div>
          <div class="beam b3"></div>
        </div>
        <h3>المجهر الضوئي</h3>
        <p class="latin">Light Microscope</p>
        <ul>
          <li>يستخدم الضوء المرئي</li>
          <li>يمكن رؤية الخلية</li>
          <li>لا يكشف تفاصيل العضيات</li>
        </ul>
      </div>
      <div class="micro electron-micro">
        <div class="micro-lens">
          <div class="lens-glow em"></div>
          <div class="em-particles">
            <span class="p p1"></span><span class="p p2"></span><span class="p p3"></span>
            <span class="p p4"></span><span class="p p5"></span>
          </div>
        </div>
        <div class="micro-body">
          <div class="micro-tube"></div>
          <div class="micro-knob em-knob"></div>
        </div>
        <div class="micro-light em-light">
          <div class="beam b1"></div>
          <div class="beam b2"></div>
        </div>
        <h3>المجهر الإلكتروني</h3>
        <p class="latin">Electron Microscope</p>
        <ul>
          <li>يستخدم حزمة إلكترونية</li>
          <li>يكشف تفاصيل العضيات</li>
          <li>يكشف الفيروسات والجزيئات العضوية</li>
        </ul>
      </div>
    </div>
  </section>

  <section class="section"><div data-block="tf1"></div></section>
  <section class="section"><div data-block="tf2"></div></section>
  <section class="section"><div data-block="tf3"></div></section>
  <section class="section"><div data-block="tf4"></div></section>

  <section class="section quiz-section">
    <h2 class="section-title">📝 اخْتَبِرْ فَهْمَك</h2>
    <div data-block="q1"></div>
    <div data-block="q2"></div>
    <div data-block="q3"></div>
    <div data-block="q4"></div>
  </section>

  <section class="section write-section">
    <h2 class="section-title">✍️ نَشَاطٌ كِتَابِيّ</h2>
    <div data-block="w"></div>
  </section>

  <div data-block="div"></div>

  <footer class="closing">
    <div class="closing-icon">🔬</div>
    <div class="closing-text">أحسنت! أتممت درس مراحل تطور علم الخلية</div>
    <div class="closing-sub">الدرس التالي: نظرية الخلية</div>
  </footer>

</div>`;

const css = `.lesson-custom-scope .bio-history{--em:#059669;--em-d:#047857;--gold:#d4af37;--sky:#0ea5e9;--ink:#0f172a;max-width:52rem;margin:0 auto;padding:1rem 1rem 3rem;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;color:var(--ink);line-height:1.75;direction:rtl}

.lesson-custom-scope .bio-history .hero{position:relative;overflow:hidden;padding:3rem 1rem 2.5rem;background:linear-gradient(135deg,#dbeafe 0%,#e0e7ff 40%,#fef3c7 100%);border-radius:1.5rem;border:2px solid rgba(5,150,105,.2);text-align:center;box-shadow:0 12px 40px rgba(30,64,175,.15);margin-bottom:2rem}
.lesson-custom-scope .bio-history .microscope-hero{position:relative;height:180px;display:flex;justify-content:center;align-items:flex-end;margin-bottom:1rem}

.lesson-custom-scope .bio-history .microscope{position:relative;width:100px;height:160px}
.lesson-custom-scope .bio-history .eye-piece{position:absolute;top:0;left:50%;transform:translateX(-50%);width:24px;height:16px;background:linear-gradient(180deg,#94a3b8,#475569);border-radius:6px 6px 3px 3px;box-shadow:0 2px 6px rgba(15,23,42,.3)}
.lesson-custom-scope .bio-history .tube{position:absolute;top:14px;left:50%;transform:translateX(-50%);width:18px;height:60px;background:linear-gradient(180deg,#cbd5e1,#64748b);border-radius:4px}
.lesson-custom-scope .bio-history .objective{position:absolute;top:72px;left:50%;transform:translateX(-50%);width:22px;height:14px;background:linear-gradient(180deg,#475569,#1e293b);border-radius:3px}
.lesson-custom-scope .bio-history .stage{position:absolute;top:88px;left:50%;transform:translateX(-50%);width:70px;height:8px;background:#334155;border-radius:3px}
.lesson-custom-scope .bio-history .slide{position:absolute;top:-4px;left:50%;transform:translateX(-50%);width:20px;height:4px;background:#fbbf24;border-radius:2px;box-shadow:0 0 8px rgba(251,191,36,.9);animation:slideGlow 2.5s ease-in-out infinite}
@keyframes slideGlow{0%,100%{opacity:.5}50%{opacity:1;box-shadow:0 0 16px rgba(251,191,36,1)}}
.lesson-custom-scope .bio-history .light-source{position:absolute;top:110px;left:50%;transform:translateX(-50%);width:24px;height:20px;background:radial-gradient(circle,#fef3c7,#f59e0b);border-radius:50%;box-shadow:0 0 20px rgba(245,158,11,.8);animation:lightPulse 2s ease-in-out infinite}
@keyframes lightPulse{0%,100%{box-shadow:0 0 20px rgba(245,158,11,.8)}50%{box-shadow:0 0 36px rgba(245,158,11,1)}}
.lesson-custom-scope .bio-history .light-beam{position:absolute;bottom:100%;left:50%;transform:translateX(-50%);width:3px;height:22px;background:linear-gradient(0deg,rgba(251,191,36,.9),transparent);animation:beamRise 1.5s ease-out infinite}
.lesson-custom-scope .bio-history .light-beam.b2{width:2px;height:20px;left:40%;animation-delay:.3s}
.lesson-custom-scope .bio-history .light-beam.b3{width:2px;height:20px;left:60%;animation-delay:.6s}
@keyframes beamRise{0%{opacity:0;transform:translate(-50%,0)}30%{opacity:1}100%{opacity:0;transform:translate(-50%,-20px)}}
.lesson-custom-scope .bio-history .arm{position:absolute;top:14px;right:0;width:12px;height:100px;background:linear-gradient(90deg,#64748b,#334155);border-radius:4px}

.lesson-custom-scope .bio-history .cell-float{position:absolute;width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#a7f3d0,#10b981);border:2px solid rgba(4,120,87,.5);box-shadow:0 0 14px rgba(5,150,105,.4)}
.lesson-custom-scope .bio-history .cell-float.c1{top:20px;left:15%;animation:floatCell 5s ease-in-out infinite}
.lesson-custom-scope .bio-history .cell-float.c2{top:60px;right:14%;animation:floatCell 6s ease-in-out infinite .8s}
.lesson-custom-scope .bio-history .cell-float.c3{top:130px;left:20%;animation:floatCell 7s ease-in-out infinite 1.5s}
@keyframes floatCell{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-10px) scale(1.1)}}

.lesson-custom-scope .bio-history .chapter-badge{display:inline-block;padding:.35rem 1rem;background:var(--em);color:#fff;border-radius:999px;font-size:.8rem;font-weight:600;letter-spacing:.05em;margin-bottom:.75rem;box-shadow:0 4px 12px rgba(5,150,105,.35)}
.lesson-custom-scope .bio-history .hero-title{font-family:"Amiri Quran","Traditional Arabic",serif;font-size:2.4rem;font-weight:700;color:var(--em-d);margin:.5rem 0;line-height:1.25;background:linear-gradient(90deg,var(--em-d),var(--gold),var(--em-d));background-size:300% auto;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:shimmer 6s linear infinite}
@keyframes shimmer{to{background-position:300% center}}
.lesson-custom-scope .bio-history .hero-sub{color:#475569;font-size:1.05rem;margin:.5rem 0 1rem}
.lesson-custom-scope .bio-history .hero-meta{display:flex;flex-wrap:wrap;justify-content:center;gap:.5rem;font-size:.85rem;color:#64748b}
.lesson-custom-scope .bio-history .hero-meta span{padding:.3rem .75rem;background:rgba(255,255,255,.75);border-radius:999px;border:1px solid rgba(5,150,105,.15)}

.lesson-custom-scope .bio-history .section{margin:2rem 0}
.lesson-custom-scope .bio-history .section-title{font-size:1.25rem;color:var(--em-d);margin:0 0 1rem;display:flex;align-items:center;gap:.5rem;font-weight:700}
.lesson-custom-scope .bio-history .section-desc{background:rgba(255,255,255,.7);border-radius:.75rem;padding:.85rem 1rem;margin-bottom:1rem;font-size:.95rem;color:#334155;border-right:4px solid var(--gold)}

.lesson-custom-scope .bio-history .objectives{background:linear-gradient(135deg,#f0fdf4 0%,#ecfdf5 100%);border-left:5px solid var(--em);border-radius:1rem;padding:1.5rem 1.25rem}
.lesson-custom-scope .bio-history .obj-list{padding:0;margin:0;display:flex;flex-direction:column;gap:.6rem;list-style:none;counter-reset:obj}
.lesson-custom-scope .bio-history .obj-list li{padding:.6rem .9rem .6rem 3rem;position:relative;font-size:.98rem;background:rgba(255,255,255,.65);border-radius:.5rem;transition:transform .2s,background .2s;counter-increment:obj}
.lesson-custom-scope .bio-history .obj-list li:hover{transform:translateX(-6px);background:rgba(255,255,255,.95)}
.lesson-custom-scope .bio-history .obj-list li::before{content:counter(obj);position:absolute;left:.6rem;top:.6rem;width:26px;height:26px;background:var(--em);color:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:.8rem;box-shadow:0 2px 6px rgba(5,150,105,.3)}

.lesson-custom-scope .bio-history .cork-section{background:linear-gradient(135deg,#fef3c7 0%,#fde68a 100%);border-radius:1.25rem;padding:1.5rem 1.25rem;border:2px solid rgba(212,175,55,.4)}
.lesson-custom-scope .bio-history .cork-view{display:grid;grid-template-columns:1fr 1fr;gap:1.25rem;align-items:center;margin-top:1rem}
.lesson-custom-scope .bio-history .cork-slice{position:relative;background:linear-gradient(135deg,#fef9e7,#fcd34d);border:3px solid #92400e;border-radius:1rem;padding:1rem;box-shadow:inset 0 0 20px rgba(146,64,14,.2),0 8px 24px rgba(146,64,14,.25)}
.lesson-custom-scope .bio-history .cork-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:2px}
.lesson-custom-scope .bio-history .cell.hex{aspect-ratio:1;background:radial-gradient(circle at 35% 35%,#fef3c7,#d97706);border:1.5px solid #78350f;clip-path:polygon(30% 0%,70% 0%,100% 30%,100% 70%,70% 100%,30% 100%,0% 70%,0% 30%);animation:corkPulse 3s ease-in-out infinite}
.lesson-custom-scope .bio-history .cell.hex:nth-child(2n){animation-delay:.3s}
.lesson-custom-scope .bio-history .cell.hex:nth-child(3n){animation-delay:.6s}
.lesson-custom-scope .bio-history .cell.hex:nth-child(5n){animation-delay:.9s}
@keyframes corkPulse{0%,100%{opacity:.75;transform:scale(1)}50%{opacity:1;transform:scale(1.08)}}
.lesson-custom-scope .bio-history .magnifier{position:absolute;top:-10px;right:-10px;animation:magMove 5s ease-in-out infinite}
@keyframes magMove{0%,100%{transform:translate(0,0) rotate(0deg)}25%{transform:translate(-40px,20px) rotate(-8deg)}50%{transform:translate(-60px,50px) rotate(0deg)}75%{transform:translate(-20px,30px) rotate(6deg)}}
.lesson-custom-scope .bio-history .magnifier-glass{width:50px;height:50px;border-radius:50%;border:4px solid #475569;background:radial-gradient(circle at 35% 35%,rgba(191,219,254,.7),rgba(30,64,175,.4));box-shadow:inset 0 0 12px rgba(30,64,175,.5),0 4px 12px rgba(15,23,42,.3)}
.lesson-custom-scope .bio-history .magnifier-handle{position:absolute;bottom:-14px;right:-8px;width:10px;height:22px;background:linear-gradient(180deg,#78350f,#451a03);border-radius:3px;transform:rotate(-30deg)}

.lesson-custom-scope .bio-history .cork-caption{display:flex;flex-direction:column;gap:.75rem}
.lesson-custom-scope .bio-history .caption-row{display:flex;align-items:center;gap:.6rem;background:rgba(255,255,255,.85);padding:.6rem .85rem;border-radius:.75rem;font-size:.9rem;box-shadow:0 2px 6px rgba(15,23,42,.06)}
.lesson-custom-scope .bio-history .caption-row .ico{font-size:1.3rem}

.lesson-custom-scope .bio-history .timeline-section{background:linear-gradient(135deg,#eff6ff 0%,#ecfdf5 100%);border-radius:1.25rem;padding:1.5rem 1.25rem;border:1px solid rgba(5,150,105,.15)}
.lesson-custom-scope .bio-history .timeline{position:relative;padding-right:2rem}
.lesson-custom-scope .bio-history .timeline::before{content:'';position:absolute;top:0;bottom:0;right:.75rem;width:3px;background:linear-gradient(180deg,var(--sky),var(--em),var(--gold),transparent);border-radius:2px}
.lesson-custom-scope .bio-history .tl-item{position:relative;padding-bottom:1.5rem;padding-right:2rem}
.lesson-custom-scope .bio-history .tl-item:last-child{padding-bottom:0}
.lesson-custom-scope .bio-history .tl-marker{position:absolute;top:.35rem;right:-.2rem;width:26px;height:26px;border-radius:50%;background:var(--em);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:.85rem;box-shadow:0 0 0 4px rgba(5,150,105,.2),0 4px 12px rgba(5,150,105,.5);animation:markerPulse 3s ease-in-out infinite}
.lesson-custom-scope .bio-history .tl-marker.m1{background:linear-gradient(135deg,#0ea5e9,#0369a1)}
.lesson-custom-scope .bio-history .tl-marker.m2{background:linear-gradient(135deg,#d97706,#92400e)}
.lesson-custom-scope .bio-history .tl-marker.m3{background:linear-gradient(135deg,#8b5cf6,#6d28d9)}
.lesson-custom-scope .bio-history .tl-marker.m4{background:linear-gradient(135deg,#10b981,#047857)}
.lesson-custom-scope .bio-history .tl-marker.m5{background:linear-gradient(135deg,#dc2626,#991b1b)}
@keyframes markerPulse{0%,100%{box-shadow:0 0 0 4px rgba(5,150,105,.2),0 4px 12px rgba(5,150,105,.5)}50%{box-shadow:0 0 0 8px rgba(5,150,105,.15),0 4px 16px rgba(5,150,105,.7)}}
.lesson-custom-scope .bio-history .tl-year{display:inline-block;padding:.15rem .75rem;background:var(--em-d);color:#fff;font-size:.75rem;font-weight:700;font-family:"Courier New",monospace;border-radius:999px;margin-bottom:.5rem;margin-right:.5rem}
.lesson-custom-scope .bio-history .tl-content{display:grid;grid-template-columns:80px 1fr;gap:1rem;background:rgba(255,255,255,.9);border-radius:1rem;padding:1rem;box-shadow:0 4px 14px rgba(15,23,42,.06);transition:transform .25s,box-shadow .25s}
.lesson-custom-scope .bio-history .tl-content:hover{transform:translateY(-3px);box-shadow:0 10px 24px rgba(5,150,105,.15)}
.lesson-custom-scope .bio-history .scientist-text h4{font-size:1.05rem;font-weight:700;color:var(--em-d);margin:0 0 .15rem}
.lesson-custom-scope .bio-history .scientist-text .latin{font-size:.78rem;color:#94a3b8;font-style:italic;margin:0 0 .4rem}
.lesson-custom-scope .bio-history .scientist-text p{font-size:.9rem;color:#334155;margin:0 0 .5rem;line-height:1.7}
.lesson-custom-scope .bio-history .badge-icon{display:inline-block;padding:.2rem .7rem;background:linear-gradient(135deg,#fef3c7,#fde68a);border:1px solid var(--gold);border-radius:999px;font-size:.75rem;font-weight:600;color:#92400e}

.lesson-custom-scope .bio-history .scientist-avatar{position:relative;height:80px}
.lesson-custom-scope .bio-history .avatar-head{position:absolute;top:0;left:50%;transform:translateX(-50%);width:22px;height:22px;border-radius:50%;background:linear-gradient(135deg,#fcd34d,#d97706);box-shadow:0 2px 6px rgba(146,64,14,.4)}
.lesson-custom-scope .bio-history .avatar-body{position:absolute;bottom:0;left:50%;transform:translateX(-50%);width:44px;height:40px;border-radius:22px 22px 6px 6px;background:linear-gradient(180deg,#64748b,#334155);box-shadow:0 4px 10px rgba(15,23,42,.3)}
.lesson-custom-scope .bio-history .avatar-microscope{position:absolute;bottom:-4px;right:-8px;width:30px;height:36px}
.lesson-custom-scope .bio-history .mini-tube{position:absolute;top:0;left:50%;transform:translateX(-50%);width:6px;height:24px;background:linear-gradient(180deg,#94a3b8,#475569);border-radius:3px}
.lesson-custom-scope .bio-history .mini-lens{position:absolute;bottom:0;left:50%;transform:translateX(-50%);width:14px;height:12px;background:radial-gradient(circle,#fef3c7,#f59e0b);border-radius:50%;box-shadow:0 0 8px rgba(245,158,11,.8);animation:miniLens 2s ease-in-out infinite}
@keyframes miniLens{0%,100%{box-shadow:0 0 8px rgba(245,158,11,.8)}50%{box-shadow:0 0 16px rgba(245,158,11,1)}}
.lesson-custom-scope .bio-history .avatar-cork{position:absolute;bottom:2px;right:-4px;display:grid;grid-template-columns:12px 12px;gap:1px;padding:3px;background:#fde68a;border:2px solid #92400e;border-radius:6px}
.lesson-custom-scope .bio-history .cork-hex{aspect-ratio:1;background:radial-gradient(circle at 35% 35%,#fef3c7,#d97706);border:1px solid #78350f;clip-path:polygon(30% 0%,70% 0%,100% 30%,100% 70%,70% 100%,30% 100%,0% 70%,0% 30%)}
.lesson-custom-scope .bio-history .avatar-nucleus{position:absolute;bottom:2px;right:-4px;width:36px;height:36px}
.lesson-custom-scope .bio-history .nucleus-core{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:18px;height:18px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fbbf24,#b45309);box-shadow:0 0 12px rgba(212,175,55,.8);animation:nucleusPulse 2.5s ease-in-out infinite}
@keyframes nucleusPulse{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-50%) scale(1.15)}}
.lesson-custom-scope .bio-history .nucleus-ring{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:28px;height:28px;border:1.5px solid rgba(251,191,36,.6);border-radius:50%;animation:ringExpand 2.5s ease-out infinite}
.lesson-custom-scope .bio-history .nucleus-ring.r2{animation-delay:1.25s}
@keyframes ringExpand{0%{transform:translate(-50%,-50%) scale(.7);opacity:1}100%{transform:translate(-50%,-50%) scale(1.4);opacity:0}}
.lesson-custom-scope .bio-history .avatar-plant{position:absolute;bottom:2px;right:4px;width:20px;height:34px}
.lesson-custom-scope .bio-history .plant-stem{position:absolute;bottom:0;left:50%;transform:translateX(-50%);width:3px;height:28px;background:#15803d;border-radius:2px}
.lesson-custom-scope .bio-history .plant-leaf{position:absolute;width:12px;height:8px;background:linear-gradient(90deg,#4ade80,#15803d);border-radius:50% 0 50% 0}
.lesson-custom-scope .bio-history .plant-leaf.l1{top:6px;left:-8px;transform:rotate(-30deg)}
.lesson-custom-scope .bio-history .plant-leaf.l2{top:14px;right:-8px;transform:rotate(30deg) scaleX(-1)}
.lesson-custom-scope .bio-history .avatar-animal{position:absolute;bottom:2px;right:-2px;width:32px;height:24px}
.lesson-custom-scope .bio-history .animal-body{position:absolute;bottom:0;left:0;width:24px;height:18px;background:linear-gradient(135deg,#a7f3d0,#10b981);border-radius:50% 50% 40% 40%;box-shadow:0 2px 6px rgba(5,150,105,.4)}
.lesson-custom-scope .bio-history .animal-tail{position:absolute;bottom:6px;right:0;width:12px;height:6px;background:#10b981;border-radius:3px;animation:tailWag 1.5s ease-in-out infinite}
@keyframes tailWag{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}}

.lesson-custom-scope .bio-history .microscope-compare{background:linear-gradient(135deg,#f8fafc 0%,#e2e8f0 100%);border-radius:1.25rem;padding:1.5rem 1.25rem;border:1px solid rgba(100,116,139,.2)}
.lesson-custom-scope .bio-history .microscopes{display:grid;grid-template-columns:1fr 1fr;gap:1.25rem;margin-top:1rem}
.lesson-custom-scope .bio-history .micro{position:relative;background:#fff;border-radius:1rem;padding:1.25rem 1rem;text-align:center;border:2px solid;transition:transform .25s,box-shadow .25s}
.lesson-custom-scope .bio-history .micro:hover{transform:translateY(-4px);box-shadow:0 10px 24px rgba(15,23,42,.12)}
.lesson-custom-scope .bio-history .light-micro{border-color:rgba(251,191,36,.5)}
.lesson-custom-scope .bio-history .electron-micro{border-color:rgba(139,92,246,.5)}
.lesson-custom-scope .bio-history .micro-lens{position:relative;width:70px;height:70px;margin:0 auto 1rem}
.lesson-custom-scope .bio-history .lens-glow{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fef3c7,#f59e0b 70%);box-shadow:0 0 24px rgba(245,158,11,.6);animation:lensPulse 3s ease-in-out infinite}
.lesson-custom-scope .bio-history .lens-glow.em{background:radial-gradient(circle at 35% 35%,#ddd6fe,#8b5cf6 70%);box-shadow:0 0 24px rgba(139,92,246,.6)}
@keyframes lensPulse{0%,100%{transform:scale(1);opacity:.85}50%{transform:scale(1.06);opacity:1}}
.lesson-custom-scope .bio-history .lens-arrow{position:absolute;bottom:-16px;left:50%;transform:translateX(-50%);font-size:1.2rem;color:#f59e0b}
.lesson-custom-scope .bio-history .em-particles{position:absolute;inset:0;display:flex;justify-content:center;align-items:center;gap:4px;pointer-events:none}
.lesson-custom-scope .bio-history .p{width:6px;height:6px;border-radius:50%;background:#8b5cf6;box-shadow:0 0 8px rgba(139,92,246,.9);animation:particle 1.5s ease-in-out infinite}
.lesson-custom-scope .bio-history .p.p1{animation-delay:0s}
.lesson-custom-scope .bio-history .p.p2{animation-delay:.2s}
.lesson-custom-scope .bio-history .p.p3{animation-delay:.4s}
.lesson-custom-scope .bio-history .p.p4{animation-delay:.6s}
.lesson-custom-scope .bio-history .p.p5{animation-delay:.8s}
@keyframes particle{0%,100%{transform:translateY(0);opacity:.6}50%{transform:translateY(-6px);opacity:1}}
.lesson-custom-scope .bio-history .micro-body{position:relative;width:50px;height:44px;margin:0 auto .85rem}
.lesson-custom-scope .bio-history .micro-tube{position:absolute;top:0;left:50%;transform:translateX(-50%);width:8px;height:44px;background:linear-gradient(180deg,#cbd5e1,#64748b);border-radius:3px}
.lesson-custom-scope .bio-history .micro-knob{position:absolute;bottom:6px;right:-4px;width:10px;height:10px;border-radius:50%;background:#475569}
.lesson-custom-scope .bio-history .micro-knob.em-knob{background:#8b5cf6}
.lesson-custom-scope .bio-history .micro-light{position:relative;width:30px;height:26px;margin:0 auto .85rem}
.lesson-custom-scope .bio-history .beam{position:absolute;bottom:0;left:50%;width:2px;height:20px;background:linear-gradient(0deg,rgba(251,191,36,.9),transparent);animation:beamUp 1.5s ease-out infinite}
.lesson-custom-scope .bio-history .beam.b1{transform:translateX(-50%);animation-delay:0s}
.lesson-custom-scope .bio-history .beam.b2{transform:translateX(-50%) translateX(-6px);animation-delay:.4s}
.lesson-custom-scope .bio-history .beam.b3{transform:translateX(-50%) translateX(6px);animation-delay:.8s}
.lesson-custom-scope .bio-history .em-light .beam{background:linear-gradient(0deg,rgba(139,92,246,.9),transparent)}
@keyframes beamUp{0%{opacity:0;transform-origin:bottom;height:6px}40%{opacity:1;height:22px}100%{opacity:0;height:6px}}
.lesson-custom-scope .bio-history .micro h3{font-size:1rem;font-weight:700;color:var(--em-d);margin:0 0 .2rem}
.lesson-custom-scope .bio-history .electron-micro h3{color:#6d28d9}
.lesson-custom-scope .bio-history .micro .latin{font-size:.75rem;color:#94a3b8;font-style:italic;margin:0 0 .6rem}
.lesson-custom-scope .bio-history .micro ul{text-align:right;font-size:.82rem;color:#475569;padding:0 1rem;margin:0;line-height:1.65}
.lesson-custom-scope .bio-history .micro ul li{margin-bottom:.3rem}

.lesson-custom-scope .bio-history .quiz-section,.lesson-custom-scope .bio-history .write-section{background:#fff;border:1px solid rgba(5,150,105,.15);border-radius:1.25rem;padding:1.5rem 1.25rem;box-shadow:0 2px 12px rgba(0,0,0,.05)}

.lesson-custom-scope .bio-history .closing{text-align:center;margin-top:2.5rem;padding:1.75rem 1rem;background:linear-gradient(135deg,#0ea5e9 0%,#047857 100%);border-radius:1.25rem;color:#fef3c7;box-shadow:0 12px 30px rgba(5,150,105,.35)}
.lesson-custom-scope .bio-history .closing-icon{font-size:2.5rem;margin-bottom:.5rem}
.lesson-custom-scope .bio-history .closing-text{font-size:1.15rem;font-weight:600}
.lesson-custom-scope .bio-history .closing-sub{font-size:.9rem;opacity:.85;margin-top:.35rem}

@media(max-width:640px){
  .lesson-custom-scope .bio-history .hero-title{font-size:1.7rem}
  .lesson-custom-scope .bio-history .cork-view{grid-template-columns:1fr}
  .lesson-custom-scope .bio-history .microscopes{grid-template-columns:1fr}
  .lesson-custom-scope .bio-history .tl-content{grid-template-columns:60px 1fr}
  .lesson-custom-scope .bio-history .scientist-avatar{height:60px}
  .lesson-custom-scope .bio-history .avatar-body{width:34px;height:32px}
  .lesson-custom-scope .bio-history .avatar-head{width:18px;height:18px}
  .lesson-custom-scope .bio-history .microscope{width:80px;height:130px}
}`;

const payload = JSON.stringify({
  version: 1, blocks,
  layout: { html, css },
  i18n: { ar: { blocks, layout: { html, css } } }
});

(async () => {
  const id = 'lesson-g12-bio-1-1-02';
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
