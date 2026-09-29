# PDF Book Ingestion

Goal: turn the owner's PDF books (all grades, 1–12 and above) into reviewed **draft** lessons, exercises and items on the platform, without copying protected text verbatim and without publishing anything automatically.

```
PDF (owner) → 1 intake → 2 extract → 3 structure ▶gate A → 4 align → 5 transform → 6 figures
            → 7 rights & safety ▶gate B → 8 QA ▶gate C → 9 draft import (scratch DB) → 10 owner review → 11 publish workflow (owner's go)
```
Gates (the pipeline stops and asks the owner): **A** approve the detected structure; **B** rights/safety clear; **C** QA approved before any import.

## Where things live
| Thing | Location |
|---|---|
| Original PDFs | `~/book-inbox/` (private; never in git, never in a web folder) |
| Working files per book | `~/book-imports/<book-id>/` (manifest, pages, structure, alignment, bundle, figures, reports) |
| Final drafts | school: `school_*` tables through the admin/import API and workflow; language: `courses/units/lessons/exercises` through the course-import flow |
| Reports | `book-imports/<book-id>/reports/` and a one-page status in the tracking issue |

## Rules
- Record for every book: title, edition, grade/level, subject, language, source, and the owner's statement of the right to use it. No record → no ingestion.
- Rewrite into the platform's lesson blocks; keep short quotations only, with a page reference.
- OCR: right-to-left aware, page numbers preserved, low-confidence pages flagged, nothing guessed.
- Everything is a draft version; nothing overwrites published content.
- Import to a scratch database first and view it as a learner before any real import.

## Agents
book-intake → book-pdf-extractor → book-structure-analyzer → book-grade-aligner → book-content-transformer (+ school-lesson-author / lang-exercise-generator, book-figure-handler) → book-rights-safety → book-ingest-qa → school-workflow-publisher. Led by `book-ingestion-lead`.
