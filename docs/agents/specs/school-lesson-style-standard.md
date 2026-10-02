# School lesson style standard (for every book and every subject)

Owner rule (2026-10-02): **each book has its own structure** (table of contents, chapters and sections differ from book to book), but **the style and the way of explaining are the same everywhere: short explanation, then something to do, all interactive.** The reference is the live Grade 12 Chemistry lesson `examples/chemistry-g12-gold-lesson-1-1-04.json`.

## 1. What changes per book, what never changes
| Changes per book (from its own table of contents) | Never changes (this standard) |
|---|---|
| chapters, sections, their order and titles | the lesson rhythm (teach in a small bite, then do something) |
| number of lessons | the lesson shape and the required elements (section 3) |
| subject vocabulary, formulas, units | interactive blocks, at least 6 different kinds per lesson |
| one theme colour set per lesson, chosen from the topic | valid JSON, scoped CSS, mobile rule, right-to-left support |
The plan for a book (`docs/agents/books/<book>/plan.md`) records the book's real structure. The lessons all follow this standard.

## 2. The rhythm: teach a little, then play
In the gold lesson the student never reads more than a few sentences before an activity:
`hook -> goals -> activity -> short explanation -> activity -> short explanation + formula -> activity -> table -> activities -> "try the calculation yourself" -> quick checks -> memory/speed games -> final review -> closing question -> writing`.
Rules:
- A teaching section is **2-4 sentences** (plus a formula or a table when needed). Longer explanations are split by an activity.
- **Every teaching section is followed by an interactive block** that uses what was just explained.
- Activities go from recognition (flashcards, matching, categorize) to doing (drag words, fill blanks, estimate, type the answer, sort) to checking (true/false, quiz) to review (memory, balloon pop, speed quiz) to reflection (writing).

## 3. Required elements of every lesson
1. **Hero header:** chapter and lesson badge, title, one-line subtitle, minutes, book pages, number of activities. A small visual idea tied to the topic (the gold lesson shows a cold-to-hot gauge for heat).
2. **A hook:** a real-life question in a callout block at the start.
3. **Goals:** "by the end you can ..." with 3 items that the activities really test.
4. **Teaching sections** with headings, formulas in their own styled element, and a data table where the subject has data.
5. **At least 12 blocks and at least 6 different interactive types** (gold lesson: 19 blocks, 16 types). Menu: mysteryBoxes, flashcards, dragWords, fillBlanks, matching, categorize, hotspot, estimate, typeAnswer, sortOrder, trueFalse, quiz, memory, balloonPop, speedQuiz, writing (and the other allowed types in the spec).
6. **A closing question that returns to the hook**, then a writing block, then a closing footer that names the next lesson.
7. **Own theme:** colour variables per lesson chosen from the topic (e.g. heat: cold blue to hot orange), one font stack, generous spacing, line-height 1.7+.

## 4. Technical rules (checked by `node scripts/audit-school-lesson.js <lesson.json>`)
- Valid JSON (no raw line breaks inside strings, quotes escaped), passes the platform validator.
- Every layout placeholder `<div data-block="id">` exists; every block is placed.
- Every CSS rule starts with `.lesson-custom-scope`; a mobile `@media` rule is present; no `@import`, no scripts, no inline event handlers; only the allowed tags.
- Arabic text with `dir="rtl"`; numbers, units and formulas stay left-to-right inside it.

## 5. Content rules
- Own words and own numbers; never copy long passages, questions or figures from the book; short quotation with page number only.
- Every question has one clearly correct answer; each wrong option reflects a real mistake students make, and the explanation says which.
- Every claim is correct for the subject; the agent says "not verified" for anything it did not check against the book page.
- Terminology: the Arabic terms exactly as the book uses them.

## 6. Definition of done
Audit script prints `RESULT: PASS`, a reviewer (`school-qa`) approves, and a teacher spot-checks the first lessons of each book. Only then the owner loads it. An agent whose first lesson is clearly below this standard stops and redoes it before writing any other lesson.
