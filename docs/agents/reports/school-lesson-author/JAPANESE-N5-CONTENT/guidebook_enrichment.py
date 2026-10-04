# -*- coding: utf-8 -*-
"""Enrich draft guidebooks with existing phrases; never import or publish."""
import copy,json
from pathlib import Path

def enrich_guidebooks(result,root):
 author=json.loads((root/'guidebook-supplement.json').read_text())
 units=result['units'];by_unit={i+1:u for i,u in enumerate(units)}
 sources={v['id']:(i+1,v) for i,u in enumerate(units) for v in u['vocabulary']}
 manifest=[]
 def resolve(ref,current):
  assert ref['unit']<=current,'Guidebook must not introduce future unit vocabulary'
  records=by_unit[ref['unit']]['vocabulary']
  matches=[v for v in records if (v.get('key')==ref.get('key') if 'key' in ref else v['id'].endswith(ref['id_suffix']))]
  assert len(matches)==1,ref
  return matches[0]
 for number,u in by_unit.items():
  spec=author['units'][str(number)];old=u['guidebook']
  notes=[];notes_ar=[];selected=[];records_by_word={v['word']:v for i,v in sources.values() if i<=number}
  references=[]
  for index,authored in enumerate(spec['grammar_notes']):
   records=[resolve(r,number) for r in authored['example_refs']]
   assert 2<=len(records)<=3 and len({v['word'] for v in records})==len(records)
   title=old['grammar_notes'][index].get('title',u['lessons'][index]['title'])
   title_ar=old['grammar_notes'][index].get('title_ar',u['lessons'][index]['title_ar'])
   notes.append(dict(title=title,rule=authored['rule'],examples=[dict(target=v['word'],translation=v['translation'],audio_url=None) for v in records],common_mistake=authored['common_mistake']))
   notes_ar.append(dict(title=title_ar,rule=authored['rule_ar'],examples=[dict(target=v['word'],translation=v['translation_ar'],audio_url=None) for v in records],common_mistake=authored['common_mistake_ar']))
   references.append({'note_index':index,'vocab_ids':[v['id'] for v in records]})
   for v in records:
    if v['word'] not in [r['word'] for r in selected]:selected.append(v)
  for p in old['key_phrases']:
   v=records_by_word.get(p['phrase'])
   assert v is not None,p['phrase']
   if v['word'] not in [r['word'] for r in selected] and len(selected)<12:selected.append(v)
  for r in spec['phrase_review_refs']:
   v=resolve(r,number)
   if v['word'] not in [r['word'] for r in selected] and len(selected)<12:selected.append(v)
  assert 8<=len(selected)<=12,(number,len(selected))
  # Only presentation fields inside notes: the existing reader flattens objects,
  # so provenance IDs belong in a separate review manifest, not learner text.
  guide=dict(id=old['id'],review='NOT REVIEWED',title=u['title']+' — grammar and phrases',title_ar=u['title_ar']+' — القواعد والعبارات',grammar_notes=notes,grammar_notes_ar=notes_ar,
   key_phrases=[dict(phrase=v['word'],translation=v['translation'],audio_url=None) for v in selected],
   key_phrases_ar=[dict(phrase=v['word'],translation=v['translation_ar'],audio_url=None) for v in selected],
   tips=[spec['pronunciation_tip']['text'],'Arabic/English comparison: '+spec['contrast_box']['text'],old.get('pragmatics',old.get('register','Use the taught polite forms in the fictional speaker role.')), 'Written cues only: pronunciation, pace and accent require independently reviewed recordings.'],
   tips_ar=[spec['pronunciation_tip']['text_ar'],'مقارنة العربية والإنجليزية: '+spec['contrast_box']['text_ar'],old.get('pragmatics_ar','استعمل الصيغ المهذبة المدرّسة في دور المتكلم الخيالي.'),'إشارات كتابية فقط: يتطلب النطق والإيقاع والنبر تسجيلات مراجعة بصورة مستقلة.'])
  u['guidebook']=guide
  manifest.append(dict(unit_id=u['id'],guidebook_id=guide['id'],grammar_examples=references,key_phrase_ids=[v['id'] for v in selected],prior_unit_phrase_ids=[v['id'] for v in selected if sources[v['id']][0]<number],status='G2/G3/G4/G5 pending'))
 result['guidebook_source_manifest']=manifest
 (root/'guidebooks-review.json').write_text(json.dumps({'status':author['status'],'course_id':result['course']['id'],'guidebooks':[u['guidebook'] for u in units],'source_manifest':manifest,'sources':author['sources']},ensure_ascii=False,indent=2)+'\n')
 return result
