# Biology intake — from a book page to a filled lesson spec

The spec is a plain text file `spec-<lesson-id>.md` that the agent fills **completely** before touching any generator. A blank field = STOP. The spec is shown to the owner when it contains any extra («إضافة توضيحية»), any new sprite, or any doubt.

## 1. Procedure (fixed)

1. Receive from the owner: lesson id, title, book page numbers, the previous and next lesson titles, the unit name and chapter number.
2. Read the page(s). Write every statement as a numbered **book statement** `B1, B2, …` in the agent's own words (one fact each). Mark figures `F1…` and note «للاطلاع» if printed.
3. Run the **eligibility test** (BIOLOGY-RULES §2). Write PASS/FAIL per line a–e with the B-numbers that prove it. Any FAIL → STOP.
4. Fill the spec template (§2). Every sentence must be traceable to a B-number or be an owner-approved extra.
5. Run the **art inventory** (§3). Anything not "REUSE" → Art Request (§5) → STOP until approved.
6. Send the owner: the eligibility result, the extras list, the art inventory. Wait for approval.
7. Only then copy `reference/gen.py` into `<lesson-id>/` and build (BIOLOGY-RULES §10).

## 2. Spec template (copy, fill every `{…}`; counts in brackets are fixed)

```
LESSON ID: {lesson-g12-bio-…}      TITLE (h1): {…}      PAGES: {…}      UNIT/CHAPTER: {…}
PREVIOUS LESSON: {…}   NEXT LESSON: {…}

BOOK STATEMENTS
B1 {…}   B2 {…}   …                       FIGURES: F1 {number, caption, «للاطلاع»?, five labelled parts}

HERO: badge {الفصل … · …}   sub {≤40 chars}   meta pages {ص …}   N activities {computed}
OBJECTIVES [3]: 1 {…}  2 {…}  3 {…}

TEXT BLOCKS (use the pattern in BIOLOGY-RULES §5; give B-numbers used)
p_intro {…}            [B: —]
p_what {…}             [B: …]
p_where {…}            [B: …]   extra line: {none | «إضافة توضيحية: …» approved? yes/no}
c_def {…}   p_func {intro + 4 lines a–d} [B: …]   c_trap {…}   p_meta {…} [B: …]   c_auto {…}   p_sum {5 ✓ lines}

VIDEO  title {…}   labels [8]: tag1 {…} tagm {…} tagn {…} tag3 {…} tag4 {…} tag5 {…} tag6a {…} tag6b {…}
CAPTIONS [6]: 1 {…} 2 {…} 3 {…} 4 {…} 5 {…} 6 {…}      CHIPS [6]: الأجزاء | {…} | {…} | {…} | {…} | {…}
SCENE ART: scene 1 {sprites}  2 {…}  3 {…}  4 {…}  5 {…}  6 {…}      (each = REUSE / NEW — see §3)

LAB 1  head {…}  figure {F# + sprite}  rows [5]: {name — note — ring l/t/w/h %} ×5
LAB 2  rows [4]: a {title — note — mini recipe: absorb|shrink|fade-row|cycle} b … c … d …
PREDICT  question {…}  option1 {wrong — correction}  option2 {correct — explanation}  option3 {لا يحدث شيء — correction}
LAB 3  head {…}  stages [3]: 1 {title — note} 2 {…} 3 {…}  art {body/part/magnifier sprites}

GAMES  g_fill {sentence, 3 starred}  g_cat {group1 name+4 items | group2 name+3 items + their book pages}
       g_sort {5 steps}  g_drag {sentence, 4 starred, 2 extra}  g_flash {5 cards}
QUESTIONS  q1…q6 {question, 4 options, answerIndex, explanation}   tf1…tf4 {statement, T/F}
           m1 {title, 4 pairs}  m2 {…}  m3 {…}   g_type {question, answers, hint}
           g_balloon {prompt, 3 correct, 3 wrong}  g_speed {5 questions}  g_write {prompt, hint, sample}

COVERAGE MAP  B1 → {block/section}  B2 → …   (every B appears at least once)
EXTRAS PROPOSED: {list with the exact sentence}   OWNER APPROVAL: {ref}
```

## 3. Art inventory (fill one line per picture)

| Picture needed | In kit? | Decision |
|---|---|---|
| animal cell with nucleus, mitochondria, ER, Golgi (`sp_cell`) | yes | REUSE |
| neutrophil (`sp_neu`), bacterium (`sp_bac`) | yes | REUSE |
| tadpole body, tail, legs (`sp_tadbody`, `sp_tail`, `sp_legs`) | yes | REUSE |
| Figure 1-12 redraw: lysosomes + Golgi + smooth/rough ER (`sp_fig`) | yes (this figure only) | REUSE only for this lesson |
| anything else (another organelle, tissue, organism, another book figure) | no | NEW → Art Request |

A **book figure** is always a NEW redraw for each lesson (never copied from the book): redraw the five labelled parts in the §8 colours and have the owner review it.

## 4. Source-use rule

Do not copy sentences, figures, exercises or captions from the textbook. Use the book's printed terms and facts; write everything in your own words. If the owner attached the book, say so in the delivery report and quote nothing longer than a term.

## 5. Art Request (send to the owner; do not draw until answered, except sprites allowed by BIOLOGY-RULES §9)

```
ART REQUEST — lesson {id}
Picture: {name}     Used in: {scene n / lab n / figure}
Why the kit's sprites cannot be reused: {…}
Recipe from BIOLOGY-RULES §8 that applies: {row} (or "none: needs owner colour decision")
Reference facts from the book: {B-numbers}
Proposed size/viewBox: {…}
```

## 6. Reviewer step (subject teacher)

Before publication the owner shows the **coverage map and the lesson text** to a biology teacher. The delivery report records «teacher check: pending/done». Until done, the lesson's status is **NOT VERIFIED by a teacher**.
