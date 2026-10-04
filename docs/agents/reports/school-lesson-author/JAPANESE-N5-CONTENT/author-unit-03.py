"""Original family-unit content; offline draft only."""
import json
from pathlib import Path
ROOT=Path(__file__).parent
def v(key,target,en,ar,lesson,tokens=None):
    item={'key':key,'target':target,'en':en,'ar':ar,'introduced_in':lesson}
    if tokens:item['tokens']=tokens
    return item
vocabulary=[
 v('family','かぞく','family','عائلة',1),
 v('father','ちち','my father (when speaking to someone outside my family)','أبي عند الحديث مع شخص من خارج العائلة',1),
 v('mother','はは','my mother (when speaking to someone outside my family)','أمي عند الحديث مع شخص من خارج العائلة',1),
 v('older_brother','あに','my older brother','أخي الأكبر',1),
 v('older_sister','あね','my older sister','أختي الكبرى',1),
 v('younger_brother','おとうと','my younger brother','أخي الأصغر',1),
 v('younger_sister','いもうと','my younger sister','أختي الصغرى',1),
 v('grandfather','そふ','my grandfather','جدي',1),
 v('my_father','わたしのちちです。','This is my father.','هذا أبي.',1,['わたし','の','ちち','です。']),
 v('my_mother','わたしのははです。','This is my mother.','هذه أمي.',1,['わたし','の','はは','です。']),
 v('your_father','おとうさん','your father (respectful reference)','والدك بصيغة احترام',2),
 v('your_mother','おかあさん','your mother (respectful reference)','والدتك بصيغة احترام',2),
 v('grandmother','そぼ','my grandmother','جدتي',2),
 v('friend','ともだち','friend','صديق أو صديقة',2),
 v('cat','ねこ','cat','قط أو قطة',2),
 v('book','ほん','book','كتاب',2),
 v('friend_exists','ともだちがいます。','There is a friend.','يوجد صديق أو صديقة.',2,['ともだち','が','います。']),
 v('book_exists','ほんがあります。','There is a book.','يوجد كتاب.',2,['ほん','が','あります。']),
 v('parents','ちちとははです。','These are my father and mother.','هذان أبي وأمي.',3,['ちち','と','はは','です。']),
 v('have_older_brother','あにがいます。','I have an older brother.','لدي أخ أكبر.',3,['あに','が','います。']),
 v('have_younger_sister','いもうとがいます。','I have a younger sister.','لدي أخت صغرى.',3,['いもうと','が','います。']),
 v('have_younger_brother','おとうとがいます。','I have a younger brother.','لدي أخ أصغر.',3,['おとうと','が','います。']),
 v('my_family','わたしのかぞくです。','This is my family.','هذه عائلتي.',3,['わたし','の','かぞく','です。']),
 v('my_grandmother','わたしのそぼです。','This is my grandmother.','هذه جدتي.',3,['わたし','の','そぼ','です。'])]
lessons=[
 {'title':'My family members','title_ar':'أفراد عائلتي','title_target':'わたしのかぞく',
  'can_do':'Introduce your own relatives in the fictional family card using の and です.',
  'can_do_ar':'تقديم أقاربك وفق بطاقة العائلة الخيالية باستخدام の وです.',
  'grammar_and_function':['own-family terms','の possession','Aです'],
  'explanation':'When speaking about your own family to someone outside it, use ちち and はは for father and mother. あに and あね name older siblings; おとうと and いもうと name younger siblings. の links the speaker to a relative, as in わたしのちち. Use です for the identification. These labels do not tell you which names to use when addressing a relative directly.',
  'explanation_ar':'عند الحديث عن عائلتك مع شخص من خارجها، استخدم ちち للأب وはは للأم. تشير あに وあね إلى الأخ والأخت الأكبر، وتشير おとうと وいもうと إلى الأصغر. تربط の المتكلم بقريبه في わたしのちち. استخدم です للتعريف. لا تعني هذه المسميات أنها الصيغ المناسبة لمناداة القريب مباشرة.'},
 {'title':'Other families and existence','title_ar':'عائلات الآخرين والوجود','title_target':'ほかのかぞくとそんざい',
  'can_do':'Recognize respectful parent references and choose います for a person or animal, あります for a book.',
  'can_do_ar':'تمييز الإشارة المحترمة إلى الوالدين واختيار います للشخص أو الحيوان وあります للكتاب.',
  'grammar_and_function':['おとうさん/おかあさん','living がいます','nonliving があります'],
  'explanation':'おとうさん and おかあさん are respectful references to another person’s parents in this unit. Use います to state the existence of people or animals; use あります for a book or other nonliving thing. が marks the thing or person whose existence is stated. Compare ともだちがいます and ほんがあります. Polite existence statements differ from the identifying です statements in lesson 1.',
  'explanation_ar':'نستخدم おとうさん وおかあさん للإشارة باحترام إلى والدي شخص آخر في هذه الوحدة. تُستخدم います لوجود الأشخاص والحيوانات، وتُستخدم あります للكتاب أو الشيء غير الحي. تحدد が الشخص أو الشيء الذي يُذكر وجوده. قارن ともだちがいます وほんがあります. تختلف عبارات الوجود المهذبة عن عبارات التعريف بـです في الدرس 1.'},
 {'title':'Introduce a fictional family','title_ar':'تقديم عائلة خيالية','title_target':'かぞくをしょうかい',
  'can_do':'Introduce two parents with と and say you have a taught sibling using がいます.',
  'can_do_ar':'تقديم الوالدين باستخدام と وذكر وجود أخ أو أخت بالصيغة المدرّسة がいます.',
  'grammar_and_function':['NとN','sibling がいます','の possession'],
  'explanation':'と links the two nouns in the taught parent introduction. In あにがいます, the family context makes the meaning I have an older brother rather than identifying someone in a photograph. Keep の for the relationship to the speaker. Use the fictional card, not your personal family circumstances. This unit does not teach family-member counters or every respectful sibling term.',
  'explanation_ar':'تربط と الاسمين في تقديم الوالدين المدرّس. في あにがいます، يجعل سياق العائلة المعنى «لدي أخ أكبر»، بدل تعريف شخص في صورة. استخدم の لربط القريب بالمتكلم. تدرب وفق البطاقة الخيالية، لا وفق ظروف عائلتك الشخصية. لا تُدرّس هذه الوحدة عدادات أفراد العائلة أو جميع صيغ الاحترام للأشقاء.'},
 {'title':'Unit 3 checkpoint','title_ar':'مراجعة الوحدة 3','title_target':'まとめ 3',
  'can_do':'Distinguish family register, relationship, enumeration and existence without new vocabulary.',
  'can_do_ar':'التمييز بين صيغة الإشارة إلى الأقارب والقرابة والتعداد والوجود دون مفردات جديدة.',
  'grammar_and_function':['family register','の','と','います/あります'],
  'explanation':'Use the fictional family card to review own-family labels, respectful references to other parents, と and existence statements. Retrieval also reviews the two countries taught in unit 2. This checkpoint introduces no new vocabulary.',
  'explanation_ar':'راجع وفق البطاقة الخيالية مسميات أفراد عائلتك والإشارة المحترمة إلى والدي الآخرين وと وعبارات الوجود. استرجع أيضًا البلدين المدرّسين في الوحدة 2. لا تضيف هذه المراجعة مفردات جديدة.'}]
data={'status':'ORIGINAL AUTHORING DRAFT — not imported or published; reviews pending','locale':'ja-JP',
 'course_id':'japanese-n5','unit_id':'jpn-n5-u03','vocabulary':vocabulary,'lessons':lessons,
 'pragmatics_en':'Own-family versus other-family reference is contextual. Direct address and all honorific variants are outside the assessed scope. Family scenarios are fictional and do not ask learners to disclose real relatives.',
 'pragmatics_ar':'يعتمد التفريق بين الإشارة إلى عائلتك وعائلة غيرك على السياق. المناداة المباشرة وجميع صيغ الاحترام خارج الأسئلة المقيمة. المواقف العائلية خيالية ولا تطلب الإفصاح عن أقارب المتعلم الحقيقيين.',
 'sources':[{'url':'https://www.irodori.jpf.go.jp/assets/data/starter/pdf/X_L04.pdf','use':'Family-register and noun-linking scope reference only; common phrases and exercise situations originally authored.'}],
 'release_blockers':['Independent Japanese/Arabic/level/platform review pending.','No recordings, by owner instruction; listening exercises are unavailable.',
 'Proposed 10/8/6 new items require resolution of conflicting architecture vocabulary caps.',
 'Kanji/kana ASR equivalence and script-reference rendering are not verified.',
 'Full N5 coverage is not met; units 4–12 remain unfinished.'],
 'script_reference':{'hiragana':['ま','み','む','め','も','や','ゆ','よ','ら','り','る','れ','ろ','わ','を','ん'],
 'voiced_examples':['か→が','さ→ざ','た→だ','は→ば','は→ぱ'],
 'note':'Reading reference only; no handwriting/input assessment or sound-contrast recordings.',
 'note_ar':'مرجع للقراءة فقط؛ لا يوجد تقييم للكتابة اليدوية أو الإدخال أو تسجيلات لتمييز الأصوات.'}}
(ROOT/'unit-03-authoring.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
