# Physics and biology lesson style references

These owner-supplied examples document the intended visual direction for book lessons. The original JSON, plans, and generator sources are preserved byte for byte. They are reference material for review, not a live curriculum import or a replacement for the shared school lesson standard.

## Biology example

- [Grade 12 biology: lysosomes — lesson JSON](biology-style/original/lesson-g12-bio-1-1-10.json)
- [Standalone visual preview](biology-style/original/lesson-g12-bio-1-1-10-preview.html) — download and open locally. Quiz/game blocks are visual placeholders; use the JSON in the platform renderer to exercise them.
- [Lesson plan](biology-style/original/lesson-plan-g12-bio-1-1-10.md)
- [Original generator](biology-style/original/source/gen.py)

The separately uploaded biology JSON is byte-identical to the JSON in the ZIP, so only one copy is included. The design uses Arabic RTL, a topic-based palette, CSS animations, expandable explanations, three visual experiments, and an end-of-lesson activity section. The JSON has 31 blocks and 12 distinct interactive types. Generator scripts retain their original local paths and are archived sources; they were syntax-checked but not executed.

## Physics references

- [Introduction](physics-style/original/lesson-g12-phys-1-0-01.json): 21 blocks, 16 interactive types.
- [Lesson 1-1-02](physics-style/original/lesson-g12-phys-1-1-02.json): 27 blocks, 16 interactive types.
- [Lesson 1-1-03](physics-style/original/lesson-g12-phys-1-1-03.json): 28 blocks, 14 interactive types.
- [Book structure](physics-style/original/physics-g12-structure.json) and [lesson/page mapping](physics-style/original/physics-g12-lessons-pages.csv).
- Original sources are under `physics-style/original/source/`.

## Review against the existing standard

Reference: [school lesson style standard](../../specs/school-lesson-style-standard.md) and [Chemistry gold lesson](../../specs/examples/chemistry-g12-gold-lesson-1-1-04.json).

All four lesson JSON files pass `node scripts/audit-school-lesson.js <file>` against the current platform validator with zero warnings. This confirms the automated technical checks; it does not establish every editorial requirement.

The biology example includes a hero, three objectives, RTL, scoped CSS, responsive rules, block placement, a writing activity, and a footer naming the next lesson. It still differs from the shared editorial standard:

- Most recognition/check/review activities are grouped at the end, whereas the standard calls for an activity immediately after every short teaching section. Expandable diagrams and the embedded prediction interaction help, but do not consistently enforce that rhythm.
- The opening question is a paragraph, rather than the required hook callout. The first callout is a definition.
- The final writing prompt concerns the tadpole transformation; an explicit closing question returning to the opening cell-cleaning hook is missing.

Preserve these originals as the owner's design references. Before promoting a biology lesson to a gold example or importing it, resolve those editorial differences, check the wording and scientific explanations against the book page, and obtain the standard's school-qa review and teacher spot-check.

## Verification (2026-10-03)

- Repository lesson audit: all four lessons PASS, zero warnings each.
- Biology's archived local audit: PASS, zero warnings.
- All supplied JSON parses; all supplied Python sources pass syntax parsing; both JavaScript audit sources pass `node --check`.
- Standalone preview source has no script tags and no external `src`/`href` resource URLs. Visual browser review was not run because the local Chromium executable is unavailable.
- `npm ci --ignore-scripts --no-audit --no-fund` succeeded. `npm test -- --runInBand`: 21 suites and 173 tests passed.
- Original files match the supplied ZIP byte for byte; `AGENT-ID` paths were renamed to `alibilal121`. The preview is the separately supplied HTML, also preserved byte for byte.
- Book-page accuracy, complete production-renderer behavior, school-qa approval, and teacher review: not verified.

The ZIP's `README-NOT-PUSHED.md` and `MANIFEST.txt` are packaging metadata and are not copied into the repository, since their status and paths would be misleading after this upload.
