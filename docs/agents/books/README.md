# Books: one agent per book

A **book** is one subject in one grade (two terms). `registry.json` lists all 126, with their content as read from the live database on 2026-10-07, a `wave` (the order they start) and, for Grade 12 Physics, the agent that already owns it (`books-erydu`).

```
docs/agents/books/
  registry.json                 all 126 books, status and wave
  <grade>-<subject>/            one folder per book, owned by its steward (e.g. g12-math/)
    README.md                   book record: title, edition, rights statement, PDF location
    plan.md                     units and lessons mapped to the ministry syllabus
    status.md                   planned / drafted / reviewed / published counts
    questions.md                open questions for the owner
    drafts/                     lesson drafts (one PR per lesson or 400 lines)
  exams/<grade>-<subject>/      mock exams (school-mock-exam-author)
```

Steward id = `book-<grade>-<subject>` (for example `book-g12-math`). The scope for the agent is `docs/agents/books/<grade>-<subject>/**` in `docs/agents/scopes.json`. Only wave 1 is registered there for now.

**Start rule:** a steward does nothing until its `README.md` has the owner's rights statement and the PDF is in `~/book-inbox/` (see `BOOK-INGESTION.md`). The PDFs themselves never go into git.

**Waves** (national-exam grades first; which grades are national-exam grades is an assumption to confirm): 1 Grade 12 · 2 Grade 9 · 3 Grade 6 · 4 Grades 11 and 10 · 5 Grades 8 and 7 · 6 Grades 5 and 4 · 7 Grades 3, 2, 1 · 8 KG1, KG2 · 9 Vocational 1-3.

## One file per book: `<grade>-<subject>/BOOK.md` (added 2026-10-07)

All 126 books have a `BOOK.md` (folder `docs/agents/books/<grade>-<subject>/`, e.g. `g12-biology/`). It holds, in this order: identity (grade, stage, **branch**, subject, official book title, terms), where the book sits in the platform, the school rules, the book structure (unit/lesson numbering and Arabic titles exactly as the printed book), known defects, the **work log** (what, how, book pages from → to, PR, review) and a progress table.

- **Model:** Grade 12 Biology (units `ch1`–`ch5`, lessons `ch<N>-<NN>`, Arabic titles only). Chemistry and Physics Grade 12 are pre-filled from the live database. Every other book starts empty; the agent fills section 4.1 from the printed table of contents before writing a lesson.
- **Who edits:** whichever existing agent works on that book (`school-lesson-author`, `school-curriculum-architect`, `books-erydu` for physics). No new accounts are needed. Append work-log rows only; never edit old rows.
- **Regenerate:** `node scripts/books/gen-book-files.js` creates missing files only (`--force` overwrites, which would erase work logs: do not).
- Physics Grade 12 keeps its plan in `physics-g12/`; its `BOOK.md` is `g12-physics/BOOK.md`.
