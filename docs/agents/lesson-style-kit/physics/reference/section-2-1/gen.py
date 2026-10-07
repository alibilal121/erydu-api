# -*- coding: utf-8 -*-
import json, sys, os, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import css as C
import lay as H
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/l21'

def svg_cap():
    s = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="6" fill="#0c1738"/>',
         '<rect x="24" y="29" width="52" height="33" rx="2" fill="none" stroke="#8fa0cf" stroke-width="1" stroke-dasharray="3 2"/>',
         '<rect x="24" y="21" width="52" height="8" rx="2" fill="#c9d3ee"/><rect x="24" y="62" width="52" height="8" rx="2" fill="#c9d3ee"/>']
    for i in range(7):
        x = 29 + i * 7.5
        s.append('<circle cx="%s" cy="25" r="2.6" fill="#ff7a3d"/><circle cx="%s" cy="66" r="2.6" fill="#3b86ff"/>' % (x, x))
    s += ['<rect x="3" y="38" width="12" height="20" rx="2" fill="#3c4876"/><rect x="3" y="38" width="12" height="5" fill="#e8622c"/><rect x="3" y="53" width="12" height="5" fill="#1f6feb"/>',
          '<path d="M9,38 V12 H50 V21 M9,58 V82 H50 V70" fill="none" stroke="#9aabdc" stroke-width="1.6"/>',
          '<path d="M86,29 V62 M83,29 H89 M83,62 H89" stroke="#ffd166" stroke-width="1.6" fill="none"/><text x="91" y="48" font-size="9" fill="#ffd166" font-family="Georgia,serif" font-style="italic">d</text></svg>']
    return "data:image/svg+xml," + urllib.parse.quote(''.join(s))

def blocks(lang):
    ar = lang == "ar"
    T = lambda a, e: a if ar else e
    B = []
    P = lambda i, a, e: B.append(dict(id=i, type="paragraph", content=[dict(text=T(a, e))]))
    CO = lambda i, k, a, e: B.append(dict(id=i, type="custom.callout", props=dict(kind=k, text=T(a, e))))
    P("p_intro",
      "في القسم السابق عرفنا أن المتسعة موصلان يفصل بينهما عازل. وفي هذا القسم نتعرّف على أبسط أشكالها وأكثرها استعمالًا في التطبيقات العملية: المتسعة ذات الصفيحتين المتوازيتين. شاهد أولًا كيف تُشحن، ثم جرّب بنفسك.",
      "In the previous section we saw that a capacitor is two conductors separated by an insulator. Here we meet its simplest and most widely used form: the parallel-plate capacitor. First watch how it is charged, then try it yourself.")
    P("p_parts",
      "غالبًا ما يكون الموصلان مستويين ومتوازيين وبينهما مادة عازلة، على شكل صفيحتين متوازيتين، وهذه أبسط أشكال المتسعات وأكثرها استعمالًا. الصفيحتان متماثلتان ومعزولتان ومتوازيتان، ومساحة كل منهما A، والبعد بينهما d.",
      "The two conductors are usually flat and parallel with an insulating material between them, forming two parallel plates; this is the simplest and most widely used kind of capacitor. The plates are identical, insulated and parallel, each of area A, a distance d apart.")
    CO("c_parts", "info",
       "المتسعة ذات الصفيحتين المتوازيتين (The parallel-plate capacitor): صفيحتان موصلتان مستويتان متماثلتان ومتوازيتان، مساحة كل منهما A والبعد بينهما d، يفصل بينهما عازل.",
       "The parallel-plate capacitor: two identical, flat, parallel conducting plates, each of area A and a distance d apart, with an insulator between them.")
    P("p_charge",
      "في معظم التطبيقات تكون الصفيحتان غير مشحونتين في البداية. ولشحنهما نربط إحداهما بالقطب الموجب للبطارية فتظهر عليها شحنة موجبة (+Q)، ونربط الأخرى بالقطب السالب فتظهر عليها شحنة سالبة (−Q) مساوية لها في المقدار.",
      "In most applications the plates start uncharged. To charge them we connect one to the battery's positive terminal, so a positive charge (+Q) appears on it, and the other to the negative terminal, so a negative charge (−Q) of equal size appears on it.")
    CO("c_net", "warning",
       "انتبه: صافي الشحنة على الصفيحتين = صفر. المتسعة لا «تأخذ» شحنة جديدة من الخارج؛ إنما تنتقل الإلكترونات من إحدى الصفيحتين إلى الأخرى عبر البطارية (انظر السهمين e− في الشكل 4 بالكتاب).",
       "Careful: the net charge on the two plates is zero. The capacitor does not take new charge from outside; electrons simply move from one plate to the other through the battery (see the two e− arrows in Figure 4 of the book).")
    P("p_face",
      "تقع الشحنتان على السطحين المتقابلين للصفيحتين بسبب قوى التجاذب بينهما. وهذا يعني أن الصفيحتين تحملان شحنتين متساويتين مقدارًا ومختلفتين نوعًا، فيكون صافي الشحنة على الصفيحتين يساوي صفرًا.",
      "The two charges lie on the facing surfaces of the plates because of the attraction between them. So the plates carry charges equal in size and opposite in kind, and the net charge on the two plates is zero.")
    P("p_field",
      "ينشأ بين الصفيحتين مجال كهربائي E خطوطه من الصفيحة الموجبة إلى السالبة. ويُعدّ المجال منتظمًا إذا كان البعد d صغيرًا جدًا مقارنة بأبعاد الصفيحة الواحدة، وعندها نهمل عدم انتظام خطوط المجال عند الحافات.",
      "An electric field E appears between the plates, with its lines running from the positive plate to the negative one. The field is regarded as uniform if the distance d is very small compared with the dimensions of one plate; then we neglect the non-uniformity of the field lines at the edges.")
    CO("c_field", "tip",
       "تذكّر: خطوط المجال تتجه من الصفيحة الموجبة إلى السالبة، ويكون المجال منتظمًا عندما يكون d صغيرًا جدًا مقارنة بأبعاد الصفيحة.",
       "Remember: field lines run from the positive plate to the negative plate, and the field is uniform when d is very small compared with the plate's dimensions.")
    P("p_sym",
      "الرمز المعبّر عن المتسعة في الدوائر الكهربائية هو خطان متوازيان (—||—)، وهو ينطبق على جميع أنواع المتسعات.",
      "The symbol for a capacitor in electric circuits is two parallel lines (—||—), and it applies to all kinds of capacitors.")
    P("p_sum",
      "✓ المتسعة ذات الصفيحتين المتوازيتين: صفيحتان موصلتان مستويتان متماثلتان ومتوازيتان، مساحة كل منهما A والبعد بينهما d، بينهما عازل.\n✓ تُشحن بربط إحداهما بالقطب الموجب والأخرى بالقطب السالب للبطارية.\n✓ تظهر +Q و −Q متساويتين مقدارًا ومختلفتين نوعًا على السطحين المتقابلين، فيكون صافي الشحنة صفرًا.\n✓ المجال بين الصفيحتين من الموجبة إلى السالبة، ويكون منتظمًا إذا كان d صغيرًا جدًا مقارنة بأبعاد الصفيحة.\n✓ رمز المتسعة خطان متوازيان، ويصلح لجميع أنواعها.",
      "✓ The parallel-plate capacitor: two identical, flat, parallel conducting plates, each of area A and a distance d apart, with an insulator between.\n✓ It is charged by connecting one plate to the battery's positive terminal and the other to its negative terminal.\n✓ +Q and −Q, equal in size and opposite in kind, appear on the facing surfaces, so the net charge is zero.\n✓ The field between the plates runs from positive to negative and is uniform if d is very small compared with the plate's dimensions.\n✓ The capacitor symbol is two parallel lines, and it fits every kind of capacitor.")
    # ---- learning games (scored) woven into the sections
    B.append(dict(id="g_hot", type="custom.hotspot", props=dict(title=T("اعثر على الأجزاء على الصورة", "Find the parts on the picture"), imageUrl=svg_cap(), targets=[
        dict(label=T("الصفيحة المربوطة بالقطب الموجب (+Q)", "The plate connected to the positive terminal (+Q)"), x=50, y=25, r=9),
        dict(label=T("الصفيحة المربوطة بالقطب السالب (−Q)", "The plate connected to the negative terminal (−Q)"), x=50, y=66, r=9),
        dict(label=T("العازل بين الصفيحتين", "The insulator between the plates"), x=50, y=45, r=10),
        dict(label=T("البعد d بين الصفيحتين", "The distance d between the plates"), x=87, y=46, r=7)])))
    B.append(dict(id="g_sort", type="custom.sortOrder", props=dict(title=T("رتّب خطوات الشحن", "Order the charging steps"),
        instruction=T("كيف تُشحن المتسعة بالبطارية؟ رتّب الخطوات", "How does a battery charge the capacitor? Order the steps"),
        items=[T("الصفيحتان غير مشحونتين في البداية", "The plates start uncharged"),
               T("نربط إحداهما بالقطب الموجب والأخرى بالقطب السالب للبطارية", "We connect one to the positive and the other to the negative terminal"),
               T("تنتقل الإلكترونات من الصفيحة الأولى إلى الثانية عبر البطارية", "Electrons move from the first plate to the second through the battery"),
               T("تظهر +Q على الأولى و −Q على الثانية على السطحين المتقابلين", "+Q appears on the first and −Q on the second, on the facing surfaces"),
               T("ينشأ مجال كهربائي بين الصفيحتين", "An electric field appears between the plates")])))
    B.append(dict(id="g_drag", type="custom.dragWords", props=dict(title=T("أكمل التفسير", "Complete the explanation"),
        text=T("تقع الشحنتان على السطحين *المتقابلين* للصفيحتين بسبب قوى *التجاذب*، فيكون صافي الشحنة على الصفيحتين *صفرًا*.",
               "The two charges lie on the *facing* surfaces of the plates because of the *attraction* between them, so the net charge on the plates is *zero*."),
        extraWords=T(["الخارجيين", "التنافر"], ["outer", "repulsion"]))))
    B.append(dict(id="g_cat", type="custom.categorize", props=dict(title=T("منتظم أم غير منتظم؟", "Uniform or not?"), groups=[
        dict(name=T("مجال منتظم تقريبًا (تُهمل الحافات)", "Nearly uniform (edges neglected)"), items=[T("d صغير جدًا مقارنة بأبعاد الصفيحة", "d is very small compared with the plate"), T("صفيحتان عرضهما 10 cm والبعد بينهما 0.5 cm", "Plates 10 cm wide, 0.5 cm apart")]),
        dict(name=T("لا يصلح عدّه منتظمًا", "Not accurate to call uniform"), items=[T("d قريب من أبعاد الصفيحة", "d is close to the plate's size"), T("صفيحتان عرضهما 10 cm والبعد بينهما 5 cm", "Plates 10 cm wide, 5 cm apart")])])))
    B.append(dict(id="g_flash", type="custom.flashcards", props=dict(title=T("رموز الدرس", "Symbols of the lesson"), cards=[
        dict(front="—||—", back=T("رمز المتسعة في الدوائر الكهربائية — ينطبق على جميع أنواع المتسعات", "The capacitor symbol in circuits — it applies to all kinds of capacitors")),
        dict(front="A", back=T("مساحة كل صفيحة", "The area of each plate")),
        dict(front="d", back=T("البعد بين الصفيحتين", "The distance between the plates")),
        dict(front="E", back=T("المجال الكهربائي بين الصفيحتين، من الموجبة إلى السالبة", "The electric field between the plates, from positive to negative")),
        dict(front="+Q / −Q", back=T("شحنتا الصفيحتين: متساويتان مقدارًا ومختلفتان نوعًا", "The charges of the plates: equal in size and opposite in kind"))])))
    B.append(dict(id="g_fill", type="custom.fillBlanks", props=dict(title=T("أكمل التعريف", "Complete the definition"),
        text=T("المتسعة ذات الصفيحتين *المتوازيتين* تتألف من صفيحتين *موصلتين* مستويتين متماثلتين مساحة كل منهما *A* والبعد بينهما *d*.",
               "The parallel-plate capacitor consists of two identical flat *conducting* plates, each of area *A*, a distance *d* apart, and *parallel* to each other."), caseSensitive=False)))
    # ---- final check (graded) -- always last
    B.append(dict(id="q1", type="custom.quiz", props=dict(question=T("كيف تُشحن المتسعة ذات الصفيحتين المتوازيتين بالبطارية؟", "How is a parallel-plate capacitor charged by a battery?"),
        options=[T("نربط إحدى الصفيحتين بالقطب الموجب والأخرى بالقطب السالب", "Connect one plate to the positive terminal and the other to the negative terminal"),
                 T("نربط الصفيحتين معًا بالقطب الموجب", "Connect both plates to the positive terminal"),
                 T("نصل الصفيحتين بسلك واحد دون بطارية", "Join the plates with a single wire, with no battery"),
                 T("نضع عازلًا بين الصفيحتين فقط", "Just put an insulator between the plates")], answerIndex=0,
        explanation=T("تظهر +Q على الصفيحة المربوطة بالقطب الموجب و −Q على المربوطة بالسالب.", "+Q appears on the plate joined to the positive terminal and −Q on the one joined to the negative."))))
    B.append(dict(id="q2", type="custom.quiz", props=dict(question=T("ما شحنة الصفيحة المربوطة بالقطب السالب للبطارية؟", "What is the charge on the plate connected to the battery's negative terminal?"),
        options=["+Q", "−Q", T("صفر", "Zero"), "+2Q"], answerIndex=1, explanation=T("تظهر عليها شحنة سالبة (−Q) مساوية في المقدار لشحنة الصفيحة الأخرى.", "A negative charge (−Q) appears on it, equal in size to the other plate's charge."))))
    B.append(dict(id="q3", type="custom.quiz", props=dict(question=T("متى يُعدّ المجال الكهربائي بين الصفيحتين منتظمًا؟", "When is the electric field between the plates regarded as uniform?"),
        options=[T("عندما يكون d صغيرًا جدًا مقارنة بأبعاد الصفيحة", "When d is very small compared with the plate's dimensions"),
                 T("عندما يكون d أكبر بكثير من أبعاد الصفيحة", "When d is much larger than the plate's dimensions"),
                 T("عندما تكون الصفيحتان غير متوازيتين", "When the plates are not parallel"),
                 T("عندما لا يوجد عازل بين الصفيحتين", "When there is no insulator between the plates")], answerIndex=0,
        explanation=T("عندها نهمل عدم انتظام خطوط المجال عند الحافات.", "Then we neglect the non-uniformity of the field lines at the edges."))))
    B.append(dict(id="tf1", type="custom.trueFalse", props=dict(question=T("صافي الشحنة على صفيحتي المتسعة المشحونة يساوي صفرًا.", "The net charge on the two plates of a charged capacitor is zero."), answer=True)))
    B.append(dict(id="tf2", type="custom.trueFalse", props=dict(question=T("تقع الشحنتان على السطحين الخارجيين للصفيحتين.", "The charges lie on the outer surfaces of the plates."), answer=False)))
    B.append(dict(id="tf3", type="custom.trueFalse", props=dict(question=T("رمز المتسعة في الدوائر الكهربائية ينطبق على جميع أنواع المتسعات.", "The capacitor symbol in circuits applies to all kinds of capacitors."), answer=True)))
    B.append(dict(id="g_match", type="custom.matching", props=dict(title=T("طابق الرمز بمعناه", "Match each symbol with its meaning"), pairs=[
        dict(left="A", right=T("مساحة كل صفيحة", "The area of each plate")), dict(left="d", right=T("البعد بين الصفيحتين", "The distance between the plates")),
        dict(left="E", right=T("المجال الكهربائي بين الصفيحتين", "The electric field between the plates")), dict(left="+Q", right=T("شحنة الصفيحة المربوطة بالقطب الموجب", "The charge of the plate on the positive terminal")),
        dict(left="−Q", right=T("شحنة الصفيحة المربوطة بالقطب السالب", "The charge of the plate on the negative terminal")), dict(left="—||—", right=T("رمز المتسعة في الدوائر", "The capacitor symbol in circuits"))])))
    B.append(dict(id="g_mem", type="custom.memory", props=dict(title=T("طابق المصطلح بترجمته", "Match each term with its translation"), pairs=[
        dict(a="صفيحة", b="Plate"), dict(a="عازل", b="Insulator"), dict(a="مجال كهربائي", b="Electric field"), dict(a="بطارية", b="Battery"), dict(a="قطب موجب", b="Positive terminal"), dict(a="قطب سالب", b="Negative terminal")])))
    B.append(dict(id="g_type", type="custom.typeAnswer", props=dict(question=T("ما الرمز المستعمل لمساحة الصفيحة الواحدة؟", "Which symbol is used for the area of one plate?"),
        answers=["A", "a"], hint=T("حرف لاتيني كبير", "A capital Latin letter"), caseSensitive=False)))
    B.append(dict(id="g_speed", type="custom.speedQuiz", props=dict(title=T("مراجعة سريعة", "Quick review"), seconds=45, lives=3, questions=[
        dict(q=T("الصفيحة المربوطة بالقطب الموجب تحمل:", "The plate on the positive terminal carries:"), options=["+Q", "−Q", T("صفر", "Zero"), "2Q"], answerIndex=0),
        dict(q=T("شحنتا الصفيحتين:", "The charges of the two plates are:"), options=T(["متساويتان مقدارًا ومختلفتان نوعًا", "متساويتان نوعًا ومختلفتان مقدارًا", "موجبتان معًا", "سالبتان معًا"], ["equal in size, opposite in kind", "equal in kind, different in size", "both positive", "both negative"]), answerIndex=0),
        dict(q=T("رمز البعد بين الصفيحتين:", "The symbol for the distance between the plates:"), options=["d", "A", "Q", "E"], answerIndex=0),
        dict(q=T("اتجاه خطوط المجال:", "The direction of the field lines:"), options=T(["من الموجبة إلى السالبة", "من السالبة إلى الموجبة", "دائرية حول الصفيحة", "لا اتجاه لها"], ["positive to negative", "negative to positive", "circles around a plate", "no direction"]), answerIndex=0),
        dict(q=T("المجال منتظم عندما يكون d:", "The field is uniform when d is:"), options=T(["صغيرًا جدًا مقارنة بالصفيحة", "كبيرًا جدًا مقارنة بالصفيحة", "صفرًا", "غير محدد"], ["very small compared with the plate", "very large compared with the plate", "zero", "undefined"]), answerIndex=0)])))
    B.append(dict(id="g_balloon", type="custom.balloonPop", props=dict(title=T("فرقِع العبارات الصحيحة", "Pop the correct statements"), prompt=T("اختر العبارات الصحيحة عن المتسعة ذات الصفيحتين المتوازيتين:", "Choose the correct statements about the parallel-plate capacitor:"), seconds=25,
        correct=T(["الصفيحتان متماثلتان ومتوازيتان ومعزولتان", "شحنتا الصفيحتين متساويتان مقدارًا", "خطوط المجال من الصفيحة الموجبة إلى السالبة"], ["The plates are identical, parallel and insulated", "The plates' charges are equal in size", "Field lines run from the positive plate to the negative plate"]),
        wrong=T(["الشحنتان على السطحين الخارجيين", "صافي الشحنة على الصفيحتين = 2Q", "المجال منتظم مهما كبر d"], ["The charges are on the outer surfaces", "The net charge on the plates is 2Q", "The field is uniform however large d is"]))))
    B.append(dict(id="g_write", type="custom.writing", props=dict(prompt=T("اشرح بكلماتك كيف تُشحن المتسعة ذات الصفيحتين المتوازيتين، ولماذا يكون صافي الشحنة عليها صفرًا.", "Explain in your own words how a parallel-plate capacitor is charged, and why the net charge on it is zero."),
        hint=T("استعمل الكلمات: بطارية، قطب موجب، قطب سالب، إلكترونات، +Q، −Q.", "Use the words: battery, positive terminal, negative terminal, electrons, +Q, −Q."),
        sample=T("نربط إحدى الصفيحتين بالقطب الموجب والأخرى بالقطب السالب للبطارية، فتنتقل الإلكترونات من الصفيحة الأولى إلى الثانية عبر البطارية. فتظهر +Q على الأولى و −Q على الثانية، وتقعان على السطحين المتقابلين بسبب التجاذب. وبما أن الشحنتين متساويتان ومختلفتان فصافي الشحنة صفر.",
                 "We connect one plate to the positive terminal and the other to the negative terminal of the battery, so electrons move from the first plate to the second through the battery. +Q appears on the first and −Q on the second, on the facing surfaces because of the attraction. Since the charges are equal and opposite, the net charge is zero."))))
    return B

import re
def isoc(o):
    if isinstance(o, str):
        return re.sub(r'([+\u2212]\d?Q|\d+(?:\.\d+)?\s?cm)', '\u2066\\1\u2069', o)
    if isinstance(o, list):
        return [isoc(x) for x in o]
    if isinstance(o, dict):
        return {k: (v if k in ('imageUrl', 'type', 'id', 'kind') else isoc(v)) for k, v in o.items()}
    return o
def isoh(h):
    return re.sub(r'([+\u2212]\d?Q|\d+(?:\.\d+)?\s?cm)', '\u2066\\1\u2069', h)
ar_b, en_b = blocks('ar'), blocks('en')
ar_b = isoc(ar_b)
assert [b['id'] for b in ar_b] == [b['id'] for b in en_b]
nact = len([b for b in ar_b if b['type'] not in ('paragraph', 'custom.callout')])
css = C.build()
ar_h, en_h = isoh(H.layout('ar', nact)), H.layout('en', nact)
full = dict(version=1, blocks=ar_b, layout=dict(html=ar_h, css=css),
            i18n=dict(ar=dict(blocks=ar_b, layout=dict(html=ar_h, css=css)), en=dict(blocks=en_b, layout=dict(html=en_h, css=css))))
with open(OUT + '/l21.json', 'w', encoding='utf-8') as f:
    json.dump(full, f, ensure_ascii=False)
print('blocks:', len(ar_b), '| activities:', nact, '| html:', len(ar_h), '/', len(en_h), '| css:', len(css))
