# Islamic education (Grade 12) — intake (book page → filled spec)

The agent fills `spec-<lesson-id>.md` **completely** before copying any generator. A blank field = STOP. Send the owner the spec when it contains an extra, an Art Request or any doubt.

## 1. Procedure
1. Receive from the owner: lesson id, title, pages, unit/chapter name, previous and next lesson titles.
2. Read the pages; write every statement as `B1, B2, …` in your own words (one fact each). Mark figures `F1…` and «للاطلاع»/«for information» if printed.
3. Run the **eligibility test** (RULES §2): PASS/FAIL per line with the B-numbers. Any FAIL → STOP.
4. Fill the spec (§2). Every sentence traces to a B-number or to an owner-approved extra.
5. **Art inventory** (§3). Anything not REUSE → Art Request → STOP until approved.
6. Copy `islamic/gen.py` to `<lesson-id>/gen.py`; edit CONTENT only (RULES §10); build; run all gates and tests (`NEW-KITS-COMMON-RULES.md` §5); view every screenshot.
7. Deliver: JSON, preview, test log, coverage map, extras list. **Do not publish.**

## 2. Spec template
```
LESSON ID / TITLE / PAGES / UNIT / PREVIOUS / NEXT
BOOK STATEMENTS B1 …            FIGURES F1 …
SOURCES {ayah and hadith: text, reference, source file, verified_by — copied into sources.json by the owner}
MEANING {textbook explanation of the verse and the hadith}
FRUITS (3+) {as named in the text}
KINDS (3) {name — description}
BEHAVIOURS (6) {3 right, 3 wrong}
HERO: badge, sub, meta page, N activities (computed)        OBJECTIVES [3]
TEXT BLOCKS: every id in RULES §5, each with its B-numbers
VIDEO: label, captions [6], chips [6], tags/labels (as the reference has), scene art {REUSE | NEW}
LABS: every row of RULES §7 with title and note
PREDICT: question + 3 options (wrong, correct, wrong) with feedback
GAMES + QUESTIONS: every id of RULES §5 with full content and answers
COVERAGE MAP: B1 → block/section …        EXTRAS: list + approval
```

## 3. Art inventory (one line per picture)
| Picture | In kit? | Decision |
|---|---|---|
| everything the reference lesson draws (see RULES §8) | yes | REUSE |
| any other drawing (another function family / diagram / tense timeline variant / verse layout) | no | NEW → Art Request |

**Art Request:** `Picture / Used in (scene or lab) / Why the kit cannot reuse it / RULES §8 recipe that applies / Book facts (B-numbers)`. Do not draw until the owner answers; a drawn sprite is shown to the owner (alone, in its scene, at 390 px) and used only after written approval.

## 4. Reviewer step
The coverage map and the lesson text go to a **Islamic-education** teacher before publication. The delivery report records «teacher check: pending/done»; until done the lesson is **NOT VERIFIED by a teacher**.
