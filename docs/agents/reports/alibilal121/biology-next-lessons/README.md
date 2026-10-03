# Grade 12 biology: cytoskeleton and kinetosome

Owner request: continue the lysosome lesson's visual quality from **هيكل الخلية**, printed page 20, and stop before **الفجوات**, which starts at the top of printed page 22.

| Lesson | Source pages | Blocks | Distinct activity types | Default reference ID |
|---|---|---:|---:|---|
| هيكل الخلية | 20 and the opening paragraph of 21 | 19 | 14 | `lesson-g12-bio-1-1-11` |
| الجسيم الحركي | 21, section 7 and figure 1-14 | 16 | 12 | `lesson-g12-bio-1-1-12` |

The 12th ID is a reference ID, not a claim about the live database. The importer resolves each actual target by its unique Arabic title in `unit-g12-bio-1-1`, then checks Grade 12 and Biology. It uses the lesson row's `title_ar`, matching the server's lesson-path display, and falls back to the translations table when the direct title is empty. It refuses ambiguous, missing, or archived targets. It does not create a lesson or modify the curriculum structure. Vacuoles and all later sections are excluded; the second lesson's footer simply names the next topic.

## Deliverables

- `lesson-g12-bio-1-1-11.json` and `lesson-g12-bio-1-1-12.json`: production lesson content (`version`, `blocks`, `layout`).
- `preview/lesson-g12-bio-1-1-11.html` and `preview/lesson-g12-bio-1-1-12.html`: local interactive previews. Download the **whole preview directory**, then open either HTML. The shared `app.js` and `app.css` must remain beside them.
- `manifest.json`: metadata and SHA-256 hashes used by the importer.
- `import-lessons.cjs`: preflight, backed-up draft import, or backed-up publishing.
- `source/build_lessons.py`: original content and code-drawn diagrams; regenerates the two lesson JSON files and manifest.
- `source/build_previews.py`: refreshes the preview HTML wrappers after regeneration.
- `source/import-validation.test.cjs`: checks target identity, read-only preflight, backup/flags, draft preservation, and rollback.

## Design and learning flow

Arabic RTL, mint/teal cellular scenes, responsive layouts, topic-specific diagrams, native expandable experiments, recognition/practice/check/review activities, and a final writing prompt returning to the opening question. Teaching sections are short and followed by a relevant activity. Both lessons have a hook callout, three objectives, hero metadata, a comparison table, review games, a closing question, writing, and a next-lesson footer. Reduced-motion preferences are supported. Layout HTML has no scripts, event handlers, inline style attributes, or external resources. Preview JavaScript is separate and is never imported into lesson content.

The current web HTML sanitizer strips radio/checkbox `type` attributes in the tested library configuration. The visual controls therefore use native `details`/`summary`, which remain functional after sanitization. No application renderer code is changed by this PR.

Local previews use the actual layout sanitizer/renderer and the relevant interactive block components from `daybook-web` main commit `119fc216cbb0744e3660195131ad935a77827175`, bundled with React, DOMPurify, Tailwind utilities, and a small offline Arabic UI dictionary. Preview responses stay local and are not sent to the API. The production app may use a different deployed renderer or localization version.

## Book alignment

The supplied `احياء(1).pdf` was read visually at printed pages 20, 21, and 22. Printed and PDF page numbers coincide here. Source SHA-256: `e01ae4e22815cbb0ffd0d2f9e0d35b6cbeecfcb62d9b745207adce731ac11db2`.

| Book point | Lesson coverage |
|---|---|
| Cytoskeleton gives support, maintains shape, participates in movement and organelle transport | Lesson 11 section 1, fill/check activities and closing writing |
| Book's account of microfilaments, actin, myosin, contraction and relaxation | Lesson 11 section 2, protein matching and motion model |
| Tubular microtubules, tubulin, chromosomes, material transport, cilia and flagella | Lesson 11 section 3, categorization and quiz |
| Centrosomes near the nucleus; usual centriole pair; nine triplet groups in each centriole | Lesson 11 section 4 and original cross-section model |
| Duplication, opposite poles and spindle fibers; plant cells still have microtubule-organizing centers and microfilaments | Lesson 11 section 5, order/true-false/quiz activities |
| Kinetosome resembles centriole, sits at cilium/flagellum base, contributes to their movement, also called basal body | Lesson 12 sections 1-3, location model, comparisons, checks and writing |

All diagrams are original code-drawn illustrations; book figures and passages are not copied. Nine groups of three are shown for centriole/basal-body cross sections, not for a cilium's axoneme. The 27-tubule total is explicitly labeled as a calculation derived from nine triplets. Cargo movement, filament sliding, spindle transition, and ciliary beating are simplified illustrative additions, not measured biological simulations. The microfilament/protein grouping and plant/centrosome statements are attributed to the book's presentation rather than expanded into universal taxonomic claims.

## Server use

The server is on a detached HEAD with local changes, so download the bundle independently. Run from the live API checkout; the script uses **its** `.env`, database module, current content validator and flag computation. No checkout, dependency installation, process restart, migration, or deletion is needed for this content update.

```bash
(
set -euo pipefail
cd ~/apps/erydu-api
git fetch origin feat/biology-cytoskeleton-kinetosome
lesson_dir=$(mktemp -d "$HOME/biology-20-21-XXXXXX")
git archive FETCH_HEAD docs/agents/reports/alibilal121/biology-next-lessons |
  tar -x -C "$lesson_dir"
bundle="$lesson_dir/docs/agents/reports/alibilal121/biology-next-lessons"
node "$bundle/import-lessons.cjs" --check
node "$bundle/import-lessons.cjs" --publish
)
```

`--check` is read-only and prints the resolved lesson IDs. `--draft` saves only draft content, preserving published snapshots. `--publish` saves and publishes **both** lessons, updating the cached exercise count and custom-layout flag. Both write modes first save both complete old rows to a private JSON backup under `~/backups/`, then update within one transaction and verify readback. A failure rolls back both changes. It never imports or publishes the previous lysosome lesson, vacuoles, or any other topic.

## Validation

- Both current repository lesson audits: PASS, zero warnings.
- Every block is placed exactly once; Arabic RTL, safe HTML, scoped CSS, mobile and reduced-motion rules checked.
- Real renderer browser checks at 360, 390, 768 and 1280 px: no horizontal page overflow, empty blocks, or browser exceptions.
- Native visual controls, quiz/explanation feedback, fill-in blanks, and typed-answer interactions exercised successfully. Visual screenshots inspected for hero, network, cilia, triplet cross-section and spindle views.
- `npm test -- --runInBand`: 21 suites and 173 tests pass.
- `node --test .../source/import-validation.test.cjs`: 6 tests pass, including actual SQL preflight with direct lesson titles and an empty translations table, legacy-title fallback, and rollback on failure of the second lesson. The SQL regression test requires Node's optional `node:sqlite` module; older Node versions skip that one test.
- Generator Python and importer JavaScript syntax checked; manifests and uploaded hashes verified.
- Live server/database execution, all activity permutations, dedicated school-qa approval and teacher spot-check: not performed. This PR is ready for owner/content review; automated success does not substitute for teacher review.
