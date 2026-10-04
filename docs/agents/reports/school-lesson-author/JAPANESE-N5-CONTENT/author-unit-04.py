"""Original daily-life authoring data. No import or audio generation."""
import json
from pathlib import Path
ROOT=Path(__file__).parent
def v(key,target,en,ar,lesson,tokens=None):
    result={'key':key,'target':target,'en':en,'ar':ar,'introduced_in':lesson}
    if tokens:result['tokens']=tokens
    return result
words=[
 v('every_day','まいにち','every day','كل يوم',1),
 v('wake','おきます','get up (polite)','أستيقظ بصيغة مهذبة',1),
 v('sleep','ねます','go to bed (polite)','أذهب إلى النوم بصيغة مهذبة',1),
 v('eat','たべます','eat (polite)','آكل بصيغة مهذبة',1),
 v('drink','のみます','drink (polite)','أشرب بصيغة مهذبة',1),
 v('work','はたらきます','work (polite)','أعمل بصيغة مهذبة',1),
 v('study','べんきょうします','study (polite)','أدرس بصيغة مهذبة',1),
 v('water','みず','water','ماء',1),
 v('drink_water','みずをのみます。','I drink water.','أشرب الماء.',1,['みず','を','のみます。']),
 v('read_book','ほんをよみます。','I read a book.','أقرأ كتابًا.',1,['ほん','を','よみます。']),
 v('monday','げつようび','Monday','الاثنين',2),
 v('tuesday','かようび','Tuesday','الثلاثاء',2),
 v('wednesday','すいようび','Wednesday','الأربعاء',2),
 v('thursday','もくようび','Thursday','الخميس',2),
 v('friday','きんようび','Friday','الجمعة',2),
 v('saturday','どようび','Saturday','السبت',2),
 v('sunday','にちようび','Sunday','الأحد',2),
 v('wake_730','しちじさんじゅっぷんにおきます。','I get up at 7:30.','أستيقظ في الساعة 7:30.',2,['しちじさんじゅっぷん','に','おきます。']),
 v('am','ごぜん','a.m.','صباحًا قبل الظهر',3),
 v('pm','ごご','p.m.','بعد الظهر أو مساءً',3),
 v('school','がっこう','school','مدرسة',3),
 v('study_school','がっこうでべんきょうします。','I study at school.','أدرس في المدرسة.',3,['がっこう','で','べんきょうします。']),
 v('work_range','くじからごじまではたらきます。','I work from nine to five.','أعمل من التاسعة إلى الخامسة.',3,['くじ','から','ごじ','まで','はたらきます。']),
 v('wake_am','ごぜんしちじさんじゅっぷんにおきます。','I get up at 7:30 a.m.','أستيقظ في الساعة 7:30 صباحًا.',3,['ごぜん','しちじさんじゅっぷん','に','おきます。'])]
lessons=[
 {'title':'Polite daily actions','title_ar':'الأعمال اليومية بصيغة مهذبة','title_target':'まいにちのこうどう',
  'can_do':'Recognize taught polite daily actions and say you drink water or read a book.',
  'can_do_ar':'تمييز الأعمال اليومية المهذبة المدرّسة وذكر شرب الماء أو قراءة كتاب.',
  'grammar_and_function':['polite nonpast ます','object を','まいにち'],
  'explanation':'The taught verbs end in ます, a polite nonpast form used for a routine or a future action according to context. を marks the direct object in the water and book statements; it is written を but pronounced o. べんきょうします is the taught study form. Subjects can be omitted when the fictional routine makes the speaker clear. Do not infer that all verbs form this ending by simply adding ます to their dictionary form.',
  'explanation_ar':'تنتهي الأفعال المدرّسة بـます، وهي صيغة مهذبة غير ماضية تُستخدم للعادات أو للمستقبل بحسب السياق. تحدد を المفعول به في عبارتي الماء والكتاب؛ تُكتب を وتُنطق «أو». الصيغة المدرّسة للدراسة هي べんきょうします. يمكن حذف الفاعل عندما توضح بطاقة الروتين الخيالية المتكلم. لا تفترض تكوين هذه الصيغة بإضافة ます مباشرة إلى صيغة المعجم لكل فعل.'},
 {'title':'Weekdays and a taught clock time','title_ar':'أيام الأسبوع ووقت الساعة المدرّس','title_target':'ようびとじこく',
  'can_do':'Recognize all seven weekday names and build the taught 7:30 wake-up statement.',
  'can_do_ar':'تمييز أسماء أيام الأسبوع السبعة وبناء عبارة الاستيقاظ في الساعة 7:30 المدرّسة.',
  'grammar_and_function':['weekday names','clock time に','じ/ふん/ぷん'],
  'explanation':'Learn weekday words as complete forms. The reading reference pairs them with 月 火 水 木 金 土 日 in their weekday compounds; it is not a claim that each kanji always has one reading. The taught 7:30 reading is しちじさんじゅっぷん. に marks the clock time at which getting up happens. Minute readings vary: this unit assesses only the taught thirty-minute form, not a general rule that every number takes ふん.',
  'explanation_ar':'تعلم أسماء أيام الأسبوع ككلمات كاملة. يربط مرجع القراءة بينها وبين 月 و火 و水 و木 و金 و土 و日 ضمن كلمات أيام الأسبوع؛ ولا يفترض أن لكل كانجي قراءة واحدة دائمًا. قراءة 7:30 المدرّسة هي しちじさんじゅっぷん. تحدد に وقت الاستيقاظ على الساعة. تختلف قراءات الدقائق؛ تُقيّم هذه الوحدة صيغة ثلاثين دقيقة المدرّسة فقط، لا قاعدة عامة بإلحاق ふん بكل عدد.'},
 {'title':'A fictional daily schedule','title_ar':'جدول يومي خيالي','title_target':'いちにちのよてい',
  'can_do':'State morning wake-up time, where you study, and the taught work interval.',
  'can_do_ar':'ذكر وقت الاستيقاظ صباحًا ومكان الدراسة وفترة العمل المدرّسة.',
  'grammar_and_function':['ごぜん/ごご','action-place で','から/まで'],
  'explanation':'ごぜん marks a.m.; ごご marks p.m., including afternoon and evening. で marks where studying happens in がっこうでべんきょうします; do not replace it with the clock-time に in that taught statement. から marks the start of the work interval and まで its end. Nine o’clock uses くじ here, not きゅうじ. The interval phrase by itself does not specify a.m. or p.m.; the fictional schedule card supplies that context.',
  'explanation_ar':'تحدد ごぜん الوقت قبل الظهر، وتحدد ごご الوقت بعد الظهر بما يشمل المساء. تشير で إلى مكان الدراسة في がっこうでべんきょうします؛ لا تستبدلها بأداة وقت الساعة に في هذه العبارة المدرّسة. تحدد から بداية فترة العمل وまで نهايتها. قراءة التاسعة هنا くじ، لا きゅうじ. لا تحدد عبارة الفترة وحدها الصباح أو المساء؛ توفر بطاقة الجدول الخيالي هذا السياق.'},
 {'title':'Unit 4 checkpoint','title_ar':'مراجعة الوحدة 4','title_target':'まとめ 4',
  'can_do':'Use taught action, weekday, time and place forms without new vocabulary.',
  'can_do_ar':'استخدام صيغ الأعمال والأيام والوقت والمكان المدرّسة دون مفردات جديدة.',
  'grammar_and_function':['を/に/で','ます','weekdays','clock time','から/まで'],
  'explanation':'Review the fictional routine using exact taught time and particle forms. Choose between object を, time に and action-place で by the function in the sentence. Retrieve father and mother references from unit 3. No new words or untaught minute readings are introduced in this checkpoint.',
  'explanation_ar':'راجع الروتين الخيالي بصيغ الوقت والأدوات المدرّسة نفسها. اختر بين を للمفعول وに للوقت وで لمكان الفعل بحسب وظيفة كل منها في الجملة. استرجع الإشارة إلى الأب والأم من الوحدة 3. لا تضيف هذه المراجعة كلمات جديدة أو قراءات دقائق غير مدرّسة.'}]
data={'status':'ORIGINAL AUTHORING DRAFT — not imported or published; reviews pending','locale':'ja-JP',
 'course_id':'japanese-n5','unit_id':'jpn-n5-u04','vocabulary':words,'lessons':lessons,
 'pragmatics_en':'Use a fictional daily schedule. The seven weekdays are neutral vocabulary, not assumptions about the learner’s religious weekend. Work hours are examples, not advice or a claim about local working norms.',
 'pragmatics_ar':'استخدم جدولًا يوميًا خياليًا. أيام الأسبوع السبعة مفردات محايدة، ولا تفترض أيام عطلة المتعلم الدينية. ساعات العمل أمثلة تعليمية، لا نصيحة أو وصفًا لقواعد العمل المحلية.',
 'sources':[{'url':'https://www.kyozai.jpf.go.jp/kyozai/material/BTS00059/en/render.do','use':'Clock-time に grammar scope consulted; original exercise situations.'},
 {'url':'https://a1.marugotoweb.jp/en/note_6_12_1.php','use':'Time-particle scope reference; no lesson exercises copied.'},
 {'url':'https://www.coelang.tufs.ac.jp/mt/ja/gmod/courses/c02/lesson11/step2/explanation/019.html','use':'Official university minute-reading reference for さんじゅっぷん; no exercises copied.'}],
 'release_blockers':['Independent Japanese/Arabic/level/platform review pending.','No recordings by owner instruction; listening unavailable.',
 'Proposed 10/8/6 entries require resolution of conflicting architecture vocabulary limits.',
 'Kanji reading aids, kana/numeral ASR equivalence, authenticated web/Flutter and pronunciation are not verified.',
 'This is a limited daily-life unit, not complete N5 coverage; units 5–12 unfinished.'],
 'script_reference':{'weekday_kanji':[{'target':a,'reading':b,'meaning':c} for a,b,c in [('月曜日','げつようび','Monday'),('火曜日','かようび','Tuesday'),('水曜日','すいようび','Wednesday'),('木曜日','もくようび','Thursday'),('金曜日','きんようび','Friday'),('土曜日','どようび','Saturday'),('日曜日','にちようび','Sunday')]],
 'time_examples':[{'target':'7時30分','reading':'しちじさんじゅっぷん'},{'target':'9時','reading':'くじ'},{'target':'5時','reading':'ごじ'}],
 'note':'Compound reading reference only; graded exercises use kana. Furigana UI, handwriting and ASR normalization not verified.',
 'note_ar':'مرجع لقراءة الكلمات المركبة فقط؛ تستخدم الأسئلة المقيمة الكانا. عرض الفوريغانا والكتابة اليدوية وتطبيع التعرف الصوتي غير متحقق منها.'}}
(ROOT/'unit-04-authoring.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
