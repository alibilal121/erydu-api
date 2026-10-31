# -*- coding: utf-8 -*-
def slot(i):
    return '<div class="ph-slot"><div data-block="%s"></div></div>' % i

def row(cls, g):
    return '<div class="s-ch %s">%s</div>' % (cls, ''.join('<i><b class="n">&plusmn;</b><b class="c">%s</b></i>' % g for _ in range(9)))

PL = '<div class="s-pl a"></div><div class="s-pl b"></div>'
GL = '<div class="s-glow a"></div><div class="s-glow b"></div>'
LB = '<div class="s-lb a"><b>a</b></div><div class="s-lb b"><b>b</b></div>'
FD = '<div class="s-f">' + '<i></i>' * 10 + '</div>'
DB = '<div class="s-d"><i class="ln"></i><i class="t1"></i><i class="t2"></i><b class="tx">d</b></div>'
QL = '<div class="s-q a"><b>+Q</b></div><div class="s-q b"><b>&minus;Q</b></div>'
EL = '<div class="s-E"><b>E</b></div>'
FLW = '<div class="s-fl t">' + '<b class="s-e">&minus;</b>' * 5 + '</div><div class="s-fl b">' + '<b class="s-e">&minus;</b>' * 5 + '</div>'
NET = '<div class="s-net"><b>+Q + (&minus;Q) = 0</b></div>'
SYM = '<div class="s-sm"><i class="l1"></i><i class="p1"></i><i class="p2"></i><i class="l2"></i></div>'

def bat(T):
    return ('<div class="s-bat"><b class="p">+</b><b class="t">%s</b><b class="m">&minus;</b></div><i class="s-tp"></i><i class="s-tm"></i>' % T("بطارية", "Battery"))

def wires(full=True):
    w = '<i class="s-w s-w1"></i>'
    w += '<i class="s-w s-w2"></i>' if full else '<i class="s-w s-w2a"></i><i class="s-w s-w2b"></i>'
    return w + '<i class="s-w s-w3"></i><i class="s-w s-w4"></i><i class="s-w s-w5"></i><i class="s-w s-w6"></i>'

def layout(lang, nact):
    ar = lang == "ar"
    T = lambda a, e: a if ar else e
    d = 'rtl' if ar else 'ltr'
    TB = T("&#128214; من الكتاب", "&#128214; From the book")
    TX = T("&#128161; إضافة توضيحية", "&#128161; Our added illustration")
    ins = '<div class="s-ins"><b>%s</b></div>' % T("عازل", "Insulator")

    movie_stage = ('<div class="s-st" role="img" aria-label="%s">' % T("رسم متحرك يوضح شحن المتسعة بالبطارية", "Animation showing a capacitor being charged by a battery")
                   + PL + GL + LB + row('a', '+') + row('b', '&minus;') + FD + EL + DB + ins + QL + bat(T) + wires(True) + FLW + NET + SYM + '</div>')
    caps = [T("صفيحتان موصلتان مستويتان ومتوازيتان بينهما عازل — مساحة كل منهما A والبعد بينهما d.", "Two flat, parallel conducting plates with an insulator between them, each of area A, a distance d apart."),
            T("في البداية تكون الصفيحتان غير مشحونتين.", "At first the two plates are uncharged."),
            T("نربط الصفيحة a بالقطب الموجب للبطارية، والصفيحة b بالقطب السالب.", "We connect plate a to the battery's positive terminal and plate b to its negative terminal."),
            T("تنتقل الإلكترونات عبر البطارية، فتظهر على a شحنة موجبة +Q وعلى b شحنة سالبة −Q، متساويتان مقدارًا ومختلفتان نوعًا.", "Electrons move through the battery, so plate a gets a positive charge +Q and plate b a negative charge −Q: equal in size and opposite in kind."),
            T("ينشأ بين الصفيحتين مجال كهربائي E، خطوطه من الصفيحة الموجبة إلى السالبة.", "An electric field E appears between the plates, with its lines running from the positive plate to the negative one."),
            T("صافي الشحنة على الصفيحتين يساوي صفرًا. ويُرمز للمتسعة في الدوائر بخطين متوازيين.", "The net charge on the two plates is zero. In circuit diagrams a capacitor is drawn as two parallel lines.")]
    chips = T(["الأجزاء", "قبل الشحن", "التوصيل", "الشحنات", "المجال", "الرمز"], ["Parts", "Before", "Connecting", "Charges", "Field", "Symbol"])
    cine = '''<section class="ph-cine">
  <div class="ph-cine-top"><span class="ph-rec"></span><b>%(t)s</b><span class="ph-dur">%(dur)s</span></div>
  <details class="ph-pausebtn"><summary aria-label="%(pa)s"></summary></details>
  <div class="ph-cine-screen">%(stage)s<div class="ph-subs" aria-live="off">%(subs)s</div></div>
  <div class="ph-cine-bar"><div class="ph-prog"><i></i></div></div>
  <div class="ph-chips6">%(chips)s</div>
  <ol class="ph-script">%(script)s</ol>
</section>''' % dict(t=T("فيديو تفاعلي: كيف تُشحن المتسعة؟", "Interactive video: how is a capacitor charged?"), dur=T("50 ث", "50 s"),
                     pa=T("إيقاف أو تشغيل", "Pause or play"), stage=movie_stage,
                     subs=''.join('<p class="c%d">%s</p>' % (i + 1, c) for i, c in enumerate(caps)),
                     chips=''.join('<span>%s</span>' % c for c in chips), script=''.join('<li>%s</li>' % c for c in caps))

    # ---- lab 1: parts
    parts_stage = ('<div class="s-st s-parts" role="img" aria-label="%s">' % T("صفيحتان متوازيتان بينهما عازل", "Two parallel plates with an insulator between them")
                   + PL + GL + '<div class="s-hl a"></div><div class="s-hl b"></div>' + LB + '<div class="s-gap"></div>' + ins
                   + '<div class="s-A1"><i></i><b>A</b></div><div class="s-A2"><i></i><b>A</b></div>' + DB + '</div>')
    pinfo = T(["الصفيحة a: موصل مستوٍ تُربط بالقطب الموجب للبطارية، فتظهر عليها الشحنة الموجبة +Q.",
               "الصفيحة b: موصل مستوٍ مماثل تُربط بالقطب السالب للبطارية، فتظهر عليها الشحنة السالبة −Q.",
               "العازل: مادة (أو هواء أو فراغ) تفصل بين الصفيحتين وتمنع انتقال الشحنات بينهما.",
               "المساحة A هي مساحة كل صفيحة؛ والصفيحتان متماثلتان في المساحة.",
               "البعد d هو المسافة بين الصفيحتين."],
              ["Plate a: a flat conductor connected to the battery's positive terminal, so the positive charge +Q appears on it.",
               "Plate b: an identical flat conductor connected to the negative terminal, so the negative charge −Q appears on it.",
               "The insulator: a material (or air, or vacuum) that separates the plates and stops charge passing between them.",
               "The area A is the area of each plate; the two plates are identical.",
               "The distance d is the gap between the two plates."])
    pchips = T(["الصفيحة a", "الصفيحة b", "العازل", "المساحة A", "البعد d"], ["Plate a", "Plate b", "Insulator", "Area A", "Distance d"])
    lab_parts = '''<div class="ph-lab lp">
  <p class="ph-lab-head"><em>&#128269;</em>%(h)s</p>
  %(rows)s
  <div class="ph-screen">%(stage)s</div>
</div>''' % dict(h=T("اضغط على كل جزء لتتعرّف عليه", "Tap each part to explore it"),
                 rows=''.join('<details class="pt o%d"%s><summary>%s</summary><div class="note">%s</div></details>' % (i + 1, ' open' if i == 0 else '', c, pinfo[i]) for i, c in enumerate(pchips)),
                 stage=parts_stage)

    # ---- lab 2: battery
    lab_stage = ('<div class="s-st s-lab" role="img" aria-label="%s">' % T("متسعة مربوطة ببطارية عبر مفتاح", "A capacitor connected to a battery through a switch")
                 + PL + GL + LB + row('a', '+') + row('b', '&minus;') + FD + QL + bat(T) + wires(False)
                 + '<i class="s-pin p1"></i><i class="s-pin p2"></i><i class="s-lev"></i>' + FLW + NET + '</div>')
    binfo = T(["المفتاح مفتوح: الدائرة غير مغلقة، فالصفيحتان غير مشحونتين (±).",
               "بطارية صغيرة: تنتقل بضع إلكترونات من الصفيحة a إلى الصفيحة b عبر البطارية، فتظهر شحنتان صغيرتان متساويتان +Q و −Q.",
               "بطارية متوسطة: تنتقل إلكترونات أكثر، فتزداد الشحنتان +Q و −Q وتبقيان متساويتين.",
               "بطارية كبيرة: شحنتان كبيرتان — لكنهما دائمًا متساويتان مقدارًا ومختلفتان نوعًا، وصافي الشحنة يساوي صفرًا."],
              ["Switch open: the circuit is not closed, so the plates are uncharged (±).",
               "Small battery: a few electrons move from plate a to plate b through the battery, so two small, equal charges +Q and −Q appear.",
               "Medium battery: more electrons move, so +Q and −Q grow and stay equal.",
               "Large battery: two large charges — but always equal in size and opposite in kind, so the net charge is zero."])
    bchips = T(["المفتاح مفتوح", "بطارية صغيرة", "بطارية متوسطة", "بطارية كبيرة"], ["Switch open", "Small battery", "Medium battery", "Large battery"])
    lab_bat = '''<div class="ph-lab lb">
  <p class="ph-lab-head"><em>&#128267;</em>%(h)s</p>
  <details class="pt sw"><summary>%(swt)s</summary><div class="note">%(swn)s</div></details>
  %(rows)s
  <div class="ph-screen">%(stage)s</div>
  <p class="ph-hint">%(hint)s</p>
</div>''' % dict(h=T("شغّل البطارية بنفسك", "Run the battery yourself"),
                 swt=T("١) أغلق المفتاح", "1) Close the switch").replace("١", "1"),
                 swn=T("عند إغلاق المفتاح تكتمل الدائرة، فتنتقل الإلكترونات من الصفيحة a إلى الصفيحة b عبر البطارية.", "Closing the switch completes the circuit, so electrons move from plate a to plate b through the battery."),
                 rows=''.join('<details class="pt o%d"><summary>%s</summary><div class="note">%s</div></details>' % (i, ("%d) " % (i + 1)) + c, binfo[i]) for i, c in enumerate(bchips) if i > 0),
                 stage=lab_stage,
                 hint=T("أغلق المفتاح أولًا، ثم افتح حجم البطارية وراقب الإلكترونات (النقاط الزرقاء). أعد فتح الصف لتغلقه.", "Close the switch first, then open a battery size and watch the electrons (blue dots). Tap a row again to close it."))

    # ---- lab 3: distance
    dist_stage = ('<div class="s-st s-dist" role="img" aria-label="%s">' % T("متسعة بعدها d يتغير وخطوط المجال بين صفيحتيها", "A capacitor whose separation d changes, with the field lines between its plates")
                  + '<div class="pa"></div><div class="pb"></div><div class="df">' + '<i></i>' * 10 + '</div><div class="fr l"></div><div class="fr r"></div>'
                  + '<div class="dd"><i class="ln"></i><i class="t1"></i><i class="t2"></i><b class="tx">d</b></div>'
                  + ''.join('<div class="s-dl s-dl%d"><b>d = %s</b></div>' % (i + 1, v) for i, v in enumerate(["0.5 cm", "1 cm", "2.5 cm", "5 cm"]))
                  + '<div class="s-wd"><i></i><b>10 cm</b></div></div>')
    dinfo = T(["d صغير جدًا مقارنة بعرض الصفيحة (10 cm): خطوط المجال مستقيمة ومتوازية — مجال منتظم.",
               "ما زال d صغيرًا: المجال منتظم تقريبًا، ويمكن إهمال انحناء الخطوط عند الحافات.",
               "d يكبر: تظهر خطوط منحنية عند الحافات، ولم يعد من الدقيق عدّ المجال منتظمًا.",
               "d كبير بالنسبة للصفيحة: المجال غير منتظم بوضوح، فالحافات مؤثرة."],
              ["d is very small compared with the plate width (10 cm): the field lines are straight and parallel — a uniform field.",
               "d is still small: the field is nearly uniform, and the bending at the edges can be neglected.",
               "d is growing: curved lines appear at the edges, and treating the field as uniform is no longer accurate.",
               "d is large compared with the plate: the field is clearly non-uniform, because the edges matter."])
    dchips = T(["d = 0.5 cm", "d = 1 cm", "d = 2.5 cm", "d = 5 cm"], ["d = 0.5 cm", "d = 1 cm", "d = 2.5 cm", "d = 5 cm"])
    lab_dist = '''<div class="ph-lab ld">
  <p class="ph-lab-head"><em>&#128207;</em>%(h)s</p>
  %(rows)s
  <div class="ph-screen">%(stage)s</div>
  <p class="ph-hint">%(hint)s</p>
</div>''' % dict(h=T("غيّر البعد d وراقب المجال", "Change the distance d and watch the field"),
                 rows=''.join('<details class="pt o%d"%s><summary>%s</summary><div class="note">%s</div></details>' % (i + 1, ' open' if i == 0 else '', c, dinfo[i]) for i, c in enumerate(dchips)),
                 stage=dist_stage,
                 hint=T("الصفيحتان عرض كل منهما 10 cm، والرسم تقريبي للتوضيح.", "Each plate is 10 cm wide; the drawing is approximate, for illustration."))
    # show the first info panel by default (each radio shows its own panel)
    # ---- symbol
    sym_stage = ('<div class="s-sy" role="img" aria-label="%s"><div class="g"><i class="w1"></i><i class="q1"></i><i class="q2"></i><i class="w2"></i></div><b class="t t1">%s</b><b class="t t2">%s</b></div>'
                 % (T("الصفيحتان تدوران لتصبحا رمز المتسعة", "The plates turn into the capacitor symbol"), T("صفيحتان متوازيتان", "Two parallel plates"), T("رمز المتسعة في الدوائر الكهربائية", "The capacitor symbol in circuits")))

    det = '''<details class="ph-det">
  <summary>%(s)s</summary>
  <div class="ph-det-body">
    <p>%(a)s</p>
    <div class="ph-att" aria-hidden="true"><b class="ap">+</b><i></i><b class="an">&minus;</b></div>
    <p>%(b)s</p>
  </div>
</details>''' % dict(s=T("فكّر قبل أن تفتح: لماذا تقع الشحنتان على السطحين المتقابلين؟", "Think before you open: why do the charges sit on the facing surfaces?"),
                     a=T("لأن الشحنتين مختلفتان في النوع فتتجاذبان؛ فتجتمع كل شحنة على السطح الأقرب إلى الشحنة المقابلة. شاهد التجاذب:", "Because the two charges are opposite, they attract each other, so each charge gathers on the surface nearest the other. Watch the attraction:"),
                     b=T("وهذا يعني أن الصفيحتين تحملان شحنتين متساويتين مقدارًا ومختلفتين نوعًا، فيكون صافي الشحنة عليهما صفرًا.", "This means the plates carry charges equal in size and opposite in kind, so the net charge on them is zero."))

    def sec(n, title, tags, body):
        return '''
  <section class="ph-sec">
    <div class="ph-sec-head"><span class="ph-num">%02d</span><h2 class="ph-h2">%s</h2></div>
    <div class="ph-tags">%s</div>
  </section>
  %s''' % (n, title, tags, body)
    tb = '<span class="ph-tag book">%s</span>' % TB
    tbx = tb + '<span class="ph-tag extra">%s</span>' % TX

    h = '''<div class="ph-lesson ph-%(l)s">
  <header class="ph-hero">
    <div class="ph-badge">%(badge)s</div>
    <h1 class="ph-title">%(title)s</h1>
    <p class="ph-sub">%(sub)s</p>
    <div class="ph-art" aria-hidden="true"><span class="hp pos"><i>+</i><i>+</i><i>+</i><i>+</i></span><span class="hg"><b></b><b></b><b></b><b></b></span><span class="hp neg"><i>&minus;</i><i>&minus;</i><i>&minus;</i><i>&minus;</i></span></div>
    <div class="ph-meta"><span>&#9201; %(min)s</span><span>&#128214; %(pg)s</span><span>&#127918; %(act)s</span></div>
  </header>

  <section class="ph-objectives">
    <h2 class="ph-eyebrow">%(eb)s</h2>
    <ul class="ph-obj"><li>%(o1)s</li><li>%(o2)s</li><li>%(o3)s</li></ul>
  </section>
  %(p_intro)s
  %(cine)s
''' % dict(d=d, l=lang, badge=T("الفصل الأول &middot; القسم 2-1", "Chapter 1 &middot; Section 2-1"),
           title=T("المتسعة ذات الصفيحتين المتوازيتين", "The Parallel-Plate Capacitor"),
           sub=T("شاهد، جرّب، ثم اشحنها بنفسك", "Watch, try, then charge it yourself"),
           min=T("30 دقيقة", "30 minutes"), pg=T("ص 8", "p. 8"), act=T("3 تجارب + %d نشاطًا" % nact, "3 labs + %d activities" % nact),
           eb=T("بنهاية هذا الدرس ستكون قادرًا على", "By the end of this lesson you will be able to"),
           o1=T("وصف المتسعة ذات الصفيحتين المتوازيتين وأجزائها (A و d)", "Describe the parallel-plate capacitor and its parts (A and d)"),
           o2=T("شرح كيف تُشحن بالبطارية، ولماذا الشحنتان متساويتان ومختلفتان", "Explain how it is charged by a battery, and why the two charges are equal and opposite"),
           o3=T("معرفة متى يكون المجال بين الصفيحتين منتظمًا ورمز المتسعة", "Know when the field between the plates is uniform, and the capacitor's symbol"),
           p_intro=slot('p_intro'), cine=cine)
    h += sec(1, T("تعرّف على الأجزاء", "Meet the parts"), tb, slot('p_parts') + lab_parts + slot('c_parts') + slot('g_hot'))
    h += sec(2, T("اشحنها بنفسك", "Charge it yourself"), tbx, slot('p_charge') + lab_bat + slot('c_net') + slot('g_sort'))
    h += sec(3, T("لماذا على السطحين المتقابلين؟", "Why the facing surfaces?"), tb, slot('p_face') + det + slot('g_drag'))
    h += sec(4, T("المجال بين الصفيحتين", "The field between the plates"), tbx, slot('p_field') + lab_dist + slot('c_field') + slot('g_cat'))
    h += sec(5, T("رمز المتسعة", "The capacitor symbol"),
             tb, slot('p_sym') + '<div class="ph-lab"><p class="ph-lab-head"><em>&#128260;</em>%s</p><div class="ph-screen">%s</div><p class="ph-hint">%s</p></div>' % (
                 T("شاهد الصفيحتين تتحولان إلى الرمز", "Watch the plates turn into the symbol"), sym_stage,
                 T("بتدوير الصفيحتين نحصل على رمز المتسعة؛ وينطبق على جميع أنواع المتسعات.", "Turn the plates sideways and you get the capacitor symbol; it applies to every kind of capacitor.")) + slot('g_flash'))
    h += sec(6, T("الخلاصة", "Summary"), '', slot('p_sum') + slot('g_fill'))
    h += '''
  <section class="ph-practice"><b>%s</b><span>%s</span></section>
  %s
  <footer class="ph-closing"><b>%s</b><span>%s</span></footer>
</div>''' % (T("&#127919; اختبر نفسك", "&#127919; Test yourself"), T("الأسئلة تأتي هنا في النهاية — بعد أن شاهدت وجرّبت", "The questions come here at the end — after you have watched and tried"),
             ''.join(slot(i) for i in ['q1', 'q2', 'q3', 'tf1', 'tf2', 'tf3', 'g_match', 'g_mem', 'g_type', 'g_speed', 'g_balloon', 'g_write']),
             T("أحسنت! أنهيت القسم 2-1", "Well done! You finished section 2-1"), T("الدرس التالي: القسم 3-1 &mdash; السعة", "Next lesson: section 3-1 &mdash; Capacitance"))
    return h
