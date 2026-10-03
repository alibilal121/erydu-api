# Vacuoles — explanation-only biology lesson

Update the existing Grade 12 biology lesson **الفجوات**, `lesson-g12-bio-1-1-12`, from textbook page 22. The owner's current instruction replaces the older activity-heavy style requirement for this lesson: **no questions, quizzes, exercises, or writing prompts**. The older gold-lesson audit therefore does not apply to its interactive-type count; the platform schema and layout checks still apply.

The lesson has seven explanatory sections and 15 narrative/media blocks. Original schematics show the vacuole membrane and contents, young and mature plant cells, an animal-cell comparison, cell sap, contractile-vacuole cycles, and food-vacuole digestion. A marked enrichment section connects the central vacuole with plant turgor without expanding into the full osmosis lesson. The footer names lesson 13 without teaching its content.

Two original **30-second H.264 MP4 videos** have Arabic captions baked in, native playback controls, and no autoplay. They show water collection/expulsion and food containment/digestion. Both are silent schematic animations, not microscope recordings. Combined MP4 size is about 365 KB. Written sequences, colour legends, captions, and static diagrams explain the processes independently of video playback. CSS supports mobile layouts and reduced-motion preferences.

## Preview

Open `preview/lesson-g12-bio-1-1-12.html`. It uses the learner's actual custom-layout sanitizer and matching core-block markup, with videos resolved to the bundled `media` directory. No network or account is needed. The preview bundle includes the platform's IBM Plex Arabic font from the supplied reference preview.

## Sources

- Supplied Iraqi Grade 12 biology textbook, printed page 22, section الفجوات; PDF SHA-256 `e01ae4e22815cbb0ffd0d2f9e0d35b6cbeecfcb62d9b745207adce731ac11db2`.
- [OpenStax Biology 2e — Eukaryotic Cells](https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells): central vacuole and turgor enrichment.
- [OpenStax Biology 2e — Passive Transport](https://openstax.org/books/biology-2e/pages/5-2-passive-transport): contractile vacuoles and water regulation.
- [OpenStax Biology 2e — Bulk Transport](https://openstax.org/books/biology-2e/pages/5-4-bulk-transport): membrane containment of food.

Prose and illustrations are original. Textbook terminology is retained. Teacher spot-check and separate school-QA approval have not been performed.

## Import and publish

The live API root is `/home/eryducom/apps/erydu-api`. Preserve its detached checkout and local edits by archiving this bundle into a separate directory.

```bash
(
  set -euo pipefail
  cd ~/apps/erydu-api
  git fetch origin feat/biology-vacuoles-explanation
  lesson_dir=$(mktemp -d "$HOME/biology-vacuoles-XXXXXX")
  git archive FETCH_HEAD docs/agents/reports/alibilal121/biology-vacuoles |
    tar -x -C "$lesson_dir"
  bundle="$lesson_dir/docs/agents/reports/alibilal121/biology-vacuoles"
  node "$bundle/import-lesson.cjs" --check
  node "$bundle/import-lesson.cjs" --publish
)
```

`--check` makes no database or media changes. `--draft` preserves the published snapshot. `--publish` updates both snapshots and cached flags. All modes verify lesson/content/media hashes, the exact live lesson ID and Arabic title, and the Grade 12 biology unit path. Before publication the importer copies original videos and posters to `public/uploads/school/biology-vacuoles-v1`, served by the existing `/api/uploads` route. Existing media with different hashes are never overwritten. No application restart is needed.

Before updating the lesson, it locks and backs up the complete target row in a private JSON file under `~/backups`. Updates occur inside a transaction, with semantic readback before commit and rollback on failure. The importer updates only lesson 12 and does not create curriculum records or alter other lessons.

## Validation and rebuild

From the API root:

```bash
node docs/agents/reports/alibilal121/biology-vacuoles/source/validate.cjs
node --test docs/agents/reports/alibilal121/biology-vacuoles/source/import-validation.test.cjs
node --check docs/agents/reports/alibilal121/biology-vacuoles/import-lesson.cjs
npm test -- --runInBand
```

The importer regression tests cover exact-target resolution, direct and translated Arabic titles, read-only checks, backups, both snapshots, zero cached exercises, preservation of the following lesson, draft mode, and rollback. Browser QA checks 360, 390, 768, and 1280 pixels: all 15 blocks placed once, no broken images, no form inputs, no script errors or horizontal overflow, anchor navigation, the explanatory accordion, and playback/seeking/pausing of both 30-second videos.

Media can be rebuilt with Python/Pillow (RAQM, DejaVu Sans fonts) and ffmpeg:

```bash
python docs/agents/reports/alibilal121/biology-vacuoles/source/build_media.py
python docs/agents/reports/alibilal121/biology-vacuoles/source/build_lesson.py
```

Then rebuild the preview with esbuild, React, React DOM, DOMPurify and the `daybook-web` layout-renderer source directory:

```bash
node docs/agents/reports/alibilal121/biology-vacuoles/source/build_preview.cjs \
  /path/to/daybook-web/src/components/lesson-renderer
```
