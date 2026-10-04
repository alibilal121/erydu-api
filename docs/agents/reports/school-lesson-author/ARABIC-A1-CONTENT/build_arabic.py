"""Original Arabic beginner content draft. No network, database, or fake audio URLs."""
import copy
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).parent
SYLLABUS = json.loads((ROOT / 'syllabus.json').read_text())
AUTHORING = json.loads((ROOT/'arabic-authoring.json').read_text())
RULES = AUTHORING['rules']
TIPS = AUTHORING['tips']
def norm(s):
    return re.sub(r'\s+', ' ', re.sub(r'[¿¡?!.,;:"“”«»()]', ' ', str(s).lower())).strip()

def unique(values):
    out=[]
    seen=set()
    for value in values:
        key=norm(value)
        if key not in seen: out.append(value); seen.add(key)
    return out

OUTCOMES = AUTHORING['outcomes']
DIALOGUES = AUTHORING['dialogues']

def load_banks():
    banks = []
    for line in (ROOT / 'arabic-banks.txt').read_text().splitlines():
        if line.startswith('## '): banks.append([])
        elif line and not line.startswith('#'):
            tr, en, ar = line.split('|')
            banks[-1].append({'word':tr,'translation':en,'translation_ar':ar})
    assert len(banks) == 11 and all(len(x) == 17 for x in banks)
    return banks

def build():
    banks = load_banks()
    additional_examples=json.loads((ROOT/'arabic-examples.json').read_text())
    units = copy.deepcopy(SYLLABUS['units'])
    all_vocab = []
    pending_examples = []
    for u, bank in enumerate(banks):
        for j, item in enumerate(bank):
            item.update(id=f'ara-a1-v{u*17+j+1:04}',order_number=j+1,source='daybook-original',
                tags=['arabic','a1',units[u]['id']],part_of_speech='phrase' if j>=9 else 'lexical-item',
                pronunciation=None,audio_url=None,audio_status='NOT GENERATED')
            if j<9:
                poses=[['interjection']*4+['pronoun']*5,['numeral']*5+['noun']*4,['noun']*9,['adverb']*2+['noun']*4+['verb']*3,['noun']*9,['noun']*9,['noun']*6+['adverb']*3,['noun']*3+['adjective']*5+['noun'],['noun']*9,['noun']*6+['adjective']*2+['noun'],['noun']*7+['adverb','noun']]
                item['part_of_speech']=poses[u][j]
            plain=re.sub(r'[\u064B-\u065F\u0670]', '',item['word']).split()[0]
            item['gender']=('feminine' if plain.endswith(('ة','ى')) or plain in ['أم','أخت','ذراع','قدم','كأس'] else 'masculine') if item['part_of_speech']=='noun' else None
            bare=lambda value:re.sub(r'[\u064B-\u065F\u0670]', '', value)
            example = next((p for p in bank[9:] if bare(item['word']).strip('.?') in bare(p['word'])),None)
            if j>=9: example=item
            elif item['word'] in additional_examples:
                tr,en,ar=additional_examples[item['word']]
                example={'word':tr,'translation':en,'translation_ar':ar}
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
            ('Use the taught travel, time and request expressions to explain an everyday situation.', 'استخدم صيغ الماضي والاحتياج التي تعلمتها لشرح مشكلة يومية.')]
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
            example_indices = [[[2,3],[1,3],[4,5]],[[0,1],[2,3],[4]],[[0,1],[3],[2]],[[0,1,2,3],[7],[4,5,6]],[[1,4],[3,5,7],[1,2,4]],[[0,7],[1],[4,7]],[[0,1,7],[3,4,5],[5]],[[0,7],[5,6],[1,2,3]],[[0,1],[2],[3,4,6,7]],[[0,1],[2],[3,4,5]],[[0,1],[4,5],[7]]]
            examples=[example_pool[i] for i in example_indices[ui][ri]] if ui<11 else example_pool[ri*2:ri*2+2]
            notes.append({'rule':en,'rule_ar':ar,'examples':[{'target':p['word'],'translation':p['translation'],'translation_ar':p['translation_ar'],'audio_url':None} for p in examples],
                'common_mistake':'Preserve the taught Arabic gender, vowels, case endings and person markers.',
                'common_mistake_ar':'حافظ على الجنس والحركات والنهايات الإعرابية وعلامات الشخص في العبارة المدرّسة.'})
        tips=TIPS[ui] if ui<11 else ('Retrieve expressions from more than one unit; check what the situation needs before answering.', 'استرجع عبارات من أكثر من وحدة، وحدّد ما يحتاجه الموقف قبل الإجابة.')
        unit['guidebook']={'id':unit['id']+'-gb','grammar_notes':notes,'grammar_notes_ar':notes,
            'key_phrases':[{'target':p['word'],'translation':p['translation'],'translation_ar':p['translation_ar'],'audio_url':None,'vocab_id':p['id']} for p in example_pool],
            'key_phrases_ar':[{'target':p['word'],'translation':p['translation_ar']} for p in example_pool],
            'tips':tips[0],'tips_ar':tips[1], 'contrast_box':tips[0],'contrast_box_ar':tips[1]}
        if ui in [0,1]:
            letters='ا ب ت ث ج ح خ د ذ ر'.split() if ui==0 else 'ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي'.split()
            lines=[]
            for letter in letters:
                forms=[letter,letter, 'ـ'+letter,'ـ'+letter] if letter in 'ادذرزو' else [letter,letter+'ـ','ـ'+letter+'ـ','ـ'+letter]
                lines.append(' | '.join(forms))
            chart='\n'.join(lines)
            unit['guidebook']['tips']+='\n\nLetter forms: isolated | initial | medial | final\n'+chart+'\nThe letters ا د ذ ر ز و do not connect to the following letter. Short vowels: بَ ba; بُ bu; بِ bi. Sukun: بْ. Shadda: بّ. Tanween: بٌ / بٍ / بًا. This is a reading reference; handwriting assessment and audio are pending.'
            unit['guidebook']['tips_ar']+='\n\nأشكال الحروف: منفصل | أول الكلمة | وسط الكلمة | آخر الكلمة\n'+chart+'\nلا تتصل ا د ذ ر ز و بالحرف التالي. الحركات القصيرة: بَ، بُ، بِ. السكون: بْ. الشدة: بّ. التنوين: بٌ، بٍ، بًا. هذا مرجع قراءة؛ ما زال تقييم الكتابة والصوت منتظرين.'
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
                    'metadata':{'lang':'ar','vocab_ids':[p['id'] for p in items],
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
                add('multiple-choice',f'How do you say “{p["translation"]}” in Arabic?',f'كيف تقول «{p["translation_ar"]}» بالعربية؟',p['word'],choices(p,known),[p],'recognition')
            for p in [known[-1],known[-2]]:
                add('listening','Listen and choose the exact Arabic expression.','استمع ثم اختر العبارة العربية المطابقة.',p['word'],choices(p,known),[p],'listening',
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
            add('match','Match each Arabic item to its English meaning.','اربط كل عبارة عربية بمعناها العربي.', 'all-pairs',[label for p in pair_items for label in [p['word'],p['translation']]],pair_items,'vocabulary-matching')
            ex[-1]['metadata']['ar']['options']=[label for p in pair_items for label in [p['word'],p['translation_ar']]]
            p=known[-1]; truth=li%2==0
            meaning=p['translation'] if truth else known[0]['translation']
            arabic_meaning=p['translation_ar'] if truth else known[0]['translation_ar']
            add('true-false',f'Does “{p["word"]}” mean “{meaning}”?',f'هل تعني «{p["word"]}» «{arabic_meaning}»؟','true' if truth else 'false',['true','false'],[p],'meaning-check')
            add('speaking','Say in Arabic: '+phrase['translation'],'قل بالعربية: '+phrase['translation_ar'],phrase['word'],None,[phrase],'speaking',audio_status='NOT GENERATED',transcript=phrase['word'])
            if li==3:
                for p in [known[-3],known[-4]]:
                    add('multiple-choice','Choose the Arabic expression for: '+p['translation'],'اختر العبارة العربية التي تعني: '+p['translation_ar'],p['word'],choices(p,known),[p],'checkpoint-recognition')
            for item in ex:
                if item['type'] in ['multiple-choice','listening','fill-blank']:
                    item['options']=sorted(item['options'],key=lambda option:hashlib.sha256((item['id']+'|'+option).encode('utf-8')).hexdigest())
            lesson['exercises']=ex
            for e in ex:
                assert e['id'] not in source_ids
                source_ids.add(e['id'])
    result={'kind':'authored-content-draft','status':'AUTHORED DRAFT — fluent review and count reconciliation pending; audio empty by owner request',
        'course':{'id':'arabic-foundations','name':'Arabic A1 — Beginner','name_ar':'العربية A1 — مبتدئ','name_target':'العربية A1 — مبتدئ',
            'language':'Arabic','level':'A1','locale':'ar','is_published':0,
            'description':'An original beginner draft for greetings, everyday needs and basic travel in standard Arabic.',
            'description_ar':'مسوّدة أصلية للمبتدئين تتناول التحيات والاحتياجات اليومية والسفر الأساسي باللغة العربية.'},
        'source_plan':'docs/agents/languages/lang/AR.md','original_content':True,'units':units,
        'release_blockers':{'audio':'96 listening tasks and 48 speaking tasks have no recordings; all vocabulary and guidebook audio missing',
            'native_review':'G2/G3/G4/G5 not reviewed',
            'scope':'Selected number/calendar expressions are authored; comprehensive syllabus coverage is not verified','missing_vocabulary_examples':pending_examples,
            'vocabulary_counts':'187 entries obey the 10+4+3 lesson caps; the full Arabic vocabulary scope still needs reconciliation',
            'platform':'Arabic match-option localization implemented on web; Flutter and fill-blank ambiguity review remain unverified'},
        'standards_note':'Uses the approved Arabic syllabus. Independent Arabic and CEFR review remains pending.',
        'sources':[]}
    destination=ROOT/'arabic-a1-content.json'
    destination.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    summary={'units':len(units),'lessons':sum(len(u['lessons']) for u in units),'exercises':len(source_ids),
        'vocabulary':len(all_vocab),'guidebooks':len(units),'missing_examples':len(pending_examples),'is_published':0}
    (ROOT/'summary.json').write_text(json.dumps(summary,indent=2)+'\n')
    print(json.dumps(summary))

if __name__=='__main__': build()
