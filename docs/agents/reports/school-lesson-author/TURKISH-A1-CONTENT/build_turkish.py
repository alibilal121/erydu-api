"""Original Turkish beginner content draft. No network, database, or fake audio URLs."""
import copy
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).parent
SYLLABUS = json.loads((ROOT / 'syllabus.json').read_text())
RULES = [
 [('Add a personal ending to a noun to say who you are: öğrenci becomes öğrenciyim.', 'أضف لاحقة الشخص إلى الاسم للتعريف بنفسك: öğrenci تصبح öğrenciyim.'), ('Write the yes/no question particle separately; its vowel follows vowel harmony.', 'تُكتب أداة السؤال بنعم أو لا منفصلة، ويتبع صوتها انسجام الحركات.'), ('Use sen with a familiar person and siz for respectful address or several people.', 'استخدم sen مع شخص مقرّب، وsiz للمخاطبة باحترام أو لمجموعة أشخاص.')],
 [('Nationality uses a harmony-sensitive -lı/-li/-lu/-lü ending.', 'تُصاغ نسبة الجنسية بلواحق -lı/-li/-lu/-lü وفق انسجام الحركات.'), ('The age expression uses yaş plus a location ending and the personal ending.', 'يستخدم التعبير عن العمر كلمة yaş ولاحقة المكان ثم لاحقة الشخص.'), ('Add the location ending to say where someone lives; separate endings on proper names with an apostrophe.', 'أضف لاحقة المكان لبيان مكان السكن، وافصل لاحقة اسم العلم بفاصلة عليا.')],
 [('Possessive endings connect a family member or object to its owner.', 'تربط لواحق الملكية فرد العائلة أو الشيء بصاحبه.'), ('Use var to express possession and yok to say something is absent.', 'استخدم var للتعبير عن وجود الشيء، وyok لنفي وجوده.'), ('Turkish nouns have no grammatical gender; descriptive adjectives do not change for gender.', 'لا تتغيّر الأسماء والصفات التركية بحسب جنس الموصوف.')],
 [('The present-continuous pattern uses a vowel plus yor and a personal ending.', 'تتكوّن صيغة المضارع المستمر من حركة ثم yor ولاحقة الشخص.'), ('Negation appears before the tense ending, as in çalışmıyorum.', 'تأتي علامة النفي قبل لاحقة الزمن، مثل çalışmıyorum.'), ('Use a location ending on the hour number to say at what time an activity happens.', 'أضف لاحقة المكان إلى رقم الساعة لبيان موعد النشاط.')],
 [('The location ending has da/de and ta/te forms according to the final sounds.', 'تأخذ لاحقة المكان صيغ da/de وta/te وفق أصوات نهاية الكلمة.'), ('Place expressions often use a possessive construction: masanın üstünde.', 'تستخدم عبارات الموقع تركيبًا إضافيًا، مثل masanın üstünde.'), ('Use var and yok to describe whether an object is in a place.', 'استخدم var وyok لبيان وجود شيء في مكان أو عدم وجوده.')],
 [('The accusative ending marks a specific direct object, not every indefinite order.', 'تُستخدم لاحقة المفعول به مع المفعول المحدّد، ولا تلزم لكل طلب غير محدّد.'), ('An infinitive ending plus istiyorum expresses wanting to do an action.', 'يعبّر المصدر مع istiyorum عن الرغبة في القيام بفعل.'), ('Use lütfen or the taught polite question when ordering; do not assume literal word-for-word English order.', 'استخدم lütfen أو صيغة السؤال المهذّب عند الطلب، ولا تنقل ترتيب الإنجليزية حرفيًا.')],
 [('The dative ending a/e indicates a destination; a buffer y can separate vowels.', 'تدل لاحقة a/e على الاتجاه نحو مكان، وقد تفصل y بين حركتين.'), ('The ablative ending dan/den/tan/ten indicates a starting point.', 'تدل لواحق dan/den/tan/ten على مكان الانطلاق.'), ('Use the polite or plural imperative when giving directions to a stranger.', 'استخدم صيغة الأمر المهذّبة أو صيغة الجمع عند إرشاد شخص لا تعرفه.')],
 [('An adjective normally precedes its noun; after the noun it can describe what the item is like.', 'تسبق الصفة الاسم غالبًا، ويمكن أن تأتي بعده في جملة تصف الشيء.'), ('Use kaç with a currency to ask a price, and daha to compare two items.', 'استخدم kaç مع اسم العملة للسؤال عن السعر، وdaha للمقارنة بين غرضين.'), ('A specific selected item can take an accusative ending when you buy or request it.', 'قد يأخذ الغرض المحدّد لاحقة المفعول به عند شرائه أو طلبه.')],
 [('The ability pattern uses a harmony-sensitive abil/ebil form before the personal ending.', 'تستخدم صيغة القدرة abil/ebil وفق انسجام الحركات قبل لاحقة الشخص.'), ('A negative ability expression changes the verb pattern; do not simply add a separate not word.', 'تغيّر صيغة عدم القدرة تركيب الفعل، ولا تُعبّر عنها بإضافة كلمة نفي منفصلة فقط.'), ('The suggestion ending alım/elim means let us; its vowel follows the verb.', 'تُستخدم اللاحقة alım/elim للاقتراح بصيغة لنفعل، وفق حركة الفعل.')],
 [('A body part normally carries a possessive ending when you explain a symptom.', 'يحمل اسم عضو الجسم غالبًا لاحقة الملكية عند وصف عرض مرضي.'), ('The necessity ending malı/meli plus a personal ending expresses should or must.', 'تعبّر اللاحقة malı/meli مع لاحقة الشخص عن ينبغي أو يجب.'), ('A consonant can soften before a vowel suffix: ayak becomes ayağım.', 'قد يلين الحرف الساكن قبل لاحقة تبدأ بحركة: ayak تصبح ayağım.')],
 [('The definite past ending has dı/di/du/dü and tı/ti/tu/tü variants.', 'تتنوّع لاحقة الماضي المحدّد بين dı/di/du/dü وtı/ti/tu/tü.'), ('Keep the personal ending on a past verb; a written proper-name suffix follows an apostrophe.', 'أبقِ لاحقة الشخص على فعل الماضي، وافصل لاحقة اسم العلم بفاصلة عليا.'), ('State the problem first, then use the taught polite request when asking hotel or station staff for help.', 'اذكر المشكلة أولًا ثم استخدم صيغة الطلب المهذّبة عند مخاطبة موظفي الفندق أو المحطّة.')]
]
TIPS = [
 ('Keep dotted i/İ and dotless ı distinct. Hoşça kal is said to a person staying; the departing person is often answered with güle güle.', 'ميّز بين i/İ المنقوطة وı غير المنقوطة. يُقال hoşça kal لمن يبقى، ويُجاب المغادر غالبًا بعبارة güle güle.'),
 ('Practise numbers aloud, but do not use real personal telephone numbers in drills.', 'تدرّب على الأعداد بصوت مسموع دون استخدام أرقام هواتف شخصية حقيقية في التمارين.'),
 ('Kardeş can mean a brother or sister; abla and ağabey specify an older sibling.', 'قد تعني kardeş أخًا أو أختًا، بينما تدل abla وağabey على الأخت الكبرى والأخ الأكبر.'),
 ('Separate a habitual routine from what is happening now through the time expression and context.', 'ميّز بين الروتين وما يحدث الآن بالاستعانة بعبارة الوقت والسياق.'),
 ('Use a possessor construction for on, under and beside, rather than translating an English preposition alone.', 'استخدم تركيب الإضافة للتعبير عن فوق وتحت وبجانب بدل ترجمة حرف الجر الإنجليزي وحده.'),
 ('Learn the request as a whole polite chunk before analysing each suffix.', 'تعلّم الطلب المهذّب بوصفه عبارة كاملة قبل تحليل لواحقه.'),
 ('Right and left directions are from the traveller’s position, not the speaker’s position.', 'تُحدّد جهتا اليمين واليسار من موقع الشخص الذي يتبع الإرشادات.'),
 ('Turkish does not change an adjective to agree with a feminine or plural noun.', 'لا تتغيّر الصفة التركية لموافقة اسم مؤنّث أو جمع.'),
 ('Use a shared suggestion for an invitation, and distinguish can swim from cannot swim.', 'استخدم صيغة الاقتراح للدعوة، وميّز بين القدرة على السباحة وعدم القدرة عليها.'),
 ('These are language tasks, not medical advice. Practise describing a symptom and asking for help.', 'هذه مهام لتعلّم اللغة وليست إرشادات طبية. تدرّب على وصف عرض وطلب المساعدة.'),
 ('Practise with fictional reservations and documents. Do not include real passport numbers.', 'تدرّب باستخدام حجوزات ووثائق افتراضية، ولا تُدرج أرقام جوازات سفر حقيقية.')
]

def norm(s):
    return re.sub(r'\s+', ' ', re.sub(r'[¿¡?!.,;:"“”«»()]', ' ', str(s).lower())).strip()

def unique(values):
    out=[]
    seen=set()
    for value in values:
        key=norm(value)
        if key not in seen: out.append(value); seen.add(key)
    return out

OUTCOMES = [
 [('Greet someone and distinguish a greeting from a goodbye.', 'تحية شخص والتمييز بين التحية والوداع.'),('Say your name and whether you are a student or teacher.', 'ذكر اسمك وبيان إن كنت طالبًا أو معلّمًا.'),('Use a respectful address and thank someone.', 'استخدام أسلوب مخاطبة مهذّب وشكر شخص.')],
 [('Say your nationality or country of origin.', 'ذكر جنسيتك أو بلدك الأصلي.'),('Ask and answer a question about age.', 'السؤال عن العمر والإجابة.'),('Say where you live and ask for contact information.', 'ذكر مكان السكن والسؤال عن معلومات التواصل.')],
 [('Introduce a family member using a possessive ending.', 'التعريف بأحد أفراد العائلة باستخدام لاحقة الملكية.'),('Say whether you have a sibling.', 'ذكر ما إذا كان لديك أخ أو أخت.'),('Introduce a friend and say where a relative lives.', 'التعريف بصديق وذكر مكان سكن قريب.')],
 [('Say what you or another person are doing.', 'ذكر ما تفعله أو ما يفعله شخص آخر.'),('Explain an activity time and negate a current activity.', 'تحديد وقت نشاط ونفي نشاط في المضارع.'),('Ask the time and state a simple weekly routine.', 'السؤال عن الساعة وذكر روتين أسبوعي بسيط.')],
 [('Say that you are at home and locate an object.', 'ذكر وجودك في المنزل وتحديد مكان شيء.'),('Describe what exists or does not exist in a room.', 'وصف ما يوجد في غرفة وما لا يوجد فيها.'),('Ask where an object is and describe a nearby position.', 'السؤال عن موقع شيء وبيان موقعه بالنسبة إلى شيء آخر.')],
 [('Request a drink at a café.', 'طلب مشروب في مقهى.'),('Express a preference and specify a drink without sugar.', 'التعبير عن تفضيل وطلب مشروب دون سكّر.'),('Request a quantity and ask for the bill.', 'طلب كمية والسؤال عن الفاتورة.')],
 [('Ask where a place is.', 'السؤال عن مكان.'),('Distinguish a destination from a starting point.', 'التمييز بين الوجهة ومكان الانطلاق.'),('Follow a left, right or straight-ahead instruction.', 'اتباع إرشاد يسارًا أو يمينًا أو إلى الأمام.')],
 [('Describe an item of clothing by colour.', 'وصف قطعة ملابس بلونها.'),('Ask a price and compare a cheaper item.', 'السؤال عن السعر والمقارنة بغرض أرخص.'),('Select or request to try on an item.', 'اختيار قطعة أو طلب تجربتها.')],
 [('Say whether you can do an activity.', 'ذكر ما إذا كنت تستطيع أداء نشاط.'),('Express a leisure activity you would like to do.', 'التعبير عن نشاط ترفيهي ترغب في ممارسته.'),('Invite someone to a shared activity.', 'دعوة شخص إلى نشاط مشترك.')],
 [('Name a body part and describe a symptom.', 'تسمية عضو من الجسم ووصف عرض.'),('State a simple need or necessity expression.', 'التعبير عن حاجة أو ضرورة بسيطة.'),('Ask someone politely for help.', 'طلب المساعدة بأدب.')],
 [('Report a completed journey with a past form.', 'وصف رحلة انتهت باستخدام الماضي.'),('State that you have a reservation and request a room.', 'ذكر وجود حجز وطلب غرفة.'),('Ask a departure time or explain a lost-document problem.', 'السؤال عن موعد الانطلاق أو شرح مشكلة فقدان وثيقة.')],
 [('Use a familiar expression to meet a new person.', 'استخدام عبارة سبق تعلّمها للتعارف.'),('Combine a destination, a request and a time.', 'الجمع بين وجهة وطلب ووقت.'),('Explain an everyday problem using earlier units.', 'شرح مشكلة يومية باستخدام ما سبق تعلّمه.')]
]

DIALOGUES = [
 [('A',14),('B',13),('A',15)],
 [('A',12),('B',13),('A',16),('B',14)],
 [('A',9),('B',14)],
 [('A',14),('B',15)],
 [('A',15),('B',11)],
 [('A',9),('B',('Şekersiz mi?','Without sugar?','دون سكّر؟',12)),('A',12)],
 [('A',9),('B',15),('B',14)],
 [('A',11),('B',('Yirmi lira.','Twenty lira.','عشرون ليرة.',11)),('A',15)],
 [('A',13),('B',14)],
 [('A',14),('B',('Yardım ediyorum.','I am helping.','أنا أساعد.',14))],
 [('A',('Rezervasyonunuz var mı?','Do you have a reservation? (formal)','هل لديك حجز؟ بصيغة رسمية',12)),('B',12),('B',13)],
 [('A',('prior',6,9)),('B',('prior',6,15)),('A',('prior',0,16))]
]

def load_banks():
    banks = []
    for line in (ROOT / 'turkish-banks.txt').read_text().splitlines():
        if line.startswith('## '): banks.append([])
        elif line and not line.startswith('#'):
            tr, en, ar = line.split('|')
            banks[-1].append({'word':tr,'translation':en,'translation_ar':ar})
    assert len(banks) == 11 and all(len(x) == 17 for x in banks)
    return banks

def build():
    banks = load_banks()
    additional_examples=json.loads((ROOT/'turkish-examples.json').read_text())
    units = copy.deepcopy(SYLLABUS['units'])
    all_vocab = []
    pending_examples = []
    for u, bank in enumerate(banks):
        for j, item in enumerate(bank):
            item.update(id=f'tur-a1-v{u*17+j+1:04}',order_number=j+1,source='daybook-original',
                tags=['turkish','a1',units[u]['id']],part_of_speech='phrase' if j>=9 else 'lexical-item',
                pronunciation=None,audio_url=None,audio_status='NOT GENERATED')
            if j<9:
                poses=[['interjection']*4+['pronoun']*3+['noun']*2,
                    ['numeral']*5+['noun']*4,['noun']*8+['adjective'],
                    ['adverb']*4+['noun']*2+['verb']*3,['noun']*9,['noun']*9,
                    ['noun']*6+['adjective']*3,['noun']*3+['adjective']*6,
                    ['noun']*3+['verb']*4+['noun']*2,
                    ['noun']*6+['adjective']*2+['noun'],['noun']*7+['adverb','noun']]
                item['part_of_speech']=poses[u][j]
            item['gender']=None
            example = next((p for p in bank[9:] if item['word'].casefold().strip('.?') in p['word'].casefold()),None)
            if j>=9: example=item
            if not example and item['word'] in additional_examples:
                tr,en,ar=additional_examples[item['word']]
                example={'word':tr,'translation':en,'translation_ar':ar}
            item.update(example_sentence=example['word'] if example else None,
                example_translation=example['translation'] if example else None,
                example_translation_ar=example['translation_ar'] if example else None)
            if not example: pending_examples.append(item['id'])
        all_vocab.extend(bank)
    # No new vocabulary in the last unit: use original IDs and deliberately mix domains.
    review = [banks[k][9+(k%8)] for k in range(11)] + [banks[k][k%9] for k in range(6)]
    pools = banks+[review]
    source_ids = set()
    for ui, unit in enumerate(units):
        pool = pools[ui]
        rules = RULES[ui] if ui<11 else [
            ('Choose register from the situation, then use a phrase already taught.', 'اختر أسلوب المخاطبة بحسب الموقف ثم استخدم عبارة سبق تعلّمها.'),
            ('Combine directions, a request and a time expression without introducing new vocabulary.', 'اجمع بين الإرشادات والطلب وعبارة الوقت دون إضافة مفردات جديدة.'),
            ('Use the known past and need expressions to explain an everyday problem.', 'استخدم صيغ الماضي والاحتياج التي تعلمتها لشرح مشكلة يومية.')]
        unit['can_do']=[{'id':unit['id']+f'-cd{k+1}','description':text[0],'description_ar':text[1]} for k,text in enumerate(OUTCOMES[ui])]
        unit['vocabulary']=pool if ui<11 else []
        unit['review_vocabulary_ids']=[x['id'] for x in pool] if ui==11 else []
        unit['vocabulary_status']='AUTHORED DRAFT — all examples present; language/level review pending'
        unit['description']=OUTCOMES[ui][0][0]
        unit['description_ar']=OUTCOMES[ui][0][1]
        unit['guidebook_status']='AUTHORED DRAFT — requires language/Arabic review'
        unit['review_signoffs']={gate:'NOT REVIEWED' for gate in ['G2','G3','G4','G5']}
        example_pool=pool[9:] if ui<11 else pool[:8]
        notes=[]
        for ri,(en,ar) in enumerate(rules):
            examples=example_pool[ri*2:ri*2+2]
            notes.append({'rule':en,'rule_ar':ar,'examples':[{'target':p['word'],'translation':p['translation'],'translation_ar':p['translation_ar'],'audio_url':None} for p in examples],
                'common_mistake':'Keep the Turkish ending and word order; do not substitute Arabic or English grammar.',
                'common_mistake_ar':'حافظ على اللاحقة والترتيب التركي، ولا تستبدلهما بتراكيب عربية أو إنجليزية.'})
        tips=TIPS[ui] if ui<11 else ('Retrieve expressions from more than one unit; check what the situation needs before answering.', 'استرجع عبارات من أكثر من وحدة، وحدّد ما يحتاجه الموقف قبل الإجابة.')
        unit['guidebook']={'id':unit['id']+'-gb','grammar_notes':notes,'grammar_notes_ar':notes,
            'key_phrases':[{'target':p['word'],'translation':p['translation'],'translation_ar':p['translation_ar'],'audio_url':None,'vocab_id':p['id']} for p in example_pool],
            'key_phrases_ar':[{'target':p['word'],'translation':p['translation_ar']} for p in example_pool],
            'tips':tips[0],'tips_ar':tips[1], 'contrast_box':tips[0],'contrast_box_ar':tips[1]}
        for li, lesson in enumerate(unit['lessons']):
            lesson['can_do']=OUTCOMES[ui][li][0] if li<3 else 'Complete the three unit outcomes without new material.'
            lesson['can_do_ar']=OUTCOMES[ui][li][1] if li<3 else 'إنجاز أهداف الوحدة الثلاثة دون مفردات جديدة.'
            known=pool[:[10,14,17,17][li]] if ui<11 else pool
            previous=(pools[ui-1][-4:] if ui else [])+(pool[:[0,10,14,17][li]] if ui<11 else pool)
            earlier=previous[-2:]
            retrieval=earlier if len(earlier)>=2 else known[:2]
            phrase_candidates=[p for p in known if len(p['word'].split())>=2]
            assert phrase_candidates
            phrase=phrase_candidates[-1]
            r=rules[min(li,2)]
            lesson['description']=r[0]+' '+tips[0]
            lesson['description_ar']=r[1]+' '+tips[1]
            lesson['explanation']=lesson['description']
            lesson['explanation_ar']=lesson['description_ar']
            if li==2:
                dialogue=[]
                for speaker,reference in DIALOGUES[ui]:
                    if isinstance(reference,int):
                        item=pool[reference]
                        text,en,ar,ids=item['word'],item['translation'],item['translation_ar'],[item['id']]
                    elif reference[0]=='prior':
                        item=banks[reference[1]][reference[2]]
                        text,en,ar,ids=item['word'],item['translation'],item['translation_ar'],[item['id']]
                    else:
                        text,en,ar,ref=reference;ids=[pool[ref]['id']]
                    dialogue.append({'speaker':speaker,'target':text,'translation':en,'translation_ar':ar,
                        'vocab_ids':ids,'audio_url':None,'kind':'original-guided-transfer','review':'NOT REVIEWED'})
                lesson['dialogue']=dialogue
            introduced=pool[[0,10,14,17][li]:[10,14,17,17][li]] if ui<11 else []
            lesson['new_vocabulary_ids']=[p['id'] for p in introduced]
            lesson['review_vocabulary_ids']=[p['id'] for p in retrieval] if previous else []
            lesson['exercise_content_status']='AUTHORED DRAFT'
            lesson['audio_status']='EMPTY BY OWNER REQUEST — audio task #199'
            ex=[]
            def add(typ, question, ar, answer, options, items, skill, **extra):
                n=len(ex)+1
                hint=lesson['title']+': '+r[0]+' Focus on '+skill.replace('-',' ')+'.'
                # A hint may explain a pattern, but must not reveal the literal answer.
                if len(norm(answer))>=4 and norm(answer) in norm(hint):
                    hint=lesson['title']+': use the meaning and situation from the taught example.'
                ar_hint=r[1]
                if len(norm(answer))>=4 and norm(answer) in norm(ar_hint):
                    ar_hint='راجع المعنى والموقف الوارد في درس «'+lesson['title_ar']+'».'
                e={'id':lesson['id']+f'-ex{n:02}','type':typ,'question':question,'options':options,
                    'correct_answer':answer,'hint':hint,'audio_url':None,'video_url':None,'image_url':None,
                    'difficulty':1 if li==0 else 2,'xp_reward':6,'order_number':n,
                    'metadata':{'lang':'tr-TR','vocab_ids':[p['id'] for p in items],
                        'skill':skill,'can_do':unit['id']+f'-cd{li+1}','source':'daybook-original','feedback':r[0],
                        'ar':{'question':ar,'hint':ar_hint,'feedback':r[1]},
                        'retrieval':bool(previous) and all(p in previous for p in items)}}
                e.update(extra);ex.append(e)
                if li==3 and ui<11:
                    indices=[pool.index(p) for p in items if p in pool]
                    group=1 if not indices or min(indices)<10 else 2 if min(indices)<14 else 3
                    e['metadata']['can_do']=unit['id']+f'-cd{group}'
                elif li==3:
                    e['metadata']['can_do']=unit['id']+f'-cd{min(3,1+(n-1)//4)}'
            def choices(p, candidates):
                out=unique([p['word']]+[x['word'] for x in candidates if x['word']!=p['word']])[:4]
                assert len(out)>=3
                return out[1:]+out[:1]
            for p in retrieval:
                add('multiple-choice',f'How do you say “{p["translation"]}” in Turkish?',f'كيف تقول «{p["translation_ar"]}» بالتركية؟',p['word'],choices(p,known),[p],'recognition')
            for p in [known[-1],known[-2]]:
                add('listening','Listen and choose the exact Turkish expression.','استمع ثم اختر العبارة التركية المطابقة.',p['word'],choices(p,known),[p],'listening',
                    audio_status='NOT GENERATED',transcript=p['word'])
            for blank_pos in [-1,0]:
                tokens=phrase['word'].split(); answer=tokens[blank_pos]; tokens[blank_pos]='____'
                opts=unique([answer]+[x['word'].split()[-1] for x in known])[:4]
                add('fill-blank','Complete: '+' '.join(tokens)+' Meaning: '+phrase['translation'],
                    'أكمل العبارة: '+' '.join(tokens)+' المعنى: '+phrase['translation_ar'],answer,opts,[phrase],'controlled-production')
            add('word-order','Use the taught neutral word order to say: '+phrase['translation'],'استخدم ترتيب الكلمات المحايد الذي تعلمته لتقول: '+phrase['translation_ar'],phrase['word'],phrase['word'].split()[::-1],[phrase],'sentence-construction')
            pair_items=[]
            used=set()
            for p in known:
                if norm(p['word'])==norm(p['translation']) or norm(p['word']) in used or norm(p['translation']) in used: continue
                pair_items.append(p); used.update([norm(p['word']),norm(p['translation'])])
                if len(pair_items)==3: break
            add('match','Match each Turkish item to its English meaning.','اربط كل عبارة تركية بمعناها العربي.', 'all-pairs',[label for p in pair_items for label in [p['word'],p['translation']]],pair_items,'vocabulary-matching')
            ex[-1]['metadata']['ar']['options']=[label for p in pair_items for label in [p['word'],p['translation_ar']]]
            p=known[-1]; truth=li%2==0
            meaning=p['translation'] if truth else known[0]['translation']
            arabic_meaning=p['translation_ar'] if truth else known[0]['translation_ar']
            add('true-false',f'Does “{p["word"]}” mean “{meaning}”?',f'هل تعني «{p["word"]}» «{arabic_meaning}»؟','true' if truth else 'false',['true','false'],[p],'meaning-check')
            add('speaking','Say in Turkish: '+phrase['translation'],'قل بالتركية: '+phrase['translation_ar'],phrase['word'],None,[phrase],'speaking',audio_status='NOT GENERATED',transcript=phrase['word'])
            if li==3:
                for p in [known[-3],known[-4]]:
                    add('multiple-choice','Choose the Turkish expression for: '+p['translation'],'اختر العبارة التركية التي تعني: '+p['translation_ar'],p['word'],choices(p,known),[p],'checkpoint-recognition')
            for item in ex:
                if item['type'] in ['multiple-choice','listening','fill-blank']:
                    item['options']=sorted(item['options'],key=lambda option:hashlib.sha256((item['id']+'|'+option).encode('utf-8')).hexdigest())
            lesson['exercises']=ex
            for e in ex:
                assert e['id'] not in source_ids
                source_ids.add(e['id'])
    result={'kind':'authored-content-draft','status':'AUTHORED DRAFT — fluent review and count reconciliation pending; audio empty by owner request',
        'course':{'id':'turkish-journey','name':'Turkish A1 — Beginner','name_ar':'التركية A1 — مبتدئ','name_target':'Türkçe A1 — Başlangıç',
            'language':'Turkish','level':'A1','locale':'tr-TR','is_published':0,
            'description':'An original beginner draft for greetings, everyday needs and basic travel in standard Turkish.',
            'description_ar':'مسوّدة أصلية للمبتدئين تتناول التحيات والاحتياجات اليومية والسفر الأساسي باللغة التركية.'},
        'source_plan':'docs/agents/languages/lang/TR.md','original_content':True,'units':units,
        'release_blockers':{'audio':'96 listening tasks and 48 speaking tasks have no recordings; all vocabulary and guidebook audio missing',
            'native_review':'G2/G3/G4/G5 not reviewed','missing_vocabulary_examples':pending_examples,
            'vocabulary_counts':'187 core items obey the 10+4+3 lesson caps; they do not meet the conflicting 290–360 core target',
            'platform':'Arabic match-option localization implemented on web; Flutter and fill-blank ambiguity review remain unverified'},
        'standards_note':'Uses approved theme/grammar order. Official YEE publication page verified; exact A1 grammar alignment not independently certified.',
        'sources':['https://yee.org.tr/tr/yayinlar/yedi-iklim-turkce-a1-ders-kitabi']}
    destination=ROOT/'turkish-a1-content.json'
    destination.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    summary={'units':len(units),'lessons':sum(len(u['lessons']) for u in units),'exercises':len(source_ids),
        'vocabulary':len(all_vocab),'guidebooks':len(units),'missing_examples':len(pending_examples),'is_published':0}
    (ROOT/'summary.json').write_text(json.dumps(summary,indent=2)+'\n')
    print(json.dumps(summary))

if __name__=='__main__': build()
