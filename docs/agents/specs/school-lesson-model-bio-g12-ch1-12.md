# Model lesson: Grade 12 Biology, ch1-12 "الفجوات" (owner's chosen style for ALL school lessons)

> **Read `school-book-text-rules.md` first.** The model is for the *screen style only*. Its own text is paraphrased and it cites an outside source and has an enrichment section: copy none of that. New lessons use the book's text word for word, all of it, with no outside sources and no enrichment section.

Status: **owner decision, 2026-10-07** — "check the style of this lesson, I need it exactly for all my lessons".
Model lesson: id `lesson-g12-bio-1-1-12` (code `ch1-12`, unit `ch1`, book page ٢٢), live at `https://erydu.com/school/lessons/lesson-g12-bio-1-1-12`.
Analysed from its published JSON (`content_json_published`) on 2026-10-07. Numbers below are measured, not guessed.

Every agent writes every lesson in this structure and look. Only the topic, colours of the topic, text and figures change. The book's own chapter/lesson numbering and Arabic titles still come from the printed book (see each `BOOK.md`).

## 1. What the lesson is made of
- `content_json` = `{ version, blocks, layout }`.
- **15 blocks:** 12 `paragraph`, 1 `custom.callout` (kind `tip`), 2 `custom.video`. No quiz/game blocks (see section 8).
- Block ids are **descriptive words**, not `b1…`: `opening`, `definition`, `not-empty`, `plant-size`, `cell-sap`, `animal`, `contractile-purpose`, `contractile-reading`, `contractile-video`, `food-formation`, `food-enzymes`, `food-video`, `lysosome-link`, `turgor`, `conclusion`.
- The **layout** (`layout.html` ≈ 27 KB incl. embedded diagrams, `layout.css` ≈ 22 KB) carries the whole design. The blocks hold the text; the layout places each block with `<div data-block="<id>"></div>` inside designed sections. Text lives in blocks, titles/captions/cards live in the layout.
- Wrapper: `<main class="<topic>-lesson" dir="rtl" lang="ar">` (here `vacuole-lesson`; use a short English topic word + `-lesson`).

## 2. Section order (copy exactly)
1. **Hero** `header.hero#start`: left text, right figure.
   - `span.eyebrow`: `الفصل <ordinal> · <unit title> · الدرس <number in Arabic-Indic digits>` → "الفصل الأول · الخلية · الدرس ١٢".
   - `h1` = lesson title exactly as the book; `p.hero-subtitle` = one short line; `p.hero-intro` = two short sentences.
   - `div.hero-meta` with 3 chips: `الكتاب · ص <page>` (printed book page), `<kind> · نحو <N> دقيقة`, and what media it has (e.g. "فيلمان توضيحيان").
   - `figure.hero-figure` with one diagram (`img.diagram`, alt text that explains the figure, `figcaption` with colour-key dots `span.key-dot`).
2. **Chapter nav** `nav.chapter-nav` (aria-label "أقسام درس …"): anchor links to each numbered section.
3. **Opening** `section.opening`: `span.overline` "الفكرة التي تربط الدرس", `h2` the central idea, `[data-block=opening]`; beside it `aside.path-card` "مسار الفهم" with a 3-step `ol` (bold step + one-line description).
4. **Numbered sections** `section.section.<topic>-section#id` (here 01–05). Each starts with `div.section-heading` = `span.section-number` ("01", "02"…) + `span.overline` (small kicker) + `h2`. Inside, mix these patterns:
   - `anatomy-grid` (figure + labelled parts), `growth-grid/growth-card`, `compare-grid/compare-card` (A vs B, with `diagram-note`), `intro-row` = text block + `aside.purpose-card` (diagram + h3 + one sentence), `process-row/process-card` with `span.step` (١ ٢ ٣) for a sequence, `food-ribbon` (steps joined by ← arrows `b[aria-hidden]`), a CSS-drawn mini visual (`sap-orb`, `water-state`, `turgor-cell`).
   - After the English-term-bearing text: `span.english-term dir="ltr"` with the English scientific term (small label only, Arabic stays the main content).
   - **Video card** `div.video-card`: heading (`overline` "شاهد …", `h3`, `span.duration` "٣٠ ثانية · نص عربي"), `div.film-slot[data-block=<video id>]`, `div.watch-guide` (`span.watch-label` "مسار المشاهدة" or "مفتاح الألوان" + 2 sentences telling what to look for).
   - Collapsible depth: `details.explain-more > summary` (link to a related lesson).
5. **Enrichment** `section.section.enrichment` with `span.enrichment-badge` "توسّع بصري مرتبط بالدرس": content that goes beyond the book, clearly labelled (here the turgor pressure cards).
6. **Summary** `section.summary-section#summary`: heading "خريطة الدرس" + `h2`, `div.summary-grid` of 3 `article.summary-card` (diagram, h3, `span` = the function in 3 words, one sentence), `[data-block=conclusion]`, then `div.terms` "مصطلحات الصفحة" with a `dl` Arabic term → `dd dir="ltr"` English term.
7. **Source note** `details.source-note > summary` "المرجع وحدود الرسوم": the book name, chapter, **page**, paragraph; says the figures/videos are original explanatory drawings, not microscope photos or to scale; any outside source as a link (here OpenStax) and what was taken from it.
8. **Footer** `footer.lesson-footer`: `overline` "اكتمل شرح …", `h2` a bridging sentence, `p` "الدرس التالي: <next lesson title as in the book>", and a link "العودة إلى بداية الدرس ↑" to `#start`.

## 3. Writing rules (seen in the model)
- Arabic only; 12 short paragraphs of 2–4 sentences. Concept first, then what the book says ("يعرّف الكتاب …", "يوضح الكتاب أن …"), then why it matters. No copied text; own words.
- Honest limits stated in the text/captions ("الرسم لا يمثل مراحل الذبول كلها", "ليست صورًا مجهرية").
- One central idea that ties the lesson (the opening h2), a tip callout that corrects the common misconception.
- Digits: lesson number, step numbers, durations and page in **Arabic-Indic** (١٢، ٢٢، ٣٠); section numbers "01"… Western. Equations/English terms stay LTR (`dir="ltr"`).
- Colour keys always explained near the figure (dots + words), and colour is never the only carrier of meaning.
- Cross-link neighbouring lessons by name in a `details`, not by pasting their content.

## 4. Figures and media
- 11 original SVG diagrams embedded as `<img class="diagram" src="data:image/svg+xml;base64,…" alt="…" width="600" height="420" loading="lazy">` (viewBox 600×420). Each has meaningful Arabic `alt`. Never copy the book's pictures.
- Videos: 2 original ~30-second animations, Arabic text, stored at `/api/uploads/school/<topic>-v1/<name>.mp4`, used as `custom.video` blocks with an Arabic `caption` that states what the animation shows and that time/size are illustrative. Videos are optional when an agent cannot produce them; then omit the video cards (do not leave empty slots).

## 5. Look and CSS (reuse the model's CSS; change only topic colours and the wrapper class)
- Every selector starts with `.lesson-custom-scope`. Root variables: `--ink:#133a4a; --muted:#526a74; --aqua:#228da6; --blue:#276ec7; --teal:#0c5060; --paper:#fffefa; --line:#dce8e9; --violet:#9477c7; --lime:#d8edb0; --gold:#edb78b` (topic palette; other topics pick their own 6–10 variables in the same roles).
- Font `"IBM Plex Arabic", Tahoma, Arial, sans-serif`; body 18px, line-height 1.9; `direction: rtl`; page `max-width:1080px`, padding `16px 18px 34px`, `overflow-wrap:anywhere`.
- Hero: 2-column grid `1.2fr 1fr`, dark gradient `linear-gradient(130deg,#103c59,#07565d)`, radius 36px, padding `48px 44px 28px`, h1 62px, subtitle 24px, intro 16px, meta chips 13px. Cards: rounded (≥ 20px), thin `--line` border, soft backgrounds.
- Focus styles on links/summaries (3px outline). Floating/filling animations (`vac-float`, `vac-fill`) only decorative and switched off under `@media (prefers-reduced-motion:reduce)`.
- Breakpoints: `@media (max-width:800px)` and `@media (max-width:600px)` stack grids to one column and shrink the hero.

## 6. How an agent starts a new lesson
1. Open the model (admin Lesson Studio → lesson `lesson-g12-bio-1-1-12` → export/copy JSON, or the file the owner placed in `docs/agents/specs/examples/` when available).
2. Copy the layout skeleton and CSS; rename the wrapper class; keep all class names so the CSS still applies.
3. Replace text with the new lesson (from the printed pages, own words), new blocks with descriptive ids, new diagrams.
4. Fill the lesson row in the book's `BOOK.md` work log: pages from → to, method, PR.
5. Run `node scripts/audit-school-lesson.js <lesson.json>` and report the result honestly (see section 8).

## 7. Checklist (what a reviewer ticks)
Hero with eyebrow/title/subtitle/intro/3 meta chips and a figure · chapter nav · opening + path card · 4–6 numbered sections with kicker and `section-number` · at least one comparison or sequence pattern · English-term labels · colour keys · enrichment clearly labelled (if any) · summary of 3 cards + terms list · source note with page · footer with next lesson · all Arabic `alt` texts · `dir="rtl" lang="ar"` · CSS fully scoped, two breakpoints, reduced-motion rule · valid JSON · no scripts, no inline handlers.

## 8. Conflict to decide (owner)
The model lesson has **no interactive blocks**, so today's audit (`scripts/audit-school-lesson.js`) prints **FAIL** for it: "only 0 distinct interactive block types (bar: at least 6)". The older standard (`school-lesson-style-standard.md`, gold lesson) requires ≥ 12 blocks and ≥ 6 interactive types. Both cannot be true. Until the owner decides, agents must:
- follow **this** document for look and structure, and
- say in the PR whether the lesson also contains interactive blocks, and NOT claim "audit PASS" for a lesson without them.

Options for the owner: (a) the model style replaces the gold style (then relax the audit); (b) the model style plus a practice section of interactive blocks at the end (recommended: keeps the look, restores practice); (c) keep two kinds of lessons.
