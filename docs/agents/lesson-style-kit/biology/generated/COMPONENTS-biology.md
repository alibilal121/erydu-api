# Component catalogue: Biology (reference: lesson-g12-bio-1-1-10)

Each entry = the exact HTML from the reference lesson (Arabic text is that lesson's content; the STRUCTURE and CLASS NAMES are the standard) + every CSS rule that targets its classes. `<SPRITE>` = an inline SVG data URI defined in the generator source.

## Hero

Class root: `.ph-hero` | HTML 470 chars | CSS rules 12

```html
<header class="ph-hero">
    <div class="ph-badge">الفصل الأول &middot; الخلية</div>
    <h1 class="ph-title">الجسيمات الحالّة</h1>
    <p class="ph-sub">جهاز الهضم والتنظيف داخل الخلية</p>
    <div class="ho" aria-hidden="true"><div class="hc"></div><div class="hn"></div><div class="hl hl1"></div><div class="hl hl2"></div><div class="hl hl3"></div></div>
    <div class="ph-meta"><span>30 دقيقة</span><span>ص 19</span><span>3 تجارب و22 نشاطًا</span></div>
  </header>
```

```css
.lesson-custom-scope .ph-hero{position:relative;overflow:hidden;text-align:center;color:#fff;padding:2.2rem 1.2rem 1.7rem;border-radius:1.7rem;margin:1rem 0 1.4rem;background:radial-gradient(circle at 12% 10%,rgba(251,191,36,.38),transparent 38%),radial-gradient(circle at 92% 92%,rgba(45,212,191,.4),transparent 42%),linear-gradient(140deg,#0A332F 0%,#0F766E 58%,#16A394 100%);box-shadow:0 18px 40px -18px rgba(10,51,47,.7)}
.lesson-custom-scope .ph-badge{display:inline-block;font-size:.82rem;padding:.25rem 1rem;border-radius:999px;margin-bottom:.7rem;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.35)}
.lesson-custom-scope .ph-title{font-size:2.35rem;font-weight:800;line-height:1.5;margin:0 0 .2rem}
.lesson-custom-scope .ph-sub{font-size:1rem;opacity:.95;max-width:30rem;margin:0 auto .6rem;line-height:1.9}
.lesson-custom-scope .ho{position:relative;width:10rem;height:8rem;margin:0 auto .5rem;direction:ltr}
.lesson-custom-scope .ho .hc{position:absolute;left:1rem;top:.3rem;width:8rem;height:7.4rem;border-radius:48% 52% 46% 54%/55% 45% 55% 45%;background:radial-gradient(circle at 38% 28%,#e3f8ef,#86d3bb);border:.2rem solid #2c9a83;box-shadow:0 0 2rem rgba(45,212,191,.55);animation:ph-breath 4s ease-in-out infinite}
.lesson-custom-scope .ho .hn{position:absolute;left:2.4rem;top:2rem;width:2.9rem;height:2.9rem;border-radius:50%;background:radial-gradient(circle at 35% 30%,#c8bcf8,#6a55c7);border:.12rem solid #4a39a8}
.lesson-custom-scope .ho .hl{position:absolute;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe3a8,#f59e0b 60%,#b45309);border:.1rem solid #7c3a06;box-shadow:0 0 .9rem rgba(251,191,36,.9)}
.lesson-custom-scope .ho .hl1{width:1.5rem;height:1.5rem;left:5.6rem;top:1.2rem;animation:ph-float 3.2s ease-in-out infinite}
.lesson-custom-scope .ho .hl2{width:1.1rem;height:1.1rem;left:6rem;top:4.4rem;animation:ph-float 2.6s ease-in-out infinite -1s}
.lesson-custom-scope .ho .hl3{width:1.3rem;height:1.3rem;left:1.8rem;top:5.2rem;animation:ph-float 3.6s ease-in-out infinite -2s}
.lesson-custom-scope .ph-meta{display:flex;gap:1.1rem;justify-content:center;font-size:.86rem;flex-wrap:wrap;margin-top:.4rem}
```

Keyframes referenced: `ph-breath`, `ph-float`

## Objectives

Class root: `.ph-objectives` | HTML 284 chars | CSS rules 5

```html
<section class="ph-objectives"><h2 class="ph-eyebrow">بنهاية هذا الدرس ستكون قادرًا على أن</h2>
    <ul class="ph-obj"><li>تعرّف الجسيمات الحالّة وتذكر غشاءها وإنزيماتها</li><li>تبيّن أين توجد وما وظائفها الأربع</li><li>تشرح اختفاء ذنب الدعموص وتعرّف التحلل الذاتي</li></ul></section>
```

```css
.lesson-custom-scope .ph-objectives{background:var(--card);border:1px solid var(--line);border-radius:1.1rem;padding:1.1rem 1.3rem;margin:1.2rem 0}
.lesson-custom-scope .ph-eyebrow{font-size:.9rem;color:var(--muted);margin:0 0 .5rem;font-weight:700}
.lesson-custom-scope .ph-obj{list-style:none;padding:0;margin:0;font-size:1rem}
.lesson-custom-scope .ph-obj li{position:relative;padding:.1rem 1.7rem .1rem 0}
.lesson-custom-scope .ph-obj li::before{content:"";position:absolute;right:0;top:.75rem;width:.7rem;height:.7rem;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe3a8,#f59e0b)}
```

## Section heading

Class root: `.ph-sec` | HTML 257 chars | CSS rules 8

```html
<section class="ph-sec"><div class="ph-sec-head"><span class="ph-num">01</span><h2 class="ph-h2">ما هي الجسيمات الحالّة؟</h2></div><div class="ph-tags"><span class="ph-tag book">من الكتاب</span><span class="ph-tag extra">إضافة توضيحية</span></div></section>
```

```css
.lesson-custom-scope .ph-sec{margin:2.4rem 0 .8rem}
.lesson-custom-scope .ph-sec-head{display:flex;align-items:center;gap:.75rem;margin-bottom:.45rem}
.lesson-custom-scope .ph-num{flex:none;width:2.5rem;height:2.5rem;border-radius:.85rem;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:.95rem;background:linear-gradient(135deg,#F59E0B,#0F766E)}
.lesson-custom-scope .ph-h2{font-size:1.4rem;font-weight:800;margin:0;line-height:1.6}
.lesson-custom-scope .ph-tags{display:flex;gap:.4rem;flex-wrap:wrap;margin:0 0 .6rem}
.lesson-custom-scope .ph-tag{font-size:.78rem;font-weight:700;padding:.1rem .75rem;border-radius:999px}
.lesson-custom-scope .ph-tag.book{background:rgba(15,118,110,.12);color:var(--teald)}
.lesson-custom-scope .ph-tag.extra{background:rgba(245,158,11,.18);color:var(--amberd)}
```

## Video player (50 s CSS movie)

Class root: `.bc` | HTML 4025 chars | CSS rules 180

```html
<section class="bc">
  <div class="bc-top"><span class="bc-rec"></span><b>فيديو تفاعلي: قصة الجسيم الحال</b><span class="bc-dur">50 ثانية</span></div>
  <details class="bc-pause"><summary aria-label="إيقاف أو تشغيل الفيديو"></summary></details>
  <div class="bs" role="img" aria-label="رسم متحرك يشرح عمل الجسيمات الحالّة داخل الخلية"><div class="b-cell"></div><div class="ly b-ly1" ><i></i><u></u></div><div class="ly b-ly2" ><i></i><u></u></div><div class="ly b-ly3" ><i></i><u></u></div><div class="ly b-ly4" ><i></i><u></u></div><div class="ly b-ly5" ><i></i><u></u></div><div class="tg b-tag1"><b>الجسيمات الحالّة</b></div><div class="ln b-tag1"></div><div class="b-big"><div class="b-en b-en0"></div><div class="b-en b-en1"></div><div class="b-en b-en2"></div><div class="b-en b-en3"></div><div class="b-en b-en4"></div><div class="b-en b-en5"></div><div class="b-en b-en6"></div><div class="b-en b-en7"></div><div class="b-en b-en8"></div><div class="b-en b-en9"></div><div class="b-en b-en10"></div><div class="b-en b-en11"></div><div class="b-en b-en12"></div><div class="b-en b-en13"></div></div><div class="ln lnh b-tagm"></div><div class="tg b-tagm"><b>غشاء أحادي الطبقة</b></div><div class="tg b-tagn"><b>أكثر من 40 إنزيمًا محلِّلًا</b></div><div class="b-neu"></div><div class="b-vac"></div><div class="b-bac"></div><div class="ly b-lyt"><i></i><u></u></div><div class="tg b-tag3"><b>خلية عدلة تبتلع كائنًا مجهريًا</b></div><div class="b-patch"></div><div class="ly b-lyc"><i></i><u></u></div><div class="b-fd b-it1"></div><div class="b-fd b-it2"></div><div class="b-mt b-it3"></div><div class="b-mc b-it4"></div><div class="tg b-tag4"><b>تنظيف السايتوبلازم من الشوائب</b></div><div class="b-tad"></div><div class="b-tail"></div><div class="b-legs"></div><div class="b-lens"></div><div class="b-tc"></div><div class="b-tcn b-tc"></div><div class="ly b-tcl b-tc"><i></i><u></u></div><div class="b-ez b-ez0"></div><div class="b-ez b-ez1"></div><div class="b-ez b-ez2"></div><div class="b-ez b-ez3"></div><div class="b-ez b-ez4"></div><div class="b-ez b-ez5"></div><div class="b-ez b-ez6"></div><div class="b-ez b-ez7"></div><div class="b-ez b-ez8"></div><div class="b-ez b-ez9"></div><div class="tg b-tag5"><b>التحلل الذاتي</b></div><div class="b-ground"></div><div class="b-body"></div><div class="b-el b-el0"></div><div class="b-el b-el1"></div><div class="b-el b-el2"></div><div class="b-el b-el3"></div><div class="b-el b-el4"></div><div class="b-el b-el5"></div><div class="b-plant"><i class="st"></i><i class="lf1"></i><i class="lf2"></i></div><div class="tg b-tag6a"><b>تحطيم الخلايا بعد موت الكائن</b></div><div class="tg b-tag6b"><b>تدوير العناصر في الطبيعة</b></div></div>
  <div class="bc-subs"><p class="c1">الجسيمات الحالّة حويصلات صغيرة داخل الخلية.</p><p class="c2">لها غشاء أحادي الطبقة، وفيها أكثر من 40 إنزيمًا محلِّلًا مسؤولة عن الهضم.</p><p class="c3">في الخلايا القابلة للبلعمة كالخلايا العدلة، تهضم الجسيمات الحالّة ما تبتلعه الخلية.</p><p class="c4">وتخلّص الخلية من الدقائق الغذائية وقطع المايتوكوندريا وغيرها من الشوائب.</p><p class="c5">وتؤدي دورًا في التحول الشكلي: بتحرر إنزيماتها يُهضم محتوى الخلية وتموت (التحلل الذاتي).</p><p class="c6">وبعد موت الكائن تحطّم الجسيمات الحالّة خلاياه وتسهم في تدوير العناصر في الطبيعة.</p></div>
  <div class="bc-bar"><div class="bc-prog"><i></i></div></div>
  <div class="bc-chips"><span>الأجزاء</span><span>الإنزيمات</span><span>البلعمة</span><span>التنظيف</span><span>التحول الشكلي</span><span>التدوير</span></div>
  <ol class="bc-script"><li>الجسيمات الحالّة حويصلات صغيرة داخل الخلية.</li><li>لها غشاء أحادي الطبقة، وفيها أكثر من 40 إنزيمًا محلِّلًا مسؤولة عن الهضم.</li><li>في الخلايا القابلة للبلعمة كالخلايا العدلة، تهضم الجسيمات الحالّة ما تبتلعه الخلية.</li><li>وتخلّص الخلية من الدقائق الغذائية وقطع المايتوكوندريا وغيرها من الشوائب.</li><li>وتؤدي دورًا في التحول الشكلي: بتحرر إنزيماتها يُهضم محتوى الخلية وتموت (التحلل الذاتي).</li><li>وبعد موت الكائن تحطّم الجسيمات الحالّة خلاياه وتسهم في تدوير العناصر في الطبيعة.</li></ol>
</section>
```

```css
.lesson-custom-scope .bc{display:grid;grid-template-columns:minmax(0,1fr);direction:ltr;position:relative;background:#06201f;border-radius:1.5rem;padding:.7rem .7rem .9rem;margin:1.2rem 0 2rem;box-shadow:0 18px 40px -20px rgba(6,32,31,.9);color:#fff}
.lesson-custom-scope .bc>*{grid-column:1}
.lesson-custom-scope .bc-top{grid-row:1;direction:rtl;display:flex;align-items:center;gap:.5rem;font-size:.9rem;padding:.2rem .4rem .6rem;color:#cfeee6}
.lesson-custom-scope .bc-top b{color:#fff}
.lesson-custom-scope .bc-rec{width:.55rem;height:.55rem;border-radius:50%;background:#ff6b6b;animation:ph-blink 1.4s infinite}
.lesson-custom-scope .bc-dur{margin-inline-start:auto;font-size:.8rem;opacity:.85}
.lesson-custom-scope .bs{grid-row:2;justify-self:center;position:relative;width:60em;height:34em;margin:0 auto;font-size:min(calc((100vw - 4.2rem)/60),.66rem);color:#fff;direction:ltr;border-radius:1.2em;overflow:hidden;background:radial-gradient(circle at 50% 45%,#14524d 0,#0a2f2c 55%,#05181a 100%);line-height:1.3;box-shadow:inset 0 0 6em rgba(0,0,0,.65)}
.lesson-custom-scope .bs::before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 20% 20%,rgba(255,255,255,.05),transparent 30%),radial-gradient(circle at 80% 78%,rgba(255,255,255,.04),transparent 26%)}
.lesson-custom-scope .bs>*{position:absolute}
.lesson-custom-scope .bs b{font-weight:700;direction:rtl}
.lesson-custom-scope .tg{background:rgba(5,24,26,.82);border:.15em solid rgba(255,255,255,.45);border-radius:1em;padding:.35em 1em;white-space:nowrap}
.lesson-custom-scope .tg b{font-size:1.9em;color:#fde7b0;line-height:1.4}
.lesson-custom-scope .ln{width:.2em;background:rgba(255,255,255,.55)}
.lesson-custom-scope .ly{width:3.4em;height:3.4em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe3a8,#f59e0b 60%,#b45309);border:.16em solid #7c3a06}
.lesson-custom-scope .ly i{position:absolute;inset:-.5em;border-radius:50%;border:.2em solid rgba(251,191,36,.9);animation:ph-pulse 2.2s ease-out infinite}
.lesson-custom-scope .ly u{position:absolute;width:.4em;height:.4em;border-radius:50%;background:#7c3a06;text-decoration:none;left:1.1em;top:1em;box-shadow:.9em .3em #7c3a06,-.5em .8em #7c3a06,.5em 1em #7c3a06,.2em -.3em #7c3a06}
.lesson-custom-scope .b-cell{left:9em;top:2.6em;width:42em;height:29.4em;background:url("data:image/svg+xml,<SPRITE>") center/contain no-repeat}
.lesson-custom-scope .b-big{left:18em;top:5em;width:24em;height:24em;border-radius:50%;background:radial-gradient(circle at 38% 30%,#f9ffc6,#f6c453 55%,#d98a12);border:.7em solid #6ee7b7;box-shadow:0 0 3em rgba(110,231,183,.55),inset 0 0 3em rgba(124,58,6,.35)}
.lesson-custom-scope .b-en{position:absolute;width:1.5em;height:1.5em;border-radius:50%;background:#7c3a06;box-shadow:0 0 .5em rgba(255,255,255,.55),inset .25em .25em .3em rgba(255,255,255,.4)}
.lesson-custom-scope .b-neu{left:5em;top:4.8em;width:25em;height:25em;background:url("data:image/svg+xml,<SPRITE>") center/contain no-repeat}
.lesson-custom-scope .b-bac{left:52em;top:16em;width:8em;height:3.4em;background:url("data:image/svg+xml,<SPRITE>") center/contain no-repeat}
.lesson-custom-scope .b-vac{left:20.5em;top:13.6em;width:7.5em;height:7.5em;border-radius:50%;border:.3em dashed #bef264;background:rgba(190,242,100,.12)}
.lesson-custom-scope .b-patch{left:8em;top:3em;width:44em;height:28em;border-radius:50%/42%;background:radial-gradient(circle at 40% 35%,#2b8a7a,#124d46);border:.4em solid #2c9a83;box-shadow:inset 0 0 4em rgba(0,0,0,.45)}
.lesson-custom-scope .b-patch::before{content:"";position:absolute;inset:0;border-radius:inherit;background-image:radial-gradient(circle,rgba(255,255,255,.2) 0 .28em,transparent .33em);background-size:3.8em 3.8em}
.lesson-custom-scope .b-fd{width:2.2em;height:2.2em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3b0,#e8b923);border:.14em solid #9a7a0b}
.lesson-custom-scope .b-mt{width:5.2em;height:2.4em;border-radius:50%;background:linear-gradient(180deg,#ffc07a,#e57f25);border:.16em solid #a65a12;overflow:hidden}
.lesson-custom-scope .b-mt::after{content:"";position:absolute;left:.6em;right:.6em;top:.9em;height:.5em;border-radius:50%;border-top:.2em solid #a65a12}
.lesson-custom-scope .b-mc{width:4.6em;height:1.8em;border-radius:1em;background:linear-gradient(180deg,#d9f99d,#65a30d);border:.14em solid #3f6212}
.lesson-custom-scope .b-tad{left:6em;top:10em;width:17em;height:11em;background:url("data:image/svg+xml,<SPRITE>") center/contain no-repeat}
.lesson-custom-scope .b-tail{left:19.6em;top:13em;width:19em;height:6.2em;background:url("data:image/svg+xml,<SPRITE>") center/contain no-repeat}
.lesson-custom-scope .b-legs{left:11em;top:18.2em;width:10em;height:7em;background:url("data:image/svg+xml,<SPRITE>") center/contain no-repeat}
.lesson-custom-scope .b-lens{left:36em;top:4em;width:23em;height:23em;border-radius:50%;border:.5em solid #cfeee6;background:radial-gradient(circle at 40% 35%,#173f3b,#0a2724);box-shadow:0 0 2.4em rgba(207,238,230,.35)}
.lesson-custom-scope .b-tc{left:41.5em;top:9.5em;width:12em;height:12em;border-radius:50%;background:radial-gradient(circle at 38% 30%,#e3f8ef,#86d3bb);border:.3em solid #2c9a83}
.lesson-custom-scope .b-tcn{left:44em;top:11.2em;width:3.4em;height:3.4em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#c8bcf8,#6a55c7)}
.lesson-custom-scope .b-tcl{left:48em;top:15.5em;width:3.4em;height:3.4em}
.lesson-custom-scope .b-ez{left:49.2em;top:16.7em;width:1.1em;height:1.1em;border-radius:50%;background:#7c3a06;box-shadow:0 0 .5em rgba(251,191,36,.9)}
.lesson-custom-scope .b-ground{left:0;top:26em;width:60em;height:8em;background:linear-gradient(180deg,#6b4423,#3b2411)}
.lesson-custom-scope .b-ground::before{content:"";position:absolute;left:0;right:0;top:0;height:1.2em;background:linear-gradient(180deg,#4e8a35,#3a6a28)}
.lesson-custom-scope .b-body{left:7em;top:15.6em;width:17em;height:11em;background:url("data:image/svg+xml,<SPRITE>") center/contain no-repeat;filter:grayscale(1) brightness(.85);transform:rotate(-6deg)}
.lesson-custom-scope .b-el{width:1.5em;height:1.5em;border-radius:50%;top:21.5em}
.lesson-custom-scope .b-plant{left:38.6em;top:15em;width:2.8em;height:11.2em}
.lesson-custom-scope .b-plant i{position:absolute;background:linear-gradient(90deg,#3f8a2d,#7ac255)}
.lesson-custom-scope .b-plant .st{left:1.1em;bottom:0;width:.7em;height:9.6em;border-radius:.4em}
.lesson-custom-scope .b-plant .lf1,.lesson-custom-scope .b-plant .lf2{width:4.6em;height:2.6em;border-radius:100% 0 100% 0;top:2.4em}
.lesson-custom-scope .b-plant .lf1{left:1.5em}
.lesson-custom-scope .b-plant .lf2{left:-3.4em;border-radius:0 100% 0 100%;top:4.6em}
.lesson-custom-scope .bc-subs{grid-row:3;display:grid;min-height:5.4rem;padding:.8rem .8rem .2rem;text-align:center;direction:rtl}
.lesson-custom-scope .bc-subs p{grid-area:1/1;margin:0;font-size:1.05rem;line-height:1.95;color:#fff;opacity:0}
.lesson-custom-scope .bc-bar{grid-row:4;display:flex;align-items:center;gap:.7rem;padding:.5rem .4rem 0 .4rem;direction:ltr}
.lesson-custom-scope .bc-pause{grid-row:4;align-self:end;justify-self:start;margin:0 0 -.15rem .4rem;z-index:3}
.lesson-custom-scope .bc-pause summary{list-style:none;display:flex;align-items:center;justify-content:center;width:2.7rem;height:2.7rem;border-radius:50%;background:linear-gradient(135deg,#fbbf24,#e8870f);cursor:pointer;box-shadow:0 6px 16px -6px rgba(232,135,15,.9)}
.lesson-custom-scope .bc-pause summary::-webkit-details-marker{display:none}
.lesson-custom-scope .bc-pause summary::before{content:"";display:block;width:.3rem;height:.95rem;border-radius:.12rem;background:#3b2100;box-shadow:.55rem 0 0 #3b2100;transform:translateX(-.27rem)}
.lesson-custom-scope .bc-pause[open] summary::before{width:0;height:0;border-style:solid;border-width:.55rem 0 .55rem .95rem;border-color:transparent transparent transparent #3b2100;background:none;box-shadow:none;border-radius:0;transform:translateX(.12rem)}
.lesson-custom-scope .bc-pause summary:focus-visible{outline:3px solid #fff;outline-offset:2px}
.lesson-custom-scope .bc-prog{flex:1;height:.4rem;border-radius:999px;background:rgba(255,255,255,.2);overflow:hidden;margin-left:3.6rem;direction:rtl}
.lesson-custom-scope .bc-prog i{display:block;height:100%;transform-origin:100% 50%;background:linear-gradient(270deg,#fbbf24,#2dd4bf)}
.lesson-custom-scope .bc-chips{grid-row:5;display:flex;gap:.3rem;padding:.65rem .2rem 0;flex-wrap:wrap;justify-content:center;direction:rtl}
.lesson-custom-scope .bc-chips span{font-size:.8rem;padding:.15rem .7rem;border-radius:999px;background:rgba(255,255,255,.14);color:rgba(255,255,255,.78)}
.lesson-custom-scope .bc-script{grid-row:6;display:none;margin:.6rem 0 0;padding-right:1.3rem;font-size:.95rem;color:#dff5ef;direction:rtl}
.lesson-custom-scope .bc .b-cell{animation:b-cell 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-ly1{animation:b-ly1 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-ly2{animation:b-ly2 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-ly3{animation:b-ly3 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-ly4{animation:b-ly4 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-ly5{animation:b-ly5 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-tag1{animation:b-tag1 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-big{animation:b-big 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-en0{animation:b-en0 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-en1{animation:b-en1 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-en2{animation:b-en2 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-en3{animation:b-en3 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-en4{animation:b-en4 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-en5{animation:b-en5 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-en6{animation:b-en6 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-en7{animation:b-en7 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-en8{animation:b-en8 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-en9{animation:b-en9 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-en10{animation:b-en10 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-en11{animation:b-en11 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-en12{animation:b-en12 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-en13{animation:b-en13 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-tagm{animation:b-tagm 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-tagn{animation:b-tagn 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-neu{animation:b-neu 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-bac{animation:b-bac 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-vac{animation:b-vac 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-lyt{animation:b-lyt 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-tag3{animation:b-tag3 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-patch{animation:b-patch 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-lyc{animation:b-lyc 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-it1{animation:b-it1 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-it2{animation:b-it2 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-it3{animation:b-it3 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-it4{animation:b-it4 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-tag4{animation:b-tag4 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-tad{animation:b-tad 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-tail{animation:b-tail 50s cubic-bezier(.25,.8,.25,1) infinite;transform-origin:0 50%;}
.lesson-custom-scope .bc .b-legs{animation:b-legs 50s cubic-bezier(.25,.8,.25,1) infinite;transform-origin:50% 0;}
.lesson-custom-scope .bc .b-lens{animation:b-lens 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-tc{animation:b-tc 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-ez0{animation:b-ez0 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-ez1{animation:b-ez1 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-ez2{animation:b-ez2 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-ez3{animation:b-ez3 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-ez4{animation:b-ez4 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-ez5{animation:b-ez5 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-ez6{animation:b-ez6 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-ez7{animation:b-ez7 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-ez8{animation:b-ez8 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-ez9{animation:b-ez9 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-tag5{animation:b-tag5 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-ground{animation:b-ground 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-body{animation:b-body 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-el0{animation:b-el0 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-el1{animation:b-el1 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .bc .b-el2{animation:b-el2 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-sco
```

Keyframes referenced: `b-bac`, `b-big`, `b-body`, `b-cap1`, `b-cap2`, `b-cap3`, `b-cap4`, `b-cap5`, `b-cap6`, `b-cell`, `b-ch0`, `b-ch1`, `b-ch2`, `b-ch3`, `b-ch4`, `b-ch5`, `b-el0`, `b-el1`, `b-el2`, `b-el3`, `b-el4`, `b-el5`, `b-en0`, `b-en1`, `b-en10`, `b-en11`, `b-en12`, `b-en13`, `b-en2`, `b-en3`, `b-en4`, `b-en5`, `b-en6`, `b-en7`, `b-en8`, `b-en9`, `b-ez0`, `b-ez1`, `b-ez2`, `b-ez3`, `b-ez4`, `b-ez5`, `b-ez6`, `b-ez7`, `b-ez8`, `b-ez9`, `b-ground`, `b-it1`, `b-it2`, `b-it3`, `b-it4`, `b-legs`, `b-lens`, `b-ly1`, `b-ly2`, `b-ly3`, `b-ly4`, `b-ly5`, `b-lyc`, `b-lyt`, `b-neu`, `b-patch`, `b-plant`, `b-prog`, `b-tad`, `b-tag1`, `b-tag3`, `b-tag4`, `b-tag5`, `b-tag6a`, `b-tag6b`, `b-tagm`, `b-tagn`, `b-tail`, `b-tc`, `b-vac`, `ph-blink`, `ph-pulse`

## Lab 1: figure explorer (details + highlighted figure)

Class root: `.lab` | HTML 1315 chars | CSS rules 41

```html
<div class="lab">
  <p class="lab-head"><i></i>اكتشف موقع الجسيمات الحالّة في الخلية</p>
  <details class="pt p1-1" open><summary>جسيم حال</summary><div class="note">حويصلة محاطة بغشاء أحادي الطبقة تحتوي على إنزيمات محلِّلة، وهي المسؤولة عن الهضم داخل الخلية.</div></details>
  <details class="pt p1-2"><summary>جهاز كولجي</summary><div class="note">عُضية درستها في الصفحات السابقة؛ تظهر في الشكل قريبة من الجسيمات الحالّة.</div></details>
  <details class="pt p1-3"><summary>حويصلة كولجي</summary><div class="note">حويصلات صغيرة تنفصل عن جهاز كولجي. <b>إضافة توضيحية:</b> ومن هذه الحويصلات تتكوّن الجسيمات الحالّة.</div></details>
  <details class="pt p1-4"><summary>شبكة بلازمية داخلية ملساء</summary><div class="note">أحد نوعي الشبكة البلازمية الداخلية، سطحها أملس بلا حُبيبات.</div></details>
  <details class="pt p1-5"><summary>شبكة بلازمية داخلية خشنة</summary><div class="note">النوع الآخر، سطحها خشن لوجود حُبيبات عليه.</div></details>
  <div class="fig" role="img" aria-label="الشكل 1-12: الجسيمات الحالّة وموقعها في الخلية"><span class="badge">للاطلاع</span><i class="fh h1"></i><i class="fh h2"></i><i class="fh h3"></i><i class="fh h4"></i><i class="fh h5"></i></div>
  <p class="lab-hint">اضغط على أي اسم ليضيء الجزء في الشكل؛ ويمكنك فتح أكثر من جزء معًا. الشكل (1-12) في الكتاب للاطلاع فقط.</p>
</div>
```

```css
.lesson-custom-scope .lab{display:flex;flex-direction:column;gap:.55rem;background:var(--card);border:1px solid var(--line);border-radius:1.3rem;padding:.9rem;margin:1.2rem 0;box-shadow:0 10px 24px -18px rgba(10,51,47,.5)}
.lesson-custom-scope .lab-head{order:-2;display:flex;align-items:center;gap:.55rem;font-weight:800;font-size:1.05rem;margin:0}
.lesson-custom-scope .lab-head i{flex:none;width:1.1rem;height:1.1rem;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe3a8,#f59e0b 60%,#b45309)}
.lesson-custom-scope .lab-hint{order:5;font-size:.85rem;color:var(--muted);margin:.2rem 0 0;line-height:1.8}
.lesson-custom-scope .pt{margin:0}
.lesson-custom-scope .pt summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:.6rem;min-height:2.9rem;padding:.35rem 1rem;border:1.5px solid var(--line);border-radius:.95rem;font-weight:700;font-size:1rem;background:var(--card);transition:border-color .2s,transform .2s}
.lesson-custom-scope .pt summary::-webkit-details-marker{display:none}
.lesson-custom-scope .pt summary:hover{border-color:var(--teal);transform:translateY(-1px)}
.lesson-custom-scope .pt summary::after{content:"";margin-right:auto;width:.55rem;height:.55rem;border:solid var(--teal);border-width:0 0 2.5px 2.5px;transform:rotate(-45deg);transition:transform .25s}
.lesson-custom-scope .pt summary:focus-visible{outline:3px solid #fbbf24;outline-offset:2px}
.lesson-custom-scope .pt[open] summary{background:linear-gradient(135deg,#0F766E,#0B5A54);color:#fff;border-color:transparent}
.lesson-custom-scope .pt[open] summary::after{border-color:#fff;transform:rotate(135deg)}
.lesson-custom-scope .pt .note{padding:.7rem 1rem .5rem;font-size:1rem;line-height:2;animation:ph-pop .3s ease}
.lesson-custom-scope .fig{order:-1;position:relative;width:100%;padding-bottom:70%;border-radius:1rem;background:#0a2a2a url("data:image/svg+xml,<SPRITE>") center/contain no-repeat;overflow:hidden}
.lesson-custom-scope .fig .fh{position:absolute;border:.22rem solid #fde047;border-radius:50%;box-shadow:0 0 1rem rgba(253,224,71,.95),inset 0 0 .8rem rgba(253,224,71,.6);opacity:0;transition:opacity .3s}
.lesson-custom-scope .fig .h1{left:13%;top:23%;width:20%;height:28%}
.lesson-custom-scope .fig .h2{left:53%;top:19%;width:30%;height:22%;border-radius:1.2rem}
.lesson-custom-scope .fig .h3{left:76%;top:30%;width:15%;height:20%}
.lesson-custom-scope .fig .h4{left:7%;top:67%;width:30%;height:26%;border-radius:1.2rem}
.lesson-custom-scope .fig .h5{left:62%;top:66%;width:28%;height:28%;border-radius:1.2rem}
.lesson-custom-scope .fig .fl{position:absolute;font-size:.78rem;font-weight:700;color:#fde7b0;background:rgba(5,24,26,.78);border-radius:.6rem;padding:0 .5rem;line-height:1.5}
.lesson-custom-scope .fig .badge{position:absolute;right:.5rem;top:.5rem;font-size:.78rem;font-weight:700;color:#3b2100;background:#fbbf24;border-radius:999px;padding:0 .7rem}
.lesson-custom-scope .p1-1[open] ~ .fig .h1{opacity:1}
.lesson-custom-scope .p1-2[open] ~ .fig .h2{opacity:1}
.lesson-custom-scope .p1-3[open] ~ .fig .h3{opacity:1}
.lesson-custom-scope .p1-4[open] ~ .fig .h4{opacity:1}
.lesson-custom-scope .p1-5[open] ~ .fig .h5{opacity:1}
.lesson-custom-scope .pt[open] .ma-i1{animation:ma1 6s ease-in-out infinite}
.lesson-custom-scope .pt[open] .ma-i2{animation:ma2 6s ease-in-out infinite}
.lesson-custom-scope .pt[open] .ma-i3{animation:ma3 6s ease-in-out infinite}
.lesson-custom-scope .pt[open] .ma-ly{animation:ma-g 6s ease-in-out infinite}
.lesson-custom-scope .pt[open] .mb-tail{animation:mb-t 6s ease-in-out infinite}
.lesson-custom-scope .pt[open] .mb-legs{animation:mb-l 6s ease-in-out infinite}
.lesson-custom-scope .pt[open] .mc-c0{animation:mc-d 7s ease-in-out infinite;animation-delay:0.0s}
.lesson-custom-scope .pt[open] .mc-c1{animation:mc-d 7s ease-in-out infinite;animation-delay:0.3s}
.lesson-custom-scope .pt[open] .mc-c2{animation:mc-d 7s ease-in-out infinite;animation-delay:0.7s}
.lesson-custom-scope .pt[open] .mc-c3{animation:mc-d 7s ease-in-out infinite;animation-delay:1.0s}
.lesson-custom-scope .pt[open] .mc-c4{animation:mc-d 7s ease-in-out infinite;animation-delay:1.4s}
.lesson-custom-scope .pt[open] .mc-c5{animation:mc-d 7s ease-in-out infinite;animation-delay:1.8s}
.lesson-custom-scope .pt[open] .md-dot{animation:md-a 6s linear infinite}
.lesson-custom-scope .pt[open] .md-plant{animation:md-p 6s ease-in-out infinite}
```

Keyframes referenced: `ma-g`, `ma1`, `ma2`, `ma3`, `mb-l`, `mb-t`, `mc-d`, `md-a`, `md-p`, `ph-pop`

## Lab 2: function cards with mini-animations

Class root: `.lab` | HTML 1759 chars | CSS rules 55

```html
<div class="lab">
  <p class="lab-head"><i></i>وظائف الجسيمات الحالّة</p>
  <details class="pt"><summary>أ) التخلص من الشوائب</summary><div class="note">تخلّص سايتوبلازم الخلية من بعض الدقائق الغذائية وقطع المايتوكوندريا والأحياء المجهرية وغيرها من الشوائب.</div><div class="mini" role="img" aria-label="الجسيم الحال يبتلع الشوائب"><div class="ma-ly"></div><div class="ma-i1"></div><div class="ma-i2"></div><div class="ma-i3"></div></div></details><details class="pt"><summary>ب) التحول الشكلي</summary><div class="note">تؤدي دورًا مهمًا في التحول الشكلي في الحيوانات، مثل اختفاء ذنب دعموص الضفدع عند تحوله إلى ضفدع بالغ.</div><div class="mini" role="img" aria-label="ذنب الدعموص يختفي"><div class="mb-body"></div><div class="mb-tail"></div><div class="mb-legs"></div></div></details><details class="pt"><summary>ج) تحطيم الخلايا بعد الموت</summary><div class="note">عند موت الكائن الحي تعمل الجسيمات الحالّة على تحطيم الخلايا التي تكوّنه.</div><div class="mini" role="img" aria-label="خلايا تتحطم بعد موت الكائن"><div class="mc-c mc-c0"></div><div class="mc-c mc-c1"></div><div class="mc-c mc-c2"></div><div class="mc-c mc-c3"></div><div class="mc-c mc-c4"></div><div class="mc-c mc-c5"></div></div></details><details class="pt"><summary>د) تدوير العناصر</summary><div class="note">تسهم في تدوير العناصر في الطبيعة من خلال عملية التحلل الذاتي.</div><div class="mini" role="img" aria-label="تدوير العناصر في الطبيعة"><div class="md-ground"></div><div class="md-n md1"><b>الكائن</b></div><div class="md-n md2"><b>التربة</b></div><div class="md-n md3"><b>نبات جديد</b></div><div class="md-dot"></div><div class="md-plant"><i class="a"></i><i class="b"></i></div></div></details>
  <p class="lab-hint">افتح كل وظيفة لتشاهد رسمًا صغيرًا متحركًا يشرحها.</p>
</div>
```

```css
.lesson-custom-scope .lab{display:flex;flex-direction:column;gap:.55rem;background:var(--card);border:1px solid var(--line);border-radius:1.3rem;padding:.9rem;margin:1.2rem 0;box-shadow:0 10px 24px -18px rgba(10,51,47,.5)}
.lesson-custom-scope .lab-head{order:-2;display:flex;align-items:center;gap:.55rem;font-weight:800;font-size:1.05rem;margin:0}
.lesson-custom-scope .lab-head i{flex:none;width:1.1rem;height:1.1rem;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe3a8,#f59e0b 60%,#b45309)}
.lesson-custom-scope .lab-hint{order:5;font-size:.85rem;color:var(--muted);margin:.2rem 0 0;line-height:1.8}
.lesson-custom-scope .pt{margin:0}
.lesson-custom-scope .pt summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:.6rem;min-height:2.9rem;padding:.35rem 1rem;border:1.5px solid var(--line);border-radius:.95rem;font-weight:700;font-size:1rem;background:var(--card);transition:border-color .2s,transform .2s}
.lesson-custom-scope .pt summary::-webkit-details-marker{display:none}
.lesson-custom-scope .pt summary:hover{border-color:var(--teal);transform:translateY(-1px)}
.lesson-custom-scope .pt summary::after{content:"";margin-right:auto;width:.55rem;height:.55rem;border:solid var(--teal);border-width:0 0 2.5px 2.5px;transform:rotate(-45deg);transition:transform .25s}
.lesson-custom-scope .pt summary:focus-visible{outline:3px solid #fbbf24;outline-offset:2px}
.lesson-custom-scope .pt[open] summary{background:linear-gradient(135deg,#0F766E,#0B5A54);color:#fff;border-color:transparent}
.lesson-custom-scope .pt[open] summary::after{border-color:#fff;transform:rotate(135deg)}
.lesson-custom-scope .pt .note{padding:.7rem 1rem .5rem;font-size:1rem;line-height:2;animation:ph-pop .3s ease}
.lesson-custom-scope .mini{position:relative;width:40em;height:16em;font-size:min(calc((100vw - 6rem)/40),.82rem);margin:.5rem auto .3rem;background:radial-gradient(circle at 50% 45%,#14524d,#06201f);border-radius:1em;overflow:hidden;direction:ltr}
.lesson-custom-scope .mini>*{position:absolute}
.lesson-custom-scope .mini b{font-weight:700;direction:rtl;font-size:1.5em;color:#fde7b0}
.lesson-custom-scope .ma-ly{left:17.5em;top:5.5em;width:5em;height:5em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe3a8,#f59e0b 60%,#b45309);border:.2em solid #7c3a06;box-shadow:0 0 .6em rgba(245,158,11,.5)}
.lesson-custom-scope .ma-i1{left:4em;top:2em;width:2em;height:2em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3b0,#e8b923)}
.lesson-custom-scope .ma-i2{left:31em;top:11em;width:5em;height:2.4em;border-radius:50%;background:linear-gradient(180deg,#ffc07a,#e57f25);border:.15em solid #a65a12}
.lesson-custom-scope .ma-i3{left:5em;top:11.5em;width:4.4em;height:1.8em;border-radius:1em;background:linear-gradient(180deg,#d9f99d,#65a30d)}
.lesson-custom-scope .mb-body{left:6em;top:3.2em;width:14em;height:9em;background:url("data:image/svg+xml,<SPRITE>") center/contain no-repeat}
.lesson-custom-scope .mb-tail{left:17.6em;top:5.4em;width:17em;height:5.4em;background:url("data:image/svg+xml,<SPRITE>") center/contain no-repeat;transform-origin:0 50%}
.lesson-custom-scope .mb-legs{left:9em;top:10.6em;width:8em;height:5.4em;background:url("data:image/svg+xml,<SPRITE>") center/contain no-repeat;opacity:0}
.lesson-custom-scope .mc-c{width:4.6em;height:4.6em;border-radius:50%;top:5.7em;background:radial-gradient(circle at 38% 30%,#e3f8ef,#86d3bb);border:.2em solid #2c9a83}
.lesson-custom-scope .mc-c::after{content:"";position:absolute;left:1.5em;top:1.5em;width:1.4em;height:1.4em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe3a8,#f59e0b);border:.1em solid #7c3a06}
.lesson-custom-scope .md-n{width:8em;height:3.2em;border-radius:1.6em;border:.15em solid rgba(255,255,255,.5);background:rgba(255,255,255,.08);display:flex;align-items:center;justify-content:center}
.lesson-custom-scope .md-dot{left:3.4em;top:3.6em;width:1.6em;height:1.6em;border-radius:50%;background:#fbbf24;box-shadow:0 0 .8em #fbbf24}
.lesson-custom-scope .md-plant{left:34em;top:8.4em;width:2em;height:4em;transform-origin:50% 100%}
.lesson-custom-scope .md-plant i{position:absolute;background:linear-gradient(90deg,#3f8a2d,#7ac255)}
.lesson-custom-scope .md-plant .a{left:.8em;bottom:0;width:.5em;height:3.4em;border-radius:.3em}
.lesson-custom-scope .md-plant .b{left:1.2em;top:.4em;width:2.6em;height:1.5em;border-radius:100% 0 100% 0}
.lesson-custom-scope .md-ground{left:0;top:12.6em;width:40em;height:3.4em;background:linear-gradient(180deg,#6b4423,#3b2411)}
.lesson-custom-scope .pt[open] .ma-i1{animation:ma1 6s ease-in-out infinite}
.lesson-custom-scope .pt[open] .ma-i2{animation:ma2 6s ease-in-out infinite}
.lesson-custom-scope .pt[open] .ma-i3{animation:ma3 6s ease-in-out infinite}
.lesson-custom-scope .pt[open] .ma-ly{animation:ma-g 6s ease-in-out infinite}
.lesson-custom-scope .pt[open] .mb-tail{animation:mb-t 6s ease-in-out infinite}
.lesson-custom-scope .pt[open] .mb-legs{animation:mb-l 6s ease-in-out infinite}
.lesson-custom-scope .pt[open] .mc-c0{animation:mc-d 7s ease-in-out infinite;animation-delay:0.0s}
.lesson-custom-scope .pt[open] .mc-c1{animation:mc-d 7s ease-in-out infinite;animation-delay:0.3s}
.lesson-custom-scope .pt[open] .mc-c2{animation:mc-d 7s ease-in-out infinite;animation-delay:0.7s}
.lesson-custom-scope .pt[open] .mc-c3{animation:mc-d 7s ease-in-out infinite;animation-delay:1.0s}
.lesson-custom-scope .pt[open] .mc-c4{animation:mc-d 7s ease-in-out infinite;animation-delay:1.4s}
.lesson-custom-scope .pt[open] .mc-c5{animation:mc-d 7s ease-in-out infinite;animation-delay:1.8s}
.lesson-custom-scope .pt[open] .md-dot{animation:md-a 6s linear infinite}
.lesson-custom-scope .pt[open] .md-plant{animation:md-p 6s ease-in-out infinite}
.lesson-custom-scope .mc-c0{left:2.2em}
.lesson-custom-scope .mc-c1{left:8.5em}
.lesson-custom-scope .mc-c2{left:14.8em}
.lesson-custom-scope .mc-c3{left:21.1em}
.lesson-custom-scope .mc-c4{left:27.4em}
.lesson-custom-scope .mc-c5{left:33.7em}
.lesson-custom-scope .md1{left:2em;top:2.6em}
.lesson-custom-scope .md2{left:16em;top:7.6em}
.lesson-custom-scope .md3{left:30em;top:2.6em}
```

Keyframes referenced: `ma-g`, `ma1`, `ma2`, `ma3`, `mb-l`, `mb-t`, `mc-d`, `md-a`, `md-p`, `ph-pop`

## Predict-first box

Class root: `.lab` | HTML 745 chars | CSS rules 11

```html
<div class="lab"><p class="lab-head"><i></i>توقّع أولًا ثم اكتشف</p>
  <p class="lab-q">ماذا يحدث لو تحرّرت الإنزيمات من الجسيمات الحالّة إلى سايتوبلازم الخلية؟ اختر توقعك:</p>
  <details class="ph-det no"><summary>1) تتضاعف الخلية</summary><div class="bd">ليس هذا ما يحدث. تحرر الإنزيمات لا يؤدي إلى انقسام الخلية، بل إلى هضم محتواها.</div></details>
  <details class="ph-det ok"><summary>2) يُهضم محتوى السايتوبلازم وتموت الخلية</summary><div class="bd">إجابة صحيحة! تُهضم الجزيئات الكبيرة في السايتوبلازم وتموت الخلية، وتسمى هذه العملية التحلل الذاتي.</div></details>
  <details class="ph-det no"><summary>3) لا يحدث شيء</summary><div class="bd">ليس صحيحًا. الإنزيمات المحلِّلة تهضم ما حولها عندما تتحرر في السايتوبلازم.</div></details></div>
```

```css
.lesson-custom-scope .lab{display:flex;flex-direction:column;gap:.55rem;background:var(--card);border:1px solid var(--line);border-radius:1.3rem;padding:.9rem;margin:1.2rem 0;box-shadow:0 10px 24px -18px rgba(10,51,47,.5)}
.lesson-custom-scope .lab-head{order:-2;display:flex;align-items:center;gap:.55rem;font-weight:800;font-size:1.05rem;margin:0}
.lesson-custom-scope .lab-head i{flex:none;width:1.1rem;height:1.1rem;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe3a8,#f59e0b 60%,#b45309)}
.lesson-custom-scope .lab-q{font-weight:700;margin:.1rem 0 .1rem;font-size:1.02rem;line-height:1.9}
.lesson-custom-scope .ph-det{background:var(--card);border:1px solid var(--line);border-radius:1.1rem;margin:.6rem 0;overflow:hidden}
.lesson-custom-scope .ph-det summary{cursor:pointer;padding:.7rem 1rem;font-weight:700;font-size:1rem;list-style:none;min-height:2.9rem;display:flex;align-items:center}
.lesson-custom-scope .ph-det summary::-webkit-details-marker{display:none}
.lesson-custom-scope .ph-det[open] summary{background:rgba(15,118,110,.1)}
.lesson-custom-scope .ph-det .bd{padding:.4rem 1rem .8rem;font-size:1rem}
.lesson-custom-scope .ph-det.ok[open] summary{background:rgba(22,163,74,.15)}
.lesson-custom-scope .ph-det.no[open] summary{background:rgba(220,38,38,.1)}
```

## Lab 3: stages (details + figure)

Class root: `.lab` | HTML 1017 chars | CSS rules 45

```html
<div class="lab">
  <p class="lab-head"><i></i>مراحل تحول الدعموص إلى ضفدع</p>
  <details class="pt s1" open><summary>1) دعموص بذنب كامل</summary><div class="note">للدعموص ذنب يسبح به، وخلايا الذنب سليمة وجسيماتها الحالّة ساكنة داخلها.</div></details>
  <details class="pt s2"><summary>2) يتقلص الذنب ويظهر الطرفان الخلفيان</summary><div class="note">تتحرر الإنزيمات من الجسيمات الحالّة إلى سايتوبلازم خلايا الذنب، فتبدأ بهضم محتواها.</div></details>
  <details class="pt s3"><summary>3) ضفدع بالغ بلا ذنب</summary><div class="note">يُهضم محتوى الخلايا من الجزيئات الكبيرة فتموت: وهذا هو التحلل الذاتي، فيختفي الذنب.</div></details>
  <div class="fig3" role="img" aria-label="تحول الدعموص إلى ضفدع وخلية من الذنب تتحلل ذاتيًا"><div class="f-body"></div><div class="f-tail"></div><div class="f-legs"></div><div class="f-lens"></div><div class="f-cell"></div><div class="f-ly"></div><div class="f-en"></div></div>
  <p class="lab-hint">افتح المرحلة الثانية ثم الثالثة وراقب الذنب والخلية في المنظار المكبِّر.</p>
</div>
```

```css
.lesson-custom-scope .lab{display:flex;flex-direction:column;gap:.55rem;background:var(--card);border:1px solid var(--line);border-radius:1.3rem;padding:.9rem;margin:1.2rem 0;box-shadow:0 10px 24px -18px rgba(10,51,47,.5)}
.lesson-custom-scope .lab-head{order:-2;display:flex;align-items:center;gap:.55rem;font-weight:800;font-size:1.05rem;margin:0}
.lesson-custom-scope .lab-head i{flex:none;width:1.1rem;height:1.1rem;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe3a8,#f59e0b 60%,#b45309)}
.lesson-custom-scope .lab-hint{order:5;font-size:.85rem;color:var(--muted);margin:.2rem 0 0;line-height:1.8}
.lesson-custom-scope .pt{margin:0}
.lesson-custom-scope .pt summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:.6rem;min-height:2.9rem;padding:.35rem 1rem;border:1.5px solid var(--line);border-radius:.95rem;font-weight:700;font-size:1rem;background:var(--card);transition:border-color .2s,transform .2s}
.lesson-custom-scope .pt summary::-webkit-details-marker{display:none}
.lesson-custom-scope .pt summary:hover{border-color:var(--teal);transform:translateY(-1px)}
.lesson-custom-scope .pt summary::after{content:"";margin-right:auto;width:.55rem;height:.55rem;border:solid var(--teal);border-width:0 0 2.5px 2.5px;transform:rotate(-45deg);transition:transform .25s}
.lesson-custom-scope .pt summary:focus-visible{outline:3px solid #fbbf24;outline-offset:2px}
.lesson-custom-scope .pt[open] summary{background:linear-gradient(135deg,#0F766E,#0B5A54);color:#fff;border-color:transparent}
.lesson-custom-scope .pt[open] summary::after{border-color:#fff;transform:rotate(135deg)}
.lesson-custom-scope .pt .note{padding:.7rem 1rem .5rem;font-size:1rem;line-height:2;animation:ph-pop .3s ease}
.lesson-custom-scope .fig3{order:-1;position:relative;width:100%;height:16rem;border-radius:1rem;overflow:hidden;background:radial-gradient(circle at 50% 45%,#14524d,#06201f);direction:ltr}
.lesson-custom-scope .fig3>*{position:absolute}
.lesson-custom-scope .f-body{left:8%;top:30%;width:9rem;height:6.1rem;background:url("data:image/svg+xml,<SPRITE>") center/contain no-repeat}
.lesson-custom-scope .f-tail{left:calc(8% + 7.5rem);top:calc(30% + 1.4rem);width:10rem;height:3.3rem;background:url("data:image/svg+xml,<SPRITE>") center/contain no-repeat;transform-origin:0 50%;transition:transform .8s ease}
.lesson-custom-scope .f-legs{left:calc(8% + 1.6rem);top:calc(30% + 4.5rem);width:5.4rem;height:3.7rem;background:url("data:image/svg+xml,<SPRITE>") center/contain no-repeat;opacity:0;transform:scale(.4);transform-origin:50% 0;transition:opacity .6s,transform .6s}
.lesson-custom-scope .f-lens{right:4%;top:8%;width:7.4rem;height:7.4rem;border-radius:50%;border:.28rem solid #cfeee6;background:radial-gradient(circle at 40% 35%,#173f3b,#0a2724)}
.lesson-custom-scope .f-cell{right:calc(4% + 1.2rem);top:calc(8% + 1.2rem);width:5rem;height:5rem;border-radius:50%;background:radial-gradient(circle at 38% 30%,#e3f8ef,#86d3bb);border:.15rem solid #2c9a83;transition:opacity .8s,transform .8s}
.lesson-custom-scope .f-ly{right:calc(4% + 2.4rem);top:calc(8% + 3.1rem);width:1.1rem;height:1.1rem;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe3a8,#f59e0b);border:.07rem solid #7c3a06;z-index:2}
.lesson-custom-scope .f-en{right:calc(4% + 2.75rem);top:calc(8% + 3.45rem);width:.5rem;height:.5rem;border-radius:50%;background:#7c3a06;box-shadow:-1.5rem -.2rem 0 #7c3a06,.2rem 1.6rem 0 #7c3a06,1.4rem -.6rem 0 #7c3a06,-.6rem -1.7rem 0 #7c3a06,1rem 1.3rem 0 #7c3a06,-1.4rem 1rem 0 #7c3a06;opacity:0;transition:opacity .6s,transform .8s;z-index:3}
.lesson-custom-scope .fig3 .cap{left:.6rem;bottom:.4rem;font-size:.82rem;color:#fde7b0;direction:rtl}
.lesson-custom-scope .s2[open] ~ .fig3 .f-tail{transform:scaleX(.45)}
.lesson-custom-scope .s2[open] ~ .fig3 .f-legs{opacity:1;transform:none}
.lesson-custom-scope .s2[open] ~ .fig3 .f-cell{opacity:1}
.lesson-custom-scope .s2[open] ~ .fig3 .f-en{opacity:1;transform:scale(1.25)}
.lesson-custom-scope .s3[open] ~ .fig3 .f-tail{transform:scaleX(0)}
.lesson-custom-scope .s3[open] ~ .fig3 .f-legs{opacity:1;transform:none}
.lesson-custom-scope .s3[open] ~ .fig3 .f-cell{opacity:.3;transform:scale(.8)}
.lesson-custom-scope .s3[open] ~ .fig3 .f-en{opacity:1;transform:scale(1.9)}
.lesson-custom-scope .pt[open] .ma-i1{animation:ma1 6s ease-in-out infinite}
.lesson-custom-scope .pt[open] .ma-i2{animation:ma2 6s ease-in-out infinite}
.lesson-custom-scope .pt[open] .ma-i3{animation:ma3 6s ease-in-out infinite}
.lesson-custom-scope .pt[open] .ma-ly{animation:ma-g 6s ease-in-out infinite}
.lesson-custom-scope .pt[open] .mb-tail{animation:mb-t 6s ease-in-out infinite}
.lesson-custom-scope .pt[open] .mb-legs{animation:mb-l 6s ease-in-out infinite}
.lesson-custom-scope .pt[open] .mc-c0{animation:mc-d 7s ease-in-out infinite;animation-delay:0.0s}
.lesson-custom-scope .pt[open] .mc-c1{animation:mc-d 7s ease-in-out infinite;animation-delay:0.3s}
.lesson-custom-scope .pt[open] .mc-c2{animation:mc-d 7s ease-in-out infinite;animation-delay:0.7s}
.lesson-custom-scope .pt[open] .mc-c3{animation:mc-d 7s ease-in-out infinite;animation-delay:1.0s}
.lesson-custom-scope .pt[open] .mc-c4{animation:mc-d 7s ease-in-out infinite;animation-delay:1.4s}
.lesson-custom-scope .pt[open] .mc-c5{animation:mc-d 7s ease-in-out infinite;animation-delay:1.8s}
.lesson-custom-scope .pt[open] .md-dot{animation:md-a 6s linear infinite}
.lesson-custom-scope .pt[open] .md-plant{animation:md-p 6s ease-in-out infinite}
```

Keyframes referenced: `ma-g`, `ma1`, `ma2`, `ma3`, `mb-l`, `mb-t`, `mc-d`, `md-a`, `md-p`, `ph-pop`

## Practice banner

Class root: `.ph-practice` | HTML 117 chars | CSS rules 3

```html
<section class="ph-practice"><b>اختبر نفسك</b><span>الأسئلة تأتي هنا في النهاية، بعد أن شاهدت وجرّبت</span></section>
```

```css
.lesson-custom-scope .ph-practice{text-align:center;margin:3rem 0 1.2rem;padding:1.5rem 1rem;border-radius:1.3rem;color:#fff;background:linear-gradient(120deg,#0A332F,#0F766E 60%,#B45309)}
.lesson-custom-scope .ph-practice b{display:block;font-size:1.35rem;font-weight:800;margin:0 0 .15rem}
.lesson-custom-scope .ph-practice span{font-size:.95rem;opacity:.95}
```

## Closing banner

Class root: `.ph-closing` | HTML 114 chars | CSS rules 3

```html
<footer class="ph-closing"><b>أحسنت! أنهيت درس الجسيمات الحالّة</b><span>الدرس التالي: هيكل الخلية</span></footer>
```

```css
.lesson-custom-scope .ph-closing{text-align:center;margin-top:2.4rem;padding:1.9rem 1.2rem;border-radius:1.3rem;color:#fff;background:linear-gradient(120deg,#0A332F,#0F766E 55%,#B45309)}
.lesson-custom-scope .ph-closing b{display:block;font-size:1.2rem;font-weight:800;margin-bottom:.25rem}
.lesson-custom-scope .ph-closing span{font-size:.92rem;opacity:.95}
```
