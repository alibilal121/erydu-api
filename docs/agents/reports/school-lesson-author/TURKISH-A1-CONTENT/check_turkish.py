"""Check content integrity without masking missing audio or asserting native accuracy."""
import json
from pathlib import Path
from build_turkish import norm

d=json.loads((Path(__file__).parent/'turkish-a1-content.json').read_text())
units=d['units']
assert d['course']['is_published']==0
assert len(units)==12
vocab={v['id']:v for u in units for v in u['vocabulary']}
assert len(vocab)==187
assert len({norm(v['word']) for v in vocab.values()})==187
for v in vocab.values():
    for field in ['word','translation','translation_ar','example_sentence','example_translation','example_translation_ar']:
        assert v[field],(v['id'],field)
all_ids=set()
new_ids=[]
retrieval_count=0
listening=0
speaking=0
for ui,u in enumerate(units):
    for field in ['title','title_ar','title_target','description','description_ar']:
        assert u[field],(u['id'],field)
    assert len(u['lessons'])==4 and len(u['guidebook']['grammar_notes'])==3
    assert len(u['guidebook']['key_phrases'])==8
    assert len(u['can_do'])==3
    assessed=set()
    for li,l in enumerate(u['lessons']):
        assert len(l['exercises'])==[10,10,10,12][li]
        for field in ['title','title_ar','title_target','description','description_ar','can_do','can_do_ar']:
            assert l[field],(l['id'],field)
        assert len(l['new_vocabulary_ids'])<=[10,4,3,0][li]
        new_ids.extend(l['new_vocabulary_ids'])
        retrieved=0
        for e in l['exercises']:
            assert e['id'] not in all_ids
            all_ids.add(e['id'])
            m=e['metadata']
            assert m['lang']=='tr-TR' and m['vocab_ids']
            assert set(m['vocab_ids'])<=set(vocab)
            for field in ['question','hint','feedback']: assert m['ar'][field]
            assert m['feedback']
            if e['type']!='speaking' and len(norm(e['correct_answer']))>=4:
                assert norm(e['correct_answer']) not in norm(e['hint'])
                assert norm(e['correct_answer']) not in norm(m['ar']['hint'])
            if m['retrieval']: retrieved+=1
            if e['type']=='listening':
                listening+=1
                assert e['transcript']==e['correct_answer'] and e['audio_url'] is None
            if e['type']=='speaking':
                speaking+=1
                assert e['transcript']==e['correct_answer']
            if e['type'] in ['multiple-choice','listening','fill-blank']:
                assert e['correct_answer'] in e['options']
                assert len(set(map(norm,e['options'])))==len(e['options'])
            if li==3: assessed.add(m['can_do'])
        if ui or li: assert retrieved>=2,(u['id'],l['id'],retrieved)
        retrieval_count+=retrieved
        if li==2:
            assert len(l['dialogue'])>=2
            for line in l['dialogue']:
                assert set(line['vocab_ids'])<=set(vocab)
                for field in ['target','translation','translation_ar']: assert line[field]
    assert {c['id'] for c in u['can_do']}<=assessed
assert len(new_ids)==187 and len(set(new_ids))==187
assert len(all_ids)==504 and listening==96 and speaking==48
print(json.dumps({'content_integrity':'passed','units':12,'lessons':48,'exercises':504,'vocabulary':187,
    'guidebooks':12,'retrieval_exercises':retrieval_count,'listening_without_audio':96,'speaking_without_audio':48,
    'native_review':'not_verified','release_ready':False}))
