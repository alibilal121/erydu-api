# Grade 12 Scientific: Physics book, structure and lesson rules

For the Physics agent (and its reviewers). Status: spec, written 2026-10-01. Everything an agent produces is a **draft** for owner review; nothing is published automatically (see `BOOK-INGESTION.md`).

**Important:** this file defines the *shape* of the book and of each lesson. It does **not** contain the real chapter list. The chapters and their order must come from the actual book's table of contents (via `book-structure-analyzer`), never from memory. If the table of contents is missing, the agent opens an issue and stops.

## 0. Quality bar: the Chemistry gold lesson (owner decision, 2026-10-02)
The general rules for every book are in `docs/agents/specs/school-lesson-style-standard.md`; the book's own chapter structure comes from its table of contents, but the lesson style is the same for all books.

The owner reviewed the first Physics pilot lesson (9 blocks, 3 kinds of exercise, a 500-character layout) and rejected it as far below the platform's existing Grade 12 Chemistry lessons. **Every Physics lesson must reach the standard of the Chemistry lesson in `examples/chemistry-g12-gold-lesson-1-1-04.json`** (read it fully before writing; it is valid JSON and passes the platform validator).

What the gold lesson has, and what is now required:
- **19 blocks, 16 different interactive types** (mystery boxes, flashcards, drag words, fill blanks, matching, categorize, hotspot, estimate, type answer, sort order, true/false, quiz, memory, balloon pop, speed quiz, writing). Minimum: 12 blocks and 6 different interactive types; aim for the gold lesson's range.
- **A hook** (a real-life question in a callout) at the start, and a **closing question that returns to the hook**.
- **A hero header** (chapter and lesson badge, title, one-line subtitle, minutes, book pages, number of activities), then **objectives** ("by the end you can ...").
- **Teaching sections** with section headings, **formulas** in their own styled element, and **a data table**.
- **Its own scoped CSS** (every rule starts with `.lesson-custom-scope`), with a mobile `@media` rule, about 4 KB of HTML and 4 KB of CSS.
- **Valid JSON.** The check: `node scripts/audit-school-lesson.js <lesson.json>` must print `RESULT: PASS`. Run it (or check each rule by hand and say so) before opening the PR; a lesson that fails is not sent for review.
- Physics content must still follow section 6 below (SI units, redrawn figures, quiz options built from real misconceptions, no copied text).

The plan and the one-lesson pilot are re-done to this bar before any other lesson is written.

## 1. Where the book sits in the platform
`stage -> grade -> branch -> subject -> term -> unit -> lesson` (tables `school_stages`, `school_grades`, `school_branches`, `school_subjects`, `school_terms`, `school_units`, `school_lessons`).

| Level | For this book |
|---|---|
| stage / grade / branch | Secondary / Grade 12 / Scientific |
| subject | Physics |
| term | semester 1 or 2, as the book divides it |
| unit | one book chapter |
| lesson | one numbered section of a chapter |

Every title exists in **English and Arabic**. Numbering matches the book (chapter 1, section 1.1, ...).

## 2. Book skeleton (what the agent plans before writing)
1. **Book record** (required, no record = no work): title, edition, subject, grade, branch, language, source, and the owner's statement of the right to use it.
2. **Chapter list** from the real table of contents: number, English and Arabic title, one-line aim, prerequisite chapters, skills taught.
3. **Per chapter:** lessons in the book's order, then an end-of-chapter review (practice only) and a chapter test.
4. **Per semester:** a mock exam, built from the lesson skills (with `school-assessment-designer`).
5. **Appendices:** formula sheet, constants and SI units, glossary (English/Arabic).
Plan first: write `docs/agents/reports/<agent>/physics-g12-plan.md` (chapters, lesson counts, skill list, figure list), get `school-qa` APPROVED, then write lessons chapter by chapter.

## 3. One lesson = one JSON file
A lesson is `content_json` with `blocks` plus an optional `layout` (HTML + CSS). See `examples/physics-g12-lesson-example.json` (validated against the real validator on 2026-10-01).

Lesson shape, in this order:
1. **Title** (heading level 1) and **objective** (one sentence: what the student can do afterwards).
2. **Explanation** in short chunks (a paragraph is 2-4 sentences).
3. **Key idea** as a `custom.callout` (kind `info` for laws and definitions, `tip` for methods, `warning` for common mistakes).
4. **Worked example(s):** given, find, formula, substitution with units, answer with units.
5. **Practice:** at least 3 interactive blocks (`custom.quiz`, `custom.trueFalse`, `custom.matching`, `custom.fillBlanks`, `custom.sortOrder` ...) with answer and explanation.
6. **Summary** (3-5 points).

### JSON rules (enforced by `validateLessonContent`, `services/school/curriculumService.js`)
- `content.blocks` is an array, max **500** blocks; the whole lesson max **1 MB**.
- Every block has a unique string `id` (`b1`, `b2`, ...) and an allowed `type`.
- `heading` / `paragraph`: `content[0].text` is a string.
- `custom.quiz`: `question`, `options` (at least 2), `answerIndex` valid index, `explanation` recommended.
- `custom.trueFalse`: `question`, boolean `answer`. `custom.matching`: at least 2 `{left,right}` pairs. `custom.flashcards`: at least 1 `{front,back}`.
- `custom.callout`: `kind` is `tip`, `info` or `warning`, plus `text`.
- `custom.image` / `video` / `audio`: `url` starts with `http://`, `https://` or `/`.
- `custom.exercise`: `exercise_id` pointing to a `school_items` row (only after the item exists).
- Allowed types: heading, paragraph, custom.image, custom.video, custom.audio, custom.exercise, custom.callout, divider, custom.trueFalse, custom.matching, custom.flashcards, custom.quiz, custom.writing, custom.dragWords, custom.fillBlanks, custom.typeAnswer, custom.categorize, custom.sortOrder, custom.memory, custom.hotspot, custom.estimate, custom.speedQuiz, custom.balloonPop, custom.mysteryBoxes, custom.answerCatcher, custom.snakeKnowledge, custom.answerCannon. Do not invent other types.

## 4. HTML rules for `layout.html`
- The layout only **arranges** blocks: put `<div data-block="b3"></div>` where block `b3` should appear. Every placeholder id must exist in `blocks`, and every block should be placed once.
- Allowed tags: div, section, article, header, footer, main, aside, nav, span, p, h1-h6, ul, ol, li, dl, dt, dd, strong, em, b, i, u, s, small, code, pre, blockquote, hr, br, img, figure, figcaption, table, thead, tbody, tr, td, th, a, details, summary, label, fieldset, legend, progress, meter. (Interactive form tags exist but are not needed.)
- **Not available:** `sup`, `sub`, `svg`, `math`, `video`, `audio`, `canvas`, `style`, `script`, `iframe` (only YouTube embeds are kept by the renderer, and the validator rejects iframes in layout), `object`, `embed`, `meta`, `link`, `base`. Anything else is stripped silently.
- Attributes allowed: class, id, dir, lang, title, alt, href, src, width, height, colspan, rowspan, data-block, aria-label, aria-labelledby, aria-expanded, aria-hidden, role, and form attributes. No `style`, no `on*` handlers, no `javascript:` URLs. Link and image URLs: http(s), mailto, tel, relative paths, `#anchor`, or `data:image/...`.
- Max **200 KB** of HTML.
- Semantic structure: one `h1` (the lesson title), headings in order, `figure` + `figcaption` for every image, `alt` text on every `img`, tables with `th`.
- Arabic text: put `dir="rtl" lang="ar"` on the element. Equations and units stay left-to-right inside it: wrap them in `<span dir="ltr">`.

## 5. CSS rules for `layout.css`
- Injected into the page head, so **every selector must start with `.lesson-custom-scope`** (the renderer's wrapper). An unscoped rule would leak into other lessons.
- Rejected outright if it contains `@import`, `expression(`, `javascript:` URLs, `data:text/html`, `behavior:` or `-moz-binding:`. Max **100 KB**.
- Use logical properties for RTL (`margin-inline-start`, `padding-inline`, `border-inline-start`), not left/right.
- Mobile first: no fixed widths over 100%, max content width about 760px, text at least 16px, line-height 1.5 or more, touch targets at least 44px.
- Contrast: body text at least 4.5:1 (WCAG 2.2 AA). Never use colour alone to carry meaning.
- Reusable class names with the prefix `ph-` (physics): `ph-lesson`, `ph-head`, `ph-section`, `ph-example`, `ph-practice`, `ph-summary`, `ph-formula`, `ph-given`, `ph-sup`, `ph-sub`.
- No animations that cannot be turned off; respect `@media (prefers-reduced-motion: reduce)`.

## 6. Physics conventions
- **SI units** everywhere, symbol and unit written together (v = 10 m/s). Units in Arabic text stay in Latin symbols.
- **Formulas** are plain text. `sup`/`sub` are not allowed, so write powers and indices with Unicode (m/s², x₁, 10⁻³) or with a styled span (`<span class="ph-sup">2</span>` plus `.lesson-custom-scope .ph-sup{vertical-align:super;font-size:.75em}`). Keep one formula per line in a `ph-formula` element.
- **Worked example format:** Given / Find / Formula / Substitution (with units) / Answer (with units and sensible significant figures).
- **Figures:** diagrams are image files (`custom.image` or `img`), never copied from the book: redraw or describe them. Each has a caption, alt text that explains what the figure shows, and a source line.
- **Quiz quality:** one clearly correct answer; every wrong option reflects a real misconception, and the explanation says which. No hint that gives the answer away. No two options that are both defensible.
- **Numbers:** use realistic values; check units and that the answer is physically sensible.
- **Rights:** write your own words and examples; short quotations only, with a page reference. No long copied passages or copied figures.

## 7. Definition of done for a lesson
1. JSON parses and passes `validateLessonContent` (no errors).
2. Every `data-block` placeholder exists in `blocks`; no block is missing from the layout (or it is intentionally unlisted).
3. HTML uses only allowed tags; CSS is fully scoped; sizes under the limits.
4. Objective, worked example, at least 3 practice blocks, summary all present.
5. Units, formulas and numeric answers checked twice.
6. Arabic and English titles present; RTL fragments marked.
7. PR opened from `agent/<id>/<topic>`, title prefix `[SCHOOL-REVIEW]`, body lists what was and was not verified.
8. `school-qa` verdict APPROVED, then the owner decides.

## 8. Who does what
| Agent | Part |
|---|---|
| book-structure-analyzer (or owner) | real chapter list from the table of contents |
| physics agent (new) | plan, then lessons chapter by chapter |
| school-skill-graph | skills and prerequisites for each chapter |
| school-assessment-designer | chapter tests and mock exams |
| school-qa | accuracy, units, RTL and learner-view review |
| book-rights-safety | originality and licence check |
| owner | approves, imports, publishes |

## 9. Open decisions for the owner
1. Which curriculum and edition (country) the book belongs to, and a copy of its table of contents.
2. Arabic-Indic or Western digits in Arabic lessons.
3. Whether a small shared stylesheet may be added to the platform itself, so lessons do not each carry their own CSS.
4. Whether LaTeX-style formula rendering may be added to the web, admin and app renderers (today formulas are plain text).
5. **Mobile app (not verified):** the web renderer draws `layout.html` + `layout.css`. The Flutter app stores a `has_custom_layout` flag, but a search of `lib/` and `pubspec.yaml` found no HTML renderer package, so it may show the plain block list instead of the custom layout. Check this before relying on the layout for app users; the blocks themselves must therefore make sense without the layout.
