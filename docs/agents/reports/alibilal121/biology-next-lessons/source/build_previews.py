#!/usr/bin/env python3
"""Refresh HTML wrappers; preview/app.js and app.css are the checked renderer bundle."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
for entry in json.loads((ROOT/'manifest.json').read_text())['lessons']:
    lesson = json.loads((ROOT/entry['filename']).read_text())
    payload = json.dumps(lesson,ensure_ascii=False).replace('</','<\\/')
    html = f'''<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{entry['title_ar']}</title><link rel="stylesheet" href="app.css"></head><body><div class="preview-bar">معاينة تفاعلية محلية · الإجابات للتجربة ولا تُحفظ في حساب الطالب</div><div id="app"></div><script>window.LESSON={payload};</script><script src="app.js"></script></body></html>'''
    (ROOT/'preview'/(Path(entry['filename']).stem+'.html')).write_text(html)
