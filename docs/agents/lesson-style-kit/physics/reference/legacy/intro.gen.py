# -*- coding: utf-8 -*-
import json, urllib.parse, copy, sys
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/intro'

# ---------------------------------------------------------------- data
CH = [  # n, emoji, ar, en, pages_start, pages_end, journey
 (1,"⚡","المتسعات","Capacitors",5,44,1),
 (2,"🧲","الحث الكهرومغناطيسي","Electromagnetic Induction",45,90,1),
 (3,"🔌","التيار المتناوب","Alternating Current",91,130,1),
 (4,"📡","الموجات الكهرومغناطيسية","Electromagnetic Waves",131,150,2),
 (5,"🌈","البصريات الفيزيائية","Physical Optics",151,174,2),
 (6,"⚛️","الفيزياء الحديثة","Modern Physics",175,198,3),
 (7,"💡","إلكترونيات الحالة الصلبة","Solid-State Electronics",199,226,3),
 (8,"🔦","الأطياف الذرية والليزر","Atomic Spectra and Laser",227,254,3),
 (9,"☢️","الفيزياء النووية","Nuclear Physics",255,282,3),
]

def svg_map():
    pts = [(18,20),(50,20),(82,20),(82,50),(50,50),(18,50),(18,80),(50,80),(82,80)]
    col = {1:"#5B3DF5",2:"#0B6BCB",3:"#0E7C86"}
    s = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">',
         '<rect width="100" height="100" rx="6" fill="#F5F6FD"/>',
         '<path d="M18,20 L82,20 C98,20 98,50 82,50 L18,50 C2,50 2,80 18,80 L82,80" fill="none" stroke="#C9CEF0" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="1 5"/>']
    for (x,y),c in zip(pts,CH):
        s.append(f'<circle cx="{x}" cy="{y}" r="8.5" fill="{col[c[6]]}"/>')
        s.append(f'<circle cx="{x}" cy="{y}" r="8.5" fill="none" stroke="#fff" stroke-width="1.2"/>')
        s.append(f'<text x="{x}" y="{y+3.4}" font-family="sans-serif" font-size="9.5" font-weight="700" text-anchor="middle" fill="#fff">{c[0]}</text>')
    s.append('</svg>')
    return "data:image/svg+xml," + urllib.parse.quote("\n".join(s))

# ---------------------------------------------------------------- blocks
def blocks(lang):
    ar = lang == "ar"
    T = lambda a, e: a if ar else e
    B = []
    B.append(dict(id="hook", type="custom.callout", props=dict(kind="info", text=T(
        "هاتفك في يدك الآن: كيف تصله إشارة من برج بعيد؟ وكيف تعرف شاشته أين لمستها؟ وما الذي يجري داخل الشاحن؟ كل هذا فيزياء ستدرسها في هذا الكتاب — وسنعود إلى هذه الأسئلة في النهاية.",
        "Your phone is in your hand right now: how does a signal reach it from a faraway tower? How does the screen know exactly where you touched it? What happens inside the charger? All of it is physics you will study in this book — and we will come back to these questions at the end."))))
    B.append(dict(id="tip", type="custom.callout", props=dict(kind="tip", text=T(
        "كل درس في المنصة يحمل رقم صفحاته في الكتاب المدرسي، مثل «📖 ص 8–9». افتح الكتاب بجانبك وطابق ما تقرؤه هنا مع الصفحة نفسها.",
        "Every lesson on the platform shows its page numbers in the textbook, like “📖 pp. 8–9”. Keep your book open beside you and match what you read here with the same page."))))
    B.append(dict(id="boxes", type="custom.mysteryBoxes", props=dict(
        title=T("ثلاثة أسرار من داخل الكتاب","Three secrets from inside the book"),
        boxes=[
         dict(id="b1", label=T("شاشة اللمس","The touchscreen"), reveal=T(
            "تحتوي الشاشة على متسعات صغيرة جدًا؛ وحين يلامسها إصبعك تتغيّر سعة المتسعة عند نقطة اللمس فتعرف الشاشة مكانها. (الفصل الأول)",
            "The screen contains tiny capacitors; when your finger touches it, the capacitance at that spot changes, and the screen finds where you touched. (Chapter 1)")),
         dict(id="b2", label=T("الطباخ الحثي","The induction cooker"), reveal=T(
            "يسخّن الوعاء نفسه مباشرة بالحث الكهرومغناطيسي، من دون لهب. (الفصل الثاني)",
            "It heats the pot itself directly using electromagnetic induction, with no flame. (Chapter 2)")),
         dict(id="b3", label=T("الليزر","The laser"), reveal=T(
            "ضوء منظّم ومركّز يُستخدم في الجراحة والقطع والاتصالات وقراءة الأقراص. (الفصل الثامن)",
            "A well-ordered, concentrated light used in surgery, cutting, communications and reading discs. (Chapter 8)")),
        ])))
    B.append(dict(id="fillA", type="custom.fillBlanks", props=dict(
        title=T("أكمل الجملة","Complete the sentence"),
        text=T("يهدف الكتاب إلى الانتقال من *الحفظ* إلى *التعلم الذاتي* الممتع، وإلى ربط العلم بـ *حياتك اليومية*.",
               "The book aims to move you from *memorising* to enjoyable *self-learning*, and to connect science to your *daily life*."),
        caseSensitive=False)))
    B.append(dict(id="flash", type="custom.flashcards", props=dict(
        title=T("صناديق الكتاب","The book's boxes"),
        cards=[
         dict(front=T("هل تعلم؟","Did you know?"), back=T("معلومة إضافية تربط الدرس بحياتك أو بتطبيق حقيقي.","An extra fact that links the lesson to your life or a real application.")),
         dict(front=T("تذكر","Remember"), back=T("خلاصة قصيرة لفكرة مهمة لا يجوز أن تنساها.","A short summary of an important idea you must not forget.")),
         dict(front=T("نشاط","Activity"), back=T("تجربة بسيطة تجريها بنفسك لترى الفكرة تحدث أمامك.","A simple experiment you do yourself, to see the idea happen in front of you.")),
         dict(front=T("فكر","Think"), back=T("سؤال يدفعك إلى تفكير أعمق، وليس له جواب جاهز في النص.","A question that pushes you to think deeper; its answer is not ready-made in the text.")),
         dict(front=T("مثال","Example"), back=T("مسألة محلولة خطوة خطوة: المعطيات، ثم القانون، ثم التعويض بالوحدات، ثم الجواب.","A problem solved step by step: the given data, then the law, then substitution with units, then the answer.")),
        ])))
    B.append(dict(id="quizB", type="custom.quiz", props=dict(
        question=T("أي صندوق يدعوك إلى إجراء تجربة بسيطة بنفسك؟","Which box invites you to do a simple experiment yourself?"),
        options=[T("هل تعلم؟","Did you know?"),T("تذكر","Remember"),T("نشاط","Activity"),T("مثال","Example")],
        answerIndex=2,
        explanation=T("«نشاط» هو الصندوق العملي. «هل تعلم؟» معلومة، و«تذكر» خلاصة، و«مثال» مسألة محلولة.",
                      "“Activity” is the hands-on box. “Did you know?” is a fact, “Remember” is a summary, and “Example” is a solved problem."))))
    B.append(dict(id="dragT", type="custom.dragWords", props=dict(
        title=T("أكمل وصف الكتاب","Complete the book's description"),
        text=T("يتألف الكتاب من *تسعة* فصول، يبدأ بفصل *المتسعات* وينتهي بفصل *الفيزياء النووية*.",
               "The book has *nine* chapters, starting with *Capacitors* and ending with *Nuclear Physics*."),
        extraWords=T(["ستة","الليزر"],["six","Laser"]))))
    B.append(dict(id="sort1", type="custom.sortOrder", props=dict(
        title=T("رتّب الفصول","Put the chapters in order"),
        instruction=T("ضع الفصول الخمسة الأولى بترتيبها في الكتاب","Place the first five chapters in their order in the book"),
        items=[T("المتسعات","Capacitors"),T("الحث الكهرومغناطيسي","Electromagnetic Induction"),T("التيار المتناوب","Alternating Current"),
               T("الموجات الكهرومغناطيسية","Electromagnetic Waves"),T("البصريات الفيزيائية","Physical Optics")])))
    B.append(dict(id="mem1", type="custom.memory", props=dict(
        title=T("طابق الفصل بترجمته","Match each chapter with its translation"),
        pairs=[dict(a="المتسعات",b="Capacitors"),dict(a="الحث الكهرومغناطيسي",b="Electromagnetic Induction"),
               dict(a="التيار المتناوب",b="Alternating Current"),dict(a="الأطياف الذرية والليزر",b="Atomic Spectra and Laser"),
               dict(a="الفيزياء النووية",b="Nuclear Physics")])))
    B.append(dict(id="cat1", type="custom.categorize", props=dict(
        title=T("قسّم الكتاب إلى رحلاته الثلاث","Split the book into its three journeys"),
        groups=[
         dict(name=T("الكهرباء والمغناطيسية","Electricity and magnetism"), items=[T("المتسعات","Capacitors"),T("الحث الكهرومغناطيسي","Electromagnetic Induction"),T("التيار المتناوب","Alternating Current")]),
         dict(name=T("الموجات والضوء","Waves and light"), items=[T("الموجات الكهرومغناطيسية","Electromagnetic Waves"),T("البصريات الفيزيائية","Physical Optics")]),
         dict(name=T("الذرة والمادة","Atoms and matter"), items=[T("الفيزياء الحديثة","Modern Physics"),T("إلكترونيات الحالة الصلبة","Solid-State Electronics"),T("الأطياف الذرية والليزر","Atomic Spectra and Laser"),T("الفيزياء النووية","Nuclear Physics")]),
        ])))
    B.append(dict(id="diagram", type="custom.hotspot", props=dict(
        title=T("اضغط على محطات خريطة الكتاب","Tap the stations on the book's map"),
        imageUrl=svg_map(),
        targets=[
         dict(label=T("الفصل 1 — المتسعات: نقطة البداية","Chapter 1 — Capacitors: the starting point"), x=18, y=20, r=11),
         dict(label=T("الفصل 4 — الموجات الكهرومغناطيسية: من الدوائر إلى الفضاء","Chapter 4 — Electromagnetic Waves: from circuits to space"), x=82, y=50, r=11),
         dict(label=T("الفصل 6 — الفيزياء الحديثة: هنا يبدأ عالم الكم والنسبية","Chapter 6 — Modern Physics: here the world of quantum and relativity begins"), x=18, y=50, r=11),
         dict(label=T("الفصل 9 — الفيزياء النووية: المحطة الأخيرة","Chapter 9 — Nuclear Physics: the final station"), x=82, y=80, r=11),
        ])))
    B.append(dict(id="match1", type="custom.matching", props=dict(
        title=T("طابق الفصل بتطبيق من الحياة","Match each chapter with a real-life application"),
        pairs=[
         dict(left=T("المتسعات","Capacitors"), right=T("ومضة الكاميرا (الفلاش)","The camera flash")),
         dict(left=T("الحث الكهرومغناطيسي","Electromagnetic Induction"), right=T("المولّد الكهربائي","The electric generator")),
         dict(left=T("الموجات الكهرومغناطيسية","Electromagnetic Waves"), right=T("الراديو والرادار","Radio and radar")),
         dict(left=T("البصريات الفيزيائية","Physical Optics"), right=T("ألوان فقاعة الصابون","The colours of a soap bubble")),
         dict(left=T("الفيزياء الحديثة","Modern Physics"), right="E = mc²"),
         dict(left=T("الفيزياء النووية","Nuclear Physics"), right=T("المفاعل النووي","The nuclear reactor")),
        ])))
    B.append(dict(id="numWarn", type="custom.callout", props=dict(kind="warning", text=T(
        "انتبه: «\u20663-2\u2069» ليست «الفصل 3، القسم 2». الرقم الأخير هو رقم الفصل دائمًا؛ فهي القسم 3 من الفصل 2.",
        "Careful: “3-2” does not mean “Chapter 3, section 2”. The last number is always the chapter, so it is section 3 of Chapter 2."))))
    B.append(dict(id="est1", type="custom.estimate", props=dict(
        question=T("يقع الكتاب في 284 صفحة، منها نحو 278 صفحة للفصول التسعة (من الصفحة 5 إلى 282). قدّر متوسط عدد صفحات الفصل الواحد.",
                   "The book has 284 pages, about 278 of them for the nine chapters (pages 5 to 282). Estimate the average number of pages per chapter."),
        unit=T("صفحة","pages"), min=10, max=60, step=1, answer=31, tolerance=3)))
    B.append(dict(id="type1", type="custom.typeAnswer", props=dict(
        question=T("كم فصلًا في كتاب الفيزياء للسادس العلمي؟ اكتب الرقم.","How many chapters are in the 6th-year scientific Physics book? Type the number."),
        answers=T(["9","٩","تسعة","تسع","9 فصول","تسعة فصول"],["9","nine","9 chapters","nine chapters"]),
        hint=T("عُدّ الفصول من المتسعات إلى الفيزياء النووية.","Count the chapters from Capacitors to Nuclear Physics."),
        caseSensitive=False)))
    B.append(dict(id="tf1", type="custom.trueFalse", props=dict(
        question=T("يريد الكتاب منك أن تحفظ القوانين فقط دون أن تفهمها.","The book wants you to memorise the laws only, without understanding them."), answer=False)))
    B.append(dict(id="tf2", type="custom.trueFalse", props=dict(
        question=T("في كل فصل أنشطة وتدريبات تساعدك على قياس مدى تحقق أهداف الفصل.","Every chapter has activities and exercises that help you measure how far its aims were achieved."), answer=True)))
    B.append(dict(id="quiz1", type="custom.quiz", props=dict(
        question=T("في أي فصل تدرس عمل المولّدات والمحركات الكهربائية؟","In which chapter do you study how electric generators and motors work?"),
        options=[T("المتسعات","Capacitors"),T("الحث الكهرومغناطيسي","Electromagnetic Induction"),T("البصريات الفيزيائية","Physical Optics"),T("الفيزياء النووية","Nuclear Physics")],
        answerIndex=1,
        explanation=T("المولّدات والمحركات تعتمد على الحث الكهرومغناطيسي، وهو موضوع الفصل الثاني.","Generators and motors rely on electromagnetic induction, the subject of Chapter 2."))))
    B.append(dict(id="balloon1", type="custom.balloonPop", props=dict(
        title=T("فرقِع أهداف الكتاب الحقيقية","Pop the book's real aims"),
        prompt=T("اختر الأهداف التي يسعى إليها الكتاب فعلًا:","Choose the aims the book truly pursues:"), seconds=25,
        correct=T(["التفكير العلمي والتعلم الذاتي","ربط الفيزياء بحياتك اليومية","فهم العلاقة بين العلم والتكنولوجيا","الحفاظ على التوازن البيئي"],
                  ["Scientific thinking and self-learning","Linking physics to your daily life","Understanding the relation between science and technology","Protecting the environmental balance"]),
        wrong=T(["الحفظ الأعمى للقوانين","عزل الفيزياء عن الواقع العملي","تجنّب التجارب والأنشطة"],
                ["Blind memorising of laws","Separating physics from practical reality","Avoiding experiments and activities"]))))
    B.append(dict(id="speed1", type="custom.speedQuiz", props=dict(
        title=T("مراجعة سريعة","Quick review"), seconds=45, lives=3,
        questions=[
         dict(q=T("عدد فصول الكتاب:","The number of chapters in the book:"), options=["7","8","9","10"], answerIndex=2),
         dict(q=T("الفصل الأول يتناول:","Chapter 1 is about:"), options=T(["المتسعات","الليزر","النواة","البصريات"],["Capacitors","Laser","The nucleus","Optics"]), answerIndex=0),
         dict(q=T("الانشطار والاندماج النوويان في الفصل:","Nuclear fission and fusion are in Chapter:"), options=T(["الثالث","السادس","الثامن","التاسع"],["3","6","8","9"]), answerIndex=3),
         dict(q=T("الليزر والأطياف الذرية في الفصل:","Laser and atomic spectra are in Chapter:"), options=T(["الخامس","السابع","الثامن","التاسع"],["5","7","8","9"]), answerIndex=2),
         dict(q=T("الصندوق الذي يلخّص فكرة مهمة هو:","The box that summarises an important idea is:"), options=T(["نشاط","تذكر","فكر","مثال"],["Activity","Remember","Think","Example"]), answerIndex=1),
        ])))
    B.append(dict(id="write1", type="custom.writing", props=dict(
        prompt=T("بعد أن رأيت خريطة الكتاب: أي فصل تتحمس له أكثر، ولماذا؟ واذكر سؤالًا تتمنى أن تجد جوابه.",
                 "Now that you have seen the book's map: which chapter excites you most, and why? Also write one question you hope to find the answer to."),
        hint=T("اختر فصلًا واحدًا واربطه بشيء تستخدمه أو تراه كل يوم.","Pick one chapter and connect it to something you use or see every day."),
        sample=T("أكثر ما يثير حماسي فصل الموجات الكهرومغناطيسية لأنه يفسّر كيف يصل البث إلى هاتفي. وسؤالي: كيف تنتقل الإشارة عبر الهواء ثم تتحول إلى صوت وصورة؟",
                 "What excites me most is the Electromagnetic Waves chapter because it explains how a broadcast reaches my phone. My question: how does the signal travel through the air and then turn into sound and picture?"))))
    return B

# ---------------------------------------------------------------- layout
CSS = """
.lesson-custom-scope .ph-lesson{
  --ink:#14173A; --muted:#565C7A; --paper:#F5F6FD; --card:#FFFFFF; --line:#E1E4F5;
  --violet:#5B3DF5; --violet-deep:#2E1A9E; --blue:#0B6BCB; --teal:#0E7C86;
  max-width:44rem; margin:0 auto; padding:0 1rem 3rem;
  font-family:"IBM Plex Sans Arabic","IBM Plex Sans",system-ui,sans-serif;
  color:var(--ink); line-height:1.8; background:var(--paper);
}
.lesson-custom-scope .ph-hero{
  position:relative; overflow:hidden; text-align:center; color:#fff;
  padding:2.7rem 1.25rem 2.1rem; border-radius:1.6rem; margin:1rem 0 1.75rem;
  background:radial-gradient(circle at 88% 8%,rgba(255,255,255,.2),transparent 42%),
             linear-gradient(135deg,#1B1163 0%,#3B28CC 46%,#0B6BCB 80%,#0E7C86 100%);
  box-shadow:0 18px 40px -18px rgba(46,26,158,.6);
}
.lesson-custom-scope .ph-badge{
  display:inline-block; font-size:.76rem; letter-spacing:.02em; padding:.3rem .9rem;
  border-radius:999px; margin-bottom:.9rem; background:rgba(255,255,255,.2);
  border:1px solid rgba(255,255,255,.35);
}
.lesson-custom-scope .ph-title{ font-size:2.5rem; font-weight:800; line-height:1.3; margin:0 0 .5rem; }
.lesson-custom-scope .ph-sub{ font-size:.97rem; opacity:.94; max-width:32rem; margin:0 auto 1.5rem; }
.lesson-custom-scope .ph-chain{ display:flex; justify-content:center; align-items:center; gap:.55rem; margin:0 0 1.4rem; flex-wrap:nowrap; }
.lesson-custom-scope .ph-chain span{
  position:relative; flex:none; width:1.8rem; height:1.8rem; border-radius:50%;
  display:inline-flex; align-items:center; justify-content:center;
  font-size:.82rem; font-weight:700; background:rgba(255,255,255,.18); border:1px solid rgba(255,255,255,.6);
}
.lesson-custom-scope .ph-chain span:not(:last-child)::after{
  content:""; position:absolute; inset-inline-start:100%; top:50%; width:.55rem; height:2px; background:rgba(255,255,255,.55);
}
.lesson-custom-scope .ph-meta{ display:flex; gap:1.1rem; justify-content:center; font-size:.83rem; flex-wrap:wrap; }

.lesson-custom-scope .ph-stats{ display:grid; grid-template-columns:repeat(3,1fr); gap:.7rem; margin:1.4rem 0; }
.lesson-custom-scope .ph-stat{ text-align:center; background:var(--card); border:1px solid var(--line); border-radius:1.1rem; padding:.85rem .4rem; box-shadow:0 8px 18px -14px rgba(20,23,58,.5); }
.lesson-custom-scope .ph-stat-n{ font-size:1.9rem; font-weight:800; line-height:1.15; color:var(--violet); }
.lesson-custom-scope .ph-stat-l{ font-size:.78rem; color:var(--muted); font-weight:600; }
.lesson-custom-scope .ph-objectives{ background:var(--card); border:1px solid var(--line); border-radius:1.1rem; padding:1.1rem 1.3rem; margin:1.5rem 0; }
.lesson-custom-scope .ph-eyebrow{ font-size:.78rem; letter-spacing:.06em; color:var(--muted); margin:0 0 .6rem; font-weight:700; }
.lesson-custom-scope .ph-obj{ list-style:none; padding:0; margin:0; display:flex; flex-direction:column; gap:.45rem; font-size:.95rem; }
.lesson-custom-scope .ph-obj li{ padding-inline-start:1.5rem; position:relative; }
.lesson-custom-scope .ph-obj li::before{ content:"✦"; position:absolute; inset-inline-start:0; color:var(--violet); }

.lesson-custom-scope .ph-slot{ margin:1.4rem 0; }
.lesson-custom-scope .ph-teach{ margin:2.2rem 0 1rem; }
.lesson-custom-scope .ph-h2{ font-size:1.22rem; font-weight:800; margin:0 0 .7rem; color:var(--ink); }
.lesson-custom-scope .ph-h2::after{ content:""; display:block; width:2.6rem; height:.24rem; margin-top:.35rem; border-radius:999px; background:linear-gradient(90deg,var(--violet),var(--teal)); }
.lesson-custom-scope .ph-teach p{ margin:0 0 .6rem; font-size:.97rem; }

.lesson-custom-scope .ph-aims{ display:grid; gap:.65rem; margin:.9rem 0 0; }
.lesson-custom-scope .ph-aim{ display:flex; gap:.85rem; align-items:flex-start; background:var(--card); border:1px solid var(--line); border-radius:1rem; padding:.8rem 1rem; font-size:.93rem; box-shadow:0 6px 16px -12px rgba(46,26,158,.35); }
.lesson-custom-scope .ph-aim b{ flex:none; width:2rem; height:2rem; border-radius:.65rem; display:grid; place-items:center; color:#fff; font-size:.9rem; background:linear-gradient(135deg,var(--violet),var(--blue)); }

.lesson-custom-scope .ph-journeys{ display:flex; flex-wrap:wrap; gap:.5rem; margin:.4rem 0 1rem; }
.lesson-custom-scope .ph-chip{ padding:.28rem .85rem; border-radius:999px; font-size:.78rem; font-weight:700; color:#fff; }
.lesson-custom-scope .j1{ background:var(--violet); }
.lesson-custom-scope .j2{ background:var(--blue); }
.lesson-custom-scope .j3{ background:var(--teal); }
.lesson-custom-scope .ph-map{ display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:.7rem; margin:.4rem 0 0; }
.lesson-custom-scope .ph-ch{ position:relative; overflow:hidden; text-align:center; background:var(--card); border:1px solid var(--line); border-radius:1.1rem; padding:1.1rem .6rem .8rem; box-shadow:0 8px 18px -14px rgba(20,23,58,.5); }
.lesson-custom-scope .ph-ch::before{ content:""; position:absolute; inset-inline:0; top:0; height:.3rem; }
.lesson-custom-scope .ph-ch.j1::before{ background:var(--violet); }
.lesson-custom-scope .ph-ch.j2::before{ background:var(--blue); }
.lesson-custom-scope .ph-ch.j3::before{ background:var(--teal); }
.lesson-custom-scope .ph-ch-num{ font-size:.7rem; font-weight:800; color:var(--muted); letter-spacing:.05em; }
.lesson-custom-scope .ph-ch-icon{ font-size:1.7rem; line-height:1.3; }
.lesson-custom-scope .ph-ch-name{ font-size:.92rem; font-weight:800; line-height:1.45; margin:.15rem 0; overflow-wrap:break-word; }
.lesson-custom-scope .ph-ch-en{ font-size:.72rem; color:var(--muted); line-height:1.35; }
.lesson-custom-scope .ph-ch-pages{ display:inline-block; white-space:nowrap; margin-top:.5rem; font-size:.72rem; font-weight:700; color:var(--violet-deep); background:rgba(91,61,245,.09); padding:.12rem .6rem; border-radius:999px; }

.lesson-custom-scope .ph-closing-q{ text-align:center; }
.lesson-custom-scope .ph-closing-q .ph-h2::after{ margin-inline:auto; }
.lesson-custom-scope .ph-closing{ text-align:center; margin-top:2.4rem; padding:1.9rem 1.2rem; border-radius:1.3rem; color:#fff; background:linear-gradient(120deg,#1B1163,#3B28CC 55%,#0E7C86); }
.lesson-custom-scope .ph-closing-title{ font-size:1.15rem; font-weight:800; margin-bottom:.3rem; }
.lesson-custom-scope .ph-closing-sub{ font-size:.86rem; opacity:.92; }

@media (max-width:640px){
  .lesson-custom-scope .ph-title{ font-size:2rem; }
  .lesson-custom-scope .ph-meta{ gap:.7rem; font-size:.77rem; }
  .lesson-custom-scope .ph-map{ grid-template-columns:repeat(2,minmax(0,1fr)); }
  .lesson-custom-scope .ph-chain{ gap:.4rem; }
  .lesson-custom-scope .ph-chain span{ width:1.45rem; height:1.45rem; font-size:.7rem; }
  .lesson-custom-scope .ph-chain span:not(:last-child)::after{ width:.4rem; }
  .lesson-custom-scope .ph-stat-n{ font-size:1.6rem; }
}
@media (prefers-reduced-motion:no-preference){
  .lesson-custom-scope .ph-chain span{ animation:ph-intro-glow 3.4s ease-in-out infinite; }
}
@keyframes ph-intro-glow{ 0%,100%{ box-shadow:0 0 0 0 rgba(255,255,255,0); } 50%{ box-shadow:0 0 0 .35rem rgba(255,255,255,.14); } }
"""

def slot(i): return f'<section class="ph-slot"><div data-block="{i}"></div></section>'

def html(lang):
    ar = lang == "ar"
    T = lambda a, e: a if ar else e
    d = 'rtl' if ar else 'ltr'
    chain = "".join(f"<span>{c[0]}</span>" for c in CH)
    cards = []
    for n,em,a,e,ps,pe,j in CH:
        name = a if ar else e; sub = e if ar else a
        pages = f"📖 ص {ps}–{pe}" if ar else f"📖 pp. {ps}–{pe}"
        sub_html = f'<div class="ph-ch-en" dir="{"ltr" if ar else "rtl"}">{sub}</div>'
        cards.append(f'<article class="ph-ch j{j}"><div class="ph-ch-num">{T("الفصل","CHAPTER")} {n}</div><div class="ph-ch-icon" aria-hidden="true">{em}</div><div class="ph-ch-name">{name}</div>{sub_html}<span class="ph-ch-pages">{pages}</span></article>')
    aims = [
      T("من الحفظ إلى التعلّم الذاتي الممتع","From memorising to enjoyable self-learning"),
      T("الاستكشاف: ملاحظة وتحليل واستنتاج وتعليل","Exploring: observing, analysing, inferring and explaining"),
      T("مهارات حياتية وقدرات علمية تطبيقية","Life skills and practical scientific abilities"),
      T("العلاقة بين العلم والتكنولوجيا وأثرها في حياتنا","How science and technology relate, and how they shape our lives"),
      T("الحفاظ على التوازن البيئي عمليًا وعالميًا","Protecting the environmental balance, in practice and worldwide"),
    ]
    aims_html = "".join(f'<div class="ph-aim"><b>{i}</b><span>{t}</span></div>' for i,t in enumerate(aims,1))
    h = f'''<div class="ph-lesson" dir="{d}" lang="{lang}">
  <header class="ph-hero">
    <div class="ph-badge">{T("مقدمة الكتاب &middot; الصفحات 1&ndash;3","Book introduction &middot; pages 1&ndash;3")}</div>
    <h1 class="ph-title">{T("أهلًا بك في عالم الفيزياء","Welcome to the World of Physics")}</h1>
    <p class="ph-sub">{T("من المتسعة إلى النواة: تسعة فصول تشرح كيف يعمل العالم من حولك","From the capacitor to the nucleus: nine chapters that explain how the world around you works")}</p>
    <div class="ph-chain" aria-hidden="true">{chain}</div>
    <div class="ph-meta">
      <span>&#9201; {T("20 دقيقة","20 minutes")}</span>
      <span>&#128214; {T("ص 1&ndash;3","pp. 1&ndash;3")}</span>
      <span>&#127918; {T("18 نشاطًا","18 activities")}</span>
    </div>
  </header>

  {slot("hook")}

  <section class="ph-objectives">
    <h2 class="ph-eyebrow">{T("بنهاية هذا الدرس ستكون قادرًا على","By the end of this lesson you will be able to")}</h2>
    <ul class="ph-obj">
      <li>{T("معرفة فصول الكتاب التسعة وكيف ترتبط ببعضها","Name the nine chapters of the book and see how they connect")}</li>
      <li>{T("فهم أهداف الكتاب وأدوات الدراسة الموجودة فيه","Understand the book's aims and the study tools inside it")}</li>
      <li>{T("قراءة أرقام الأقسام والصفحات للوصول إلى أي درس بسرعة","Read section and page numbers to reach any lesson quickly")}</li>
    </ul>
  </section>

  <div class="ph-stats">
    <div class="ph-stat"><div class="ph-stat-n">9</div><div class="ph-stat-l">{T("فصول","chapters")}</div></div>
    <div class="ph-stat"><div class="ph-stat-n">284</div><div class="ph-stat-l">{T("صفحة","pages")}</div></div>
    <div class="ph-stat"><div class="ph-stat-n">3</div><div class="ph-stat-l">{T("رحلات","journeys")}</div></div>
  </div>

  {slot("tip")}
  {slot("boxes")}

  <section class="ph-teach">
    <h2 class="ph-h2">{T("ما الذي يريده منك هذا الكتاب؟","What does this book want from you?")}</h2>
    <p>{T("يريد مؤلفو الكتاب أن ينقلوك من الحفظ إلى الفهم: أن تلاحظ وتستنتج وتعلّل، وأن ترى كيف يتحول العلم إلى تكنولوجيا تغيّر حياتك. وهذه خمسة أهداف رئيسة له:","The authors want to move you from memorising to understanding: to observe, infer and explain, and to see how science turns into technology that changes your life. These are its five main aims:")}</p>
    <div class="ph-aims">{aims_html}</div>
  </section>
  {slot("fillA")}

  <section class="ph-teach">
    <h2 class="ph-h2">{T("أدوات الدراسة داخل الفصول","Study tools inside the chapters")}</h2>
    <p>{T("في كل فصل صناديق ملوّنة تساعدك على الدراسة، ولكل صندوق وظيفة. اقلب البطاقات لتتعرف عليها:","Every chapter has coloured boxes that help you study, and each box has its own job. Flip the cards to meet them:")}</p>
  </section>
  {slot("flash")}
  {slot("quizB")}

  <section class="ph-teach">
    <h2 class="ph-h2">{T("خريطة الكتاب: تسعة فصول في ثلاث رحلات","The book's map: nine chapters in three journeys")}</h2>
    <p>{T("يمكنك أن ترى الكتاب كثلاث رحلات متتابعة: الكهرباء والمغناطيسية أولًا، ثم الموجات والضوء، ثم الذرة والمادة.","You can see the book as three journeys in a row: electricity and magnetism first, then waves and light, then atoms and matter.")}</p>
    <div class="ph-journeys">
      <span class="ph-chip j1">{T("1 &middot; الكهرباء والمغناطيسية","1 &middot; Electricity and magnetism")}</span>
      <span class="ph-chip j2">{T("2 &middot; الموجات والضوء","2 &middot; Waves and light")}</span>
      <span class="ph-chip j3">{T("3 &middot; الذرة والمادة","3 &middot; Atoms and matter")}</span>
    </div>
    <div class="ph-map">{"".join(cards)}</div>
  </section>
  {slot("dragT")}
  {slot("sort1")}
  {slot("mem1")}
  {slot("cat1")}
  {slot("diagram")}
  {slot("match1")}

  <section class="ph-teach">
    <h2 class="ph-h2">{T("كيف تقرأ أرقام الكتاب؟","How to read the book's numbers")}</h2>
    <p>{T("تُرقَّم أقسام الكتاب بطريقة مختلفة قليلًا: الرقم الأول هو رقم القسم، والثاني هو رقم الفصل. وفي المنصة ستجد أيضًا رقم الصفحة (📖) على كل درس.","The book numbers its sections a little differently: the first number is the section and the second is the chapter. On the platform you will also find the page number (📖) on every lesson.")}</p>
  </section>
  {slot("numWarn")}

  <section class="ph-teach"><h2 class="ph-h2">{T("جرّب بنفسك","Try it yourself")}</h2></section>
  {slot("est1")}
  {slot("type1")}

  <section class="ph-teach"><h2 class="ph-h2">{T("تحقّق سريع","Quick check")}</h2></section>
  {slot("tf1")}
  {slot("tf2")}
  {slot("quiz1")}
  {slot("balloon1")}

  <section class="ph-teach"><h2 class="ph-h2">{T("المراجعة النهائية","Final review")}</h2></section>
  {slot("speed1")}

  <section class="ph-teach ph-closing-q">
    <h2 class="ph-h2">{T("&#128241; والآن... عودة إلى هاتفك","&#128241; And now... back to your phone")}</h2>
    <p>{T("أين ستجد جواب كل سؤال؟ الإشارة التي تصل إليه في الفصل 4، ولمسة الشاشة في الفصل 1، والشاحن في الفصول 2 و3 و7.","Where will you find each answer? The signal that reaches it is in Chapter 4, the screen's touch is in Chapter 1, and the charger is in Chapters 2, 3 and 7.")}</p>
  </section>
  {slot("write1")}

  <footer class="ph-closing">
    <div class="ph-closing-title">{T("أحسنت! أنهيت مقدمة الكتاب","Well done! You finished the book introduction")}</div>
    <div class="ph-closing-sub">{T("الدرس التالي: أهداف الفصل الأول ومصطلحاته &mdash; المتسعات","Next lesson: Chapter 1 objectives and key terms &mdash; Capacitors")}</div>
  </footer>
</div>'''
    return h

# ---------------------------------------------------------------- assemble
ar_blocks = blocks("ar"); en_blocks = blocks("en")
ids = [b["id"] for b in ar_blocks]
assert ids == [b["id"] for b in en_blocks]
src = dict(blocks=ar_blocks, layout=dict(html=html("ar"), css=CSS), en=dict(blocks=en_blocks, html=html("en")))
json.dump(src, open(OUT+"/src.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
# full content for local audit
full = dict(version=1, blocks=ar_blocks, layout=dict(html=src["layout"]["html"], css=CSS),
            i18n=dict(ar=dict(blocks=ar_blocks, layout=dict(html=src["layout"]["html"], css=CSS)),
                      en=dict(blocks=en_blocks, layout=dict(html=src["en"]["html"], css=CSS))))
json.dump(full, open(OUT+"/front-01.json", "w", encoding="utf-8"), ensure_ascii=False)
print("blocks:", len(ar_blocks), "| types:", len(set(b["type"] for b in ar_blocks)),
      "| html chars:", len(src["layout"]["html"]), "| css chars:", len(CSS),
      "| src.json bytes:", len(open("/home/claude/intro/src.json","rb").read()))
