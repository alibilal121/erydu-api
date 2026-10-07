#!/usr/bin/env python3
"""Build a PDF and an EPUB edition from a book JSON written by fetch_free_books.py.

Usage: make_editions.py BOOK.json OUTDIR [pdf] [epub]
The PDF is typeset with xelatex (chapters, table of contents, PDF outline); the EPUB is a plain EPUB 3 package.
Both carry the licence and attribution page.
"""
import html, json, os, re, subprocess, sys, tempfile, uuid, zipfile

TEX_SPECIAL = {'\\': r'\textbackslash{}', '&': r'\&', '%': r'\%', '$': r'\$', '#': r'\#', '_': r'\_', '{': r'\{', '}': r'\}', '~': r'\textasciitilde{}', '^': r'\textasciicircum{}'}


def tex(s):
    return ''.join(TEX_SPECIAL.get(c, c) for c in s)


def text_of(b):
    return ' '.join(c.get('text', '') for c in b.get('content', []))


def lessons_of(book):
    return [l for l in book['lessons'] if l['title'] != 'License and attribution'], [l for l in book['lessons'] if l['title'] == 'License and attribution']


def build_pdf(book, out):
    body, lic = lessons_of(book)
    parts = [r'''\documentclass[11pt,a4paper]{book}
\usepackage[margin=25mm]{geometry}
\usepackage{fontspec}
\usepackage{fancyvrb}
\usepackage{enumitem}
\usepackage[hidelinks,bookmarks=true]{hyperref}
\setlength{\parindent}{0pt}\setlength{\parskip}{0.8em}
\sloppy
''']
    parts.append(r'\title{%s}\author{%s}\date{}' % (tex(book['title_en']), tex(book['authors'])))
    parts.append(r'\begin{document}\maketitle' + '\n' + r'\tableofcontents')
    for l in body:
        parts.append(r'\chapter{%s}' % tex(l['title']))
        for i, b in enumerate(l['blocks']):
            t = b['type']
            if t == 'heading':
                if i == 0 and text_of(b).strip() == l['title'].strip():
                    continue
                lvl = int(b.get('props', {}).get('level', 2))
                parts.append((r'\section*{%s}' if lvl <= 2 else r'\subsection*{%s}') % tex(text_of(b)))
            elif t == 'paragraph':
                parts.append(tex(text_of(b)) + '\n')
            elif t == 'bulletList':
                parts.append(r'\begin{itemize}[noitemsep]' + ''.join(r'\item ' + tex(x) + '\n' for x in b.get('items', [])) + r'\end{itemize}')
            elif t == 'code':
                code = text_of(b).replace('\\end{Verbatim}', '')
                parts.append(r'\begin{Verbatim}[fontsize=\footnotesize,breaklines=true,frame=single]' + '\n' + code + '\n' + r'\end{Verbatim}')
    parts.append(r'\chapter*{License and attribution}\addcontentsline{toc}{chapter}{License and attribution}')
    parts.append(tex('Title: %s' % book['title_en']) + '\n\n' + tex('Authors: %s' % book['authors']) + '\n\n' + tex('Source: %s' % book['source_url']) + '\n\n' + tex('License: %s (%s)' % (book['license'], book['license_url'])) + '\n\n' + tex('Reformatted for Erydu.'))
    parts.append(r'\end{document}')
    with tempfile.TemporaryDirectory() as d:
        src = os.path.join(d, 'book.tex')
        open(src, 'w', encoding='utf-8').write('\n'.join(parts))
        for _ in range(2):
            r = subprocess.run(['xelatex', '-interaction=nonstopmode', '-halt-on-error', 'book.tex'], cwd=d, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, universal_newlines=True, timeout=600)  # Python 3.6 on the server
            if r.returncode != 0:
                print(r.stdout[-1500:]); raise SystemExit('xelatex failed')
        os.replace(os.path.join(d, 'book.pdf'), out)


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
