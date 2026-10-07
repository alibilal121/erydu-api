# 01 — Block catalogue (the only allowed shapes)

All shapes below are copied from the reference generators. A prop that is not shown MUST NOT be added. Every block has `id` (string, unique, from the fixed id list of the subject RULES), `type`, and either `content` (text blocks) or `props`.

## 1. The 27 block types the validator accepts

`heading paragraph image video audio exercise callout divider trueFalse matching flashcards quiz writing dragWords fillBlanks typeAnswer categorize sortOrder memory hotspot estimate speedQuiz balloonPop mysteryBoxes answerCatcher snakeKnowledge answerCannon`

In the JSON, interactive ones are written with the prefix `custom.` (e.g. `custom.quiz`); `paragraph` has no prefix. **Used by the references (the only ones allowed for now):** `paragraph`, `custom.callout`, `custom.fillBlanks`, `custom.categorize`, `custom.sortOrder`, `custom.dragWords`, `custom.flashcards`, `custom.quiz`, `custom.trueFalse`, `custom.matching`, `custom.typeAnswer`, `custom.balloonPop`, `custom.speedQuiz`, `custom.writing`; and (Physics only) `custom.hotspot`, `custom.memory`.
**Physics Type N (numeric pilot) only:** `custom.estimate`.
**Never used, never allowed without owner order:** `heading`, `image`, `video`, `audio`, `exercise`, `divider`, `mysteryBoxes`, `answerCatcher`, `snakeKnowledge`, `answerCannon`.

## 2. Lesson JSON envelope

```json
{ "version": 1,
  "blocks": [ ... ],
  "layout": { "html": "<div class=\"ph-lesson ph-ar\">…</div>", "css": ".lesson-custom-scope …" },
  "i18n": { "ar": {"blocks": [...], "layout": {...}}, "en": {"blocks": [...], "layout": {...}} } }
```
Biology: **no `i18n`** (Arabic only; base `blocks` and `layout` are Arabic). Physics: base = Arabic, plus `i18n.ar` and `i18n.en` exactly as the reference does. The block ids in `ar` and `en` are identical and in the same order.

## 3. Text blocks

```json
{ "id": "p_intro", "type": "paragraph", "content": [ { "text": "…" } ] }
{ "id": "c_def",  "type": "custom.callout", "props": { "kind": "info",    "text": "…" } }
```
`kind` is `info`, `tip` or `warning`. Paragraph text keeps line breaks (`\n`), so summary lines are separated by `\n` and start with `✓ `. No markdown, no HTML in text.

## 4. Learning games (not counted as exercises)

```json
{ "type": "custom.fillBlanks", "props": { "title": "…", "text": "… *word* … *word* …", "caseSensitive": false } }
{ "type": "custom.dragWords",  "props": { "title": "…", "text": "… *word* … *word* …", "extraWords": ["…", "…"] } }
{ "type": "custom.categorize", "props": { "title": "…", "groups": [ {"name": "…", "items": ["…"]}, {"name": "…", "items": ["…"]} ] } }
{ "type": "custom.sortOrder",  "props": { "title": "…", "instruction": "…", "items": ["step 1 (in CORRECT order)", "…"] } }
{ "type": "custom.flashcards", "props": { "title": "…", "cards": [ {"front": "…", "back": "…"} ] } }
{ "type": "custom.typeAnswer", "props": { "question": "…", "answers": ["…", "…"], "hint": "…", "caseSensitive": false } }
{ "type": "custom.balloonPop", "props": { "title": "…", "prompt": "…", "seconds": 25, "correct": ["…"], "wrong": ["…"] } }
{ "type": "custom.speedQuiz",  "props": { "title": "…", "seconds": 45, "lives": 3, "questions": [ {"q": "…", "options": ["…","…","…","…"], "answerIndex": 0} ] } }
{ "type": "custom.writing",    "props": { "prompt": "…", "hint": "…", "sample": "…" } }
```
- `*word*` marks a blank; the text must read correctly with the starred words removed.
- `sortOrder.items` are listed in the CORRECT order (the app shuffles them).
- `typeAnswer.answers`: include the spelling variants a student may type; the hint must not contain the answer.
- `writing.sample` is a model answer built only from the book facts.
- Physics Type N only: `custom.estimate` `{ "question": "…", "unit": "kV", "min": 0, "max": 200, "step": 5, "answer": 90, "tolerance": 5 }` — the question must state every given value with its unit; `tolerance` is in the same unit as `answer`.
- Physics-only: `custom.memory` `{ "title": "…", "pairs": [ {"a": "…", "b": "…"} ] }` (6 pairs); `custom.hotspot` `{ "title": "…", "imageUrl": "data:image/svg+xml,…", "targets": [ {"label": "…", "x": 50, "y": 25, "r": 9} ] }` where x, y, r are percentages of the 100×100 image and the **label is the thing to find**.

## 5. Counted exercises (these four types only)

```json
{ "type": "custom.quiz",      "props": { "question": "…", "options": ["…","…","…","…"], "answerIndex": 2, "explanation": "…" } }
{ "type": "custom.trueFalse", "props": { "question": "…", "answer": true } }
{ "type": "custom.matching",  "props": { "title": "…", "pairs": [ {"left": "…", "right": "…"} ] } }
```

## 6. Placement

In `layout.html` every block appears exactly once as `<div class="ph-slot"><div data-block="ID"></div></div>`. A block without a slot, or a slot without a block, is an error (gate G8). The order of the `blocks` array equals the order of the slots in the HTML.

## 7. Fixed block ids and counts

Per subject in `BIOLOGY-RULES.md` §5 and `PHYSICS-RULES.md` §5. An agent never renames an id, never adds a block, never removes a block.
