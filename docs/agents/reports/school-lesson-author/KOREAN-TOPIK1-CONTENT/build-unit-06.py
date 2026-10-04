"""Original Korean offline unit draft. No import, publication, or audio generation."""
import copy, hashlib, json
from pathlib import Path
ROOT = Path(__file__).parent

def build():
    author = json.loads((ROOT / 'unit-06-authoring.json').read_text())
    syllabus = json.loads((ROOT / 'syllabus.json').read_text())
    unit = copy.deepcopy(syllabus['units'][5])
    vocabulary = []
    for index, item in enumerate(author['vocabulary'], 114):
        vocabulary.append({**item, 'id': f'kor-t1-v{index:04}', 'word': item['target'],
            'translation': item['en'], 'translation_ar': item['ar'], 'audio_url': None,
            'example_sentence': item.get('example', item['target']),
            'example_translation': item.get('example_en', item['en']),
            'example_translation_ar': item.get('example_ar', item['ar']), 'review': 'NOT REVIEWED'})
    by_key = {item['key']: item for item in vocabulary}
    # Explicit authored choices: each answer is tied to a taught meaning or fictional profile.
    retrieval = [('방에 책상이 있어요.','There is a desk in the room.','يوجد مكتب في الغرفة.'),('책상 위에 책이 있어요.','There is a book on the desk.','يوجد كتاب فوق المكتب.')]
    scenarios = [
      {'mc':[], 'listen':['coffee_please','bread_please'],
       'cloze':[('coffee_please',0,['커피를','커피에','커피에서']),('bread_please',1,['주세요.','먹어요.','마셔요.'])],
       'order':'coffee_please','match':['tea','coffee','bread','fruit','vegetables','juice'],'truth':('milk','milk','حليب',True),'speak':'bread_please'},
      {'mc':['coffee_please','bread_please'],'listen':['tea_like','juice_two'],
       'cloze':[('tea_like',1,['좋아해요.','먹어요.','마셔요.']),('coffee_one',1,['한','두'])],
       'order':'coffee_one','match':['like','bread_eat','juice_drink','one_cup','two_cups'],'truth':('juice_drink','I eat bread.','آكل الخبز.',False),'speak':'juice_two'},
      {'mc':['tea_like','juice_two'],'listen':['milk_notdrink','tea_two'],
       'cloze':[('tea_notlike',1,['안','한','두']),('bread_noteat',2,['먹어요.','마셔요.','주세요.'])],
       'order':'coffee_notdrink','match':['not','tea_notlike','milk_notdrink','bread_noteat'],'truth':('coffee_notdrink','I do not drink coffee.','لا أشرب القهوة.',True),'speak':'tea_two'},
      {'mc':['coffee_one','tea_like','bread_noteat'],'listen':['tea_notlike','tea_two'],
       'cloze':[('juice_two',1,['두','한']),('milk_notdrink',1,['안','한','두']),('coffee_please',0,['커피를','커피에','커피에서'])],
       'order':'tea_notlike','match':['tea','coffee','cake','milk'],'truth':('tea_two','One cup of tea, please.','كوب شاي واحد، من فضلك.',False),'speak':'coffee_notdrink'}]
    for li, lesson in enumerate(unit['lessons']):
        spec = author['lessons'][li]; scenario = scenarios[li]; exercises = []
        lesson.update(spec)
        lesson.update({'description':spec['explanation'],'description_ar':spec['explanation_ar'],
            'new_vocabulary_ids':[v['id'] for v in vocabulary if v['introduced_in']==li+1] if li<3 else [],
            'audio_status':'EMPTY BY OWNER REQUEST','review_status':'NOT REVIEWED',
            'exercise_content_status':'AUTHORED DRAFT', 'new_vocabulary_distribution_status':'PROPOSED — plan conflict pending'})
        known = [v for v in vocabulary if v['introduced_in']<=min(li+1,3)]
        def add(kind, question, qar, answer, options, items, extra=None):
            eid = lesson['id'] + f'-ex{len(exercises)+1:02}'
            meta = {'lang':'ko-KR','ar':{'question':qar,'hint':'راجع المعنى المدرّس واختيار القائمة والمقهى المحدد.'},
                'vocab_ids':[v['id'] for v in items],'source':'daybook-original','review':'NOT REVIEWED',
                'retrieval':bool(items) and all(v['introduced_in']<li+1 for v in items)}
            if extra: meta.update(extra)
            if options and kind in ('multiple-choice','listening','fill-blank'):
                options = sorted(options,key=lambda value:hashlib.sha256((eid+'|'+value).encode()).hexdigest())
            exercises.append({'id':eid,'type':kind,'question':question,'correct_answer':answer,'options':options,
                'hint':'Recall the taught meaning and the stated café/menu choice.','audio_url':None,
                'order_number':len(exercises)+1,'metadata':meta})
        if li==0:
            for n,(target,en,ar) in enumerate(retrieval):
                add('multiple-choice','Choose the expression for: '+en,'اختر العبارة التي تعني: '+ar,target,
                    ['방에 책상이 있어요.','책상 위에 책이 있어요.','방에서 공부해요.','책상 아래에 책이 있어요.'],[],
                    {'retrieval':True,'vocab_ids':[f'kor-t1-v{[98,107][n]:04}']})
            mc = []
        else: mc = scenario['mc']
        for key in mc:
            v = by_key[key]; options = [v['word']] + [w['word'] for w in known if w['word']!=v['word']][:3]
            add('multiple-choice','Choose the expression for: '+v['en'],'اختر العبارة التي تعني: '+v['ar'],v['word'],options,[v])
        for key in scenario['listen']:
            v=by_key[key]; options=[v['word']]+[w['word'] for w in known if w['word']!=v['word']][:3]
            add('listening','Listen and choose the exact expression.','استمع واختر العبارة المطابقة.',v['word'],options,[v],{'transcript':v['word'],'audio_pending':True})
        for key,position,options in scenario['cloze']:
            v=by_key[key]; tokens=list(v['tokens']);answer=tokens[position];tokens[position]='____'
            add('fill-blank','Complete the stated café/menu choice: '+' '.join(tokens)+' Meaning: '+v['en'],
                'أكمل العبارة المدرّسة وفق اختيار القائمة والمقهى: '+' '.join(tokens)+' المعنى: '+v['ar'],answer,options,[v])
        v=by_key[scenario['order']];tokens=v['tokens']
        add('word-order','Build the taught statement: '+v['en'],'رتب أجزاء العبارة المدرّسة: '+v['ar'],v['word'],list(reversed(tokens)),[v],{'word_order_tokens':tokens})
        matched=[by_key[key] for key in scenario['match']]
        add('match','Match each expression to its meaning.','اربط كل عبارة بمعناها.', 'all-pairs',
            [x for v in matched for x in (v['word'],v['en'])],matched,
            {'ar':{'question':'اربط كل عبارة بمعناها العربي.','hint':'استرجع معاني كلمات الدرس.',
                   'options':[x for v in matched for x in (v['word'],v['ar'])]}})
        key,en,ar,truth=scenario['truth'];v=by_key[key]
        add('true-false','Does '+v['word']+' mean '+en+'?','هل تعني «'+v['word']+'» «'+ar+'»؟',str(truth).lower(),['true','false'],[v])
        v=by_key[scenario['speak']]
        add('speaking','Say the taught expression for: '+v['en'],'قل العبارة المدرّسة التي تعني: '+v['ar'],v['word'],None,[v],{'transcript':v['word'],'audio_pending':True,'transcript_equivalence_review':'PENDING'})
        lesson['exercises']=exercises
    unit['vocabulary']=vocabulary
    unit['vocabulary_status']='AUTHORED DRAFT — review pending'
    unit['guidebook_status']='AUTHORED DRAFT — review pending'
    unit['guidebook']={'id':unit['id']+'-gb','review':'NOT REVIEWED',
        'grammar_notes':[{'title':l['title'],'title_ar':l['title_ar'],'rule':l['explanation'],'rule_ar':l['explanation_ar']} for l in author['lessons'][:3]],
        'key_phrases':[{'phrase':v['word'],'translation':v['en'],'audio_url':None} for v in vocabulary if 'tokens' in v],
        'key_phrases_ar':[{'phrase':v['word'],'translation':v['ar'],'audio_url':None} for v in vocabulary if 'tokens' in v],
        'script_reference':author['script_reference'], 'pragmatics':author['pragmatics_en'],'pragmatics_ar':author['pragmatics_ar']}
    result={'kind':'partial-authored-course-draft','status':author['status'],
        'course':{'id':'korean-topik1','language':'Korean','locale':'ko-KR','is_published':0},
        'units':[unit],'release_blockers':author['release_blockers'],'sources':author['sources'],
        'previous_unit_dependencies':['kor-t1-v0098','kor-t1-v0107'],
        'authoring_note':'Unit 6 only. Units 1–5 IDs are preserved in its separate draft. Fixed phrases count as vocabulary entries, not independent lemmas.'}
    (ROOT/'unit-06-content.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    assert [len(l['exercises']) for l in unit['lessons']]==[10,10,10,12]
    print(json.dumps({'unit':unit['id'],'lessons':4,'exercises':42,'vocabulary_entries':24,'published':False}))

if __name__=='__main__': build()
