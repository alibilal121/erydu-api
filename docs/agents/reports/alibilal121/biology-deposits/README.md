# Cytoplasmic deposits — visual explanation lesson

Update **محتويات غير حية في السايتوبلازم**, `lesson-g12-bio-1-1-13`, in the existing Grade 12 biology unit. The lesson covers printed page 22, after الفجوات and before النواة. It does not teach the nucleus section.

The owner's current instructions replace the older assessment-heavy requirements: **no questions, quizzes, exercises, or writing prompts**, and **no actual videos**. The platform schema, security, scope and layout checks still apply. The older audit's minimum activity counts do not apply to this explanation-only lesson.

The lesson has **16 explanatory blocks** and original schematic illustrations. It uses:

- A 30-second visual story that spotlights five forms of cytoplasmic deposits, with Arabic captions, play/pause and replay.
- Five expandable material cards: lipid droplets, glycogen, protein-containing secretory granules, pigments, and the varied granular contents described in the textbook.
- A 15-second secretion scene: storage, movement toward the cell membrane, membrane fusion and release into the fluid outside the cell. Each stage also has a separate static card.
- A liver comparison, a five-part summary map, bilingual terminology and written explanations of the visual story.

These are **HTML/CSS animations controlled by native `details` elements**, following the supplied guide's method. No JavaScript is stored in the lesson, and it contains no MP4, video/audio block, iframe, external image request, or media installation. Play/pause preserves position; replay switches between equivalent keyframes to restart the cycle. The chapter links jump to the explanatory cards. Native controls support keyboard activation. Reduced-motion mode provides stable diagrams and the same readable material cards and manual stages.

## Preview

Open `preview/lesson-g12-bio-1-1-13.html`. The offline preview bundles the learner's actual custom-layout sanitizer and matching paragraph/callout markup. It includes the IBM Plex Arabic font from the supplied guide preview. JavaScript in this preview renders the platform layout; the importable lesson itself is HTML/CSS only.

All images are original SVG schematics embedded as data images, which the platform sanitizer permits. Colours, sizes, counts and animation timings are illustrative. The composite cell introduces five categories; it does not imply that every cell contains all five together.

## Sources and scope

- Supplied Iraqi Grade 12 biology textbook, printed page 22, **ثانيًا: المحتويات غير الحية للخلية**; PDF SHA-256 `e01ae4e22815cbb0ffd0d2f9e0d35b6cbeecfcb62d9b745207adce731ac11db2`.
- [OpenStax Biology 2e — Bulk Transport](https://openstax.org/books/biology-2e/pages/5-4-bulk-transport): supplementary membrane-fusion illustration of secretion.
- [Molecular Biology of the Cell — Exocytosis](https://www.ncbi.nlm.nih.gov/books/NBK26892/): storage in secretory granules and release.

The lesson retains the textbook's term المخلفات السايتوبلازمية while explaining that it includes storage, secretion and pigments. “Nonliving” does not describe the host cell as dead. The final category follows the page's described examples and does not generalise that all enzymes, hormones or vitamins always occur in membrane-bound granules. Membrane fusion is clearly marked as a supplementary illustration. Prose and diagrams are original. Teacher review and separate school-QA approval have not been performed.

## Import and publish

Run from the live API root. Archive this bundle into a separate directory to preserve the server's detached checkout and local edits.

```bash
(
  set -euo pipefail
  cd ~/apps/erydu-api
  git fetch origin feat/biology-deposits-interactive
  lesson_dir=$(mktemp -d "$HOME/biology-deposits-XXXXXX")
  git archive FETCH_HEAD docs/agents/reports/alibilal121/biology-deposits |
    tar -x -C "$lesson_dir"
  bundle="$lesson_dir/docs/agents/reports/alibilal121/biology-deposits"
  node "$bundle/import-lesson.cjs" --check
  node "$bundle/import-lesson.cjs" --publish
)
```

`--check` performs a read-only preflight. `--draft` updates the draft and preserves the published snapshot. `--publish` updates both snapshots, published status and cached layout/exercise flags. The importer verifies the bundle hash, the current server validator, exact live ID and Arabic title, and the Grade 12 biology curriculum path. It supports direct Arabic titles and the legacy translations table.

Before writing, it locks and backs up the complete target row to a private JSON file under `~/backups`, then updates inside a transaction and compares parsed readback before commit. Failures roll back. Only lesson 13 is updated; no curriculum records are created. No files need to be installed in `public/uploads`, and no application restart is needed.

## Validation and rebuild

From the API root:

```bash
node docs/agents/reports/alibilal121/biology-deposits/source/validate.cjs
node --test docs/agents/reports/alibilal121/biology-deposits/source/import-validation.test.cjs
node --check docs/agents/reports/alibilal121/biology-deposits/import-lesson.cjs
npm test -- --runInBand
```

Importer regression tests cover target resolution, direct and translated titles, read-only preflight, private backups, both snapshots, zero cached exercises, preservation of lesson 14, draft mode and rollback. Browser QA at 360, 390, 768 and 1280 pixels checks all 16 blocks, image loading, no form/media elements, no script errors or horizontal overflow, keyboard disclosure controls, navigation, every caption, repeated replay, pause, the moving secretory granule and released particles. Reduced-motion mode is checked separately.

Rebuild the lesson with Python 3, then rebuild the preview with esbuild, React, React DOM, DOMPurify and the `daybook-web` layout-renderer source directory:

```bash
python source/build_animations.py
python source/build_lesson.py
node source/build_preview.cjs /path/to/daybook-web/src/components/lesson-renderer
```

The final three commands run from this bundle's directory. No video encoder, media assets or external image service is needed.
