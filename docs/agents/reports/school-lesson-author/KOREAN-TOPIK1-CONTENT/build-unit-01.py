"""Offline authored first-unit builder. Never imports or publishes a partial course."""
import copy, hashlib, json, re, unicodedata
from pathlib import Path
ROOT=Path(__file__).parent

def build():
 a=json.loads((ROOT/'unit-01-authoring.json').read_text())
 syllabus=json.loads((ROOT/'syllabus.json').read_text())
 unit=copy.deepcopy(syllabus['units'][0]);vocab=[]
 for i,(target,en,ar,tokens) in enumerate(a['vocabulary']):
  vocab.append({'id':unit['id']+'-v'+str(i+1).zfill(2),'word':target,'translation':en,'translation_ar':ar,'tokens':tokens,
   'example_sentence':target if i>=9 else a['vocabulary'][9][0] if target in a['vocabulary'][9][0] else target,
   'example_translation':en if i>=9 else a['vocabulary'][9][1] if target in a['vocabulary'][9][0] else en,
   'example_translation_ar':ar if i>=9 else a['vocabulary'][9][2] if target in a['vocabulary'][9][0] else ar,
   'audio_url':None,'source':'daybook-original','review':'NOT REVIEWED'})
 unit['vocabulary']=vocab;unit['vocabulary_status']='PARTIAL AUTHORED DRAFT';unit['guidebook_status']='AUTHORED DRAFT — review pending'
 notes=[]
 for rule in a['grammar']:
  notes.append({**rule,'examples':[{'target':vocab[i]['word'],'translation':vocab[i]['translation'],'translation_ar':vocab[i]['translation_ar'],'audio_url':None} for i in rule['examples']]})
 unit['guidebook']={'id':unit['id']+'-gb','grammar_notes':notes,'key_phrases':[{'phrase':v['word'],'translation':v['translation'],'audio_url':None} for v in vocab[9:]],
  'key_phrases_ar':[{'phrase':v['word'],'translation':v['translation_ar'],'audio_url':None} for v in vocab[9:]],'script_reference':a['script_reference'],
  'register':a['register'],'review':'NOT REVIEWED'}
 for li,lesson in enumerate(unit['lessons']):
  stop=[10,14,17,17][li];start=[0,10,14,17][li];known=vocab[:stop];earlier=vocab[:start];rule=a['grammar'][min(li,2)]
  lesson['can_do'],lesson['can_do_ar']=a['lesson_outcomes'][min(li,2)] if li<3 else ('Complete the three unit outcomes without new material.','إنجاز أهداف الوحدة الثلاثة دون مفردات جديدة.')
  lesson['description']=rule['rule'];lesson['description_ar']=rule['rule_ar'];lesson['new_vocabulary_ids']=[v['id'] for v in vocab[start:stop]]
  lesson['review_vocabulary_ids']=[v['id'] for v in earlier[-2:]];lesson['review_status']='NOT REVIEWED';lesson['audio_status']='EMPTY BY OWNER REQUEST'
  lesson['exercise_content_status']='AUTHORED DRAFT';ex=[]
  def add(typ,q,qar,answer,options,items,skill,extra=None):
   n=len(ex)+1
   hint=rule['common_mistake_ar']
   normalize=lambda value:re.sub(r'[^\w]+',' ',unicodedata.normalize('NFC',str(value)).lower()).strip()
   if len(normalize(answer))>=4 and normalize(answer) in normalize(hint):
    hint='راجع صيغة العبارة التي تعلمتها في درس «'+lesson['title_ar']+'» دون النظر إلى الإجابة.'
   meta={'lang':a['locale'],'ar':{'question':qar,'hint':hint},'skill':skill,'vocab_ids':[v['id'] for v in items],
    'retrieval':bool(earlier) and all(v in earlier for v in items),'source':'daybook-original','review':'NOT REVIEWED'}
   if extra:meta.update(extra)
   e={'id':lesson['id']+'-ex'+str(n).zfill(2),'type':typ,'question':q,'options':options,'correct_answer':answer,'hint':lesson['title']+': '+skill,
    'audio_url':None,'order_number':n,'metadata':meta}
   if typ in ['multiple-choice','listening','fill-blank']:
    e['options']=sorted(options,key=lambda s:hashlib.sha256((e['id']+'|'+s).encode()).hexdigest())
   ex.append(e)
  def choices(v):
   return [v['word']]+[other['word'] for other in known if other['word']!=v['word']][:3]
  for v in earlier[-2:] if earlier else known[:2]:
   add('multiple-choice','Choose the '+a['language']+' expression for: '+v['translation'],'اختر العبارة التي تعني: '+v['translation_ar'],v['word'],choices(v),[v],'meaning retrieval')
  for v in known[-2:]:
   add('listening','Listen and choose the exact expression.','استمع واختر العبارة المطابقة.',v['word'],choices(v),[v],'listening',{'transcript':v['word'],'audio_pending':True})
  phrase=known[9] if li==0 else known[12] if li==1 else known[14]
  tokens=phrase['tokens'];assert len(tokens)>=2
  for position in [0,-1]:
   prompt=list(tokens);answer=prompt[position];prompt[position]='____';sep='' if a['locale']=='ja-JP' else ' '
   distractors=[]
   for candidate in known:
    for t in candidate['tokens']:
     if t!=answer and t not in distractors:distractors.append(t)
   add('fill-blank','Complete the taught expression: '+sep.join(prompt)+' Meaning: '+phrase['translation'],'أكمل العبارة المدرّسة: '+sep.join(prompt)+' المعنى: '+phrase['translation_ar'],answer,[answer]+distractors[:3],[phrase],'phrase completion')
  add('word-order','Build the taught neutral expression: '+phrase['translation'],'رتب أجزاء العبارة المدرّسة: '+phrase['translation_ar'],phrase['word'],list(reversed(tokens)),[phrase],'sentence construction',{'word_order_tokens':tokens})
  matched=known[:3]
  add('match','Match each target expression to its English meaning.','اربط كل عبارة بمعناها العربي.','all-pairs',[s for v in matched for s in [v['word'],v['translation']]],matched,'meaning matching',{'ar':{'question':'اربط كل عبارة بمعناها العربي.','hint':'راجع معنى العبارة في هذا الدرس.','options':[s for v in matched for s in [v['word'],v['translation_ar']]]}})
  v=known[-1];truth=li%2==0;meaning=v if truth else known[0]
  add('true-false','Does '+v['word']+' mean '+meaning['translation']+'?','هل تعني «'+v['word']+'» «'+meaning['translation_ar']+'»؟','true' if truth else 'false',['true','false'],[v],'meaning judgment')
  add('speaking','Say the taught expression for: '+phrase['translation'],'قل العبارة المدرّسة التي تعني: '+phrase['translation_ar'],phrase['word'],None,[phrase],'speaking',{'transcript':phrase['word'],'audio_pending':True})
  if li==3:
   for v in known[10:12]:add('multiple-choice','Choose the expression for: '+v['translation'],'اختر العبارة التي تعني: '+v['translation_ar'],v['word'],choices(v),[v],'checkpoint retrieval')
  if li==2:lesson['dialogue']=[{'speaker':speaker,'target':vocab[i]['word'],'translation':vocab[i]['translation'],'translation_ar':vocab[i]['translation_ar'],'audio_url':None} for speaker,i in a['dialogue']]
  lesson['exercises']=ex
 course={**syllabus.get('course',{}),**a['course_labels'],'id':a['course_id'],'language':a['language'],'locale':a['locale'],'is_published':0}
 result={'kind':'partial-authored-course-draft','status':a['status'],'course':course,'units':[unit],'release_blockers':a['release_blockers'],'sources':a['sources'],
  'authoring_note':'Only unit 1 is authored. Vocabulary entries include fixed expressions; their count is not a count of distinct independent lemmas. No full-course completion claim.'}
 (ROOT/'unit-01-content.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
 print(json.dumps({'course':a['course_id'],'authored_units':1,'planned_units':12,'lessons':4,'exercises':sum(len(l['exercises']) for l in unit['lessons']),'vocabulary_entries':17,'published':False}))
if __name__=='__main__':build()
