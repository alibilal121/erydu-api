"""Original Korean offline unit draft. No import, publication, or audio generation."""
import copy, hashlib, json
from pathlib import Path
ROOT = Path(__file__).parent

def build():
    author = json.loads((ROOT / 'unit-05-authoring.json').read_text())
    syllabus = json.loads((ROOT / 'syllabus.json').read_text())
    unit = copy.deepcopy(syllabus['units'][4])
    vocabulary = []
    for index, item in enumerate(author['vocabulary'], 90):
        vocabulary.append({**item, 'id': f'kor-t1-v{index:04}', 'word': item['target'],
            'translation': item['en'], 'translation_ar': item['ar'], 'audio_url': None,
            'example_sentence': item.get('example', item['target']),
            'example_translation': item.get('example_en', item['en']),
            'example_translation_ar': item.get('example_ar', item['ar']), 'review': 'NOT REVIEWED'})
    by_key = {item['key']: item for item in vocabulary}
    # Explicit authored choices: each answer is tied to a taught meaning or fictional profile.
    retrieval = [('물을 마셔요.','I drink water.','أشرب الماء.'),('밥을 먹어요.','I eat rice.','آكل الأرز.')]
    scenarios = [
        {'mc':[], 'listen':['desk_room','study_room'],
         'cloze':[('desk_room',0,['방에','방에서','방을']),('study_room',0,['방에서','방에','방을'])],
         'order':'desk_room','match':['home','room','desk','chair','bed','kitchen'], 'truth':('window','window','نافذة',True),'speak':'study_room'},
        {'mc':['desk_room','study_room'], 'listen':['book_above','that_far'],
         'cloze':[('book_above',1,['위에','아래에','앞에']),('book_above',2,['책이','책을','책에'])],
         'order':'book_above','match':['above','below','front','behind','this','that_you'], 'truth':('that_far','this (before a noun near the speaker)','هذا قبل اسم لشيء قريب من المتكلم',False),'speak':'book_above'},
        {'mc':['front','that_you'], 'listen':['chair_front','bed_behind'],
         'cloze':[('window_this',0,['이','그','저']),('bed_you',0,['그','이','저'])],
         'order':'bed_behind','match':['book_below','chair_front','window_this','desk_far'], 'truth':('book_below','There is a book under the desk.','يوجد كتاب تحت المكتب.',True),'speak':'bed_you'},
        {'mc':['that_you','below','bed_you'], 'listen':['window_this','desk_far'],
         'cloze':[('study_room',0,['방에서','방에','방을']),('book_below',1,['아래에','위에','뒤에']),('desk_far',0,['저','이','그'])],
         'order':'chair_front','match':['above','below','front','behind'], 'truth':('behind','in front','أمام',False),'speak':'window_this'}]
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
            meta = {'lang':'ko-KR','ar':{'question':qar,'hint':'راجع المعنى المدرّس ومشهد البيت والإشارة المحدد.'},
                'vocab_ids':[v['id'] for v in items],'source':'daybook-original','review':'NOT REVIEWED',
                'retrieval':bool(items) and all(v['introduced_in']<li+1 for v in items)}
            if extra: meta.update(extra)
            if options and kind in ('multiple-choice','listening','fill-blank'):
                options = sorted(options,key=lambda value:hashlib.sha256((eid+'|'+value).encode()).hexdigest())
            exercises.append({'id':eid,'type':kind,'question':question,'correct_answer':answer,'options':options,
                'hint':'Recall the taught meaning and the stated home/pointing scene.','audio_url':None,
                'order_number':len(exercises)+1,'metadata':meta})
        if li==0:
            for n,(target,en,ar) in enumerate(retrieval):
                add('multiple-choice','Choose the expression for: '+en,'اختر العبارة التي تعني: '+ar,target,
                    ['물을 마셔요.','밥을 먹어요.','학교에서 공부해요.','오전 일곱 시 삼십 분에 일어나요.'],[],
                    {'retrieval':True,'vocab_ids':[f'kor-t1-v{[74,75][n]:04}']})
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
            add('fill-blank','Complete the stated home/pointing scene: '+' '.join(tokens)+' Meaning: '+v['en'],
                'أكمل العبارة المدرّسة وفق مشهد البيت والإشارة: '+' '.join(tokens)+' المعنى: '+v['ar'],answer,options,[v])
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
        'previous_unit_dependencies':['kor-t1-v0074','kor-t1-v0075'],
        'authoring_note':'Unit 5 only. Units 1–4 IDs are preserved in its separate draft. Fixed phrases count as vocabulary entries, not independent lemmas.'}
    (ROOT/'unit-05-content.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    assert [len(l['exercises']) for l in unit['lessons']]==[10,10,10,12]
    print(json.dumps({'unit':unit['id'],'lessons':4,'exercises':42,'vocabulary_entries':24,'published':False}))

if __name__=='__main__': build()
