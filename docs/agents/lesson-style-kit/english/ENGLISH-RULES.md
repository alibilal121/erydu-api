# English (Grade 12) — style rules (FIXED)

Reference lesson: `english/reference/english.json` (STYLE DEMONSTRATION: topic **the present perfect (form, two uses, contrast with the past simple)**; page numbers illustrative; content NOT checked against the textbook or by a teacher). Reference code: `english/gen.py` (copy it; edit CONTENT only). Tests: `english/checks.json`. Applies together with `../NEW-KITS-COMMON-RULES.md` (video rules V1–V8, fixed timeline, shared engine, learned rules), `../00-COMMON-RULES.md` and `../01-BLOCK-CATALOG.md`.

## 1. What the lesson is
A 30-minute interactive grammar lesson, **left-to-right, English only**. The student **watches** a timeline story, **explores** a sentence builder, a time-words lab and a tense-contrast lab, and is tested at the end.

## 2. Eligibility (the only lesson type this kit covers: **Type G-grammar (a tense or structure with a form, at least two uses and a contrast)**)
The agent may build a lesson with this kit ONLY if the book section has ALL of:
(a) a **form** (auxiliary + participle or similar) with a subject-verb agreement point;
(b) **two** uses with signal words;
(c) a **contrast** with another tense or structure;
(d) irregular forms the student must know.
Anything else (including reading passages, vocabulary lessons, phonetics and pronunciation, writing tasks, listening, translation) → **STOP**.

## 3. Fixed anatomy (top to bottom; nothing added, removed or reordered)
| # | Element | Rule |
|---|---|---|
| 0 | Root | `<div class="ph-lesson ph-en">` |
| 1 | Hero | badge, `h1`, sub, art `.ha` (three floating chips), meta |
| 2 | Objectives | 3 items |
| 3 | p_intro | slot |
| 4 | Video | `section.bc` |
| 5 | Section 01 | `p_form`, `c_form`, **builder lab**, `g_fill` |
| 6 | Section 02 | `p_use1`, `p_use2`, **time-words lab**, `c_tip`, `g_cat`, `g_drag` |
| 7 | Section 03 | `p_past`, **predict box**, **contrast lab**, `c_trap`, `g_sort` |
| 8 | Section 04 | `p_sum`, `g_flash` |
| 9 | Practice banner + 14 question slots |  |
| 10 | Closing |  |

## 4. Fixed phrases (copy verbatim; `{…}` = content)
| Place | Text |
|---|---|
| Objectives eyebrow | `By the end of this lesson you will be able to` |
| Hero badge | `Unit {n} &middot; Grammar` |
| Hero sub | one line, ≤ 40 characters |
| Hero meta | `30 min` · `p. {page}` · `3 labs and {N} activities` |
| Video label | `Interactive video: the story of {X}` / `50 s`; pause label `Pause or play the video` |
| Section titles | `Form: …` · `Use 1 and Use 2` · `{A} or {B}?` · `Summary` |
| Lab heads | `Build the sentence` · `Find the time word on the timeline` · `{A} or {B}?` |
| Predict | `Predict first, then find out`; openers `Not quite.` / `Correct!` / `Not correct.` |
| Practice / closing | `Test yourself` / `The questions come at the end, after you have watched and tried` · `Well done! You finished {X}` / `Next lesson: {…}` |
| Intro last sentence | `Watch the story first, then try it yourself.` |
| Tags | `From the book` (+ `Our added illustration` only with owner approval) |

## 5. Blocks — ids, order, counts (**28 blocks**, **`exercise_block_count` = 10**, non-text = 19)
**`blocks` array order:** `p_intro, p_form, c_form, p_use1, p_use2, c_tip, p_past, c_trap, p_sum, g_fill, g_cat, g_sort, g_drag, g_flash, q1, q2, q3, q4, q5, tf1, tf2, tf3, m1, m2, g_type, g_balloon, g_speed, g_write`
**Layout slot order:** `p_intro, p_form, c_form, g_fill, p_use1, p_use2, c_tip, g_cat, g_drag, p_past, c_trap, g_sort, p_sum, g_flash, q1, q2, q3, q4, q5, tf1, tf2, tf3, m1, m2, g_type, g_balloon, g_speed, g_write`
(Both enforced by `tools/gates2.py english`.)

| id | type | content rule |
|---|---|---|
| p_intro | paragraph | what the structure does + what the student will learn + fixed last sentence |
| p_form | paragraph | the form with three example sentences and the agreement rule |
| c_form | callout `info` | `Form: subject + … .` |
| p_use1, p_use2 | paragraph | the two uses, each with signal words and examples |
| c_tip | callout `tip` | a memory rule for the signal words |
| p_past | paragraph | the contrast: finished time vs connected-to-now |
| c_trap | callout `warning` | the commonest error with the corrected sentence |
| p_sum | paragraph | 5 `✓` lines |
| g_fill | fillBlanks | 3 starred words |
| g_cat | categorize | 2 groups × 3 time expressions |
| g_sort | sortOrder | the 5 words of one sentence in order |
| g_drag | dragWords | 4 blanks + 2 extra words |
| g_flash | flashcards | 5 cards |
| q1…q5 | quiz | q1 choose the form · q2 choose the signal word · q3 choose the correct sentence · q4 a participle · q5 choose the question form |
| tf1…tf3 | trueFalse | T, F, T |
| m1 | matching | signal word → use |
| m2 | matching | verb → participle |
| g_type | typeAnswer | a participle; `answers` = the form |
| g_balloon | balloonPop | 3 correct + 3 wrong sentences |
| g_speed | speedQuiz | 5 questions |
| g_write | writing | 3 sentences, one per rule |

## 6. The video (50 s; fixed windows in `../NEW-KITS-COMMON-RULES.md` §1)
| Scene | Seconds | Elements (fixed class names) |
|---|---|---|
| 1 | 0–8 | timeline `.tln` with ticks (2019…2023, NOW) and the pulsing NOW dot; tag `.t1` |
| 2 | 8–16 | four form chips `.fc` (subject gold, auxiliary blue, participle green, place gold) |
| 3 | 16–26 | arc `.arc1` from 2019 to NOW; tags `for 5 years`, `since 2019` |
| 4 | 26–33 | three stars on the timeline + question bubble + answer bubble |
| 5 | 33–42 | red bar (finished, `.bar`) with its tag, then green arc `.arc2` (connected to now) with its tag |
| 6 | 42–50 | summary card `.sum` (timeline fades out first) |
Reference captions (6): 1) The present perfect connects the past with now. | 2) We build it with have or has and the past participle. | 3) Use it for situations that started in the past and continue now: for and since. | 4) Use it for life experience: Have you ever been to Basra? | 5) Finished time needs the past simple; time connected to now needs the present perfect. | 6) Remember: have / has + past participle.
Reference chips (6): Timeline · Form · For / since · Experience · Compare · Summary
Caption rule: one sentence each, 25–122 characters, describing what is visible in its scene. Label rule: short noun phrases (≤ 42 characters).

## 7. Labs and the predict box (all rows are independent `<details>`; later row wins)
| Component | Rule |
|---|---|
| Builder lab `.lab.lb` | 2 rows: `r1` switches `I have` → `He has`; `r2` switches `worked` → `gone` (later row wins); three sentence chips |
| Time-words lab `.lab.lw` | 4 rows `w1…w4` light timeline overlays: `ov1` arc + tag, `ov2` arc + tag, `ov3` star + tag, `ov4` three stars + tag |
| Contrast lab `.lab.lc` | 2 rows: `c1` lights the red bar + tag, `c2` lights the green arc + tag; both overlays start at opacity .2 |
| Predict box | 3 options; option 2 correct |

## 8. Art recipes (exact; no other colours or shapes)
- Timeline: bar 52 em wide at y = 21 em; ticks every **9 em** (2019 at 8 em … NOW at 53 em), labels `#BFDBFE`, NOW tick and label `#FDBA74`, NOW dot `#F97316` with glow.
- Arc = a border-only half ellipse (`border-radius:22.5em 22.5em 0 0/11em 11em 0 0`), colour `#FBBF24` (present perfect, unfinished) or `#34D399` (connected to now). Finished-time bar `#FB7185`. Stars `#FBBF24`.
- Form chips: subject/place gold `#FBBF24`, auxiliary blue `#60A5FA`, participle green `#34D399` (translucent fills, solid borders).
- Tags use the shared `.tg` style (dark pill, light text).

## 9. Subject rules
1. **English only.** No Arabic letters anywhere in the lesson (gate). UI strings are the English frames in §4.
2. Vocabulary and sentences at CEFR **A2–B1**; local names (Basra, Najaf) are allowed in examples.
3. Examples are complete sentences with a period; time expressions as printed in the book.
4. Direction is LTR through `ph-en`; the video label bar and captions are LTR (handled by the engine).
5. No arrows, symbols or emoji in row titles (they may not render); use a colon.
6. Irregular forms (go–gone, see–seen…) are taken from the book's list only.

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
`tools/gates2.py` prints `ALL GATES PASS`; `kit_test.mjs` all `PASS` at 390 and 1000 (reference counts: 22); screenshots viewed; coverage map complete; every extra («Our added illustration») approved by the owner; delivery report filled (`02-TESTING-AND-GATES.md` §5); **not published**.
