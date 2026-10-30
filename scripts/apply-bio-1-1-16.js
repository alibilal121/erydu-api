#!/usr/bin/env node
'use strict';

/**
 * apply-bio-1-1-16.js — lesson-g12-bio-1-1-16 — الانتشار — صفحة 26
 * Arabic only. Video shows the concept visually — not text.
 */

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const db = require('../config/database');

const LESSON_ID = 'lesson-g12-bio-1-1-16';

/* ------------------------------------------------------------------ */
/* LAYOUT HTML                                                         */
/* ------------------------------------------------------------------ */
const AR_LAYOUT_HTML = `
<div class="lesson-custom-scope">
  <div class="bio-diffusion">

    <header class="hero">
      <span class="badge">الفصل الأول · الخلية</span>
      <h1 class="title">الانتشار</h1>
      <p class="subtitle">حركة الأيونات والجزيئات من التركيز العالي إلى التركيز الواطئ</p>
      <div class="meta"><span>20 دقيقة</span><span>ص 26</span><span>تجربتان و28 نشاطًا</span></div>
    </header>

    <section class="objectives">
      <h2 class="eyebrow">بنهاية هذا الدرس ستكون قادرًا على أن</h2>
      <ul class="obj-list">
        <li>تعرّف الانتشار تعريفًا دقيقًا كما ورد في الكتاب</li>
        <li>تذكر المواد التي تنتشر عبر الأغشية الحيوية بحرية تامة</li>
        <li>تشرح تجربة كبريتات النحاس وبرمنغنات البوتاسيوم بالعين المجردة</li>
        <li>تستنتج العلاقة بين المسافة التي تقطعها الجزيئات وزمن الانتشار</li>
      </ul>
    </section>

    <div class="slot"><div data-block="p_intro"></div></div>

    <!-- ============ CINEMATIC VIDEO ============ -->
    <section class="bc" aria-label="فيديو تفاعلي: انتشار الصبغة في الماء">
      <div class="bc-top">
        <span class="bc-rec"></span>
        <b>فيديو تفاعلي: كيف ينتشر المذاب في الماء</b>
        <span class="bc-dur">40 ثانية</span>
      </div>
      <details class="bc-pause"><summary aria-label="إيقاف أو تشغيل الفيديو"></summary></details>

      <div class="bs" role="img" aria-label="رسم متحرك يشرح ظاهرة الانتشار">
        <div class="flask">
          <div class="water"></div>

          <!-- ===== SCENE 1: zones high/low + arrow (0–15%) ===== -->
          <div class="zone zone-high"><span>تركيز عالي</span></div>
          <div class="zone zone-low"><span>تركيز واطئ</span></div>
          <div class="flow-arrow"></div>

          <span class="cdot" style="left:19em;top:22em;--d:.0s"></span>
          <span class="cdot" style="left:21em;top:24em;--d:.1s"></span>
          <span class="cdot" style="left:23em;top:22em;--d:.2s"></span>
          <span class="cdot" style="left:20em;top:20em;--d:.3s"></span>
          <span class="cdot" style="left:22em;top:19em;--d:.4s"></span>
          <span class="cdot" style="left:24em;top:21em;--d:.5s"></span>
          <span class="cdot" style="left:25em;top:23em;--d:.6s"></span>
          <span class="cdot" style="left:26em;top:20em;--d:.7s"></span>

          <!-- ===== SCENE 2: membrane + molecules (15–42%) ===== -->
          <div class="membrane-bar"></div>
          <div class="mol-node mol-o2"><span class="lbl">O₂</span></div>
          <div class="mol-node mol-co2"><span class="lbl">CO₂</span></div>
          <div class="mol-node mol-hc"><span class="lbl">هيدروكاربونات</span></div>
          <div class="mol-node mol-al"><span class="lbl">كحولات</span></div>

          <!-- ===== SCENE 3: crystal + dye spreading (42–78%) ===== -->
          <div class="crystal"></div>

          <span class="dye" style="--dx:-13em;--dy:-9em;--d:0.0s"></span>
          <span class="dye" style="--dx:-6em; --dy:-15em;--d:0.2s"></span>
          <span class="dye" style="--dx:0;    --dy:-18em;--d:0.4s"></span>
          <span class="dye" style="--dx:6em;  --dy:-16em;--d:0.6s"></span>
          <span class="dye" style="--dx:13em; --dy:-8em; --d:0.8s"></span>
          <span class="dye" style="--dx:-10em;--dy:-4em; --d:0.3s"></span>
          <span class="dye" style="--dx:10em; --dy:-5em; --d:0.7s"></span>
          <span class="dye" style="--dx:-8em; --dy:-13em;--d:0.5s"></span>
          <span class="dye" style="--dx:8em;  --dy:-14em;--d:0.9s"></span>
          <span class="dye" style="--dx:-3em; --dy:-11em;--d:1.1s"></span>
          <span class="dye" style="--dx:3em;  --dy:-10em;--d:1.3s"></span>
          <span class="dye" style="--dx:0;    --dy:-6em; --d:1.5s"></span>

          <!-- ===== SCENE 4: distance markers + uniform label ===== -->
          <div class="dist-marker dist-short"><span class="box">مسافة قصيرة</span></div>
          <div class="dist-marker dist-long"><span class="box">مسافة طويلة</span></div>

          <div class="uniform-badge"><b>توزيع متساوٍ</b></div>
        </div>
      </div>

      <div class="bc-subs">
        <p class="c1">يعرف الانتشار بأنه حركة الأيونات والجزيئات خلال وسط معين من المناطق ذات التركيز العالي إلى المناطق ذات التركيز الواطئ.</p>
        <p class="c2">وكقاعدة فإن الغازات مثل الأوكسجين وثنائي اوكسيد الكاربون، والمواد القابلة للذوبان في الدهون مثل الهيدروكاربونات والكحولات هي المواد المذابة التي يمكنها الانتشار عبر الأغشية الحيوية (غشاء الخلية) بحرية تامة.</p>
        <p class="c3">ويمكن ملاحظة ظاهرة الانتشار بالعين المجردة من خلال وضع بلورات لكبريتات النحاس أو برمنغنات البوتاسيوم في اناء زجاجي يحوي ماء.</p>
        <p class="c4">فسوف نلاحظ انتشار المادة الملونة الناجمة من ذوبان البلورات اعلاه في الماء.</p>
        <p class="c5">حيث تنشر المادة الملونة عبر مسافات قصيرة بينما يقل انتشارها عبر المسافات الطويلة وهذا يعود الى ان المسافة التي تقطعها الجزيئات المنتشرة تتناسب طرديا مع زمن الانتشار.</p>
        <p class="c6">ومع مرور الوقت فإن المادة سوف تنتشر في كل أجزاء الماء في الاناء الزجاجي (شكل 1-17).</p>
      </div>

      <div class="bc-bar"><div class="bc-prog"><i></i></div></div>

      <div class="bc-chips">
        <span>التعريف</span>
        <span>قاعدة الغازات والدهون</span>
        <span>التجربة</span>
        <span>ذوبان البلورات</span>
        <span>المسافات وزمن الانتشار</span>
        <span>الانتشار الكامل</span>
      </div>

      <ol class="bc-script">
        <li>يعرف الانتشار بأنه حركة الأيونات والجزيئات خلال وسط معين من المناطق ذات التركيز العالي إلى المناطق ذات التركيز الواطئ.</li>
        <li>وكقاعدة فإن الغازات مثل الأوكسجين وثنائي اوكسيد الكاربون، والمواد القابلة للذوبان في الدهون مثل الهيدروكاربونات والكحولات هي المواد المذابة التي يمكنها الانتشار عبر الأغشية الحيوية (غشاء الخلية) بحرية تامة.</li>
        <li>ويمكن ملاحظة ظاهرة الانتشار بالعين المجردة من خلال وضع بلورات لكبريتات النحاس أو برمنغنات البوتاسيوم في اناء زجاجي يحوي ماء.</li>
        <li>فسوف نلاحظ انتشار المادة الملونة الناجمة من ذوبان البلورات اعلاه في الماء.</li>
        <li>حيث تنشر المادة الملونة عبر مسافات قصيرة بينما يقل انتشارها عبر المسافات الطويلة وهذا يعود الى ان المسافة التي تقطعها الجزيئات المنتشرة تتناسب طرديا مع زمن الانتشار.</li>
        <li>ومع مرور الوقت فإن المادة سوف تنتشر في كل أجزاء الماء في الاناء الزجاجي (شكل 1-17).</li>
      </ol>
    </section>

    <section class="section">
      <div class="section-head"><span class="num">01</span><h2 class="h2">المواد التي تنتشر عبر الأغشية الحيوية بحرية تامة</h2></div>
      <div class="tags"><span class="tag book">من الكتاب</span></div>
    </section>
    <div class="slot"><div data-block="c_rule"></div></div>

    <div class="lab">
      <p class="lab-head"><i></i>مختبر تفاعلي: المواد التي تنتشر بحرية تامة</p>
      <p class="lab-q">اضغط على كل مادة لترى إن كانت من المواد التي تنتشر عبر الأغشية الحيوية بحرية تامة حسب الكتاب.</p>
      <div class="mat-grid">
        <details class="mat yes"><summary>الأوكسجين</summary><div class="note">غاز يمكنه الانتشار عبر الأغشية الحيوية بحرية تامة.</div></details>
        <details class="mat yes"><summary>ثنائي اوكسيد الكاربون</summary><div class="note">غاز يمكنه الانتشار عبر الأغشية الحيوية بحرية تامة.</div></details>
        <details class="mat yes"><summary>الهيدروكاربونات</summary><div class="note">مادة قابلة للذوبان في الدهون، تنتشر عبر الأغشية الحيوية بحرية تامة.</div></details>
        <details class="mat yes"><summary>الكحولات</summary><div class="note">مادة قابلة للذوبان في الدهون، تنتشر عبر الأغشية الحيوية بحرية تامة.</div></details>
        <details class="mat no"><summary>البروتينات</summary><div class="note">لم يذكرها الكتاب ضمن المواد التي تنتشر عبر الأغشية الحيوية بحرية تامة.</div></details>
        <details class="mat no"><summary>الأحماض النووية</summary><div class="note">لم يذكرها الكتاب ضمن المواد التي تنتشر عبر الأغشية الحيوية بحرية تامة.</div></details>
      </div>
      <p class="lab-hint">الدائرة الخضراء تعني أن الكتاب ذكرها ضمن المواد التي تنتشر بحرية تامة، والحمراء تعني أنه لم يذكرها.</p>
    </div>

    <section class="section">
      <div class="section-head"><span class="num">02</span><h2 class="h2">ملاحظة ظاهرة الانتشار بالعين المجردة</h2></div>
      <div class="tags"><span class="tag book">من الكتاب</span></div>
    </section>
    <div class="slot"><div data-block="p_exp"></div></div>

    <div class="lab">
      <p class="lab-head"><i></i>توقّع ثم اكتشف: أين تنتشر المادة الملونة أولاً؟</p>
      <p class="lab-q">عند وضع بلورات كبريتات النحاس أو برمنغنات البوتاسيوم في اناء زجاجي يحوي ماء، أين تنتشر المادة الملونة الناجمة من ذوبان البلورات أولاً؟ اختر توقعك:</p>
      <details class="opt no"><summary>1) عبر المسافات الطويلة أولاً</summary><div class="bd">ليس هذا ما يحدث. الكتاب يذكر أن انتشار المادة الملونة يقل عبر المسافات الطويلة.</div></details>
      <details class="opt yes"><summary>2) عبر المسافات القصيرة أولاً</summary><div class="bd">إجابة صحيحة! تنشر المادة الملونة عبر مسافات قصيرة بينما يقل انتشارها عبر المسافات الطويلة.</div></details>
      <details class="opt no"><summary>3) تبقى المادة الملونة في مكانها دون انتشار</summary><div class="bd">ليس صحيحًا. مع مرور الوقت تنتشر المادة في كل أجزاء الماء في الاناء الزجاجي.</div></details>
    </div>

    <div class="lab">
      <p class="lab-head"><i></i>مراحل ملاحظة ظاهرة الانتشار بالعين المجردة</p>
      <details class="stg" open><summary>1) وضع البلورات في الإناء الزجاجي</summary><div class="note">وضع بلورات لكبريتات النحاس أو برمنغنات البوتاسيوم في اناء زجاجي يحوي ماء.</div></details>
      <details class="stg"><summary>2) ذوبان البلورات وظهور المادة الملونة</summary><div class="note">ذوبان البلورات وظهور المادة الملونة الناجمة من ذوبانها في الماء.</div></details>
      <details class="stg"><summary>3) الانتشار عبر المسافات القصيرة</summary><div class="note">تنشر المادة الملونة عبر مسافات قصيرة بينما يقل انتشارها عبر المسافات الطويلة.</div></details>
      <details class="stg"><summary>4) تناسب المسافة مع زمن الانتشار</summary><div class="note">المسافة التي تقطعها الجزيئات المنتشرة تتناسب طرديا مع زمن الانتشار.</div></details>
      <details class="stg"><summary>5) الانتشار في كل أجزاء الماء</summary><div class="note">ومع مرور الوقت فإن المادة سوف تنتشر في كل أجزاء الماء في الاناء الزجاجي.</div></details>
      <p class="lab-hint">افتح كل مرحلة بالترتيب لترى تسلسل التجربة كما ورد في الكتاب.</p>
    </div>

    <section class="section">
      <div class="section-head"><span class="num">03</span><h2 class="h2">الخلاصة</h2></div>
    </section>
    <div class="slot"><div data-block="p_sum"></div></div>
    <div class="slot"><div data-block="g_flash"></div></div>

    <section class="practice">
      <b>اختبر نفسك</b>
      <span>الأسئلة تأتي هنا في النهاية، بعد أن شاهدت وجرّبت</span>
    </section>

    <div class="slot"><div data-block="quiz1"></div></div>
    <div class="slot"><div data-block="quiz2"></div></div>
    <div class="slot"><div data-block="quiz3"></div></div>
    <div class="slot"><div data-block="quiz4"></div></div>
    <div class="slot"><div data-block="quiz5"></div></div>
    <div class="slot"><div data-block="quiz6"></div></div>
    <div class="slot"><div data-block="tf1"></div></div>
    <div class="slot"><div data-block="tf2"></div></div>
    <div class="slot"><div data-block="tf3"></div></div>
    <div class="slot"><div data-block="tf4"></div></div>
    <div class="slot"><div data-block="m1"></div></div>
    <div class="slot"><div data-block="m2"></div></div>
    <div class="slot"><div data-block="m3"></div></div>
    <div class="slot"><div data-block="g_fill"></div></div>
    <div class="slot"><div data-block="g_cat"></div></div>
    <div class="slot"><div data-block="g_sort"></div></div>
    <div class="slot"><div data-block="g_drag"></div></div>
    <div class="slot"><div data-block="g_type"></div></div>
    <div class="slot"><div data-block="g_balloon"></div></div>
    <div class="slot"><div data-block="g_speed"></div></div>
    <div class="slot"><div data-block="g_write"></div></div>

    <footer class="closing">
      <b>أحسنت! أنهيت درس الانتشار</b>
      <span>الدرس التالي: النفاذية والتناضح — صفحات 27–28</span>
    </footer>
  </div>
</div>
`.trim();

/* ------------------------------------------------------------------ */
/* LAYOUT CSS                                                          */
/* ------------------------------------------------------------------ */
const AR_LAYOUT_CSS = `
.lesson-custom-scope .bio-diffusion {
  --ink:#0f172a;--ink-2:#1e293b;--muted:#64748b;
  --paper:#F4FAF7;--card:#FFFFFF;--line:#D7E9E1;
  --teal:#0F766E;--teald:#0B5A54;--amber:#F59E0B;--amberd:#B45309;
  max-width:44rem;margin:0 auto;padding:0 1rem 3rem;
  font-family:inherit;font-size:1.04rem;color:var(--ink);line-height:2;
  letter-spacing:0;background:var(--paper);direction:rtl;text-align:right;
}
.lesson-custom-scope .bio-diffusion * { letter-spacing:0; }

/* Hero */
.lesson-custom-scope .bio-diffusion .hero {
  position:relative;overflow:hidden;text-align:center;color:#fff;
  padding:2.2rem 1.2rem 1.7rem;border-radius:1.7rem;margin:1rem 0 1.4rem;
  background:
    radial-gradient(circle at 12% 10%,rgba(212,175,55,.35),transparent 38%),
    radial-gradient(circle at 92% 92%,rgba(14,165,233,.4),transparent 42%),
    linear-gradient(140deg,#062e2a 0%,#0F766E 58%,#059669 100%);
  box-shadow:0 18px 40px -18px rgba(6,46,42,.7);
}
.lesson-custom-scope .bio-diffusion .badge {
  display:inline-block;font-size:.82rem;padding:.25rem 1rem;border-radius:999px;
  margin-bottom:.7rem;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.35);
}
.lesson-custom-scope .bio-diffusion .title { font-size:2.35rem;font-weight:800;line-height:1.5;margin:0 0 .2rem; }
.lesson-custom-scope .bio-diffusion .subtitle { font-size:1rem;opacity:.95;max-width:30rem;margin:0 auto .6rem;line-height:1.9; }
.lesson-custom-scope .bio-diffusion .meta { display:flex;gap:1.1rem;justify-content:center;font-size:.86rem;flex-wrap:wrap;margin-top:.4rem; }

/* Objectives */
.lesson-custom-scope .bio-diffusion .objectives { background:var(--card);border:1px solid var(--line);border-radius:1.1rem;padding:1.1rem 1.3rem;margin:1.2rem 0; }
.lesson-custom-scope .bio-diffusion .eyebrow { font-size:.9rem;color:var(--muted);margin:0 0 .5rem;font-weight:700; }
.lesson-custom-scope .bio-diffusion .obj-list { list-style:none;padding:0;margin:0;font-size:1rem; }
.lesson-custom-scope .bio-diffusion .obj-list li { position:relative;padding:.1rem 1.7rem .1rem 0; }
.lesson-custom-scope .bio-diffusion .obj-list li::before {
  content:"";position:absolute;right:0;top:.75rem;width:.7rem;height:.7rem;border-radius:50%;
  background:radial-gradient(circle at 35% 30%,#ffe3a8,#f59e0b);
}

/* Slots */
.lesson-custom-scope .bio-diffusion .slot { margin:1rem 0; }
.lesson-custom-scope .bio-diffusion .slot p { margin:0 0 .7rem;font-size:1.04rem;line-height:2.05;color:var(--ink);white-space:pre-wrap; }

/* Sections */
.lesson-custom-scope .bio-diffusion .section { margin:2.4rem 0 .8rem; }
.lesson-custom-scope .bio-diffusion .section-head { display:flex;align-items:center;gap:.75rem;margin-bottom:.45rem; }
.lesson-custom-scope .bio-diffusion .num {
  flex:none;width:2.5rem;height:2.5rem;border-radius:.85rem;display:flex;align-items:center;
  justify-content:center;color:#fff;font-weight:800;font-size:.95rem;
  background:linear-gradient(135deg,#F59E0B,#0F766E);
}
.lesson-custom-scope .bio-diffusion .h2 { font-size:1.4rem;font-weight:800;margin:0;line-height:1.6; }
.lesson-custom-scope .bio-diffusion .tags { display:flex;gap:.4rem;flex-wrap:wrap;margin:0 0 .6rem; }
.lesson-custom-scope .bio-diffusion .tag { font-size:.78rem;font-weight:700;padding:.1rem .75rem;border-radius:999px; }
.lesson-custom-scope .bio-diffusion .tag.book { background:rgba(15,118,110,.12);color:var(--teald); }

/* ================================================
   CINEMATIC VIDEO
   ================================================ */
.lesson-custom-scope .bio-diffusion .bc {
  display:grid;grid-template-columns:minmax(0,1fr);direction:ltr;position:relative;
  background:#04191a;border-radius:1.5rem;padding:.7rem .7rem .9rem;margin:1.2rem 0 2rem;
  box-shadow:0 18px 40px -20px rgba(4,25,26,.9);color:#fff;
}
.lesson-custom-scope .bio-diffusion .bc > * { grid-column:1; }
.lesson-custom-scope .bio-diffusion .bc-top {
  grid-row:1;direction:rtl;display:flex;align-items:center;gap:.5rem;
  font-size:.9rem;padding:.2rem .4rem .6rem;color:#cfeee6;
}
.lesson-custom-scope .bio-diffusion .bc-top b { color:#fff; }
.lesson-custom-scope .bio-diffusion .bc-rec {
  width:.55rem;height:.55rem;border-radius:50%;background:#ff6b6b;
  animation:ph-blink 1.4s infinite;
}
.lesson-custom-scope .bio-diffusion .bc-dur { margin-inline-start:auto;font-size:.8rem;opacity:.85; }
@keyframes ph-blink { 0%,100%{opacity:1} 50%{opacity:.25} }

/* Stage */
.lesson-custom-scope .bio-diffusion .bs {
  grid-row:2;justify-self:center;position:relative;
  width:60em;height:34em;margin:0 auto;
  font-size:min(calc((100vw - 4.2rem)/60),.66rem);
  color:#fff;direction:ltr;border-radius:1.2em;overflow:hidden;
  background:
    radial-gradient(circle at 50% 45%,#0e3a36 0,#082421 55%,#041515 100%);
  line-height:1.3;
  box-shadow:inset 0 0 6em rgba(0,0,0,.7);
}
.lesson-custom-scope .bio-diffusion .bs > * { position:absolute; }

/* ---- Beaker (persistent) ---- */
.lesson-custom-scope .bio-diffusion .flask {
  left:14em;top:3em;width:32em;height:28em;
  border:.32em solid rgba(207,238,230,.75);border-top:none;
  border-radius:0 0 2em 2em;background:rgba(255,255,255,.02);
  overflow:hidden;z-index:2;
}
.lesson-custom-scope .bio-diffusion .flask::before {
  content:"";position:absolute;left:-.4em;right:-.4em;top:-.3em;
  height:.4em;background:rgba(207,238,230,.75);border-radius:.2em;
}
.lesson-custom-scope .bio-diffusion .water {
  position:absolute;left:0;right:0;bottom:0;height:88%;
  background:linear-gradient(180deg,rgba(14,165,233,.25),rgba(2,132,199,.65));
}
.lesson-custom-scope .bio-diffusion .water::before {
  content:"";position:absolute;left:0;right:0;top:0;height:.3em;
  background:rgba(224,242,254,.65);
  animation:wobble 4s ease-in-out infinite alternate;
}
@keyframes wobble { from{transform:translateY(0)} to{transform:translateY(-.25em)} }

/* ---- Scene 1: zones + arrow ---- */
.lesson-custom-scope .bio-diffusion .zone {
  top:7.5em;height:20em;
  border:.22em dashed;border-radius:.9em;
  opacity:0;z-index:5;
  animation:zone-anim 40s ease infinite;
}
.lesson-custom-scope .bio-diffusion .zone-high { left:16em;width:11em;border-color:#f59e0b; }
.lesson-custom-scope .bio-diffusion .zone-low  { left:32em;width:11em;border-color:#38bdf8; }
.lesson-custom-scope .bio-diffusion .zone > span {
  position:absolute;top:-1.7em;left:50%;transform:translateX(-50%);
  font-size:.78em;padding:.25em .9em;border-radius:.5em;white-space:nowrap;
  background:rgba(0,0,0,.8);direction:rtl;border:.1em solid;
}
.lesson-custom-scope .bio-diffusion .zone-high > span { color:#fbbf24;border-color:#f59e0b; }
.lesson-custom-scope .bio-diffusion .zone-low  > span { color:#7dd3fc;border-color:#38bdf8; }

@keyframes zone-anim {
  0%,3%    { opacity:0; transform:translateY(-1em); }
  6%,12%   { opacity:1; transform:translateY(0); }
  15%,100% { opacity:0; transform:translateY(0); }
}

/* Arrow high → low */
.lesson-custom-scope .bio-diffusion .flow-arrow {
  left:27em;top:17em;width:5em;height:.5em;border-radius:.25em;
  background:linear-gradient(90deg,#f59e0b,#38bdf8);
  opacity:0;z-index:6;
  animation:arrow-anim 40s ease infinite;
}
.lesson-custom-scope .bio-diffusion .flow-arrow::after {
  content:"";position:absolute;right:-.1em;top:-.6em;
  border:.85em solid transparent;border-right:none;border-left:1.1em solid #38bdf8;
}
@keyframes arrow-anim {
  0%,4%    { opacity:0; transform:scaleX(0); transform-origin:left; }
  7%,12%   { opacity:1; transform:scaleX(1); }
  15%,100% { opacity:0; transform:scaleX(1); }
}

/* Concentration dots (dense on left) */
.lesson-custom-scope .bio-diffusion .cdot {
  position:absolute;width:.9em;height:.9em;border-radius:50%;
  background:radial-gradient(circle at 35% 30%,#fde68a,#f59e0b 60%,#b45309);
  box-shadow:0 0 .5em rgba(245,158,11,.9);
  z-index:3;opacity:0;
  animation:cdot-anim 40s ease infinite;
  animation-delay:var(--d,0s);
}
@keyframes cdot-anim {
  0%,2%    { opacity:0; }
  5%,12%   { opacity:1; }
  15%,100% { opacity:0; }
}

/* ---- Scene 2: membrane + molecules ---- */
.lesson-custom-scope .bio-diffusion .membrane-bar {
  left:14em;right:14em;top:16em;height:1em;
  background:
    repeating-linear-gradient(90deg,#a7f3d0 0 .55em,transparent .55em 1.1em);
  border-top:.15em solid #6ee7b7;
  border-bottom:.15em solid #6ee7b7;
  opacity:0;z-index:4;
  animation:memb-anim 40s ease infinite;
}
@keyframes memb-anim {
  0%,17%    { opacity:0; transform:translateY(-3em); }
  20%,42%   { opacity:1; transform:translateY(0); }
  45%,100%  { opacity:0; }
}

.lesson-custom-scope .bio-diffusion .mol-node {
  z-index:5;direction:rtl;opacity:0;
}
.lesson-custom-scope .bio-diffusion .mol-node .lbl {
  display:inline-block;padding:.2em .85em;border-radius:1em;
  font-size:1em;font-weight:700;
  background:linear-gradient(135deg,#0F766E,#047857);
  border:.1em solid rgba(255,255,255,.6);
  color:#fff;white-space:nowrap;
  box-shadow:0 0 .5em rgba(15,118,110,.7);
}
.lesson-custom-scope .bio-diffusion .mol-o2  { left:19em;top:9em;  animation:mol1 40s ease infinite; }
.lesson-custom-scope .bio-diffusion .mol-co2 { left:27em;top:23em; animation:mol2 40s ease infinite; }
.lesson-custom-scope .bio-diffusion .mol-hc  { left:38em;top:9em;  animation:mol3 40s ease infinite; }
.lesson-custom-scope .bio-diffusion .mol-al  { left:43em;top:23em; animation:mol4 40s ease infinite; }
@keyframes mol1 {
  0%,18%    { opacity:0; transform:translate(0,0); }
  20%,24%   { opacity:1; transform:translate(0,0); }
  32%,35%   { opacity:1; transform:translate(0,5em); }
  38%,42%   { opacity:1; transform:translate(0,9em); }
  45%,100%  { opacity:0; transform:translate(0,9em); }
}
@keyframes mol2 {
  0%,20%    { opacity:0; transform:translate(0,0); }
  22%,26%   { opacity:1; transform:translate(0,0); }
  34%,37%   { opacity:1; transform:translate(0,-5em); }
  40%,44%   { opacity:1; transform:translate(0,-9em); }
  47%,100%  { opacity:0; transform:translate(0,-9em); }
}
@keyframes mol3 {
  0%,22%    { opacity:0; transform:translate(0,0); }
  24%,28%   { opacity:1; transform:translate(0,0); }
  36%,39%   { opacity:1; transform:translate(0,5em); }
  42%,46%   { opacity:1; transform:translate(0,9em); }
  49%,100%  { opacity:0; transform:translate(0,9em); }
}
@keyframes mol4 {
  0%,24%    { opacity:0; transform:translate(0,0); }
  26%,30%   { opacity:1; transform:translate(0,0); }
  38%,41%   { opacity:1; transform:translate(0,-5em); }
  44%,48%   { opacity:1; transform:translate(0,-9em); }
  51%,100%  { opacity:0; transform:translate(0,-9em); }
}

/* ---- Scene 3: crystal + dye ---- */
.lesson-custom-scope .bio-diffusion .crystal {
  left:29em;bottom:3.5em;width:2.4em;height:2em;
  background:linear-gradient(135deg,#c4b5fd,#6d28d9);
  border:.15em solid #4c1d95;
  clip-path:polygon(50% 0,100% 40%,100% 100%,0 100%,0 40%);
  opacity:0;z-index:3;
  box-shadow:0 0 .8em rgba(139,92,246,.9);
  animation:crystal-anim 40s ease infinite;
}
@keyframes crystal-anim {
  0%,42%    { opacity:0; transform:scale(.4); }
  45%,58%   { opacity:1; transform:scale(1); }
  62%,72%   { opacity:1; transform:scale(.6); }
  76%,100%  { opacity:0; transform:scale(.1); }
}

.lesson-custom-scope .bio-diffusion .dye {
  left:30em;bottom:4em;width:.9em;height:.9em;border-radius:50%;
  background:radial-gradient(circle at 35% 30%,#e9d5ff,#a855f7 60%,#6b21a8);
  box-shadow:0 0 .7em rgba(168,85,247,.9);
  z-index:2;opacity:0;
  animation:dye-anim 40s ease infinite;
  animation-delay:var(--d,0s);
  will-change:transform,opacity;
}
@keyframes dye-anim {
  0%,42%    { opacity:0; transform:translate(-50%,0) scale(.35); }
  45%       { opacity:1; transform:translate(-50%,0) scale(1); }
  55%       { opacity:1; transform:translate(calc(-50% + var(--dx) * .2), calc(var(--dy) * .2)) scale(.95); }
  65%       { opacity:1; transform:translate(calc(-50% + var(--dx) * .55), calc(var(--dy) * .55)) scale(.9); }
  75%       { opacity:1; transform:translate(calc(-50% + var(--dx) * .8), calc(var(--dy) * .8)) scale(.88); }
  85%,100%  { opacity:1; transform:translate(calc(-50% + var(--dx)), var(--dy)) scale(.85); }
}

/* ---- Scene 4: distance markers + uniform badge ---- */
.lesson-custom-scope .bio-diffusion .dist-marker {
  z-index:6;opacity:0;direction:rtl;
  animation:dist-anim 40s ease infinite;
}
.lesson-custom-scope .bio-diffusion .dist-marker .box {
  display:inline-block;padding:.25em .9em;border-radius:.5em;
  font-size:.8em;font-weight:700;
  background:rgba(0,0,0,.78);border:.12em dashed;
}
.lesson-custom-scope .bio-diffusion .dist-short { left:20em;top:27em; }
.lesson-custom-scope .bio-diffusion .dist-short .box { color:#a7f3d0;border-color:#10b981; }
.lesson-custom-scope .bio-diffusion .dist-long  { left:36em;top:27em; }
.lesson-custom-scope .bio-diffusion .dist-long .box { color:#fca5a5;border-color:#ef4444; }
@keyframes dist-anim {
  0%,58%    { opacity:0; transform:translateY(.6em); }
  62%,70%   { opacity:1; transform:translateY(0); }
  74%,100%  { opacity:0; transform:translateY(0); }
}

.lesson-custom-scope .bio-diffusion .uniform-badge {
  left:50%;top:1.6em;transform:translateX(-50%);
  padding:.5em 1.4em;border-radius:1em;
  background:linear-gradient(135deg,#059669,#047857);
  border:.14em solid #a7f3d0;color:#fff;font-size:.9em;direction:rtl;
  z-index:8;opacity:0;
  box-shadow:0 0 1.2em rgba(16,185,129,.75);
  animation:uniform-anim 40s ease infinite;
}
.lesson-custom-scope .bio-diffusion .uniform-badge b { font-weight:800;font-size:1.2em; }
@keyframes uniform-anim {
  0%,78%    { opacity:0; transform:translateX(-50%) scale(.6); }
  82%,97%   { opacity:1; transform:translateX(-50%) scale(1); }
  100%      { opacity:0; transform:translateX(-50%) scale(1); }
}

/* ---- Subtitles + bar + chips + script ---- */
.lesson-custom-scope .bio-diffusion .bc-subs {
  grid-row:3;display:grid;min-height:5.4rem;padding:.8rem .8rem .2rem;
  text-align:center;direction:rtl;
}
.lesson-custom-scope .bio-diffusion .bc-subs p {
  grid-area:1/1;margin:0;font-size:1.05rem;line-height:1.95;color:#fff;opacity:0;
}
.lesson-custom-scope .bio-diffusion .bc-subs .c1 { animation:bio-cap1 40s ease infinite; }
.lesson-custom-scope .bio-diffusion .bc-subs .c2 { animation:bio-cap2 40s ease infinite; }
.lesson-custom-scope .bio-diffusion .bc-subs .c3 { animation:bio-cap3 40s ease infinite; }
.lesson-custom-scope .bio-diffusion .bc-subs .c4 { animation:bio-cap4 40s ease infinite; }
.lesson-custom-scope .bio-diffusion .bc-subs .c5 { animation:bio-cap5 40s ease infinite; }
.lesson-custom-scope .bio-diffusion .bc-subs .c6 { animation:bio-cap6 40s ease infinite; }
@keyframes bio-cap1 { 0%,2%{opacity:0;transform:translateY(.5rem)} 4%,13%{opacity:1;transform:none} 15%,100%{opacity:0;transform:translateY(.5rem)} }
@keyframes bio-cap2 { 0%,15%{opacity:0;transform:translateY(.5rem)} 17%,31%{opacity:1;transform:none} 33%,100%{opacity:0;transform:translateY(.5rem)} }
@keyframes bio-cap3 { 0%,33%{opacity:0;transform:translateY(.5rem)} 35%,47%{opacity:1;transform:none} 49%,100%{opacity:0;transform:translateY(.5rem)} }
@keyframes bio-cap4 { 0%,49%{opacity:0;transform:translateY(.5rem)} 51%,63%{opacity:1;transform:none} 65%,100%{opacity:0;transform:translateY(.5rem)} }
@keyframes bio-cap5 { 0%,65%{opacity:0;transform:translateY(.5rem)} 67%,80%{opacity:1;transform:none} 82%,100%{opacity:0;transform:translateY(.5rem)} }
@keyframes bio-cap6 { 0%,82%{opacity:0;transform:translateY(.5rem)} 84%,97%{opacity:1;transform:none} 100%{opacity:0;transform:translateY(.5rem)} }

.lesson-custom-scope .bio-diffusion .bc-bar {
  grid-row:4;display:flex;align-items:center;gap:.7rem;
  padding:.5rem .4rem 0 .4rem;direction:ltr;
}
.lesson-custom-scope .bio-diffusion .bc-pause {
  grid-row:4;align-self:end;justify-self:start;margin:0 0 -.15rem .4rem;z-index:3;
}
.lesson-custom-scope .bio-diffusion .bc-pause summary {
  list-style:none;display:flex;align-items:center;justify-content:center;
  width:2.7rem;height:2.7rem;border-radius:50%;
  background:linear-gradient(135deg,#fbbf24,#e8870f);cursor:pointer;
  box-shadow:0 6px 16px -6px rgba(232,135,15,.9);
}
.lesson-custom-scope .bio-diffusion .bc-pause summary::-webkit-details-marker { display:none; }
.lesson-custom-scope .bio-diffusion .bc-pause summary::before {
  content:"";display:block;width:.3rem;height:.95rem;border-radius:.12rem;
  background:#3b2100;box-shadow:.55rem 0 0 #3b2100;transform:translateX(-.27rem);
}
.lesson-custom-scope .bio-diffusion .bc-pause[open] summary::before {
  width:0;height:0;border-style:solid;
  border-width:.55rem 0 .55rem .95rem;
  border-color:transparent transparent transparent #3b2100;
  background:none;box-shadow:none;border-radius:0;transform:translateX(.12rem);
}
.lesson-custom-scope .bio-diffusion .bc-pause summary:focus-visible { outline:3px solid #fff;outline-offset:2px; }
.lesson-custom-scope .bio-diffusion .bc-prog {
  flex:1;height:.4rem;border-radius:999px;background:rgba(255,255,255,.2);
  overflow:hidden;margin-left:3.6rem;direction:rtl;
}
.lesson-custom-scope .bio-diffusion .bc-prog i {
  display:block;height:100%;transform-origin:100% 50%;
  background:linear-gradient(270deg,#fbbf24,#0ea5e9);
  animation:bio-prog 40s linear infinite;
}
@keyframes bio-prog { 0%{transform:scaleX(0)} 100%{transform:scaleX(1)} }

.lesson-custom-scope .bio-diffusion .bc-chips {
  grid-row:5;display:flex;gap:.3rem;padding:.65rem .2rem 0;
  flex-wrap:wrap;justify-content:center;direction:rtl;
}
.lesson-custom-scope .bio-diffusion .bc-chips span {
  font-size:.8rem;padding:.15rem .7rem;border-radius:999px;
  background:rgba(255,255,255,.14);color:rgba(255,255,255,.78);
}
.lesson-custom-scope .bio-diffusion .bc-script {
  grid-row:6;display:none;margin:.6rem 0 0;padding-right:1.3rem;
  font-size:.95rem;color:#dff5ef;direction:rtl;
}

/* Pause freezes EVERYTHING */
.lesson-custom-scope .bio-diffusion .bc:has(.bc-pause[open]) .bs *,
.lesson-custom-scope .bio-diffusion .bc:has(.bc-pause[open]) .bc-subs *,
.lesson-custom-scope .bio-diffusion .bc:has(.bc-pause[open]) .bc-bar *,
.lesson-custom-scope .bio-diffusion .bc:has(.bc-pause[open]) .bc-chips *,
.lesson-custom-scope .bio-diffusion .bc:has(.bc-pause[open]) .bc-rec {
  animation-play-state:paused;
}

/* ============ Labs ============ */
.lesson-custom-scope .bio-diffusion .lab {
  display:flex;flex-direction:column;gap:.55rem;background:var(--card);
  border:1px solid var(--line);border-radius:1.3rem;padding:.9rem;margin:1.2rem 0;
  box-shadow:0 10px 24px -18px rgba(10,51,47,.5);
}
.lesson-custom-scope .bio-diffusion .lab-head { display:flex;align-items:center;gap:.55rem;font-weight:800;font-size:1.05rem;margin:0; }
.lesson-custom-scope .bio-diffusion .lab-head i {
  flex:none;width:1.1rem;height:1.1rem;border-radius:50%;
  background:radial-gradient(circle at 35% 30%,#ffe3a8,#f59e0b 60%,#b45309);
}
.lesson-custom-scope .bio-diffusion .lab-hint { font-size:.85rem;color:var(--muted);margin:.2rem 0 0;line-height:1.8; }
.lesson-custom-scope .bio-diffusion .lab-q { font-weight:700;margin:.1rem 0 .1rem;font-size:1.02rem;line-height:1.9; }

.lesson-custom-scope .bio-diffusion .mat-grid { display:grid;grid-template-columns:repeat(auto-fill,minmax(12rem,1fr));gap:.5rem; }
.lesson-custom-scope .bio-diffusion .mat { background:var(--card);border:1.5px solid var(--line);border-radius:.95rem;overflow:hidden;transition:border-color .2s; }
.lesson-custom-scope .bio-diffusion .mat summary { cursor:pointer;padding:.55rem 1rem;font-weight:700;list-style:none;min-height:2.4rem;display:flex;align-items:center;gap:.55rem; }
.lesson-custom-scope .bio-diffusion .mat summary::-webkit-details-marker { display:none; }
.lesson-custom-scope .bio-diffusion .mat summary::before {
  content:"";flex:none;width:.8rem;height:.8rem;border-radius:50%;background:rgba(148,163,184,.5);
}
.lesson-custom-scope .bio-diffusion .mat.yes summary::before { background:radial-gradient(circle at 35% 30%,#a7f3d0,#10b981); }
.lesson-custom-scope .bio-diffusion .mat.no summary::before  { background:radial-gradient(circle at 35% 30%,#fecaca,#ef4444); }
.lesson-custom-scope .bio-diffusion .mat[open] summary { background:rgba(15,118,110,.08); }
.lesson-custom-scope .bio-diffusion .mat .note { padding:.4rem 1rem .75rem;font-size:.92rem;line-height:1.9;animation:ph-pop .3s ease; }
.lesson-custom-scope .bio-diffusion .mat.yes[open] { border-color:rgba(16,185,129,.55); }
.lesson-custom-scope .bio-diffusion .mat.no[open]  { border-color:rgba(239,68,68,.45); }
@keyframes ph-pop { from{opacity:0;transform:translateY(.4rem)} to{opacity:1;transform:none} }

.lesson-custom-scope .bio-diffusion .opt { background:var(--card);border:1.5px solid var(--line);border-radius:.95rem;overflow:hidden; }
.lesson-custom-scope .bio-diffusion .opt summary { cursor:pointer;padding:.55rem 1rem;font-weight:700;list-style:none;min-height:2.4rem;display:flex;align-items:center; }
.lesson-custom-scope .bio-diffusion .opt summary::-webkit-details-marker { display:none; }
.lesson-custom-scope .bio-diffusion .opt[open] summary { background:rgba(15,118,110,.08); }
.lesson-custom-scope .bio-diffusion .opt.yes[open] { border-color:rgba(16,185,129,.6); }
.lesson-custom-scope .bio-diffusion .opt.yes[open] summary { background:rgba(16,185,129,.14); }
.lesson-custom-scope .bio-diffusion .opt.no[open]  { border-color:rgba(239,68,68,.45); }
.lesson-custom-scope .bio-diffusion .opt.no[open] summary { background:rgba(239,68,68,.08); }
.lesson-custom-scope .bio-diffusion .opt .bd { padding:.4rem 1rem .75rem;font-size:.92rem;line-height:1.9;animation:ph-pop .3s ease; }

.lesson-custom-scope .bio-diffusion .stg { background:var(--card);border:1.5px solid var(--line);border-radius:.95rem;overflow:hidden; }
.lesson-custom-scope .bio-diffusion .stg summary { cursor:pointer;padding:.55rem 1rem;font-weight:700;list-style:none;min-height:2.4rem;display:flex;align-items:center;gap:.5rem; }
.lesson-custom-scope .bio-diffusion .stg summary::-webkit-details-marker { display:none; }
.lesson-custom-scope .bio-diffusion .stg summary::after {
  content:"";margin-right:auto;width:.55rem;height:.55rem;
  border:solid var(--teal);border-width:0 0 2.5px 2.5px;
  transform:rotate(-45deg);transition:transform .25s;
}
.lesson-custom-scope .bio-diffusion .stg[open] summary { background:linear-gradient(135deg,#0F766E,#0B5A54);color:#fff; }
.lesson-custom-scope .bio-diffusion .stg[open] summary::after { border-color:#fff;transform:rotate(135deg); }
.lesson-custom-scope .bio-diffusion .stg .note { padding:.6rem 1rem .75rem;font-size:.95rem;line-height:2;animation:ph-pop .3s ease; }

/* Practice / closing */
.lesson-custom-scope .bio-diffusion .practice {
  text-align:center;margin:3rem 0 1.2rem;padding:1.5rem 1rem;border-radius:1.3rem;color:#fff;
  background:linear-gradient(120deg,#062e2a,#0F766E 60%,#B45309);
}
.lesson-custom-scope .bio-diffusion .practice b { display:block;font-size:1.35rem;font-weight:800;margin:0 0 .15rem; }
.lesson-custom-scope .bio-diffusion .practice span { font-size:.95rem;opacity:.95; }

.lesson-custom-scope .bio-diffusion .closing {
  text-align:center;margin-top:2.4rem;padding:1.9rem 1.2rem;border-radius:1.3rem;color:#fff;
  background:linear-gradient(120deg,#062e2a,#0F766E 55%,#B45309);
}
.lesson-custom-scope .bio-diffusion .closing b { display:block;font-size:1.2rem;font-weight:800;margin-bottom:.25rem; }
.lesson-custom-scope .bio-diffusion .closing span { font-size:.92rem;opacity:.95; }

@media (max-width:640px) {
  .lesson-custom-scope .bio-diffusion .title { font-size:1.9rem; }
  .lesson-custom-scope .bio-diffusion .meta  { gap:.7rem; }
}
@media (prefers-reduced-motion: reduce) {
  .lesson-custom-scope .bio-diffusion .cdot,
  .lesson-custom-scope .bio-diffusion .dye,
  .lesson-custom-scope .bio-diffusion .mol-node,
  .lesson-custom-scope .bio-diffusion .zone,
  .lesson-custom-scope .bio-diffusion .flow-arrow,
  .lesson-custom-scope .bio-diffusion .membrane-bar,
  .lesson-custom-scope .bio-diffusion .crystal,
  .lesson-custom-scope .bio-diffusion .dist-marker,
  .lesson-custom-scope .bio-diffusion .uniform-badge,
  .lesson-custom-scope .bio-diffusion .bc-prog i,
  .lesson-custom-scope .bio-diffusion .bc-rec,
  .lesson-custom-scope .bio-diffusion .water::before {
    animation:none;
  }
  .lesson-custom-scope .bio-diffusion .zone,
  .lesson-custom-scope .bio-diffusion .dist-marker { opacity:1; }
  .lesson-custom-scope .bio-diffusion .bc-subs .c1 { opacity:1; }
  .lesson-custom-scope .bio-diffusion .bc-subs .c2,
  .lesson-custom-scope .bio-diffusion .bc-subs .c3,
  .lesson-custom-scope .bio-diffusion .bc-subs .c4,
  .lesson-custom-scope .bio-diffusion .bc-subs .c5,
  .lesson-custom-scope .bio-diffusion .bc-subs .c6 { opacity:0; }
  .lesson-custom-scope .bio-diffusion .bc-script { display:block; }
}
`.trim();

/* ------------------------------------------------------------------ */
/* BLOCKS                                                              */
/* ------------------------------------------------------------------ */
const AR_BLOCKS = [
  { id:'p_intro', type:'paragraph',
    content:[{ text:'يعرف الانتشار بأنه حركة الأيونات والجزيئات خلال وسط معين من المناطق ذات التركيز العالي إلى المناطق ذات التركيز الواطئ.' }] },

  { id:'c_rule', type:'custom.callout',
    props:{ kind:'info',
      text:'وكقاعدة فإن الغازات مثل الأوكسجين وثنائي اوكسيد الكاربون، والمواد القابلة للذوبان في الدهون مثل الهيدروكاربونات والكحولات هي المواد المذابة التي يمكنها الانتشار عبر الأغشية الحيوية (غشاء الخلية) بحرية تامة.' } },

  { id:'p_exp', type:'paragraph',
    content:[{ text:'ويمكن ملاحظة ظاهرة الانتشار بالعين المجردة من خلال وضع بلورات لكبريتات النحاس أو برمنغنات البوتاسيوم في اناء زجاجي يحوي ماء، فسوف نلاحظ انتشار المادة الملونة الناجمة من ذوبان البلورات اعلاه في الماء حيث تنشر المادة الملونة عبر مسافات قصيرة بينما يقل انتشارها عبر المسافات الطويلة وهذا يعود الى ان المسافة التي تقطعها الجزيئات المنتشرة تتناسب طرديا مع زمن الانتشار، ومع مرور الوقت فإن المادة سوف تنتشر في كل أجزاء الماء في الاناء الزجاجي (شكل 1-17).' }] },

  { id:'p_sum', type:'paragraph',
    content:[{ text:'✓ الانتشار هو حركة الأيونات والجزيئات خلال وسط معين من المناطق ذات التركيز العالي إلى المناطق ذات التركيز الواطئ.\n✓ الغازات مثل الأوكسجين وثنائي اوكسيد الكاربون، والمواد القابلة للذوبان في الدهون مثل الهيدروكاربونات والكحولات تنتشر عبر الأغشية الحيوية بحرية تامة.\n✓ يمكن ملاحظة ظاهرة الانتشار بالعين المجردة بوضع بلورات لكبريتات النحاس أو برمنغنات البوتاسيوم في اناء زجاجي يحوي ماء.\n✓ تنشر المادة الملونة عبر مسافات قصيرة بينما يقل انتشارها عبر المسافات الطويلة.\n✓ المسافة التي تقطعها الجزيئات المنتشرة تتناسب طرديا مع زمن الانتشار.\n✓ ومع مرور الوقت تنتشر المادة في كل أجزاء الماء في الاناء الزجاجي.' }] },

  { id:'g_flash', type:'custom.flashcards',
    props:{ title:'مصطلحات الدرس', cards:[
      { front:'الانتشار', back:'حركة الأيونات والجزيئات خلال وسط معين من المناطق ذات التركيز العالي إلى المناطق ذات التركيز الواطئ.' },
      { front:'الغازات التي تنتشر بحرية عبر الأغشية الحيوية', back:'الأوكسجين وثنائي اوكسيد الكاربون.' },
      { front:'المواد القابلة للذوبان في الدهون', back:'الهيدروكاربونات والكحولات.' },
      { front:'البلورات المستخدمة لملاحظة الانتشار بالعين المجردة', back:'كبريتات النحاس أو برمنغنات البوتاسيوم.' },
      { front:'علاقة المسافة بزمن الانتشار', back:'المسافة التي تقطعها الجزيئات المنتشرة تتناسب طرديا مع زمن الانتشار.' }
    ]} },

  { id:'quiz1', type:'custom.quiz',
    props:{ question:'ما تعريف الانتشار كما ورد في الكتاب؟',
      options:['حركة الأيونات والجزيئات خلال وسط معين من المناطق ذات التركيز العالي إلى المناطق ذات التركيز الواطئ.','حركة الأيونات والجزيئات خلال وسط معين من المناطق ذات التركيز الواطئ إلى المناطق ذات التركيز العالي.','حركة المواد القابلة للذوبان في الدهون فقط عبر الأغشية الحيوية.','توقف حركة الجزيئات عند تساوي التركيز في الوسط.'],
      answerIndex:0, explanation:'يعرف الانتشار بأنه حركة الأيونات والجزيئات خلال وسط معين من المناطق ذات التركيز العالي إلى المناطق ذات التركيز الواطئ.' } },
  { id:'quiz2', type:'custom.quiz',
    props:{ question:'أي من المواد الآتية يمكنها الانتشار عبر الأغشية الحيوية بحرية تامة حسب الكتاب؟',
      options:['الغازات مثل الأوكسجين وثنائي اوكسيد الكاربون، والمواد القابلة للذوبان في الدهون.','الغازات فقط دون المواد القابلة للذوبان في الدهون.','المواد القابلة للذوبان في الدهون فقط دون الغازات.','المواد غير القابلة للذوبان في الدهون.'],
      answerIndex:0, explanation:'الغازات مثل الأوكسجين وثنائي اوكسيد الكاربون، والمواد القابلة للذوبان في الدهون هي المواد المذابة التي يمكنها الانتشار عبر الأغشية الحيوية بحرية تامة.' } },
  { id:'quiz3', type:'custom.quiz',
    props:{ question:'ما الأمثلة على المواد القابلة للذوبان في الدهون كما ورد في الكتاب؟',
      options:['الهيدروكاربونات والكحولات.','الأوكسجين وثنائي اوكسيد الكاربون.','الماء والأملاح.','البلورات والصبغات.'],
      answerIndex:0, explanation:'المواد القابلة للذوبان في الدهون مثل الهيدروكاربونات والكحولات يمكنها الانتشار عبر الأغشية الحيوية بحرية تامة.' } },
  { id:'quiz4', type:'custom.quiz',
    props:{ question:'ما البلورات التي يمكن استخدامها لملاحظة ظاهرة الانتشار بالعين المجردة كما ورد في الكتاب؟',
      options:['كبريتات النحاس أو برمنغنات البوتاسيوم.','كلوريد الصوديوم أو كبريتات الكالسيوم.','بيكربونات الصوديوم أو كلوريد البوتاسيوم.','نترات الفضة أو يوديد البوتاسيوم.'],
      answerIndex:0, explanation:'يمكن ملاحظة ظاهرة الانتشار بالعين المجردة من خلال وضع بلورات لكبريتات النحاس أو برمنغنات البوتاسيوم في اناء زجاجي يحوي ماء.' } },
  { id:'quiz5', type:'custom.quiz',
    props:{ question:'كيف تتناسب المسافة التي تقطعها الجزيئات المنتشرة مع زمن الانتشار حسب الكتاب؟',
      options:['تتناسب طرديا مع زمن الانتشار.','تتناسب عكسيا مع زمن الانتشار.','لا توجد علاقة بينهما.','تتناسب طرديا مع مربع زمن الانتشار.'],
      answerIndex:0, explanation:'المسافة التي تقطعها الجزيئات المنتشرة تتناسب طرديا مع زمن الانتشار.' } },
  { id:'quiz6', type:'custom.quiz',
    props:{ question:'ماذا يحدث مع مرور الوقت في تجربة وضع البلورات في الإناء الزجاجي حسب الكتاب؟',
      options:['تنتشر المادة في كل أجزاء الماء في الاناء الزجاجي.','تبقى المادة الملونة في قاع الإناء دون انتشار.','تتركز المادة الملونة في أعلى الإناء.','تختفي المادة الملونة تماما.'],
      answerIndex:0, explanation:'ومع مرور الوقت فإن المادة سوف تنتشر في كل أجزاء الماء في الاناء الزجاجي.' } },

  { id:'tf1', type:'custom.trueFalse', props:{ question:'الغازات مثل الأوكسجين وثنائي اوكسيد الكاربون يمكنها الانتشار عبر الأغشية الحيوية بحرية تامة.', answer:true } },
  { id:'tf2', type:'custom.trueFalse', props:{ question:'المواد القابلة للذوبان في الدهون مثل الهيدروكاربونات والكحولات لا يمكنها الانتشار عبر الأغشية الحيوية.', answer:false } },
  { id:'tf3', type:'custom.trueFalse', props:{ question:'المسافة التي تقطعها الجزيئات المنتشرة تتناسب طرديا مع زمن الانتشار.', answer:true } },
  { id:'tf4', type:'custom.trueFalse', props:{ question:'تنشر المادة الملونة في تجربة البلورات عبر المسافات الطويلة أكثر من المسافات القصيرة.', answer:false } },

  { id:'m1', type:'custom.matching', props:{ title:'طابق بين كل مادة ووصفها كما ورد في الكتاب.', pairs:[
    { left:'الأوكسجين وثنائي اوكسيد الكاربون',    right:'غازات يمكنها الانتشار عبر الأغشية الحيوية بحرية تامة' },
    { left:'الهيدروكاربونات والكحولات',           right:'مواد قابلة للذوبان في الدهون' },
    { left:'كبريتات النحاس وبرمنغنات البوتاسيوم', right:'بلورات لملاحظة الانتشار بالعين المجردة' }
  ]} },
  { id:'m2', type:'custom.matching', props:{ title:'طابق بين كل عنصر ودوره في ظاهرة الانتشار.', pairs:[
    { left:'المناطق ذات التركيز العالي', right:'مصدر حركة الأيونات والجزيئات' },
    { left:'المناطق ذات التركيز الواطئ', right:'وجهة حركة الأيونات والجزيئات' },
    { left:'المسافات القصيرة',           right:'انتشار أسرع للمادة الملونة' }
  ]} },
  { id:'m3', type:'custom.matching', props:{ title:'طابق بين كل حالة ونتيجتها كما ورد في الكتاب.', pairs:[
    { left:'المسافات الطويلة', right:'يقل انتشار المادة الملونة عبرها' },
    { left:'زمن الانتشار',      right:'يتناسب طرديا مع المسافة المقطوعة' },
    { left:'مع مرور الوقت',     right:'تنتشر المادة في كل أجزاء الماء' }
  ]} },

  { id:'g_fill', type:'custom.fillBlanks',
    props:{ title:'أكمل التعريف',
      text:'يعرف الانتشار بأنه حركة *الأيونات* والجزيئات خلال وسط معين من المناطق ذات التركيز *العالي* إلى المناطق ذات التركيز *الواطئ*.',
      caseSensitive:false } },

  { id:'g_cat', type:'custom.categorize',
    props:{ title:'صنّف المواد الآتية حسب ما ورد في الكتاب.', groups:[
      { name:'غازات',                         items:['الأوكسجين','ثنائي اوكسيد الكاربون'] },
      { name:'مواد قابلة للذوبان في الدهون',  items:['الهيدروكاربونات','الكحولات'] }
    ]} },

  { id:'g_sort', type:'custom.sortOrder',
    props:{ title:'رتّب خطوات ملاحظة ظاهرة الانتشار بالعين المجردة',
      instruction:'رتّب الخطوات من البداية إلى النهاية كما ورد في الكتاب.',
      items:[
        'وضع بلورات لكبريتات النحاس أو برمنغنات البوتاسيوم في اناء زجاجي يحوي ماء',
        'ذوبان البلورات في الماء وظهور المادة الملونة الناجمة من ذوبانها',
        'انتشار المادة الملونة عبر مسافات قصيرة بينما يقل انتشارها عبر المسافات الطويلة',
        'تناسب المسافة التي تقطعها الجزيئات المنتشرة طرديا مع زمن الانتشار',
        'انتشار المادة في كل أجزاء الماء في الاناء الزجاجي'
      ]} },

  { id:'g_drag', type:'custom.dragWords',
    props:{ title:'اسحب الكلمات لتكوين تعريف الانتشار',
      text:'يعرف الانتشار بأنه حركة *الأيونات* والجزيئات خلال *وسط* معين.',
      extraWords:['البروتينات','خارج'] } },

  { id:'g_type', type:'custom.typeAnswer',
    props:{ question:'ما العلاقة بين المسافة التي تقطعها الجزيئات المنتشرة وزمن الانتشار؟',
      answers:['تتناسب طرديا مع زمن الانتشار','طرديا'],
      hint:'علاقة تناسب مباشرة بين المسافة والزمن.',
      caseSensitive:false } },

  { id:'g_balloon', type:'custom.balloonPop',
    props:{ title:'فرقِع البالونات الصحيحة',
      prompt:'فرقع البالونات التي تحتوي على مواد يمكنها الانتشار عبر الأغشية الحيوية بحرية تامة حسب الكتاب.',
      seconds:25,
      correct:['الأوكسجين','ثنائي اوكسيد الكاربون','الهيدروكاربونات','الكحولات'],
      wrong:['البروتينات','النشويات'] } },

  { id:'g_speed', type:'custom.speedQuiz',
    props:{ title:'مراجعة سريعة', seconds:45, lives:3, questions:[
      { q:'من أين تنتقل الأيونات والجزيئات في الانتشار؟',
        options:['من التركيز العالي إلى التركيز الواطئ','من التركيز الواطئ إلى التركيز العالي','بشكل عشوائي دون تركيز','من خارج الخلية إلى داخلها دائما'],
        answerIndex:0 },
      { q:'ما المواد القابلة للذوبان في الدهون حسب الكتاب؟',
        options:['الهيدروكاربونات والكحولات','الأوكسجين وثنائي اوكسيد الكاربون','البروتينات','الأملاح'],
        answerIndex:0 },
      { q:'المسافة التي تقطعها الجزيئات المنتشرة تتناسب ... مع زمن الانتشار.',
        options:['طرديا','عكسيا','لا علاقة لها','تربيعيا'],
        answerIndex:0 },
      { q:'ما البلورات المستخدمة لملاحظة الانتشار بالعين المجردة؟',
        options:['كبريتات النحاس أو برمنغنات البوتاسيوم','كلوريد الصوديوم','نترات الفضة','بيكربونات الصوديوم'],
        answerIndex:0 },
      { q:'ما الذي يحدث للمادة الملونة مع مرور الوقت؟',
        options:['تنتشر في كل أجزاء الماء','تبقى في القاع','تتركز في الأعلى','تختفي'],
        answerIndex:0 }
    ]} },

  { id:'g_write', type:'custom.writing',
    props:{ prompt:'اكتب تعريف الانتشار كما ورد في الكتاب.',
      hint:'ابدأ بـ: يعرف الانتشار بأنه حركة...',
      sample:'يعرف الانتشار بأنه حركة الأيونات والجزيئات خلال وسط معين من المناطق ذات التركيز العالي إلى المناطق ذات التركيز الواطئ.' } }
];

const exerciseCount = AR_BLOCKS.filter(b =>
  b.type === 'custom.quiz' || b.type === 'custom.trueFalse' ||
  b.type === 'custom.matching' || b.type === 'custom.writing'
).length;

const payload = {
  version:1,
  blocks:AR_BLOCKS,
  layout:{ html:AR_LAYOUT_HTML, css:AR_LAYOUT_CSS },
  i18n:{ ar:{ blocks:AR_BLOCKS, layout:{ html:AR_LAYOUT_HTML, css:AR_LAYOUT_CSS } } }
};

async function main() {
  const [rows] = await db.execute('SELECT id FROM school_lessons WHERE id = ? LIMIT 1', [LESSON_ID]);
  if (!rows.length) { console.error('Lesson not found:', LESSON_ID); process.exit(1); }
  const rowId = rows[0].id;
  const json = JSON.stringify(payload);

  const [result] = await db.execute(
    `UPDATE school_lessons
        SET content_json = ?, content_json_published = ?, status = 'published',
            has_custom_layout = 1, exercise_block_count = ?,
            published_at = COALESCE(published_at, NOW())
      WHERE id = ?`,
    [json, json, exerciseCount, rowId]
  );

  console.log('✓ Updated', result.affectedRows, 'row for', LESSON_ID);
  console.log('✓ Payload size:', (json.length/1024).toFixed(1), 'KB');

  const [verify] = await db.execute(
    "SELECT id, status, has_custom_layout, exercise_block_count, CHAR_LENGTH(content_json_published) AS len, JSON_LENGTH(content_json_published, '$.blocks') AS nb FROM school_lessons WHERE id = ?",
    [rowId]
  );
  console.log('✓ Verified:', verify[0]);
}

main().then(() => process.exit(0)).catch((err) => { console.error(err); process.exit(1); });
