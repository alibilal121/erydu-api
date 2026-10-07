# Physics style rules (Grade 12) — FIXED

Reference lesson: section **2-1** `lesson-g12-phys-1-1-03`, file `reference/section-2-1/lesson-g12-phys-1-1-03.v2-compat.json`, code `reference/section-2-1/{css.py,lay.py,gen.py}`. Evidence: `generated/FACTS-physics-2-1.md`, `generated/COMPONENTS-physics.md`, `generated/TYPESCALE-physics.md`, `generated/LENGTHS-physics.md`.
This reference was **migrated** from the live 2-1 lesson to the app-safe pattern (no `:has()`, no `<details name>`, pause button before the stage, rows instead of chips) and re-tested: **18 of 18 interaction checks PASS** at 390 px (Arabic) and no failures at 1000 px (English). The **live copy of 2-1 on the server is older** and must be re-published from this reference (owner decision).
Everything here applies together with `../00-COMMON-RULES.md` and `../01-BLOCK-CATALOG.md`.

## 1. What a Physics lesson is

A 30-minute interactive lesson on ONE textbook section: an animated 50-second story of how a device works, then hands-on labs where the student changes something and watches the picture react, learning games inside the sections, and the graded questions at the very end. Teaching text is in blocks; pictures are CSS/SVG.

## 2. Lesson types

| Type | Status | Use when |
|---|---|---|
| **L** (concept + set-up) | **Standard — fully built and tested** | (a) a device/system with ≥ 4 named parts and a labelled figure; (b) a set-up or operating process of ≥ 4 steps; (c) one quantity that can take 4 values and visibly changes the picture; (d) a standard symbol or notation; (e) no numeric calculation is required. |
| **N** (numeric) | **PILOT — composed from tested parts, never built as a whole** | as L, plus the book section contains a formula and/or a worked numerical example. §8. The first N lesson must be reviewed by the owner before more are made. |
| anything else | not covered | **STOP** |

Chapter-1 art only: the reference drawings are capacitor drawings (plates, battery, wires, charges, field, symbol). A lesson whose device is not in chapter 1 needs an **Art Request** (PHYSICS-INTAKE §5) before anything else.

## 3. Fixed anatomy of Type L (top to bottom; nothing added, removed or reordered)

| # | Element | Root class | Rule |
|---|---|---|---|
| 0 | Root | `<div class="ph-lesson ph-ar">` (Arabic) / `ph-en` (English) | exactly this; never `dir=` |
| 1 | Hero | `header.ph-hero` | badge, `h1`, sub, animated plates `.ph-art` (**identical in every chapter-1 lesson**), meta line |
| 2 | Objectives | `section.ph-objectives` | eyebrow + exactly **3** items |
| 3 | `p_intro` slot | `.ph-slot` | text block |
| 4 | Video | `section.ph-cine` | 50 s, 6 scenes (§6) |
| 5 | Section 01 | `.ph-sec` (`01`) | tag `من الكتاب`; slots `p_parts`, **Parts lab** (5 rows), `c_parts`, `g_hot` |
| 6 | Section 02 | (`02`) | tags book + extra; `p_charge`, **Process lab** (switch + 3 rows), `c_net`, `g_sort` |
| 7 | Section 03 | (`03`) | `p_face`, **Reveal panel** (`details.ph-det`), `g_drag` |
| 8 | Section 04 | (`04`) | tags book + extra; `p_field`, **Parameter lab** (4 rows), `c_field`, `g_cat` |
| 9 | Section 05 | (`05`) | `p_sym`, **Symbol lab** (no rows), `g_flash` |
| 10 | Section 06 | (`06`) | `p_sum`, `g_fill` |
| 11 | Practice banner | `section.ph-practice` | fixed text |
| 12 | Questions | 12 slots | order in §5 |
| 13 | Closing | `footer.ph-closing` | fixed pattern |

## 4. Fixed phrases (frames; the English frames are in `lay.py` next to each Arabic one and are copied the same way)

| Place | Arabic frame |
|---|---|
| Objectives eyebrow | `بنهاية هذا الدرس ستكون قادرًا على` |
| Objectives (3) | `وصف {الجهاز} وأجزائه ({الرموز})` · `شرح كيف {العملية}، ولماذا {النتيجة}` · `معرفة متى {الشرط} و{الرمز}` |
| Hero badge | `الفصل {n} · القسم {x-y}` |
| Hero sub | `شاهد، جرّب، ثم {افعلها} بنفسك` |
| Hero meta | `⏱ 30 دقيقة` · `📖 ص {page}` · `🎮 3 تجارب + {N} نشاطًا` (icons = entities of common §7.5; **N** = blocks that are neither `paragraph` nor `custom.callout`; reference 18) |
| Video label / duration | `فيديو تفاعلي: {السؤال الذي يجيبه الفيديو}؟` / `50 ث` |
| Chips (6) | `الأجزاء`, `قبل الشحن`, `التوصيل`, `الشحنات`, `المجال`, `الرمز` for chapter 1; other devices: 6 nouns ≤ 12 chars in the same roles (parts, initial state, connecting, result, field/effect, symbol) |
| Section titles | 01 `تعرّف على الأجزاء` · 02 `{افعلها} بنفسك` · 03 `لماذا {سؤال الظاهرة}؟` · 04 `{الظاهرة بين/في …}` · 05 `رمز {الجهاز}` · 06 `الخلاصة` |
| Lab heads | parts: `اضغط على كل جزء لتتعرّف عليه` · process: `شغّل {الجهاز} بنفسك` · parameter: `غيّر {المقدار} وراقب {الأثر}` · symbol: `شاهد {الأجزاء} تتحول إلى الرمز` |
| Practice banner | `اختبر نفسك` / `الأسئلة تأتي هنا في النهاية — بعد أن شاهدت وجرّبت` |
| Closing | `أحسنت! أنهيت القسم {x-y}` / `الدرس التالي: القسم {x-y} — {العنوان}` |

## 5. Block ids, order, counts (Type L: exactly 28 blocks; `exercise_block_count` = 7; non-text blocks = 18; 14 block types)

**`blocks` array order:** `p_intro, p_parts, c_parts, p_charge, c_net, p_face, p_field, c_field, p_sym, p_sum, g_hot, g_sort, g_drag, g_cat, g_flash, g_fill, q1, q2, q3, tf1, tf2, tf3, g_match, g_mem, g_type, g_speed, g_balloon, g_write`
**Layout slot order:** `p_intro, p_parts, c_parts, g_hot, p_charge, c_net, g_sort, p_face, g_drag, p_field, c_field, g_cat, p_sym, g_flash, p_sum, g_fill, q1, q2, q3, tf1, tf2, tf3, g_match, g_mem, g_type, g_speed, g_balloon, g_write` (enforced by `tools/gates.py`).

| id | type | content rule (lengths in `LENGTHS-physics.md`, 60–140 %) |
|---|---|---|
| p_intro | paragraph | what the previous section established → what this section studies → "watch, then try" |
| p_parts, p_charge, p_face, p_field, p_sym | paragraph | one book paragraph each, own words, in book order (parts+shape; how it is set up; where charges/effects sit and the net result; the field and the uniformity condition; the symbol) |
| c_parts | callout `info` | the definition in one sentence |
| c_net | callout `warning` | the commonest misunderstanding about the net result |
| c_field | callout `tip` | remember-this line (direction + condition) |
| p_sum | paragraph | 5 `✓` lines |
| g_hot | hotspot | `imageUrl` = redrawn SVG (viewBox 100×100, dark `#0c1738` background); **4** targets whose labels name parts to find (positive plate, negative plate, insulator, distance d); r 7–10 |
| g_sort | sortOrder | **5** steps of the set-up |
| g_drag | dragWords | 1 sentence, 3 starred words, 2 extra words |
| g_cat | categorize | 2 groups × 2 items (e.g. uniform / not uniform) with the numeric case stated (plate 10 cm; d 0.5 cm vs 5 cm) |
| g_flash | flashcards | **5** cards: symbol, A, d, E, +Q/−Q (symbols as printed in the book) |
| g_fill | fillBlanks | the definition with 3 starred words |
| q1, q2, q3 | quiz | roles in common §9 (reference `answerIndex` 0,1,0) |
| tf1, tf2, tf3 | trueFalse | pattern T, F, T |
| g_match | matching | **6** pairs: symbol → meaning |
| g_mem | memory | **6** pairs: Arabic term ↔ English term |
| g_type | typeAnswer | asks for a symbol; `answers` include upper and lower case |
| g_balloon | balloonPop | `seconds: 25`, 3 correct + 3 wrong |
| g_speed | speedQuiz | `seconds: 45`, `lives: 3`, 5 questions |
| g_write | writing | explain the set-up in 4–6 lines with 6 named terms; sample from book facts |

## 6. The video (50 s) — fixed grammar (code: `css.py` lines 24–69, `lay.py` `layout()` cine, `CAPS`, `SEG`)

| Scene | Seconds | Purpose | Elements (fixed class names) | Caption fade (%) | Chip window (%) |
|---|---|---|---|---|---|
| 1 | 0–8 | the two plates, labels, insulator, distance d | `.s-pl a/b`, `.s-lb`, `.s-ins`, `.s-d` | 1–3 in, 14–16 out | 0–16 |
| 2 | 8–15 | before charging (neutral ±) | `.s-ch.a/.b` (9 slots each, layer `.n`) | 17–19, 28–30 | 16–30 |
| 3 | 15–24 | connecting the battery and wires, electrons start | `.s-bat .s-tp .s-tm`, wires `.s-w1…6`, flow dots `.s-fl.t/.b` (5 each) | 31–33, 46–48 | 30–48 |
| 4 | 24–34 | charges appear one by one, glow, labels `+Q −Q` | `.s-ch … .c` (layer), `.s-glow`, `.s-q` | 49–51, 66–68 | 48–68 |
| 5 | 34–43 | the field grows from + to − | `.s-f i` (10 arrows), `.s-E` | 69–71, 84–86 | 68–86 |
| 6 | 43–50 | net charge zero and the symbol | `.s-net`, `.s-sm` | 87–89, 97–99 | 86–100 |

Captions: exactly 6, one sentence, 25–122 characters. Chips: the active chip is orange `#E8622C` with white text. Pause: `details.ph-pausebtn` BEFORE `.ph-cine-screen`; CSS `.ph-pausebtn[open] ~ .ph-cine-screen *{animation-play-state:paused!important}` (and `~ .ph-cine-bar *`, `~ .ph-chips6 *`). Stage: 60 em × 34 em, same formula as Biology. **Art-bound:** the scene elements are capacitor art; the windows and grammar are locked.

## 7. The labs (compat-safe pattern; all four are in the reference)

| Lab | DOM order (siblings) | Behaviour |
|---|---|---|
| **Parts** `.ph-lab.lp` | head, `details.pt.o1…o5` (o1 `open`), `.ph-screen` (moved above with `order:-1`) | row `oK[open] ~ .ph-screen` lights part K: ring, glow, label zoom, insulator zone, area arrows, pulsing d |
| **Process** `.ph-lab.lb` | head, `details.pt.sw` (switch), `.o1 .o2 .o3` (battery size), `.ph-screen`, hint | base = switch OPEN (lever up, no charges). `.sw[open] ~ …` = closed: level 1 (3 charges, 3 field lines). `.sw[open] ~ .o2[open] ~ …` = level 2 (6 / 7). `… .o3[open] …` = level 3 (9 / 10). A size row does nothing while the switch is open. **Later row wins (o3 > o2 > o1).** Electrons flow for a few seconds each time the level changes. |
| **Parameter** `.ph-lab.ld` | head, `details.pt.o1…o4` (o1 `open`), `.ph-screen`, hint | `oK[open] ~ .ph-screen .s-dist{--g:…}` with g = 1.8 / 3.6 / 9 / 18 em (plate 10 cm wide = 3.6 em per cm); label K visible, lower labels hidden; **later row wins**. Field lines stretch; edge arcs bulge. |
| **Symbol** | `div.ph-lab > div.ph-screen > div.s-sy` + hint | self-running 10 s loop: horizontal plates rotate −90° into the symbol; no rows. |
| **Reveal panel** | `details.ph-det > summary + .ph-det-body` | a question the student answers in their head; body has the explanation + a 5-second attraction animation. |

Row style: `.pt` (rounded row, `min-height:2.9rem`, blue gradient when open, chevron). All rules use only descendant `[open]` and `~` combinators.
**Lab roles are fixed: parts · process · parameter · symbol.** A device without one of these roles → STOP.

## 8. Type N (numeric) — PILOT composition

Type N = Type L **plus** these changes, nothing else:

| Change | Rule |
|---|---|
| Blocks | **Array order** = the Type L array with `p_example` inserted immediately after `c_field`, and `g_est` (`custom.estimate`) inserted immediately before `g_mem`. **Slot order** = the Type L slot order with `p_example` inserted immediately after `c_field` (so it comes before `g_cat`) and `g_est` immediately before `g_mem`. Total **30** blocks, `exercise_block_count` stays **7**, 15 block types. |
| `p_example` | a paragraph block; lines in this fixed order, each starting with its label: `المعطيات:` `المطلوب:` `القانون:` `التعويض:` `الجواب:`; every number has its unit; every step shown. It sits inside `<div class="ph-example"><p class="ph-example-title">مثال محلول</p>[slot]</div>`. |
| Formula | a plain-text formula line in the paragraph block (`V = kQ/r`) **plus** the decorative formula box (`ph-formula`, legacy component §9) in section 01 right after `p_parts`. The plain text is what the app shows if the layout is not drawn. |
| Table | one constants/units table `ph-table` (legacy component) at the end of section 01: columns `الرمز · المعنى · القيمة / الوحدة`; ≤ 6 rows; values exactly as in the book. |
| `g_est` | `custom.estimate` per the catalogue; the question states every given value with its unit; tolerance ≤ 5 % of the answer. |
| Tags | any content not on the book page keeps the `إضافة توضيحية` tag (the worked example numbers are an extra unless the book gives them). |
| Gate | `python3 tools/gates.py L phyn ar` (counts above). The Chrome tests for Type N do not exist yet: the agent runs `phy_test.mjs` for the unchanged labs and **views** the formula/table/example screenshots. **NOT VERIFIED as a type until the owner approves the first lesson.** |

## 9. Legacy components (from section 1-1 and the introduction) — usable ONLY in Type N, ONLY after the fixes

Catalogue with HTML+CSS: `generated/COMPONENTS-physics-legacy-1-1.md`. Components: constants table, formula box, worked example, definition card, cause-and-effect chain, bar gauge, parts strip, concept diagram, shape cards, key-terms grid, summary list. **The legacy lessons are NOT standards** (their explanation was not interactive); only these components may be taken. Required fixes before use (each is a closed change, not a choice):
1. Remove every `dir="ltr"` (the sanitizer deletes it). Put the class `ltr` on the same element instead and add this rule to the CSS once: `.lesson-custom-scope .ltr{direction:ltr;unicode-bidi:isolate}` — **untested; view the screenshot of every formula and table row**.
2. Fractions use the inline-block `ph-frac` (already so in the catalogue). Indices and powers are written with HTML entities or Unicode (`&sup2;`, `10&#8313;`, `&#8320;`), never `<sup>`/`<sub>`.
3. Remove every `style=` attribute.
4. Allowed extra tags for these components: `table thead tbody tr td th dl dt dd figure figcaption br`.

## 10. Language

Reference = **Arabic base + English (`i18n.ar`, `i18n.en`)**, same block ids and order in both. Default for Physics lessons = Arabic + English as in the reference. **If the owner orders "Arabic only", remove `i18n` and use the Biology envelope.** The Arabic scan (Latin letters) does NOT apply to Physics: Latin letters are the physical symbols (V, Q, d, A, E, k).

## 11. Art recipes (exact values; drawn with CSS in the stage)

| Thing | Value |
|---|---|
| Positive = orange `#E8622C` (`--pos`), deep `#B8431A`; negative = blue `#1F6FEB` (`--neg`), deep `#1448A3` | rule: **never swap** |
| Plates | `linear-gradient(180deg,#f6f9ff,#b3bfdc 55%,#8190b8)`, radius .5 em, shadow `0 .3em 1em rgba(0,0,0,.45)` |
| Positive charge | `radial-gradient(circle at 35% 30%,#ffc29a,#ff7a3d 55%,#c44a14)`, glow `rgba(255,122,61,.85)` |
| Negative charge / electron | `radial-gradient(circle at 35% 30%,#a9ccff,#3b86ff 55%,#1a4fb3)`, glow `rgba(59,134,255,.9)` |
| Field arrows | `#35d07f` line fading from `rgba(53,208,127,.15)`, arrowhead = CSS triangle |
| Wires | `linear-gradient(180deg,#e9efff,#9aabdc)`, .5 em thick |
| Distance bracket and labels | `#ffd166` |
| Battery | body `linear-gradient(90deg,#252d4d,#3c4876 50%,#252d4d)`, top band `#ff8a50→#e8622c`, bottom band `#4b92ff→#1f6feb` |
| Stage background | `radial-gradient(circle at 18% 8%,#22357a 0,#0c1738 55%,#080f26 100%)` + 2.5 em grid lines `rgba(255,255,255,.04)` |
| Hotspot picture | SVG 100×100 on `#0c1738`, plates `#c9d3ee`, charges `#ff7a3d` / `#3b86ff`, wires `#9aabdc`, bracket `#ffd166` |
New devices: PHYSICS-INTAKE §5 (Art Request) and owner review before use.

## 12. What the agent may edit in the copied sources

| File / lines | Region | Status |
|---|---|---|
| `css.py` 1–23, 54–70, 71–147 (helpers, chip colours, labs, pause), 149–380 (`STATIC`), 380–383 | engine, chip colours, lab rules, static CSS | **LOCKED** (except art selectors `.s-*`, `.s-sy`, `.s-dist` when approved art replaces them) |
| `css.py` 24–53 | the 6 scenes + `CAPS` + `SEG` | windows **LOCKED**; element lists ART-BOUND |
| `lay.py` | `layout()` | **CONTENT** only (strings of §4, row texts, aria-labels); structure LOCKED |
| `gen.py` 8–19 | `svg_cap()` hotspot picture | ART-BOUND |
| `gen.py` 20–125 | `blocks(lang)` | **CONTENT** only |
| `gen.py` 126–147 | isolates + assembly | **LOCKED** (extend the regex only for new sign/unit groups, with a test-log line) |

## 13. Done

Gates G1–G10 pass; counts equal §5 (or §8 for N); coverage map complete; extras approved; Art Requests answered; **not published**. Tested in desktop Chrome only until the owner checks a phone.
