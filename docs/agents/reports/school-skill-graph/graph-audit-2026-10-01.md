# School skill graph audit — 2026-10-01

## Scope and evidence
- Read from `main`: `AGENTS.md`, `docs/agents/SCHEDULE.md`, `docs/agents/scopes.json`, `docs/agents/OWNERSHIP.md`, `docs/agents/FEATURES.md`, and `docs/agents/AGENT-PROMPTS.md`.
- Read skill implementation files: `routes/school/skillAdminRoutes.js`, `services/school/skillService.js`, `services/school/skillBulkImportService.js`.
- No `freeze` label was found on open issues in this run.
- The expected curriculum/bridge report paths were not found at the queried locations.
- Live data is not verified; no live database was queried. No code or tests were run.

## Findings

### 1. Prerequisite cycle protection — high priority
**Verified:** `skillService.addPrereq` rejects self-links only. It does not check whether adding an edge would create a longer cycle. `skillBulkImportService.commitImport` also inserts prerequisite edges without cycle detection.
**Impact:** The graph can become cyclic even though the agent contract requires it to remain acyclic.
**Status:** Requires owner-api implementation in the allowed service files.

### 2. Bulk-import forward-reference behavior — medium priority
**Verified:** Preview accepts any code present anywhere in the CSV, while the inline comment says prerequisites must already exist or appear earlier. Commit uses a two-pass import, so later-row references are accepted in practice.
**Impact:** The documented contract and implementation differ; reviewers cannot rely on row order as a safety signal.
**Status:** Requires owner-api clarification/fix in the allowed service file.

### 3. Graph coverage and orphan analysis — not verified
The repository data files, migrations, seed scripts, lesson/item records, and translation rows were not enumerated in this connector run. Therefore the following are **not verified**:
- skills with no prerequisites and no dependants
- prerequisite loops in stored data
- duplicate or near-duplicate skills
- skills with no lesson or item pointing to them
- lessons/items with no skill
- skills missing Arabic or English names

### 4. Aliases and misconceptions tables — not verified
The existence and current contents of `school_skill_aliases` and `school_misconceptions` in migrations/seed data were not verified from repository files in this run.

## Ranked fix list
1. Add cycle detection before inserting prerequisite edges in `skillService.addPrereq` and `skillBulkImportService.commitImport`; add focused tests under the owning test scope.
2. Align bulk-import documentation and behavior for prerequisite ordering, then add preview validation that matches commit semantics.
3. Run a repository-data audit covering orphan skills, untagged lessons/items, missing bilingual names, duplicates, aliases, misconceptions, and stored cycles once migration/seed paths are enumerated.

## Routing issues
- Fix 1: owner-api — agent not active yet status not verified.
- Fix 2: owner-api — agent not active yet status not verified.
- Fix 3: school-lesson-author / school-assessment-designer / school-curriculum-architect / db-migrations / owner-api as applicable after the repository-data audit identifies the exact owner.

## Done when
- Cycle checks reject self-links and longer cycles in both single-edge and bulk-import paths.
- Bulk-import preview and commit agree on prerequisite reference rules.
- A follow-up audit reports verified counts and concrete file/issue links for orphaned or missing skill coverage.
