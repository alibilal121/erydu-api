# New kits (Mathematics, Arabic language, English, Islamic education) — common rules

These four kits are built on a **shared engine** (`core/core.py`, `core/core.css.tpl`) derived from the tested Biology CSS. They sit beside the Biology and Physics kits and follow the same philosophy: **the agent decides nothing; if the kit is silent, STOP and ask the owner.** `00-COMMON-RULES.md` and `01-BLOCK-CATALOG.md` still apply, except where this file or a subject RULES file says otherwise.

## 1. THE VIDEO IS ESSENTIAL (owner's order, 2026-10-03)

Every lesson in every subject MUST contain the 50-second interactive video. A lesson without it, or with a video that fails a gate below, **is rejected**. Gates V1–V8 are in `tools/gates2.py`; V-tests run in `tools/kit_test.mjs`.

| # | Rule (all mechanical) |
|---|---|
| V1 | `section.bc` with a `div.bs` stage inside |
| V2 | exactly **6 captions** (`p.c1…c6`) and **6 chapter chips** |
| V3 | `details.bc-pause` placed **before** the stage; clicking it pauses every animation (`animation-play-state:paused`) |
| V4 | progress bar `.bc-prog` and the reduced-motion caption list `.bc-script` |
| V5 | label shows the length: `50 ثانية` / `50 s` |
| V6 | the 6 caption keyframes `c-cap1…c-cap6` exist on the fixed 50 s timeline |
| V7 | `@media (prefers-reduced-motion:reduce)` fallback present |
| V8 | at least 3 labs (rows `details.pt`) and a predict box (`details.ph-det`) |

**Fixed timeline (identical for all four new kits; defined once in `core.py`)**

| Scene | Seconds | Role in every subject | Caption fade in–out (%) | Chip window (%) |
|---|---|---|---|---|
| 1 | 0–8 | introduce the object of the lesson (curve / sentence / timeline / verse) | 1–3 / 14–16 | 0–16 |
| 2 | 8–16 | first idea (shift / the verb / the form / the key word) | 17–19 / 30–32 | 16–32 |
| 3 | 16–26 | second idea (shift / the subject / for-since / the fruits) | 33–35 / 50–52 | 32–52 |
| 4 | 26–33 | third idea or combination (both shifts / connected pronoun / experience / the hadith) | 53–55 / 64–66 | 52–66 |
| 5 | 33–42 | extension or contrast (width and flip / hidden pronoun / past vs now / the three kinds) | 67–69 / 82–84 | 66–84 |
| 6 | 42–50 | summary card | 85–87 / 97–99 | 84–100 |

Captions: exactly 6 sentences, one per scene. Chips: 6 short nouns, the active chip uses the subject's accent colour. Percentages are whole numbers; 1 % = 0.5 s.

## 2. The shared engine (never edit)

`core/core.py` provides: `Movie` (video timeline builder), `rows()`, `lab()`, `predict()`, `video()`, `hero()`, `page()`, `sec()`, `slot()`, `Blocks`, `theme()`, `css()`, `write()`. `core/core.css.tpl` is the theme-able stylesheet. A subject generator may only: set a THEME, add art CSS, define scenes with `Movie.aw/raw`, build lab figures, write blocks, and call `layout()`. **The agent copies the reference `gen.py` and edits content only** (subject RULES §10).

## 2b. Themes (fixed per subject)

| Subject | Colours (ink / primary / accent) | Direction, font, size |
|---|---|---|
| Mathematics | `#1E1B4B` / indigo `#4F46E5` / amber `#F59E0B`; stage `#312E81→#0F0D2E` | RTL, Arabic stack, 1.04rem / 2 |
| Arabic language | `#3A1F10` / maroon `#9F1239` / gold `#D97706`; stage `#5B1226→#1F0911`; paper `#FFF8EC` | RTL, Arabic stack, **1.08rem / 2.15** (room for vowel marks) |
| English | `#0B2545` / blue `#1D4ED8` / orange `#F97316`; stage `#1E3A8A→#0B1230` | **LTR** (`ph-en`), `"IBM Plex Sans","Segoe UI",system-ui…`, 1.05rem / 1.85 |
| Islamic education | `#14332B` / emerald `#047857` / gold `#CA8A04`; stage `#064E3B→#01160F` + geometric diamond pattern; paper `#FFFBEB` | RTL, Arabic stack, 1.08rem / 2.15; Quran stack ends with `"IBM Plex Sans Arabic"` |

Palette values live in each `gen.py` `THEME`; never type colours elsewhere.

## 3. Rules learned while building (all enforced or tested)

1. **A positioned box never sets its own `font-size`.** `left/top/width` in `em` are relative to the element's own font size; put the text in an inner `<b>`. (A label placed this way landed in the wrong place until fixed.)
2. **Quran/Arabic font stacks must end with a font that is guaranteed to have Arabic glyphs** (`"IBM Plex Sans Arabic"`), or the text silently disappears on devices without the named fonts.
3. **Escape `<` and `>` inside layout HTML text** (`&lt;` `&gt;`); an unescaped `0 < |a|` is parsed as a tag.
4. **Direction by class only** (`ph-ar` / `ph-en`); formulas and Latin groups are isolated (`class="ltr"` in layout; U+2066…U+2069 in blocks). Author with the marks `⟦ … ⟧` (math) and let the generator convert them; no mark may survive (gate).
5. Rows are independent `<details>`; highlights use `row[open] ~ .figure …`; **the later row wins** on conflicts; the figure comes after the rows in the HTML and is moved up with `order:-1`.
6. Base CSS shows the **final** picture; the animation hides then reveals (reduced-motion safe).
7. No emoji, no external images, no `<table>` (none of the four references needs one; if a book table is required → STOP).

## 4. Counts shared by the four references

`exercise_block_count` = **10** (5 quiz + 3 trueFalse in the order T,F,T + 2 matching with 4 pairs each). Quiz: 4 options, one `explanation` each, `answerIndex` uses ≥ 2 positions. Block order and slot order are fixed per subject (listed in the subject RULES and enforced by `gates2.py`).

## 5. Commands (setup as in `02-TESTING-AND-GATES.md` §1)

```bash
export KIT_CORE=<path to lesson-style-kit>/core        # lets a copied gen.py find the engine from any folder
cp <subject>/gen.py <lesson-id>/ ; (Islamic: also cp islamic/sources.json <lesson-id>/)
python3 <lesson-id>/gen.py OUT                      # writes OUT/<subject>.json
node tools/audit_local.js OUT/<subject>.json      # RESULT: PASS (0 warnings)
python3 tools/gates2.py OUT/<subject>.json <math|arabic|english|islamic> [islamic/sources.json]
node tools/kit_test.mjs OUT/<subject>.json OUT/t390 390 <subject>/checks.json
node tools/kit_test.mjs OUT/<subject>.json OUT/t1000 1000 <subject>/checks.json
```
Expected: `RESULT: ALL GATES PASS`; every test line `PASS`, `console errors: none`; sanitizer line `nothing removed`. **Reference PASS counts at 390 and at 1000:** Mathematics 28 · Arabic 20 · English 22 · Islamic 21. The agent views the written screenshots (`OUT/t390/shots/mv_*.png` video frames, `lab*_closed.png`, and each `shot` named in `checks.json`) before delivery (testing doc §3).

## 6. Delivery, publishing, STOP

As `00-COMMON-RULES.md` §11–12: deliver JSON + preview + test log + coverage map + extras list; **never publish**; STOP when the lesson type, art, counts, a book statement or a rule is in doubt.

## 7. Known gaps (owner decides)

1. The four references are **style demonstrations**, not curriculum lessons: topics were chosen to show every component; the page numbers (`ص 52`, `ص 24`, `p. 48`, `ص 31`) are illustrative. Their texts have **not** been checked against the Iraqi textbooks or by a subject teacher.
2. **Islamic reference is NOT VERIFIED and MUST NOT be published** (its verse and hadith were typed by the kit author; see Islamic RULES §6).
3. One lesson **type per subject** exists (listed in each RULES §2). Other types (poetry, rhetoric, reading, vocabulary, geometry figures, tables, seerah, fiqh, tajweed) → STOP.
4. No Chrome-only layout has been seen in the real app; mobile app rendering of the custom layout is NOT VERIFIED (text lives in blocks to protect it).
5. The gold-level block mix (19 blocks / 16 types) is not reached: these kits use 12–13 types.
