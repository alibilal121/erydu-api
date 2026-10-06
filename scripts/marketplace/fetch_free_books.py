#!/usr/bin/env python3
"""Fetch free-licensed books and convert them to marketplace blocks (JSON files).

Sources: Wikibooks (CC BY-SA 4.0) and Project Gutenberg (public domain in the US).
Usage: mk_fetch.py OUTDIR [key ...]
"""
import json, re, sys, os, time, urllib.request, urllib.parse
from html.parser import HTMLParser

UA = {'User-Agent': 'ErydyLibraryImporter/1.0 (https://erydu.com; contact founder.alibilal@gmail.com)'}

def get(url, tries=3):
    last = None
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=40) as r:
                return r.read().decode('utf-8', 'replace')
        except Exception as e:
            last = e
            time.sleep(2 * (i + 1))
    raise last

SKIP_CLASSES = {'mw-editsection', 'navbox', 'toc', 'noprint', 'hatnote', 'thumb', 'reference', 'references',
                'mw-empty-elt', 'metadata', 'pg-boilerplate', 'mbox-small', 'ambox', 'printfooter', 'catlinks',
                'mw-references-wrap', 'navigation-not-searchable', 'tocright', 'noprint-wikibooks', 'wikibooks-nav'}
SKIP_TAGS = {'table', 'style', 'script', 'figure', 'img', 'svg', 'nav', 'form', 'noscript', 'sup', 'audio', 'video', 'iframe'}
VOID = {'br', 'img', 'hr', 'meta', 'link', 'input'}


class Blocks(HTMLParser):
    def __init__(self, heading_tags=('h1', 'h2', 'h3', 'h4')):
        super().__init__(convert_charrefs=True)
        self.out = []          # (kind, payload)
        self.stack = []        # (tag, skipped)
        self.skip_depth = 0
        self.buf = []
        self.mode = None       # 'p' | 'h' | 'li' | 'pre'
        self.hlevel = 0
        self.items = []
        self.heading_tags = heading_tags

    def _skipping(self):
        return self.skip_depth > 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        cls = set((a.get('class') or '').split())
        skip = tag in SKIP_TAGS or bool(cls & SKIP_CLASSES) or a.get('id') in ('toc', 'siteSub', 'contentSub')
        if tag in VOID:
            return
        self.stack.append((tag, skip))
        if skip:
            self.skip_depth += 1
            return
        if self._skipping():
            return
        if tag in self.heading_tags:
            self._flush(); self.mode = 'h'; self.hlevel = int(tag[1])
        elif tag in ('p', 'dd', 'dt', 'blockquote') and self.mode not in ('li',):
            self._flush(); self.mode = 'p'
        elif tag == 'pre':
            self._flush(); self.mode = 'pre'
        elif tag == 'li':
            self._flush_text(); self.mode = 'li'
        elif tag in ('ul', 'ol'):
            self._flush()
        elif tag == 'br' and self.mode in ('p', 'li', 'pre'):
            self.buf.append('\n')

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        # pop to the matching tag
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                popped = self.stack[i:]
                self.stack = self.stack[:i]
                for _, sk in popped:
                    if sk:
                        self.skip_depth -= 1
                break
        else:
            return
        if self._skipping():
            return
        if tag in self.heading_tags and self.mode == 'h':
            self._flush()
        elif tag in ('p', 'dd', 'dt', 'blockquote', 'pre') and self.mode in ('p', 'pre'):
            self._flush()
        elif tag == 'li':
            t = self._text()
            if t:
                self.items.append(t)
            self.buf = []; self.mode = None
        elif tag in ('ul', 'ol'):
            self._flush()

    def handle_data(self, data):
        if self._skipping() or self.mode is None:
            return
        self.buf.append(data)

    def _text(self):
        s = ''.join(self.buf)
        if self.mode == 'pre':
            return s.strip('\n').rstrip()
        s = re.sub(r'[ \t\r\f\v]+', ' ', s)
        s = re.sub(r' ?\n ?', '\n', s).strip()
        return s

    def _flush_text(self):
        t = self._text() if self.mode else ''
        if t and self.mode == 'p':
            self.out.append(('p', t))
        elif t and self.mode == 'pre':
            self.out.append(('pre', t))
        elif t and self.mode == 'h':
            self.out.append(('h%d' % self.hlevel, t))
        self.buf = []; self.mode = None

    def _flush(self):
        self._flush_text()
        if self.items:
            self.out.append(('ul', self.items)); self.items = []


def to_blocks(items, start_id=1):
    blocks = []
    n = start_id
    for kind, val in items:
        bid = 'b%d' % n; n += 1
        if kind.startswith('h'):
            blocks.append({'id': bid, 'type': 'heading', 'props': {'level': min(int(kind[1]), 3)}, 'content': [{'text': val}]})
        elif kind == 'pre':
            blocks.append({'id': bid, 'type': 'code', 'content': [{'text': val}]})
        elif kind == 'p':
            blocks.append({'id': bid, 'type': 'paragraph', 'content': [{'text': val}]})
        elif kind == 'ul':
            blocks.append({'id': bid, 'type': 'bulletList', 'items': val})
    return blocks


def textlen(blocks):
    n = 0
    for b in blocks:
        n += sum(len(c.get('text', '')) for c in b.get('content', [])) + sum(len(i) for i in b.get('items', []))
    return n


# ── Wikibooks ──────────────────────────────────────────────────────────────
def wb_parse(page):
    url = 'https://en.wikibooks.org/w/api.php?' + urllib.parse.urlencode(
        {'action': 'parse', 'page': page, 'prop': 'text|links', 'format': 'json', 'formatversion': 2, 'redirects': 1, 'disableeditsection': 1})
    d = json.loads(get(url))
    if 'error' in d:
        raise RuntimeError(d['error'].get('info'))
    return d['parse']['text'], [l['title'] for l in d['parse'].get('links', []) if l.get('exists', True)]


def wikibook(root, maxpages=40, minchars=400):
    html, links = wb_parse(root)
    # chapter order = order of links on the main page that are subpages of the book
    order, seen = [], set()
    for t in re.findall(r'href="/wiki/([^"#?]+)"', html):
        t = urllib.parse.unquote(t).replace('_', ' ')
        if t.startswith(root + '/') and t not in seen and ':' not in t:
            seen.add(t); order.append(t)
    lessons = []
    for t in order[:maxpages * 2]:
        try:
            h, _ = wb_parse(t)
        except Exception as e:
            print('  skip', t, e, file=sys.stderr); continue
        p = Blocks(heading_tags=('h2', 'h3', 'h4'))
        p.feed(h); p._flush()
        blocks = to_blocks(p.out)
        title = t.split('/', 1)[1]
        if title.lower() in ('print version', 'to do', 'links', 'index'):
            continue
        if textlen(blocks) < minchars:
            continue
        blocks.insert(0, {'id': 'b0', 'type': 'heading', 'props': {'level': 1}, 'content': [{'text': title}]})
        lessons.append({'title': title, 'blocks': blocks, 'source': 'https://en.wikibooks.org/wiki/' + urllib.parse.quote(t.replace(' ', '_'))})
        if len(lessons) >= maxpages:
            break
        time.sleep(0.4)
    return lessons


# ── Project Gutenberg ──────────────────────────────────────────────────────
def gutenberg(pgid, split_tags=('h2',), minchars=500, maxlessons=60):
    html = None
    for u in ('https://www.gutenberg.org/cache/epub/%d/pg%d-images.html' % (pgid, pgid),
              'https://www.gutenberg.org/files/%d/%d-h/%d-h.htm' % (pgid, pgid, pgid)):
        try:
            html = get(u); break
        except Exception as e:
            print('  retry', u, e, file=sys.stderr)
    if html is None:
        raise RuntimeError('cannot fetch %d' % pgid)
    body = html.split('<body', 1)[-1]
    p = Blocks(heading_tags=('h1', 'h2', 'h3', 'h4'))
    p.feed(body); p._flush()
    lessons, cur, title = [], [], None
    def close():
        nonlocal cur, title
        if cur and textlen(to_blocks(cur)) >= minchars:
            lessons.append({'title': title or 'Introduction', 'items': cur})
        elif cur and lessons:
            lessons[-1]['items'].extend(cur)   # tiny section: fold into the previous one
        cur, title = [], None
    for kind, val in p.out:
        if kind in split_tags:
            close(); title = val if isinstance(val, str) else str(val); cur = [('h2', title)]
        else:
            cur.append((kind, val))
    close()
    out = []
    for l in lessons[:maxlessons]:
        if re.search(r'project gutenberg|^footnotes$', l['title'], re.I):
            continue
        out.append({'title': re.sub(r'\s+', ' ', l['title']).strip()[:200], 'blocks': to_blocks(l['items']),
                    'source': 'https://www.gutenberg.org/ebooks/%d' % pgid})
    return out


BOOKS = {
    'html': dict(src='wikibooks', page='HyperText Markup Language', subject='sub-cs', license='CC BY-SA 4.0',
                 license_url='https://creativecommons.org/licenses/by-sa/4.0/',
                 source_url='https://en.wikibooks.org/wiki/HyperText_Markup_Language', authors='Wikibooks contributors',
                 title_en='HTML: Building Web Pages', title_ar='HTML: بناء صفحات الويب',
                 desc_en='A free, open textbook on HTML, the markup language of every web page.',
                 desc_ar='كتاب مفتوح ومجاني عن لغة HTML، لغة هيكلة كل صفحات الويب. المحتوى بالإنجليزية.'),
    'css': dict(src='wikibooks', page='Cascading Style Sheets', subject='sub-cs', license='CC BY-SA 4.0',
                license_url='https://creativecommons.org/licenses/by-sa/4.0/',
                source_url='https://en.wikibooks.org/wiki/Cascading_Style_Sheets', authors='Wikibooks contributors',
                title_en='CSS: Styling the Web', title_ar='CSS: تنسيق صفحات الويب',
                desc_en='A free, open textbook on Cascading Style Sheets (CSS): selectors, layout, colours and typography.',
                desc_ar='كتاب مفتوح ومجاني عن أوراق الأنماط CSS: المحددات والتخطيط والألوان والخطوط. المحتوى بالإنجليزية.'),
    'artofwar': dict(src='gutenberg', pgid=132, subject='sub-philosophy', license='Public domain (US)',
                     license_url='https://www.gutenberg.org/policy/permission.html',
                     source_url='https://www.gutenberg.org/ebooks/132', authors='Sun Tzu, translated by Lionel Giles (1910)',
                     title_en='The Art of War', title_ar='فن الحرب',
                     desc_en='Sun Tzu\'s classic on strategy and leadership, in Lionel Giles\' translation.',
                     desc_ar='كتاب سون تزو الكلاسيكي في الاستراتيجية والقيادة بترجمة ليونيل جايلز. المحتوى بالإنجليزية.'),
    'meditations': dict(src='gutenberg', pgid=2680, subject='sub-philosophy', license='Public domain (US)',
                        license_url='https://www.gutenberg.org/policy/permission.html',
                        source_url='https://www.gutenberg.org/ebooks/2680', authors='Marcus Aurelius, translated by George Long',
                        title_en='Meditations', title_ar='التأملات',
                        desc_en='The private notes of the Roman emperor Marcus Aurelius on character, duty and self-control.',
                        desc_ar='ملاحظات الإمبراطور الروماني ماركوس أوريليوس عن الأخلاق والواجب وضبط النفس. المحتوى بالإنجليزية.'),
    'relativity': dict(src='gutenberg', pgid=5001, subject='sub-physics', license='Public domain (US)',
                       license_url='https://www.gutenberg.org/policy/permission.html',
                       source_url='https://www.gutenberg.org/ebooks/5001', authors='Albert Einstein, translated by Robert W. Lawson',
                       title_en='Relativity: The Special and General Theory', title_ar='النسبية: النظرية الخاصة والعامة',
                       desc_en='Einstein\'s own plain-language introduction to special and general relativity.',
                       desc_ar='مقدمة أينشتاين المبسطة للنسبية الخاصة والعامة بقلمه. المحتوى بالإنجليزية.'),
    'elementsofstyle': dict(src='gutenberg', pgid=37134, subject='sub-english', license='Public domain (US)',
                            license_url='https://www.gutenberg.org/policy/permission.html',
                            source_url='https://www.gutenberg.org/ebooks/37134', authors='William Strunk Jr. (1920)',
                            title_en='The Elements of Style', title_ar='عناصر الأسلوب',
                            desc_en='A short, classic guide to clear English writing.',
                            desc_ar='دليل كلاسيكي موجز للكتابة الإنجليزية الواضحة. المحتوى بالإنجليزية.'),
}


def main():
    out = sys.argv[1]
    keys = sys.argv[2:] or list(BOOKS)
    os.makedirs(out, exist_ok=True)
    for k in keys:
        b = BOOKS[k]
        print('==', k, flush=True)
        lessons = wikibook(b['page']) if b['src'] == 'wikibooks' else gutenberg(b['pgid'])
        # attribution lesson (required by CC BY-SA, courteous for public domain)
        att = [
            {'id': 'a1', 'type': 'heading', 'props': {'level': 1}, 'content': [{'text': 'License and attribution'}]},
            {'id': 'a2', 'type': 'paragraph', 'content': [{'text': 'Title: %s' % b['title_en']}]},
            {'id': 'a3', 'type': 'paragraph', 'content': [{'text': 'Authors: %s' % b['authors']}]},
            {'id': 'a4', 'type': 'paragraph', 'content': [{'text': 'Source: %s' % b['source_url']}]},
            {'id': 'a5', 'type': 'paragraph', 'content': [{'text': 'License: %s (%s)' % (b['license'], b['license_url'])}]},
            {'id': 'a6', 'type': 'paragraph', 'content': [{'text': 'This text was reformatted for Erydu. %s' % (
                'You may share and adapt it under the same license, with attribution.' if 'SA' in b['license']
                else 'It is free to read and share.')}]},
        ]
        lessons.append({'title': 'License and attribution', 'blocks': att, 'source': b['source_url']})
        data = dict(b, key=k, lessons=lessons)
        json.dump(data, open(os.path.join(out, k + '.json'), 'w'), ensure_ascii=False)
        print('  lessons:', len(lessons), 'chars:', sum(textlen(l['blocks']) for l in lessons), flush=True)
        for l in lessons[:50]:
            print('   -', l['title'][:70], textlen(l['blocks']))

main()
