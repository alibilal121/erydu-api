# Lesson Style Kit — Biology, Physics, Mathematics, Arabic language, English, Islamic education

**Owner's order (2026-10-03):** every future lesson must look and behave **exactly** like the reference lessons built in the style chat. The agent building a lesson **must not decide anything about design, structure, counts, wording style or technique.** Where this kit does not give an answer, the agent **STOPS and asks the owner** (see `00-COMMON-RULES.md` section 12).

## 1. Order of authority (higher wins; if two files disagree, STOP and report the conflict)

1. `00-COMMON-RULES.md` — platform rules and rules shared by both subjects.
2. `01-BLOCK-CATALOG.md` — the only allowed block shapes.
3. `biology/BIOLOGY-RULES.md` or `physics/PHYSICS-RULES.md` — the subject's fixed style.
4. The **reference generator source** (`biology/reference/gen.py`, `physics/reference/section-2-1/*.py`) — verbatim style code. Copy it; do not rewrite it.
5. `*/generated/*.md` — facts and component catalogues extracted by script from the reference lessons (HTML + CSS side by side). Evidence, not opinion.
6. The reference lesson JSON files.

## 2. The fixed workflow (do these in order; no step may be skipped or reordered)

| # | Step | Where defined |
|---|---|---|
| 1 | Receive from the owner: subject, lesson id, book page(s). Check the lesson **type** matches the kit (Biology Type S, Physics Type L or Type N). If not: STOP. | subject RULES §2 |
| 2 | Read the book page(s) and fill the **lesson spec** (every field, nothing blank). | subject INTAKE |
| 3 | Check the **art inventory**: every sprite/figure the spec needs must already exist in the kit. If one is missing: STOP and send an **Art Request** (template in INTAKE). | subject INTAKE §6 |
| 4 | Copy the reference generator into a new folder named after the lesson id. | subject RULES §10 |
| 5 | Edit **only the content slots** listed in the RULES slot table. Never edit a STYLE region. | subject RULES §10 |
| 6 | Run the generator, then the local audit (`tools/audit_local.js`). | `02-TESTING-AND-GATES.md` |
| 7 | Run the Chrome test harness (`tools/`), view every screenshot, fix, repeat. | `02-TESTING-AND-GATES.md` |
| 8 | Run the content gates (counts, Arabic-only scan, book coverage map). | `02-TESTING-AND-GATES.md` |
| 9 | Deliver: JSON + preview HTML + test log + coverage map. **Do not publish.** The owner publishes. | `00-COMMON-RULES.md` §11 |

## 3. Contents

```
README.md                          this file
00-COMMON-RULES.md                 platform + shared rules + STOP list
01-BLOCK-CATALOG.md                exact JSON shape of every allowed block
02-TESTING-AND-GATES.md            test procedure, pass/fail gates, report format
biology/BIOLOGY-RULES.md           the Biology style (fixed)
biology/BIOLOGY-INTAKE.md          book page -> spec -> art check
biology/reference/                 gen.py (reference generator) + lesson JSON
biology/generated/                 facts, component catalogue, type scale (script-made)
physics/PHYSICS-RULES.md           the Physics style (fixed)
physics/PHYSICS-INTAKE.md          book page -> spec -> art check
physics/reference/section-2-1/     compat-safe reference generator (css.py, lay.py, gen.py) + JSON
physics/reference/legacy/          older lessons (components only; see PHYSICS-RULES §9)
physics/generated/                 facts, component catalogues, type scale (script-made)
core/                              shared engine for the four NEW kits (core.py, core.css.tpl)
math/ arabic/ english/ islamic/    the four NEW kits: <SUBJECT>-RULES.md, <SUBJECT>-INTAKE.md, gen.py (reference generator), checks.json, reference/<subject>.json (+ islamic/sources.json)
NEW-KITS-COMMON-RULES.md           video rules V1–V8, fixed timeline, themes, learned rules, commands, gaps for the four NEW kits
tools/                             audit_local.js, gates.py (bio | phy | phyn), gates2.py (math | arabic | english | islamic), Chrome test scripts (bio_test*, phy_test, kit_test)
```

## 4. Which lessons are the standard

| Subject | Standard (copy this) | Not a standard |
|---|---|---|
| Biology | `lesson-g12-bio-1-1-10` (Lysosomes) = **Type S** | — |
| Physics | section 2-1, `lesson-g12-phys-1-1-03`, file `lesson-g12-phys-1-1-03.v2-compat.json` = **Type L** | the live copy of 2-1 on the server (older, uses `:has()`); intro and 1-1 lessons (legacy: components only) |

## 5. Known gaps (the owner decides; the agent never fills these in)

1. **Gold-level mix.** The platform's gold lesson has 19 blocks and 16 interactive block types. Biology reference has **12 types**; Physics 2-1 has **14**. The agent keeps exactly the reference mix until the owner orders otherwise.
2. **`trueFalse` explanation.** It is NOT VERIFIED whether the platform's gold lesson puts an `explanation` on `trueFalse` blocks. The reference lessons do not. Do not add one.
3. **Platform style standard not read.** `school-lesson-style-standard.md`, the Chemistry gold lesson and the audit script in the private repo were not readable when this kit was written. Nothing here claims to be checked against them.
4. **Physics Type N (numeric lessons)** is a pilot composition (see PHYSICS-RULES §8). It has mechanical gates (`gates.py … phyn`) but **no Chrome test and no built example**. The first lesson built with it must be reviewed by the owner before more are produced. The `.ltr` class fix for formulas (PHYSICS-RULES §9) is also untested.
4b. **Live Physics 2-1 is older than the reference.** The reference in this kit was migrated to the app-safe pattern; the published lesson on the server still has `:has()` and `<details name>`. Re-publishing it is an owner decision.
5. **Physics language.** The reference is Arabic + English (`i18n`). The owner said "only Arabic" about Biology. Default here: **Biology = Arabic only; Physics = Arabic + English as in the reference.** The owner may change Physics to Arabic only.
6. **Not seen in the real app.** All tests were run in desktop Chrome. The mobile app has not been checked.
7. **Art library is small.** Biology has one organelle's worth of sprites; Physics has only the capacitor drawings. New topics need new art (Art Request).

## 7. The four new subject kits (added 2026-10-03)

| Subject | Standard lesson (copy this) | Type | Video | Status |
|---|---|---|---|---|
| Mathematics | `math/gen.py` — the parabola y = a(x − h)² + k | G (function family) | 50 s graph story | built, 28 browser checks PASS (390 and 1000 px) |
| Arabic language | `arabic/gen.py` — الفاعل | N-grammar | 50 s sentence story, role-coloured chips | built, 20 checks PASS |
| English | `english/gen.py` — present perfect | G-grammar (LTR) | 50 s timeline story | built, 22 checks PASS |
| Islamic education | `islamic/gen.py` — الصدق | V (value: verse + hadith) | 50 s geometric story, no figures | built, 21 checks PASS; **texts NOT VERIFIED, never publish the reference** |

**The video is essential for every lesson in every subject** (`NEW-KITS-COMMON-RULES.md` §1; gates V1–V8). The new kits follow the same order of authority as §1 above, with their own `<SUBJECT>-RULES.md` in place of item 3, and `gates2.py` in place of `gates.py`.
Read `NEW-KITS-COMMON-RULES.md` §7 for the known gaps: the references are style demonstrations (illustrative page numbers, content not checked by a teacher or against the books), only one lesson type per subject exists, and nothing has been seen in the real app.
