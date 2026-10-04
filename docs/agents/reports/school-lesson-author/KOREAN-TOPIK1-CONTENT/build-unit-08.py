# -*- coding: utf-8 -*-
"""Original Korean offline unit draft. No import, publication, or audio generation."""
import copy, hashlib, json
from pathlib import Path
ROOT = Path(__file__).parent

def build():
    author = json.loads((ROOT / 'unit-08-authoring.json').read_text())
    syllabus = json.loads((ROOT / 'syllabus.json').read_text())
    unit = copy.deepcopy(syllabus['units'][7])
    vocabulary = []
    for index, item in enumerate(author['vocabulary'], 162):
        vocabulary.append({**item, 'id': f'kor-t1-v{index:04}', 'word': item['target'],
            'translation': item['en'], 'translation_ar': item['ar'], 'audio_url': None,
            'example_sentence': item.get('example', item['target']),
            'example_translation': item.get('example_en', item['en']),
            'example_translation_ar': item.get('example_ar', item['ar']), 'review': 'NOT REVIEWED'})
    by_key = {item['key']: item for item in vocabulary}
    # Explicit authored choices: each answer is tied to a taught meaning or fictional profile.
    retrieval = [('역은 어디예요?', 'Where is the station?', 'أين المحطة؟'), ('공원에 가요.', 'I go to the park.', 'أذهب إلى الحديقة العامة.')]
    scenarios = [{'mc': [], 'listen': ['price', 'shirt_price'], 'cloze': [('shirt_price', 1, ['얼마예요?', '어디예요?', '뭐예요?']), ('shirt_price', 0, ['셔츠는', '바지는', '모자는'])], 'order': 'shirt_price', 'match': ['clothes', 'shirt', 'pants', 'shoes', 'hat', 'bag'], 'truth': ('red', 'red (colour name)', 'الأحمر كاسم لون', True), 'speak': 'shirt_price'}, {'mc': ['blue', 'shirt_price'], 'listen': ['big_bag', 'pretty_shirt'], 'cloze': [('big_bag', 1, ['커요.', '작아요.', '싸요.']), ('pretty_shirt', 1, ['싸고', '비싸고', '크고'])], 'order': 'pretty_shirt', 'match': ['big', 'small', 'cheap', 'expensive', 'pretty', 'small_pants'], 'truth': ('big', 'is small (polite)', 'صغير بصيغة مهذبة', False), 'speak': 'small_pants'}, {'mc': ['big_bag', 'pretty_shirt'], 'listen': ['price_100', 'price_200'], 'cloze': [('price_100', 0, ['백', '이백']), ('buy_shirt', 0, ['빨간색', '파란색'])], 'order': 'buy_shirt', 'match': ['won', 'hundred', 'two_hundred', 'price_100'], 'truth': ('price_200', 'It is 200 won.', 'ثمنه 200 وون.', True), 'speak': 'price_200'}, {'mc': ['cheap', 'expensive', 'small'], 'listen': ['buy_shirt', 'price_100'], 'cloze': [('pretty_shirt', 1, ['싸고', '비싸고', '크고']), ('big_bag', 1, ['커요.', '작아요.', '싸요.']), ('price_200', 0, ['이백', '백'])], 'order': 'price_200', 'match': ['red', 'blue', 'shirt', 'pants'], 'truth': ('red', 'blue (colour name)', 'الأزرق كاسم لون', False), 'speak': 'shirt_price'}]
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
            meta = {'lang':'ko-KR','ar':{'question':qar,'hint':'راجع المعنى المدرّس وبطاقة المتجر الخيالية المحددة.'},
                'vocab_ids':[v['id'] for v in items],'source':'daybook-original','review':'NOT REVIEWED',
                'retrieval':bool(items) and all(v['introduced_in']<li+1 for v in items)}
            if extra: meta.update(extra)
            if options and kind in ('multiple-choice','listening','fill-blank'):
                options = sorted(options,key=lambda value:hashlib.sha256((eid+'|'+value).encode()).hexdigest())
            exercises.append({'id':eid,'type':kind,'question':question,'correct_answer':answer,'options':options,
                'hint':'Recall the taught meaning and the stated fictional shop card.','audio_url':None,
                'order_number':len(exercises)+1,'metadata':meta})
        if li==0:
            for n,(target,en,ar) in enumerate(retrieval):
                add('multiple-choice','Choose the expression for: '+en,'اختر العبارة التي تعني: '+ar,target,
                    ['역은 어디예요?', '공원에 가요.', '왼쪽으로 가요.', '은행은 어디예요?'],[],
                    {'retrieval':True,'vocab_ids':[f'kor-t1-v{[146,147][n]:04}']})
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
            add('fill-blank','Complete the stated fictional shop card: '+' '.join(tokens)+' Meaning: '+v['en'],
                'أكمل العبارة المدرّسة وفق بطاقة المتجر الخيالية المحددة: '+' '.join(tokens)+' المعنى: '+v['ar'],answer,options,[v])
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
        'previous_unit_dependencies':['kor-t1-v0146', 'kor-t1-v0147'],
        'authoring_note':'Unit 8 only. Units 1–7 IDs are preserved in its separate draft. Fixed phrases count as vocabulary entries, not independent lemmas.'}
    (ROOT/'unit-08-content.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    assert [len(l['exercises']) for l in unit['lessons']]==[10,10,10,12]
    print(json.dumps({'unit':unit['id'],'lessons':4,'exercises':42,'vocabulary_entries':24,'published':False}))

if __name__=='__main__': build()
