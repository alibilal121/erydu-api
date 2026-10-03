# -*- coding: utf-8 -*-
# Lesson 1-1 "المتسعة / The Capacitor" (book p.7).  Explanation first, all questions at the end.
import json, sys, urllib.parse
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/l11'

def svg_concept():
    s = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">',
         '<rect width="100" height="100" rx="6" fill="#F4F7FF"/>',
         '<rect x="14" y="68" width="20" height="5" rx="1.5" fill="#2F9E6B"/>',
         '<rect x="66" y="68" width="20" height="5" rx="1.5" fill="#2F9E6B"/>',
         '<rect x="40" y="32" width="20" height="36" rx="4" fill="none" stroke="#8A94B3" stroke-width="1.4" stroke-dasharray="3 2.5"/>',
         '<circle cx="24" cy="52" r="15" fill="#E8622C"/><circle cx="24" cy="52" r="15" fill="none" stroke="#B8431A" stroke-width="1.5"/>',
         '<text x="24" y="60" font-family="sans-serif" font-size="22" font-weight="700" text-anchor="middle" fill="#fff">+</text>',
         '<circle cx="76" cy="52" r="15" fill="#1F6FEB"/><circle cx="76" cy="52" r="15" fill="none" stroke="#1448A3" stroke-width="1.5"/>',
         '<text x="76" y="60" font-family="sans-serif" font-size="22" font-weight="700" text-anchor="middle" fill="#fff">&#8722;</text>',
         '</svg>']
    return "data:image/svg+xml," + urllib.parse.quote("\n".join(s))

# ------------------------------------------------------------------ blocks
def blocks(lang):
    ar = lang == "ar"
    T = lambda a, e: a if ar else e
    B = []
    B.append(dict(id="hook", type="custom.callout", props=dict(kind="info", text=T(
        "تخيّل أنك تضيف شحنة بعد شحنة إلى كرة معدنية معزولة: سيرتفع جهدها شيئًا فشيئًا حتى تقفز شرارة في الهواء! فكيف نخزّن كمية كبيرة من الشحنة والطاقة الكهربائية دون أن تقفز تلك الشرارة؟ الجواب في جهاز بسيط اسمه المتسعة — وسنعود إلى هذا السؤال في نهاية الدرس.",
        "Imagine adding charge after charge to an isolated metal sphere: its potential rises little by little until a spark jumps through the air! So how can we store a large amount of charge and electric energy without that spark? The answer is a simple device called the capacitor — and we will come back to this question at the end of the lesson."))))
    B.append(dict(id="key1", type="custom.callout", props=dict(kind="info", text=T(
        "الفكرة الأساسية: جهد الموصل المنفرد يتناسب طرديًا مع الشحنة التي عليه، V = kQ/r؛ فكل شحنة نضيفها ترفع الجهد.",
        "Key idea: the potential of an isolated conductor is directly proportional to the charge on it, V = kQ/r; every charge we add raises the potential."))))
    B.append(dict(id="dyk", type="custom.callout", props=dict(kind="info", text=T(
        "هل تعلم؟ الصعقة الصغيرة التي تشعر بها عند لمس مقبض معدني بعد المشي على سجادة هي تفريغ كهربائي بسيط في الهواء؛ فجسمك اكتسب شحنة رفعت جهده ثم تفرّغت دفعة واحدة.",
        "Did you know? The small shock you feel when you touch a metal handle after walking on a carpet is a tiny electric discharge through the air: your body gained charge that raised its potential, then released it all at once."))))
    B.append(dict(id="warn", type="custom.callout", props=dict(kind="warning", text=T(
        "لا تخلط بين الكلمتين: المتسعة (Capacitor) هي الجهاز نفسه، أما السعة (Capacitance) فخاصية تقيس قدرته على التخزين، وسندرسها في القسم 3-1.",
        "Don't mix up the two words: the capacitor is the device itself, while capacitance is the property that measures how well it stores charge; we will study it in section 3-1."))))
    B.append(dict(id="tipMem", type="custom.callout", props=dict(kind="tip", text=T(
        "طريقة سريعة للتذكر: متسعة = موصلان + عازل بينهما.",
        "A quick way to remember: capacitor = two conductors + an insulator between them."))))
    # ----- practice (all questions come last) -----
    B.append(dict(id="boxes", type="custom.mysteryBoxes", props=dict(
        title=T("أين نجد المتسعات في حياتنا؟","Where do we find capacitors in our lives?"),
        boxes=[
         dict(id="b1", label=T("فلاش الكاميرا","The camera flash"), reveal=T("تخزّن متسعة الطاقة ثم تفرّغها دفعة واحدة في لحظة قصيرة، فتُنتج الومضة القوية.","A capacitor stores energy and then releases it all in a split second, producing the bright flash.")),
         dict(id="b2", label=T("جهاز إنعاش القلب","The heart defibrillator"), reveal=T("تُخزَّن فيه طاقة كهربائية كبيرة في متسعة، ثم تُفرَّغ بإشراف في جسم المريض.","A large amount of electric energy is stored in a capacitor, then released into the patient in a controlled way.")),
         dict(id="b3", label=T("لوحة المفاتيح","The keyboard"), reveal=T("في بعض لوحات المفاتيح تتغيّر سعة متسعة صغيرة عند الضغط على الزر، فيتعرّف الجهاز على الحرف.","In some keyboards a tiny capacitor changes its capacitance when a key is pressed, so the device recognises the key.")),
        ])))
    B.append(dict(id="flash", type="custom.flashcards", props=dict(
        title=T("المصطلحات الأساسية","Key terms"),
        cards=[
         dict(front=T("المتسعة","Capacitor"), back=T("جهاز لتخزين الشحنة والطاقة الكهربائية، يتألف من موصلين (صفيحتين) يفصل بينهما عازل.","A device for storing electric charge and energy; it has two conductors (plates) separated by an insulator.")),
         dict(front=T("العازل الكهربائي","Dielectric"), back=T("الفراغ أو الهواء أو مادة عازلة تفصل بين صفيحتي المتسعة.","Vacuum, air or an insulating material that separates the two plates of the capacitor.")),
         dict(front=T("ثابت كولوم k","Coulomb constant k"), back=T("ثابت التناسب في قانون كولوم: 9×10⁹ N·m²/C².","The proportionality constant in Coulomb's law: 9×10⁹ N·m²/C².")),
         dict(front=T("سماحية الفراغ ε₀","Vacuum permittivity ε₀"), back=T("ثابت قيمته 8.85×10⁻¹² C²/N·m²، وتربطه بـ k العلاقة k = 1/(4πε₀).","A constant equal to 8.85×10⁻¹² C²/N·m², related to k by k = 1/(4πε₀).")),
         dict(front=T("التفريغ الكهربائي","Electric discharge"), back=T("انتقال مفاجئ للشحنة خلال الهواء حين يصل المجال الكهربائي إلى حدّ كبير، كالشرارة.","A sudden flow of charge through the air when the electric field becomes very large, like a spark.")),
        ])))
    B.append(dict(id="match1", type="custom.matching", props=dict(
        title=T("طابق الرمز بمعناه","Match each symbol with its meaning"),
        pairs=[
         dict(left="k", right=T("ثابت التناسب في قانون كولوم","The proportionality constant in Coulomb's law")),
         dict(left="ε₀", right=T("سماحية الفراغ","Vacuum permittivity")),
         dict(left="Q", right=T("الشحنة الكهربائية على الموصل","The electric charge on the conductor")),
         dict(left="V", right=T("جهد الموصل","The potential of the conductor")),
         dict(left="r", right=T("البعد عن مركز الشحنة","The distance from the centre of the charge")),
        ])))
    B.append(dict(id="cat1", type="custom.categorize", props=dict(
        title=T("صنّف الصفات: موصل منفرد أم متسعة؟","Classify the features: isolated conductor or capacitor?"),
        groups=[
         dict(name=T("موصل منفرد معزول","Isolated conductor"), items=[T("يرتفع جهده بسرعة مع إضافة الشحنة","Its potential rises quickly as charge is added"),T("قد يحدث تفريغ في الهواء المحيط به","A discharge may occur in the surrounding air"),T("لا يصلح لتخزين شحنات كبيرة","Not suitable for storing large charges")]),
         dict(name=T("المتسعة","Capacitor"), items=[T("موصلان يفصل بينهما عازل","Two conductors separated by an insulator"),T("شحنة موجبة على أحدهما وسالبة على الآخر","Positive charge on one and negative on the other"),T("تخزّن الشحنة والطاقة الكهربائية","Stores electric charge and energy")]),
        ])))
    B.append(dict(id="fill1", type="custom.fillBlanks", props=dict(
        title=T("أكمل تعريف المتسعة","Complete the definition of the capacitor"),
        text=T("المتسعة جهاز لتخزين *الشحنات* الكهربائية و*الطاقة* الكهربائية، ويتكوّن من *زوج* (أو أكثر) من الصفائح الموصلة يفصل بينهما *عازل*.",
               "A capacitor is a device for storing electric *charge* and electric *energy*; it consists of a *pair* (or more) of conducting plates separated by an *insulator*."),
        caseSensitive=False)))
    B.append(dict(id="drag1", type="custom.dragWords", props=dict(
        title=T("اقرأ العلاقة V = kQ/r","Read the relation V = kQ/r"),
        text=T("في العلاقة V = kQ/r يتناسب الجهد *طرديًا* مع *الشحنة* ويتناسب *عكسيًا* مع *البعد* عن مركز الشحنة.",
               "In V = kQ/r the potential is *directly* proportional to the *charge* and *inversely* proportional to the *distance* from the centre of the charge."),
        extraWords=T(["الكتلة","تربيعيًا"],["mass","squared"]))))
    B.append(dict(id="sort1", type="custom.sortOrder", props=dict(
        title=T("رتّب سلسلة الأحداث","Put the chain of events in order"),
        instruction=T("ماذا يحدث حين نضيف شحنة إلى موصل منفرد معزول؟ رتّب الخطوات","What happens when we add charge to an isolated conductor? Order the steps"),
        items=[T("نضيف شحنة Q إلى موصل منفرد معزول","We add charge Q to an isolated conductor"),
               T("يرتفع جهد الموصل V","The conductor's potential V rises"),
               T("يزداد فرق الجهد بين الموصل والهواء المحيط به","The potential difference between the conductor and the surrounding air grows"),
               T("يزداد مقدار المجال الكهربائي","The electric field grows"),
               T("قد يحدث التفريغ الكهربائي خلال الهواء","An electric discharge may occur through the air")])))
    B.append(dict(id="hot1", type="custom.hotspot", props=dict(
        title=T("اضغط على أجزاء المتسعة المبسّطة","Tap the parts of the simplified capacitor"),
        imageUrl=svg_concept(),
        targets=[
         dict(label=T("الموصل الأول — يحمل الشحنة الموجبة","The first conductor — carries the positive charge"), x=24, y=52, r=14),
         dict(label=T("الموصل الثاني — يحمل الشحنة السالبة","The second conductor — carries the negative charge"), x=76, y=52, r=14),
         dict(label=T("العازل (فراغ أو هواء أو مادة عازلة) يفصل بين الموصلين","The insulator (vacuum, air or an insulating material) separating the two conductors"), x=50, y=50, r=10),
        ])))
    B.append(dict(id="est1", type="custom.estimate", props=dict(
        question=T("كرة موصلة معزولة نصف قطرها r = 10 cm وشحنتها Q = 1 μC. قدّر جهدها V بوحدة kV (k = 9×10⁹ N·m²/C²).",
                   "An isolated conducting sphere has radius r = 10 cm and charge Q = 1 μC. Estimate its potential V in kV (k = 9×10⁹ N·m²/C²)."),
        unit="kV", min=0, max=200, step=5, answer=90, tolerance=5)))
    B.append(dict(id="type1", type="custom.typeAnswer", props=dict(
        question=T("ما اسم الجهاز المؤلف من موصلين يفصل بينهما عازل ويخزّن الشحنة والطاقة الكهربائية؟","What is the name of the device made of two conductors separated by an insulator that stores electric charge and energy?"),
        answers=T(["المتسعة","متسعة","المتسعه"],["capacitor","the capacitor","a capacitor"]),
        hint=T("هي عنوان هذا الدرس.","It is the title of this lesson."),
        caseSensitive=False)))
    B.append(dict(id="tf1", type="custom.trueFalse", props=dict(
        question=T("يمكن إضافة الشحنات إلى موصل منفرد معزول بلا حدود دون أي مشكلة.","We can keep adding charge to an isolated conductor without limit and without any problem."), answer=False)))
    B.append(dict(id="tf2", type="custom.trueFalse", props=dict(
        question=T("كلما زادت شحنة الموصل الكروي المنفرد زاد جهده.","The more charge an isolated spherical conductor has, the higher its potential."), answer=True)))
    B.append(dict(id="tf3", type="custom.trueFalse", props=dict(
        question=T("يمكن أن يكون الفاصل بين موصلي المتسعة فراغًا أو هواءً أو مادة عازلة.","The separator between the two conductors of a capacitor can be vacuum, air or an insulating material."), answer=True)))
    B.append(dict(id="tf4", type="custom.trueFalse", props=dict(
        question=T("تُخزَّن في المتسعة شحنة موجبة على كلتا الصفيحتين.","A capacitor stores positive charge on both plates."), answer=False)))
    B.append(dict(id="quiz1", type="custom.quiz", props=dict(
        question=T("لماذا نادرًا ما يُستعمل الموصل المنفرد لتخزين الشحنات الكهربائية؟","Why is an isolated conductor rarely used to store electric charge?"),
        options=[T("لأن جهده يرتفع مع زيادة الشحنة، فقد يحدث تفريغ كهربائي في الهواء المحيط","Because its potential rises as charge increases, so a discharge may occur in the surrounding air"),
                 T("لأنه لا يستطيع حمل أي شحنة","Because it cannot hold any charge at all"),
                 T("لأن الشحنات تختفي منه بعد دقيقة","Because the charges disappear from it after a minute"),
                 T("لأن ثابت كولوم يصبح صفرًا","Because Coulomb's constant becomes zero")],
        answerIndex=0,
        explanation=T("كل شحنة مضافة ترفع الجهد (V = kQ/r)، فيزداد المجال الكهربائي حتى قد يحدث التفريغ.","Every added charge raises the potential (V = kQ/r), so the electric field grows until a discharge may occur."))))
    B.append(dict(id="quiz2", type="custom.quiz", props=dict(
        question=T("أي مما يأتي يصف المتسعة وصفًا صحيحًا؟","Which of the following describes a capacitor correctly?"),
        options=[T("موصل واحد كروي معزول","One isolated spherical conductor"),
                 T("موصلان يفصل بينهما عازل","Two conductors separated by an insulator"),
                 T("عازل فقط دون أي موصل","An insulator only, with no conductor"),
                 T("سلك طويل موصول بالأرض","A long wire connected to the ground")],
        answerIndex=1,
        explanation=T("المتسعة = موصلان (صفيحتان) + عازل بينهما.","Capacitor = two conductors (plates) + an insulator between them."))))
    B.append(dict(id="quiz3", type="custom.quiz", props=dict(
        question=T("كيف تتوزع الشحنات على صفيحتي المتسعة؟","How is charge distributed on the two plates of a capacitor?"),
        options=[T("موجبة على الصفيحتين معًا","Positive on both plates"),
                 T("سالبة على الصفيحتين معًا","Negative on both plates"),
                 T("موجبة على إحداهما وسالبة على الأخرى","Positive on one and negative on the other"),
                 T("لا توجد شحنات على أي منهما","No charge on either plate")],
        answerIndex=2,
        explanation=T("تُختزن شحنات موجبة على أحد الموصلين وشحنات سالبة على الموصل الآخر.","Positive charges are stored on one conductor and negative charges on the other."))))
    B.append(dict(id="quiz4", type="custom.quiz", props=dict(
        question=T("أي المتسعات الآتية سندرسها في هذا الفصل؟","Which of these capacitors will we study in this chapter?"),
        options=[T("ذات الأسطوانتين المتمركزتين","The concentric-cylinders capacitor"),
                 T("ذات الصفيحتين المتوازيتين","The parallel-plate capacitor"),
                 T("ذات الكرتين المتمركزتين","The concentric-spheres capacitor"),
                 T("لا شيء مما سبق","None of the above")],
        answerIndex=1,
        explanation=T("سنتناول في هذا الفصل المتسعة ذات الصفيحتين المتوازيتين، وهي موضوع القسم التالي 2-1.","In this chapter we study the parallel-plate capacitor, the subject of the next section, 2-1."))))
    B.append(dict(id="mem1", type="custom.memory", props=dict(
        title=T("طابق المصطلح بترجمته","Match each term with its translation"),
        pairs=[dict(a="المتسعة",b="Capacitor"),dict(a="العازل الكهربائي",b="Dielectric"),dict(a="الشحنة الكهربائية",b="Electric charge"),
               dict(a="المجال الكهربائي",b="Electric field"),dict(a="سماحية الفراغ",b="Vacuum permittivity"),dict(a="فرق الجهد الكهربائي",b="Electric potential difference")])))
    B.append(dict(id="balloon1", type="custom.balloonPop", props=dict(
        title=T("فرقِع العبارات الصحيحة فقط","Pop the correct statements only"),
        prompt=T("اختر العبارات الصحيحة عن الموصل المنفرد والمتسعة:","Choose the correct statements about the isolated conductor and the capacitor:"), seconds=25,
        correct=T(["جهد الكرة المنفردة V = kQ/r","المتسعة تحتوي موصلين يفصل بينهما عازل","قد يحدث التفريغ الكهربائي في الهواء المحيط بموصل عالي الجهد"],
                  ["The potential of an isolated sphere is V = kQ/r","A capacitor contains two conductors separated by an insulator","An electric discharge may occur in the air around a high-potential conductor"]),
        wrong=T(["الموصل المنفرد أفضل من المتسعة لتخزين الشحنات الكبيرة","العازل بين الصفيحتين يجب أن يكون موصلًا للكهرباء","جهد الموصل لا يتغيّر مهما أضفنا من شحنة"],
                ["The isolated conductor is better than the capacitor for storing large charges","The insulator between the plates must conduct electricity","The conductor's potential never changes however much charge we add"]))))
    B.append(dict(id="speed1", type="custom.speedQuiz", props=dict(
        title=T("مراجعة سريعة","Quick review"), seconds=45, lives=3,
        questions=[
         dict(q=T("رمز ثابت كولوم:","The symbol of Coulomb's constant:"), options=["k","Q","r","V"], answerIndex=0),
         dict(q=T("قيمة ثابت كولوم تقريبًا (N·m²/C²):","Approximate value of Coulomb's constant (N·m²/C²):"), options=["9×10⁹","9×10⁻¹²","8.85×10⁹","1×10⁹"], answerIndex=0),
         dict(q=T("سماحية الفراغ ε₀ تساوي تقريبًا:","Vacuum permittivity ε₀ is approximately:"), options=["8.85×10⁻¹² C²/N·m²","9×10⁹ C²/N·m²","8.85×10¹² C²/N·m²","1.6×10⁻¹⁹ C"], answerIndex=0),
         dict(q=T("المتسعة تتكوّن من:","A capacitor consists of:"), options=T(["صفيحتين موصلتين وعازل","عازل فقط","موصل واحد","ثلاث صفائح عازلة"],["Two conducting plates and an insulator","An insulator only","One conductor","Three insulating plates"]), answerIndex=0),
         dict(q=T("العلاقة الصحيحة لجهد كرة منفردة:","The correct relation for the potential of an isolated sphere:"), options=["V = kQ/r","V = kr/Q","V = Qr/k","V = k/(Qr)"], answerIndex=0),
        ])))
    B.append(dict(id="write1", type="custom.writing", props=dict(
        prompt=T("عدنا إلى سؤال البداية: لماذا تستطيع المتسعة تخزين شحنة وطاقة كهربائية بأمان أكثر من موصل كروي منفرد؟ اشرح بأسلوبك.",
                 "Back to our opening question: why can a capacitor store charge and electric energy more safely than an isolated spherical conductor? Explain in your own words."),
        hint=T("فكّر في ارتفاع الجهد مع زيادة الشحنة، وفي وجود موصلين مشحونين بشحنتين مختلفتين يفصل بينهما عازل.","Think about how the potential rises with charge, and about two oppositely charged conductors separated by an insulator."),
        sample=T("في الموصل المنفرد يرتفع الجهد V = kQ/r مع كل شحنة تُضاف، فيزداد المجال الكهربائي حتى يحدث تفريغ في الهواء. أما المتسعة فتحمل شحنة موجبة على موصل وسالبة على الآخر ويفصل بينهما عازل، فتُخزَّن فيها الشحنة والطاقة الكهربائية بصورة أنسب وأكثر أمانًا.",
                 "In an isolated conductor the potential V = kQ/r rises with every added charge, so the electric field grows until a discharge occurs in the air. A capacitor carries positive charge on one conductor and negative charge on the other, separated by an insulator, so charge and electric energy are stored in a more suitable and safer way."))))
    return B

# ------------------------------------------------------------------ css
CSS = """
.lesson-custom-scope .ph-lesson{
  --ink:#0F1B3D; --muted:#566180; --paper:#F4F7FF; --card:#FFFFFF; --line:#DCE5F8;
  --pos:#E8622C; --pos-deep:#B8431A; --neg:#1F6FEB; --neg-deep:#1448A3; --navy:#0B1D4D; --mint:#0E8F6E;
  max-width:44rem; margin:0 auto; padding:0 1rem 3rem;
  font-family:"IBM Plex Sans Arabic","IBM Plex Sans",system-ui,sans-serif;
  color:var(--ink); line-height:1.85; background:var(--paper);
}
.lesson-custom-scope .ph-hero{ position:relative; overflow:hidden; text-align:center; color:#fff; padding:2.5rem 1.25rem 2rem; border-radius:1.6rem; margin:1rem 0 1.75rem;
  background:radial-gradient(circle at 12% 12%,rgba(255,154,92,.35),transparent 38%),radial-gradient(circle at 90% 90%,rgba(90,162,255,.4),transparent 40%),linear-gradient(135deg,#0B1D4D 0%,#14409C 55%,#1F6FEB 100%);
  box-shadow:0 18px 40px -18px rgba(11,29,77,.65); }
.lesson-custom-scope .ph-badge{ display:inline-block; font-size:.76rem; padding:.3rem .9rem; border-radius:999px; margin-bottom:.9rem; background:rgba(255,255,255,.18); border:1px solid rgba(255,255,255,.35); }
.lesson-custom-scope .ph-title{ font-size:2.7rem; font-weight:800; line-height:1.25; margin:0 0 .45rem; }
.lesson-custom-scope .ph-sub{ font-size:.97rem; opacity:.94; max-width:30rem; margin:0 auto 1.3rem; }
.lesson-custom-scope .ph-hero-art{ display:flex; align-items:center; justify-content:center; gap:.5rem; height:5.6rem; margin:0 0 1.2rem; }
.lesson-custom-scope .ph-hero-art .pl{ width:2.2rem; height:100%; border-radius:.5rem; display:flex; flex-direction:column; align-items:center; justify-content:space-around; color:#fff; font-weight:800; font-size:1.05rem; }
.lesson-custom-scope .ph-hero-art .pos{ background:linear-gradient(180deg,#FFA469,#E8622C); box-shadow:0 0 22px rgba(232,98,44,.6); }
.lesson-custom-scope .ph-hero-art .neg{ background:linear-gradient(180deg,#6FB0FF,#1F6FEB); box-shadow:0 0 22px rgba(31,111,235,.7); }
.lesson-custom-scope .ph-hero-art .gap{ width:6rem; height:100%; display:flex; flex-direction:column; justify-content:space-around; }
.lesson-custom-scope .ph-hero-art .gap b{ display:block; height:0; border-top:2px dashed rgba(255,255,255,.9); }
.lesson-custom-scope .ph-meta{ display:flex; gap:1.1rem; justify-content:center; font-size:.83rem; flex-wrap:wrap; }

.lesson-custom-scope .ph-objectives{ background:var(--card); border:1px solid var(--line); border-radius:1.1rem; padding:1.1rem 1.3rem; margin:1.5rem 0; }
.lesson-custom-scope .ph-eyebrow{ font-size:.78rem; letter-spacing:.06em; color:var(--muted); margin:0 0 .6rem; font-weight:700; }
.lesson-custom-scope .ph-obj{ list-style:none; padding:0; margin:0; display:flex; flex-direction:column; gap:.45rem; font-size:.95rem; }
.lesson-custom-scope .ph-obj li{ padding-inline-start:1.5rem; position:relative; }
.lesson-custom-scope .ph-obj li::before{ content:"\\26A1"; position:absolute; inset-inline-start:0; color:var(--pos); }
.lesson-custom-scope .ph-slot{ margin:1.3rem 0; }

.lesson-custom-scope .ph-sec{ margin:2.6rem 0 1rem; }
.lesson-custom-scope .ph-sec-head{ display:flex; align-items:center; gap:.75rem; margin-bottom:.5rem; }
.lesson-custom-scope .ph-num{ flex:none; width:2.4rem; height:2.4rem; border-radius:.8rem; display:flex; align-items:center; justify-content:center; color:#fff; font-weight:800; font-size:.9rem; background:linear-gradient(135deg,var(--pos),var(--neg)); }
.lesson-custom-scope .ph-h2{ font-size:1.25rem; font-weight:800; margin:0; line-height:1.4; }
.lesson-custom-scope .ph-tags{ display:flex; gap:.4rem; flex-wrap:wrap; margin:0 0 .8rem; }
.lesson-custom-scope .ph-tag{ font-size:.7rem; font-weight:700; padding:.15rem .65rem; border-radius:999px; }
.lesson-custom-scope .ph-tag.book{ background:rgba(31,111,235,.1); color:var(--neg-deep); }
.lesson-custom-scope .ph-tag.extra{ background:rgba(232,98,44,.12); color:var(--pos-deep); }
.lesson-custom-scope .ph-sec p{ margin:0 0 .75rem; font-size:.99rem; }

.lesson-custom-scope .ph-formula{ text-align:center; font-size:1.45rem; font-weight:700; background:var(--card); border:1px dashed var(--pos); border-radius:.9rem; padding:.9rem .6rem; color:var(--pos-deep); margin:.9rem 0; font-family:"Times New Roman",Georgia,serif; }
.lesson-custom-scope .ph-formula i{ font-style:italic; }
.lesson-custom-scope .ph-frac{ display:inline-block; vertical-align:middle; text-align:center; margin-inline:.3rem; line-height:1.25; }
.lesson-custom-scope .ph-frac .n{ display:block; padding:0 .35rem; border-bottom:2px solid currentColor; }
.lesson-custom-scope .ph-frac .d{ display:block; padding:0 .35rem; }
.lesson-custom-scope .ph-formula.sm{ font-size:1.2rem; }

.lesson-custom-scope .ph-table{ width:100%; border-collapse:collapse; background:var(--card); border-radius:.9rem; overflow:hidden; font-size:.88rem; margin:.9rem 0; }
.lesson-custom-scope .ph-table th{ background:var(--navy); color:#fff; padding:.55rem .7rem; text-align:start; font-weight:700; }
.lesson-custom-scope .ph-table td{ padding:.5rem .7rem; border-bottom:1px solid var(--line); }
.lesson-custom-scope .ph-table tr:last-child td{ border-bottom:none; }
.lesson-custom-scope .ph-table tr:nth-child(even) td{ background:rgba(31,111,235,.04); }
.lesson-custom-scope .ph-table .sym{ font-family:"Times New Roman",Georgia,serif; font-style:italic; font-weight:700; font-size:1rem; }

.lesson-custom-scope .ph-fig{ margin:1rem 0; }
.lesson-custom-scope .ph-fig figcaption{ font-size:.8rem; color:var(--muted); text-align:center; margin-top:.4rem; }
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

.lesson-custom-scope .ph-example{ background:var(--card); border:1px solid var(--line); border-inline-start:.35rem solid var(--pos); border-radius:1rem; padding:1rem 1.1rem; margin:1rem 0; }
.lesson-custom-scope .ph-example-title{ font-weight:800; margin:0 0 .6rem; }
.lesson-custom-scope .ph-ep{ margin:.7rem 0 0; }
.lesson-custom-scope .ph-wex{ margin:0; display:grid; grid-template-columns:auto 1fr; gap:.35rem .8rem; font-size:.94rem; }
.lesson-custom-scope .ph-wex dt{ font-weight:800; color:var(--neg-deep); }
.lesson-custom-scope .ph-wex dd{ margin:0; direction:ltr; text-align:start; unicode-bidi:isolate; }

.lesson-custom-scope .ph-def{ background:linear-gradient(135deg,rgba(31,111,235,.09),rgba(232,98,44,.09)); border:1px solid var(--line); border-radius:1.2rem; padding:1.1rem 1.2rem; margin:1rem 0; }
.lesson-custom-scope .ph-def-term{ font-weight:800; color:var(--navy); font-size:1.08rem; margin:0 0 .3rem; }
.lesson-custom-scope .ph-def p{ margin:0; font-size:1rem; }
.lesson-custom-scope .ph-parts{ display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:.5rem; margin:1rem 0; }
.lesson-custom-scope .ph-part{ border-radius:.9rem; padding:.75rem .4rem; text-align:center; font-size:.85rem; font-weight:700; color:#fff; }
.lesson-custom-scope .ph-part.pos{ background:var(--pos-deep); }
.lesson-custom-scope .ph-part.neg{ background:var(--neg-deep); }
.lesson-custom-scope .ph-part.ins{ background:var(--card); color:var(--ink); border:2px dashed var(--muted); }
.lesson-custom-scope .ph-concept{ display:flex; align-items:center; justify-content:center; gap:.7rem; padding:1.1rem .6rem; background:var(--card); border:1px solid var(--line); border-radius:1.1rem; }
.lesson-custom-scope .ph-cc{ display:flex; flex-direction:column; align-items:center; gap:.4rem; font-size:.78rem; font-weight:700; text-align:center; }
.lesson-custom-scope .ph-o{ width:4rem; height:4rem; border-radius:50%; display:flex; align-items:center; justify-content:center; color:#fff; font-size:2rem; font-weight:800; line-height:1; }
.lesson-custom-scope .ph-o.pos{ background:radial-gradient(circle at 30% 30%,#FFB78A,#E8622C 60%,#B8431A); }
.lesson-custom-scope .ph-o.neg{ background:radial-gradient(circle at 30% 30%,#9CC4FF,#1F6FEB 60%,#1448A3); }
.lesson-custom-scope .ph-insul{ flex:1; max-width:9.5rem; border:2px dashed var(--muted); border-radius:.9rem; padding:.7rem .4rem; text-align:center; font-size:.78rem; color:var(--muted); font-weight:600; }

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

.lesson-custom-scope .ph-terms{ display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.55rem; margin:.8rem 0; }
.lesson-custom-scope .ph-term{ background:var(--card); border:1px solid var(--line); border-radius:.85rem; padding:.55rem .85rem; display:flex; flex-direction:column; }
.lesson-custom-scope .ph-term b{ font-size:.9rem; }
.lesson-custom-scope .ph-term span{ font-size:.75rem; color:var(--muted); }
.lesson-custom-scope .ph-sum{ list-style:none; padding:0; margin:.6rem 0; display:grid; gap:.55rem; }
.lesson-custom-scope .ph-sum li{ position:relative; background:var(--card); border:1px solid var(--line); border-radius:.9rem; font-size:.96rem; }
.lesson-custom-scope .ph-lesson[dir="rtl"] .ph-sum li{ padding:.65rem 2.7rem .65rem 1rem; }
.lesson-custom-scope .ph-lesson[dir="ltr"] .ph-sum li{ padding:.65rem 1rem .65rem 2.7rem; }
.lesson-custom-scope .ph-sum li::before{ content:"\\2713"; position:absolute; top:.65rem; color:var(--mint); font-weight:800; }
.lesson-custom-scope .ph-lesson[dir="rtl"] .ph-sum li::before{ right:.9rem; }
.lesson-custom-scope .ph-lesson[dir="ltr"] .ph-sum li::before{ left:.9rem; }

.lesson-custom-scope .ph-practice{ text-align:center; margin:3rem 0 1.2rem; padding:1.6rem 1rem; border-radius:1.3rem; color:#fff; background:linear-gradient(120deg,#0B1D4D,#1448A3 60%,#B8431A); }
.lesson-custom-scope .ph-practice-title{ font-size:1.3rem; font-weight:800; margin:0 0 .25rem; }
.lesson-custom-scope .ph-practice-sub{ font-size:.88rem; opacity:.92; margin:0; }
.lesson-custom-scope .ph-closing-q{ text-align:center; margin:2rem 0 1rem; }
.lesson-custom-scope .ph-closing{ text-align:center; margin-top:2.4rem; padding:1.9rem 1.2rem; border-radius:1.3rem; color:#fff; background:linear-gradient(120deg,#0B1D4D,#1448A3 55%,#B8431A); }
.lesson-custom-scope .ph-closing-title{ font-size:1.15rem; font-weight:800; margin-bottom:.3rem; }
.lesson-custom-scope .ph-closing-sub{ font-size:.86rem; opacity:.92; }

@media (max-width:640px){
  .lesson-custom-scope .ph-title{ font-size:2.1rem; }
  .lesson-custom-scope .ph-meta{ gap:.7rem; font-size:.77rem; }
  .lesson-custom-scope .ph-shapes{ grid-template-columns:minmax(0,1fr); }
  .lesson-custom-scope .ph-terms{ grid-template-columns:minmax(0,1fr); }
  .lesson-custom-scope .ph-formula{ font-size:1.2rem; }
}
@media (prefers-reduced-motion:no-preference){
  .lesson-custom-scope .ph-hero-art .pl{ animation:ph-l11-glow 3.2s ease-in-out infinite; }
}
@keyframes ph-l11-glow{ 0%,100%{ filter:brightness(1); } 50%{ filter:brightness(1.18); } }
"""
CSS = CSS.replace("\\\\", "\\")

# ------------------------------------------------------------------ layout
def slot(i): return '<section class="ph-slot"><div data-block="%s"></div></section>' % i

def html(lang, nact):
    ar = lang == "ar"
    T = lambda a, e: a if ar else e
    d = 'rtl' if ar else 'ltr'
    TAG_B = T("&#128214; من الكتاب","&#128214; From the book")
    TAG_X = T("&#128161; إضافة توضيحية","&#128161; Our added illustration")
    F1 = '<div class="ph-formula" dir="ltr"><i>V</i> = <span class="ph-frac"><span class="n">1</span><span class="d">4<i>&pi;&epsilon;</i>&#8320;</span></span> &times; <span class="ph-frac"><span class="n"><i>Q</i></span><span class="d"><i>r</i></span></span></div>'
    F2 = '<div class="ph-formula sm" dir="ltr"><i>k</i> = <span class="ph-frac"><span class="n">1</span><span class="d">4<i>&pi;&epsilon;</i>&#8320;</span></span> = 9 &times; 10&#8313; N&middot;m&sup2;/C&sup2;<br><i>&epsilon;</i>&#8320; = 8.85 &times; 10&#8315;&sup1;&sup2; C&sup2;/N&middot;m&sup2;</div>'
    F3 = '<div class="ph-formula" dir="ltr"><i>V</i> = <i>k</i> <span class="ph-frac"><span class="n"><i>Q</i></span><span class="d"><i>r</i></span></span></div>'
    h = '''<div class="ph-lesson" dir="%(d)s" lang="%(lang)s">
  <header class="ph-hero">
    <div class="ph-badge">%(badge)s</div>
    <h1 class="ph-title">%(title)s</h1>
    <p class="ph-sub">%(sub)s</p>
    <div class="ph-hero-art" aria-hidden="true">
      <span class="pl pos"><i>+</i><i>+</i><i>+</i><i>+</i></span>
      <span class="gap"><b></b><b></b><b></b><b></b></span>
      <span class="pl neg"><i>&#8722;</i><i>&#8722;</i><i>&#8722;</i><i>&#8722;</i></span>
    </div>
    <div class="ph-meta"><span>&#9201; %(min)s</span><span>&#128214; %(pg)s</span><span>&#127918; %(act)s</span></div>
  </header>
''' % dict(d=d, lang=lang,
           badge=T("الفصل الأول &middot; القسم 1-1","Chapter 1 &middot; Section 1-1"),
           title=T("المتسعة","The Capacitor"),
           sub=T("كيف نخزّن الشحنة والطاقة الكهربائية بأمان؟","How can we store electric charge and energy safely?"),
           min=T("35 دقيقة","35 minutes"), pg=T("ص 7","p. 7"), act=T("%d نشاطًا" % nact, "%d activities" % nact))

    h += '''
  %(hook)s

  <section class="ph-objectives">
    <h2 class="ph-eyebrow">%(eb)s</h2>
    <ul class="ph-obj">
      <li>%(o1)s</li>
      <li>%(o2)s</li>
      <li>%(o3)s</li>
    </ul>
  </section>
''' % dict(hook=slot("hook"), eb=T("بنهاية هذا الدرس ستكون قادرًا على","By the end of this lesson you will be able to"),
           o1=T("شرح سبب عدم صلاحية الموصل المنفرد المعزول لتخزين كمية كبيرة من الشحنة","Explain why an isolated conductor is not suitable for storing a large amount of charge"),
           o2=T("تعريف المتسعة وذكر مكوّناتها الأساسية","Define the capacitor and name its basic parts"),
           o3=T("التمييز بين أشكال المتسعات ومعرفة التي ندرسها في هذا الفصل","Tell the shapes of capacitors apart and know which one we study in this chapter"))

    # ---- section 1
    h += '''
  <section class="ph-sec">
    <div class="ph-sec-head"><span class="ph-num">01</span><h2 class="ph-h2">%(t)s</h2></div>
    <div class="ph-tags"><span class="ph-tag book">%(tb)s</span></div>
    <p>%(p1)s</p>
    %(F1)s
    <p>%(p2)s</p>
    %(F2)s
    <p>%(p3)s</p>
    %(F3)s
    <table class="ph-table">
      <thead><tr><th>%(c1)s</th><th>%(c2)s</th><th>%(c3)s</th></tr></thead>
      <tbody>
        <tr><td class="sym">k</td><td>%(r1)s</td><td dir="ltr">9 &times; 10&#8313; N&middot;m&sup2;/C&sup2;</td></tr>
        <tr><td class="sym">&epsilon;&#8320;</td><td>%(r2)s</td><td dir="ltr">8.85 &times; 10&#8315;&sup1;&sup2; C&sup2;/N&middot;m&sup2;</td></tr>
        <tr><td class="sym">Q</td><td>%(r3)s</td><td dir="ltr">C</td></tr>
        <tr><td class="sym">V</td><td>%(r4)s</td><td dir="ltr">V</td></tr>
        <tr><td class="sym">r</td><td>%(r5)s</td><td dir="ltr">m</td></tr>
      </tbody>
    </table>
    <p>%(p4)s</p>
  </section>
  %(key1)s
''' % dict(
        t=T("تذكير: جهد الموصل الكروي المنفرد","Recall: the potential of an isolated spherical conductor"), tb=TAG_B,
        p1=T("درست سابقًا أن الموصل الكروي المنفرد المعزول يستطيع أن يخزّن كمية محدودة من الشحنات الكهربائية. وكلما أضفنا إليه شحنة جديدة Q ارتفع جهده V عند نقطة تبعد مسافة r عن مركز الشحنة، وفق العلاقة:",
             "You have learned that an isolated spherical conductor can store only a limited amount of electric charge. Every time we add charge Q, its potential V rises at a point a distance r from the centre of the charge, according to:"),
        F1=F1,
        p2=T("والمقدار 1/(4πε₀) هو نفسه ثابت التناسب k في قانون كولوم، حيث ε₀ هي سماحية الفراغ:",
             "The quantity 1/(4πε₀) is simply the proportionality constant k of Coulomb's law, where ε₀ is the vacuum permittivity:"),
        F2=F2,
        p3=T("وبذلك تصبح العلاقة أبسط:","So the relation becomes simpler:"), F3=F3,
        c1=T("الرمز","Symbol"), c2=T("المعنى","Meaning"), c3=T("القيمة / الوحدة","Value / Unit"),
        r1=T("ثابت التناسب في قانون كولوم","Proportionality constant of Coulomb's law"),
        r2=T("سماحية الفراغ","Vacuum permittivity"),
        r3=T("الشحنة الكهربائية على الموصل","Electric charge on the conductor"),
        r4=T("جهد الموصل","Potential of the conductor"),
        r5=T("البعد عن مركز الشحنة","Distance from the centre of the charge"),
        p4=T("اقرأ العلاقة هكذا: إذا ضاعفنا الشحنة Q تضاعف الجهد V، وإذا ابتعدنا عن مركز الشحنة (زاد r) قلّ الجهد. الشحنة هي ما نتحكم به، فكل شحنة نضيفها ترفع الجهد.",
             "Read the relation like this: if we double the charge Q, the potential V doubles, and if we move farther from the centre of the charge (larger r), the potential gets smaller. The charge is what we control, so every charge we add raises the potential."),
        key1=slot("key1"))

    # ---- section 2
    h += '''
  <section class="ph-sec">
    <div class="ph-sec-head"><span class="ph-num">02</span><h2 class="ph-h2">%(t)s</h2></div>
    <div class="ph-tags"><span class="ph-tag book">%(tb)s</span></div>
    <p>%(p1)s</p>
    <figure class="ph-fig">
      <div class="ph-gauge" role="img" aria-label="%(al)s"><table class="ph-gt"><tbody><tr>
        <td><div class="ph-ball">+</div><div class="ph-track"><div class="ph-fill ph-f1"></div></div><div class="ph-lab">Q &rarr; V</div></td>
        <td><div class="ph-ball">++</div><div class="ph-track"><div class="ph-fill ph-f2"></div></div><div class="ph-lab">2Q &rarr; 2V</div></td>
        <td><div class="ph-ball">+++</div><div class="ph-track"><div class="ph-fill ph-f3"></div></div><div class="ph-lab">3Q &rarr; 3V</div><div class="ph-spark">&#9889; %(sp)s</div></td>
      </tr></tbody></table></div>
      <figcaption>%(cap)s</figcaption>
    </figure>
    <p>%(p2)s</p>
    <ol class="ph-flow">
      <li><b class="fn">1</b>%(s1)s</li><li><b class="fn">2</b>%(s2)s</li><li><b class="fn">3</b>%(s3)s</li><li><b class="fn">4</b>%(s4)s</li><li><b class="fn">5</b>%(s5)s</li>
    </ol>
    <p>%(p3)s</p>
  </section>
  %(dyk)s

  <section class="ph-sec">
    <div class="ph-tags"><span class="ph-tag extra">%(tx)s</span></div>
    <div class="ph-example">
      <p class="ph-example-title">%(et)s</p>
      <dl class="ph-wex">
        <dt>%(g)s</dt><dd>r = 0.10 m, &nbsp;Q = 1 &micro;C = 1 &times; 10&#8315;&#8310; C</dd>
        <dt>%(f)s</dt><dd>V</dd>
        <dt>%(fo)s</dt><dd>V = kQ / r</dd>
        <dt>%(sb)s</dt><dd>V = (9 &times; 10&#8313;)(1 &times; 10&#8315;&#8310;) / 0.10</dd>
        <dt>%(an)s</dt><dd>V = 9 &times; 10&#8308; V = 90 kV</dd>
      </dl>
      <p class="ph-ep">%(ep)s</p>
    </div>
  </section>
''' % dict(
        t=T("ماذا يحدث حين يرتفع الجهد؟","What happens when the potential rises?"), tb=TAG_B,
        p1=T("عندما يزداد جهد الموصل، يزداد فرق الجهد بينه وبين أي جسم آخر مجاور له، كالهواء المحيط به مثلًا. انظر كيف يرتفع الجهد بازدياد الشحنة:",
             "When the potential of a conductor rises, the potential difference between it and any neighbouring body, such as the surrounding air, rises too. See how the potential grows as the charge grows:"),
        al=T("ثلاث كرات: الشحنة Q تعطي جهدًا V، و2Q تعطي 2V، و3Q تعطي 3V وقد يحدث تفريغ","Three spheres: charge Q gives potential V, 2Q gives 2V, and 3Q gives 3V and a discharge may occur"),
        sp=T("خطر التفريغ","discharge risk"),
        cap=T("رسم توضيحي: جهد الموصل يزداد بزيادة شحنته","Illustration: the conductor's potential grows as its charge grows"),
        p2=T("وعندما يزداد فرق الجهد يزداد مقدار المجال الكهربائي، وقد يبلغ حدًّا يحدث عنده التفريغ الكهربائي (شرارة) خلال الهواء المحيط، كما يظهر في الشكل (1) من الكتاب. تتسلسل الأحداث هكذا:",
             "As the potential difference grows, the electric field grows too, and it may reach a limit at which an electric discharge (a spark) occurs through the surrounding air, as shown in Figure 1 of the book. The events follow this chain:"),
        s1=T("نضيف شحنة Q إلى موصل منفرد معزول","We add charge Q to an isolated conductor"),
        s2=T("يرتفع جهد الموصل V","The conductor's potential V rises"),
        s3=T("يزداد فرق الجهد بينه وبين الهواء المحيط به","The potential difference between it and the surrounding air grows"),
        s4=T("يزداد مقدار المجال الكهربائي","The electric field grows"),
        s5=T("قد يحدث التفريغ الكهربائي خلال الهواء","An electric discharge may occur through the air"),
        p3=T("ولهذا السبب نادرًا ما يُستعمل الموصل المنفرد لتخزين الشحنات الكهربائية.","For this reason an isolated conductor is rarely used to store electric charge."),
        dyk=slot("dyk"), tx=TAG_X,
        et=T("مثال توضيحي: كم يبلغ الجهد؟","Illustrative example: how large does the potential get?"),
        g=T("المعطيات","Given"), f=T("المطلوب","Find"), fo=T("القانون","Formula"), sb=T("التعويض","Substitution"), an=T("الجواب","Answer"),
        ep=T("شحنة صغيرة جدًا، جزء من مليون كولوم، تعطي كرة بحجم قبضة اليد جهدًا يقارب تسعين ألف فولت! لذلك لا نستطيع تخزين شحنات كبيرة على كرة منفردة قبل أن يحدث التفريغ. (للهواء حدّ لا يتحمّل المجال الكهربائي بعده، وسترى جدول قوة العزل في القسم 4-1، ص 13.)",
             "A tiny charge, one millionth of a coulomb, gives a fist-sized sphere a potential of about ninety thousand volts! That is why we cannot store large charges on a single sphere before a discharge occurs. (Air has a limit beyond which it cannot withstand the electric field; you will see the table of dielectric strength in section 4-1, p. 13.)"))

    # ---- section 3
    h += '''
  <section class="ph-sec">
    <div class="ph-sec-head"><span class="ph-num">03</span><h2 class="ph-h2">%(t)s</h2></div>
    <div class="ph-tags"><span class="ph-tag book">%(tb)s</span></div>
    <p>%(p1)s</p>
    <p>%(p2)s</p>
    <figure class="ph-fig">
      <div class="ph-concept" role="img" aria-label="%(al)s">
        <div class="ph-cc"><div class="ph-o pos">+</div>%(l1)s</div>
        <div class="ph-insul">%(ins)s</div>
        <div class="ph-cc"><div class="ph-o neg">&#8722;</div>%(l2)s</div>
      </div>
      <figcaption>%(cap)s</figcaption>
    </figure>
    <p>%(p3)s</p>
    <div class="ph-tags"><span class="ph-tag extra">%(tx)s</span></div>
    <p>%(p4)s</p>
  </section>

  <section class="ph-sec">
    <div class="ph-sec-head"><span class="ph-num">04</span><h2 class="ph-h2">%(t2)s</h2></div>
    <div class="ph-tags"><span class="ph-tag book">%(tb)s</span></div>
    <div class="ph-def">
      <p class="ph-def-term">%(dt)s</p>
      <p>%(dd)s</p>
    </div>
    <div class="ph-parts">
      <div class="ph-part pos">%(a1)s</div>
      <div class="ph-part ins">%(a2)s</div>
      <div class="ph-part neg">%(a3)s</div>
    </div>
  </section>
  %(warn)s
  %(tip)s
''' % dict(
        t=T("الحل: موصلان يفصل بينهما عازل","The solution: two conductors separated by an insulator"), tb=TAG_B,
        p1=T("لعلك تتساءل: هل يمكن صنع جهاز يخزّن مقادير كبيرة من الشحنات الكهربائية، وتُخزَّن فيه الطاقة الكهربائية أيضًا؟",
             "You may wonder: can we build a device that stores large amounts of electric charge, and stores electric energy in it too?"),
        p2=T("لتحقيق ذلك نستعمل نظامًا مؤلفًا من موصلين (بأي شكلين كانا) معزولين، يفصل بينهما عازل: قد يكون الفراغ أو الهواء أو مادة عازلة كهربائيًا. فيمكننا اختزان شحنات موجبة على أحد الموصلين وشحنات سالبة على الموصل الآخر (الشكل 2 في الكتاب).",
             "To do that we use a system made of two insulated conductors (of any shape) separated by an insulator: it may be vacuum, air or an electrically insulating material. We can then store positive charge on one conductor and negative charge on the other (Figure 2 in the book)."),
        al=T("موصلان: أحدهما موجب والآخر سالب، يفصل بينهما عازل","Two conductors, one positive and one negative, with an insulator between them"),
        l1=T("شحنة موجبة","Positive charge"), l2=T("شحنة سالبة","Negative charge"), ins=T("عازل<br>(فراغ أو هواء أو مادة عازلة)","Insulator<br>(vacuum, air or an insulating material)"),
        cap=T("رسم مبسّط للمتسعة (إعادة رسم للشكل 2)","A simplified capacitor (a redrawing of Figure 2)"),
        p3=T("هذا بالضبط ما نسمّيه المتسعة.","This is exactly what we call a capacitor."),
        tx=TAG_X,
        p4=T("لماذا يساعد وجود الموصل الثاني؟ لأن الشحنتين المختلفتين تتجاذبان، فتبقى كل شحنة متجمّعة على موصلها قرب الشحنة المقابلة بدل أن تنفر وترفع الجهد بسرعة. وبذلك يمكن تخزين شحنة أكبر عند جهد أقل. سنقيس ذلك بدقة في القسم 3-1 (السعة).",
             "Why does the second conductor help? Because opposite charges attract each other, so each charge stays gathered on its conductor near the opposite charge, instead of pushing outward and raising the potential quickly. This lets us store more charge at a lower potential. We will measure this precisely in section 3-1 (capacitance)."),
        t2=T("تعريف المتسعة","Definition of the capacitor"),
        dt=T("المتسعة (Capacitor)","The capacitor"),
        dd=T("جهاز يُستعمل لتخزين الشحنات الكهربائية والطاقة الكهربائية، ويتكوّن من زوج (أو أكثر) من الصفائح الموصلة يفصل بينهما عازل.",
             "A device used to store electric charge and electric energy; it consists of a pair (or more) of conducting plates separated by an insulator."),
        a1=T("موصل (صفيحة)<br>شحنة موجبة","Conductor (plate)<br>positive charge"),
        a2=T("عازل<br>يفصل بينهما","Insulator<br>between them"),
        a3=T("موصل (صفيحة)<br>شحنة سالبة","Conductor (plate)<br>negative charge"),
        warn=slot("warn"), tip=slot("tipMem"))

    # ---- section 5 shapes
    h += '''
  <section class="ph-sec">
    <div class="ph-sec-head"><span class="ph-num">05</span><h2 class="ph-h2">%(t)s</h2></div>
    <div class="ph-tags"><span class="ph-tag book">%(tb)s</span></div>
    <p>%(p1)s</p>
    <div class="ph-shapes">
      <article class="ph-shape focus"><div class="ph-shape-art" aria-hidden="true"><span class="sa-pl"></span><span class="sa-pl n"></span></div><div class="ph-shape-name">%(n1)s</div><div class="ph-shape-en">%(e1)s</div><span class="ph-study">%(st)s</span></article>
      <article class="ph-shape"><div class="ph-shape-art" aria-hidden="true"><span class="sa-cyl"><b></b></span></div><div class="ph-shape-name">%(n2)s</div><div class="ph-shape-en">%(e2)s</div></article>
      <article class="ph-shape"><div class="ph-shape-art" aria-hidden="true"><span class="sa-sph"><b></b></span></div><div class="ph-shape-name">%(n3)s</div><div class="ph-shape-en">%(e3)s</div></article>
    </div>
    <p>%(p2)s</p>
    <p>%(p3)s</p>
  </section>

  <section class="ph-sec">
    <div class="ph-sec-head"><span class="ph-num">06</span><h2 class="ph-h2">%(t6)s</h2></div>
    <div class="ph-tags"><span class="ph-tag book">%(tb6)s</span></div>
    <div class="ph-terms">
      %(terms)s
    </div>
  </section>

  <section class="ph-sec">
    <div class="ph-sec-head"><span class="ph-num">07</span><h2 class="ph-h2">%(t7)s</h2></div>
    <ul class="ph-sum">
      <li>%(m1)s</li><li>%(m2)s</li><li>%(m3)s</li><li>%(m4)s</li><li>%(m5)s</li>
    </ul>
  </section>
''' % dict(
        t=T("أشكال المتسعات وأنواعها","Shapes and kinds of capacitors"), tb=TAG_B,
        p1=T("تُصنع المتسعات بأشكال هندسية مختلفة، منها:","Capacitors are made in different geometric shapes, among them:"),
        n1=T("المتسعة ذات الصفيحتين المتوازيتين","The parallel-plate capacitor"), e1="Parallel plates capacitor", st=T("ندرسها في هذا الفصل","We study it in this chapter"),
        n2=T("المتسعة ذات الأسطوانتين المتمركزتين","The concentric-cylinders capacitor"), e2="Concentric cylinders",
        n3=T("المتسعة ذات الكرتين المتمركزتين","The concentric-spheres capacitor"), e3="Concentric spheres",
        p2=T("وتُصنع المتسعات بأحجام وأنواع مختلفة وفقًا لتطبيقاتها العملية؛ ويعرض الشكل (3) في الكتاب مجموعة منها تختلف في الأنواع والأحجام.",
             "Capacitors are also made in different sizes and kinds according to their practical uses; Figure 3 in the book shows a group of them that differ in kinds and sizes."),
        p3=T("وفي دراستنا لهذا الفصل سنتناول المتسعة ذات الصفيحتين المتوازيتين، وهي موضوع القسم التالي 2-1.",
             "In this chapter we will study the parallel-plate capacitor, the subject of the next section, 2-1."),
        t6=T("مصطلحات الدرس (كما في الكتاب)","Lesson terms (as in the book)"), tb6=T("&#128214; من قائمة المصطلحات، ص 6","&#128214; From the glossary, p. 6"),
        terms="".join('<div class="ph-term"><b>%s</b><span dir="%s">%s</span></div>' % (a if ar else e, "ltr" if ar else "rtl", e if ar else a) for a, e in [
            ("المتسعة","Capacitor"),("العازل الكهربائي","Dielectric"),("الشحنة الكهربائية","Electric charge"),("المجال الكهربائي","Electric field"),
            ("فرق الجهد الكهربائي","Electric potential difference"),("سماحية الفراغ","Vacuum permittivity"),
            ("المتسعة ذات الصفيحتين المتوازيتين","Parallel plates capacitor"),("السعة","Capacitance")]),
        t7=T("الخلاصة","Summary"),
        m1=T("الموصل المنفرد المعزول يخزّن شحنة محدودة، وجهده V = kQ/r يرتفع مع كل شحنة تُضاف.","An isolated conductor stores only a limited charge, and its potential V = kQ/r rises with every charge added."),
        m2=T("ارتفاع الجهد يزيد المجال الكهربائي، وقد يؤدي إلى تفريغ كهربائي في الهواء المحيط.","A higher potential increases the electric field, and may cause an electric discharge in the surrounding air."),
        m3=T("لذلك نادرًا ما يُستعمل الموصل المنفرد لتخزين الشحنات الكهربائية.","So an isolated conductor is rarely used to store electric charge."),
        m4=T("المتسعة جهاز من موصلين (صفيحتين) يفصل بينهما عازل، يخزّن الشحنة والطاقة الكهربائية.","A capacitor is a device of two conductors (plates) separated by an insulator that stores electric charge and energy."),
        m5=T("من أشكالها: ذات الصفيحتين المتوازيتين، وذات الأسطوانتين المتمركزتين، وذات الكرتين المتمركزتين؛ وسنتناول الأولى.","Its shapes include parallel plates, concentric cylinders and concentric spheres; we will study the first."))

    # ---- practice (questions last)
    h += '''
  <section class="ph-practice">
    <p class="ph-practice-title">%(t)s</p>
    <p class="ph-practice-sub">%(s)s</p>
  </section>
  %(boxes)s
  %(flash)s
  %(match1)s
  %(cat1)s
  %(fill1)s
  %(drag1)s
  %(sort1)s
  %(hot1)s
  %(est1)s
  %(type1)s
  <section class="ph-sec"><h2 class="ph-h2">%(chk)s</h2></section>
  %(tf1)s
  %(tf2)s
  %(tf3)s
  %(tf4)s
  %(quiz1)s
  %(quiz2)s
  %(quiz3)s
  %(quiz4)s
  %(mem1)s
  %(balloon1)s
  <section class="ph-sec"><h2 class="ph-h2">%(fin)s</h2></section>
  %(speed1)s

  <section class="ph-closing-q">
    <h2 class="ph-h2">%(cq)s</h2>
  </section>
  %(write1)s

  <footer class="ph-closing">
    <div class="ph-closing-title">%(ct)s</div>
    <div class="ph-closing-sub">%(cs)s</div>
  </footer>
</div>''' % dict(
        t=T("&#127919; حان وقت التدريب","&#127919; Time to practise"), s=T("انتهى الشرح — الآن اختبر فهمك بالأنشطة التالية","The explanation is over — now test your understanding with these activities"),
        boxes=slot("boxes"), flash=slot("flash"), match1=slot("match1"), cat1=slot("cat1"), fill1=slot("fill1"), drag1=slot("drag1"),
        sort1=slot("sort1"), hot1=slot("hot1"), est1=slot("est1"), type1=slot("type1"),
        chk=T("تحقّق سريع","Quick check"), tf1=slot("tf1"), tf2=slot("tf2"), tf3=slot("tf3"), tf4=slot("tf4"),
        quiz1=slot("quiz1"), quiz2=slot("quiz2"), quiz3=slot("quiz3"), quiz4=slot("quiz4"),
        mem1=slot("mem1"), balloon1=slot("balloon1"), fin=T("المراجعة النهائية","Final review"), speed1=slot("speed1"),
        cq=T("&#9889; والآن... عودة إلى سؤال البداية","&#9889; And now... back to our opening question"), write1=slot("write1"),
        ct=T("أحسنت! أنهيت القسم 1-1: المتسعة","Well done! You finished section 1-1: The Capacitor"),
        cs=T("الدرس التالي: القسم 2-1 &mdash; المتسعة ذات الصفيحتين المتوازيتين","Next lesson: section 2-1 &mdash; The parallel-plate capacitor"))
    return h

# ------------------------------------------------------------------ assemble
ar_blocks = blocks("ar"); en_blocks = blocks("en")
assert [b["id"] for b in ar_blocks] == [b["id"] for b in en_blocks]
nact = len([b for b in ar_blocks if b["type"] != "custom.callout"])
ar_html = html("ar", nact); en_html = html("en", nact)
full = dict(version=1, blocks=ar_blocks, layout=dict(html=ar_html, css=CSS),
            i18n=dict(ar=dict(blocks=ar_blocks, layout=dict(html=ar_html, css=CSS)),
                      en=dict(blocks=en_blocks, layout=dict(html=en_html, css=CSS))))
with open(OUT + "/l11.json", "w", encoding="utf-8") as f:
    json.dump(full, f, ensure_ascii=False)
print("blocks:", len(ar_blocks), "| interactive:", nact, "| html:", len(ar_html), "| css:", len(CSS))
