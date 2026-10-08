# Lesson plan for all upcoming school lessons (owner models, 2026-10-07)

> **Update 4 (owner, 2026-10-07/08): the Lesson Style Kit is now in the repo, unchanged (Biology, Physics, plus the new Mathematics, Arabic language, English and Islamic education kits with `core/`, `NEW-KITS-COMMON-RULES.md`, `tools/gates2.py`, `tools/kit_test.mjs`): `docs/agents/lesson-style-kit/`** (README, 00-COMMON-RULES, 01-BLOCK-CATALOG, 02-TESTING-AND-GATES, Biology and Physics rules/intake/reference generators/tools). It is the owner's rule set and **wins over every other document here**; where this plan or `scripts/school/build-lesson.js` disagrees with the kit, the agent STOPS and reports the conflict (kit README section 1). Known conflicts to resolve with the owner before more lessons are built: the kit allows only 15 HTML tags and 7 attributes (`build-lesson.js` also emits `data-style`, `figure`, `figcaption`, `nav`-free but `ol` figure labels), forbids `h3`, and requires copying the reference generators instead of this builder; the kit's workflow produces a preview HTML + test log + coverage map and does not publish; the kit has Biology = Arabic only and keeps the 12-type interactive mix, while the owner later asked for lectures only; the new kits make the **50-second video with exactly 6 captions and 6 chips (gates V1–V8)** mandatory in every lesson, while the cinematic player built by `build-lesson.js` is 60 s with 5 chips. The Islamic education reference texts are **not verified** and must never be published.

> **Update 3 (owner, 2026-10-07):** lessons follow the admin "📚 Gold Examples" template (`daybook-admin/src/lib/lesson-generator.js`, style presets). `build-lesson.js` now supports `"style": "cream-aqua"` (cream/aqua/violet tokens + mobile sizes, from `daybook-admin/src/lib/lesson-css/shell.css`) — **use it for all new lessons** (`default` = the original green). The cinematic video of a lesson is never changed once the owner has seen it. Differences from the admin template that stay on purpose: (1) text is in `paragraph` blocks (not inline slots) so the coverage check can prove it equals the book; (2) output goes to the **draft** (`Lessons.setContent`), never straight to `content_json_published`: agents do not publish; (3) no `predict`/`practice`/quiz patterns while the owner wants lectures only. The template's Wikimedia-image rule conflicts with the text rules only if image *text* is copied; images must still be redrawn or open-licence (Wikimedia direct URLs with the licence noted in the lesson's source note).

> **Update 2 (owner, 2026-10-07, after reviewing the preview of `lesson-g12-bio-1-1-10`):** *lectures only* — **no practice/questions for now**. From lesson ch1-10 keep **only the style and the cinematic animated explainer** (the only feature the owner liked); the "lab" widgets (tap-to-reveal parts, predict-then-discover, mini animations) and all quiz/game blocks are **not** used. A lesson = hero (+ small cell art) → *(objectives only if the book prints them)* → cinematic explainer → book text in numbered sections (each with the "من الكتاب" tag, callouts for the book's definitions/notes) → closing footer. `build-lesson.js` now omits the practice section when the spec has no `practice`; audit lecture-only lessons with `node scripts/audit-school-lesson.js lesson.json --lecture` (skips the interactive-types requirement). Sections 1 (step 6) and 3 below describe practice and are **paused** until the owner asks for questions again. The cinematic explainer: scene library in `scripts/school/scenes/` (`meiosis`; `captions` = soft moving light for topics without a drawing); subtitles, chips and labels must be book sentences; an agent may author a new topic scene in the same format (one shared timeline with CSS variables) or use `captions`.


> **Update 2026-10-07 (owner: "use the second lesson as the example to make the task easier"):** the **single working model is lesson B, `lesson-g12-bio-1-1-10`** (it passes the audit and has every feature). Lesson A (`…1-12`) is now only a source of optional visual ideas (hero figure, comparison cards); agents do not need it. Lessons are built with the two tools in section 8 instead of hand-writing layout and CSS.

One lesson = **look of lesson A** + **features of lesson B** + **text of the printed book, word for word**.

| | Lesson A — screen style | Lesson B — features |
|---|---|---|
| Id | `lesson-g12-bio-1-1-12` (ch1-12 الفجوات, book p. ٢٢) | `lesson-g12-bio-1-1-10` (ch1-10 الجسيمات الحالة, book p. 19) |
| Measured | 15 blocks: 12 paragraph, 1 callout, 2 video; layout HTML 27 KB, CSS 22 KB; wrapper `.vacuole-lesson` | 31 blocks: 6 paragraph, 3 callout + **12 interactive types**; layout HTML 12.6 KB, CSS 68 KB; wrapper `.ph-lesson` |
| Audit | **FAIL** (0 interactive types, bar is 6) | **PASS** (12 interactive types) |
| Strength | Rich editorial look: hero + figure, chapter nav, numbered sections with cards/comparisons/sequences, video cards, summary cards, terms, source note, footer | Learning features: objectives, animated CSS "video" with subtitles/script/chips, callouts (definition/trap/tip), then a full practice set (fill blanks, categorize, sort, drag words, flashcards, 6 quizzes, 4 true/false, 3 matching, type answer, balloon pop, speed quiz, writing) |
| Weakness | No practice at all; paraphrased text, outside source, "enrichment" section | Plainer look (single column 44rem, short hero), CSS 68 KB near the 100 KB limit; paraphrased text, "إضافة توضيحية" tags, agent-written objectives |

Files in the repo (exported read-only from the live database, 2026-10-07): `docs/agents/specs/examples/biology-g12-ch1-12-style-model-lesson.json` (A) and `docs/agents/specs/examples/biology-g12-ch1-10-features-model-lesson.json` (B). Open them to copy the layout HTML/CSS and the interactive block props.

Verdict: they are complementary, neither is enough alone. A lesson has A's screen and B's practice. Details of each are in `school-lesson-model-bio-g12-ch1-12.md` (A) and below (B).

## 1. Order of every lesson (top to bottom)
1. **Hero (from A):** eyebrow `الفصل <n> · <unit> · الدرس <n>`, title = book title exactly, one-line subtitle only if the book has one, meta chips: `الكتاب · ص <from> – <to>` (real range), minutes, counts of media/activities. Figure beside it (redrawn, see rules).
2. **Chapter nav (A)** to the numbered sections.
3. **Objectives (B):** shown **only if the book prints objectives/"أهداف" for this section**, copied exactly. Otherwise omit (do not write our own).
4. **Book text sections (A's numbered sections):** the book's sub-headings become the numbered section headings (01, 02 …) in the book's order. Under each, **all the book text of that sub-section, word for word** as `paragraph` blocks, plus its lists, tables, formulas, boxes and captions. Book definitions/laws/notes/boxes use `callout` blocks (kind: definition → info, warning/note → warning, tip → tip) with the book's own wording. A's cards/comparison/sequence/anatomy layouts are used **only to arrange book text and redrawn figures**, never to add text.
5. **Animated explainer (B, optional):** the CSS animation with subtitles. Its subtitles/script are **sentences copied from the book text of this lesson**, nothing new. Skip it if the agent cannot make it faithfully.
6. **Practice (B), after all book text:** the interactive set. Minimum 6 different interactive types and 12 blocks (the audit bar); target the 12 types of lesson B. Rules in section 3.
7. **Summary (A's summary + terms):** only if the book has a summary box ("خلاصة", "ملخص") or a terms/glossary list for these pages — copied exactly, English term labels only where the book prints them.
8. **Source note (A):** shortened to book name, chapter, page range, and "figures redrawn to resemble the book; text as printed". No outside links.
9. **Footer (A):** `اكتمل شرح …` + `الدرس التالي: <next title from the book>` + back-to-top link. (Platform labels, allowed.)

## 2. Text and completeness (from `school-book-text-rules.md`, repeated because they decide everything)
- Source = the owner's PDF only. Word for word. Nothing from outside, no rewriting, no "enrichment", no tags like "إضافة توضيحية" (nothing is added, so nothing to tag; the `من الكتاب` tag is unnecessary because all text is from the book).
- **Every paragraph, list item, table, formula, box, caption and exercise of the page range is in the lesson.** Long section → split into consecutive lessons by the book's sub-headings. No dropping.
- Coverage numbers (items in PDF pages vs items in lesson) are written in the `BOOK.md` work log. Mismatch = not sent for review.
- Printing errors go to `questions.md`, never silently fixed.

## 3. Practice rules (the one place the agent writes new words)
Practice must exist (B) but it must not add facts or text from outside the book:
- Each question/statement/card is built **from a sentence of the lesson text**; the answer and the explanation use the book's wording (the `explanation` quotes the sentence, with its page).
- Wrong options are taken from the book's own contrasts (terms, numbers, lists that appear in the text) — not from invented material. Numeric distractors come from other numbers in the book pages.
- `flashcards` fronts are the book's terms, backs are the book's definitions word for word.
- `writing` prompt asks for an answer the book text supports; the `sample` answer is a copy of book sentences.
- Every interactive block carries the page it comes from (a `source` line or in the explanation). Count: at least 6 quizzes/true-false/matching in total plus the game types; the exact numbers follow the length of the book text, not a fixed quota.
- The answer key never contradicts the book. If a fact is unclear in the book, no question is made on it.

## 4. Figures
Redrawn originals that look like the book's figures: same subject, same labels/numbering, same caption **word for word**, never the scanned picture. Format as in A (inline SVG `img.diagram`, Arabic alt text that explains the figure). Each figure's source: "الشكل x، ص y". A figure the agent cannot redraw faithfully is replaced by its caption and noted in `questions.md`.

## 5. Technical (both models agree)
Valid JSON · layout placeholders `data-block` match block ids exactly · descriptive block ids (A) or short ids (B) — use **descriptive** ids · every CSS selector starts with `.lesson-custom-scope`, 2 breakpoints (A: 800/600, B: 640), `prefers-reduced-motion` rule · wrapper `dir="rtl" lang="ar"` · no scripts, no `@import`, no inline handlers · size under the platform limits (CSS 100 KB, HTML 200 KB, lesson 1 MB) · `node scripts/audit-school-lesson.js <lesson.json>` must print `RESULT: PASS`.

## 6. Decisions for the owner
1. **CSS size:** B's CSS is 68 KB of the 100 KB limit, A adds more. Recommended: one shared base stylesheet in the platform (A's look + B's component styles) so a lesson only carries its few topic colours. Without it, agents copy ~60–90 KB of CSS into every lesson. (Needs a platform change, not an agent task.)
2. **Existing lessons** (A and B themselves, and the rest of Biology/Chemistry/Physics) have paraphrased text and extra sources. Redo them under the new rules, or keep them as they are?
3. **Quiz questions** are new words by definition. Confirm that questions built only from book sentences (section 3) are acceptable under "text exactly as the book".
4. **Interactive video** (B's CSS animation): keep as optional, or drop?

## 7. Agent steps for one lesson (short)
1. Open `docs/agents/books/<grade>-<subject>/BOOK.md`; take the next lesson and its page range from section 4.1 (fill from the printed table of contents first if empty).
2. Copy the PDF text of the range into a working file (never in git), mark every item (paragraph, list item, table, formula, box, figure, exercise).
3. Build the blocks in the order of section 1 above with descriptive ids; place them with the layout from A; add B's practice per section 3.
4. Redraw figures; check the caption text.
5. Run the audit and the coverage count; add one row to the work log (pages from → to, how, coverage numbers, PR).
6. Open a PR `[SCHOOL-REVIEW]` from `agent/<id>/<topic>`; `school-qa` checks three paragraphs word for word and the coverage numbers; the owner publishes.

## 8. Tools (best practice: the machine does the layout, the agent supplies the book text)
1. **`node scripts/school/build-lesson.js spec.json lesson.json`** — builds the lesson in model B's structure (hero, optional objectives, numbered sections, practice divider, closing footer). The agent writes only `spec.json`: title, chapter label, pages, minutes, sections with the book's text (`paragraph`, or callouts `info`/`warning`/`tip` for the book's definitions/notes), the practice items (`custom.*` props exactly as in the model), next lesson title. CSS is taken from the model and reduced to the rules the lesson uses (about 3 KB instead of 68 KB), so the CSS size problem in section 6.1 is solved without a platform change. A working example: `scripts/school/example/spec.json`.
2. **`node scripts/audit-school-lesson.js lesson.json`** — must print `RESULT: PASS`.
3. **`node scripts/school/check-lesson-coverage.js --source pages.txt --lesson lesson.json`** — `pages.txt` is the book text of the pages (items separated by blank lines, copied from the PDF; never committed). It fails if any source item is missing from the lesson or if a lesson text block contains anything not in the source. It must print `RESULT: COVERAGE OK`; paste its first line (item counts) into the work log's "Text coverage" column.

Bespoke animations and "lab" widgets of lesson B (CSS-drawn figures, predict-then-discover) are optional extras an agent may add later, using only book text; the standard lesson does not need them.

Decision 6.1 (CSS size) is therefore closed. Still open: 6.2 existing lessons, 6.3 quiz wording, 6.4 animated explainer.
