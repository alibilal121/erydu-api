# 02 — Testing and gates

A lesson is not finished until **every gate below prints PASS** and the screenshots have been looked at. Nothing is "assumed to work".

## 1. One-time setup (a real browser is required)

```bash
mkdir work && cd work && npm init -y
npm i puppeteer-core @sparticuz/chromium @ibm/plex-sans-arabic jsdom dompurify
export AWS_EXECUTION_ENV=AWS_Lambda_nodejs20.x            # makes the bundled Chromium start
export FONT_DIR=node_modules/@ibm/plex-sans-arabic/fonts/complete/woff2/
```
Chromium has no Arabic font; the test scripts embed IBM Plex Sans Arabic from `FONT_DIR`. Without it every Arabic screenshot is blank squares.

## 2. Commands (run in this order; `L` = lesson JSON, `OUT` = output folder)

| Gate | Command | Must show |
|---|---|---|
| G1/G2 local audit | `node tools/audit_local.js L` | `RESULT: PASS (0 warnings)` |
| G1/G3/G7/G8/G9 mechanical gates | Biology: `python3 tools/gates.py L bio` · Physics: `python3 tools/gates.py L phy ar` and `… phy en` | `RESULT: ALL GATES PASS` |
| G3 sanitizer + frames + G5/G6 | Biology: `node tools/bio_test.mjs 390 L OUT` · Physics: `node tools/phy_test.mjs 390 ar L OUT` | `sanitizer: elements N -> N (nothing removed)`, `scrollWidth 390 innerWidth 390`, `errors: none` |
| G4 interactions, phone | Biology: `node tools/bio_test2.mjs 390 OUT` · Physics: (inside `phy_test.mjs`) | every line `PASS`, `errors: none` (Biology: 15 PASS; Physics Type L: 18 PASS) |
| G4 interactions, desktop | same commands with `1000` instead of `390` (Physics English: `phy_test.mjs 1000 en L OUT`) | every line `PASS` |
| G9 platform audit | In the repo: `node scripts/audit-school-lesson.js L` | `RESULT: PASS` (**NOT VERIFIED** until the agent can run it; write NOT RUN if it cannot) |

The line "no Latin letters in visible text" printed by `bio_test2.mjs` is a **false alarm in the preview** (the preview's grey placeholder cards show block-type names). The real Arabic-only gate is `gates.py` (G7).

## 3. Screenshot review (mandatory; the agent opens and LOOKS at each file)

`bio_test.mjs` writes `OUT/shots/mv_02.png … mv_47.png` (video at 2, 7, 12, 19, 23, 29, 31, 37, 40, 44, 47 s). The test scripts also write one screenshot per lab state. For each image answer YES to all:

1. Nothing is cut by the stage edge; no label overlaps another label or a sprite in a way that hides it.
2. Every Arabic word is shaped (joined letters, not isolated squares); the sign groups read correctly (`+Q`, `10 cm`).
3. The scene shows what its caption says at that second.
4. Highlight rings in the figure explorer sit on the part named by the open row.
5. At 390 px nothing is wider than the card.
If any answer is NO → fix the content, never the style regions; if it cannot be fixed with content only → STOP (common rules §12.6).

## 4. Owner spot-check (the agent cannot do this)

The owner opens the preview file in a phone browser, and after publication in the app:
- the video plays and the pause button works;
- tapping each lab row opens it and the picture reacts;
- no text overlaps; Arabic reads right-to-left.
Until the owner confirms, the status of every lesson is **"tested in desktop Chrome only"**.

## 5. Delivery report (copy this template; every line filled)

```
LESSON: <id> — <title>        SUBJECT/TYPE: <Biology S | Physics L | Physics N>
BOOK PAGES: <p>                REFERENCE USED: <path>
FILES: lesson-<id>.json (<bytes>), lesson-<id>-preview.html
GATES: G1 ✔ G2 ✔ G3 ✔ G4 ✔(390/1000) G5 ✔ G6 ✔ G7 ✔ G8 ✔ G9 NOT RUN|✔ G10 ✔   (paste the real output of each command)
COUNTS: blocks=<n> exercise_block_count=<n> activities(non-text)=<n> css=<chars> json=<bytes>
COVERAGE MAP: B1→<block/section> … (every book statement)
EXTRAS ("إضافة توضيحية"): <list> — owner approval: <date/ref>
ART: sprites reused: <list>; new sprites: <list + owner approval ref>
NOT VERIFIED: <app rendering, platform audit if not run, teacher science check>
```
