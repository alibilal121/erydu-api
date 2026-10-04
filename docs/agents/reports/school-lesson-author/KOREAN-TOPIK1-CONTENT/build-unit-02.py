"""Original Korean offline unit draft. No import, publication, or audio generation."""
import copy, hashlib, json
from pathlib import Path
ROOT = Path(__file__).parent

def build():
    author = json.loads((ROOT / 'unit-02-authoring.json').read_text())
    syllabus = json.loads((ROOT / 'syllabus.json').read_text())
    unit = copy.deepcopy(syllabus['units'][1])
    vocabulary = []
    for index, item in enumerate(author['vocabulary'], 18):
        vocabulary.append({**item, 'id': f'kor-t1-v{index:04}', 'word': item['target'],
            'translation': item['en'], 'translation_ar': item['ar'], 'audio_url': None,
            'example_sentence': item.get('example', item['target']),
            'example_translation': item.get('example_en', item['en']),
            'example_translation_ar': item.get('example_ar', item['ar']), 'review': 'NOT REVIEWED'})
    by_key = {item['key']: item for item in vocabulary}
    # Explicit authored choices: each answer is tied to a taught meaning or fictional profile.
    retrieval = [('안녕하세요','Hello (polite).','مرحبًا بصيغة مهذبة.'),
                 ('감사합니다','Thank you (formal polite).','شكرًا بصيغة رسمية مهذبة.')]
    scenarios = [
        {'mc':[], 'listen':['origin','i_am_iraqi'],
         'cloze':[('origin',1,['이라크에서','한국','사라']),('not_korean',2,['사람이','사람가','사람은'])],
         'order':'origin','match':['country','korea','iraq','iraqi'], 'truth':('iraqi','Iraqi person','شخص عراقي',True),'speak':'origin'},
        {'mc':['origin','i_am_iraqi'], 'listen':['native_three','sino_three'],
         'cloze':[('age_reply',0,['스물세','스물셋','스무세']),('ask_age',0,['몇','한국','이라크'])],
         'order':'ask_age','match':['native_one','native_two','sino_one','sino_two'], 'truth':('native_three','3 (Sino-Korean)','3 بنظام الأعداد الصينية الكورية',False),'speak':'age_reply'},
        {'mc':['origin','ask_age'], 'listen':['email_address','phone_number'],
         'cloze':[('ask_email',1,['주소가','주소이','주소를']),('not_my_phone',1,['전화번호가','전화번호이','전화번호를'])],
         'order':'ask_email','match':['email','email_address','phone_number','not_my_phone'], 'truth':('phone_number','telephone number','رقم هاتف',True),'speak':'ask_email'},
        {'mc':['iraq','age_reply','email_address'], 'listen':['not_korean','age_reply'],
         'cloze':[('origin',1,['이라크에서','한국','사라']),('age_reply',0,['스물세','스물셋','스무세']),('my_email',3,['sara@example.com이에요.','전화번호예요.','나라예요.'])],
         'order':'my_email','match':['iraqi','age_reply','email_address','phone_number'], 'truth':('iraqi','Korean person','شخص كوري',False),'speak':'i_am_iraqi'}]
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
            meta = {'lang':'ko-KR','ar':{'question':qar,'hint':'راجع العبارة المدرّسة وبطاقة سارا الخيالية.'},
                'vocab_ids':[v['id'] for v in items],'source':'daybook-original','review':'NOT REVIEWED',
                'retrieval':bool(items) and all(v['introduced_in']<li+1 for v in items)}
            if extra: meta.update(extra)
            if options and kind in ('multiple-choice','listening','fill-blank'):
                options = sorted(options,key=lambda value:hashlib.sha256((eid+'|'+value).encode()).hexdigest())
            exercises.append({'id':eid,'type':kind,'question':question,'correct_answer':answer,'options':options,
                'hint':'Recall the taught expression and the fictional profile.','audio_url':None,
                'order_number':len(exercises)+1,'metadata':meta})
        if li==0:
            for n,(target,en,ar) in enumerate(retrieval):
                add('multiple-choice','Choose the expression for: '+en,'اختر العبارة التي تعني: '+ar,target,
                    ['안녕하세요','감사합니다','죄송합니다','아니요'],[],
                    {'retrieval':True,'vocab_ids':[f'kor-t1-u01-v{[1,2][n]:02}']})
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
            add('fill-blank','Complete Sara’s taught profile: '+' '.join(tokens)+' Meaning: '+v['en'],
                'أكمل العبارة المدرّسة وفق بطاقة سارا: '+' '.join(tokens)+' المعنى: '+v['ar'],answer,options,[v])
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
    unit['guidebook']={'id':unit['id']+'-gb','review':'NOT REVIEWED',
        'grammar_notes':[{'title':l['title'],'title_ar':l['title_ar'],'rule':l['explanation'],'rule_ar':l['explanation_ar']} for l in author['lessons'][:3]],
        'key_phrases':[{'phrase':v['word'],'translation':v['en'],'audio_url':None} for v in vocabulary if 'tokens' in v],
        'key_phrases_ar':[{'phrase':v['word'],'translation':v['ar'],'audio_url':None} for v in vocabulary if 'tokens' in v],
        'pragmatics':author['pragmatics_en'],'pragmatics_ar':author['pragmatics_ar']}
    result={'kind':'partial-authored-course-draft','status':author['status'],
        'course':{'id':'korean-topik1','language':'Korean','locale':'ko-KR','is_published':0},
        'units':[unit],'release_blockers':author['release_blockers'],'sources':author['sources'],
        'previous_unit_dependencies':['kor-t1-u01-v01','kor-t1-u01-v02'],
        'authoring_note':'Unit 2 only. Unit 1 IDs are preserved in its separate draft. Fixed phrases count as vocabulary entries, not independent lemmas.'}
    (ROOT/'unit-02-content.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    assert [len(l['exercises']) for l in unit['lessons']]==[10,10,10,12]
    print(json.dumps({'unit':unit['id'],'lessons':4,'exercises':42,'vocabulary_entries':24,'published':False}))

if __name__=='__main__': build()
