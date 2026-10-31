"""Original home/location draft; no imports, media generation or publication."""
import json
from pathlib import Path
ROOT=Path(__file__).parent
def v(key,target,en,ar,lesson,tokens=None):
    item=dict(key=key,target=target,en=en,ar=ar,introduced_in=lesson)
    if tokens:item['tokens']=tokens
    return item
words=[
 v('home','いえ','house / home','بيت',1),
 v('room','へや','room','غرفة',1),
 v('desk','つくえ','desk','مكتب',1),
 v('chair','いす','chair','كرسي',1),
 v('bed','ベッド','bed','سرير',1),
 v('kitchen','だいどころ','kitchen','مطبخ',1),
 v('window','まど','window','نافذة',1),
 v('door','ドア','door','باب',1),
 v('desk_room','へやにつくえがあります。','There is a desk in the room.','يوجد مكتب في الغرفة.',1,['へや','に','つくえ','が','あります。']),
 v('cat_room','へやにねこがいます。','There is a cat in the room.','توجد قطة في الغرفة.',1,['へや','に','ねこ','が','います。']),
 v('above','うえ','above / on top','فوق',2),
 v('below','した','below / underneath','تحت',2),
 v('this','これ','this object near the speaker','هذا الشيء القريب من المتكلم',2),
 v('that_you','それ','that object near the listener in this pointing scene','ذلك الشيء القريب من المخاطَب في مشهد الإشارة هذا',2),
 v('that_far','あれ','that object far from both people in this pointing scene','ذلك الشيء البعيد عن المتكلم والمخاطَب في مشهد الإشارة هذا',2),
 v('book_above','つくえのうえにほんがあります。','There is a book on the desk.','يوجد كتاب فوق المكتب.',2,['つくえ','の','うえ','に','ほん','が','あります。']),
 v('cat_below','つくえのしたにねこがいます。','There is a cat under the desk.','توجد قطة تحت المكتب.',2,['つくえ','の','した','に','ねこ','が','います。']),
 v('this_chair','これはいすです。','This object near me is a chair.','هذا الشيء القريب مني كرسي.',2,['これ','は','いす','です。']),
 v('here','ここ','here near the speaker','هنا بالقرب من المتكلم',3),
 v('there_you','そこ','there near the listener in this pointing scene','هناك بالقرب من المخاطَب في مشهد الإشارة هذا',3),
 v('there_far','あそこ','over there far from both people in this pointing scene','هناك بعيدًا عن المتكلم والمخاطَب في مشهد الإشارة هذا',3),
 v('here_kitchen','ここはだいどころです。','This place near me is the kitchen.','هذا المكان القريب مني هو المطبخ.',3,['ここ','は','だいどころ','です。']),
 v('bed_there','そこにベッドがあります。','There is a bed there near you in this pointing scene.','يوجد سرير هناك بالقرب منك في مشهد الإشارة هذا.',3,['そこ','に','ベッド','が','あります。']),
 v('chair_far','あそこにいすがあります。','There is a chair over there far from both of us in this pointing scene.','يوجد كرسي هناك بعيدًا عنا كِلينا في مشهد الإشارة هذا.',3,['あそこ','に','いす','が','あります。'])]
lessons=[
 dict(title='Rooms and objects',title_ar='الغرف والأشياء',title_target='へやともの',
 can_do='Name taught home objects and locate a desk or a cat in a room.',can_do_ar='تسمية الأشياء المنزلية المدرّسة وتحديد وجود مكتب أو قطة في غرفة.',
 grammar_and_function=['location に','entity が','あります / います'],
 explanation='In these existence statements, place に tells where the entity is and が identifies it. Use あります for the desk and います for the cat. The assessed contrast concerns ordinary objects versus people and animals; do not extend it to a blanket rule for all living things such as plants. ベッド and ドア use katakana. The cat word ねこ was introduced in unit 3. This is location/existence, unlike action-place で taught with studying in unit 4. Events and other advanced uses of あります are outside this lesson.',
 explanation_ar='في عبارات الوجود هنا تحدد に المكان، وتحدد が الشيء أو الكائن الموجود. نستخدم あります للمكتب وいます للقطة. المقارنة المقيمة بين الأشياء العادية والأشخاص والحيوانات؛ لا تعممها على جميع الكائنات الحية كالنباتات. تُكتب ベッド وドア بالكاتاكانا. سبق تدريس ねこ في الوحدة 3. هذا تحديد للمكان والوجود، بخلاف で لمكان فعل الدراسة في الوحدة 4. الأحداث والاستعمالات المتقدمة لـあります خارج هذا الدرس.'),
 dict(title='Position and pointing to objects',title_ar='الموقع والإشارة إلى الأشياء',title_target='いちとものをさすこと',
 can_do='Locate a book on a desk or a cat underneath it, and distinguish the taught pointing words.',can_do_ar='تحديد مكان كتاب فوق المكتب أو قطة تحته وتمييز كلمات الإشارة المدرّسة.',
 grammar_and_function=['noun の うえ / した','これ / それ / あれ'],
 explanation='Attach の to the reference object before うえ or した, then に to locate the book or cat. For this unit, imagine two people at different positions: これ points to an object near the speaker, それ to one near the listener, and あれ to one far from both. These words stand alone as object expressions, not directly before a noun; この/その/あの are different forms and are not assessed here. Discourse reference and shared territory can change the pointing interpretation; our prompts state the physical scene explicitly. ほん is retrieved from unit 3 and the unit 4 reading phrase.',
 explanation_ar='أضف の بعد الشيء المرجعي وقبل うえ أوした، ثم に لتحديد مكان الكتاب أو القطة. نتخيل في هذه الوحدة شخصين في موضعين مختلفين: تشير これ إلى شيء قرب المتكلم، وそれ إلى شيء قرب المخاطَب، وあれ إلى شيء بعيد عنهما. تستقل هذه الكلمات للإشارة إلى الأشياء ولا تأتي مباشرة قبل الاسم؛ この وその وあの صيغ مختلفة غير مقيمة هنا. قد يغير السياق الكلامي أو المجال المشترك تفسير الإشارة؛ لذلك توضح الأسئلة المشهد المكاني صراحة. نسترجع ほん من الوحدة 3 وعبارة القراءة في الوحدة 4.'),
 dict(title='Showing places in a home',title_ar='الإشارة إلى الأماكن في البيت',title_target='いえのばしょ',
 can_do='Identify a kitchen and locate a bed or chair using an explicit pointing scene.',can_do_ar='تحديد المطبخ وموقع سرير أو كرسي وفق مشهد إشارة واضح.',
 grammar_and_function=['ここ / そこ / あそこ','place は noun です','existence location に'],
 explanation='ここ, そこ and あそこ point to places, while これ, それ and あれ point to objects. Keep the same two-person physical scene: here near the speaker, there near the listener, and over there away from both. ここはだいどころです identifies the nearby place; そこにベッドがあります locates an object. The sentences do not describe actions performed there. This unit does not teach all possible discourse uses of these pointing words.',
 explanation_ar='تشير ここ وそこ وあそこ إلى الأماكن، بينما تشير これ وそれ وあれ إلى الأشياء. حافظ على المشهد المكاني نفسه لشخصين: هنا قرب المتكلم، وهناك قرب المخاطَب، وهناك بعيدًا عن كليهما. تحدد ここはだいどころです هوية المكان القريب؛ وتحدد そこにベッドがあります وجود سرير في مكان. لا تصف العبارات أفعالًا تؤدى هناك. لا تدرس الوحدة كل الاستعمالات الكلامية الممكنة لهذه الكلمات.'),
 dict(title='Unit 5 checkpoint',title_ar='مراجعة الوحدة 5',title_target='まとめ 5',
 can_do='Combine taught existence, position and pointing forms without new words.',can_do_ar='الجمع بين صيغ الوجود والموقع والإشارة المدرّسة دون كلمات جديدة.',
 grammar_and_function=['に / が','あります / います','のうえ / のした','object versus place pointing'],
 explanation='Review only the taught home scenes. Read the stated location and the speaker/listener positions before selecting a pointing word. The cat and desk determine the taught existence-verb contrast; semantic context distinguishes above from underneath. Retrieve the unit 4 drinking and reading statements, and do not substitute action-place で for the existence-location に in these statements.',
 explanation_ar='راجع مشاهد البيت المدرّسة فقط. اقرأ المكان المحدد وموضعي المتكلم والمخاطَب قبل اختيار كلمة الإشارة. تحدد القطة والمكتب المقارنة المدرّسة بين فعلي الوجود؛ ويميز المعنى بين فوق وتحت. استرجع عبارتي الشرب والقراءة من الوحدة 4، ولا تستبدل に لتحديد مكان الوجود بـで لمكان الفعل في هذه العبارات.')]
data=dict(status='ORIGINAL AUTHORING DRAFT — not imported or published; reviews pending',locale='ja-JP',course_id='japanese-n5',unit_id='jpn-n5-u05',vocabulary=words,lessons=lessons,
 pragmatics_en='Use a fictional home and explicitly separated speaker/listener positions. No assumption about the learner’s housing or possessions. Pointing expressions are taught in limited physical scenes, not as universal one-word translation equivalents.',
 pragmatics_ar='استخدم بيتًا خياليًا وموضعين محددين للمتكلم والمخاطَب. لا تفترض نوع سكن المتعلم أو ممتلكاته. تُدرس كلمات الإشارة في مشاهد مكانية محدودة، لا كمقابلات ترجمة عامة ثابتة.',
 sources=[{'url':'https://www.kyozai.jpf.go.jp/kyozai/material/BTS00160/ja/render.do','use':'JF existence location and entity grammar consulted; original situations.'},{'url':'https://kotoba.ninjal.ac.jp/qa/yokuaru/qa-62/','use':'NINJAL deictic context distinctions; not all uses are assessed.'},{'url':'https://www.bunka.go.jp/seisaku/kokugo_nihongo/kyoiku/china_kikokusha/pdf/seikatsu/division_03.pdf','use':'Official physical speaker/listener pointing scope; no textbook exercises copied.'}],
 release_blockers=['Independent Japanese/Arabic/level/platform review pending.','No recordings by owner instruction; listening unavailable.','Proposed 10/8/6 entries require resolution of conflicting architecture vocabulary limits.','Kanji reading aids, pointing-scene images, ASR equivalence and authenticated web/Flutter are not verified.','Limited home/location unit only; units 6–12 unfinished.'],
 script_reference={'number_kanji':[{'target':a,'reading':b,'meaning':c} for a,b,c in [('一','いち','one'),('二','に','two'),('三','さん','three')]],'note':'Isolated number-reading reference, not a general counter rule. Numeral handwriting, furigana and ASR not verified. Exercises use kana and taught katakana.','note_ar':'مرجع لقراءة الأعداد منفردة، لا قاعدة عامة للعدادات. الكتابة اليدوية والفوريغانا والتعرف الصوتي غير متحقق منها. تستخدم الأسئلة الكانا والكاتاكانا المدرّسة.'})
(ROOT/'unit-05-authoring.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
