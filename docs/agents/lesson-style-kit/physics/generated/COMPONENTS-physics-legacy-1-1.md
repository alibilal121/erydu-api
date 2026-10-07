# Component catalogue: Physics LEGACY components from section 1-1 (formulas, tables, worked example, diagrams). Copy structure and CSS; apply the fixes listed in PHYSICS-RULES section 9

Each entry = the exact HTML from the reference lesson (Arabic text is that lesson's content; the STRUCTURE and CLASS NAMES are the standard) + every CSS rule that targets its classes. `<SPRITE>` = an inline SVG data URI defined in the generator source.

## Constants / data table

Class root: `.ph-table` | HTML 709 chars | CSS rules 6

```html
<table class="ph-table">
      <thead><tr><th>الرمز</th><th>المعنى</th><th>القيمة / الوحدة</th></tr></thead>
      <tbody>
        <tr><td class="sym">k</td><td>ثابت التناسب في قانون كولوم</td><td dir="ltr">9 &times; 10&#8313; N&middot;m&sup2;/C&sup2;</td></tr>
        <tr><td class="sym">&epsilon;&#8320;</td><td>سماحية الفراغ</td><td dir="ltr">8.85 &times; 10&#8315;&sup1;&sup2; C&sup2;/N&middot;m&sup2;</td></tr>
        <tr><td class="sym">Q</td><td>الشحنة الكهربائية على الموصل</td><td dir="ltr">C</td></tr>
        <tr><td class="sym">V</td><td>جهد الموصل</td><td dir="ltr">V</td></tr>
        <tr><td class="sym">r</td><td>البعد عن مركز الشحنة</td><td dir="ltr">m</td></tr>
      </tbody>
    </table>
```

```css
.lesson-custom-scope .ph-table{ width:100%; border-collapse:collapse; background:var(--card); border-radius:.9rem; overflow:hidden; font-size:.88rem; margin:.9rem 0; }
.lesson-custom-scope .ph-table th{ background:var(--navy); color:#fff; padding:.55rem .7rem; text-align:start; font-weight:700; }
.lesson-custom-scope .ph-table td{ padding:.5rem .7rem; border-bottom:1px solid var(--line); }
.lesson-custom-scope .ph-table tr:last-child td{ border-bottom:none; }
.lesson-custom-scope .ph-table tr:nth-child(even) td{ background:rgba(31,111,235,.04); }
.lesson-custom-scope .ph-table .sym{ font-family:"Times New Roman",Georgia,serif; font-style:italic; font-weight:700; font-size:1rem; }
```

## Formula box (needs the .ltr fix, see PHYSICS-RULES)

Class root: `.ph-formula` | HTML 255 chars | CSS rules 7

```html
<div class="ph-formula" dir="ltr"><i>V</i> = <span class="ph-frac"><span class="n">1</span><span class="d">4<i>&pi;&epsilon;</i>&#8320;</span></span> &times; <span class="ph-frac"><span class="n"><i>Q</i></span><span class="d"><i>r</i></span></span></div>
```

```css
.lesson-custom-scope .ph-formula{ text-align:center; font-size:1.45rem; font-weight:700; background:var(--card); border:1px dashed var(--pos); border-radius:.9rem; padding:.9rem .6rem; color:var(--pos-deep); margin:.9rem 0; font-family:"Times New Roman",Georgia,serif; }
.lesson-custom-scope .ph-formula i{ font-style:italic; }
.lesson-custom-scope .ph-frac{ display:inline-block; vertical-align:middle; text-align:center; margin-inline:.3rem; line-height:1.25; }
.lesson-custom-scope .ph-frac .n{ display:block; padding:0 .35rem; border-bottom:2px solid currentColor; }
.lesson-custom-scope .ph-frac .d{ display:block; padding:0 .35rem; }
.lesson-custom-scope .ph-formula.sm{ font-size:1.2rem; }
.lesson-custom-scope .sa-pl.n{ background:var(--neg); margin-inline-start:1.1rem; }
```

## Worked example (given/find/formula/substitution/answer)

Class root: `.ph-example` | HTML 748 chars | CSS rules 6

```html
<div class="ph-example">
      <p class="ph-example-title">مثال توضيحي: كم يبلغ الجهد؟</p>
      <dl class="ph-wex">
        <dt>المعطيات</dt><dd>r = 0.10 m, &nbsp;Q = 1 &micro;C = 1 &times; 10&#8315;&#8310; C</dd>
        <dt>المطلوب</dt><dd>V</dd>
        <dt>القانون</dt><dd>V = kQ / r</dd>
        <dt>التعويض</dt><dd>V = (9 &times; 10&#8313;)(1 &times; 10&#8315;&#8310;) / 0.10</dd>
        <dt>الجواب</dt><dd>V = 9 &times; 10&#8308; V = 90 kV</dd>
      </dl>
      <p class="ph-ep">شحنة صغيرة جدًا، جزء من مليون كولوم، تعطي كرة بحجم قبضة اليد جهدًا يقارب تسعين ألف فولت! لذلك لا نستطيع تخزين شحنات كبيرة على كرة منفردة قبل أن يحدث التفريغ. (للهواء حدّ لا يتحمّل المجال الكهربائي بعده، وسترى جدول قوة العزل في القسم 4-1، ص 13.)</p>
    </div>
```

```css
.lesson-custom-scope .ph-example{ background:var(--card); border:1px solid var(--line); border-inline-start:.35rem solid var(--pos); border-radius:1rem; padding:1rem 1.1rem; margin:1rem 0; }
.lesson-custom-scope .ph-example-title{ font-weight:800; margin:0 0 .6rem; }
.lesson-custom-scope .ph-ep{ margin:.7rem 0 0; }
.lesson-custom-scope .ph-wex{ margin:0; display:grid; grid-template-columns:auto 1fr; gap:.35rem .8rem; font-size:.94rem; }
.lesson-custom-scope .ph-wex dt{ font-weight:800; color:var(--neg-deep); }
.lesson-custom-scope .ph-wex dd{ margin:0; direction:ltr; text-align:start; unicode-bidi:isolate; }
```

## Definition card

Class root: `.ph-def` | HTML 218 chars | CSS rules 3

```html
<div class="ph-def">
      <p class="ph-def-term">المتسعة (Capacitor)</p>
      <p>جهاز يُستعمل لتخزين الشحنات الكهربائية والطاقة الكهربائية، ويتكوّن من زوج (أو أكثر) من الصفائح الموصلة يفصل بينهما عازل.</p>
    </div>
```

```css
.lesson-custom-scope .ph-def{ background:linear-gradient(135deg,rgba(31,111,235,.09),rgba(232,98,44,.09)); border:1px solid var(--line); border-radius:1.2rem; padding:1.1rem 1.2rem; margin:1rem 0; }
.lesson-custom-scope .ph-def-term{ font-weight:800; color:var(--navy); font-size:1.08rem; margin:0 0 .3rem; }
.lesson-custom-scope .ph-def p{ margin:0; font-size:1rem; }
```

## Cause-and-effect chain (numbered steps)

Class root: `.ph-flow` | HTML 334 chars | CSS rules 11

```html
<ol class="ph-flow">
      <li><b class="fn">1</b>نضيف شحنة Q إلى موصل منفرد معزول</li><li><b class="fn">2</b>يرتفع جهد الموصل V</li><li><b class="fn">3</b>يزداد فرق الجهد بينه وبين الهواء المحيط به</li><li><b class="fn">4</b>يزداد مقدار المجال الكهربائي</li><li><b class="fn">5</b>قد يحدث التفريغ الكهربائي خلال الهواء</li>
    </ol>
```

```css
.lesson-custom-scope .ph-flow{ list-style:none; padding:0; margin:1rem 0 1.4rem; display:flex; flex-direction:column; gap:.7rem; }
.lesson-custom-scope .ph-flow li{ position:relative; background:var(--card); border:1px solid var(--line); border-radius:.9rem; font-size:.96rem; }
.lesson-custom-scope .ph-lesson[dir="rtl"] .ph-flow li{ padding:.65rem 3.3rem .65rem 1rem; }
.lesson-custom-scope .ph-lesson[dir="ltr"] .ph-flow li{ padding:.65rem 1rem .65rem 3.3rem; }
.lesson-custom-scope .ph-flow .fn{ position:absolute; top:50%; margin-top:-.85rem; width:1.7rem; height:1.7rem; line-height:1.7rem; text-align:center; border-radius:50%; background:var(--navy); color:#fff; font-weight:800; font-size:.8rem; }
.lesson-custom-scope .ph-lesson[dir="rtl"] .ph-flow .fn{ right:.8rem; }
.lesson-custom-scope .ph-lesson[dir="ltr"] .ph-flow .fn{ left:.8rem; }
.lesson-custom-scope .ph-flow li:not(:last-child)::after{ content:""; position:absolute; bottom:-.72rem; width:2px; height:.72rem; background:var(--neg); }
.lesson-custom-scope .ph-lesson[dir="rtl"] .ph-flow li:not(:last-child)::after{ right:1.6rem; }
.lesson-custom-scope .ph-lesson[dir="ltr"] .ph-flow li:not(:last-child)::after{ left:1.6rem; }
.lesson-custom-scope .ph-flow li:last-child{ border-color:var(--pos); background:rgba(232,98,44,.07); }
```

## Bar gauge diagram (Q -> V)

Class root: `.ph-gauge` | HTML 669 chars | CSS rules 11

```html
<div class="ph-gauge" role="img" aria-label="ثلاث كرات: الشحنة Q تعطي جهدًا V، و2Q تعطي 2V، و3Q تعطي 3V وقد يحدث تفريغ"><table class="ph-gt"><tbody><tr>
        <td><div class="ph-ball">+</div><div class="ph-track"><div class="ph-fill ph-f1"></div></div><div class="ph-lab">Q &rarr; V</div></td>
        <td><div class="ph-ball">++</div><div class="ph-track"><div class="ph-fill ph-f2"></div></div><div class="ph-lab">2Q &rarr; 2V</div></td>
        <td><div class="ph-ball">+++</div><div class="ph-track"><div class="ph-fill ph-f3"></div></div><div class="ph-lab">3Q &rarr; 3V</div><div class="ph-spark">&#9889; خطر التفريغ</div></td>
      </tr></tbody></table></div>
```

```css
.lesson-custom-scope .ph-gauge{ background:var(--card); border:1px solid var(--line); border-radius:1.1rem; padding:.6rem .3rem; }
.lesson-custom-scope .ph-gt{ width:100%; table-layout:fixed; border-collapse:collapse; }
.lesson-custom-scope .ph-gt td{ width:33.33%; text-align:center; vertical-align:top; padding:.6rem .15rem; }
.lesson-custom-scope .ph-ball{ width:3.4rem; height:3.4rem; line-height:3.4rem; margin:0 auto .55rem; border-radius:50%; text-align:center; color:#fff; font-weight:800; font-size:1.05rem; letter-spacing:.04em; background:radial-gradient(circle at 30% 30%,#FFB78A,#E8622C 60%,#B8431A); }
.lesson-custom-scope .ph-track{ position:relative; width:1.6rem; height:6.2rem; margin:0 auto .55rem; border-radius:999px; background:#E7ECFA; overflow:hidden; }
.lesson-custom-scope .ph-fill{ position:absolute; bottom:0; left:0; right:0; border-radius:999px; background:linear-gradient(180deg,#E8622C,#1F6FEB); }
.lesson-custom-scope .ph-f1{ height:33%; }
.lesson-custom-scope .ph-f2{ height:66%; }
.lesson-custom-scope .ph-f3{ height:100%; }
.lesson-custom-scope .ph-lab{ font-weight:800; font-size:.95rem; font-family:"Times New Roman",Georgia,serif; font-style:italic; }
.lesson-custom-scope .ph-spark{ font-size:.78rem; font-weight:700; color:var(--pos-deep); text-align:center; line-height:1.3; }
```

## Parts strip (positive / insulator / negative)

Class root: `.ph-parts` | HTML 218 chars | CSS rules 9

```html
<div class="ph-parts">
      <div class="ph-part pos">موصل (صفيحة)<br>شحنة موجبة</div>
      <div class="ph-part ins">عازل<br>يفصل بينهما</div>
      <div class="ph-part neg">موصل (صفيحة)<br>شحنة سالبة</div>
    </div>
```

```css
.lesson-custom-scope .ph-hero-art .pos{ background:linear-gradient(180deg,#FFA469,#E8622C); box-shadow:0 0 22px rgba(232,98,44,.6); }
.lesson-custom-scope .ph-hero-art .neg{ background:linear-gradient(180deg,#6FB0FF,#1F6FEB); box-shadow:0 0 22px rgba(31,111,235,.7); }
.lesson-custom-scope .ph-parts{ display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:.5rem; margin:1rem 0; }
.lesson-custom-scope .ph-part{ border-radius:.9rem; padding:.75rem .4rem; text-align:center; font-size:.85rem; font-weight:700; color:#fff; }
.lesson-custom-scope .ph-part.pos{ background:var(--pos-deep); }
.lesson-custom-scope .ph-part.neg{ background:var(--neg-deep); }
.lesson-custom-scope .ph-part.ins{ background:var(--card); color:var(--ink); border:2px dashed var(--muted); }
.lesson-custom-scope .ph-o.pos{ background:radial-gradient(circle at 30% 30%,#FFB78A,#E8622C 60%,#B8431A); }
.lesson-custom-scope .ph-o.neg{ background:radial-gradient(circle at 30% 30%,#9CC4FF,#1F6FEB 60%,#1448A3); }
```

## Concept diagram (two spheres)

Class root: `.ph-concept` | HTML 336 chars | CSS rules 10

```html
<div class="ph-concept" role="img" aria-label="موصلان: أحدهما موجب والآخر سالب، يفصل بينهما عازل">
        <div class="ph-cc"><div class="ph-o pos">+</div>شحنة موجبة</div>
        <div class="ph-insul">عازل<br>(فراغ أو هواء أو مادة عازلة)</div>
        <div class="ph-cc"><div class="ph-o neg">&#8722;</div>شحنة سالبة</div>
      </div>
```

```css
.lesson-custom-scope .ph-hero-art .pos{ background:linear-gradient(180deg,#FFA469,#E8622C); box-shadow:0 0 22px rgba(232,98,44,.6); }
.lesson-custom-scope .ph-hero-art .neg{ background:linear-gradient(180deg,#6FB0FF,#1F6FEB); box-shadow:0 0 22px rgba(31,111,235,.7); }
.lesson-custom-scope .ph-part.pos{ background:var(--pos-deep); }
.lesson-custom-scope .ph-part.neg{ background:var(--neg-deep); }
.lesson-custom-scope .ph-concept{ display:flex; align-items:center; justify-content:center; gap:.7rem; padding:1.1rem .6rem; background:var(--card); border:1px solid var(--line); border-radius:1.1rem; }
.lesson-custom-scope .ph-cc{ display:flex; flex-direction:column; align-items:center; gap:.4rem; font-size:.78rem; font-weight:700; text-align:center; }
.lesson-custom-scope .ph-o{ width:4rem; height:4rem; border-radius:50%; display:flex; align-items:center; justify-content:center; color:#fff; font-size:2rem; font-weight:800; line-height:1; }
.lesson-custom-scope .ph-o.pos{ background:radial-gradient(circle at 30% 30%,#FFB78A,#E8622C 60%,#B8431A); }
.lesson-custom-scope .ph-o.neg{ background:radial-gradient(circle at 30% 30%,#9CC4FF,#1F6FEB 60%,#1448A3); }
.lesson-custom-scope .ph-insul{ flex:1; max-width:9.5rem; border:2px dashed var(--muted); border-radius:.9rem; padding:.7rem .4rem; text-align:center; font-size:.78rem; color:var(--muted); font-weight:600; }
```

## Shape cards (three capacitor shapes)

Class root: `.ph-shapes` | HTML 851 chars | CSS rules 14

```html
<div class="ph-shapes">
      <article class="ph-shape focus"><div class="ph-shape-art" aria-hidden="true"><span class="sa-pl"></span><span class="sa-pl n"></span></div><div class="ph-shape-name">المتسعة ذات الصفيحتين المتوازيتين</div><div class="ph-shape-en">Parallel plates capacitor</div><span class="ph-study">ندرسها في هذا الفصل</span></article>
      <article class="ph-shape"><div class="ph-shape-art" aria-hidden="true"><span class="sa-cyl"><b></b></span></div><div class="ph-shape-name">المتسعة ذات الأسطوانتين المتمركزتين</div><div class="ph-shape-en">Concentric cylinders</div></article>
      <article class="ph-shape"><div class="ph-shape-art" aria-hidden="true"><span class="sa-sph"><b></b></span></div><div class="ph-shape-name">المتسعة ذات الكرتين المتمركزتين</div><div class="ph-shape-en">Concentric spheres</div></article>
    </div>
```

```css
.lesson-custom-scope .ph-frac .n{ display:block; padding:0 .35rem; border-bottom:2px solid currentColor; }
.lesson-custom-scope .ph-shapes{ display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:.7rem; margin:1rem 0; }
.lesson-custom-scope .ph-shape{ position:relative; background:var(--card); border:1px solid var(--line); border-radius:1.1rem; padding:.9rem .5rem; text-align:center; }
.lesson-custom-scope .ph-shape.focus{ border:2px solid var(--neg); }
.lesson-custom-scope .ph-shape-art{ height:4.2rem; display:flex; align-items:center; justify-content:center; gap:.5rem; margin-bottom:.5rem; }
.lesson-custom-scope .sa-pl{ display:block; width:.55rem; height:3.2rem; border-radius:.2rem; background:var(--pos); }
.lesson-custom-scope .sa-pl.n{ background:var(--neg); margin-inline-start:1.1rem; }
.lesson-custom-scope .sa-cyl{ width:2.7rem; height:3.6rem; border:3px solid var(--neg); border-radius:1.4rem/.8rem; display:flex; align-items:center; justify-content:center; }
.lesson-custom-scope .sa-cyl b{ display:block; width:1.2rem; height:2.3rem; border-radius:.6rem/.4rem; background:var(--pos); }
.lesson-custom-scope .sa-sph{ width:3.5rem; height:3.5rem; border:3px solid var(--neg); border-radius:50%; display:flex; align-items:center; justify-content:center; }
.lesson-custom-scope .sa-sph b{ display:block; width:1.5rem; height:1.5rem; border-radius:50%; background:var(--pos); }
.lesson-custom-scope .ph-shape-name{ font-size:.84rem; font-weight:800; line-height:1.45; }
.lesson-custom-scope .ph-shape-en{ font-size:.7rem; color:var(--muted); line-height:1.35; }
.lesson-custom-scope .ph-study{ display:inline-block; margin-top:.4rem; font-size:.68rem; font-weight:700; color:#fff; background:var(--neg-deep); padding:.1rem .6rem; border-radius:999px; }
```

## Key terms grid

Class root: `.ph-terms` | HTML 754 chars | CSS rules 4

```html
<div class="ph-terms">
      <div class="ph-term"><b>المتسعة</b><span dir="ltr">Capacitor</span></div><div class="ph-term"><b>العازل الكهربائي</b><span dir="ltr">Dielectric</span></div><div class="ph-term"><b>الشحنة الكهربائية</b><span dir="ltr">Electric charge</span></div><div class="ph-term"><b>المجال الكهربائي</b><span dir="ltr">Electric field</span></div><div class="ph-term"><b>فرق الجهد الكهربائي</b><span dir="ltr">Electric potential difference</span></div><div class="ph-term"><b>سماحية الفراغ</b><span dir="ltr">Vacuum permittivity</span></div><div class="ph-term"><b>المتسعة ذات الصفيحتين المتوازيتين</b><span dir="ltr">Parallel plates capacitor</span></div><div class="ph-term"><b>السعة</b><span dir="ltr">Capacitance</span></div>
    </div>
```

```css
.lesson-custom-scope .ph-terms{ display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.55rem; margin:.8rem 0; }
.lesson-custom-scope .ph-term{ background:var(--card); border:1px solid var(--line); border-radius:.85rem; padding:.55rem .85rem; display:flex; flex-direction:column; }
.lesson-custom-scope .ph-term b{ font-size:.9rem; }
.lesson-custom-scope .ph-term span{ font-size:.75rem; color:var(--muted); }
```

## Summary list

Class root: `.ph-sum` | HTML 499 chars | CSS rules 7

```html
<ul class="ph-sum">
      <li>الموصل المنفرد المعزول يخزّن شحنة محدودة، وجهده V = kQ/r يرتفع مع كل شحنة تُضاف.</li><li>ارتفاع الجهد يزيد المجال الكهربائي، وقد يؤدي إلى تفريغ كهربائي في الهواء المحيط.</li><li>لذلك نادرًا ما يُستعمل الموصل المنفرد لتخزين الشحنات الكهربائية.</li><li>المتسعة جهاز من موصلين (صفيحتين) يفصل بينهما عازل، يخزّن الشحنة والطاقة الكهربائية.</li><li>من أشكالها: ذات الصفيحتين المتوازيتين، وذات الأسطوانتين المتمركزتين، وذات الكرتين المتمركزتين؛ وسنتناول الأولى.</li>
    </ul>
```

```css
.lesson-custom-scope .ph-sum{ list-style:none; padding:0; margin:.6rem 0; display:grid; gap:.55rem; }
.lesson-custom-scope .ph-sum li{ position:relative; background:var(--card); border:1px solid var(--line); border-radius:.9rem; font-size:.96rem; }
.lesson-custom-scope .ph-lesson[dir="rtl"] .ph-sum li{ padding:.65rem 2.7rem .65rem 1rem; }
.lesson-custom-scope .ph-lesson[dir="ltr"] .ph-sum li{ padding:.65rem 1rem .65rem 2.7rem; }
.lesson-custom-scope .ph-sum li::before{ content:"\2713"; position:absolute; top:.65rem; color:var(--mint); font-weight:800; }
.lesson-custom-scope .ph-lesson[dir="rtl"] .ph-sum li::before{ right:.9rem; }
.lesson-custom-scope .ph-lesson[dir="ltr"] .ph-sum li::before{ left:.9rem; }
```
