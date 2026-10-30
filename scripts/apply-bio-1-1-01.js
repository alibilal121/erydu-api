require('dotenv').config();
const db = require('../config/database');

const blocks = [
  { id: 'intro1', type: 'custom.callout', props: {
    kind: 'info',
    text: '🔬 تعد الخلية الوحدة التركيبية لجميع الكائنات الحية، وبشكل عام هناك نوعين من الخلايا من حيث التركيب:\n\n١) الخلية بدائية النواة (Prokaryotic Cell): كما هو الحال في الخلية البكتيرية التي تفتقد الغلاف أو الغشاء النووي والعضيات الغشائية.\n\n٢) الخلية حقيقية النواة (Eukaryotic Cell): التي لها نواة واضحة محاطة بغلاف نووي وعضيات الخلية.'
  }},
  { id: 'intro2', type: 'custom.callout', props: {
    kind: 'tip',
    text: '📜 لقد كانت الخلية ومنذ المد ليس بالقريب محور اهتمام كبير من قبل العديد من العلماء، وكان لاكتشافاتهم دور كبير في نشوء وتطور علم الخلية (Cytology) — ونعني به: دراسة الخلايا.'
  }},
  { id: 'def_cytology', type: 'custom.callout', props: {
    kind: 'info',
    text: '🧬 علم الخلية (Cytology): هو العلم الذي يدرس الخلايا. وقد توسعت الدراسات والأبحاث في مجال علم الخلية، لاسيما بعد تطور المجهر الضوئي وظهور المجهر الإلكتروني، وأصبحت دراستها فرعاً رئيساً من فروع علوم الحياة.'
  }},
  { id: 'tf1', type: 'custom.trueFalse', props: {
    question: 'الخلية بدائية النواة تفتقد الغلاف أو الغشاء النووي والعضيات الغشائية.',
    answer: true,
    explanation: 'صحيح — هذا ما يميز الخلية بدائية النواة عن حقيقية النواة.'
  }},
  { id: 'tf2', type: 'custom.trueFalse', props: {
    question: 'الخلية حقيقية النواة لها نواة واضحة محاطة بغلاف نووي.',
    answer: true,
    explanation: 'صحيح — هذا هو الفرق الأساسي بين النوعين.'
  }},
  { id: 'tf3', type: 'custom.trueFalse', props: {
    question: 'أول من استخدم كلمة «خلية» هو أنتوني فان ليفنهوك.',
    answer: false,
    explanation: 'خطأ — أول من استخدم كلمة «خلية» (Cell) هو روبرت هوك، بينما ليفنهوك كان أول من استطاع أن يرى الخلية.'
  }},
  { id: 'q1', type: 'custom.quiz', props: {
    question: 'من أول شخص استخدم كلمة «خلية» (Cell)؟',
    options: ['أنتوني فان ليفنهوك', 'روبرت هوك', 'روبرت براون', 'ماثياس شلايدن'],
    answerIndex: 1,
    explanation: 'روبرت هوك (1635–1703) استخدم كلمة «خلية» بعد أن فحص تركيب قشرة شجر البلوط.'
  }},
  { id: 'q2', type: 'custom.quiz', props: {
    question: 'من اكتشف نواة الخلية عام 1831؟',
    options: ['أنتوني فان ليفنهوك', 'تيودور شوان', 'روبرت براون', 'روبرت هوك'],
    answerIndex: 2,
    explanation: 'اكتشف العالم الاسكتلندي روبرت براون نواة الخلية عام 1831 وقدم وصفاً لها.'
  }},
  { id: 'q3', type: 'custom.quiz', props: {
    question: 'ما الذي جعل دراسة الخلية فرعاً رئيساً من فروع علوم الحياة؟',
    options: ['ظهور التلسكوب', 'تطور المجهر الضوئي وظهور المجهر الإلكتروني', 'اكتشاف النواة', 'اختراع المجهر سنة 1700'],
    answerIndex: 1,
    explanation: 'تطور المجهر الضوئي وظهور المجهر الإلكتروني وسّعا الدراسات والأبحاث في مجال علم الخلية.'
  }},
  { id: 'w', type: 'custom.writing', props: {
    prompt: 'اذكر نوعي الخلايا من حيث التركيب، مع الفرق بينهما في نقطة واحدة.',
    hint: 'ابدأ بـ: النوع الأول... النوع الثاني...',
    sample: 'النوع الأول: الخلية بدائية النواة، تفتقد الغلاف النووي. النوع الثاني: الخلية حقيقية النواة، لها نواة واضحة محاطة بغلاف نووي.',
    minLength: 30, maxLength: 300, rows: 4
  }},
  { id: 'div', type: 'divider' }
];

const html = `<div class="bio-cell-intro">
  <header class="hero">
    <div class="cell-visual">
      <div class="glow-ring"></div>
      <div class="cell-body">
        <div class="nucleus"></div>
        <div class="mito m1"></div><div class="mito m2"></div><div class="mito m3"></div>
        <div class="vacuole"></div>
        <div class="ribosome r1"></div><div class="ribosome r2"></div><div class="ribosome r3"></div><div class="ribosome r4"></div>
      </div>
    </div>
    <div class="chapter-badge">الفصل الأول · الدرس 1</div>
    <h1 class="hero-title">مقدمة في علم الخلية</h1>
    <p class="hero-sub">الوحدة التركيبية لجميع الكائنات الحية</p>
    <div class="hero-meta"><span>⏱ 35 دقيقة</span><span>📖 ص 5 – 8</span><span>🧬 السادس العلمي</span></div>
  </header>
  <section class="section objectives">
    <h2 class="section-title">🎯 أهداف الدرس</h2>
    <ol class="obj-list">
      <li>يعرف الخلية بأنها الوحدة التركيبية لجميع الكائنات الحية.</li>
      <li>يقارن بين الخلية بدائية النواة وحقيقية النواة.</li>
      <li>يعرف علم الخلية (Cytology).</li>
      <li>يتعرف على مراحل تطور علم الخلية وأهم العلماء.</li>
    </ol>
  </section>
  <section class="section"><div data-block="intro1"></div></section>
  <section class="section comparison-section">
    <h2 class="section-title">🔬 نوعا الخلايا من حيث التركيب</h2>
    <div class="cell-types">
      <div class="cell-type prok">
        <div class="type-visual"><div class="bacteria"><div class="nucleoid"></div><div class="ribosome rp1"></div><div class="ribosome rp2"></div><div class="ribosome rp3"></div><div class="ribosome rp4"></div><div class="flagellum"></div></div></div>
        <h3>بدائية النواة</h3><p class="latin">Prokaryotic Cell</p>
        <ul><li>تفتقد الغلاف أو الغشاء النووي</li><li>تفتقد العضيات الغشائية</li><li>مثال: الخلية البكتيرية</li></ul>
      </div>
      <div class="cell-type euk">
        <div class="type-visual"><div class="euk-cell"><div class="euk-nucleus"></div><div class="euk-mito m-a"></div><div class="euk-mito m-b"></div><div class="euk-er"></div><div class="euk-golgi"></div></div></div>
        <h3>حقيقية النواة</h3><p class="latin">Eukaryotic Cell</p>
        <ul><li>نواة واضحة محاطة بغلاف نووي</li><li>تحتوي على عضيات الخلية</li><li>مثال: خلايا النبات والحيوان</li></ul>
      </div>
    </div>
  </section>
  <section class="section"><div data-block="intro2"></div></section>
  <section class="section timeline-section">
    <h2 class="section-title">📜 مراحل تطور علم الخلية</h2>
    <div class="timeline">
      <div class="tl-item"><div class="tl-year">1632 – 1723</div><div class="tl-marker"></div><div class="tl-content"><h4>أنتوني فان ليفنهوك</h4><p class="latin">Antonio Van Leeuwenhoek</p><p>صنع مجهره، وهو ربما أول شخص استطاع أن يرى الخلية.</p></div></div>
      <div class="tl-item"><div class="tl-year">1635 – 1703</div><div class="tl-marker"></div><div class="tl-content"><h4>روبرت هوك</h4><p class="latin">Robert Hooke</p><p>توصل إلى نفس ملاحظات ليفنهوك، وهو أول شخص استخدم كلمة «خلية» (Cell) بعد أن قام بفحص تركيب قشرة شجر البلوط، ووصف الوحدات الفلينية في نسيج الفلين، وعرف الخلية بأنها ردهة هوائية تشبه جتوب خلية شمع العسل.</p></div></div>
      <div class="tl-item"><div class="tl-year">1831</div><div class="tl-marker"></div><div class="tl-content"><h4>روبرت براون</h4><p class="latin">Robert Brown</p><p>اكتشف نواة الخلية وقدم وصفاً لها.</p></div></div>
      <div class="tl-item"><div class="tl-year">1838</div><div class="tl-marker"></div><div class="tl-content"><h4>ماثياس شلايدن</h4><p class="latin">Mathias Schleiden</p><p>من العلماء الذين ساهمت أعمالهم في تأسيس نظرية الخلية.</p></div></div>
      <div class="tl-item"><div class="tl-year">1839</div><div class="tl-marker"></div><div class="tl-content"><h4>تيودور شوان</h4><p class="latin">Theodor Schwann</p><p>من العلماء الذين ساهمت أعمالهم في تأسيس نظرية الخلية.</p></div></div>
    </div>
  </section>
  <section class="section"><div data-block="def_cytology"></div></section>
  <section class="section"><div data-block="tf1"></div></section>
  <section class="section"><div data-block="tf2"></div></section>
  <section class="section"><div data-block="tf3"></div></section>
  <section class="section quiz-section">
    <h2 class="section-title">📝 اخْتَبِرْ فَهْمَك</h2>
    <div data-block="q1"></div><div data-block="q2"></div><div data-block="q3"></div>
  </section>
  <section class="section write-section">
    <h2 class="section-title">✍️ نَشَاطٌ كِتَابِيّ</h2>
    <div data-block="w"></div>
  </section>
  <div data-block="div"></div>
  <footer class="closing">
    <div class="closing-icon">🧬</div>
    <div class="closing-text">أحسنت! أتممت درس مقدمة في علم الخلية</div>
    <div class="closing-sub">الدرس التالي: مراحل تطور علم الخلية</div>
  </footer>
</div>`;

const css = `.lesson-custom-scope .bio-cell-intro{--em:#059669;--em-d:#047857;--gold:#d4af37;--ink:#0f172a;max-width:52rem;margin:0 auto;padding:1rem 1rem 3rem;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;color:var(--ink);line-height:1.75;direction:rtl}
.lesson-custom-scope .bio-cell-intro .hero{position:relative;overflow:hidden;padding:3rem 1rem 2.5rem;background:linear-gradient(135deg,#ecfdf5 0%,#d1fae5 50%,#fef3c7 100%);border-radius:1.5rem;border:2px solid rgba(5,150,105,.2);text-align:center;box-shadow:0 12px 40px rgba(5,150,105,.15);margin-bottom:2rem}
.lesson-custom-scope .bio-cell-intro .cell-visual{position:relative;display:flex;justify-content:center;margin-bottom:1rem;height:140px}
.lesson-custom-scope .bio-cell-intro .glow-ring{position:absolute;top:0;left:50%;transform:translateX(-50%);width:220px;height:220px;background:radial-gradient(circle,rgba(5,150,105,.25) 0%,transparent 65%);border-radius:50%;animation:halo 3.5s ease-in-out infinite;pointer-events:none}
@keyframes halo{0%,100%{opacity:.4;transform:translateX(-50%) scale(1)}50%{opacity:.8;transform:translateX(-50%) scale(1.18)}}
.lesson-custom-scope .bio-cell-intro .cell-body{position:relative;width:130px;height:130px;border-radius:50%;background:radial-gradient(circle at 30% 30%,#a7f3d0,#10b981 70%);border:3px solid rgba(4,120,87,.6);box-shadow:0 8px 32px rgba(5,150,105,.4),inset 0 0 24px rgba(4,120,87,.25);animation:cellPulse 4s ease-in-out infinite}
@keyframes cellPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
.lesson-custom-scope .bio-cell-intro .nucleus{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:46px;height:46px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fbbf24,#b45309);box-shadow:0 0 20px rgba(212,175,55,.7);animation:nucPulse 2.5s ease-in-out infinite}
@keyframes nucPulse{0%,100%{box-shadow:0 0 20px rgba(212,175,55,.7)}50%{box-shadow:0 0 32px rgba(212,175,55,1)}}
.lesson-custom-scope .bio-cell-intro .mito{position:absolute;border-radius:8px;background:linear-gradient(135deg,#0ea5e9,#0369a1);box-shadow:0 2px 6px rgba(3,105,161,.5);animation:miloWiggle 3s ease-in-out infinite}
.lesson-custom-scope .bio-cell-intro .mito.m1{width:22px;height:11px;top:18px;left:20px}
.lesson-custom-scope .bio-cell-intro .mito.m2{width:20px;height:10px;bottom:22px;right:24px;animation-delay:.5s}
.lesson-custom-scope .bio-cell-intro .mito.m3{width:18px;height:9px;top:60px;right:14px;animation-delay:1s}
@keyframes miloWiggle{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}
.lesson-custom-scope .bio-cell-intro .vacuole{position:absolute;top:22px;right:28px;width:18px;height:18px;border-radius:50%;background:rgba(255,255,255,.75);box-shadow:inset 0 0 6px rgba(5,150,105,.3)}
.lesson-custom-scope .bio-cell-intro .ribosome{position:absolute;width:5px;height:5px;border-radius:50%;background:#dc2626;box-shadow:0 0 4px rgba(220,38,38,.7);animation:float 3s ease-in-out infinite}
.lesson-custom-scope .bio-cell-intro .r1{top:35px;left:38px}
.lesson-custom-scope .bio-cell-intro .r2{top:80px;left:22px;animation-delay:.4s}
.lesson-custom-scope .bio-cell-intro .r3{bottom:30px;left:52px;animation-delay:.8s}
.lesson-custom-scope .bio-cell-intro .r4{top:70px;right:38px;animation-delay:1.2s}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
.lesson-custom-scope .bio-cell-intro .chapter-badge{display:inline-block;padding:.35rem 1rem;background:var(--em);color:#fff;border-radius:999px;font-size:.8rem;font-weight:600;letter-spacing:.05em;margin-bottom:.75rem;box-shadow:0 4px 12px rgba(5,150,105,.35)}
.lesson-custom-scope .bio-cell-intro .hero-title{font-family:"Amiri Quran","Traditional Arabic",serif;font-size:2.4rem;font-weight:700;color:var(--em-d);margin:.5rem 0;line-height:1.25;background:linear-gradient(90deg,var(--em-d),var(--gold),var(--em-d));background-size:300% auto;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:shimmer 6s linear infinite}
@keyframes shimmer{to{background-position:300% center}}
.lesson-custom-scope .bio-cell-intro .hero-sub{color:#475569;font-size:1.05rem;margin:.5rem 0 1rem}
.lesson-custom-scope .bio-cell-intro .hero-meta{display:flex;flex-wrap:wrap;justify-content:center;gap:.5rem;font-size:.85rem;color:#64748b}
.lesson-custom-scope .bio-cell-intro .hero-meta span{padding:.3rem .75rem;background:rgba(255,255,255,.75);border-radius:999px;border:1px solid rgba(5,150,105,.15)}
.lesson-custom-scope .bio-cell-intro .section{margin:2rem 0}
.lesson-custom-scope .bio-cell-intro .section-title{font-size:1.25rem;color:var(--em-d);margin:0 0 1rem;display:flex;align-items:center;gap:.5rem;font-weight:700}
.lesson-custom-scope .bio-cell-intro .objectives{background:linear-gradient(135deg,#f0fdf4 0%,#ecfdf5 100%);border-left:5px solid var(--em);border-radius:1rem;padding:1.5rem 1.25rem}
.lesson-custom-scope .bio-cell-intro .obj-list{padding:0;margin:0;display:flex;flex-direction:column;gap:.6rem;list-style:none;counter-reset:obj}
.lesson-custom-scope .bio-cell-intro .obj-list li{padding:.6rem .9rem .6rem 3rem;position:relative;font-size:.98rem;background:rgba(255,255,255,.65);border-radius:.5rem;transition:transform .2s,background .2s;counter-increment:obj}
.lesson-custom-scope .bio-cell-intro .obj-list li:hover{transform:translateX(-6px);background:rgba(255,255,255,.95)}
.lesson-custom-scope .bio-cell-intro .obj-list li::before{content:counter(obj);position:absolute;left:.6rem;top:.6rem;width:26px;height:26px;background:var(--em);color:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:.8rem;box-shadow:0 2px 6px rgba(5,150,105,.3)}
.lesson-custom-scope .bio-cell-intro .comparison-section{background:linear-gradient(135deg,#eff6ff 0%,#ecfdf5 100%);border-radius:1.25rem;padding:1.5rem 1.25rem;border:1px solid rgba(5,150,105,.15)}
.lesson-custom-scope .bio-cell-intro .cell-types{display:grid;grid-template-columns:1fr 1fr;gap:1rem}
.lesson-custom-scope .bio-cell-intro .cell-type{background:#fff;border-radius:1rem;padding:1.25rem 1rem;text-align:center;border:2px solid;transition:transform .25s,box-shadow .25s}
.lesson-custom-scope .bio-cell-intro .cell-type:hover{transform:translateY(-4px);box-shadow:0 10px 24px rgba(5,150,105,.15)}
.lesson-custom-scope .bio-cell-intro .cell-type.prok{border-color:rgba(220,38,38,.3)}
.lesson-custom-scope .bio-cell-intro .cell-type.euk{border-color:rgba(5,150,105,.35)}
.lesson-custom-scope .bio-cell-intro .type-visual{display:flex;justify-content:center;height:110px;align-items:center;margin-bottom:.85rem}
.lesson-custom-scope .bio-cell-intro .bacteria{position:relative;width:80px;height:120px;border-radius:40px;background:linear-gradient(180deg,#fecaca,#f87171 60%,#dc2626);box-shadow:inset 0 0 20px rgba(127,29,29,.4),0 6px 18px rgba(220,38,38,.35);animation:bacWiggle 4s ease-in-out infinite}
@keyframes bacWiggle{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}
.lesson-custom-scope .bio-cell-intro .bacteria .nucleoid{position:absolute;top:38px;left:50%;transform:translateX(-50%);width:36px;height:24px;border-radius:50%;background:repeating-linear-gradient(45deg,#7f1d1d 0 3px,#991b1b 3px 6px);opacity:.75}
.lesson-custom-scope .bio-cell-intro .bacteria .ribosome{position:absolute;width:4px;height:4px;border-radius:50%;background:#fef3c7;box-shadow:0 0 4px #fde68a}
.lesson-custom-scope .bio-cell-intro .bacteria .rp1{top:20px;left:22px}
.lesson-custom-scope .bio-cell-intro .bacteria .rp2{top:70px;right:20px}
.lesson-custom-scope .bio-cell-intro .bacteria .rp3{bottom:26px;left:26px}
.lesson-custom-scope .bio-cell-intro .bacteria .rp4{top:14px;right:24px}
.lesson-custom-scope .bio-cell-intro .bacteria .flagellum{position:absolute;bottom:-14px;left:50%;transform:translateX(-50%);width:60px;height:16px;border:2px solid #7f1d1d;border-top:none;border-radius:0 0 40px 40px;animation:flagWave 2s ease-in-out infinite}
@keyframes flagWave{0%,100%{transform:translateX(-50%) rotate(-4deg)}50%{transform:translateX(-50%) rotate(4deg)}}
.lesson-custom-scope .bio-cell-intro .euk-cell{position:relative;width:110px;height:110px;border-radius:50%;background:radial-gradient(circle at 30% 30%,#bbf7d0,#34d399 65%,#059669);border:3px solid rgba(4,120,87,.55);box-shadow:inset 0 0 24px rgba(4,120,87,.3),0 6px 18px rgba(5,150,105,.3)}
.lesson-custom-scope .bio-cell-intro .euk-nucleus{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:38px;height:38px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fbbf24,#b45309);box-shadow:0 0 16px rgba(212,175,55,.7)}
.lesson-custom-scope .bio-cell-intro .euk-mito{position:absolute;width:16px;height:8px;border-radius:5px;background:#0ea5e9;box-shadow:0 2px 5px rgba(3,105,161,.5)}
.lesson-custom-scope .bio-cell-intro .euk-mito.m-a{top:18px;left:20px}
.lesson-custom-scope .bio-cell-intro .euk-mito.m-b{bottom:22px;right:22px}
.lesson-custom-scope .bio-cell-intro .euk-er{position:absolute;top:24px;right:20px;width:20px;height:24px;border-radius:3px;border:2px solid rgba(255,255,255,.7);background:repeating-linear-gradient(0deg,rgba(255,255,255,.4) 0 3px,transparent 3px 6px)}
.lesson-custom-scope .bio-cell-intro .euk-golgi{position:absolute;bottom:20px;left:18px;width:22px;height:6px;border-radius:3px;background:linear-gradient(90deg,#8b5cf6,#6d28d9);box-shadow:0 3px 8px rgba(109,40,217,.4)}
.lesson-custom-scope .bio-cell-intro .cell-type h3{font-size:1.05rem;font-weight:700;color:var(--em-d);margin:0 0 .25rem}
.lesson-custom-scope .bio-cell-intro .cell-type.prok h3{color:#991b1b}
.lesson-custom-scope .bio-cell-intro .cell-type .latin{font-size:.8rem;color:#94a3b8;font-style:italic;margin:0 .5rem 1rem}
.lesson-custom-scope .bio-cell-intro .cell-type ul{text-align:right;font-size:.88rem;color:#475569;padding:0 1rem;margin:0;line-height:1.7}
.lesson-custom-scope .bio-cell-intro .cell-type ul li{margin-bottom:.35rem}
.lesson-custom-scope .bio-cell-intro .timeline-section{background:linear-gradient(135deg,#fffbeb 0%,#fef3c7 100%);border-radius:1.25rem;padding:1.5rem 1.25rem;border:1px solid rgba(212,175,55,.3)}
.lesson-custom-scope .bio-cell-intro .timeline{position:relative;padding-right:2rem}
.lesson-custom-scope .bio-cell-intro .timeline::before{content:'';position:absolute;top:0;bottom:0;right:.75rem;width:2px;background:linear-gradient(180deg,var(--gold),var(--em),transparent)}
.lesson-custom-scope .bio-cell-intro .tl-item{position:relative;padding-bottom:1.25rem;padding-right:1.75rem}
.lesson-custom-scope .bio-cell-intro .tl-item:last-child{padding-bottom:0}
.lesson-custom-scope .bio-cell-intro .tl-marker{position:absolute;top:.35rem;right:-.2rem;width:14px;height:14px;border-radius:50%;background:var(--gold);box-shadow:0 0 0 4px rgba(212,175,55,.25),0 0 12px rgba(212,175,55,.6)}
.lesson-custom-scope .bio-cell-intro .tl-year{display:inline-block;padding:.15rem .7rem;background:var(--em-d);color:#fff;font-size:.75rem;font-weight:700;font-family:"Courier New",monospace;border-radius:999px;margin-bottom:.35rem}
.lesson-custom-scope .bio-cell-intro .tl-content{background:rgba(255,255,255,.85);border-radius:.75rem;padding:.85rem 1rem;box-shadow:0 2px 8px rgba(15,23,42,.05)}
.lesson-custom-scope .bio-cell-intro .tl-content h4{font-size:1rem;font-weight:700;color:var(--em-d);margin:0 0 .15rem}
.lesson-custom-scope .bio-cell-intro .tl-content .latin{font-size:.78rem;color:#94a3b8;font-style:italic;margin:0 0 .4rem}
.lesson-custom-scope .bio-cell-intro .tl-content p{font-size:.9rem;color:#334155;margin:0;line-height:1.7}
.lesson-custom-scope .bio-cell-intro .quiz-section,.lesson-custom-scope .bio-cell-intro .write-section{background:#fff;border:1px solid rgba(5,150,105,.15);border-radius:1.25rem;padding:1.5rem 1.25rem;box-shadow:0 2px 12px rgba(0,0,0,.05)}
.lesson-custom-scope .bio-cell-intro .closing{text-align:center;margin-top:2.5rem;padding:1.75rem 1rem;background:linear-gradient(135deg,#059669 0%,#047857 100%);border-radius:1.25rem;color:#fef3c7;box-shadow:0 12px 30px rgba(5,150,105,.35)}
.lesson-custom-scope .bio-cell-intro .closing-icon{font-size:2.5rem;margin-bottom:.5rem}
.lesson-custom-scope .bio-cell-intro .closing-text{font-size:1.15rem;font-weight:600}
.lesson-custom-scope .bio-cell-intro .closing-sub{font-size:.9rem;opacity:.85;margin-top:.35rem}
@media(max-width:640px){.lesson-custom-scope .bio-cell-intro .hero-title{font-size:1.7rem}.lesson-custom-scope .bio-cell-intro .cell-types{grid-template-columns:1fr}.lesson-custom-scope .bio-cell-intro .cell-body{width:100px;height:100px}}`;

const payload = JSON.stringify({
  version: 1, blocks,
  layout: { html, css },
  i18n: { ar: { blocks, layout: { html, css } } }
});

(async () => {
  const id = 'lesson-g12-bio-1-1-01';
  const [r] = await db.query(
    `UPDATE school_lessons SET content_json = ?, content_json_published = ?,
       status = 'published', has_custom_layout = 1, exercise_block_count = 7,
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
