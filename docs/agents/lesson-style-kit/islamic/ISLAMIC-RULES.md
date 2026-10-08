# Islamic education (Grade 12) — style rules (FIXED)

Reference lesson: `islamic/reference/islamic.json` (STYLE DEMONSTRATION: topic **الصدق (an ethics lesson built on one verse and one hadith)**; page numbers illustrative; content NOT checked against the textbook or by a teacher). Reference code: `islamic/gen.py` (copy it; edit CONTENT only). Tests: `islamic/checks.json`. Applies together with `../NEW-KITS-COMMON-RULES.md` (video rules V1–V8, fixed timeline, shared engine, learned rules), `../00-COMMON-RULES.md` and `../01-BLOCK-CATALOG.md`.

## 1. What the lesson is
A 30-minute interactive lesson on ONE value or ruling from the textbook. The student **watches** a calm geometric 50-second story (verse card, key word, a tree of fruits, the hadith card, the three kinds), **explores** a verse-word lab, a fruits lab and a kinds lab, and is tested at the end. **Arabic only. No picture of any person or living being.**

## 2. Eligibility (the only lesson type this kit covers: **Type V (a value lesson: one verse, one hadith, its fruits, its kinds)**)
The agent may build a lesson with this kit ONLY if the book section has ALL of:
(a) **one** Quran verse and **one** hadith taught in the section (both supplied verbatim in `sources.json`);
(b) three or more **fruits/results** named in the text;
(c) three **kinds or levels**;
(d) practical behaviours the student can classify.
Anything else (including fiqh rulings with differences between schools, seerah/biography stories, tajweed and recitation, memorisation drills, history lessons) → **STOP**.

## 3. Fixed anatomy (top to bottom; nothing added, removed or reordered)
| # | Element | Rule |
|---|---|---|
| 0 | Root | `<div class="ph-lesson ph-ar">` |
| 1 | Hero | badge, `h1`, sub, art `.ha` (two rotating gold squares), meta |
| 2 | Objectives | 3 items |
| 3 | p_intro | slot |
| 4 | Video | `section.bc` (stage has the geometric pattern) |
| 5 | Section 01 | verse card `.vcard` (layout) + `p_ayah`, `c_def`, **verse lab**, `p_meaning`, `g_fill` |
| 6 | Section 02 | hadith card `.vcard` + `p_hadith`, `c_tip`, `p_fruits`, **fruits lab**, `g_cat` |
| 7 | Section 03 | `p_kinds`, **predict box**, **kinds lab**, `c_trap`, `g_sort`, `g_drag` |
| 8 | Section 04 | `p_sum`, `g_flash` |
| 9 | Practice banner + 14 question slots |  |
| 10 | Closing |  |

## 4. Fixed phrases (copy verbatim; `{…}` = content)
| Place | Text |
|---|---|
| Hero badge | `الوحدة {n} &middot; {اسم الوحدة}` |
| Hero sub | three nouns: `آية وحديث وثمار` pattern |
| Hero meta | `30 دقيقة` · `ص {page}` · `3 تجارب و{N} نشاطًا` (N = 19) |
| Video label | `فيديو تفاعلي: قصة {القيمة}` / `50 ثانية` |
| Section titles | `آية كريمة` · `حديث شريف وثمار {X}` · `أنواع {X}` · `الخلاصة` |
| Card tags | `آية كريمة` / `حديث شريف` (small gold pill) |
| Verse sentence | `قال الله تعالى: ﴿{النص}﴾ ({السورة}، الآية {n}).` |
| Hadith sentence | `وقال النبي صلى الله عليه وسلم: «{النص}» ({المصدر}).` — **always spell out** `صلى الله عليه وسلم`; never the single glyph |
| Lab heads | `تأمّل كلمات الآية` · `اقطف ثمار {X}` · `أنواع {X}` |
| Predict | a behaviour situation; options: the wrong denial, **the right action**, a wrong blame; openers as in Mathematics |
| Practice / closing / intro | same as Mathematics |

## 5. Blocks — ids, order, counts (**29 blocks**, **`exercise_block_count` = 10**, non-text = 19)
**`blocks` array order:** `p_intro, p_ayah, c_def, p_meaning, p_hadith, c_tip, p_fruits, p_kinds, c_trap, p_sum, g_fill, g_cat, g_sort, g_drag, g_flash, q1, q2, q3, q4, q5, tf1, tf2, tf3, m1, m2, g_type, g_balloon, g_speed, g_write`
**Layout slot order:** `p_intro, p_ayah, c_def, p_meaning, g_fill, p_hadith, c_tip, p_fruits, g_cat, p_kinds, c_trap, g_sort, g_drag, p_sum, g_flash, q1, q2, q3, q4, q5, tf1, tf2, tf3, m1, m2, g_type, g_balloon, g_speed, g_write`
(Both enforced by `tools/gates2.py islamic`.)

| id | type | content rule |
|---|---|---|
| p_intro | paragraph | a human hook + what the lesson reflects on + fixed last sentence |
| p_ayah | paragraph | the verse sentence **built from `sources.json`** |
| c_def | callout `info` | definition of the value |
| p_meaning | paragraph | what the verse commands, from the textbook's explanation |
| p_hadith | paragraph | the hadith sentence **built from `sources.json`** |
| c_tip | callout `tip` | the chain of the hadith in one line |
| p_fruits | paragraph | the fruits named in the text |
| p_kinds | paragraph | the three kinds with a short description each |
| c_trap | callout `warning` | "do not think X alone is enough" |
| p_sum | paragraph | 5 `✓` lines |
| g_fill | fillBlanks | the definition (NOT the verse), 3 starred words |
| g_cat | categorize | 2 groups × 3 behaviours (right / wrong) |
| g_sort | sortOrder | 4 steps of a right action |
| g_drag | dragWords | meaning sentence in **own words**, 3 blanks + 2 extras |
| g_flash | flashcards | 5 concepts |
| q1…q5 | quiz | q1 the meaning · q2 what the verse calls us to · q3 what the hadith says follows · q4 an example of a kind · q5 a fruit |
| tf1…tf3 | trueFalse | T, F, T |
| m1 | matching | concept → meaning |
| m2 | matching | kind → example |
| g_type | typeAnswer | one word from the lesson; hint = a description |
| g_balloon, g_speed | balloonPop, speedQuiz | as in the other kits |
| g_write | writing | a life situation + its fruit |

## 6. The video (50 s; fixed windows in `../NEW-KITS-COMMON-RULES.md` §1)
| Scene | Seconds | Elements (fixed class names) |
|---|---|---|
| 1 | 0–8 | verse card `.vc` (text from `sources.json` + reference) |
| 2 | 8–16 | gold key-word chip `.kw` + meaning tag `.mn` |
| 3 | 16–26 | tree: trunk `.tr` grows, crown `.cr`, three gold fruits `.fr1…3` with labels `.f1…3` |
| 4 | 26–33 | hadith card `.hc` |
| 5 | 33–42 | three abstract icons `.ic1…3` (speech bubble, tick, ring + dot) with labels |
| 6 | 42–50 | summary card `.sum` |
Reference captions (6): 1) آية كريمة تأمر بصحبة الصادقين. | 2) الصادقون هم أهل الصدق في القول والعمل. | 3) وللصدق ثمار طيبة: البر والجنة وثقة الناس. | 4) وفي الحديث الشريف: الصدق يهدي إلى البر، والبر يهدي إلى الجنة. | 5) وللصدق ثلاثة أنواع: صدق القول وصدق العمل وصدق النية. | 6) الصدق منجاة، فلنكن من الصادقين.
Reference chips (6): الآية · الكلمة · الثمار · الحديث · الأنواع · الخلاصة
Caption rule: one sentence each, 25–122 characters, describing what is visible in its scene. Label rule: short noun phrases (≤ 42 characters).

## 7. Labs and the predict box (all rows are independent `<details>`; later row wins)
| Component | Rule |
|---|---|
| Verse lab `.lab.lv` | 4 rows `w1…w4` (key words, in verse order); each lights its word in the verse figure (`.vw.w1…w4` get a gold glow). The verse in the figure is built from the same `sources.json` text. |
| Fruits lab `.lab.lf` | 3 rows `k1…k3`: the matching fruit scales 1.5× and its label becomes opaque |
| Kinds lab `.lab.lt` | 3 rows `k1…k3`: the matching icon glows and its label lights |
| Predict box | 3 options; option 2 correct |

## 8. Art recipes (exact; no other colours or shapes)
- **Pattern:** `.bs::after` = two 45° diamond gradients `rgba(250,204,21,.06)`, 6 em tile (the geometric Islamic feel). No figurative drawing.
- Cards: border .25 em `#FACC15`, radius 1.6 em, fill `rgba(255,255,255,.07)`; text font = Quran stack (ends with `"IBM Plex Sans Arabic"`).
- Tree: trunk `#78350F→#A16207`, crown `radial-gradient(#34D399,#047857)`, fruits `radial-gradient(#FEF08A,#CA8A04)`. Icons: speech bubble `#FACC15`, tick `#34D399`, ring `#FACC15` + dot `#34D399`.
- Layout cards `.vcard`: gradient `#ECFDF5→#FEF9C3`, border `var(--amber)`, text 1.55 rem / 2.3.
- **Never draw people, prophets, companions, angels or animals.** Plants and abstract shapes only.

## 9. Subject rules
1. **Sacred-text pipeline.** Every verse and hadith is read ONLY from `sources.json` (`text`, `ref`, `source_file`, `verified_by`). The agent never types or paraphrases-as-quotation a verse or hadith. The owner (or a script from the owner's source file) fills the file. Gate IS1 requires the text verbatim in a block AND in the layout card.
2. **Verification.** `verified_by` must name the owner/teacher who compared the text with the mushaf/collection. While it starts with `NOT VERIFIED`, gate IS2 prints WARN and the lesson **must not be published**.
3. **Never shuffle, blank or match sacred text:** verse/hadith words never appear inside `dragWords`, `sortOrder`, `fillBlanks`, `matching`, `memory` or `categorize` (gate IS4).
4. Write `صلى الله عليه وسلم` in full after the Prophet's name; never the single glyph (gate IS3). Use the textbook's phrase for the Companions' honorifics.
5. No audio, music or sound effects. No pictures of any living being.
6. Explanations of verses and hadith come from the textbook's explanation (own words); a disputed meaning or ruling → STOP.
7. Arabic only: no Latin letters (gate G7).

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
`tools/gates2.py` prints `ALL GATES PASS`; `kit_test.mjs` all `PASS` at 390 and 1000 (reference counts: 21); screenshots viewed; coverage map complete; every extra («إضافة توضيحية») approved by the owner; delivery report filled (`02-TESTING-AND-GATES.md` §5); **not published**.
