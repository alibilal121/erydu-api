# Biology style rules (Grade 12) — FIXED

Reference lesson: `lesson-g12-bio-1-1-10` (Lysosomes, book p. 19). Reference code: `reference/gen.py`. Evidence: `generated/FACTS-biology-lysosomes.md`, `generated/COMPONENTS-biology.md` (HTML+CSS of every component), `generated/TYPESCALE-biology.md`, `generated/LENGTHS-biology.md`.
Everything here applies together with `../00-COMMON-RULES.md` and `../01-BLOCK-CATALOG.md`. **Language: Arabic only.** No Latin letters anywhere (gate G7).

## 1. What a Biology lesson is

A 30-minute interactive lesson on ONE textbook section. The student **watches** a 50-second animated story, **explores** three small labs, **learns** through short games inside the sections, and is **tested** at the very end. All explanation text is in text blocks; all pictures are CSS/SVG drawn in the generator.

## 2. Eligibility test (Type S = "a cell structure with a definition, a location and several functions")

The agent may build a lesson with this kit ONLY if the book section has ALL of:
(a) a definition (what it is, what surrounds it, what it contains);
(b) where it occurs;
(c) exactly **four** listed functions or roles (a, b, c, d);
(d) at least one function that is a **process with steps** that can be shown on a body or a cell (like metamorphosis);
(e) a book figure that labels **five** parts.
If any is missing or different → **STOP** (common §12.1). The owner will order a new reference type.

## 3. Fixed anatomy (top to bottom; no element may be added, removed or reordered)

| # | Element | Root class (see COMPONENTS-biology.md) | Fixed rule |
|---|---|---|---|
| 0 | Root | `<div class="ph-lesson ph-ar">` | exactly this |
| 1 | Hero | `header.ph-hero` | badge, one `h1`, one-line sub, the animated cell `.ho` (**identical in every lesson**), meta line |
| 2 | Objectives | `section.ph-objectives` | eyebrow + exactly **3** items |
| 3 | `p_intro` slot | `.ph-slot` | text block |
| 4 | Video | `section.bc` | 50 s, 6 scenes (§6) |
| 5 | Section 01 | `.ph-sec` (number badge `01`) | heading + tags, then slots `p_what`, `p_where`, `c_def`, **Lab 1**, `g_fill` |
| 6 | Section 02 | `.ph-sec` (`02`) | `p_func`, **Lab 2**, `c_trap`, `g_cat` |
| 7 | Section 03 | `.ph-sec` (`03`) | `p_meta`, **Predict box**, **Lab 3**, `c_auto`, `g_sort`, `g_drag` |
| 8 | Section 04 | `.ph-sec` (`04`) | `p_sum`, `g_flash` |
| 9 | Practice banner | `section.ph-practice` | fixed text (§4) |
| 10 | Questions | 17 slots | order in §5 |
| 11 | Closing | `footer.ph-closing` | fixed pattern (§4) |

Section tags: section 01 carries `من الكتاب` + `إضافة توضيحية` **only if** it contains an owner-approved extra; sections 02–03 carry `من الكتاب`; section 04 carries no tag.

## 4. Fixed phrases (copy verbatim) and template phrases

| Place | Text |
|---|---|
| Objectives eyebrow | `بنهاية هذا الدرس ستكون قادرًا على أن` |
| Objective 1 | `تعرّف {X} وتذكر {غشاءها/مكوّنها الرئيس} و{محتواها}` |
| Objective 2 | `تبيّن أين توجد وما وظائفها الأربع` |
| Objective 3 | `تشرح {المثال العملي} وتعرّف {مصطلح العملية}` |
| Hero badge | `الفصل {الترتيبي} · {اسم الوحدة}` (`&middot;` between) |
| Hero `h1` | the structure's name as the book prints it (with shadda if the book/owner states it) |
| Hero sub | one line, ≤ 40 chars, says what it does (e.g. `جهاز الهضم والتنظيف داخل الخلية`) |
| Hero meta (3 spans) | `30 دقيقة` · `ص {page}` · `3 تجارب و{N} نشاطًا` — **N = number of blocks that are neither `paragraph` nor `custom.callout`** (reference: 22) |
| Video label | `فيديو تفاعلي: قصة {X}` ; duration `50 ثانية` |
| Video pause aria-label | `إيقاف أو تشغيل الفيديو` |
| Video stage aria-label | `رسم متحرك يشرح عمل {X} داخل الخلية` |
| Chips (6) | `الأجزاء`, then five short nouns (≤ 14 chars) naming the scenes 2–6 (reference: `الإنزيمات`, `البلعمة`, `التنظيف`, `التحول الشكلي`, `التدوير`) |
| Section 01 title | `ما هي {X}؟` |
| Section 02 title | `ماذا تفعل {X}؟` |
| Section 03 title | the example's name (reference: `الدعموص يتحول إلى ضفدع`) |
| Section 04 title | `الخلاصة` |
| Lab 1 head | `اكتشف موقع {X} في الخلية` |
| Lab 1 hint | `اضغط على أي اسم ليضيء الجزء في الشكل؛ ويمكنك فتح أكثر من جزء معًا. الشكل ({رقم}) في الكتاب للاطلاع فقط.` |
| Lab 1 figure badge | `للاطلاع` |
| Lab 2 head | `وظائف {X}` ; hint `افتح كل وظيفة لتشاهد رسمًا صغيرًا متحركًا يشرحها.` |
| Predict head | `توقّع أولًا ثم اكتشف` ; question `ماذا يحدث لو …؟ اختر توقعك:` |
| Predict feedback openers | wrong: `ليس هذا ما يحدث.` · correct: `إجابة صحيحة!` · null option: `ليس صحيحًا.` — each followed by ONE explaining sentence |
| Lab 3 head | `مراحل {process}` ; hint `افتح المرحلة الثانية ثم الثالثة وراقب {الجسم} والخلية في المنظار المكبِّر.` |
| Practice banner | `اختبر نفسك` / `الأسئلة تأتي هنا في النهاية، بعد أن شاهدت وجرّبت` |
| Closing | `أحسنت! أنهيت درس {X}` / `الدرس التالي: {عنوان الدرس التالي من المالك}` |
| Intro last sentence | `شاهد القصة أولًا، ثم جرّب بنفسك.` |
| Callout openers | `c_def`: `التعريف في جملة:` · `c_trap`: `لا تقل إن …` · `c_auto`: `{المصطلح} = {معناه في سطر}.` |
| Summary lines | each starts with `✓ ` and is separated by `\n` (5 lines) |

## 5. Block ids, order, counts (exactly 31 blocks; `exercise_block_count` = 13; non-text blocks = 22)

**`blocks` array order:** `p_intro, p_what, p_where, c_def, p_func, c_trap, p_meta, c_auto, p_sum, g_fill, g_cat, g_sort, g_drag, g_flash, q1, q2, q3, q4, q5, q6, tf1, tf2, tf3, tf4, m1, m2, m3, g_type, g_balloon, g_speed, g_write`
**Layout slot order:** `p_intro, p_what, p_where, c_def, g_fill, p_func, c_trap, g_cat, p_meta, c_auto, g_sort, g_drag, p_sum, g_flash, q1…q6, tf1…tf4, m1, m2, m3, g_type, g_balloon, g_speed, g_write`
(Both lists are enforced by `tools/gates.py`.)

| id | type | content rule (reference length in `LENGTHS-biology.md`; allowed 60–140 %) |
|---|---|---|
| p_intro | paragraph | 4 sentences: (1) a general statement about cell work with 3 examples; (2) the question «فمن يتولى …؟»; (3) the answer naming the structure; (4) the fixed last sentence |
| p_what | paragraph | 2 sentences = book definition: what/surrounded by/contains + what the contents do |
| p_where | paragraph | 1 sentence of occurrence; optional 2nd line starting `إضافة توضيحية:` (owner-approved) |
| c_def | callout `info` | opener + one-sentence definition |
| p_func | paragraph | intro line `تنجز {X} وظائف خلوية عدة، منها:` then 4 lines `أ) … ب) … ج) … د) …` in the book's order |
| c_trap | callout `warning` | the commonest wrong idea → correction → one precise-term warning |
| p_meta | paragraph | the process example: where, what happens, the term, the larger consequence (book order) |
| c_auto | callout `tip` | `{term} = {meaning}.` |
| p_sum | paragraph | 5 `✓` lines covering: definition; role+occurrence; function a; process example; functions c+d |
| g_fill | fillBlanks | the definition sentence with exactly **3** starred words |
| g_cat | categorize | group 1 = this structure's functions (**4** items = the four functions, short); group 2 = functions of **other organelles** the student already studied in the same unit (**3** items from neighbouring book pages) |
| g_sort | sortOrder | **5** steps of the process in p_meta |
| g_drag | dragWords | one fact sentence with exactly **4** starred words + **2** extra wrong words (one is the opposite term, one is a wrong number) |
| g_flash | flashcards | **5** cards: the structure, then 4 key terms from the lesson |
| q1…q6 | quiz | roles in common §9; `answerIndex` order in the reference: 2,0,3,1,2,0 (a new lesson uses a different spread but ≥ 3 positions) |
| tf1…tf4 | trueFalse | pattern T, F, T, F; tf2 = the typical wrong location/occurrence claim; tf4 = the typical wrong claim about the structure's state after death/failure (or the equivalent in the book) |
| m1 | matching | 4 terms → meanings |
| m2 | matching | 4 functions → examples |
| m3 | matching | 4 actors/cells → processes |
| g_type | typeAnswer | asks for the process term; `answers` = the term + its no-article form + one common spelling variant; hint = a description of the term, never part of it |
| g_balloon | balloonPop | `seconds: 25`; **3** correct + **3** wrong statements (wrong = the opposite of a book fact) |
| g_speed | speedQuiz | `seconds: 45`, `lives: 3`, **5** questions, `answerIndex` spread |
| g_write | writing | prompt asks to explain the process using 3 named terms; hint says where to begin; `sample` is built only from book facts |

## 6. The video (50 s) — fixed grammar

Code: reference `gen.py` lines 64–146 (helpers + scenes), `stage()` (markup), `CAPS`, `SEG`. Windows are percentages of 50 s (÷2 = seconds). **Every lesson has these 6 scenes with these windows.**

| Scene | Seconds | Purpose | Elements (class names are fixed) | Caption fade window (%) | Chip window (%) |
|---|---|---|---|---|---|
| 1 | 0–8 | Meet the structure in its cell | cell sprite `.b-cell`; **5** copies of the structure `.b-ly1…5` popping in one by one; one label `.tg.b-tag1` with line | 1–3 in, 14–16 out | 0–16 |
| 2 | 8–16 | Zoom into its structure | large circle `.b-big`; **14** inner dots `.b-en0…13`; 2 labels (`.b-tagm` with line, `.b-tagn`) | 17–19, 30–32 | 16–32 |
| 3 | 16–26 | The key process in a real cell | big cell sprite `.b-neu`; incoming object `.b-bac`; ring `.b-vac`; traveller `.b-lyt`; label `.b-tag3` | 33–35, 50–52 | 32–52 |
| 4 | 26–33 | Housekeeping | patch `.b-patch`; focus object `.b-lyc`; **4** items `.b-it1…4` flying in; label `.b-tag4` | 53–55, 64–66 | 52–66 |
| 5 | 33–42 | The development example | body `.b-tad`, shrinking part `.b-tail`, growing part `.b-legs`; magnifier `.b-lens` with cell `.b-tc` and **10** dots `.b-ez0…9`; label `.b-tag5` | 67–69, 82–84 | 66–84 |
| 6 | 42–50 | Fate and recycling | `.b-ground`, `.b-body` (grey), **6** element dots `.b-el0…5` travelling, plant `.b-plant`; labels `.b-tag6a`, `.b-tag6b` | 85–87, 97–99 | 84–100 |

Caption rules: exactly **6**, one sentence each, 25–122 characters, each describing what is visible in its scene. Label rules: 8 labels (`tag1, tagm, tagn, tag3, tag4, tag5, tag6a, tag6b`), 7–42 characters, noun phrases. Chips: the active chip is amber (`#F59E0B`, text `#3b2100`), others translucent white.
Pause: `details.bc-pause` before `.bs`; progress bar grows right-to-left; a caption list `.bc-script` appears only with reduced motion.
**Art-bound:** scenes 1–6 are drawn for the Lysosome story. A new topic keeps this exact grammar but needs its own sprites and element styles → follow §8 (art recipes) and §9 (owner art review).

## 7. The three labs and the predict box — fixed

| Component | Structure (see COMPONENTS-biology.md) | Rules |
|---|---|---|
| **Lab 1 figure explorer** | `div.lab`: `p.lab-head`, **5** `details.pt.p1-1…p1-5` (row 1 `open`), `div.fig` (sprite background + `i.fh.h1…h5` rings + badge), `p.lab-hint` | Rows are the five parts **labelled on the book figure**, in that order, names exactly as printed. Row 1 = the lesson's structure. Each note ≤ 2 sentences. A note containing an extra begins with `<b>إضافة توضيحية:</b>`. Ring positions are percentages `left/top/width/height` of the figure. The figure is **redrawn** (never copied) and badged `للاطلاع`. |
| **Lab 2 function cards** | `div.lab`: head, **4** `details.pt` each with `.note` + `.mini`, hint | One row per function a–d. Each `.mini` is a 40 em × 16 em dark panel with ONE looping animation that starts only while the row is open. Mini recipes (the only allowed ones): **absorb** (three objects drift into the focus object, which glows), **shrink** (a part shrinks while another grows), **fade-row** (six cells fade/grey one after another), **cycle** (a dot travels body → soil → new plant). Map each function to one recipe; if none fits → STOP. |
| **Predict box** | `div.lab`: `p.lab-head`, `p.lab-q`, **3** `details.ph-det` classes `no`, `ok`, `no` in that order | Option 2 is correct; option 3 is always «لا يحدث شيء». |
| **Lab 3 stages** | `div.lab`: head, `details.pt.s1 (open)`, `.s2`, `.s3`, `div.fig3`, hint | Three stages of the example. Picture states by CSS precedence: **s3 beats s2 beats s1**. `fig3` is 16 rem high, dark, with a body, a shrinking part, a growing part and a magnifier cell whose enzyme dots spread. |

All row and chip behaviour uses only independent `details` and sibling/descendant selectors (common §4.3). Rows are `min-height:2.9rem`.

## 8. Art recipes (how every picture is drawn; exact values)

Pictures are inline SVG data-URI sprites (function `sp_*()` in `gen.py` → `uri(svg(w,h,body))`) or CSS shapes. **No text inside sprites. No filters/blur. No external images. Gradient ids inside one sprite are `a`,`n`,`m`,`l`.**

| Thing | Fill gradient (light → dark) | Outline | Notes |
|---|---|---|---|
| Cell body (animal) | `#e3f8ef → #86d3bb`, radial `cx=.4 cy=.3 r=.85` | `#2c9a83`, width 6 (cell) / 7 (figure) | blob path, 5 small `#7ec9b3` dots at opacity .55 |
| Nucleus | `#c8bcf8 → #6a55c7` | `#4a39a8`, width 4 | nucleolus circle `#3f2f98` opacity .6 |
| Mitochondrion | `#ffc07a → #e57f25` linear | `#a65a12`, width 3 | inner cristae path, same colour, width 3 |
| Rough ER | no fill; lines `#e0a24a` width 6, round caps | — | dots `#b86f1c` r 3 on the lines; **smooth ER = same lines without dots** |
| Golgi | 3–4 stacked arcs stroke `#f08a6b` width 10, round caps | — | vesicles `#f6b7a3` stroke `#e8744f` width 3 |
| **This structure (lysosome style)** | `#ffe3a8 → #f59e0b 60 % → #b45309` (CSS `.ly`) | `#7c3a06` | enzyme dots `#7c3a06`; glow ring `rgba(251,191,36,.9)` pulsing |
| Neutrophil (big cell) | `#fff0f8 → #f3a6cf` | `#c9569a`, width 5 | lobed nucleus `#6d3fc8` stroke `#4a2a9c`; granules `#c46aa6` .55 |
| Bacterium | `#d9f99d → #65a30d` | `#3f6212`, width 4 | rod `rx=18`, flagella strokes `#3f6212` |
| Tadpole body / tail / legs | body `#9bc06b → #456b2c`; tail `#5f8a3c → #b9d68a`; legs fill `#6f9a45` | `#2f4d1d` (4) | belly `#d9e7a8` .55; eye white r 11 + pupil `#1b2a10` |
| Ground / plant / element dots | ground `#6b4423 → #3b2411` with top strip `#4e8a35 → #3a6a28`; plant `#3f8a2d → #7ac255`; dots `#fbbf24`, `#38bdf8`, `#4ade80` | — | CSS shapes |
| Stage background | `radial-gradient(circle at 50% 45%,#14524d 0,#0a2f2c 55%,#05181a 100%)` | — | `.bs` |

**Defined for future lessons but NOT YET DRAWN (first use needs owner art review, §9):** chloroplast `#bbf7d0 → #22c55e`, outline `#166534`, stacked grana discs; vacuole `#dbeafe → #93c5fd`, outline `#2563eb`; plant cell wall stroke `#166534` width 9 with fill `#ecfccb → #bef264`; centriole `#fde68a`, outline `#92400e`; ribosome dots `#92400e`.
Sprite sizes (viewBox): cell 400×280, figure 600×420, big cell 220×220, small organism 140×60, tadpole body 170×110, tail 220×70, legs 150×100. Complexity: at most ~12 drawing elements per organelle.

## 9. Art review (new sprites only)

Any sprite not already in `gen.py` is a **new sprite**. The agent draws it from the table in §8, shows the owner 3 screenshots (alone, inside the scene, at 390 px) and waits for **written approval** before using it. Approved sprites are added to the kit's `reference/` by the owner.

## 10. What the agent may edit in the copied `gen.py` (frozen region map for the reference file)

| Lines (reference) | Region | Status |
|---|---|---|
| 1–11, 64–83, 358–364, 365–370 | imports, `uri/svg`, keyframe helpers `kf/win/aw/raw`, `build_css`, `slot`, `sec` | **LOCKED** |
| 12–63 | sprites `sp_*` | **ART-BOUND** (edit only with an approved sprite) |
| 85–128 | the 6 scene definitions (windows + vectors) | **ART-BOUND** (windows are locked; element lists/vectors change only with approved art) |
| 129–146 | `CAPS`, `SEG`, chips, `ON/OFF`, progress, pause rule | **LOCKED** (copy the numbers unchanged) |
| 147–185 | lab keyframes and `.pt[open]` rules, minis | **LOCKED** except the mini art |
| 186–357 | `STATIC` CSS | **LOCKED** except selectors named `.b-*`, `.ma-*`, `.mb-*`, `.mc-*`, `.md-*`, `.f-*`, `.fig .h1…h5` (ART-BOUND) |
| 371–413 | `stage()` markup and the `EXTRA` position rules | **ART-BOUND** (positions) + **CONTENT** (the 8 label texts) |
| 414–458 | `lab_parts`, `lab_funcs`, `lab_meta` | **CONTENT** only (texts), structure LOCKED |
| 459–501 | `layout()` | **CONTENT** only (the strings of §4) |
| 502–559 | `blocks()` | **CONTENT** only |
| 560–573 | assembly | **LOCKED** |

If a needed change touches a LOCKED line → STOP.

## 11. Done = all of this is true

Gates G1–G10 pass (`../02-TESTING-AND-GATES.md`); block counts equal §5; coverage map complete; every extra approved; every new sprite approved; delivery report filled; **not published**.
