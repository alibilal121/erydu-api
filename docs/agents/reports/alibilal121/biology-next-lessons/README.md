# Complete Grade 12 cytoskeleton lesson

The import updates the existing **هيكل الخلية** lesson with both **هيكل الخلية** and **الجسيم الحركي** from textbook pages 20–21. It stops before **الفجوات** on page 22.

Verified live inventory: `lesson-g12-bio-1-1-11` is هيكل الخلية; `lesson-g12-bio-1-1-12` is الفجوات. No separate kinetosome lesson exists. The manifest therefore contains **one combined lesson only**.

| Target | Imported file | Blocks | Interactive types |
| --- | --- | --- | --- |
| هيكل الخلية including الجسيم الحركي | lesson-g12-bio-1-1-11-complete.json | 34 | 14 |

The lesson follows the lysosome reference style: Arabic RTL, mint and dark teal visuals, three objectives, explanations alternating with platform activities, a closing question, writing reflection, and next-lesson footer. Coverage includes microfilaments, microtubules, centrioles and centrosomes, spindle formation, plant organizing centers, and kinetosomes/basal bodies. Native visual controls demonstrate contraction, spindle formation, and cilium movement. Reduced-motion CSS is included.

Open `preview/lesson-g12-bio-1-1-11-complete.html` for the offline preview with the platform renderer and embedded Arabic font. The standalone `-11.json` and `-12.json` files and previews are design examples only; neither is imported. In particular, the standalone kinetosome example **must never be imported into lesson 12**.

Source: supplied Iraqi Grade 12 biology PDF, pages 20–21, SHA-256 `e01ae4e22815cbb0ffd0d2f9e0d35b6cbeecfcb62d9b745207adce731ac11db2`. Diagrams are original HTML/CSS schematics. Separate teacher and school-QA approval remains pending.

## Server import

Fetching and archiving this bundle preserves the detached live checkout and its local edits.

```bash
(
  set -euo pipefail
  cd ~/apps/erydu-api
  git fetch origin pull/208/head
  lesson_dir=$(mktemp -d "$HOME/biology-20-21-XXXXXX")
  git archive FETCH_HEAD docs/agents/reports/alibilal121/biology-next-lessons |
    tar -x -C "$lesson_dir"
  bundle="$lesson_dir/docs/agents/reports/alibilal121/biology-next-lessons"
  node "$bundle/import-lessons.cjs" --check
  node "$bundle/import-lessons.cjs" --publish
)
```

`--check` is read-only. `--draft` saves draft content only. `--publish` saves and publishes the combined lesson. The importer checks content hashes and the running server validator, resolves the unique Arabic title, and verifies the Grade 12 biology unit path. Direct titles are authoritative, with legacy translations as a fallback.

It locks and backs up the complete target row in a private file under `~/backups`, then updates both content snapshots and cached flags in one transaction. Semantic readback must match before commit; failures roll back. It does not create curriculum records or change the vacuoles lesson.

Expected output:

```text
SUCCESS: 1 lesson published.
lesson-g12-bio-1-1-11: 34 published blocks
```

## Rebuild and validation

From the API root:

```bash
python docs/agents/reports/alibilal121/biology-next-lessons/source/build_lessons.py
python docs/agents/reports/alibilal121/biology-next-lessons/source/build_previews.py
node scripts/audit-school-lesson.js docs/agents/reports/alibilal121/biology-next-lessons/lesson-g12-bio-1-1-11-complete.json
node --test docs/agents/reports/alibilal121/biology-next-lessons/source/import-validation.test.cjs
npm test -- --runInBand
```

Import regression coverage includes title SQL, read-only checks, backups, cached flags, preservation of vacuoles, draft behavior, and rollback after readback failure. Browser QA covers all blocks, overflow, native visual controls, and platform quiz/fill/type feedback at widths 360, 390, 768, and 1280.
