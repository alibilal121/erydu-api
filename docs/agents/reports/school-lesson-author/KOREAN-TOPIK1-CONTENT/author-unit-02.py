"""Original Korean authoring data; no external textbook examples copied."""
import json
from pathlib import Path
ROOT=Path(__file__).parent

def vocab(key,target,en,ar,lesson,tokens=None):
    item={'key':key,'target':target,'en':en,'ar':ar,'introduced_in':lesson}
    if tokens:item['tokens']=tokens
    return item

v=[
 vocab('country','나라','country','بلد',1),
 vocab('korea','한국','South Korea','كوريا الجنوبية',1),
 vocab('iraq','이라크','Iraq','العراق',1),
 vocab('korean','한국 사람','Korean person','شخص كوري',1),
 vocab('iraqi','이라크 사람','Iraqi person','شخص عراقي',1),
 vocab('sara','사라','Sara (a given name)','سارا، اسم شخص',1),
 vocab('ask_origin','어느 나라에서 왔어요?','Which country are you from?','من أي بلد أنت؟',1,['어느','나라에서','왔어요?']),
 vocab('origin','저는 이라크에서 왔어요.','I am from Iraq.','أنا من العراق.',1,['저는','이라크에서','왔어요.']),
 vocab('not_korean','저는 한국 사람이 아니에요.','I am not Korean.','أنا لست كوريًا أو كورية.',1,['저는','한국','사람이','아니에요.']),
 vocab('i_am_iraqi','저는 이라크 사람이에요.','I am Iraqi.','أنا عراقي أو عراقية.',1,['저는','이라크','사람이에요.']),
 vocab('native_one','하나','1 (native Korean)','1 بنظام الأعداد الكورية الأصلية',2),
 vocab('native_two','둘','2 (native Korean)','2 بنظام الأعداد الكورية الأصلية',2),
 vocab('native_three','셋','3 (native Korean)','3 بنظام الأعداد الكورية الأصلية',2),
 vocab('sino_one','일','1 (Sino-Korean)','1 بنظام الأعداد الصينية الكورية',2),
 vocab('sino_two','이','2 (Sino-Korean)','2 بنظام الأعداد الصينية الكورية',2),
 vocab('sino_three','삼','3 (Sino-Korean)','3 بنظام الأعداد الصينية الكورية',2),
 vocab('age_reply','스물세 살이에요.','I am 23 years old.','عمري 23 سنة.',2,['스물세','살이에요.']),
 vocab('ask_age','몇 살이에요?','How old are you?','كم عمرك؟',2,['몇','살이에요?']),
 vocab('email','이메일','email','بريد إلكتروني',3),
 vocab('email_address','이메일 주소','email address','عنوان بريد إلكتروني',3),
 vocab('phone_number','전화번호','telephone number','رقم هاتف',3),
 vocab('ask_email','이메일 주소가 뭐예요?','What is your email address?','ما عنوان بريدك الإلكتروني؟',3,['이메일','주소가','뭐예요?']),
 vocab('my_email','제 이메일 주소는 sara@example.com이에요.','My email address is sara@example.com.','عنوان بريدي الإلكتروني هو sara@example.com.',3,['제','이메일','주소는','sara@example.com이에요.']),
 vocab('not_my_phone','제 전화번호가 아니에요.','It is not my telephone number.','هذا ليس رقم هاتفي.',3,['제','전화번호가','아니에요.'])]

lessons=[
 {'title':'Countries and origin','title_ar':'البلدان والأصل','title_target':'나라와 출신',
  'can_do':'State a country of origin and distinguish nationality from nationality negation.',
  'can_do_ar':'ذكر بلد الأصل والتمييز بين إثبات الجنسية ونفيها.',
  'grammar_and_function':['나라에서 왔어요','country + 사람','이/가 아니에요'],
  'explanation':'나라 means country; a country plus 사람 refers to a person from it. 나라에서 왔어요 asks or states origin in this taught introduction. 사람 ends in a consonant, so negation uses 사람이 아니에요. A noun ending in a vowel uses 가 아니에요 instead. Particles stay attached to their nouns; keep 저는 and 이라크에서 intact as word-order tiles.',
  'explanation_ar':'تعني 나라 بلدًا؛ واسم البلد مع 사람 يدل على شخص من ذلك البلد. نستخدم 나라에서 왔어요 للسؤال عن الأصل أو ذكره في التعارف المدرّس. تنتهي 사람 بساكن، لذلك نقول 사람이 아니에요 للنفي. يستخدم الاسم المنتهي بمتحرك 가 아니에요. تبقى الأدوات متصلة بأسمائها، لذا لا تفصل 저는 أو 이라크에서 في ترتيب الكلمات.'},
 {'title':'Two number systems and age','title_ar':'نظاما الأعداد والعمر','title_target':'두 수 체계와 나이',
  'can_do':'Distinguish native and Sino-Korean 1–3 and give the taught 23-year-old age reply.',
  'can_do_ar':'التمييز بين 1 إلى 3 في نظامي الأعداد، والإجابة بصيغة عمر 23 سنة المدرّسة.',
  'grammar_and_function':['native 하나/둘/셋','Sino-Korean 일/이/삼','몇 살이에요','스물세 살이에요'],
  'explanation':'Learn the systems separately: native 하나, 둘, 셋 versus Sino-Korean 일, 이, 삼. This unit uses native forms with 살 for age. 셋 changes to 세 before the counter; the taught 23-year-old phrase is 스물세 살이에요, with a space before 살. The whole number does not become 스무세. Telephone digits normally use Sino-Korean numbers; zero and a complete telephone-number task are not yet taught. Use the fictional age rather than requesting real personal information.',
  'explanation_ar':'تعلم النظامين منفصلين: 하나 و둘 و셋 للأعداد الأصلية، مقابل 일 و이 و삼 للأعداد الصينية الكورية. تستخدم هذه الوحدة الأعداد الأصلية مع 살 للعمر. تصبح 셋 بصيغة 세 قبل العداد؛ وصيغة عمر 23 سنة هي 스물세 살이에요، بمسافة قبل 살. لا تصبح الصيغة الكاملة 스무세. تُقرأ أرقام الهاتف عادة بالنظام الصيني الكوري؛ لم يُدرّس الصفر أو رقم هاتف كامل هنا بعد. استخدم العمر الخيالي بدل طلب معلومات شخصية حقيقية.'},
 {'title':'Fictional contact details','title_ar':'معلومات التواصل الخيالية','title_target':'가상의 연락처',
  'can_do':'Ask for the fictional email address and identify a telephone-number correction.',
  'can_do_ar':'السؤال عن البريد الإلكتروني الخيالي وتمييز تصحيح متعلق برقم الهاتف.',
  'grammar_and_function':['제 + contact detail','이메일 주소가 뭐예요','전화번호가 아니에요'],
  'explanation':'제 is the humble possessive form for my. 주소 ends in a vowel, so attach 가 in 주소가; 번호 likewise takes 가 in 전화번호가 아니에요. 뭐예요 asks what the information is. Keep particles and polite endings attached. The email tile includes its polite ending and must not be split around punctuation. The address is fictional; this unit does not teach dictating an email aloud or reading a full telephone number.',
  'explanation_ar':'تُستخدم 제 بمعنى «لي» بصيغة متواضعة. تنتهي 주소 بمتحرك، فتتصل بها 가 في 주소가؛ وكذلك تأخذ 번호 الأداة 가 في 전화번호가 아니에요. تسأل 뭐예요 عن المعلومة. أبقِ الأدوات والنهايات المهذبة متصلة. تتضمن قطعة البريد الإلكتروني النهاية المهذبة ولا تُقسّم عند علامات الترقيم. العنوان خيالي؛ لا تُدرّس الوحدة إملاء البريد صوتيًا أو قراءة رقم هاتف كامل.'},
 {'title':'Unit 2 checkpoint','title_ar':'مراجعة الوحدة 2','title_target':'단원 복습 2',
  'can_do':'Use origin, age and contact functions with the fictional profile; introduce no new vocabulary.',
  'can_do_ar':'استخدام وظائف الأصل والعمر والتواصل وفق البطاقة الخيالية دون مفردات جديدة.',
  'grammar_and_function':['origin','number-system contrast','age','contact corrections'],
  'explanation':'Mix the taught origin, age and contact statements. Use the fictional profile of Sara from Iraq, age 23, with sara@example.com. Review greetings from unit 1 and the two number systems. This checkpoint adds no new vocabulary.',
  'explanation_ar':'راجع عبارات الأصل والعمر والتواصل المدرّسة. استخدم بطاقة سارا الخيالية من العراق بعمر 23 سنة وعنوان sara@example.com. استرجع تحيات الوحدة 1 ونظامي الأعداد. لا تضيف المراجعة مفردات جديدة.'}]

data={'status':'ORIGINAL AUTHORING DRAFT — not imported or published; reviews pending',
 'locale':'ko-KR','course_id':'korean-topik1','unit_id':'kor-t1-u02','language':'Korean',
 'profile':{'name':'사라','country':'이라크','age':23,'email':'sara@example.com','fictional':True},
 'vocabulary':v,'lessons':lessons,
 'pragmatics_en':'Polite 해요체; age and contact questions are appropriate to this fictional classroom profile only. Do not assume a new acquaintance wants to disclose these details. No 반말 is introduced.',
 'pragmatics_ar':'نستخدم أسلوب 해요체 المهذب. ترتبط أسئلة العمر والتواصل بالبطاقة الصفية الخيالية فقط؛ لا تفترض رغبة شخص تعرفت إليه حديثًا في الإفصاح عنها. لا نضيف أسلوب 반말.',
 'sources':[{'url':'https://www.korean.go.kr/front/mcfaq/mcfaqView.do?mcfaq_seq=9160&mn_id=217&pageIndex=6','use':'Counter-form rule consulted; age-23 application is an authored inference, not copied exercise text.'},
 {'url':'https://nuri.iksi.or.kr/front/page/siteguide/learning/roadmap/main.do?language=ko','use':'Official curriculum scope reference only; no textbook content/audio copied.'}],
 'release_blockers':['Independent Korean, Arabic, level and platform reviews pending.',
 'No recordings, by owner instruction; eight listening exercises are unavailable until reviewed audio is supplied.',
 'Proposed 10/8/6 entries require resolution of conflicting architecture vocabulary caps before publication.',
 'Korean ASR may return numeral forms; equivalent transcripts are not verified for speaking grading.',
 'Script, sound contrasts, contact-address orthography and authenticated web/Flutter rendering require review.',
 'This is a narrow original unit, not full TOPIK level coverage; units 3–12 remain unfinished.']}
(ROOT/'unit-02-authoring.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
