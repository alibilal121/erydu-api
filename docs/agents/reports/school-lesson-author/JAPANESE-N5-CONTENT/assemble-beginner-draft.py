# -*- coding: utf-8 -*-
"""Assemble authored JSON for review. No database access or publication."""
import copy,hashlib,json
from pathlib import Path
ROOT=Path(__file__).parent
LANG='japanese' if 'japanese' in ROOT.name.lower() or 'JAPANESE' in str(ROOT) else 'korean'
CONTEXT=[
 ('greeting time, polite thanks and leaving','وقت التحية والشكر المهذب والوداع'),
 ('a fictional person’s country, age and contact role card','بطاقة دور خيالية لشخص وبلده وعمره واتصاله'),
 ('the speaker’s family relationships and respectful reference','علاقات أسرة المتكلم والإشارة المحترمة'),
 ('the daily action, its time and the place where it happens','الفعل اليومي ووقته والمكان الذي يحدث فيه'),
 ('the stated pointing scene, object location and presence','مشهد الإشارة المحدد وموقع الأشياء ووجودها'),
 ('the café request, preference and quantity in the order','طلب المقهى والتفضيل والكمية في الطلب'),
 ('the destination, travel direction and transport context','الوجهة واتجاه التنقل وسياق وسيلة النقل'),
 ('the indicated clothing item, its qualities and the fictional price','قطعة الملابس المشار إليها وصفاتها والسعر الخيالي'),
 ('the distinction between wishes, plans and invitations','التمييز بين الرغبات والخطط والدعوات'),
 ('the painful body part, stated need and polite help request','موضع الألم والحاجة المذكورة وطلب المساعدة المهذب'),
 ('the completed journey versus the current reservation situation','الرحلة المنجزة مقارنة بوضع الحجز الحالي'),
 ('the earlier role card, outing and unexpected-need scenes','بطاقة الدور والخروج ومشاهد الحاجة غير المتوقعة السابقة')]
STRATEGY={
 'multiple-choice':('Compare the function of each expression; do not choose merely because it shares a word.','قارن وظيفة كل عبارة؛ لا تخترها لمجرد اشتراكها في كلمة.'),
 'listening':('With a reviewed recording available, hear the whole expression, especially its ending; do not infer it from the topic alone.','عند توفر تسجيل مراجع استمع إلى العبارة كاملة وخاصة نهايتها؛ لا تستنتجها من الموضوع وحده.'),
 'fill-blank':('Use the supplied meaning and the surrounding parts of the sentence together; check the time and grammatical role.','استعمل المعنى المعطى وأجزاء الجملة المحيطة معًا؛ تحقق من الزمن والوظيفة النحوية.'),
 'word-order':('Keep taught word segments intact and reconstruct the canonical phrase; attach particles as taught.','أبقِ أجزاء الكلمات المدرّسة سليمة وأعد بناء العبارة الأصلية؛ صل الأدوات كما تعلمت.'),
 'match':('Distinguish the complete meanings in the two columns, including requests versus statements.','ميّز المعاني الكاملة في العمودين ومنها الطلب مقارنة بالخبر.'),
 'true-false':('Check the person, event and time in both parts of the claim; a familiar word alone is insufficient.','تحقق من الشخص والحدث والزمن في طرفي العبارة؛ لا تكفي كلمة مألوفة وحدها.'),
 'speaking':('Use the complete taught phrase in the stated role, keeping its polite ending; pronunciation still needs review.','استعمل العبارة المدرّسة كاملة في الدور المحدد وأبقِ نهايتها المهذبة؛ ما زال النطق يحتاج إلى مراجعة.')}

def source(n):
 name='unit-'+str(n).zfill(2)+'-content.json'
 p=ROOT/name
 return p if p.exists() else ROOT.parent/(LANG+'-unit'+str(n).zfill(2))/name

def assemble():
 parts=[json.loads(source(n).read_text()) for n in range(1,13)]
 units=[copy.deepcopy(p['units'][0]) for p in parts]
 vocabulary_lookup={v['id']:v for u in units for v in u['vocabulary']}
 # Assembly enriches support text without changing any learner-facing ID or answer.
 # Raw authored unit snapshots remain byte-identical; both are explicitly drafts.
 for number,u in enumerate(units):
  context,context_ar=CONTEXT[number]
  u['description']='Practise '+context+' in original fictional situations.'
  u['description_ar']='تدرّب على '+context_ar+' في مواقف خيالية أصلية.'
  u['can_do']=[lesson['can_do'] for lesson in u['lessons'][:3]]
  u['can_do_ar']=[lesson['can_do_ar'] for lesson in u['lessons'][:3]]
  for lesson_index,lesson in enumerate(u['lessons']):
   for e in lesson['exercises']:
    en,ar=STRATEGY[e['type']]
    if lesson_index==3:
     en='Connect the earlier taught patterns before choosing. '+en
     ar='اربط الأنماط السابقة المدرّسة قبل الاختيار. '+ar
    e['hint']='Focus on '+context+'. '+en
    e['metadata'].setdefault('ar',{})['hint']='ركز على '+context_ar+'. '+ar
    records=[vocabulary_lookup[i] for i in e['metadata']['vocab_ids']]
    meanings='; '.join(v['word']+' = '+v['translation'] for v in records)
    meanings_ar='؛ '.join(v['word']+' = '+v['translation_ar'] for v in records)
    if e['type']=='true-false':
     lead='The claim matches the taught meaning.' if e['correct_answer']=='true' else 'The claim does not match the taught meaning.'
     lead_ar='تطابق العبارة المعنى المدرّس.' if e['correct_answer']=='true' else 'لا تطابق العبارة المعنى المدرّس.'
    elif e['type']=='speaking':
     lead='Reference expression; pronunciation requires a reviewed recording and grading.'
     lead_ar='عبارة مرجعية؛ يتطلب تقييم النطق تسجيلًا مراجعًا وآلية تقييم.'
    else:
     lead='Compare the complete taught meaning with the supplied situation.'
     lead_ar='قارن المعنى المدرّس الكامل بالموقف المعطى.'
    e['metadata']['feedback']=lead+' '+meanings
    e['metadata']['ar']['feedback']=lead_ar+' '+meanings_ar
    e['metadata']['support_enrichment']='original review assembly; independent Arabic/language review pending'
 vocab={v['id']:v for u in units for v in u['vocabulary']}
 ex=[e for u in units for l in u['lessons'] for e in l['exercises']]
 assert len(vocab)==257
 assert sum(len(u['vocabulary']) for u in units)==257
 assert len(ex)==504 and len({e['id'] for e in ex})==504
 for e in ex:
  assert all(i in vocab for i in e['metadata']['vocab_ids']),e['id']
  if e['type']=='multiple-choice' and len(e['metadata']['vocab_ids'])==1:
   assert e['correct_answer']==vocab[e['metadata']['vocab_ids'][0]]['word'],e['id']
 for record in units[-1]['review_vocabulary']:
  assert record['id'] in vocab
  assert record['word']==vocab[record['id']]['word']
  assert record.get('tokens')==vocab[record['id']].get('tokens')
 assert all(not l['new_vocabulary_ids'] for l in units[-1]['lessons'])
 manifest=[]
 for n in range(1,13):
  data=source(n).read_bytes()
  manifest.append({'path':source(n).name,'sha256':hashlib.sha256(data).hexdigest()})
 recordings=[{'exercise_id':e['id'],'type':e['type'],'lang':e['metadata']['lang'],'text':e['metadata'].get('transcript',e['correct_answer']),'audio_url':None,'reviewed':False} for e in ex if e['type'] in ('listening','speaking')]
 assert len(recordings)==144 and all(e['audio_url'] is None for e in ex)
 targets={}
 for v in vocab.values():targets.setdefault(v['word'],[]).append(v['id'])
 duplicate_targets=[{'word':word,'ids':ids} for word,ids in targets.items() if len(ids)>1]
 course=copy.deepcopy(parts[0]['course'])
 course.update(title='Japanese — beginner N5 draft' if LANG=='japanese' else 'Korean — beginner TOPIK 1 draft',title_ar='اليابانية — مسودة مبتدئة N5' if LANG=='japanese' else 'الكورية — مسودة مبتدئة TOPIK 1',title_target='日本語 — N5 初級草案' if LANG=='japanese' else '한국어 — TOPIK 1 초급 초안',description='Original beginner authoring draft; full-level review pending.',description_ar='مسودة تأليف أصلية للمبتدئين؛ مراجعة المستوى الكامل معلقة.')
 result={'kind':'complete-beginner-spine-authoring-draft','status':'UNPUBLISHED / independent review required; NOT full-level certification','course':course,'units':units,'source_manifest':manifest,'assembly_changes':'Original unit/function hints replace repeated generic hints; bilingual meaning-based feedback, unit objectives/descriptions and draft course titles added. IDs, answers, options, vocabulary and audio unchanged. Independent review pending.','release_blockers':parts[-1]['release_blockers']+['Repeated target entries require vocabulary storage review; counts include fixed phrases, not unique lemmas.'],'duplicate_target_entries':duplicate_targets}
 from guidebook_enrichment import enrich_guidebooks
 result=enrich_guidebooks(result,ROOT)
 (ROOT/'complete-beginner-draft.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
 (ROOT/'audio-handoff.json').write_text(json.dumps({'status':'EMPTY BY OWNER INSTRUCTION — no generation authorized here','course_id':result['course']['id'],'records':recordings},ensure_ascii=False,indent=2)+'\n')
 print(json.dumps({'language':LANG,'units':12,'lessons':48,'exercises':504,'vocabulary_entries':257,'unique_target_strings':len(targets),'duplicate_target_groups':len(duplicate_targets),'guidebooks':len([u for u in units if u.get('guidebook')]),'missing_recordings':144,'published':False}))

if __name__=='__main__':assemble()
