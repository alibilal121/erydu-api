"""Original Korean daily-routine unit data; offline draft only."""
import json
from pathlib import Path
ROOT=Path(__file__).parent
def v(key,target,en,ar,lesson,tokens=None):
    item={'key':key,'target':target,'en':en,'ar':ar,'introduced_in':lesson}
    if tokens:item['tokens']=tokens
    return item
vocabulary=[
 v('every_day','매일','every day','كل يوم',1),
 v('wake','일어나요','get up (polite)','أستيقظ بصيغة مهذبة',1),
 v('sleep','자요','go to bed (polite)','أذهب إلى النوم بصيغة مهذبة',1),
 v('eat','먹어요','eat (polite)','آكل بصيغة مهذبة',1),
 v('drink','마셔요','drink (polite)','أشرب بصيغة مهذبة',1),
 v('work','일해요','work (polite)','أعمل بصيغة مهذبة',1),
 v('study','공부해요','study (polite)','أدرس بصيغة مهذبة',1),
 v('water','물','water','ماء',1),
 v('drink_water','물을 마셔요.','I drink water.','أشرب الماء.',1,['물을','마셔요.']),
 v('eat_rice','밥을 먹어요.','I eat rice.','آكل الأرز.',1,['밥을','먹어요.']),
 v('monday','월요일','Monday','الاثنين',2),
 v('tuesday','화요일','Tuesday','الثلاثاء',2),
 v('wednesday','수요일','Wednesday','الأربعاء',2),
 v('thursday','목요일','Thursday','الخميس',2),
 v('friday','금요일','Friday','الجمعة',2),
 v('saturday','토요일','Saturday','السبت',2),
 v('sunday','일요일','Sunday','الأحد',2),
 v('wake_730','일곱 시 삼십 분에 일어나요.','I get up at 7:30.','أستيقظ في الساعة 7:30.',2,['일곱','시','삼십','분에','일어나요.']),
 v('am','오전','a.m.','صباحًا قبل الظهر',3),
 v('pm','오후','p.m.','بعد الظهر أو مساءً',3),
 v('school','학교','school','مدرسة',3),
 v('study_school','학교에서 공부해요.','I study at school.','أدرس في المدرسة.',3,['학교에서','공부해요.']),
 v('work_range','아홉 시부터 다섯 시까지 일해요.','I work from nine to five.','أعمل من التاسعة إلى الخامسة.',3,['아홉','시부터','다섯','시까지','일해요.']),
 v('wake_am','오전 일곱 시 삼십 분에 일어나요.','I get up at 7:30 a.m.','أستيقظ في الساعة 7:30 صباحًا.',3,['오전','일곱','시','삼십','분에','일어나요.'])]
lessons=[
 {'title':'Polite daily actions','title_ar':'الأعمال اليومية بصيغة مهذبة','title_target':'공손한 일상 동작',
  'can_do':'Recognize taught polite daily-action forms and say you drink water or eat rice.',
  'can_do_ar':'تمييز الأعمال اليومية المهذبة المدرّسة وذكر شرب الماء أو أكل الأرز.',
  'grammar_and_function':['-아요/-어요','하다 → 해요','object 을/를'],
  'explanation':'The taught everyday verbs use polite 아요/어요 forms. 먹다 gives 먹어요; 마시다 contracts to 마셔요. 하다 gives 해요 in 일해요 and 공부해요. 을 marks the object after consonant-ending 물 and 밥; 를 is used after a vowel-ending noun. Keep the particle attached, as in 물을. These examples do not establish a rule for every irregular verb.',
  'explanation_ar':'تستخدم الأفعال اليومية المدرّسة صيغ 아요 و어요 المهذبة. تصبح 먹다 بصيغة 먹어요، وتندمج 마시다 في 마셔요. تصبح 하다 بصيغة 해요 في 일해요 و공부해요. تحدد 을 المفعول بعد 물 و밥 المنتهيين بساكن، وتُستخدم 를 بعد اسم ينتهي بمتحرك. أبقِ الأداة متصلة مثل 물을. لا تثبت هذه الأمثلة قاعدة لكل فعل غير منتظم.'},
 {'title':'Weekdays and clock time','title_ar':'أيام الأسبوع ووقت الساعة','title_target':'요일과 시각',
  'can_do':'Recognize seven weekdays and state the taught 7:30 wake-up time using the two number systems.',
  'can_do_ar':'تمييز أيام الأسبوع السبعة وذكر وقت الاستيقاظ 7:30 المدرّس باستخدام نظامي الأعداد.',
  'grammar_and_function':['weekday names','native hours + 시','Sino-Korean minutes + 분','clock time 에'],
  'explanation':'Learn weekday names as complete words. In the taught 7:30 statement, the hour uses native 일곱 and the minutes use Sino-Korean 삼십. Write spaces between numbers and counters: 일곱 시 삼십 분. 에 attaches to the final counter in 분에 and marks the clock time of the action. This course teaches native hours for the everyday routine. Official guidance also permits Sino-Korean hours in some contexts, so those are not described as universally wrong; minutes use Sino-Korean numbers.',
  'explanation_ar':'تعلم أسماء أيام الأسبوع ككلمات كاملة. في عبارة 7:30 المدرّسة، تستخدم الساعة العدد الأصلي 일곱، وتستخدم الدقائق العدد الصيني الكوري 삼십. ضع مسافات بين العدد والعداد: 일곱 시 삼십 분. تتصل 에 بالعداد الأخير في 분에 لتحديد وقت الفعل على الساعة. تُدرّس هذه الدورة الساعات بالأعداد الأصلية في الروتين اليومي. تسمح الإرشادات الرسمية أيضًا بساعات بالأعداد الصينية الكورية في بعض السياقات، لذلك لا نصفها بأنها خطأ مطلق؛ وتستخدم الدقائق الأعداد الصينية الكورية.'},
 {'title':'A fictional daily schedule','title_ar':'جدول يومي خيالي','title_target':'가상의 하루 일정',
  'can_do':'Specify morning wake-up, where you study and the taught nine-to-five work interval.',
  'can_do_ar':'تحديد الاستيقاظ صباحًا ومكان الدراسة وفترة العمل من التاسعة إلى الخامسة المدرّسة.',
  'grammar_and_function':['오전/오후','action-place 에서','부터/까지'],
  'explanation':'오전 specifies a.m. and 오후 p.m.; the latter includes afternoon and evening clock times. 에서 marks where studying takes place, unlike the clock-time 에 in 분에. 부터 marks the interval start and 까지 its end; both stay attached to 시 in the taught work statement. The nine- and five-hour forms are native 아홉 and 다섯. The bare interval does not identify a.m./p.m.; the fictional routine card supplies that context.',
  'explanation_ar':'تحدد 오전 الوقت قبل الظهر و오후 الوقت بعد الظهر بما يشمل ساعات المساء. تشير 에서 إلى مكان الدراسة، بخلاف 에 لوقت الساعة في 분에. تحدد 부터 بداية الفترة و까지 نهايتها؛ وتتصلان بـ시 في عبارة العمل المدرّسة. تُقرأ ساعتا التاسعة والخامسة بالعددين الأصليين 아홉 و다섯. لا تحدد عبارة الفترة وحدها الصباح أو المساء؛ توضح بطاقة الروتين الخيالي هذا السياق.'},
 {'title':'Unit 4 checkpoint','title_ar':'مراجعة الوحدة 4','title_target':'단원 복습 4',
  'can_do':'Use taught action, weekday and time forms while distinguishing object, time and action-place particles.',
  'can_do_ar':'استخدام صيغ الأعمال والأيام والوقت المدرّسة مع التمييز بين أدوات المفعول والوقت ومكان الفعل.',
  'grammar_and_function':['을/를','에/에서','native-hour/Sino-minute contrast','부터/까지'],
  'explanation':'Review the fictional daily schedule without new vocabulary. Distinguish 물을 for the water object, 분에 for the clock time and 학교에서 for the action place. Retrieve father and mother labels from unit 3. Only the taught clock readings are assessed; full hour/minute coverage remains outside this unit.',
  'explanation_ar':'راجع الجدول اليومي الخيالي دون مفردات جديدة. ميّز 물을 لمفعول الماء و분에 لوقت الساعة و학교에서 لمكان الفعل. استرجع مسميي الأب والأم من الوحدة 3. تُقيّم قراءات الساعة المدرّسة فقط؛ ولا تغطي الوحدة كل الساعات والدقائق.'}]
data={'status':'ORIGINAL AUTHORING DRAFT — not imported or published; reviews pending','locale':'ko-KR',
 'course_id':'korean-topik1','unit_id':'kor-t1-u04','vocabulary':vocabulary,'lessons':lessons,
 'pragmatics_en':'Daily routines and work intervals are fictional examples. Weekday names do not prescribe a weekend or assume religious practice. Use explicit morning/afternoon context when it matters.',
 'pragmatics_ar':'الروتين اليومي وفترات العمل أمثلة خيالية. لا تحدد أسماء الأيام عطلة أسبوعية ولا تفترض ممارسة دينية. وضّح سياق الصباح أو ما بعد الظهر عند الحاجة.',
 'sources':[{'url':'https://nuri.iksi.or.kr/front/cms/contents/layout2/learningkorean/detail.do?csCmsMastrSeq=15358&menuSn=664','use':'Official daily-action/time/weekday scope reference, no textbook exercises copied.'},
 {'url':'https://krdict.korean.go.kr/eng/dicMarinerSearch/search?mainSearchWord=%EC%9D%BC%EA%B3%B1&nation=eng','use':'Official native-seven lexical reference; original clock examples.'}],
 'clock_rule_reference':{'url':'https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=&pageIndex=1&qna_seq=314431','note':'Hours usually use native numbers but may use Sino-Korean; minutes use Sino-Korean. No same-meaning accepted alternative is used as a wrong option.'},
 'release_blockers':['Independent Korean/Arabic/level/platform review pending.','No recordings by owner instruction; listening unavailable.',
 'Proposed 10/8/6 entries need resolution of conflicting architecture vocabulary caps.',
 'ASR numeral forms, sound/linking references and authenticated web/Flutter rendering not verified.',
 'Full TOPIK level scope and all clock readings are not met; units 5–12 unfinished.'],
 'script_reference':{'clock_examples':[{'target':'7:30','reading':'일곱 시 삼십 분'},{'target':'9:00','reading':'아홉 시'},{'target':'5:00','reading':'다섯 시'}],
 'linking_examples':['먹어요: final ㄱ is followed by vowel 어','물을: final ㄹ is followed by vowel 을'],
 'note':'Written reference only. No sound-contrast recording or independent pronunciation assessment; number transcription equivalents are not verified.',
 'note_ar':'مرجع مكتوب فقط. لا توجد تسجيلات لتمييز الأصوات أو تقييم مستقل للنطق، ولم يُتحقق من بدائل كتابة الأعداد في التعرف الصوتي.'}}
(ROOT/'unit-04-authoring.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
