"""Original home/location Korean draft; no imports, audio or publication."""
import json
from pathlib import Path
ROOT=Path(__file__).parent
def v(key,target,en,ar,lesson,tokens=None):
    item=dict(key=key,target=target,en=en,ar=ar,introduced_in=lesson)
    if tokens:item['tokens']=tokens
    return item
words=[
 v('home','집','house / home','بيت',1),
 v('room','방','room','غرفة',1),
 v('desk','책상','desk','مكتب',1),
 v('chair','의자','chair','كرسي',1),
 v('bed','침대','bed','سرير',1),
 v('kitchen','부엌','kitchen','مطبخ',1),
 v('book','책','book','كتاب',1),
 v('window','창문','window','نافذة',1),
 v('desk_room','방에 책상이 있어요.','There is a desk in the room.','يوجد مكتب في الغرفة.',1,['방에','책상이','있어요.']),
 v('study_room','방에서 공부해요.','I study in the room.','أدرس في الغرفة.',1,['방에서','공부해요.']),
 v('above','위','above / on top','فوق',2),
 v('below','아래','below / underneath','تحت',2),
 v('front','앞','in front','أمام',2),
 v('behind','뒤','behind','خلف',2),
 v('this','이','this (before a noun near the speaker)','هذا قبل اسم لشيء قريب من المتكلم',2),
 v('that_you','그','that (before a noun near the listener in this pointing scene)','ذلك قبل اسم لشيء قريب من المخاطَب في مشهد الإشارة هذا',2),
 v('that_far','저','that over there (before a noun far from both people in this pointing scene)','ذلك البعيد قبل اسم لشيء بعيد عن المتكلم والمخاطَب في مشهد الإشارة هذا',2),
 v('book_above','책상 위에 책이 있어요.','There is a book on the desk.','يوجد كتاب فوق المكتب.',2,['책상','위에','책이','있어요.']),
 v('book_below','책상 아래에 책이 있어요.','There is a book under the desk.','يوجد كتاب تحت المكتب.',3,['책상','아래에','책이','있어요.']),
 v('chair_front','책상 앞에 의자가 있어요.','There is a chair in front of the desk.','يوجد كرسي أمام المكتب.',3,['책상','앞에','의자가','있어요.']),
 v('bed_behind','책상 뒤에 침대가 있어요.','There is a bed behind the desk.','يوجد سرير خلف المكتب.',3,['책상','뒤에','침대가','있어요.']),
 v('window_this','이 방에 창문이 있어요.','There is a window in this room near me.','توجد نافذة في هذه الغرفة القريبة مني.',3,['이','방에','창문이','있어요.']),
 v('bed_you','그 방에 침대가 있어요.','There is a bed in that room near you in this pointing scene.','يوجد سرير في تلك الغرفة القريبة منك في مشهد الإشارة هذا.',3,['그','방에','침대가','있어요.']),
 v('desk_far','저 방에 책상이 있어요.','There is a desk in that room far from both of us in this pointing scene.','يوجد مكتب في تلك الغرفة البعيدة عنا كِلينا في مشهد الإشارة هذا.',3,['저','방에','책상이','있어요.'])]
lessons=[
 dict(title='Rooms, objects and studying',title_ar='الغرف والأشياء والدراسة',title_target='방과 물건 그리고 공부',
 can_do='Name taught home objects and distinguish a desk’s location from the place where you study.',can_do_ar='تسمية الأشياء المنزلية المدرّسة والتمييز بين مكان وجود مكتب ومكان الدراسة.',
 grammar_and_function=['existence location 에','action location 에서','entity 이/가','있어요'],
 explanation='방에 책상이 있어요 states that a desk exists in the room: 에 marks its location. 방에서 공부해요 states an activity in the room: 에서 marks where studying happens, retrieving 공부해요 from unit 4. Keep each particle attached to its noun. 책상이 uses 이 after the consonant-ending desk word; 의자가 uses 가 after a vowel-ending noun. 있어요 is the polite form of 있다 used for existence here, not the identity pattern 이에요/예요. These examples do not cover every meaning of 에, 에서 or 있다.',
 explanation_ar='تذكر 방에 책상이 있어요 وجود مكتب في الغرفة: تحدد 에 مكانه. وتذكر 방에서 공부해요 نشاط الدراسة في الغرفة: تحدد 에서 مكان الدراسة، مع استرجاع 공부해요 من الوحدة 4. أبقِ كل أداة متصلة باسمها. تستخدم 책상이 أداة 이 بعد اسم المكتب المنتهي بساكن، وتستخدم 의자가 أداة 가 بعد الاسم المنتهي بمتحرك. 있어요 صيغة 있다 المهذبة للوجود هنا، وليست نمط التعريف 이에요 أو예요. لا تغطي الأمثلة كل معاني 에 أو에서 أو있다.'),
 dict(title='Position and pointing words',title_ar='الموقع وكلمات الإشارة',title_target='위치와 지시 표현',
 can_do='Recognize above, below, front and behind, and identify the three pointing determiners in a stated scene.',can_do_ar='تمييز فوق وتحت وأمام وخلف وتحديد كلمات الإشارة الثلاث وفق مشهد واضح.',
 grammar_and_function=['위 / 아래 / 앞 / 뒤','이 / 그 / 저 before nouns','position 에'],
 explanation='Put the reference object before the position word: 책상 위에 means on the desk. Keep a space before 위 and attach 에 to it. 이, 그 and 저 in this lesson come before a noun with a space. In our physical scenes, 이 points near the speaker, 그 near the listener, and 저 far from both. 그 can also refer to a previously mentioned object; that discourse use is not assessed here. Determiner 저 differs from the humble pronoun 저 taught in unit 1. Do not grade a vague English “that” without specifying the scene.',
 explanation_ar='ضع الشيء المرجعي قبل كلمة الموقع: تعني 책상 위에 فوق المكتب. أبقِ مسافة قبل 위 ووصل 에 بها. تأتي 이 و그 و저 في هذا الدرس قبل الاسم مع مسافة. في مشاهدنا المكانية تشير 이 إلى القريب من المتكلم، و그 إلى القريب من المخاطَب، و저 إلى البعيد عنهما. قد تشير 그 أيضًا إلى شيء سبق ذكره؛ لا يُقيّم هذا الاستعمال هنا. تختلف 저 المحددة للاسم عن ضمير المتكلم المتواضع 저 المدرّس في الوحدة 1. لا تُقيّم ترجمة مبهمة لكلمة «ذلك» دون تحديد المشهد.'),
 dict(title='Locating objects in a home',title_ar='تحديد أماكن الأشياء في البيت',title_target='집 안 물건의 위치',
 can_do='Locate objects above/below/front/behind a desk and identify explicitly near or distant rooms.',can_do_ar='تحديد موقع الأشياء فوق المكتب أو تحته أو أمامه أو خلفه وتحديد الغرف القريبة أو البعيدة صراحة.',
 grammar_and_function=['있어요 with location 에','이 방 / 그 방 / 저 방','position nouns'],
 explanation='Use the taught book, chair and bed statements with 있어요. Position phrases such as 책상 아래에 specify where the object is. In the pointing scenes, 이 방, 그 방 and 저 방 specify which room is intended; the prompt says whether it is near the speaker, near the listener or far from both. These are fictional layouts, not assumptions about your home. This lesson does not introduce ownership, negation or honorific-person location beyond the previous taught units.',
 explanation_ar='استخدم عبارات الكتاب والكرسي والسرير المدرّسة مع 있어요. تحدد عبارات مثل 책상 아래에 مكان الشيء. في مشاهد الإشارة تحدد 이 방 و그 방 و저 방 الغرفة المقصودة؛ يوضح السؤال قربها من المتكلم أو المخاطَب أو بعدها عنهما. هذه ترتيبات خيالية، لا افتراضات عن بيتك. لا يضيف الدرس الملكية أو النفي أو مكان الأشخاص بصيغة التعظيم خارج ما سبق تدريسه.'),
 dict(title='Unit 5 checkpoint',title_ar='مراجعة الوحدة 5',title_target='단원 복습 5',
 can_do='Combine home, position and explicit pointing forms while distinguishing action and existence locations.',can_do_ar='الجمع بين صيغ البيت والموقع والإشارة الواضحة مع التمييز بين مكان الفعل والوجود.',
 grammar_and_function=['에 / 에서','position words','이 / 그 / 저','있어요'],
 explanation='Review all four taught positions and the specified pointing scenes without new vocabulary. Use semantic context to choose the requested position or room. Retrieve the drinking and rice-eating statements from unit 4. Keep 에 for the taught existence locations and 에서 for the study activity; do not split particles from their written noun units.',
 explanation_ar='راجع المواقع الأربعة المدرّسة ومشاهد الإشارة المحددة دون كلمات جديدة. استخدم المعنى لاختيار الموقع أو الغرفة المطلوبة. استرجع عبارتي شرب الماء وأكل الأرز من الوحدة 4. أبقِ 에 لمكان الوجود المدرّس و에서 لنشاط الدراسة؛ لا تفصل الأدوات عن الوحدات الاسمية المكتوبة.')]
data=dict(status='ORIGINAL AUTHORING DRAFT — not imported or published; reviews pending',locale='ko-KR',course_id='korean-topik1',unit_id='kor-t1-u05',vocabulary=words,lessons=lessons,
 pragmatics_en='Use fictional room layouts and explicit physical speaker/listener positions. Determiner 저 is not the humble first-person pronoun 저. No assumptions about the learner’s housing or possessions.',
 pragmatics_ar='استخدم ترتيبات غرف خيالية وموضعين مكانيين واضحين للمتكلم والمخاطَب. ليست 저 المحددة للاسم ضمير المتكلم المتواضع 저. لا تفترض نوع سكن المتعلم أو ممتلكاته.',
 sources=[{'url':'https://krdict.korean.go.kr/eng/dicSearch/SearchView?ParaWordNo=86572','use':'Official 에 lexical scope reference.'},{'url':'https://krdict.korean.go.kr/eng/dicMarinerSearch/search?mainSearchWord=%EC%97%90%EC%84%9C','use':'Official 에서 action-location lexical reference.'},{'url':'https://krdict.korean.go.kr/eng/dicSearch/SearchView?ParaWordNo=43883','use':'Official 그 physical and discourse senses.'},{'url':'https://krdict.korean.go.kr/eng/dicSearch/SearchView?ParaWordNo=71215&nation=eng&nationCode=6','use':'Official 저 determiner reference, distinct from pronoun.'},{'url':'https://krdict.korean.go.kr/eng/dicMarinerSearch/search?mainSearchWord=%EC%9D%B4','use':'Official 이 determiner lexical scope.'}],
 release_blockers=['Independent Korean/Arabic/level/platform review pending.','No recordings by owner instruction; listening unavailable.','Proposed 10/8/6 entries require resolution of conflicting architecture vocabulary limits.','Tense-consonant sound contrasts, ASR equivalence, pointing-scene images and authenticated web/Flutter not verified.','Limited home/location unit only; units 6–12 unfinished.'],
 script_reference={'tense_consonant_letters':['ㄲ','ㄸ','ㅃ','ㅆ','ㅉ'],'written_example':'있어요 contains ㅆ in its spelling.','note':'Written reference only: no contrast recording or pronunciation certification. This does not complete the syllabus sound objective. Word-order keeps determiners separate and particles attached.','note_ar':'مرجع مكتوب فقط: لا تسجيل لتمييز الأصوات ولا اعتماد للنطق. لا يكتمل به هدف الأصوات في المنهج. يبقي ترتيب الكلمات محددات الأسماء منفصلة والأدوات متصلة.'})
(ROOT/'unit-05-authoring.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
