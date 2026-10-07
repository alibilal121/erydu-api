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
