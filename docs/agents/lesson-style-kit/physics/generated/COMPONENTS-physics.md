# Component catalogue: Physics (reference: section 2-1, lesson-g12-phys-1-1-03)

Each entry = the exact HTML from the reference lesson (Arabic text is that lesson's content; the STRUCTURE and CLASS NAMES are the standard) + every CSS rule that targets its classes. `<SPRITE>` = an inline SVG data URI defined in the generator source.

## Hero

Class root: `.ph-hero` | HTML 592 chars | CSS rules 13

```html
<header class="ph-hero">
    <div class="ph-badge">الفصل الأول &middot; القسم 2-1</div>
    <h1 class="ph-title">المتسعة ذات الصفيحتين المتوازيتين</h1>
    <p class="ph-sub">شاهد، جرّب، ثم اشحنها بنفسك</p>
    <div class="ph-art" aria-hidden="true"><span class="hp pos"><i>+</i><i>+</i><i>+</i><i>+</i></span><span class="hg"><b></b><b></b><b></b><b></b></span><span class="hp neg"><i>&minus;</i><i>&minus;</i><i>&minus;</i><i>&minus;</i></span></div>
    <div class="ph-meta"><span>&#9201; 30 دقيقة</span><span>&#128214; ص 8</span><span>&#127918; 3 تجارب + 18 نشاطًا</span></div>
  </header>
```

```css
.lesson-custom-scope .ph-hero{position:relative;overflow:hidden;text-align:center;color:#fff;padding:2.3rem 1.2rem 1.8rem;border-radius:1.6rem;margin:1rem 0 1.4rem;background:radial-gradient(circle at 12% 12%,rgba(255,154,92,.38),transparent 38%),radial-gradient(circle at 90% 90%,rgba(90,162,255,.42),transparent 42%),linear-gradient(135deg,#0B1D4D 0%,#14409C 55%,#1F6FEB 100%);box-shadow:0 18px 40px -18px rgba(11,29,77,.65)}
.lesson-custom-scope .ph-badge{display:inline-block;font-size:.76rem;padding:.3rem .9rem;border-radius:999px;margin-bottom:.8rem;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.35)}
.lesson-custom-scope .ph-title{font-size:2rem;font-weight:800;line-height:1.35;margin:0 0 .45rem}
.lesson-custom-scope .ph-sub{font-size:.95rem;opacity:.94;max-width:30rem;margin:0 auto 1.1rem}
.lesson-custom-scope .ph-art{display:flex;align-items:center;justify-content:center;gap:.45rem;height:5.2rem;margin:0 0 1rem}
.lesson-custom-scope .ph-art .hp{width:2.1rem;height:100%;border-radius:.5rem;display:flex;flex-direction:column;align-items:center;justify-content:space-around;color:#fff;font-weight:800;font-size:1rem;animation:ph-glow 2.8s ease-in-out infinite}
.lesson-custom-scope .ph-art .pos{background:linear-gradient(180deg,#FFA469,#E8622C);box-shadow:0 0 22px rgba(232,98,44,.6)}
.lesson-custom-scope .ph-art .neg{background:linear-gradient(180deg,#6FB0FF,#1F6FEB);box-shadow:0 0 22px rgba(31,111,235,.7);animation-delay:-1.4s}
.lesson-custom-scope .ph-art .hp i{font-style:normal;line-height:1}
.lesson-custom-scope .ph-art .hg{width:7rem;height:100%;display:flex;flex-direction:column;justify-content:space-around}
.lesson-custom-scope .ph-art .hg b{display:block;height:3px;border-radius:2px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.95) 0 .5rem,transparent .5rem .9rem);background-size:.9rem 3px;animation:ph-flow 1s linear infinite}
.lesson-custom-scope .ph-ar .ph-art .hg b{animation-direction:reverse}
.lesson-custom-scope .ph-meta{display:flex;gap:1.1rem;justify-content:center;font-size:.82rem;flex-wrap:wrap}
```

Keyframes referenced: `ph-flow`, `ph-glow`

## Objectives

Class root: `.ph-objectives` | HTML 336 chars | CSS rules 5

```html
<section class="ph-objectives">
    <h2 class="ph-eyebrow">بنهاية هذا الدرس ستكون قادرًا على</h2>
    <ul class="ph-obj"><li>وصف المتسعة ذات الصفيحتين المتوازيتين وأجزائها (A و d)</li><li>شرح كيف تُشحن بالبطارية، ولماذا الشحنتان متساويتان ومختلفتان</li><li>معرفة متى يكون المجال بين الصفيحتين منتظمًا ورمز المتسعة</li></ul>
  </section>
```

```css
.lesson-custom-scope .ph-objectives{background:var(--card);border:1px solid var(--line);border-radius:1.1rem;padding:1.1rem 1.3rem;margin:1.2rem 0}
.lesson-custom-scope .ph-eyebrow{font-size:.78rem;color:var(--muted);margin:0 0 .6rem;font-weight:700}
.lesson-custom-scope .ph-obj{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:.45rem;font-size:.95rem}
.lesson-custom-scope .ph-obj li{padding-inline-start:1.6rem;position:relative}
.lesson-custom-scope .ph-obj li::before{content:"\26A1";position:absolute;inset-inline-start:0;color:var(--pos)}
```

## Section heading

Class root: `.ph-sec` | HTML 227 chars | CSS rules 8

```html
<section class="ph-sec">
    <div class="ph-sec-head"><span class="ph-num">01</span><h2 class="ph-h2">تعرّف على الأجزاء</h2></div>
    <div class="ph-tags"><span class="ph-tag book">&#128214; من الكتاب</span></div>
  </section>
```

```css
.lesson-custom-scope .ph-sec{margin:2.4rem 0 .8rem}
.lesson-custom-scope .ph-sec-head{display:flex;align-items:center;gap:.75rem;margin-bottom:.45rem}
.lesson-custom-scope .ph-num{flex:none;width:2.4rem;height:2.4rem;border-radius:.8rem;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:.9rem;background:linear-gradient(135deg,var(--pos),var(--neg))}
.lesson-custom-scope .ph-h2{font-size:1.22rem;font-weight:800;margin:0;line-height:1.4}
.lesson-custom-scope .ph-tags{display:flex;gap:.4rem;flex-wrap:wrap;margin:0 0 .7rem}
.lesson-custom-scope .ph-tag{font-size:.7rem;font-weight:700;padding:.15rem .65rem;border-radius:999px}
.lesson-custom-scope .ph-tag.book{background:rgba(31,111,235,.1);color:var(--negd)}
.lesson-custom-scope .ph-tag.extra{background:rgba(232,98,44,.12);color:var(--posd)}
```

## Video player (50 s CSS movie)

Class root: `.ph-cine` | HTML 3995 chars | CSS rules 236

```html
<section class="ph-cine">
  <div class="ph-cine-top"><span class="ph-rec"></span><b>فيديو تفاعلي: كيف تُشحن المتسعة؟</b><span class="ph-dur">50 ث</span></div>
  <details class="ph-pausebtn"><summary aria-label="إيقاف أو تشغيل"></summary></details>
  <div class="ph-cine-screen"><div class="s-st" role="img" aria-label="رسم متحرك يوضح شحن المتسعة بالبطارية"><div class="s-pl a"></div><div class="s-pl b"></div><div class="s-glow a"></div><div class="s-glow b"></div><div class="s-lb a"><b>a</b></div><div class="s-lb b"><b>b</b></div><div class="s-ch a"><i><b class="n">&plusmn;</b><b class="c">+</b></i><i><b class="n">&plusmn;</b><b class="c">+</b></i><i><b class="n">&plusmn;</b><b class="c">+</b></i><i><b class="n">&plusmn;</b><b class="c">+</b></i><i><b class="n">&plusmn;</b><b class="c">+</b></i><i><b class="n">&plusmn;</b><b class="c">+</b></i><i><b class="n">&plusmn;</b><b class="c">+</b></i><i><b class="n">&plusmn;</b><b class="c">+</b></i><i><b class="n">&plusmn;</b><b class="c">+</b></i></div><div class="s-ch b"><i><b class="n">&plusmn;</b><b class="c">&minus;</b></i><i><b class="n">&plusmn;</b><b class="c">&minus;</b></i><i><b class="n">&plusmn;</b><b class="c">&minus;</b></i><i><b class="n">&plusmn;</b><b class="c">&minus;</b></i><i><b class="n">&plusmn;</b><b class="c">&minus;</b></i><i><b class="n">&plusmn;</b><b class="c">&minus;</b></i><i><b class="n">&plusmn;</b><b class="c">&minus;</b></i><i><b class="n">&plusmn;</b><b class="c">&minus;</b></i><i><b class="n">&plusmn;</b><b class="c">&minus;</b></i></div><div class="s-f"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="s-E"><b>E</b></div><div class="s-d"><i class="ln"></i><i class="t1"></i><i class="t2"></i><b class="tx">d</b></div><div class="s-ins"><b>عازل</b></div><div class="s-q a"><b>⁦+Q⁩</b></div><div class="s-q b"><b>&minus;Q</b></div><div class="s-bat"><b class="p">+</b><b class="t">بطارية</b><b class="m">&minus;</b></div><i class="s-tp"></i><i class="s-tm"></i><i class="s-w s-w1"></i><i class="s-w s-w2"></i><i class="s-w s-w3"></i><i class="s-w s-w4"></i><i class="s-w s-w5"></i><i class="s-w s-w6"></i><div class="s-fl t"><b class="s-e">&minus;</b><b class="s-e">&minus;</b><b class="s-e">&minus;</b><b class="s-e">&minus;</b><b class="s-e">&minus;</b></div><div class="s-fl b"><b class="s-e">&minus;</b><b class="s-e">&minus;</b><b class="s-e">&minus;</b><b class="s-e">&minus;</b><b class="s-e">&minus;</b></div><div class="s-net"><b>⁦+Q⁩ + (&minus;Q) = 0</b></div><div class="s-sm"><i class="l1"></i><i class="p1"></i><i class="p2"></i><i class="l2"></i></div></div><div class="ph-subs" aria-live="off"><p class="c1">صفيحتان موصلتان مستويتان ومتوازيتان بينهما عازل — مساحة كل منهما A والبعد بينهما d.</p><p class="c2">في البداية تكون الصفيحتان غير مشحونتين.</p><p class="c3">نربط الصفيحة a بالقطب الموجب للبطارية، والصفيحة b بالقطب السالب.</p><p class="c4">تنتقل الإلكترونات عبر البطارية، فتظهر على a شحنة موجبة ⁦+Q⁩ وعلى b شحنة سالبة ⁦−Q⁩، متساويتان مقدارًا ومختلفتان نوعًا.</p><p class="c5">ينشأ بين الصفيحتين مجال كهربائي E، خطوطه من الصفيحة الموجبة إلى السالبة.</p><p class="c6">صافي الشحنة على الصفيحتين يساوي صفرًا. ويُرمز للمتسعة في الدوائر بخطين متوازيين.</p></div></div>
  <div class="ph-cine-bar"><div class="ph-prog"><i></i></div></div>
  <div class="ph-chips6"><span>الأجزاء</span><span>قبل الشحن</span><span>التوصيل</span><span>الشحنات</span><span>المجال</span><span>الرمز</span></div>
  <ol class="ph-script"><li>صفيحتان موصلتان مستويتان ومتوازيتان بينهما عازل — مساحة كل منهما A والبعد بينهما d.</li><li>في البداية تكون الصفيحتان غير مشحونتين.</li><li>نربط الصفيحة a بالقطب الموجب للبطارية، والصفيحة b بالقطب السالب.</li><li>تنتقل الإلكترونات عبر البطارية، فتظهر على a شحنة موجبة ⁦+Q⁩ وعلى b شحنة سالبة ⁦−Q⁩، متساويتان مقدارًا ومختلفتان نوعًا.</li><li>ينشأ بين الصفيحتين مجال كهربائي E، خطوطه من الصفيحة الموجبة إلى السالبة.</li><li>صافي الشحنة على الصفيحتين يساوي صفرًا. ويُرمز للمتسعة في الدوائر بخطين متوازيين.</li></ol>
</section>
```

```css
.lesson-custom-scope .s-st{position:relative;width:60em;height:34em;margin:0 auto;font-size:min(calc((100vw - 4.2rem)/60),.66rem);color:#fff;direction:ltr;border-radius:1.2em;overflow:hidden;background:radial-gradient(circle at 18% 8%,#22357a 0,#0c1738 55%,#080f26 100%);line-height:1.2}
.lesson-custom-scope .s-st::before{content:"";position:absolute;inset:0;background:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px) 0 0/2.5em 2.5em,linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px) 0 0/2.5em 2.5em}
.lesson-custom-scope .s-st>*{position:absolute}
.lesson-custom-scope .s-st b,.lesson-custom-scope .s-st i,.lesson-custom-scope .s-st u{font-style:normal;font-weight:700;text-decoration:none}
.lesson-custom-scope .s-pl{left:16em;width:36em;height:2.4em;border-radius:.5em;background:linear-gradient(180deg,#f6f9ff,#b3bfdc 55%,#8190b8);box-shadow:0 .3em 1em rgba(0,0,0,.45),inset 0 .1em 0 #fff}
.lesson-custom-scope .s-pl.a{top:9em}
.lesson-custom-scope .s-pl.b{top:22.6em}
.lesson-custom-scope .s-glow,.lesson-custom-scope .s-hl{left:16em;width:36em;height:2.4em;border-radius:.5em;opacity:1;pointer-events:none}
.lesson-custom-scope .s-glow.a{top:9em;box-shadow:0 0 1.6em .3em rgba(255,122,61,.75)}
.lesson-custom-scope .s-glow.b{top:22.6em;box-shadow:0 0 1.6em .3em rgba(59,134,255,.8)}
.lesson-custom-scope .s-hl.a{top:8.8em}
.lesson-custom-scope .s-hl.b{top:22.4em}
.lesson-custom-scope .s-lb{width:2.6em;height:2.6em;border-radius:50%;background:rgba(255,255,255,.14);border:.15em solid rgba(255,255,255,.55);display:flex;align-items:center;justify-content:center;left:11.6em}
.lesson-custom-scope .s-lb b{font-size:1.9em;line-height:1;transition:transform .3s}
.lesson-custom-scope .s-lb.a{top:9.1em}
.lesson-custom-scope .s-lb.b{top:22.7em}
.lesson-custom-scope .s-ch{left:16em;width:36em;height:2.2em;display:flex;justify-content:space-around;padding:0 .9em;box-sizing:border-box}
.lesson-custom-scope .s-ch.a{top:9.1em}
.lesson-custom-scope .s-ch.b{top:22.7em}
.lesson-custom-scope .s-ch i{position:relative;width:2.2em;height:2.2em;display:block}
.lesson-custom-scope .s-ch i b{position:absolute;inset:0;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:1.55em;line-height:1}
.lesson-custom-scope .s-ch i .n{opacity:0;background:rgba(255,255,255,.12);border:.06em solid rgba(255,255,255,.3);color:#aebbe6;font-size:1.25em}
.lesson-custom-scope .s-ch.a i .c{background:radial-gradient(circle at 35% 30%,#ffc29a,#ff7a3d 55%,#c44a14);box-shadow:0 0 .9em rgba(255,122,61,.85)}
.lesson-custom-scope .s-ch.b i .c{background:radial-gradient(circle at 35% 30%,#a9ccff,#3b86ff 55%,#1a4fb3);box-shadow:0 0 .9em rgba(59,134,255,.9)}
.lesson-custom-scope .s-q{left:53em;width:6.5em;height:2.2em}
.lesson-custom-scope .s-q b{display:block;font-size:2.1em;line-height:1;transition:transform .4s}
.lesson-custom-scope .s-q.a{top:9.1em;color:#ff9a63}
.lesson-custom-scope .s-q.b{top:22.7em;color:#6aa7ff}
.lesson-custom-scope .s-f{left:16em;top:11.4em;width:36em;height:11.2em;display:flex;justify-content:space-around;padding:0 1.5em;box-sizing:border-box}
.lesson-custom-scope .s-f i{position:relative;display:block;width:.32em;height:100%;border-radius:1em;background:linear-gradient(180deg,rgba(53,208,127,.15),#35d07f)}
.lesson-custom-scope .s-f i::after{content:"";position:absolute;bottom:-.1em;left:50%;margin-left:-.55em;border:.55em solid transparent;border-top:.9em solid #35d07f;border-bottom:0}
.lesson-custom-scope .s-E{left:34.2em;top:15.4em;background:#0c1738;border-radius:.4em;padding:0 .4em}
.lesson-custom-scope .s-E b{font-size:2.4em;color:#35d07f;font-family:Georgia,serif;font-style:italic;text-shadow:0 0 .6em rgba(53,208,127,.8)}
.lesson-custom-scope .s-d{left:54.6em;top:11.4em;height:11.2em;width:4em}
.lesson-custom-scope .s-d .ln{position:absolute;left:1em;top:0;bottom:0;width:.25em;background:#ffd166}
.lesson-custom-scope .s-d .t1,.lesson-custom-scope .s-d .t2{position:absolute;left:.35em;width:1.55em;height:.25em;background:#ffd166}
.lesson-custom-scope .s-d .t1{top:0}
.lesson-custom-scope .s-d .t2{bottom:0}
.lesson-custom-scope .s-d .tx{position:absolute;left:1.7em;top:50%;margin-top:-1.4em;font-size:2.2em;color:#ffd166;font-family:Georgia,serif;font-style:italic}
.lesson-custom-scope .s-ins{left:24em;top:14.7em;width:20em;height:5.6em;border:.2em dashed rgba(255,255,255,.55);border-radius:1em;display:flex;align-items:center;justify-content:center;opacity:0}
.lesson-custom-scope .s-ins b{font-size:2em;color:#dbe4ff;direction:rtl}
.lesson-custom-scope .s-bat{left:3em;top:11em;width:11em;height:12em;border-radius:1.2em;overflow:hidden;background:linear-gradient(90deg,#252d4d,#3c4876 50%,#252d4d);box-shadow:0 .4em 1.2em rgba(0,0,0,.5),inset 0 0 0 .15em rgba(255,255,255,.12)}
.lesson-custom-scope .s-bat::before{content:"";position:absolute;left:0;right:0;top:0;height:3.3em;background:linear-gradient(180deg,#ff8a50,#e8622c)}
.lesson-custom-scope .s-bat::after{content:"";position:absolute;left:0;right:0;bottom:0;height:3.3em;background:linear-gradient(180deg,#4b92ff,#1f6feb)}
.lesson-custom-scope .s-bat b{position:absolute;left:0;right:0;text-align:center;z-index:1;line-height:1}
.lesson-custom-scope .s-bat .p{top:.65em;font-size:2.4em}
.lesson-custom-scope .s-bat .m{bottom:.65em;font-size:2.4em}
.lesson-custom-scope .s-bat .t{top:50%;margin-top:-.6em;font-size:1.7em;color:#cfd9f7;direction:rtl}
.lesson-custom-scope .s-tp,.lesson-custom-scope .s-tm{left:7.5em;width:2em;height:2em;background:#cfd8f0}
.lesson-custom-scope .s-tp{top:9em;border-radius:.3em .3em 0 0}
.lesson-custom-scope .s-tm{top:23em;border-radius:0 0 .3em .3em}
.lesson-custom-scope .s-w{background:linear-gradient(180deg,#e9efff,#9aabdc);border-radius:.2em}
.lesson-custom-scope .s-w1{left:8.25em;top:5em;width:.5em;height:4em}
.lesson-custom-scope .s-w2{left:8.25em;top:5em;width:26.25em;height:.5em}
.lesson-custom-scope .s-w3{left:34.25em;top:5em;width:.5em;height:4.1em}
.lesson-custom-scope .s-w4{left:8.25em;top:25em;width:.5em;height:4em}
.lesson-custom-scope .s-w5{left:8.25em;top:28.75em;width:26.25em;height:.5em}
.lesson-custom-scope .s-w6{left:34.25em;top:24.9em;width:.5em;height:4.1em}
.lesson-custom-scope .s-pin.p1{left:16.6em}
.lesson-custom-scope .s-pin.p2{left:25.1em}
.lesson-custom-scope .s-fl{left:0;top:0;width:60em;height:34em;opacity:0;pointer-events:none}
.lesson-custom-scope .s-fl .s-e{position:absolute;width:1.5em;height:1.5em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#bcd6ff,#3b86ff 60%,#1a4fb3);box-shadow:0 0 .8em rgba(59,134,255,.95);display:flex;align-items:center;justify-content:center;font-size:1.1em;opacity:0}
.lesson-custom-scope .s-fl.t .s-e{left:33.75em;top:8.25em}
.lesson-custom-scope .s-fl.b .s-e{left:7.75em;top:24.25em}
.lesson-custom-scope .s-net{left:37em;top:27.6em;width:21em;height:4.4em;border-radius:2.2em;background:rgba(255,255,255,.1);border:.15em solid rgba(255,255,255,.32);display:flex;align-items:center;justify-content:center}
.lesson-custom-scope .s-net b{font-size:1.9em;color:#ffd166}
.lesson-custom-scope .s-sm{left:39em;top:.8em;width:18em;height:6em}
.lesson-custom-scope .s-sm i{position:absolute;background:#fff;border-radius:.3em;box-shadow:0 0 .8em rgba(255,255,255,.6)}
.lesson-custom-scope .s-sm .l1{left:0;top:2.8em;width:6em;height:.45em}
.lesson-custom-scope .s-sm .p1{left:6em;top:.4em;width:.55em;height:5.3em;background:#ffd166}
.lesson-custom-scope .s-sm .p2{left:8.1em;top:.4em;width:.55em;height:5.3em;background:#ffd166}
.lesson-custom-scope .s-sm .l2{left:8.65em;top:2.8em;width:6em;height:.45em}
.lesson-custom-scope .ph-cine{display:grid;grid-template-columns:minmax(0,1fr);direction:ltr;position:relative;background:#0A1330;border-radius:1.4rem;padding:.7rem .7rem .8rem;margin:1.2rem 0 2rem;box-shadow:0 18px 40px -20px rgba(11,29,77,.85);color:#fff}
.lesson-custom-scope .ph-cine>*{grid-column:1}
.lesson-custom-scope .ph-cine-top{grid-row:1;direction:rtl;display:flex;align-items:center;gap:.5rem;font-size:.82rem;padding:.2rem .4rem .6rem;color:#cdd6f4}
.lesson-custom-scope .ph-cine-top b{color:#fff}
.lesson-custom-scope .ph-rec{width:.55rem;height:.55rem;border-radius:50%;background:#ff5a5f;animation:ph-blink 1.4s infinite}
.lesson-custom-scope .ph-dur{margin-inline-start:auto;font-size:.75rem;opacity:.8}
.lesson-custom-scope .ph-cine-screen{grid-row:2}
.lesson-custom-scope .ph-subs{direction:rtl;display:grid;min-height:4.8rem;padding:.8rem .8rem .2rem;text-align:center}
.lesson-custom-scope .ph-subs p{grid-area:1/1;margin:0;font-size:.95rem;line-height:1.75;color:#fff;opacity:0}
.lesson-custom-scope .ph-cine-bar{grid-row:3;display:flex;align-items:center;gap:.7rem;padding:.5rem .4rem 0 .4rem;direction:ltr}
.lesson-custom-scope .ph-pausebtn{grid-row:3;align-self:end;justify-self:start;margin:0 0 -.15rem .4rem;z-index:3}
.lesson-custom-scope .ph-pausebtn summary{list-style:none;flex:none;width:2.7rem;height:2.7rem;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#ff8a50,#e8622c);color:#fff;font-size:.8rem;cursor:pointer;box-shadow:0 6px 16px -6px rgba(232,98,44,.8);user-select:none}
.lesson-custom-scope .ph-pausebtn summary::before{content:"";display:block;width:.3rem;height:.95rem;border-radius:.12rem;background:#fff;box-shadow:.55rem 0 0 #fff;transform:translateX(-.27rem)}
.lesson-custom-scope .ph-pausebtn[open] summary::before{width:0;height:0;border-style:solid;border-width:.55rem 0 .55rem .95rem;border-color:transparent transparent transparent #fff;background:none;box-shadow:none;border-radius:0;transform:translateX(.12rem)}
.lesson-custom-scope .ph-pausebtn summary:focus-visible{outline:3px solid #ffd166;outline-offset:2px}
.lesson-custom-scope .ph-pausebtn summary::-webkit-details-marker{display:none}
.lesson-custom-scope .ph-prog{margin-left:3.6rem;flex:1;height:.35rem;border-radius:999px;background:rgba(255,255,255,.18);overflow:hidden}
.lesson-custom-scope .ph-prog i{display:block;height:100%;transform-origin:0 50%;background:linear-gradient(90deg,#ff8a50,#6fb0ff)}
.lesson-custom-scope .ph-ar .ph-prog i{transform-origin:100% 50%}
.lesson-custom-scope .ph-chips6{grid-row:4;display:flex;gap:.3rem;padding:.65rem .2rem 0;flex-wrap:wrap;justify-content:center}
.lesson-custom-scope .ph-chips6 span{font-size:.7rem;padding:.2rem .6rem;border-radius:999px;background:rgba(255,255,255,.14);color:rgba(255,255,255,.7)}
.lesson-custom-scope .ph-script{grid-row:5;display:none;margin:.6rem 0 0;padding-inline-start:1.3rem;font-size:.9rem;color:#dbe4ff}
.lesson-custom-scope .s-lab .s-ch i b,.lesson-custom-scope .s-lab .s-f i,.lesson-custom-scope .s-lab .s-glow{transition:opacity .5s,transform .5s}
.lesson-custom-scope .s-dist .dd .ln{position:absolute;left:1em;top:0;bottom:0;width:.25em;background:#ffd166}
.lesson-custom-scope .s-dist .dd .t1,.lesson-custom-scope .s-dist .dd .t2{position:absolute;left:.35em;width:1.55em;height:.25em;background:#ffd166}
.lesson-custom-scope .s-dist .dd .t1{top:0}
.lesson-custom-scope .s-dist .dd .t2{bottom:0}
.lesson-custom-scope .s-parts .s-glow{opacity:0}
.lesson-custom-scope .s-parts .s-d{opacity:.5;transition:opacity .3s}
.lesson-custom-scope .s-dist .dd .tx{position:absolute;left:1.7em;top:50%;margin-top:-1.4em;font-size:2.2em;color:#ffd166;font-family:Georgia,serif;font-style:italic}
.lesson-custom-scope .s-sy .t{position:absolute;left:0;right:0;text-align:center;font-size:2.1em;font-weight:700;color:#ffd166;opacity:0;direction:rtl}
.lesson-custom-scope .s-sy .t1{top:1.2em;animation:sy-t1 10s ease-in-out infinite}
.lesson-custom-scope .s-sy .t2{top:1.2em;animation:sy-t2 10s ease-in-out infinite}
.lesson-custom-scope .ph-cine .s-pl.a{animation:m-pla 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-pl.b{animation:m-plb 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-lb{animation:m-lb 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ins{animation:m-ins 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-d{animation:m-d 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(1) .n{animation:m-neu0 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(1) .c{animation:m-chg0 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(2) .n{animation:m-neu1 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(2) .c{animation:m-chg1 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(3) .n{animation:m-neu2 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(3) .c{animation:m-chg2 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(4) .n{animation:m-neu3 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(4) .c{animation:m-chg3 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(5) .n{animation:m-neu4 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(5) .c{animation:m-chg4 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(6) .n{animation:m-neu5 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(6) .c{animation:m-chg5 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(7) .n{animation:m-neu6 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(7) .c{animation:m-chg6 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(8) .n{animation:m-neu7 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(8) .c{animation:m-chg7 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(9) .n{animation:m-neu8 
```

Keyframes referenced: `lab-fl1`, `lab-fl2`, `lab-fl3`, `m-E`, `m-bat`, `m-cap1`, `m-cap2`, `m-cap3`, `m-cap4`, `m-cap5`, `m-cap6`, `m-ch0`, `m-ch1`, `m-ch2`, `m-ch3`, `m-ch4`, `m-ch5`, `m-chg0`, `m-chg1`, `m-chg2`, `m-chg3`, `m-chg4`, `m-chg5`, `m-chg6`, `m-chg7`, `m-chg8`, `m-d`, `m-db`, `m-dt`, `m-fd0`, `m-fd1`, `m-fd2`, `m-fd3`, `m-fd4`, `m-fd5`, `m-fd6`, `m-fd7`, `m-fd8`, `m-fd9`, `m-fl`, `m-gl`, `m-ins`, `m-lb`, `m-net`, `m-neu0`, `m-neu1`, `m-neu2`, `m-neu3`, `m-neu4`, `m-neu5`, `m-neu6`, `m-neu7`, `m-neu8`, `m-pla`, `m-plb`, `m-prog`, `m-q`, `m-sm`, `m-w1`, `m-w2`, `m-w3`, `m-w4`, `m-w5`, `m-w6`, `ph-blink`, `pt-pulse`, `sy-t1`, `sy-t2`

## Lab: parts explorer

Class root: `.ph-lab` | HTML 1461 chars | CSS rules 149

```html
<div class="ph-lab lp">
  <p class="ph-lab-head"><em>&#128269;</em>اضغط على كل جزء لتتعرّف عليه</p>
  <details class="pt o1" open><summary>الصفيحة a</summary><div class="note">الصفيحة a: موصل مستوٍ تُربط بالقطب الموجب للبطارية، فتظهر عليها الشحنة الموجبة ⁦+Q⁩.</div></details><details class="pt o2"><summary>الصفيحة b</summary><div class="note">الصفيحة b: موصل مستوٍ مماثل تُربط بالقطب السالب للبطارية، فتظهر عليها الشحنة السالبة ⁦−Q⁩.</div></details><details class="pt o3"><summary>العازل</summary><div class="note">العازل: مادة (أو هواء أو فراغ) تفصل بين الصفيحتين وتمنع انتقال الشحنات بينهما.</div></details><details class="pt o4"><summary>المساحة A</summary><div class="note">المساحة A هي مساحة كل صفيحة؛ والصفيحتان متماثلتان في المساحة.</div></details><details class="pt o5"><summary>البعد d</summary><div class="note">البعد d هو المسافة بين الصفيحتين.</div></details>
  <div class="ph-screen"><div class="s-st s-parts" role="img" aria-label="صفيحتان متوازيتان بينهما عازل"><div class="s-pl a"></div><div class="s-pl b"></div><div class="s-glow a"></div><div class="s-glow b"></div><div class="s-hl a"></div><div class="s-hl b"></div><div class="s-lb a"><b>a</b></div><div class="s-lb b"><b>b</b></div><div class="s-gap"></div><div class="s-ins"><b>عازل</b></div><div class="s-A1"><i></i><b>A</b></div><div class="s-A2"><i></i><b>A</b></div><div class="s-d"><i class="ln"></i><i class="t1"></i><i class="t2"></i><b class="tx">d</b></div></div></div>
</div>
```

```css
.lesson-custom-scope .s-st{position:relative;width:60em;height:34em;margin:0 auto;font-size:min(calc((100vw - 4.2rem)/60),.66rem);color:#fff;direction:ltr;border-radius:1.2em;overflow:hidden;background:radial-gradient(circle at 18% 8%,#22357a 0,#0c1738 55%,#080f26 100%);line-height:1.2}
.lesson-custom-scope .s-st::before{content:"";position:absolute;inset:0;background:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px) 0 0/2.5em 2.5em,linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px) 0 0/2.5em 2.5em}
.lesson-custom-scope .s-st>*{position:absolute}
.lesson-custom-scope .s-st b,.lesson-custom-scope .s-st i,.lesson-custom-scope .s-st u{font-style:normal;font-weight:700;text-decoration:none}
.lesson-custom-scope .s-pl{left:16em;width:36em;height:2.4em;border-radius:.5em;background:linear-gradient(180deg,#f6f9ff,#b3bfdc 55%,#8190b8);box-shadow:0 .3em 1em rgba(0,0,0,.45),inset 0 .1em 0 #fff}
.lesson-custom-scope .s-pl.a{top:9em}
.lesson-custom-scope .s-pl.b{top:22.6em}
.lesson-custom-scope .s-glow,.lesson-custom-scope .s-hl{left:16em;width:36em;height:2.4em;border-radius:.5em;opacity:1;pointer-events:none}
.lesson-custom-scope .s-glow.a{top:9em;box-shadow:0 0 1.6em .3em rgba(255,122,61,.75)}
.lesson-custom-scope .s-glow.b{top:22.6em;box-shadow:0 0 1.6em .3em rgba(59,134,255,.8)}
.lesson-custom-scope .s-hl{opacity:0;border:.25em solid #ffd166;box-shadow:0 0 1.4em rgba(255,209,102,.8);transition:opacity .35s}
.lesson-custom-scope .s-hl.a{top:8.8em}
.lesson-custom-scope .s-hl.b{top:22.4em}
.lesson-custom-scope .s-lb{width:2.6em;height:2.6em;border-radius:50%;background:rgba(255,255,255,.14);border:.15em solid rgba(255,255,255,.55);display:flex;align-items:center;justify-content:center;left:11.6em}
.lesson-custom-scope .s-lb b{font-size:1.9em;line-height:1;transition:transform .3s}
.lesson-custom-scope .s-lb.a{top:9.1em}
.lesson-custom-scope .s-lb.b{top:22.7em}
.lesson-custom-scope .s-ch.a{top:9.1em}
.lesson-custom-scope .s-ch.b{top:22.7em}
.lesson-custom-scope .s-ch.a i .c{background:radial-gradient(circle at 35% 30%,#ffc29a,#ff7a3d 55%,#c44a14);box-shadow:0 0 .9em rgba(255,122,61,.85)}
.lesson-custom-scope .s-ch.b i .c{background:radial-gradient(circle at 35% 30%,#a9ccff,#3b86ff 55%,#1a4fb3);box-shadow:0 0 .9em rgba(59,134,255,.9)}
.lesson-custom-scope .s-q.a{top:9.1em;color:#ff9a63}
.lesson-custom-scope .s-q.b{top:22.7em;color:#6aa7ff}
.lesson-custom-scope .s-d{left:54.6em;top:11.4em;height:11.2em;width:4em}
.lesson-custom-scope .s-d .ln{position:absolute;left:1em;top:0;bottom:0;width:.25em;background:#ffd166}
.lesson-custom-scope .s-d .t1,.lesson-custom-scope .s-d .t2{position:absolute;left:.35em;width:1.55em;height:.25em;background:#ffd166}
.lesson-custom-scope .s-d .t1{top:0}
.lesson-custom-scope .s-d .t2{bottom:0}
.lesson-custom-scope .s-d .tx{position:absolute;left:1.7em;top:50%;margin-top:-1.4em;font-size:2.2em;color:#ffd166;font-family:Georgia,serif;font-style:italic}
.lesson-custom-scope .s-ins{left:24em;top:14.7em;width:20em;height:5.6em;border:.2em dashed rgba(255,255,255,.55);border-radius:1em;display:flex;align-items:center;justify-content:center;opacity:0}
.lesson-custom-scope .s-ins b{font-size:2em;color:#dbe4ff;direction:rtl}
.lesson-custom-scope .s-fl.b .s-e{left:7.75em;top:24.25em}
.lesson-custom-scope .s-gap{left:16em;top:11.4em;width:36em;height:11.2em;opacity:0;background:repeating-linear-gradient(45deg,rgba(255,255,255,.1) 0 .8em,transparent .8em 1.6em);border:.2em dashed rgba(255,255,255,.5);transition:opacity .35s}
.lesson-custom-scope .s-A1,.lesson-custom-scope .s-A2{left:16em;width:36em;height:2.2em;opacity:0;transition:opacity .35s}
.lesson-custom-scope .s-A1{top:6.8em}
.lesson-custom-scope .s-A2{top:26.4em}
.lesson-custom-scope .s-A1 i,.lesson-custom-scope .s-A2 i{position:absolute;left:0;right:0;top:1em;height:.25em;background:#ffd166}
.lesson-custom-scope .s-A1 b,.lesson-custom-scope .s-A2 b{position:absolute;left:50%;top:-.3em;margin-left:-1.3em;width:2.6em;text-align:center;background:#0c1738;color:#ffd166;font-size:2.1em;font-family:Georgia,serif;font-style:italic}
.lesson-custom-scope .ph-lab{display:flex;flex-direction:column;gap:.55rem;background:var(--card);border:1px solid var(--line);border-radius:1.3rem;padding:.9rem;margin:1.2rem 0;box-shadow:0 10px 24px -18px rgba(11,29,77,.5)}
.lesson-custom-scope .ph-lab-head{order:-2;display:flex;align-items:center;gap:.55rem;font-weight:800;font-size:.98rem;margin:0 0 .3rem}
.lesson-custom-scope .ph-lab-head em{font-style:normal;font-size:1.25rem}
.lesson-custom-scope .pt{margin:0}
.lesson-custom-scope .pt summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:.6rem;min-height:2.9rem;padding:.35rem 1rem;border:1.5px solid var(--line);border-radius:.95rem;font-weight:700;font-size:.97rem;background:var(--card);transition:border-color .2s,transform .2s}
.lesson-custom-scope .pt summary::-webkit-details-marker{display:none}
.lesson-custom-scope .pt summary:hover{border-color:var(--neg);transform:translateY(-1px)}
.lesson-custom-scope .pt summary::after{content:"";margin-inline-start:auto;width:.55rem;height:.55rem;border:solid var(--neg);border-width:0 0 2.5px 2.5px;transform:rotate(-45deg);transition:transform .25s}
.lesson-custom-scope .pt summary:focus-visible{outline:3px solid #ffd166;outline-offset:2px}
.lesson-custom-scope .pt[open] summary{background:linear-gradient(135deg,#1F6FEB,#1448A3);color:#fff;border-color:transparent}
.lesson-custom-scope .pt[open] summary::after{border-color:#fff;transform:rotate(135deg)}
.lesson-custom-scope .pt .note{padding:.7rem 1rem .5rem;font-size:.95rem;line-height:1.85;animation:ph-pop .3s ease}
.lesson-custom-scope .ph-screen{order:-1;border-radius:1rem;overflow:hidden;background:#0A1330;padding:.4rem}
.lesson-custom-scope .s-lab .s-ch i b,.lesson-custom-scope .s-lab .s-f i,.lesson-custom-scope .s-lab .s-glow{transition:opacity .5s,transform .5s}
.lesson-custom-scope .s-dist .dd .ln{position:absolute;left:1em;top:0;bottom:0;width:.25em;background:#ffd166}
.lesson-custom-scope .s-dist .dd .t1,.lesson-custom-scope .s-dist .dd .t2{position:absolute;left:.35em;width:1.55em;height:.25em;background:#ffd166}
.lesson-custom-scope .s-dist .dd .t1{top:0}
.lesson-custom-scope .s-dist .dd .t2{bottom:0}
.lesson-custom-scope .s-parts{height:26em}
.lesson-custom-scope .s-parts>*{margin-top:-5em}
.lesson-custom-scope .s-parts .s-glow{opacity:0}
.lesson-custom-scope .s-parts .s-d{opacity:.5;transition:opacity .3s}
.lesson-custom-scope .s-dist .dd .tx{position:absolute;left:1.7em;top:50%;margin-top:-1.4em;font-size:2.2em;color:#ffd166;font-family:Georgia,serif;font-style:italic}
.lesson-custom-scope .s-sy .t1{top:1.2em;animation:sy-t1 10s ease-in-out infinite}
.lesson-custom-scope .s-sy .t2{top:1.2em;animation:sy-t2 10s ease-in-out infinite}
.lesson-custom-scope .ph-cine .s-pl.a{animation:m-pla 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-pl.b{animation:m-plb 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-lb{animation:m-lb 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ins{animation:m-ins 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-d{animation:m-d 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-glow{animation:m-gl 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .s-fl.b .s-e:nth-child(1){animation:m-db 3s linear infinite;animation-delay:-0.0s}
.lesson-custom-scope .s-fl.b .s-e:nth-child(2){animation:m-db 3s linear infinite;animation-delay:-0.6s}
.lesson-custom-scope .s-fl.b .s-e:nth-child(3){animation:m-db 3s linear infinite;animation-delay:-1.2s}
.lesson-custom-scope .s-fl.b .s-e:nth-child(4){animation:m-db 3s linear infinite;animation-delay:-1.8s}
.lesson-custom-scope .s-fl.b .s-e:nth-child(5){animation:m-db 3s linear infinite;animation-delay:-2.4s}
.lesson-custom-scope .lb .ph-screen .s-ch i .c{opacity:0;transform:scale(.3)}
.lesson-custom-scope .lb .ph-screen .s-ch i .n{opacity:1}
.lesson-custom-scope .lb .ph-screen .s-f{opacity:0}
.lesson-custom-scope .lb .ph-screen .s-q{opacity:0}
.lesson-custom-scope .lb .ph-screen .s-net{opacity:0}
.lesson-custom-scope .lb .ph-screen .s-glow{opacity:0}
.lesson-custom-scope .lb .ph-screen .s-lev{transform:rotate(-32deg)}
.lesson-custom-scope .lb .sw[open] ~ .ph-screen .s-lev{transform:none}
.lesson-custom-scope .lb .sw[open] ~ .ph-screen .s-net{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .ph-screen .s-fl{animation:lab-fl1 2.6s linear forwards}
.lesson-custom-scope .lb .sw[open] ~ .ph-screen .s-glow{opacity:.35}
.lesson-custom-scope .lb .sw[open] ~ .ph-screen .s-q{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .ph-screen .s-q b{transform:scale(.75)}
.lesson-custom-scope .lb .sw[open] ~ .ph-screen .s-ch i .c{opacity:1;transform:none}
.lesson-custom-scope .lb .sw[open] ~ .ph-screen .s-ch i .n{opacity:0}
.lesson-custom-scope .lb .sw[open] ~ .ph-screen .s-f{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .ph-screen .s-f i{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .ph-screen .s-ch i:not(:nth-child(3n+2)) .c{opacity:0;transform:scale(.3)}
.lesson-custom-scope .lb .sw[open] ~ .ph-screen .s-ch i:not(:nth-child(3n+2)) .n{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .ph-screen .s-f i:not(:nth-child(4n+2)){opacity:0}
.lesson-custom-scope .lb .sw[open] ~ .o1[open] ~ .ph-screen .s-fl{animation:lab-fl1 2.6s linear forwards}
.lesson-custom-scope .lb .sw[open] ~ .o1[open] ~ .ph-screen .s-glow{opacity:.35}
.lesson-custom-scope .lb .sw[open] ~ .o1[open] ~ .ph-screen .s-q{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .o1[open] ~ .ph-screen .s-q b{transform:scale(.75)}
.lesson-custom-scope .lb .sw[open] ~ .o1[open] ~ .ph-screen .s-ch i .c{opacity:1;transform:none}
.lesson-custom-scope .lb .sw[open] ~ .o1[open] ~ .ph-screen .s-ch i .n{opacity:0}
.lesson-custom-scope .lb .sw[open] ~ .o1[open] ~ .ph-screen .s-f{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .o1[open] ~ .ph-screen .s-f i{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .o1[open] ~ .ph-screen .s-ch i:not(:nth-child(3n+2)) .c{opacity:0;transform:scale(.3)}
.lesson-custom-scope .lb .sw[open] ~ .o1[open] ~ .ph-screen .s-ch i:not(:nth-child(3n+2)) .n{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .o1[open] ~ .ph-screen .s-f i:not(:nth-child(4n+2)){opacity:0}
.lesson-custom-scope .lb .sw[open] ~ .o2[open] ~ .ph-screen .s-fl{animation:lab-fl2 3.6s linear forwards}
.lesson-custom-scope .lb .sw[open] ~ .o2[open] ~ .ph-screen .s-glow{opacity:.65}
.lesson-custom-scope .lb .sw[open] ~ .o2[open] ~ .ph-screen .s-q{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .o2[open] ~ .ph-screen .s-q b{transform:scale(.92)}
.lesson-custom-scope .lb .sw[open] ~ .o2[open] ~ .ph-screen .s-ch i .c{opacity:1;transform:none}
.lesson-custom-scope .lb .sw[open] ~ .o2[open] ~ .ph-screen .s-ch i .n{opacity:0}
.lesson-custom-scope .lb .sw[open] ~ .o2[open] ~ .ph-screen .s-f{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .o2[open] ~ .ph-screen .s-f i{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .o2[open] ~ .ph-screen .s-ch i:nth-child(3n) .c{opacity:0;transform:scale(.3)}
.lesson-custom-scope .lb .sw[open] ~ .o2[open] ~ .ph-screen .s-ch i:nth-child(3n) .n{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .o2[open] ~ .ph-screen .s-f i:nth-child(3n){opacity:0}
.lesson-custom-scope .lb .sw[open] ~ .o3[open] ~ .ph-screen .s-fl{animation:lab-fl3 4.8s linear forwards}
.lesson-custom-scope .lb .sw[open] ~ .o3[open] ~ .ph-screen .s-glow{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .o3[open] ~ .ph-screen .s-q{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .o3[open] ~ .ph-screen .s-q b{transform:scale(1.08)}
.lesson-custom-scope .lb .sw[open] ~ .o3[open] ~ .ph-screen .s-ch i .c{opacity:1;transform:none}
.lesson-custom-scope .lb .sw[open] ~ .o3[open] ~ .ph-screen .s-ch i .n{opacity:0}
.lesson-custom-scope .lb .sw[open] ~ .o3[open] ~ .ph-screen .s-f{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .o3[open] ~ .ph-screen .s-f i{opacity:1}
.lesson-custom-scope .lp .o1[open] ~ .ph-screen .s-hl.a{opacity:1}
.lesson-custom-scope .lp .o1[open] ~ .ph-screen .s-glow.a{opacity:1}
.lesson-custom-scope .lp .o1[open] ~ .ph-screen .s-lb.a b{transform:scale(1.35)}
.lesson-custom-scope .lp .o2[open] ~ .ph-screen .s-hl.b{opacity:1}
.lesson-custom-scope .lp .o2[open] ~ .ph-screen .s-glow.b{opacity:1}
.lesson-custom-scope .lp .o2[open] ~ .ph-screen .s-lb.b b{transform:scale(1.35)}
.lesson-custom-scope .lp .o3[open] ~ .ph-screen .s-gap{opacity:1}
.lesson-custom-scope .lp .o3[open] ~ .ph-screen .s-ins{opacity:1}
.lesson-custom-scope .lp .o4[open] ~ .ph-screen .s-A1{opacity:1}
.lesson-custom-scope .lp .o4[open] ~ .ph-screen .s-A2{opacity:1}
.lesson-custom-scope .lp .o4[open] ~ .ph-screen .s-pl{filter:brightness(1.2)}
.lesson-custom-scope .lp .o5[open] ~ .ph-screen .s-d{opacity:1;animation:pt-pulse 1.1s ease-in-out infinite}
.lesson-custom-scope .ld .ph-screen .s-dl1{opacity:1}
.lesson-custom-scope .ld .o2[open] ~ .ph-screen .s-dist{--g:3.6}
.lesson-custom-scope .ld .o2[open] ~ .ph-screen .s-dl2{opacity:1}
.lesson-custom-scope .ld .o2[open] ~ .ph-screen .s-dl1{opacity:0}
.lesson-custom-scope .ld .o3[open] ~ .ph-screen .s-dist{--g:9}
.lesson-custom-scope .ld .o3[open] ~ .ph-screen .s-dl3{opacity:1}
.lesson-custom-scope .ld .o3[open] ~ .ph-screen .s-dl1{opacity:0}
.lesson-custom-scope .ld .o3[open] ~ .ph-screen .s-dl2{opacity:0}
.lesson-custom-scope .ld .o4[open] ~ .ph-screen .s-dist{--g:18}
.lesson-custom-scope .ld .o4[open] ~ .ph-screen .s-dl4{opacity:1}
.lesson-custom-scope .ld .o4[open] ~ .ph-screen .s-dl1{opacity:0}
.lesson-custom-scope .ld .o4[open] ~ .ph-screen .s-dl2{opacity:0}
.lesson-custom-scope .ld .o4[open] ~ .ph-screen .s-dl3{opacity:0}
```

Keyframes referenced: `lab-fl1`, `lab-fl2`, `lab-fl3`, `m-d`, `m-db`, `m-gl`, `m-ins`, `m-lb`, `m-pla`, `m-plb`, `ph-pop`, `pt-pulse`, `sy-t1`, `sy-t2`

## Lab: battery

Class root: `.ph-lab` | HTML 3191 chars | CSS rules 206

```html
<div class="ph-lab lb">
  <p class="ph-lab-head"><em>&#128267;</em>شغّل البطارية بنفسك</p>
  <details class="pt sw"><summary>1) أغلق المفتاح</summary><div class="note">عند إغلاق المفتاح تكتمل الدائرة، فتنتقل الإلكترونات من الصفيحة a إلى الصفيحة b عبر البطارية.</div></details>
  <details class="pt o1"><summary>2) بطارية صغيرة</summary><div class="note">بطارية صغيرة: تنتقل بضع إلكترونات من الصفيحة a إلى الصفيحة b عبر البطارية، فتظهر شحنتان صغيرتان متساويتان ⁦+Q⁩ و ⁦−Q⁩.</div></details><details class="pt o2"><summary>3) بطارية متوسطة</summary><div class="note">بطارية متوسطة: تنتقل إلكترونات أكثر، فتزداد الشحنتان ⁦+Q⁩ و ⁦−Q⁩ وتبقيان متساويتين.</div></details><details class="pt o3"><summary>4) بطارية كبيرة</summary><div class="note">بطارية كبيرة: شحنتان كبيرتان — لكنهما دائمًا متساويتان مقدارًا ومختلفتان نوعًا، وصافي الشحنة يساوي صفرًا.</div></details>
  <div class="ph-screen"><div class="s-st s-lab" role="img" aria-label="متسعة مربوطة ببطارية عبر مفتاح"><div class="s-pl a"></div><div class="s-pl b"></div><div class="s-glow a"></div><div class="s-glow b"></div><div class="s-lb a"><b>a</b></div><div class="s-lb b"><b>b</b></div><div class="s-ch a"><i><b class="n">&plusmn;</b><b class="c">+</b></i><i><b class="n">&plusmn;</b><b class="c">+</b></i><i><b class="n">&plusmn;</b><b class="c">+</b></i><i><b class="n">&plusmn;</b><b class="c">+</b></i><i><b class="n">&plusmn;</b><b class="c">+</b></i><i><b class="n">&plusmn;</b><b class="c">+</b></i><i><b class="n">&plusmn;</b><b class="c">+</b></i><i><b class="n">&plusmn;</b><b class="c">+</b></i><i><b class="n">&plusmn;</b><b class="c">+</b></i></div><div class="s-ch b"><i><b class="n">&plusmn;</b><b class="c">&minus;</b></i><i><b class="n">&plusmn;</b><b class="c">&minus;</b></i><i><b class="n">&plusmn;</b><b class="c">&minus;</b></i><i><b class="n">&plusmn;</b><b class="c">&minus;</b></i><i><b class="n">&plusmn;</b><b class="c">&minus;</b></i><i><b class="n">&plusmn;</b><b class="c">&minus;</b></i><i><b class="n">&plusmn;</b><b class="c">&minus;</b></i><i><b class="n">&plusmn;</b><b class="c">&minus;</b></i><i><b class="n">&plusmn;</b><b class="c">&minus;</b></i></div><div class="s-f"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="s-q a"><b>⁦+Q⁩</b></div><div class="s-q b"><b>&minus;Q</b></div><div class="s-bat"><b class="p">+</b><b class="t">بطارية</b><b class="m">&minus;</b></div><i class="s-tp"></i><i class="s-tm"></i><i class="s-w s-w1"></i><i class="s-w s-w2a"></i><i class="s-w s-w2b"></i><i class="s-w s-w3"></i><i class="s-w s-w4"></i><i class="s-w s-w5"></i><i class="s-w s-w6"></i><i class="s-pin p1"></i><i class="s-pin p2"></i><i class="s-lev"></i><div class="s-fl t"><b class="s-e">&minus;</b><b class="s-e">&minus;</b><b class="s-e">&minus;</b><b class="s-e">&minus;</b><b class="s-e">&minus;</b></div><div class="s-fl b"><b class="s-e">&minus;</b><b class="s-e">&minus;</b><b class="s-e">&minus;</b><b class="s-e">&minus;</b><b class="s-e">&minus;</b></div><div class="s-net"><b>⁦+Q⁩ + (&minus;Q) = 0</b></div></div></div>
  <p class="ph-hint">أغلق المفتاح أولًا، ثم افتح حجم البطارية وراقب الإلكترونات (النقاط الزرقاء). أعد فتح الصف لتغلقه.</p>
</div>
```

```css
.lesson-custom-scope .s-st{position:relative;width:60em;height:34em;margin:0 auto;font-size:min(calc((100vw - 4.2rem)/60),.66rem);color:#fff;direction:ltr;border-radius:1.2em;overflow:hidden;background:radial-gradient(circle at 18% 8%,#22357a 0,#0c1738 55%,#080f26 100%);line-height:1.2}
.lesson-custom-scope .s-st::before{content:"";position:absolute;inset:0;background:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px) 0 0/2.5em 2.5em,linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px) 0 0/2.5em 2.5em}
.lesson-custom-scope .s-st>*{position:absolute}
.lesson-custom-scope .s-st b,.lesson-custom-scope .s-st i,.lesson-custom-scope .s-st u{font-style:normal;font-weight:700;text-decoration:none}
.lesson-custom-scope .s-pl{left:16em;width:36em;height:2.4em;border-radius:.5em;background:linear-gradient(180deg,#f6f9ff,#b3bfdc 55%,#8190b8);box-shadow:0 .3em 1em rgba(0,0,0,.45),inset 0 .1em 0 #fff}
.lesson-custom-scope .s-pl.a{top:9em}
.lesson-custom-scope .s-pl.b{top:22.6em}
.lesson-custom-scope .s-glow,.lesson-custom-scope .s-hl{left:16em;width:36em;height:2.4em;border-radius:.5em;opacity:1;pointer-events:none}
.lesson-custom-scope .s-glow.a{top:9em;box-shadow:0 0 1.6em .3em rgba(255,122,61,.75)}
.lesson-custom-scope .s-glow.b{top:22.6em;box-shadow:0 0 1.6em .3em rgba(59,134,255,.8)}
.lesson-custom-scope .s-hl.a{top:8.8em}
.lesson-custom-scope .s-hl.b{top:22.4em}
.lesson-custom-scope .s-lb{width:2.6em;height:2.6em;border-radius:50%;background:rgba(255,255,255,.14);border:.15em solid rgba(255,255,255,.55);display:flex;align-items:center;justify-content:center;left:11.6em}
.lesson-custom-scope .s-lb b{font-size:1.9em;line-height:1;transition:transform .3s}
.lesson-custom-scope .s-lb.a{top:9.1em}
.lesson-custom-scope .s-lb.b{top:22.7em}
.lesson-custom-scope .s-ch{left:16em;width:36em;height:2.2em;display:flex;justify-content:space-around;padding:0 .9em;box-sizing:border-box}
.lesson-custom-scope .s-ch.a{top:9.1em}
.lesson-custom-scope .s-ch.b{top:22.7em}
.lesson-custom-scope .s-ch i{position:relative;width:2.2em;height:2.2em;display:block}
.lesson-custom-scope .s-ch i b{position:absolute;inset:0;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:1.55em;line-height:1}
.lesson-custom-scope .s-ch i .n{opacity:0;background:rgba(255,255,255,.12);border:.06em solid rgba(255,255,255,.3);color:#aebbe6;font-size:1.25em}
.lesson-custom-scope .s-ch.a i .c{background:radial-gradient(circle at 35% 30%,#ffc29a,#ff7a3d 55%,#c44a14);box-shadow:0 0 .9em rgba(255,122,61,.85)}
.lesson-custom-scope .s-ch.b i .c{background:radial-gradient(circle at 35% 30%,#a9ccff,#3b86ff 55%,#1a4fb3);box-shadow:0 0 .9em rgba(59,134,255,.9)}
.lesson-custom-scope .s-q{left:53em;width:6.5em;height:2.2em}
.lesson-custom-scope .s-q b{display:block;font-size:2.1em;line-height:1;transition:transform .4s}
.lesson-custom-scope .s-q.a{top:9.1em;color:#ff9a63}
.lesson-custom-scope .s-q.b{top:22.7em;color:#6aa7ff}
.lesson-custom-scope .s-f{left:16em;top:11.4em;width:36em;height:11.2em;display:flex;justify-content:space-around;padding:0 1.5em;box-sizing:border-box}
.lesson-custom-scope .s-f i{position:relative;display:block;width:.32em;height:100%;border-radius:1em;background:linear-gradient(180deg,rgba(53,208,127,.15),#35d07f)}
.lesson-custom-scope .s-f i::after{content:"";position:absolute;bottom:-.1em;left:50%;margin-left:-.55em;border:.55em solid transparent;border-top:.9em solid #35d07f;border-bottom:0}
.lesson-custom-scope .s-bat{left:3em;top:11em;width:11em;height:12em;border-radius:1.2em;overflow:hidden;background:linear-gradient(90deg,#252d4d,#3c4876 50%,#252d4d);box-shadow:0 .4em 1.2em rgba(0,0,0,.5),inset 0 0 0 .15em rgba(255,255,255,.12)}
.lesson-custom-scope .s-bat::before{content:"";position:absolute;left:0;right:0;top:0;height:3.3em;background:linear-gradient(180deg,#ff8a50,#e8622c)}
.lesson-custom-scope .s-bat::after{content:"";position:absolute;left:0;right:0;bottom:0;height:3.3em;background:linear-gradient(180deg,#4b92ff,#1f6feb)}
.lesson-custom-scope .s-bat b{position:absolute;left:0;right:0;text-align:center;z-index:1;line-height:1}
.lesson-custom-scope .s-bat .p{top:.65em;font-size:2.4em}
.lesson-custom-scope .s-bat .m{bottom:.65em;font-size:2.4em}
.lesson-custom-scope .s-bat .t{top:50%;margin-top:-.6em;font-size:1.7em;color:#cfd9f7;direction:rtl}
.lesson-custom-scope .s-tp,.lesson-custom-scope .s-tm{left:7.5em;width:2em;height:2em;background:#cfd8f0}
.lesson-custom-scope .s-tp{top:9em;border-radius:.3em .3em 0 0}
.lesson-custom-scope .s-tm{top:23em;border-radius:0 0 .3em .3em}
.lesson-custom-scope .s-w{background:linear-gradient(180deg,#e9efff,#9aabdc);border-radius:.2em}
.lesson-custom-scope .s-w1{left:8.25em;top:5em;width:.5em;height:4em}
.lesson-custom-scope .s-w2a{left:8.25em;top:5em;width:9em;height:.5em}
.lesson-custom-scope .s-w2b{left:25.5em;top:5em;width:9em;height:.5em}
.lesson-custom-scope .s-w3{left:34.25em;top:5em;width:.5em;height:4.1em}
.lesson-custom-scope .s-w4{left:8.25em;top:25em;width:.5em;height:4em}
.lesson-custom-scope .s-w5{left:8.25em;top:28.75em;width:26.25em;height:.5em}
.lesson-custom-scope .s-w6{left:34.25em;top:24.9em;width:.5em;height:4.1em}
.lesson-custom-scope .s-lev{left:17.25em;top:4.9em;width:8.5em;height:.7em;border-radius:.3em;background:linear-gradient(180deg,#ffd166,#e0a52c);transform-origin:0 50%;transition:transform .5s cubic-bezier(.3,1.4,.5,1)}
.lesson-custom-scope .s-pin{width:1.3em;height:1.3em;border-radius:50%;background:#ffd166;top:4.6em}
.lesson-custom-scope .s-pin.p1{left:16.6em}
.lesson-custom-scope .s-pin.p2{left:25.1em}
.lesson-custom-scope .s-fl{left:0;top:0;width:60em;height:34em;opacity:0;pointer-events:none}
.lesson-custom-scope .s-fl .s-e{position:absolute;width:1.5em;height:1.5em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#bcd6ff,#3b86ff 60%,#1a4fb3);box-shadow:0 0 .8em rgba(59,134,255,.95);display:flex;align-items:center;justify-content:center;font-size:1.1em;opacity:0}
.lesson-custom-scope .s-fl.t .s-e{left:33.75em;top:8.25em}
.lesson-custom-scope .s-fl.b .s-e{left:7.75em;top:24.25em}
.lesson-custom-scope .s-net{left:37em;top:27.6em;width:21em;height:4.4em;border-radius:2.2em;background:rgba(255,255,255,.1);border:.15em solid rgba(255,255,255,.32);display:flex;align-items:center;justify-content:center}
.lesson-custom-scope .s-net b{font-size:1.9em;color:#ffd166}
.lesson-custom-scope .s-sm .p1{left:6em;top:.4em;width:.55em;height:5.3em;background:#ffd166}
.lesson-custom-scope .s-sm .p2{left:8.1em;top:.4em;width:.55em;height:5.3em;background:#ffd166}
.lesson-custom-scope .ph-lab{display:flex;flex-direction:column;gap:.55rem;background:var(--card);border:1px solid var(--line);border-radius:1.3rem;padding:.9rem;margin:1.2rem 0;box-shadow:0 10px 24px -18px rgba(11,29,77,.5)}
.lesson-custom-scope .ph-lab-head{order:-2;display:flex;align-items:center;gap:.55rem;font-weight:800;font-size:.98rem;margin:0 0 .3rem}
.lesson-custom-scope .ph-lab-head em{font-style:normal;font-size:1.25rem}
.lesson-custom-scope .pt{margin:0}
.lesson-custom-scope .pt summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:.6rem;min-height:2.9rem;padding:.35rem 1rem;border:1.5px solid var(--line);border-radius:.95rem;font-weight:700;font-size:.97rem;background:var(--card);transition:border-color .2s,transform .2s}
.lesson-custom-scope .pt summary::-webkit-details-marker{display:none}
.lesson-custom-scope .pt summary:hover{border-color:var(--neg);transform:translateY(-1px)}
.lesson-custom-scope .pt summary::after{content:"";margin-inline-start:auto;width:.55rem;height:.55rem;border:solid var(--neg);border-width:0 0 2.5px 2.5px;transform:rotate(-45deg);transition:transform .25s}
.lesson-custom-scope .pt summary:focus-visible{outline:3px solid #ffd166;outline-offset:2px}
.lesson-custom-scope .pt[open] summary{background:linear-gradient(135deg,#1F6FEB,#1448A3);color:#fff;border-color:transparent}
.lesson-custom-scope .pt[open] summary::after{border-color:#fff;transform:rotate(135deg)}
.lesson-custom-scope .pt .note{padding:.7rem 1rem .5rem;font-size:.95rem;line-height:1.85;animation:ph-pop .3s ease}
.lesson-custom-scope .ph-screen{order:-1;border-radius:1rem;overflow:hidden;background:#0A1330;padding:.4rem}
.lesson-custom-scope .ph-hint{order:5;font-size:.78rem;color:var(--muted);margin:.5rem 0 0}
.lesson-custom-scope .s-lab .s-ch i b,.lesson-custom-scope .s-lab .s-f i,.lesson-custom-scope .s-lab .s-glow{transition:opacity .5s,transform .5s}
.lesson-custom-scope .s-parts .s-glow{opacity:0}
.lesson-custom-scope .s-sy .t{position:absolute;left:0;right:0;text-align:center;font-size:2.1em;font-weight:700;color:#ffd166;opacity:0;direction:rtl}
.lesson-custom-scope .ph-cine .s-pl.a{animation:m-pla 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-pl.b{animation:m-plb 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-lb{animation:m-lb 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(1) .n{animation:m-neu0 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(1) .c{animation:m-chg0 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(2) .n{animation:m-neu1 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(2) .c{animation:m-chg1 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(3) .n{animation:m-neu2 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(3) .c{animation:m-chg2 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(4) .n{animation:m-neu3 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(4) .c{animation:m-chg3 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(5) .n{animation:m-neu4 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(5) .c{animation:m-chg4 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(6) .n{animation:m-neu5 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(6) .c{animation:m-chg5 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(7) .n{animation:m-neu6 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(7) .c{animation:m-chg6 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(8) .n{animation:m-neu7 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(8) .c{animation:m-chg7 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(9) .n{animation:m-neu8 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-ch i:nth-child(9) .c{animation:m-chg8 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-q{animation:m-q 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-glow{animation:m-gl 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-bat{animation:m-bat 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-tp{animation:m-bat 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-tm{animation:m-bat 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-w1{animation:m-w1 50s cubic-bezier(.25,.8,.25,1) infinite;transform-origin:50% 100%;}
.lesson-custom-scope .ph-cine .s-w3{animation:m-w3 50s cubic-bezier(.25,.8,.25,1) infinite;transform-origin:50% 0;}
.lesson-custom-scope .ph-cine .s-w4{animation:m-w4 50s cubic-bezier(.25,.8,.25,1) infinite;transform-origin:50% 0;}
.lesson-custom-scope .ph-cine .s-w5{animation:m-w5 50s cubic-bezier(.25,.8,.25,1) infinite;transform-origin:0 50%;}
.lesson-custom-scope .ph-cine .s-w6{animation:m-w6 50s cubic-bezier(.25,.8,.25,1) infinite;transform-origin:50% 100%;}
.lesson-custom-scope .ph-cine .s-fl{animation:m-fl 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .ph-cine .s-f i:nth-child(1){animation:m-fd0 50s cubic-bezier(.25,.8,.25,1) infinite;transform-origin:50% 0;}
.lesson-custom-scope .ph-cine .s-f i:nth-child(2){animation:m-fd1 50s cubic-bezier(.25,.8,.25,1) infinite;transform-origin:50% 0;}
.lesson-custom-scope .ph-cine .s-f i:nth-child(3){animation:m-fd2 50s cubic-bezier(.25,.8,.25,1) infinite;transform-origin:50% 0;}
.lesson-custom-scope .ph-cine .s-f i:nth-child(4){animation:m-fd3 50s cubic-bezier(.25,.8,.25,1) infinite;transform-origin:50% 0;}
.lesson-custom-scope .ph-cine .s-f i:nth-child(5){animation:m-fd4 50s cubic-bezier(.25,.8,.25,1) infinite;transform-origin:50% 0;}
.lesson-custom-scope .ph-cine .s-f i:nth-child(6){animation:m-fd5 50s cubic-bezier(.25,.8,.25,1) infinite;transform-origin:50% 0;}
.lesson-custom-scope .ph-cine .s-f i:nth-child(7){animation:m-fd6 50s cubic-bezier(.25,.8,.25,1) infinite;transform-origin:50% 0;}
.lesson-custom-scope .ph-cine .s-f i:nth-child(8){animation:m-fd7 50s cubic-bezier(.25,.8,.25,1) infinite;transform-origin:50% 0;}
.lesson-custom-scope .ph-cine .s-f i:nth-child(9){animation:m-fd8 50s cubic-bezier(.25,.8,.25,1) infinite;transform-origin:50% 0;}
.lesson-custom-scope .ph-cine .s-f i:nth-child(10){animation:m-fd9 50s cubic-bezier(.25,.8,.25,1) infinite;transform-origin:50% 0;}
.lesson-custom-scope .ph-cine .s-net{animation:m-net 50s cubic-bezier(.25,.8,.25,1) infinite;}
.lesson-custom-scope .s-fl.t .s-e:nth-child(1){animation:m-dt 3s linear infinite;animation-delay:-0.0s}
.lesson-custom-scope .s-fl.b .s-e:nth-child(1){animation:m-db 3s linear infinite;animation-delay:-0.0s}
.lesson-custom-scope .s-fl.t .s-e:nth-child(2){animation:m-dt 3s linear infinite;animation-delay:-0.6s}
.lesson-custom-scope .s-fl.b .s-e:nth-child(2){animation:m-db 3s linear infinite;animation-delay:-0.6s}
.lesson-custom-scope .s-fl.t .s-
```

Keyframes referenced: `lab-fl1`, `lab-fl2`, `lab-fl3`, `m-bat`, `m-chg0`, `m-chg1`, `m-chg2`, `m-chg3`, `m-chg4`, `m-chg5`, `m-chg6`, `m-chg7`, `m-chg8`, `m-db`, `m-dt`, `m-fd0`, `m-fd1`, `m-fd2`, `m-fd3`, `m-fd4`, `m-fd5`, `m-fd6`, `m-fd7`, `m-fd8`, `m-fd9`, `m-fl`, `m-gl`, `m-lb`, `m-net`, `m-neu0`, `m-neu1`, `m-neu2`, `m-neu3`, `m-neu4`, `m-neu5`, `m-neu6`, `m-neu7`, `m-neu8`, `m-pla`, `m-plb`, `m-q`, `m-w1`, `m-w3`, `m-w4`, `m-w5`, `m-w6`, `ph-pop`, `pt-pulse`

## Lab: distance

Class root: `.ph-lab` | HTML 1488 chars | CSS rules 121

```html
<div class="ph-lab ld">
  <p class="ph-lab-head"><em>&#128207;</em>غيّر البعد d وراقب المجال</p>
  <details class="pt o1" open><summary>d = ⁦0.5 cm⁩</summary><div class="note">d صغير جدًا مقارنة بعرض الصفيحة (⁦10 cm⁩): خطوط المجال مستقيمة ومتوازية — مجال منتظم.</div></details><details class="pt o2"><summary>d = ⁦1 cm⁩</summary><div class="note">ما زال d صغيرًا: المجال منتظم تقريبًا، ويمكن إهمال انحناء الخطوط عند الحافات.</div></details><details class="pt o3"><summary>d = ⁦2.5 cm⁩</summary><div class="note">d يكبر: تظهر خطوط منحنية عند الحافات، ولم يعد من الدقيق عدّ المجال منتظمًا.</div></details><details class="pt o4"><summary>d = ⁦5 cm⁩</summary><div class="note">d كبير بالنسبة للصفيحة: المجال غير منتظم بوضوح، فالحافات مؤثرة.</div></details>
  <div class="ph-screen"><div class="s-st s-dist" role="img" aria-label="متسعة بعدها d يتغير وخطوط المجال بين صفيحتيها"><div class="pa"></div><div class="pb"></div><div class="df"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="fr l"></div><div class="fr r"></div><div class="dd"><i class="ln"></i><i class="t1"></i><i class="t2"></i><b class="tx">d</b></div><div class="s-dl s-dl1"><b>d = ⁦0.5 cm⁩</b></div><div class="s-dl s-dl2"><b>d = ⁦1 cm⁩</b></div><div class="s-dl s-dl3"><b>d = ⁦2.5 cm⁩</b></div><div class="s-dl s-dl4"><b>d = ⁦5 cm⁩</b></div><div class="s-wd"><i></i><b>⁦10 cm⁩</b></div></div></div>
  <p class="ph-hint">الصفيحتان عرض كل منهما ⁦10 cm⁩، والرسم تقريبي للتوضيح.</p>
</div>
```

```css
.lesson-custom-scope .s-st{position:relative;width:60em;height:34em;margin:0 auto;font-size:min(calc((100vw - 4.2rem)/60),.66rem);color:#fff;direction:ltr;border-radius:1.2em;overflow:hidden;background:radial-gradient(circle at 18% 8%,#22357a 0,#0c1738 55%,#080f26 100%);line-height:1.2}
.lesson-custom-scope .s-st::before{content:"";position:absolute;inset:0;background:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px) 0 0/2.5em 2.5em,linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px) 0 0/2.5em 2.5em}
.lesson-custom-scope .s-st>*{position:absolute}
.lesson-custom-scope .s-st b,.lesson-custom-scope .s-st i,.lesson-custom-scope .s-st u{font-style:normal;font-weight:700;text-decoration:none}
.lesson-custom-scope .s-d .ln{position:absolute;left:1em;top:0;bottom:0;width:.25em;background:#ffd166}
.lesson-custom-scope .s-d .t1,.lesson-custom-scope .s-d .t2{position:absolute;left:.35em;width:1.55em;height:.25em;background:#ffd166}
.lesson-custom-scope .s-d .t1{top:0}
.lesson-custom-scope .s-d .t2{bottom:0}
.lesson-custom-scope .s-d .tx{position:absolute;left:1.7em;top:50%;margin-top:-1.4em;font-size:2.2em;color:#ffd166;font-family:Georgia,serif;font-style:italic}
.lesson-custom-scope .ph-lab{display:flex;flex-direction:column;gap:.55rem;background:var(--card);border:1px solid var(--line);border-radius:1.3rem;padding:.9rem;margin:1.2rem 0;box-shadow:0 10px 24px -18px rgba(11,29,77,.5)}
.lesson-custom-scope .ph-lab-head{order:-2;display:flex;align-items:center;gap:.55rem;font-weight:800;font-size:.98rem;margin:0 0 .3rem}
.lesson-custom-scope .ph-lab-head em{font-style:normal;font-size:1.25rem}
.lesson-custom-scope .pt{margin:0}
.lesson-custom-scope .pt summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:.6rem;min-height:2.9rem;padding:.35rem 1rem;border:1.5px solid var(--line);border-radius:.95rem;font-weight:700;font-size:.97rem;background:var(--card);transition:border-color .2s,transform .2s}
.lesson-custom-scope .pt summary::-webkit-details-marker{display:none}
.lesson-custom-scope .pt summary:hover{border-color:var(--neg);transform:translateY(-1px)}
.lesson-custom-scope .pt summary::after{content:"";margin-inline-start:auto;width:.55rem;height:.55rem;border:solid var(--neg);border-width:0 0 2.5px 2.5px;transform:rotate(-45deg);transition:transform .25s}
.lesson-custom-scope .pt summary:focus-visible{outline:3px solid #ffd166;outline-offset:2px}
.lesson-custom-scope .pt[open] summary{background:linear-gradient(135deg,#1F6FEB,#1448A3);color:#fff;border-color:transparent}
.lesson-custom-scope .pt[open] summary::after{border-color:#fff;transform:rotate(135deg)}
.lesson-custom-scope .pt .note{padding:.7rem 1rem .5rem;font-size:.95rem;line-height:1.85;animation:ph-pop .3s ease}
.lesson-custom-scope .ph-screen{order:-1;border-radius:1rem;overflow:hidden;background:#0A1330;padding:.4rem}
.lesson-custom-scope .ph-hint{order:5;font-size:.78rem;color:var(--muted);margin:.5rem 0 0}
.lesson-custom-scope .s-dist{--g:1.8}
.lesson-custom-scope .s-dist .pa,.lesson-custom-scope .s-dist .pb{left:16em;width:36em;height:2.4em;border-radius:.5em;background:linear-gradient(180deg,#f6f9ff,#b3bfdc 55%,#8190b8);box-shadow:0 .3em 1em rgba(0,0,0,.45),inset 0 .1em 0 #fff;transition:top .6s}
.lesson-custom-scope .s-dist .pa{top:calc((34 - 4.8 - var(--g))/2*1em)}
.lesson-custom-scope .s-dist .pb{top:calc(((34 - 4.8 - var(--g))/2 + 2.4 + var(--g))*1em)}
.lesson-custom-scope .s-dist .df{left:16em;top:calc(((34 - 4.8 - var(--g))/2 + 2.4)*1em);width:36em;height:calc(var(--g)*1em);display:flex;justify-content:space-around;padding:0 1.2em;box-sizing:border-box;transition:top .6s,height .6s}
.lesson-custom-scope .s-dist .df i{position:relative;display:block;width:.28em;height:100%;border-radius:1em;background:linear-gradient(180deg,rgba(53,208,127,.2),#35d07f)}
.lesson-custom-scope .s-dist .df i::after{content:"";position:absolute;bottom:-.05em;left:50%;margin-left:-.45em;border:.45em solid transparent;border-top:.75em solid #35d07f;border-bottom:0}
.lesson-custom-scope .s-dist .fr{top:calc(((34 - 4.8 - var(--g))/2 + 2.4)*1em);height:calc(var(--g)*1em);width:calc(var(--g)*.34em);border:.28em solid #35d07f;border-radius:50%;transition:top .6s,height .6s,width .6s,left .6s;opacity:.85}
.lesson-custom-scope .s-dist .fr.l{left:calc(16em - var(--g)*.34em);border-right:0;border-radius:100% 0 0 100%/50% 0 0 50%}
.lesson-custom-scope .s-dist .fr.r{left:52em;border-left:0;border-radius:0 100% 100% 0/0 50% 50% 0}
.lesson-custom-scope .s-dist .dd{left:54.6em;top:calc(((34 - 4.8 - var(--g))/2 + 2.4)*1em);height:calc(var(--g)*1em);width:4em;transition:top .6s,height .6s}
.lesson-custom-scope .s-dist .dd .ln{position:absolute;left:1em;top:0;bottom:0;width:.25em;background:#ffd166}
.lesson-custom-scope .s-dist .dd .t1,.lesson-custom-scope .s-dist .dd .t2{position:absolute;left:.35em;width:1.55em;height:.25em;background:#ffd166}
.lesson-custom-scope .s-dist .dd .t1{top:0}
.lesson-custom-scope .s-dist .dd .t2{bottom:0}
.lesson-custom-scope .s-dl{left:2em;top:2em;opacity:0;transition:opacity .4s;background:rgba(255,209,102,.14);border:.15em solid #ffd166;border-radius:.8em;padding:.3em 1em}
.lesson-custom-scope .s-dl b{font-size:2.2em;color:#ffd166}
.lesson-custom-scope .s-wd{left:16em;top:30.2em;width:36em;height:2.4em}
.lesson-custom-scope .s-wd i{position:absolute;left:0;right:0;top:1em;height:.25em;background:#9fb0dd}
.lesson-custom-scope .s-wd b{position:absolute;left:50%;top:-.4em;margin-left:-3em;width:6em;text-align:center;background:#0c1738;color:#cfd9f7;font-size:1.9em}
.lesson-custom-scope .s-dist .dd .tx{position:absolute;left:1.7em;top:50%;margin-top:-1.4em;font-size:2.2em;color:#ffd166;font-family:Georgia,serif;font-style:italic}
.lesson-custom-scope .s-sy .t1{top:1.2em;animation:sy-t1 10s ease-in-out infinite}
.lesson-custom-scope .s-sy .t2{top:1.2em;animation:sy-t2 10s ease-in-out infinite}
.lesson-custom-scope .lb .ph-screen .s-ch i .c{opacity:0;transform:scale(.3)}
.lesson-custom-scope .lb .ph-screen .s-ch i .n{opacity:1}
.lesson-custom-scope .lb .ph-screen .s-f{opacity:0}
.lesson-custom-scope .lb .ph-screen .s-q{opacity:0}
.lesson-custom-scope .lb .ph-screen .s-net{opacity:0}
.lesson-custom-scope .lb .ph-screen .s-glow{opacity:0}
.lesson-custom-scope .lb .ph-screen .s-lev{transform:rotate(-32deg)}
.lesson-custom-scope .lb .sw[open] ~ .ph-screen .s-lev{transform:none}
.lesson-custom-scope .lb .sw[open] ~ .ph-screen .s-net{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .ph-screen .s-fl{animation:lab-fl1 2.6s linear forwards}
.lesson-custom-scope .lb .sw[open] ~ .ph-screen .s-glow{opacity:.35}
.lesson-custom-scope .lb .sw[open] ~ .ph-screen .s-q{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .ph-screen .s-q b{transform:scale(.75)}
.lesson-custom-scope .lb .sw[open] ~ .ph-screen .s-ch i .c{opacity:1;transform:none}
.lesson-custom-scope .lb .sw[open] ~ .ph-screen .s-ch i .n{opacity:0}
.lesson-custom-scope .lb .sw[open] ~ .ph-screen .s-f{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .ph-screen .s-f i{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .ph-screen .s-ch i:not(:nth-child(3n+2)) .c{opacity:0;transform:scale(.3)}
.lesson-custom-scope .lb .sw[open] ~ .ph-screen .s-ch i:not(:nth-child(3n+2)) .n{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .ph-screen .s-f i:not(:nth-child(4n+2)){opacity:0}
.lesson-custom-scope .lb .sw[open] ~ .o1[open] ~ .ph-screen .s-fl{animation:lab-fl1 2.6s linear forwards}
.lesson-custom-scope .lb .sw[open] ~ .o1[open] ~ .ph-screen .s-glow{opacity:.35}
.lesson-custom-scope .lb .sw[open] ~ .o1[open] ~ .ph-screen .s-q{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .o1[open] ~ .ph-screen .s-q b{transform:scale(.75)}
.lesson-custom-scope .lb .sw[open] ~ .o1[open] ~ .ph-screen .s-ch i .c{opacity:1;transform:none}
.lesson-custom-scope .lb .sw[open] ~ .o1[open] ~ .ph-screen .s-ch i .n{opacity:0}
.lesson-custom-scope .lb .sw[open] ~ .o1[open] ~ .ph-screen .s-f{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .o1[open] ~ .ph-screen .s-f i{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .o1[open] ~ .ph-screen .s-ch i:not(:nth-child(3n+2)) .c{opacity:0;transform:scale(.3)}
.lesson-custom-scope .lb .sw[open] ~ .o1[open] ~ .ph-screen .s-ch i:not(:nth-child(3n+2)) .n{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .o1[open] ~ .ph-screen .s-f i:not(:nth-child(4n+2)){opacity:0}
.lesson-custom-scope .lb .sw[open] ~ .o2[open] ~ .ph-screen .s-fl{animation:lab-fl2 3.6s linear forwards}
.lesson-custom-scope .lb .sw[open] ~ .o2[open] ~ .ph-screen .s-glow{opacity:.65}
.lesson-custom-scope .lb .sw[open] ~ .o2[open] ~ .ph-screen .s-q{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .o2[open] ~ .ph-screen .s-q b{transform:scale(.92)}
.lesson-custom-scope .lb .sw[open] ~ .o2[open] ~ .ph-screen .s-ch i .c{opacity:1;transform:none}
.lesson-custom-scope .lb .sw[open] ~ .o2[open] ~ .ph-screen .s-ch i .n{opacity:0}
.lesson-custom-scope .lb .sw[open] ~ .o2[open] ~ .ph-screen .s-f{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .o2[open] ~ .ph-screen .s-f i{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .o2[open] ~ .ph-screen .s-ch i:nth-child(3n) .c{opacity:0;transform:scale(.3)}
.lesson-custom-scope .lb .sw[open] ~ .o2[open] ~ .ph-screen .s-ch i:nth-child(3n) .n{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .o2[open] ~ .ph-screen .s-f i:nth-child(3n){opacity:0}
.lesson-custom-scope .lb .sw[open] ~ .o3[open] ~ .ph-screen .s-fl{animation:lab-fl3 4.8s linear forwards}
.lesson-custom-scope .lb .sw[open] ~ .o3[open] ~ .ph-screen .s-glow{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .o3[open] ~ .ph-screen .s-q{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .o3[open] ~ .ph-screen .s-q b{transform:scale(1.08)}
.lesson-custom-scope .lb .sw[open] ~ .o3[open] ~ .ph-screen .s-ch i .c{opacity:1;transform:none}
.lesson-custom-scope .lb .sw[open] ~ .o3[open] ~ .ph-screen .s-ch i .n{opacity:0}
.lesson-custom-scope .lb .sw[open] ~ .o3[open] ~ .ph-screen .s-f{opacity:1}
.lesson-custom-scope .lb .sw[open] ~ .o3[open] ~ .ph-screen .s-f i{opacity:1}
.lesson-custom-scope .lp .o1[open] ~ .ph-screen .s-hl.a{opacity:1}
.lesson-custom-scope .lp .o1[open] ~ .ph-screen .s-glow.a{opacity:1}
.lesson-custom-scope .lp .o1[open] ~ .ph-screen .s-lb.a b{transform:scale(1.35)}
.lesson-custom-scope .lp .o2[open] ~ .ph-screen .s-hl.b{opacity:1}
.lesson-custom-scope .lp .o2[open] ~ .ph-screen .s-glow.b{opacity:1}
.lesson-custom-scope .lp .o2[open] ~ .ph-screen .s-lb.b b{transform:scale(1.35)}
.lesson-custom-scope .lp .o3[open] ~ .ph-screen .s-gap{opacity:1}
.lesson-custom-scope .lp .o3[open] ~ .ph-screen .s-ins{opacity:1}
.lesson-custom-scope .lp .o4[open] ~ .ph-screen .s-A1{opacity:1}
.lesson-custom-scope .lp .o4[open] ~ .ph-screen .s-A2{opacity:1}
.lesson-custom-scope .lp .o4[open] ~ .ph-screen .s-pl{filter:brightness(1.2)}
.lesson-custom-scope .lp .o5[open] ~ .ph-screen .s-d{opacity:1;animation:pt-pulse 1.1s ease-in-out infinite}
.lesson-custom-scope .ld .ph-screen .s-dl1{opacity:1}
.lesson-custom-scope .ld .o2[open] ~ .ph-screen .s-dist{--g:3.6}
.lesson-custom-scope .ld .o2[open] ~ .ph-screen .s-dl2{opacity:1}
.lesson-custom-scope .ld .o2[open] ~ .ph-screen .s-dl1{opacity:0}
.lesson-custom-scope .ld .o3[open] ~ .ph-screen .s-dist{--g:9}
.lesson-custom-scope .ld .o3[open] ~ .ph-screen .s-dl3{opacity:1}
.lesson-custom-scope .ld .o3[open] ~ .ph-screen .s-dl1{opacity:0}
.lesson-custom-scope .ld .o3[open] ~ .ph-screen .s-dl2{opacity:0}
.lesson-custom-scope .ld .o4[open] ~ .ph-screen .s-dist{--g:18}
.lesson-custom-scope .ld .o4[open] ~ .ph-screen .s-dl4{opacity:1}
.lesson-custom-scope .ld .o4[open] ~ .ph-screen .s-dl1{opacity:0}
.lesson-custom-scope .ld .o4[open] ~ .ph-screen .s-dl2{opacity:0}
.lesson-custom-scope .ld .o4[open] ~ .ph-screen .s-dl3{opacity:0}
```

Keyframes referenced: `lab-fl1`, `lab-fl2`, `lab-fl3`, `ph-pop`, `pt-pulse`, `sy-t1`, `sy-t2`

## Reveal panel

Class root: `.ph-det` | HTML 490 chars | CSS rules 11

```html
<details class="ph-det">
  <summary>فكّر قبل أن تفتح: لماذا تقع الشحنتان على السطحين المتقابلين؟</summary>
  <div class="ph-det-body">
    <p>لأن الشحنتين مختلفتان في النوع فتتجاذبان؛ فتجتمع كل شحنة على السطح الأقرب إلى الشحنة المقابلة. شاهد التجاذب:</p>
    <div class="ph-att" aria-hidden="true"><b class="ap">+</b><i></i><b class="an">&minus;</b></div>
    <p>وهذا يعني أن الصفيحتين تحملان شحنتين متساويتين مقدارًا ومختلفتين نوعًا، فيكون صافي الشحنة عليهما صفرًا.</p>
  </div>
</details>
```

```css
.lesson-custom-scope .ph-det{background:var(--card);border:1px solid var(--line);border-radius:1.1rem;margin:1rem 0;overflow:hidden}
.lesson-custom-scope .ph-det summary{cursor:pointer;padding:.9rem 1rem;font-weight:800;font-size:.95rem;list-style:none;display:flex;align-items:center;gap:.6rem;min-height:2.75rem}
.lesson-custom-scope .ph-det summary::-webkit-details-marker{display:none}
.lesson-custom-scope .ph-det summary::before{content:"\1F914";font-size:1.2rem}
.lesson-custom-scope .ph-det[open] summary{background:rgba(232,98,44,.08)}
.lesson-custom-scope .ph-det-body{padding:.4rem 1rem 1rem;font-size:.96rem}
.lesson-custom-scope .ph-att{position:relative;height:5.2rem;margin:.6rem 0 .2rem;background:#0A1330;border-radius:.9rem;overflow:hidden;direction:ltr}
.lesson-custom-scope .ph-att b{position:absolute;top:50%;margin-top:-1.1rem;width:2.2rem;height:2.2rem;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-size:1.2rem}
.lesson-custom-scope .ph-att .ap{left:18%;background:radial-gradient(circle at 35% 30%,#ffc29a,#ff7a3d 55%,#c44a14);animation:ph-ap 2.4s ease-in-out infinite}
.lesson-custom-scope .ph-att .an{right:18%;background:radial-gradient(circle at 35% 30%,#a9ccff,#3b86ff 55%,#1a4fb3);animation:ph-an 2.4s ease-in-out infinite}
.lesson-custom-scope .ph-att i{position:absolute;left:30%;right:30%;top:50%;height:0;border-top:2px dashed rgba(255,255,255,.5)}
```

Keyframes referenced: `ph-an`, `ph-ap`

## Practice banner

Class root: `.ph-practice` | HTML 128 chars | CSS rules 3

```html
<section class="ph-practice"><b>&#127919; اختبر نفسك</b><span>الأسئلة تأتي هنا في النهاية — بعد أن شاهدت وجرّبت</span></section>
```

```css
.lesson-custom-scope .ph-practice{text-align:center;margin:3rem 0 1.2rem;padding:1.5rem 1rem;border-radius:1.3rem;color:#fff;background:linear-gradient(120deg,#0B1D4D,#1448A3 60%,#B8431A)}
.lesson-custom-scope .ph-practice b{display:block;font-size:1.3rem;font-weight:800;margin:0 0 .25rem}
.lesson-custom-scope .ph-practice span{font-size:.88rem;opacity:.92}
```

## Closing banner

Class root: `.ph-closing` | HTML 115 chars | CSS rules 3

```html
<footer class="ph-closing"><b>أحسنت! أنهيت القسم 2-1</b><span>الدرس التالي: القسم 3-1 &mdash; السعة</span></footer>
```

```css
.lesson-custom-scope .ph-closing{text-align:center;margin-top:2.4rem;padding:1.9rem 1.2rem;border-radius:1.3rem;color:#fff;background:linear-gradient(120deg,#0B1D4D,#1448A3 55%,#B8431A)}
.lesson-custom-scope .ph-closing b{display:block;font-size:1.15rem;font-weight:800;margin-bottom:.3rem}
.lesson-custom-scope .ph-closing span{font-size:.86rem;opacity:.92}
```
