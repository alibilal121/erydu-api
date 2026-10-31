# 00 — Common rules (Biology and Physics)

Words: **MUST** and **MUST NOT** are absolute. **STOP** means: stop work, write down the exact question, send it to the owner, wait.

## 1. The two master rules

**1.1 No-decision rule.** The agent MUST NOT choose anything about layout, colours, sizes, wording style, counts, order, animation, interaction pattern or question style. Every such choice is already fixed in this kit. If a choice is missing, STOP (section 12).

**1.2 Closed-world rule.** The agent MAY use only what already exists in the reference lesson of the subject:
- the HTML tags, attributes, class names and CSS properties listed in section 3;
- the block types and block props shown in `01-BLOCK-CATALOG.md`;
- the sprites and component code in the reference generator.
Anything else is forbidden, even if it looks harmless or "better". New ideas go to the owner as a proposal, never into a lesson.

## 2. Platform facts (what the platform enforces; verified unless marked NOT VERIFIED)

| Fact | Source |
|---|---|
| 27 block types are accepted by the API validator (list in `01-BLOCK-CATALOG.md` §1). Four more (`imageChoice`, `labelDiagram`, `markWords`, `oddOneOut`) are drawn by the web renderer but REJECTED by the validator: never use them. | read in `curriculumService.js` |
| Limits: 500 blocks, 1 MB JSON, layout HTML 200 KB, layout CSS 100 KB. Reference sizes: Biology 100 KB JSON, CSS 68 KB; Physics 2-1 262 KB JSON, CSS 53 KB. | platform spec |
| Layout HTML MUST NOT contain `script`, `iframe`, `object`, `embed`, `meta`, `link`, `base`, `on*=` handlers, `javascript:` URLs. | validator |
| The web renderer sanitises the layout HTML with DOMPurify and an allow-list. Tested with the app's own settings: the attributes **`type`, `dir`, `lang`, `style` are removed** (so radio buttons, `dir=` and `style=` never work). | test run on 2026-10-03 |
| Layout CSS is injected into the page: every rule MUST start with `.lesson-custom-scope`. The platform audit rejects keyframe percentages that are not whole numbers (`12.5%`). | audit script |
| `exercise_block_count` counts ONLY `custom.quiz`, `custom.trueFalse`, `custom.matching`, `custom.exercise`. No other block type counts. | `curriculumService.js` |
| The mobile (Flutter) app code was not available. Whether it draws the custom layout at all is **NOT VERIFIED**. Rule 4.1 protects the lesson either way. | — |
| Students use BOTH the website and the app. | owner |

## 3. Closed-world lists (union of the two reference lessons)

**HTML tags (15):** `div section header footer span p h1 h2 ul ol li b i u em details summary`.
Only the Physics legacy components (Physics RULES §9) add: `table thead tbody tr td th dl dt dd figure figcaption br`.

**HTML attributes (7):** `class`, `data-block`, `role`, `aria-label`, `aria-hidden`, `aria-live`, `open`.
(`data-i` appears once in the Biology reference; do not copy it into new lessons — it does nothing.)

**Exactly one `h1`** (the hero title). Section titles are `h2`. No `h3`.

**CSS properties (97 incl. custom properties):** the list is printed by script in `*/generated/FACTS-*.md` ("tokens") and is the set of properties appearing in the reference CSS. A property that does not appear there MUST NOT be used.

**CSS features forbidden everywhere (not in the references on purpose, because older app browsers may not support them):** `:has()`, `<details name="…">`, `@property`, `@container`, `animation-timeline`, `aspect-ratio`, `@import`, `url(http…)`, `expression()`, `backdrop-filter`, `clip-path`, CSS nesting, `:is()`, `:where()`, `@layer`, `color-mix()`, `subgrid`. Use the padding-bottom trick (`padding-bottom:70%`) instead of `aspect-ratio`.

**Images:** there are NO external images. Every picture is either CSS shapes or an inline SVG data-URI **sprite defined in the generator** (`url("data:image/svg+xml,…")`). Photos and icon fonts are forbidden. Emoji: **Biology uses none; Physics uses only the nine listed in §7.5.**

## 4. Compatibility rules (web + app)

4.1 **Core explanation lives in blocks.** All teaching text is in `paragraph` and `custom.callout` blocks, placed into the layout through `<div class="ph-slot"><div data-block="ID"></div></div>`. The layout adds structure, pictures and interactions only. Reason: if the app does not draw the layout, the lesson still teaches.

4.2 **Direction by class, not by attribute.** The root is `<div class="ph-lesson ph-ar">` (Biology and Physics Arabic) or `ph-en` (Physics English). Never write `dir="…"`. Mixed Latin/number text is protected with Unicode isolates (§7.4), not with `dir`.

4.3 **Interactions use independent `<details>` only.** Every interactive control is `<details><summary>…</summary>…</details>`. Each one opens and closes by itself. Highlights are produced with the sibling selectors `.row[open] ~ .figure …` or `.row[open] .child …`, with the figure placed AFTER the rows in the HTML and moved up with `order:-1` in a flex column. When several rows are open at once, the **later row in the HTML wins** (document the order in the CSS comment).

4.4 **Default state = readable.** With animation switched off (`prefers-reduced-motion`, or no animation support) the page MUST show the finished picture and all text: base CSS shows the FINAL state; the animation hides then reveals. The video's captions are also printed as an ordered list (`.bc-script` / `.ph-script`) that is shown when motion is reduced.

4.5 **Touch targets** are at least `2.75rem` high (reference: `min-height:2.9rem`). Text inside drawings is at least 11 px on a 360 px phone: the stage uses `font-size:min(calc((100vw - 4.2rem)/60),.66rem)` and text elements are at least `1.9em`.

4.6 **No horizontal scroll** at 360 px width. Test: `document.documentElement.scrollWidth <= innerWidth`.

## 5. Animation engine (fixed; same numbers in every lesson)

| Item | Value |
|---|---|
| Video length | **50 s**, loops. 1 % of the timeline = 0.5 s. |
| Easing | `cubic-bezier(.25,.8,.25,1)` for scene elements; `linear` for the progress bar; `ease` for captions. |
| Keyframes | Whole-number percentages only. Helper `win(name, in_start, in_end, out_start, out_end, from_css, to_css)` produces: hidden → visible → hold → hidden. |
| Scenes | **6**, windows in seconds (Biology and Physics differ; see subject RULES). |
| Captions | 6, one per scene, fade windows listed in subject RULES. |
| Chapter chips | 6 small labels under the video; each highlights during its scene (colours in subject RULES). |
| Progress bar | `transform:scaleX(0→1)` over 50 s. |
| Pause | `<details class="…pause"><summary aria-label="إيقاف أو تشغيل الفيديو"></summary></details>` placed **before** the stage in the HTML. CSS: `.pause[open] ~ .stage *{animation-play-state:paused!important}` (and the same for subtitles, bar and chips). The icon is drawn with CSS (two bars / a triangle); no text glyphs. |
| Stage | 60 em × 34 em, `direction:ltr`, text children `direction:rtl`. |
| Reduced motion | `@media (prefers-reduced-motion:reduce)`: animations and transitions off, subtitles hidden, script list shown. |
| Loops inside minis | 5–7 s, `ease-in-out`, start only while their `<details>` is open (`.row[open] .mini-part{animation:…}`). |

## 6. Colour, size, spacing

Tokens, type scale, radii and shadows are fixed per subject and printed from the real CSS in `*/generated/TYPESCALE-*.md`. The agent copies the CSS from the reference generator; it never types a colour or a size by hand.

## 7. Arabic typography and text

7.1 **Font stack (verbatim, per subject).** Biology: `"IBM Plex Sans Arabic","Noto Sans Arabic","Noto Naskh Arabic","Segoe UI",Tahoma,Arial,sans-serif`. Physics: `"IBM Plex Sans Arabic","IBM Plex Sans",system-ui,sans-serif`. Do not import fonts.
7.2 **Base size (per subject).** Biology: body `1.04rem`, `line-height:2` (paragraph slots `1.04rem`/`2.05`), `h2` `1.4rem`. Physics: body `1rem`, `line-height:1.85` (paragraph slots `.99rem`/`1.9`), `h2` `1.22rem`. Titles `font-weight:800`. **No `letter-spacing` anywhere** (it breaks Arabic joining; gate checks). **No italics on Arabic text** (Physics italics are only on Latin variables such as *V*, *Q*).
7.3 **Digits:** Western digits only (0–9). Arabic-Indic digits (٠–٩) are forbidden; the scan in `02-TESTING-AND-GATES.md` fails on them.
7.4 **Isolates:** in Arabic text, any Latin symbol group next to a sign or a unit is wrapped in the isolates U+2066 … U+2069, otherwise it displays reversed (`+Q` shows as `Q+`, `10 cm` as `cm 10`). The generator already applies this with these exact expressions, which MUST be kept:
```python
re.sub(r'([+\u2212]\d?Q|\d+(?:\.\d+)?\s?cm)', '\u2066\\1\u2069', text)
```
   For any NEW sign/unit pattern a lesson needs, extend the expression in the generator (both `isoc` for blocks and `isoh` for layout) and add a line to the test log.
7.5 **Symbols and emoji.** `✓` is allowed at the start of summary lines (both subjects). **Biology: no emoji at all.** **Physics: emoji only as HTML entities and only in the places the reference uses them** — hero meta (`&#9201;` `&#128214;` `&#127918;`), lab-head icons (`&#128269;` `&#128267;` `&#128207;` `&#128260;`), tags (`&#128214;` `&#128161;`), practice banner (`&#127919;`). No emoji inside text blocks.
7.6 **Spelling:** correct Arabic spelling with hamza (الإنزيمات, الأحياء). Do not copy the textbook's printing shortcuts. Technical terms follow the textbook's wording.

## 8. Content rules

8.1 **Book fidelity.** Every statement of the book section is covered and no statement contradicts it. The intake spec numbers each book statement (B1, B2, …) and the delivery includes a coverage map B→block/section.
8.2 **Own words.** All sentences are original. No copying of sentences, dialogues, exercises or figures from any book. Terms follow the book.
8.3 **Tags.** Each section carries `<span class="ph-tag book">من الكتاب</span>`; if the section contains anything not on the book page it also carries `<span class="ph-tag extra">إضافة توضيحية</span>` and that sentence in the block starts with «إضافة توضيحية:». The owner approves every extra in the spec **before** generation.
8.4 **Figures.** A figure marked «للاطلاع» in the book is shown but NEVER asked about in any graded block.
8.5 **No placeholders, no "lorem", no hints that give the answer away** (e.g. a `typeAnswer` hint must not contain half the answer).
8.6 **Science check.** Anything not on the book page (extras, distractors) must be correct; if unsure, remove it or STOP.

## 9. Question rules (fixed ladder)

| Item | Rule |
|---|---|
| `custom.quiz` | exactly 4 options; one correct; `answerIndex` is NOT always the same position (spread across 0–3); every quiz has an `explanation` (one sentence). Distractors are wrong ideas students really hold, taken from the book's own terms. |
| `custom.trueFalse` | statements true/false in the order **T, F, T, F** (Biology) — Physics: **T, F, T**. A false statement is the exact negation of a book fact, never a trick. |
| `custom.matching` | exactly 4 pairs (Physics matching: 6). Both sides short (≤ 6 words). |
| Question roles (fixed, taken from the references) | **Biology:** q1 structure fact (e.g. the membrane) · q2 number fact (e.g. how many enzymes) · q3 where it occurs · q4 the cause behind the worked example · q5 the mechanism of that example · q6 the NAME of the process, with the other process names as distractors. **Physics Type L:** q1 how the set-up is made/charged · q2 the sign or value on a named part · q3 the condition for the key approximation. Questions are about the book section only. |
| Order | The fixed order of slots in the subject RULES. Graded questions come LAST, after the "اختبر نفسك" banner. Learning games sit inside sections. |
| Counts | `exercise_block_count` = Biology **13** (6 quiz + 4 trueFalse + 3 matching); Physics Type L **7** (3 + 3 + 1). |

## 10. Verification gates (all must pass; details in `02-TESTING-AND-GATES.md`)

G1 platform audit script PASS · G2 local audit PASS · G3 sanitizer test: no element or attribute lost · G4 Chrome interaction tests all PASS at 390 px and 1000 px · G5 no console errors · G6 no horizontal scroll · G7 Arabic-only / digits scan (Biology) · G8 block counts equal the subject's fixed counts · G9 coverage map complete · G10 owner approved every «إضافة توضيحية».

## 11. Delivery and publishing

The agent delivers to the owner: the lesson JSON, a preview HTML, the test log, the coverage map and the list of extras. The agent **never publishes**, never edits another lesson, never edits the database, and never merges a pull request. Publishing is done only when the owner says so, after a database backup. File names: `lesson-<id>.json`, `lesson-<id>-preview.html`.

## 12. STOP list — the agent MUST stop and ask the owner when

1. The book section is not of the kit's lesson type (Biology Type S / Physics Type L or N).
2. A sprite, figure, table or formula component the spec needs does not exist in the kit (send an Art Request).
3. The content does not fit the fixed counts (more than 3 callouts needed, more than 5 figure parts, more than 4 functions, etc.). Splitting a section into two lessons is the owner's decision.
4. A book statement seems scientifically wrong or ambiguous.
5. Any rule in this kit conflicts with another rule, with a reference file, or with the platform.
6. A test fails and the fix would need a technique not in the references.
7. The owner's instruction contradicts this kit.
8. The agent is tempted to improve, shorten, rename or "clean up" anything in the reference code.
