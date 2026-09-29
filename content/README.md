# content/ : school lesson drafts

Drafts written by the content agents from the owner's school books. **Nothing here is published.** The owner imports a reviewed lesson into the Lesson Studio ("Paste JSON") and publishes it there.

## Never put in this folder
PDFs, page images, extracted book text, audio or video, secrets. The CI check rejects any file that is not `.json` or `.md`.

## Layout
```
content/school/<book-id>/
  book.json                one per book (rights link, grade, subject, language, status)
  STATUS.md                optional progress note
  lessons/01-name.json     one file per lesson
```
`<book-id>` is `kg-…`, `g01-…` … `g12-…` or `g13plus-…`, then a short name. Example: `g05-math-iraq`. The grade prefix lets each school stage have its own agent later.

## A lesson file
Exactly what the Lesson Studio "Paste JSON" box accepts: `{ "version": 1, "blocks": [...], "layout": { "html": "...", "css": "..." } }`. See `school/g05-example-math/` for a complete, valid example.

**Blocks** (max 500, unique `id`s): `heading`, `paragraph`, `divider`, `custom.callout` (kind tip/info/warning), `custom.image|video|audio` (url starts with http(s):// or /), `custom.trueFalse`, `custom.matching` (pairs), `custom.flashcards` (cards front/back), `custom.quiz` (options + `answerIndex`), `custom.writing`, and the school game blocks. The check uses the API's own validator, so it always matches the server.

**Layout (optional).** HTML + CSS only, no JavaScript. Place each real block with `<div data-block="BLOCK_ID"></div>`.
- Allowed tags: div, section, article, header, footer, main, aside, nav, span, p, h1-h6, ul, ol, li, dl, dt, dd, strong, em, b, i, u, s, small, code, pre, blockquote, hr, br, img, figure, figcaption, table, thead, tbody, tr, td, th, a.
- Allowed attributes: class, id, dir, lang, title, alt, href, src, data-block, width, height, colspan, rowspan. **No `style=`**: put all CSS in `layout.css`.
- No `<script>`, `<iframe>`, `<meta>/<link>/<base>`, event handlers, `javascript:` URLs, `@import` or CSS expressions. No `{{ }}` tokens.
- Every block should be placed in the layout, or learners will not see it.
- Use logical CSS (`margin-inline`, `padding-inline-start`) so Arabic right-to-left works.

## Writing rules
Follow `docs/content-team/01-author-style-guide.md` and `02-item-writing-guide.md`: one concept per question, one clear correct answer, plausible wrong answers, reading level for the grade, Arabic first-class (English and Kurdish where the book needs them). Original wording only.

## Checks
`node scripts/validate-content.cjs` runs locally and in CI (`content-validate`). It checks names, book.json, every lesson with the API validator, and the layout rules above. It cannot check facts: the independent reviewer and the owner do that.
