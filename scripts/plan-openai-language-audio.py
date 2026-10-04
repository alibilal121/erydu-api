#!/usr/bin/env python3
"""Offline OpenAI recording plan. No HTTP, credentials, synthesis or live changes."""
import argparse, hashlib, json, pathlib, unicodedata
LANGUAGES = {
"ar-XA":"Modern Standard Arabic","ar":"Modern Standard Arabic",
"cmn-CN":"Mandarin Chinese","zh-CN":"Mandarin Chinese",
"en-GB":"British English","en-US":"American English",
"es-ES":"Spain Spanish","tr-TR":"standard Turkish",
"fr-FR":"France French","de-DE":"standard German",
"ja-JP":"standard Japanese","ko-KR":"standard Korean"}
def make_request(text, locale, slow=False, voice="marin"):
    if locale not in LANGUAGES: raise ValueError("Unsupported locale: "+locale)
    if voice not in ("marin","cedar"): raise ValueError("Unreviewed candidate voice")
    text=unicodedata.normalize("NFC",text.strip())
    if not text or len(text)>4000: raise ValueError("Missing or oversized exact transcript")
    pace="slowly, with clear natural word boundaries" if slow else "at a calm natural pace"
    return {"model":"gpt-4o-mini-tts","voice":voice,"input":text,
        "instructions":"Read only the supplied text in "+LANGUAGES[locale]+
        ", "+pace+". Pronounce it accurately for a beginner language learner. Do not translate, explain, or add words.",
        "response_format":"wav"}
def digest(request):
    return hashlib.sha256(json.dumps(request,ensure_ascii=False,sort_keys=True).encode("utf-8")).hexdigest()
def build(existing, turkish):
    records={}
    ref_ids=set()
    def add(ref, text, locale, slow=False, voice="marin", kind="speaking", course=None):
        if ref in ref_ids: raise ValueError("Duplicate source reference: "+ref)
        ref_ids.add(ref)
        request=make_request(text,locale,slow,voice)
        key=digest(request)
        record=records.setdefault(key,{"recording_id":key,"locale":locale,"request":request,
            "status":"NOT GENERATED","native_review":"NOT VERIFIED","references":[]})
        record["references"].append({"id":ref,"kind":kind,"course_id":course,
            "pace":"slow" if slow else "normal"})
    for item in existing["items"]:
        add(item["id"],item["text"],item["locale"],float(item.get("rate",1))<1,
            kind="existing-speaking",course=item["course_id"])
    course=turkish["course"]["id"]
    for unit in turkish["units"]:
        for lesson in unit["lessons"]:
            for ex in lesson["exercises"]:
                if ex["type"] not in ("listening","speaking"): continue
                text=ex.get("transcript")
                if not text: raise ValueError("Exercise transcript missing: "+ex["id"])
                if text!=ex["correct_answer"]: raise ValueError("Transcript/answer mismatch: "+ex["id"])
                for slow in (False,True):
                    add(ex["id"]+("-slow" if slow else "-normal"),text,"tr-TR",slow,
                        kind=ex["type"],course=course)
            for i,line in enumerate(lesson.get("dialogue",[])):
                for slow in (False,True):
                    add(lesson["id"]+"-dialogue-"+str(i)+("-slow" if slow else "-normal"),
                        line["target"],"tr-TR",slow,voice="cedar" if line["speaker"]=="B" else "marin",
                        kind="dialogue",course=course)
        for v in unit["vocabulary"]:
            for field in ("word","example_sentence"):
                for slow in (False,True):
                    add(v["id"]+"-"+field+("-slow" if slow else "-normal"),v[field],"tr-TR",slow,
                        kind="vocabulary-"+field,course=course)
        guide=unit["guidebook"]
        groups=[("phrase",guide["key_phrases"])]
        for i,note in enumerate(guide["grammar_notes"]):
            groups.append(("grammar-"+str(i),note["examples"]))
        for kind, rows in groups:
            for i,row in enumerate(rows):
                for slow in (False,True):
                    add(guide["id"]+"-"+kind+"-"+str(i)+("-slow" if slow else "-normal"),
                        row["target"],"tr-TR",slow,kind="guidebook-"+kind,course=course)
    items=sorted(records.values(),key=lambda r:r["recording_id"])
    refs=sum(len(r["references"]) for r in items)
    assert refs==len(ref_ids)
    assert all(digest(r["request"])==r["recording_id"] for r in items)
    assert all(r["status"]=="NOT GENERATED" for r in items)
    by_locale={}
    for r in items:
        counts=by_locale.setdefault(r["locale"],{"recordings":0,"characters":0,"references":0})
        counts["recordings"]+=1;counts["characters"]+=len(r["request"]["input"])
        counts["references"]+=len(r["references"])
    return {"provider":"OpenAI","purpose":"offline-recording-plan",
        "candidate_voices":["marin","cedar"],"voice_choice_review":"NOT VERIFIED",
        "generation_status":"NOT RUN","api_requests":0,"billing_authorization":"No further billing remains in force",
        "course_urls_changed":False,"scope":"Existing missing English/Spanish speaking targets and Turkish authored draft. Not all languages or the full old audio catalogue.",
        "summary":{"unique_recordings":len(items),"source_references":refs,"by_locale":by_locale},
        "items":items}
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--existing",required=True);p.add_argument("--turkish",required=True)
    p.add_argument("--output",required=True)
    a=p.parse_args()
    result=build(json.loads(pathlib.Path(a.existing).read_text()),json.loads(pathlib.Path(a.turkish).read_text()))
    pathlib.Path(a.output).write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
    print(json.dumps(result["summary"],ensure_ascii=False))
if __name__=="__main__":main()
