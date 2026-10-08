# Mathematics (Grade 12) — style rules (FIXED)

Reference lesson: `math/reference/math.json` (STYLE DEMONSTRATION: topic **the parabola y = a(x − h)² + k and its transformations**; page numbers illustrative; content NOT checked against the textbook or by a teacher). Reference code: `math/gen.py` (copy it; edit CONTENT only). Tests: `math/checks.json`. Applies together with `../NEW-KITS-COMMON-RULES.md` (video rules V1–V8, fixed timeline, shared engine, learned rules), `../00-COMMON-RULES.md` and `../01-BLOCK-CATALOG.md`.

## 1. What the lesson is
A 30-minute interactive lesson on ONE textbook section about a function family. The student **watches** a 50-second graph story (the curve is drawn, shifted, widened and flipped on a coordinate grid), **explores** a graph lab and a worked-example lab, **learns** through short games, and is **tested** at the end. Formulas are text; every picture is drawn in CSS/SVG by the generator.

## 2. Eligibility (the only lesson type this kit covers: **Type G (a function family with parameters, graphs and a worked example)**)
The agent may build a lesson with this kit ONLY if the book section has ALL of:
(a) a family y = f(x) with **three** parameters that move or reshape the graph;
(b) a worked example with **four** computed items (vertex, axis, intercepts…);
(c) formulas that fit on one line (no stacked fractions);
(d) a sign pitfall that students get wrong.
Anything else (including geometry figures, tables of values, statistics charts, systems of equations, trigonometric graphs, fractions displayed vertically) → **STOP**.

## 3. Fixed anatomy (top to bottom; nothing added, removed or reordered)
| # | Element | Rule |
|---|---|---|
| 0 | Root | `<div class="ph-lesson ph-ar">` |
| 1 | Hero | `header.ph-hero`: badge, `h1`, sub, art `.ha` (floating chips `a`, `k`, `h`), meta line |
| 2 | Objectives | eyebrow + exactly 3 items |
| 3 | p_intro | slot |
| 4 | Video | `section.bc` |
| 5 | Section 01 | `p_form`, `c_def`, **graph lab**, `g_fill` |
| 6 | Section 02 | `p_shift`, `c_trap`, **predict box**, `p_scale`, `c_tip`, `g_cat`, `g_drag` |
| 7 | Section 03 | `div.ph-example` wrapping `p_example`, **worked-example lab**, `g_sort` |
| 8 | Section 04 | `p_sum`, `g_flash` |
| 9 | Practice banner + 15 question slots |  |
| 10 | Closing |  |

## 4. Fixed phrases (copy verbatim; `{…}` = content)
| Place | Text |
|---|---|
| Hero badge | `الفصل {n} &middot; {الوحدة}` |
| Hero sub | one line: `اقرأ المعادلة فترى المنحنى` pattern: `{verb} … {result}` |
| Hero meta | `30 دقيقة` · `ص {page}` · `3 تجارب و{N} نشاطًا` (N = non-text blocks; reference 20) |
| Video label | `فيديو تفاعلي: {السؤال الذي يجيبه}؟` / `50 ثانية` |
| Section titles | 01 `المنحنى الأم والصورة العامة` · 02 `الانتقال والاتساع` · 03 `مثال محلول` · 04 `الخلاصة` (titles change only if the topic name does) |
| Lab heads | graph: `غيّر الأعداد وراقب المنحنى` · example: `مثال محلول: اقرأ المنحنى {formula}` |
| Predict | `توقّع أولًا ثم اكتشف`; openers `ليس هذا ما يحدث.` / `إجابة صحيحة!` / `ليس صحيحًا.` |
| Practice / closing | `اختبر نفسك` / `الأسئلة تأتي هنا في النهاية، بعد أن شاهدت وجرّبت` · `أحسنت! أنهيت درس {X}` / `الدرس التالي: {…}` |
| Intro last sentence | `شاهد القصة أولًا، ثم جرّب بنفسك.` |

## 5. Blocks — ids, order, counts (**29 blocks**, **`exercise_block_count` = 10**, non-text = 20)
**`blocks` array order:** `p_intro, p_form, c_def, p_shift, c_trap, p_scale, c_tip, p_example, p_sum, g_fill, g_cat, g_sort, g_drag, g_flash, q1, q2, q3, q4, q5, tf1, tf2, tf3, m1, m2, g_type, g_est, g_balloon, g_speed, g_write`
**Layout slot order:** `p_intro, p_form, c_def, g_fill, p_shift, c_trap, p_scale, c_tip, g_cat, g_drag, p_example, g_sort, p_sum, g_flash, q1, q2, q3, q4, q5, tf1, tf2, tf3, m1, m2, g_type, g_est, g_balloon, g_speed, g_write`
(Both enforced by `tools/gates2.py math`.)

| id | type | content rule |
|---|---|---|
| p_intro | paragraph | what the family is + why parameters matter + fixed last sentence |
| p_form | paragraph | the parent function and the general form (formulas as ⟦…⟧) |
| c_def | callout `info` | definition in one sentence |
| p_shift | paragraph | effect of the shift parameters, with the vertex rule |
| c_trap | callout `warning` | the sign trap with a worked sign check |
| p_scale | paragraph | effect of the scale parameter (narrower / wider / reflected) |
| c_tip | callout `tip` | a one-line memory rule |
| p_example | paragraph | `مثال: …` then 4 result lines, each `label: result` |
| p_sum | paragraph | 5 `✓` lines |
| g_fill | fillBlanks | 3 starred words |
| g_cat | categorize | 2 groups × 3 equations |
| g_sort | sortOrder | 5 solution steps |
| g_drag | dragWords | 3 blanks + 2 extra words |
| g_flash | flashcards | 5 cards (formula → meaning) |
| q1…q5 | quiz | q1 read the vertex · q2 direction of a shift · q3 opening direction · q4 axis of symmetry · q5 an intercept by computing |
| tf1…tf3 | trueFalse | T, F, T |
| m1 | matching | 4 equations → their vertices |
| m2 | matching | 4 parameter conditions → effects |
| g_type | typeAnswer | coordinates; `answers` list the spellings `(4,5)`, `4,5`, `(4 , 5)`, `4 , 5`, `(4،5)` |
| g_est | estimate | evaluate the function at a value; `tolerance` 0.5; unit `وحدة` |
| g_balloon | balloonPop | 3 + 3, 25 s |
| g_speed | speedQuiz | 5 questions, 45 s, 3 lives |
| g_write | writing | explain how to read direction and vertex; model answer from the lesson facts |

## 6. The video (50 s; fixed windows in `../NEW-KITS-COMMON-RULES.md` §1)
| Scene | Seconds | Elements (fixed class names) |
|---|---|---|
| 1 | 0–8 | grid + axes `.mg`; the parent curve is revealed left to right (`.cvr` width); vertex dot `.v0`; tag `y = x²` |
| 2 | 8–16 | amber copy `.cv2` slides up 6 em (= 2 units); vertex `.v2`; tag |
| 3 | 16–26 | mint copy `.cv3` slides right 9 em (= 3 units); vertex `.v3`; tag |
| 4 | 26–33 | coral copy `.cv4` slides (9 em, −6 em); vertex `.v4`; tag + vertex label `(3 , 2)` |
| 5 | 33–42 | violet `.cv5` (a = 2, narrower) then rose `.cv6` (a = −1, flipped), cross-fading at 74–76 % |
| 6 | 42–50 | summary card `.fcard`: general formula + two lines |
Reference captions (6): 1) المنحنى الأم y = x² قطع مكافئ رأسه عند (0 , 0). | 2) إضافة k = 2 تنقل المنحنى وحدتين إلى الأعلى. | 3) وطرح h = 3 داخل القوس ينقله 3 وحدات إلى اليمين. | 4) وعند الجمع بينهما يصبح الرأس عند (3 , 2). | 5) والعدد a يغيّر الاتساع، وإذا كان سالبًا انعكس المنحنى. | 6) الصورة العامة y = a(x − h)² + k: الرأس (h , k) ومحور التماثل x = h.
Reference chips (6): المنحنى الأم · انتقال رأسي · انتقال أفقي · الجمع بينهما · الاتساع والاتجاه · الصورة العامة
Caption rule: one sentence each, 25–122 characters, describing what is visible in its scene. Label rule: short noun phrases (≤ 42 characters).

## 7. Labs and the predict box (all rows are independent `<details>`; later row wins)
| Component | Rule |
|---|---|
| Graph lab `.lab.gl` | 7 rows in this order: `a2` (a = 2), `ah` (a = ½), `an` (a = −1), `h3`, `hm`, `k2`, `km`. Layers `.l-a1 .l-a2 .l-ah .l-an` inside `.gw`; `--hx`/`--ky` custom properties (3 em per unit) move the whole group; **later row wins** inside each group (a, h, k are independent groups, so they combine). |
| Worked-example lab `.lab.ws` | 4 rows `s1`…`s4` light overlays on the fixed curve: vertex dot + label, dashed axis, y-intercept dot + label, two x-intercept dots + labels |
| Predict box | 3 options (wrong, correct, wrong); option 2 correct |

## 8. Art recipes (exact; no other colours or shapes)
- Coordinate grid: stage child `.mg` 36 em × 30 em at (12 em, 2 em); lines every **3 em = 1 unit**; origin at (18 em, 18 em) inside the grid (6 units from the left, 6 up, 4 down).
- Curves are **generated sprites** `curve(a, colour)` in `gen.py`: polyline of y = a x², 720 × 720 viewBox, 30 px per unit, stroke 6, round caps. Colours: parent `#E0E7FF`, amber `#FBBF24`, mint `#34D399`, coral `#FB7185`, violet `#C4B5FD`, rose `#F472B6`. Other functions need an **Art Request**.
- Vertex dots 1.6 em, white or the curve colour, soft glow. Formula tags `.tg.ltx` (left-to-right text). Axis lines `rgba(255,255,255,.75)`, labels `x`, `y` italic Georgia 1.7 em in an inner `<b>`.
- Hero art: parabola sprite + three floating chips `a`, `k`, `h` (`#FDE68A`).

## 9. Subject rules
1. **Formula marks.** Write every formula as `⟦…⟧` in the source strings; `A()` turns it into U+2066…U+2069 for blocks and `Hh()` into `<span class="ltr">` (with `<` `>` `&` escaped) for layout. No mark may remain (gate G3).
2. Minus is U+2212 `−`; powers use Unicode `² ³`; roots use `√`; fractions are written `½` or `a/b` in line. Western digits only.
3. Latin letters are allowed only as variables and function names; all prose is Arabic.
4. Every number in a lesson is **recomputed by the agent** (vertex, intercepts, evaluations) and the calculation is written in the delivery report; the teacher check covers the worked example.
5. Sign pitfalls (inside vs outside the bracket) always get a `warning` callout AND a predict box.
6. A new function family (e.g. cubic, absolute value) needs a new curve sprite → Art Request.

## 10. What the agent may edit in the copied `gen.py`
| Part of `gen.py` | Status |
|---|---|
| imports, `THEME(...)`, `C.Movie()` calls to `finish()`, `C.css/C.write` at the bottom | **LOCKED** |
| `ART` (CSS string) | **ART-BOUND**: unchanged unless approved art replaces it; lab rules (`lab_css`) LOCKED in structure |
| scene lines `M.aw(...)` / `M.raw(...)` | **ART-BOUND**: the **windows (numbers) are LOCKED**; element lists change only with approved art |
| `stage()` and the lab functions | **CONTENT** (texts, aria-labels) + ART-BOUND (positions); structure LOCKED |
| `blocks()` | **CONTENT** only |
| `layout()` | **CONTENT** only (strings of §4) |
If a needed change touches a LOCKED part → **STOP**.

## 11. Done
`tools/gates2.py` prints `ALL GATES PASS`; `kit_test.mjs` all `PASS` at 390 and 1000 (reference counts: 28); screenshots viewed; coverage map complete; every extra («إضافة توضيحية») approved by the owner; delivery report filled (`02-TESTING-AND-GATES.md` §5); **not published**.
