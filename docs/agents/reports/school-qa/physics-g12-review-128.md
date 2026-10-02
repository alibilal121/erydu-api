# School QA review — Physics G12 PR #128

Verdict: CHANGES REQUESTED

Reviewed:
- `docs/agents/reports/books-erydu/physics-g12-pilot-lesson.json`
- `docs/agents/reports/books-erydu/physics-g12-plan.md`

## Findings

1. **Blocking parse error in the pilot lesson**
   - File: `docs/agents/reports/books-erydu/physics-g12-pilot-lesson.json`
   - Locations: block `b5` text and `layout.html` under `layout.html`.
   - The JSON contains raw line breaks inside a JSON string in `b5`, and the HTML string contains unescaped double quotes such as `class="ph-lesson"`. The file is therefore not valid JSON and cannot be loaded as an import/report artifact.
   - Fix: escape embedded newlines as `\\n` (or use a JSON-safe multiline representation) and escape inner quotes, or otherwise make the file valid JSON. A real parser/CI result was not run here.

2. **Capacitance explanation is conceptually misleading**
   - File: `docs/agents/reports/books-erydu/physics-g12-pilot-lesson.json`
   - Locations: blocks `b7` and `b9`.
   - The statements say that if charge doubles at constant voltage, capacitance doubles, and the summary repeats that increased charge means increased capacitance. For a fixed capacitor, capacitance is a property of the geometry/material; `C = Q/\\Delta V` relates charge and voltage. At fixed voltage, doubling Q for the same capacitor is not a valid general explanation for doubling C.
   - Fix: rewrite the true/false item and summary so they distinguish the defining relation from the physical dependence of capacitance. If the intended lesson is about changing the capacitor itself, state the changed geometry/dielectric explicitly.

3. **Checklist coverage is incomplete for learner-facing bilingual review**
   - File: `docs/agents/reports/books-erydu/physics-g12-pilot-lesson.json`
   - Locations: blocks `b1`–`b9`.
   - The pilot lesson has Arabic content with an English title, but it does not provide a complete Arabic/English pair for the learner-facing explanations and questions. Arabic/English consistency and the learner-view walkthrough therefore remain not verified.
   - Fix: either provide the repository-required bilingual fields/blocks for this school content or document why this artifact is intentionally Arabic-first and where the English counterpart lives, then verify that both render correctly.

4. **Assessment metadata is not sufficient to verify repository item requirements**
   - File: `docs/agents/reports/books-erydu/physics-g12-pilot-lesson.json`
   - Locations: blocks `b6`, `b7`, `b8`.
   - The quiz/matching blocks include answer information, but no explicit skill link or stated misconception field is present in the artifact itself. The single quiz explanation names likely errors, but the required per-item misconception/skill mapping is not explicit.
   - Fix: add or link the repository-supported fields for skill IDs and misconception metadata for each assessable item, or provide the corresponding import mapping artifact and verify that every item resolves to an existing skill.

5. **Repository references and rights/grade checks remain not verified**
   - File: `docs/agents/reports/books-erydu/physics-g12-plan.md`
   - Locations: “Skills graph seed”, “Risks and owner questions”, and “Ingestion gates”.
   - The plan explicitly marks the short skill names as a proposed seed, rights as not independently verified, and several prerequisites/app rendering/formula decisions as not verified. No existing skill IDs, school-table references, or import-bundle validation were verified in this review.
   - Fix: before approval, resolve the proposed skills against the existing school skill graph, confirm the bundle/block schema, and obtain the rights/school-adoption decisions required by the plan.

## What was not verified

- The source PDF itself and page-level factual accuracy were not independently rechecked in this run.
- Live database/platform rendering was not checked.
- CI/parser tests were not run.
- Existing skill IDs, lesson/unit references, and import mappings were not verified from repository files in this run.

## Next action

Fix the blocking JSON validity issue and the capacitance explanation first, then rerun school QA against the corrected artifact and the resolved skill/import mappings.

Agent: school-qa
