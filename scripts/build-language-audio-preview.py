#!/usr/bin/env python3
"""Build an honest bilingual audio audition page; no learner or course data changes."""
import html, json, pathlib, sys
root = pathlib.Path(__file__).resolve().parents[1]
report = root / "docs/agents/reports/school-lesson-author/language-audio-quality"
manifest = json.loads((report / "audition-manifest.json").read_text())
names = {"AR":("Arabic","العربية"),"ZH":("Mandarin Chinese","الصينية"),"EN":("English","الإنجليزية"),"ES":("Spanish","الإسبانية"),"TR":("Turkish","التركية"),"FR":("French","الفرنسية"),"DE":("German","الألمانية"),"JA":("Japanese","اليابانية"),"KO":("Korean","الكورية")}
cards = []
for item in manifest["items"]:
    code = item["code"]
    title, arabic = names[code]
    filename = html.escape(item["filename"],quote=True)
    if pathlib.Path(item["filename"]).name != item["filename"]:
        raise ValueError("Unsafe asset filename")
    transcript = html.escape(item["text"])
    lang = html.escape(item["locale"],quote=True)
    direction = "rtl" if code == "AR" else "ltr"
    cards.append('<article><h2>'+title+' <span lang="ar" dir="rtl">'+arabic+'</span></h2><p class="transcript" lang="'+lang+'" dir="'+direction+'">'+transcript+'</p><audio controls preload="none" aria-label="'+title+' audition"><source src="./'+filename+'" type="audio/mpeg">Your browser does not support audio playback.</audio><a href="./'+filename+'" download>Download recording · تنزيل التسجيل</a></article>')
page = """<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Daybook · Language audio auditions</title>
<style>
:root{color-scheme:light;font-family:system-ui,sans-serif;color:#133a32;background:#f1f7f4}
*{box-sizing:border-box}body{margin:0}main{max-width:1160px;margin:auto;padding:36px 20px}
header{background:#075c48;color:white;border-radius:22px;padding:28px;margin-bottom:24px}
h1{font-size:clamp(1.6rem,4vw,2.3rem);margin:0 0 12px}header p{line-height:1.7;margin:8px 0}
.status{display:inline-block;background:#d7f4e6;color:#075c48;border-radius:8px;padding:7px 12px;font-weight:650}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:18px}
article{background:white;border:1px solid #d7e5dd;border-radius:16px;padding:22px;display:flex;flex-direction:column;gap:14px}
h2{font-size:1.15rem;margin:0;display:flex;justify-content:space-between;gap:12px}
.transcript{font-size:1.05rem;line-height:1.9;margin:0;flex-grow:1}audio{width:100%}
a{color:#075c48;font-size:.9rem}a:focus-visible{outline:3px solid #d89026;outline-offset:5px}
footer{line-height:1.7;color:#4d6960;margin-top:26px}footer p{margin:6px 0}
</style></head><body><main>
<header><h1>Language audio auditions</h1><p lang="ar" dir="rtl">دايبوك — معاينة الصوت لتعلّم اللغات</p>
<span class="status">9 completed recordings · ٩ تسجيلات مكتملة</span>
<p>These short samples demonstrate the generated voice. They are not complete courses. Pronunciation, dialect and transcript fidelity have not been independently verified.</p>
<p lang="ar" dir="rtl">هذه تسجيلات قصيرة لتجربة الصوت، وليست دورات مكتملة. لم تتم مراجعة النطق واللهجة ومطابقة النص بصورة مستقلة بعد.</p></header>
<section class="grid" aria-label="Nine language audition recordings">CARDS</section>
<footer><p>Generated via Higgsfield's ElevenLabs adapter. Original audition texts. Nine files passed full decoding checks: mono MP3, 44.1 kHz, approximately 128 kbit/s. These files are not lossless masters.</p>
<p lang="ar" dir="rtl">اجتازت الملفات فحص فكّ ترميز الصوت. هذه المعاينة منفصلة عن الدروس الحالية.</p>
<p><a href="https://github.com/alibilal121/erydu-api/pull/197">View the work and verification report</a></p></footer>
</main></body></html>"""
destination = pathlib.Path(sys.argv[1])
destination.write_text(page.replace("CARDS","\n".join(cards)))
print("Built preview with "+str(len(cards))+" audio players.")
