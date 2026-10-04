"""Original Korean family-unit draft with explicit register contexts."""
import json
from pathlib import Path
ROOT=Path(__file__).parent
def v(key,target,en,ar,lesson,tokens=None):
    item={'key':key,'target':target,'en':en,'ar':ar,'introduced_in':lesson}
    if tokens:item['tokens']=tokens
    return item
vocabulary=[
 v('family','가족','family','عائلة',1),
 v('father','아버지','father','أب',1),
 v('mother','어머니','mother','أم',1),
 v('hyeong','형','older brother (male speaker)','أخ أكبر، عندما يكون المتكلم ذكرًا',1),
 v('oppa','오빠','older brother (female speaker)','أخ أكبر، عندما تكون المتكلمة أنثى',1),
 v('nuna','누나','older sister (male speaker)','أخت كبرى، عندما يكون المتكلم ذكرًا',1),
 v('eonni','언니','older sister (female speaker)','أخت كبرى، عندما تكون المتكلمة أنثى',1),
 v('younger_sibling','동생','younger sibling','أخ أو أخت أصغر',1),
 v('family_photo','가족 사진','family photograph','صورة عائلية',1),
 v('my_photo','제 가족 사진이에요.','This is my family photograph.','هذه صورتي العائلية.',1,['제','가족','사진이에요.']),
 v('parents','부모님','parents (respectful)','الوالدان بصيغة احترام',2),
 v('grandfather','할아버지','grandfather','جد',2),
 v('grandmother','할머니','grandmother','جدة',2),
 v('honorific_exist','계세요','is present (honorific polite, about a respected person)','موجود بصيغة احترام مهذبة عن شخص محترم',2),
 v('counter_myeong','명','person counter (ordinary)','عداد الأشخاص العادي',2),
 v('counter_bun','분','person counter (honorific)','عداد الأشخاص بصيغة احترام',2),
 v('family_four','우리 가족은 네 명이에요.','There are four people in my family.','عائلتي مكوّنة من أربعة أشخاص.',2,['우리','가족은','네','명이에요.']),
 v('have_sibling','동생이 있어요.','I have a younger sibling.','لدي أخ أو أخت أصغر.',2,['동생이','있어요.']),
 v('no_sibling','동생이 없어요.','I do not have a younger sibling.','ليس لدي أخ أو أخت أصغر.',3,['동생이','없어요.']),
 v('father_here','아버지가 계세요.','My father is here (respectful).','أبي موجود هنا بصيغة احترام.',3,['아버지가','계세요.']),
 v('grandmother_here','할머니가 계세요.','My grandmother is here (respectful).','جدتي موجودة هنا بصيغة احترام.',3,['할머니가','계세요.']),
 v('saras_family','사라의 가족이에요.','This is Sara’s family.','هذه عائلة سارا.',3,['사라의','가족이에요.']),
 v('have_hyeong','형이 있어요.','I have an older brother (male speaker).','لدي أخ أكبر، والمتكلم ذكر.',3,['형이','있어요.']),
 v('have_eonni','언니가 있어요.','I have an older sister (female speaker).','لدي أخت كبرى، والمتكلمة أنثى.',3,['언니가','있어요.'])]
lessons=[
 {'title':'Family labels and speaker context','title_ar':'مسميات العائلة وسياق المتكلم','title_target':'가족 호칭과 화자',
  'can_do':'Identify family members and choose an older-sibling term for an explicitly male or female fictional speaker.',
  'can_do_ar':'تمييز أفراد العائلة واختيار مسمى الأخ أو الأخت الأكبر وفق جنس المتكلم الخيالي المحدد.',
  'grammar_and_function':['family terms','형/오빠/누나/언니','제 + noun'],
  'explanation':'형 and 오빠 both refer to an older brother, but 형 is used by a male speaker and 오빠 by a female speaker. 누나 and 언니 refer to an older sister for male and female speakers respectively. 동생 can refer to a younger sibling of either gender. Every graded sibling question states the fictional speaker context. 제 marks my politely in the photo introduction. These forms have wider social uses, which this unit does not assess.',
  'explanation_ar':'يشير 형 و오빠 إلى الأخ الأكبر؛ يستخدم المتكلم الذكر 형، وتستخدم المتكلمة الأنثى 오빠. وتشير 누나 و언니 إلى الأخت الكبرى للمتكلم الذكر والأنثى على الترتيب. قد تشير 동생 إلى أخ أو أخت أصغر. يحدد كل سؤال مقيم عن الأشقاء سياق المتكلم الخيالي. تستخدم 제 بمعنى «لي» المهذب في تقديم الصورة. لهذه الكلمات استخدامات اجتماعية أوسع لا تُقيّمها هذه الوحدة.'},
 {'title':'Family size and polite existence','title_ar':'حجم العائلة والوجود المهذب','title_target':'가족 수와 존재',
  'can_do':'Use the taught four-person family count and distinguish a sibling-have statement from respectful presence.',
  'can_do_ar':'استخدام صيغة العائلة المكونة من أربعة أفراد، والتمييز بين وجود أخ أو أخت وحضور شخص بصيغة احترام.',
  'grammar_and_function':['native number + 명','honorific counter 분','동생이 있어요','계세요'],
  'explanation':'The taught family count uses the native counter form 네, not the standalone 넷, before 명. Keep a space between the number and counter. 분 is a respectful counter for people; it is not the ordinary family-count answer used here. 동생이 있어요 means I have a younger sibling in this family context. 계세요 is respectful presence about a person; do not use it to mean a person possesses an object. 우리 가족 commonly refers to the speaker’s family, so it is translated my family here.',
  'explanation_ar':'تستخدم صيغة تعداد العائلة المدرّسة 네 قبل 명، لا العدد المستقل 넷. ضع مسافة بين العدد والعداد. تُستخدم 분 لعد الأشخاص باحترام؛ وليست جواب تعداد العائلة العادي المقيم هنا. تعني 동생이 있어요 «لدي أخ أو أخت أصغر» في سياق العائلة. تدل 계세요 على حضور شخص باحترام؛ لا تستخدمها لمجرد امتلاك شخص لشيء. تشير 우리 가족 عادة إلى عائلة المتكلم، ولذلك تُترجم هنا «عائلتي».'},
 {'title':'Introduce a fictional family','title_ar':'تقديم عائلة خيالية','title_target':'가상의 가족 소개',
  'can_do':'State absence of a younger sibling, respectfully identify a parent’s presence and link Sara to her family with 의.',
  'can_do_ar':'ذكر عدم وجود أخ أو أخت أصغر، وحضور أحد الوالدين باحترام، وربط سارا بعائلتها باستخدام 의.',
  'grammar_and_function':['이/가 있어요/없어요','respected person + 계세요','N의 N'],
  'explanation':'없어요 gives the negative have/exist statement in the taught family context. Use 이 after the consonant-ending 동생 and 형; use 가 after the vowel-ending 언니 and 아버지. 의 attaches to Sara’s name in 사라의 가족. In the presence task, 아버지가 계세요 is a respectful statement that the father is here; it is not an ownership statement. Practice with the fictional card rather than disclosing real family circumstances.',
  'explanation_ar':'تعبّر 없어요 عن عدم الوجود في سياق العائلة المدرّس. استخدم 이 بعد 동생 و형 المنتهيين بساكن، و가 بعد 언니 و아버지 المنتهيين بمتحرك. تتصل 의 باسم سارا في 사라의 가족. في مهمة الحضور، تفيد 아버지가 계세요 وجود الأب هنا باحترام، لا امتلاك شيء. تدرب وفق البطاقة الخيالية بدل الإفصاح عن ظروف عائلتك الحقيقية.'},
 {'title':'Unit 3 checkpoint','title_ar':'مراجعة الوحدة 3','title_target':'단원 복습 3',
  'can_do':'Distinguish speaker-dependent kinship labels, family counts, presence and absence without new words.',
  'can_do_ar':'التمييز بين مسميات القرابة بحسب المتكلم وتعداد العائلة والحضور والغياب دون مفردات جديدة.',
  'grammar_and_function':['kinship context','counters','의','있어요/없어요/계세요'],
  'explanation':'Mix fictional family descriptions, sibling labels and polite presence statements. Review the two countries from unit 2. This checkpoint adds no new vocabulary; every question that distinguishes older-sibling forms identifies the fictional speaker.',
  'explanation_ar':'راجع أوصاف العائلة الخيالية ومسميات الأشقاء والحضور المهذب. استرجع البلدين من الوحدة 2. لا تضيف المراجعة مفردات جديدة؛ ويحدد كل سؤال يميز صيغ الأشقاء الأكبر هوية المتكلم الخيالي.'}]
data={'status':'ORIGINAL AUTHORING DRAFT — not imported or published; reviews pending','locale':'ko-KR',
 'course_id':'korean-topik1','unit_id':'kor-t1-u03','vocabulary':vocabulary,'lessons':lessons,
 'pragmatics_en':'Fictional male/female speaker contexts are linguistic role cards, not assumptions about the learner. Ordinary family-count and respectful-person counter uses are distinguished. Respectful presence is not ownership.',
 'pragmatics_ar':'سياقا المتكلم الذكر والأنثى بطاقتا دور لغويتان خياليتان، لا افتراضات عن المتعلم. نفرّق بين عد أفراد العائلة العادي وعداد الأشخاص المحترم. الحضور المحترم ليس امتلاكًا.',
 'sources':[{'url':'https://krdict.korean.go.kr/eng/dicSearch/SearchView?ParaWordNo=31971&nation=eng','use':'Official sibling-term speaker context consulted; no example sentences copied.'},
 {'url':'https://www.korean.go.kr/common/download.do?c_file_name=efae3e45-ded4-46ce-a8fe-6a7d0be0f978_1.pdf&file_path=reportData&o_file_name=%EC%9A%B0%EB%A6%AC%EB%A7%90%EC%9D%B4%EB%AA%A8%EC%A0%80%EB%AA%A8-%EB%B3%B8%EB%AC%B89-16%EC%9E%A5-%EC%98%81.pdf','use':'Official honorific existence table consulted, not copied into exercises.'}],
 'release_blockers':['Independent Korean/Arabic/level/platform review pending.','No recordings, by owner instruction; listening unavailable.',
 'Proposed 10/8/6 entries need resolution of conflicting architecture vocabulary caps.',
 'ASR number equivalents, batchim sound contrasts, guidebook/script rendering and authenticated clients not verified.',
 'Full TOPIK level scope not met; units 4–12 unfinished.'],
 'script_reference':{'batchim_examples':['동: ㄷ + ㅗ + ㅇ','생: ㅅ + ㅐ + ㅇ','형: ㅎ + ㅕ + ㅇ'],
 'note':'Block/letter reference only. Audio-based final-consonant contrasts, linking and pronunciation assessment remain unavailable.',
 'note_ar':'مرجع للحروف وتركيب المقاطع فقط. لا تتوفر تدريبات صوتية لتمييز السواكن النهائية والربط أو تقييم النطق.'}}
(ROOT/'unit-03-authoring.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
