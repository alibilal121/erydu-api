#!/usr/bin/env python3
"""Build a PDF and an EPUB edition from a book JSON written by fetch_free_books.py.

Usage: make_editions.py BOOK.json OUTDIR [pdf] [epub]
The PDF is typeset with Ghostscript (chapters as PDF bookmarks, wrapped text, code, page numbers); the EPUB is a plain EPUB 3 package.
Both carry the licence and attribution page.
"""
import html, json, os, re, subprocess, sys, tempfile, uuid, zipfile

# PostScript (StandardEncoding) codes for typographic characters; anything else non-ASCII is dropped
PS_CHARS = {'’': 0x27, '‘': 0x60, '“': 0xAA, '”': 0xBA, '–': 0xB1, '—': 0xD0, '…': 0xBC, '•': 0xB7, '«': 0xAB, '»': 0xBB}


def ps_str(text):
    out = []
    for ch in text:
        o = ord(ch)
        if ch in '\\()':
            out.append('\\' + ch)
        elif 32 <= o < 127:
            out.append(ch)
        elif ch in PS_CHARS:
            out.append('\\%03o' % PS_CHARS[ch])
        elif ch == '\t' or ch == ' ':
            out.append('  ')
    return '(' + ''.join(out) + ')'


def text_of(b):
    return ' '.join(c.get('text', '') for c in b.get('content', []))


def lessons_of(book):
    return [l for l in book['lessons'] if l['title'] != 'License and attribution'], [l for l in book['lessons'] if l['title'] == 'License and attribution']


PS_HEAD = r"""%!PS
/LM 62 def /RM 533 def /TOP 770 def /BOT 62 def
/pageno 1 def /y TOP def /lh 15 def
/F { findfont exch scalefont setfont } def
/Body { 11 /Times-Roman F } def
/Code { 8.5 /Courier F } def
/H1 { 20 /Helvetica-Bold F } def
/H2 { 14 /Helvetica-Bold F } def
/H3 { 11.5 /Helvetica-Bold F } def
/Foot { gsave /Helvetica findfont 9 scalefont setfont 0.45 setgray 297 34 moveto pageno 8 string cvs show grestore } def
/NewPage { Foot showpage /pageno pageno 1 add def /y TOP def } def
/NL { /y y lh sub def y BOT lt { NewPage /y TOP def } if LM y moveto } def
/Start { LM y moveto } def
/Word { dup stringwidth pop currentpoint pop add RM gt { NL } if show ( ) show } def
/Line { show NL } def
"""


def build_pdf(book, out):
    """Typeset the book with Ghostscript: title page, chapters with PDF bookmarks, wrapped text, code, page numbers."""
    body, lic = lessons_of(book)
    ps = [PS_HEAD]

    def set_font(name, lh):
        ps.append('%s /lh %s def' % (name, lh))

    def words(text, lh=15):
        set_font('Body', lh)
        ps.append('Start')
        for w in text.split():
            ps.append('%s Word' % ps_str(w))
        ps.append('NL NL')

    # title page
    ps.append('H1 /lh 26 def /y 600 def Start')
    for line in re.findall(r'.{1,34}(?:\s+|$)', book['title_en']):
        ps.append('%s Line' % ps_str(line.strip()))
    ps.append('Body /lh 18 def NL %s Line %s Line %s Line' % (ps_str('by ' + book['authors']), ps_str('License: ' + book['license']), ps_str(book['source_url'])))
    for l in body + lic:
        ps.append('NewPage Start')
        ps.append('[ /Title %s /OUT pdfmark' % ps_str(l['title']))
        set_font('H1', 26)
        for line in re.findall(r'.{1,40}(?:\s+|$)', l['title']):
            ps.append('%s Line' % ps_str(line.strip()))
        ps.append('NL')
        for i, b in enumerate(l['blocks']):
            t = b['type']
            if t == 'heading':
                if i == 0 and text_of(b).strip() == l['title'].strip():
                    continue
                lvl = int(b.get('props', {}).get('level', 2))
                ps.append('NL')
                set_font('H2' if lvl <= 2 else 'H3', 18)
                ps.append('Start')
                for w in text_of(b).split():
                    ps.append('%s Word' % ps_str(w))
                ps.append('NL NL')
            elif t == 'paragraph':
                words(text_of(b))
            elif t == 'bulletList':
                for item in b.get('items', []):
                    words('• ' + item, 15)
            elif t == 'code':
                set_font('Code', 11)
                ps.append('Start')
                for line in text_of(b).split('\n'):
                    for k in range(0, max(1, len(line)), 88):
                        ps.append('%s Line' % ps_str(line[k:k + 88]))
                ps.append('NL')
    ps.append('Foot showpage')
    with tempfile.TemporaryDirectory() as d:
        src = os.path.join(d, 'book.ps')
        open(src, 'w', encoding='ascii').write('\n'.join(ps))
        r = subprocess.run(['gs', '-q', '-dBATCH', '-dNOPAUSE', '-dSAFER', '-sDEVICE=pdfwrite', '-dPDFSETTINGS=/ebook', '-sOutputFile=' + out, src],
                           stdout=subprocess.PIPE, stderr=subprocess.STDOUT, universal_newlines=True, timeout=600)  # Python 3.6 on the server
        if r.returncode != 0 or not os.path.exists(out):
            print(r.stdout[-1500:]); raise SystemExit('ghostscript failed')


def build_epub(book, out):
    body, lic = lessons_of(book)
    chapters = body + lic
    uid = 'urn:uuid:' + str(uuid.uuid4())
    X = lambda s: html.escape(s, quote=False)

    def chapter_xhtml(l):
        h = []
        for i, b in enumerate(l['blocks']):
            t = b['type']
            if t == 'heading':
                lvl = min(max(int(b.get('props', {}).get('level', 2)), 1), 3)
                h.append('<h%d>%s</h%d>' % (lvl, X(text_of(b)), lvl))
            elif t == 'paragraph':
                h.append('<p>%s</p>' % X(text_of(b)))
            elif t == 'bulletList':
                h.append('<ul>' + ''.join('<li>%s</li>' % X(x) for x in b.get('items', [])) + '</ul>')
            elif t == 'code':
                h.append('<pre><code>%s</code></pre>' % X(text_of(b)))
        return ('<?xml version="1.0" encoding="utf-8"?><!DOCTYPE html><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="en">'
                '<head><meta charset="utf-8"/><title>%s</title></head><body>%s</body></html>') % (X(l['title']), ''.join(h))

    with zipfile.ZipFile(out, 'w') as z:
        z.writestr(zipfile.ZipInfo('mimetype'), 'application/epub+zip', compress_type=zipfile.ZIP_STORED)
        z.writestr('META-INF/container.xml', '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>', compress_type=zipfile.ZIP_DEFLATED)
        manifest = ['<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>']
        spine, toc = [], []
        for i, l in enumerate(chapters, 1):
            name = 'ch%03d.xhtml' % i
            z.writestr('OEBPS/' + name, chapter_xhtml(l), compress_type=zipfile.ZIP_DEFLATED)
            manifest.append('<item id="c%d" href="%s" media-type="application/xhtml+xml"/>' % (i, name))
            spine.append('<itemref idref="c%d"/>' % i)
            toc.append('<li><a href="%s">%s</a></li>' % (name, X(l['title'])))
        z.writestr('OEBPS/nav.xhtml', '<?xml version="1.0" encoding="utf-8"?><!DOCTYPE html><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title>Contents</title></head><body><nav epub:type="toc"><h1>Contents</h1><ol>%s</ol></nav></body></html>' % ''.join(toc), compress_type=zipfile.ZIP_DEFLATED)
        z.writestr('OEBPS/content.opf', '<?xml version="1.0" encoding="utf-8"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="id">%s</dc:identifier><dc:title>%s</dc:title><dc:creator>%s</dc:creator><dc:language>en</dc:language><dc:rights>%s</dc:rights><meta property="dcterms:modified">2026-01-01T00:00:00Z</meta></metadata><manifest>%s</manifest><spine>%s</spine></package>' % (uid, X(book['title_en']), X(book['authors']), X(book['license']), ''.join(manifest), ''.join(spine)), compress_type=zipfile.ZIP_DEFLATED)


def main():
    src, outdir = sys.argv[1], sys.argv[2]
    kinds = sys.argv[3:] or ['pdf', 'epub']
    book = json.load(open(src, encoding='utf-8'))
    os.makedirs(outdir, exist_ok=True)
    if 'pdf' in kinds:
        build_pdf(book, os.path.join(outdir, book['key'] + '.pdf')); print('pdf', book['key'])
    if 'epub' in kinds:
        build_epub(book, os.path.join(outdir, book['key'] + '.epub')); print('epub', book['key'])


main()
