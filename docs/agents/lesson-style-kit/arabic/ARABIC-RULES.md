# Arabic language — grammar (Grade 12) — style rules (FIXED)

Reference lesson: `arabic/reference/arabic.json` (STYLE DEMONSTRATION: topic **الفاعل (the subject of a verbal sentence)**; page numbers illustrative; content NOT checked against the textbook or by a teacher). Reference code: `arabic/gen.py` (copy it; edit CONTENT only). Tests: `arabic/checks.json`. Applies together with `../NEW-KITS-COMMON-RULES.md` (video rules V1–V8, fixed timeline, shared engine, learned rules), `../00-COMMON-RULES.md` and `../01-BLOCK-CATALOG.md`.

## 1. What the lesson is
A 30-minute interactive lesson on ONE grammar rule. The student **watches** a sentence being coloured word by word (verb, subject, object, connected and hidden pronouns), **explores** an i'rab explorer, a types lab and a case-signs lab, and is tested at the end. **Arabic only.**

## 2. Eligibility (the only lesson type this kit covers: **Type N-grammar (a grammar rule with a definition, three kinds, case signs and an i'rab method)**)
The agent may build a lesson with this kit ONLY if the book section has ALL of:
(a) a rule with a definition and a question that detects it;
(b) **three** kinds or forms;
(c) case signs for at least three forms;
(d) a word-by-word i'rab method with a model sentence;
(e) every example in the book is fully vowelled.
Anything else (including poetry and literary texts, rhetoric, spelling (imla'), reading comprehension, differences between grammar schools) → **STOP**.

## 3. Fixed anatomy (top to bottom; nothing added, removed or reordered)
| # | Element | Rule |
|---|---|---|
| 0 | Root | `<div class="ph-lesson ph-ar">` |
| 1 | Hero | badge, `h1`, sub, art `.ha` (three coloured chips `فعل` `فاعل` `مفعول به`), meta |
| 2 | Objectives | 3 items |
| 3 | p_intro | slot |
| 4 | Video | `section.bc` |
| 5 | Section 01 | `p_def`, `c_def`, **i'rab lab**, `p_irab`, `g_fill` |
| 6 | Section 02 | `p_types`, **types lab**, `c_trap`, `g_cat` |
| 7 | Section 03 | `p_signs`, **predict box**, **signs lab**, `c_tip`, `g_sort`, `g_drag` |
| 8 | Section 04 | `p_sum`, `g_flash` |
| 9 | Practice banner + 14 question slots |  |
| 10 | Closing |  |

## 4. Fixed phrases (copy verbatim; `{…}` = content)
| Place | Text |
|---|---|
| Hero badge | `الفصل {n} &middot; {الباب}` |
| Hero sub | `من فعل؟ هكذا نكتشفه ونعربه` pattern: a detecting question + `هكذا نكتشفه ونعربه` |
| Hero meta | `30 دقيقة` · `ص {page}` · `3 تجارب و{N} نشاطًا` (N = 19 in the reference) |
| Video label | `فيديو تفاعلي: قصة {المصطلح}` / `50 ثانية` |
| Section titles | `ما هو {X}؟` · `أنواع {X}` · `علامات {حالة الإعراب} {X}` · `الخلاصة` |
| Lab heads | i'rab: `أعرِب الجملة: {الجملة}` · types: `أنواع {X}` · signs: `علامات {حالة الإعراب} {X}` |
| Predict | `توقّع أولًا ثم اكتشف` + the same three openers as Mathematics |
| Practice / closing / intro | same as Mathematics |
| I'rab sentences | `{الكلمة}: فعل ماضٍ مبني على الفتح.` · `{الكلمة}: فاعل مرفوع وعلامة رفعه الضمة الظاهرة على آخره.` — wording copied from the textbook's i'rab style |

## 5. Blocks — ids, order, counts (**28 blocks**, **`exercise_block_count` = 10**, non-text = 19)
**`blocks` array order:** `p_intro, p_def, c_def, p_types, c_trap, p_signs, c_tip, p_irab, p_sum, g_fill, g_cat, g_sort, g_drag, g_flash, q1, q2, q3, q4, q5, tf1, tf2, tf3, m1, m2, g_type, g_balloon, g_speed, g_write`
**Layout slot order:** `p_intro, p_def, c_def, p_irab, g_fill, p_types, c_trap, g_cat, p_signs, c_tip, g_sort, g_drag, p_sum, g_flash, q1, q2, q3, q4, q5, tf1, tf2, tf3, m1, m2, g_type, g_balloon, g_speed, g_write`
(Both enforced by `tools/gates2.py arabic`.)

| id | type | content rule |
|---|---|---|
| p_intro | paragraph | what the sentence has + the term + fixed last sentence |
| p_def | paragraph | the textbook definition in own words + the detecting question applied to the model sentence |
| c_def | callout `info` | one-sentence definition |
| p_types | paragraph | the three kinds, one example each (fully vowelled) |
| c_trap | callout `warning` | the commonest wrong idea about the kinds |
| p_signs | paragraph | the case signs by form, one example each |
| c_tip | callout `tip` | the detecting question + the i'rab word |
| p_irab | paragraph | the model sentence i'rab, word by word |
| p_sum | paragraph | 5 `✓` lines |
| g_fill | fillBlanks | definition, 3 starred words |
| g_cat | categorize | 2 groups × 3 `word في: sentence` items |
| g_sort | sortOrder | 5 i'rab steps |
| g_drag | dragWords | 3 signs + 2 extra wrong signs |
| g_flash | flashcards | 5 terms |
| q1…q5 | quiz | q1 the case ruling · q2 find it in a sentence · q3 the sign for a given form · q4 the kind in a sentence · q5 the estimated hidden pronoun |
| tf1…tf3 | trueFalse | T, F, T |
| m1 | matching | 4 sentences → kinds (right sides unique) |
| m2 | matching | 4 words → signs with reasons |
| g_type | typeAnswer | a sign; variants with and without the article and the common misspelling |
| g_balloon | balloonPop | 3 + 3 |
| g_speed | speedQuiz | 5 questions |
| g_write | writing | compose a sentence and parse it |

## 6. The video (50 s; fixed windows in `../NEW-KITS-COMMON-RULES.md` §1)
| Scene | Seconds | Elements (fixed class names) |
|---|---|---|
| 1 | 0–8 | sentence strip `.sn1` (three `.wd` chips, right to left, neutral) |
| 2 | 8–16 | verb chip turns **blue** with its role label; question bubble `.qb` |
| 3 | 16–26 | arrow `.ar` from the verb to the subject; subject chip **gold** + role label; i'rab line `.ir1`; object chip **green** |
| 4 | 26–33 | second sentence `.sn2`: the connected pronoun chip turns gold; line `.ir2` |
| 5 | 33–42 | third sentence `.sn3`: hidden pronoun shown as a **dashed ghost chip** `هُوَ`; line `.ir3` |
| 6 | 42–50 | summary card `.sum`: the golden rule + the three kinds |
Reference captions (6): 1) جملة فعلية: كَتَبَ الطَّالِبُ الدَّرْسَ. | 2) كَتَبَ فعل ماضٍ، ونسأل: مَنْ فَعَلَ الكتابة؟ | 3) الجواب: الطَّالِبُ، فهو الفاعل، وهو مرفوع بالضمة. | 4) وقد يكون الفاعل ضميرًا متصلًا، مثل التاء في: كَتَبْتُ. | 5) وقد يكون ضميرًا مستترًا يُقدَّر، مثل: يَكْتُبُ. | 6) الفاعل مرفوع دائمًا: ظاهرًا أو متصلًا أو مستترًا.
Reference chips (6): الجملة · الفعل · الفاعل · الضمير المتصل · الضمير المستتر · الخلاصة
Caption rule: one sentence each, 25–122 characters, describing what is visible in its scene. Label rule: short noun phrases (≤ 42 characters).

## 7. Labs and the predict box (all rows are independent `<details>`; later row wins)
| Component | Rule |
|---|---|
| I'rab lab `.lab.li` | 3 rows `r1 r2 r3` (one per word); opening a row lights its chip `c1/c2/c3` and shows its role label; rows are independent |
| Types lab `.lab.lt` | 3 rows `t1 t2 t3`; three sentence strips `.st1 .st2 .st3` start dim (opacity .28); an open row brightens its strip and glows its subject chip |
| Signs lab `.lab.lz` | same mechanics with the case-sign examples |
| Predict box | 3 options; option 2 correct |

## 8. Art recipes (exact; no other colours or shapes)
- **Word chips** `.wd` 17 em × 11 em, radius 1.3 em, border .2 em; word in an inner `<b>` 2.9 em, role label `<i class="rl">` 1.7 em in `#FDE68A`. Strip chips (labs) 15 em × 6.4 em.
- **Role colours (fixed, same everywhere):** verb **blue** `#60A5FA`, subject **gold** `#FBBF24`, object **green** `#34D399`, other `#CBD5E1`. Chip overlay `.cl` classes `cv`, `cs`, `co`.
- Arrow `.ar` gold bar with a CSS triangle head; question bubble white `rgba(255,255,255,.92)` with `#4C0519` text.
- Stage background maroon radial gradient; hero chips float (`ph-float`).

## 9. Subject rules
1. **Arabic only** and **full vowel marks (tashkeel) on every example word and every i'rab text**; explanatory prose carries vowels only on terms. Gate AR1 requires ≥ 40 vowelled words.
2. I'rab statements are copied in style from the **textbook**; never invent an i'rab, never mix grammar schools. Disagreement or doubt → STOP.
3. Chips show the word exactly as written in the example; a split word (verb + attached pronoun) is shown as two chips only when the book itself analyses it that way.
4. Role colours never change between lessons.
5. `matching` right-hand sides must be unique strings.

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
`tools/gates2.py` prints `ALL GATES PASS`; `kit_test.mjs` all `PASS` at 390 and 1000 (reference counts: 20); screenshots viewed; coverage map complete; every extra («إضافة توضيحية») approved by the owner; delivery report filled (`02-TESTING-AND-GATES.md` §5); **not published**.
