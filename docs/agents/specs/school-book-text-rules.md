# Book text rules — owner decision, 2026-10-07 (these OVERRIDE older "own words" wording everywhere)

The school books are **official books**. Their text is not ours to change. These rules apply to every school lesson, every grade, every subject, every agent.

## 1. Text: only the book, exactly as printed
1. The only source of lesson text is **the PDF the owner gives the agent** for that book (`~/book-inbox/`, never in git). **No other text** from anywhere else: no other books, no websites (no OpenStax or similar), no AI-written explanations, no "enrichment" paragraphs, no added examples, no added questions.
2. Text is used **word for word**: same words, same order, same punctuation, same numbers/units, same headings. Do not reword, summarise, shorten, simplify, translate or "fix" it. Obvious printing mistakes are **not corrected in the lesson**; write them to `docs/agents/books/<grade>-<subject>/questions.md` (page, line, what looks wrong) for the owner.
3. Arabic only. Terms and spelling exactly as the book uses them (this includes terms in Latin letters that the book prints).
4. Titles, numbering, definitions, laws, formulas, tables, lists, notes, boxes, captions, exercises and end-of-chapter questions are **book text** and follow the same rule.

## 2. Completeness: nothing cut, nothing skipped
1. A lesson contains **all the book text of its pages**, from the first line of its section title to the last line before the next section: every paragraph, list item, table, formula, definition, box, caption, note and exercise. Nothing is left out because it is "too long" or "not important".
2. Page ranges are **not cut off**: if a section continues across pages, the lesson continues. If a section starts mid-page, take from the title to the end of the section, and note the page.
3. If a lesson would be very long, **split it by the book's own sub-headings** into consecutive lessons (same numbering rule, in book order) — never by dropping text.
4. Order is the book's order. Content that the book places in one place is not moved.
5. **Coverage check (required, before every PR):** the agent counts, per lesson, the paragraphs, list items, tables, formulas, boxes, figures and exercises in the page range of the PDF and the same items in the lesson, and writes both numbers in the work log ("Text coverage" column). The numbers must match. If they do not, the lesson is not sent for review. If an item could not be read from the PDF (scan quality), say which, do not guess.

## 3. What the agent is allowed to do (style and features only)
- **Presentation:** the screen style of the model lesson `lesson-g12-bio-1-1-12` (hero, numbered sections, cards, colour, layout; see `school-lesson-model-bio-g12-ch1-12.md`), with the book's text placed into it as it is.
- **Features:** the platform's own features, as in the feature-model lesson `lesson-g12-bio-1-1-10` (see the lesson plan document when it lands): interactive blocks, flashcards, quizzes, videos, glossary, navigation. Interactive items use **only facts stated in the book text**, and quiz wording uses the book's own wording; every question names the page it comes from.
- **Images:** may be redrawn originals that look similar to the book's figures (same idea, same labels, same numbering and caption text). Do not copy the book's scanned pictures. A figure with a caption keeps the book's caption **word for word**. Each redrawn figure notes "figure x, page y".
- Colours, spacing, animation, order of the screen elements, navigation and icons are ours. The words are the book's.

## 4. What changes in the model lesson's style because of these rules
- No "enrichment" section, no outside source links, no added "hook", "goal" or "closing question" text, no added summary written by the agent. A summary card is allowed **only** if the book itself has a summary/"خلاصة" box, copied exactly.
- Short interface labels (section kickers, "الدرس التالي", buttons, "العودة إلى بداية الدرس") are part of the platform, not lesson text, and may stay.
- The book page (`الكتاب · ص <from> – <to>`) shown in the hero is the real page range.

## 5. Rights
These rules assume the owner has the right to use the books as the platform's lesson content. The owner states this in `BOOK.md` (Rights row) per book; gate B in `BOOK-INGESTION.md` still applies. Agents never publish; the owner publishes.

## 6. Review (what `school-qa` and the teacher check)
Page range stated · text identical to the PDF (spot-check at least 3 paragraphs per lesson word for word) · coverage numbers match · nothing from outside the PDF · figures redrawn, captions exact · work-log row complete.
