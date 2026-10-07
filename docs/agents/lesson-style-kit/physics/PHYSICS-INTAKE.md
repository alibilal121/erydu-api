# Physics intake — from a book page to a filled lesson spec

The agent fills `spec-<lesson-id>.md` **completely** before touching a generator. A blank field = STOP.

## 1. Procedure (fixed)

1. Receive from the owner: lesson id, section number, title, pages, previous and next section titles, language policy (default Arabic + English; PHYSICS-RULES §10).
2. Read the pages. Write every statement as a numbered **book statement** `B1, B2, …` in your own words. Write every formula `E1…`, every symbol/unit row `S1…`, every worked example `X1…`, every figure `F1…` (note «للاطلاع»).
3. Decide the **type** (PHYSICS-RULES §2): L, N, or STOP. Write PASS/FAIL for each condition a–e with B-numbers.
4. Fill the spec (§2). Every sentence traces to a B-number or to an owner-approved extra.
5. Run the **art inventory** (§3). Anything not REUSE → Art Request (§5) → STOP.
6. Send the owner: type decision, extras, art inventory. Wait for approval.
7. Copy `reference/section-2-1/` into `<lesson-id>/` and build (PHYSICS-RULES §12).

## 2. Spec template (Type L; Type N adds the lines marked ▲)

```
LESSON ID: {lesson-g12-phys-…}   SECTION: {x-y}   TITLE: {ar | en}   PAGES: {…}   TYPE: {L | N}
PREVIOUS: {…}   NEXT: {القسم x-y — title}      LANGUAGES: {ar+en | ar}

BOOK STATEMENTS B1 …      FORMULAS ▲ E1 {formula, every symbol with unit}      SYMBOLS/UNITS ▲ S1 {symbol | meaning | value | unit}
WORKED EXAMPLE ▲ X1 {given with units | find | law | substitution | answer with unit}      FIGURES F1 {number, caption, «للاطلاع»?}

HERO: badge {…}  sub {…}  meta page {ص …}  N activities {computed}
OBJECTIVES [3]: 1 {وصف …} 2 {شرح …} 3 {معرفة …}
TEXT: p_intro, p_parts, c_parts, p_charge, c_net, p_face, p_field, c_field, p_sym, p_sum   (each with B-numbers)  ▲ p_example (5 labelled lines)
VIDEO: label {question}   chips [6]   captions [6]   scene art {REUSE chapter-1 art | NEW}
LABS: parts rows [5]: {name — note}   process: switch note + battery-like rows [3]: {title — note}
      parameter rows [4]: {value — note — g (em) if length-scaled}   symbol: {two captions}   reveal: {summary — body a — body b}
GAMES: g_hot {picture description + 4 targets x,y,r}   g_sort [5 steps]   g_drag {sentence, 3 starred, 2 extra}
       g_cat {2 groups × 2 items}   g_flash [5 cards]   g_fill {sentence, 3 starred}
QUESTIONS: q1–q3 {question, 4 options, answerIndex, explanation}   tf1–tf3 {T,F,T}   g_match [6]   g_mem [6]
           g_type {question, answers}   g_balloon {3+3}   g_speed [5]   g_write {prompt, hint, sample}   ▲ g_est {question, unit, min, max, step, answer, tolerance}
COVERAGE MAP: B1 → …     EXTRAS: {list + approval}
```

## 3. Art inventory

| Picture | In kit? | Decision |
|---|---|---|
| two plates, labels a/b, insulator zone, distance bracket d, area arrows A | yes | REUSE |
| battery, wires (6 segments), switch lever, electrons | yes | REUSE |
| charges (+, −, neutral ±), glow, charge labels | yes | REUSE |
| field arrows, edge arcs, label E, net-charge pill, symbol drawing and symbol morph | yes | REUSE |
| hotspot picture (plates + battery + bracket) | yes | REUSE (redraw if the figure differs) |
| any other device (resistor, coil, magnet, lens, wave, gas, etc.) | no | NEW → Art Request |
| a graph or circuit diagram from the book | no | NEW → Art Request (redraw; never copy) |

## 4. Numbers and symbols

- Every number in a lesson comes from a B/E/S/X item or is an approved extra. Every number has its unit. Units use the book's notation (`N·m²/C²`, `μC`, `cm`); powers with entities/Unicode (`10&#8313;`).
- Isolates for Latin sign/unit groups are applied by the generator (common §7.4). If a lesson needs a new pattern (e.g. `kV`, `Ω`), extend BOTH regexes and log it.
- A worked example must be solvable from the lesson's own data; the agent re-computes it and writes the calculation in the delivery report.

## 5. Art Request (send to the owner; do not draw)

```
ART REQUEST — lesson {id}
Device/diagram: {name}    Needed in: {video scene n / lab / hotspot}
Book facts: {B-numbers}   Colours: positive orange / negative blue (PHYSICS-RULES §11) — other quantities need an owner colour decision: {…}
Why chapter-1 art cannot be reused: {…}
```

## 6. Reviewer step (subject teacher)

The coverage map, every formula and every worked-example calculation go to a physics teacher before publication. The report records «teacher check: pending/done»; until done the lesson is **NOT VERIFIED by a teacher**.
